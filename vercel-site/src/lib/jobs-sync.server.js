import { secrets } from "base44:runtime";
import locations from "../data/locations.json";
import { RULES, checkOpen, planSync, isOffshoreRelevant } from "./jobs-sync-core.js";
import { buildPlaces, makeResolver } from "./jobs-geo.js";

/**
 * syncOffshoreJobs keeps the vacancy board full of real adverts from three sources:
 *  - Jooble's REST API        (JOOBLE_API_KEY secret)
 *  - Careerjet's v4 API       (CAREERJET_API_KEY secret; Careerjet only accepts calls from IP addresses registered
 *                              in your Careerjet publisher account, and reports the rejected IP in the run summary)
 *  - Rigzone's public oil & gas job listings
 *
 * Nothing is invented: a closing date, rotation or employer is stored only when the advert states it
 * (see jobs-sync-core.js). Only countries listed in src/data/locations.json are accepted (Russia is excluded).
 * The job runs at most once a day. To stay inside the platform's request limits each run works through the next
 * slice of a rotating list of searches (country x query), so every country is revisited every few days.
 */

const SEARCH_TASKS_PER_RUN = 40;
const CONCURRENCY = 8;

const PLACES = buildPlaces(locations.regions, ["russia"]);
const resolveCountry = makeResolver(PLACES);

const JOOBLE_ENDPOINT = "https://jooble.org/api/";
const JOOBLE_QUERIES = ["offshore", "oil and gas rig"];
const JOOBLE_PAGES = 2;

const CAREERJET_ENDPOINT = "https://search.api.careerjet.net/v4/query";
const CAREERJET_QUERIES = ["offshore", "oil and gas", "drilling rig", "subsea", "marine vessel crew"];
const CAREERJET_LOCALES = {
  "united-kingdom": "en_GB", "usa-gulf-of-mexico": "en_US", canada: "en_CA", australia: "en_AU", ireland: "en_IE",
  netherlands: "nl_NL", norway: "no_NO", denmark: "da_DK", "south-africa": "en_ZA", brazil: "pt_BR", mexico: "es_MX",
  argentina: "es_AR", colombia: "es_CO", uae: "en_AE", "saudi-arabia": "en_SA", qatar: "en_QA", kuwait: "en_KW",
  oman: "en_OM", bahrain: "en_BH", iraq: "en_IQ", "trinidad-tobago": "en_TT", azerbaijan: "en_AZ", kazakhstan: "en_KZ", guyana: "en_GY",
};
const COUNTRY_CODE = { "united-kingdom": "gb", "usa-gulf-of-mexico": "us", canada: "ca", australia: "au", ireland: "ie", netherlands: "nl", norway: "no", denmark: "dk", "south-africa": "za", brazil: "br", mexico: "mx", argentina: "ar", colombia: "co", uae: "ae", "saudi-arabia": "sa", qatar: "qa", kuwait: "kw", oman: "om", bahrain: "bh", iraq: "iq", "trinidad-tobago": "tt", azerbaijan: "az", kazakhstan: "kz", guyana: "gy", suriname: "sr" };

const RIGZONE_PAGES = [
  "https://www.rigzone.com/a-driller-jobs/",
  "https://www.rigzone.com/a-roustabout-jobs/",
  "https://www.rigzone.com/a-oilfield-services-jobs/",
  "https://www.rigzone.com/a-mechanical-engineering-jobs/",
  "https://www.rigzone.com/a-electrical-engineering-jobs/",
  "https://www.rigzone.com/a-maintenance-jobs/",
];

const CATEGORY_RULES = [
  ["drilling", /drill|derrick|roughneck|roustabout|toolpusher|mud|wellsite|well control|floorhand|motorman/i],
  ["subsea", /subsea|diver|rov|umbilical|pipeline|survey/i],
  ["marine", /marine|master|mate\b|deck|captain|barge|vessel|dpo|dynamic positioning|\boim\b/i],
  ["hse", /\bhse\b|safety|environment|qhsse|risk|medic/i],
  ["catering", /cook|chef|steward|catering|galley|housekeep/i],
  ["maintenance", /mechanic|electrician|technician|maintenance|welder|fitter|hydraulic/i],
  ["logistics", /logistic|materials|warehouse|supply|planner|stores|crane|rigger/i],
  ["engineering", /engineer|design|structural|instrument|process/i],
  ["operations", /operator|production|control room|supervisor|manager|superintendent/i],
];

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const todayIso = () => new Date().toISOString().slice(0, 10);

const ENTITIES = { "&nbsp;": " ", "&amp;": "&", "&#39;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">" };
const clean = (value) =>
  String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&amp;|&#39;|&quot;|&lt;|&gt;/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();

const pickCategory = (title) => {
  for (const [category, pattern] of CATEGORY_RULES) if (pattern.test(title)) return category;
  return "entry";
};

const isoFrom = (value) => {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(String(value || ""));
  if (match) return match[1];
  const date = new Date(String(value || ""));
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const parsePosted = (text) => {
  const match = /([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/.exec(String(text || ""));
  if (!match) return "";
  const month = MONTHS.indexOf(match[1].toLowerCase());
  if (month < 0) return "";
  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[2].padStart(2, "0")}`;
};

const note = (text) => String(text || "").replace(/\s+/g, " ").slice(0, 160);

/* ---------------- sources ---------------- */

async function joobleSearch(apiKey, place, keywords) {
  const jobs = [];
  for (let page = 1; page <= JOOBLE_PAGES; page += 1) {
    const response = await fetch(`${JOOBLE_ENDPOINT}${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ keywords, location: place.name, page: String(page) }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => "");
      return { ok: jobs.length > 0, error: `Jooble HTTP ${response.status} ${note(body)}`, jobs };
    }
    const payload = await response.json();
    const rows = Array.isArray(payload?.jobs) ? payload.jobs : [];
    for (const item of rows) {
      jobs.push({
        title: clean(item.title),
        company: clean(item.company),
        location: clean(item.location),
        countryHint: COUNTRY_CODE[place.slug],
        apply_url: item.link,
        source: clean(item.source) || "jooble.org",
        posted_at: isoFrom(item.updated),
        description: clean(item.snippet).slice(0, 900),
        broad: true,
      });
    }
    if (rows.length < 15) break;
  }
  return { ok: true, jobs };
}

async function careerjetSearch(auth, userIp, place, keywords) {
  const locale = CAREERJET_LOCALES[place.slug];
  if (!locale) return { ok: true, jobs: [], skipped: true };
  const url = `${CAREERJET_ENDPOINT}?locale_code=${locale}&keywords=${encodeURIComponent(keywords)}&sort=date&page=1&page_size=100&fragment_size=500&user_ip=${encodeURIComponent(userIp)}&user_agent=${encodeURIComponent("OffshoreRecruit/1.0")}`;
  const response = await fetch(url, { headers: { Authorization: auth }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    return { ok: false, status: response.status, error: `Careerjet HTTP ${response.status} ${note(body.error || body.message)}`, jobs: [] };
  }
  const payload = await response.json();
  if (payload.type !== "JOBS") return { ok: true, jobs: [] };
  return {
    ok: true,
    jobs: (payload.jobs || []).map((item) => ({
      title: clean(item.title),
      company: clean(item.company),
      location: clean(item.locations),
      countryHint: COUNTRY_CODE[place.slug],
      apply_url: item.url,
      source: "careerjet.com",
      posted_at: isoFrom(item.date),
      description: clean(item.description).slice(0, 900),
      broad: true,
    })),
  };
}

function parseRigzone(html) {
  const blocks = String(html || "").split('<article class="update-block">').slice(1);
  const jobs = [];
  for (const block of blocks) {
    const link = /href="(\/oil\/jobs\/postings\/[^"]+)"/.exec(block);
    const heading = /<h3>\s*<a[^>]*>([\s\S]*?)<\/a>/.exec(block);
    if (!link || !heading) continue;
    const address = /<address>([\s\S]*?)<\/address>/.exec(block);
    const rawAddress = address ? address[1].replace(/<picture[\s\S]*?<\/picture>/g, " ") : "";
    const [companyPart, locationPart] = rawAddress.split(/<br\s*\/?>/i);
    const description = /<div class="description">[\s\S]*?<div class="text">([\s\S]*?)<\/div>/.exec(block);
    const posted = /<time>([\s\S]*?)<\/time>/.exec(block);
    jobs.push({
      title: clean(heading[1]),
      company: clean(companyPart),
      location: clean(locationPart),
      description: clean(description ? description[1] : "").slice(0, 900),
      posted_at: parsePosted(posted ? clean(posted[1]) : ""),
      apply_url: `https://www.rigzone.com${link[1].split("?")[0]}`,
      source: "rigzone.com",
    });
  }
  return jobs;
}

/* ---------------- helpers ---------------- */

async function loadAll(entity) {
  const all = [];
  for (let skip = 0; skip < 20000; skip += 500) {
    const page = await entity.filter({}, { limit: 500, skip });
    const items = page?.items || page || [];
    all.push(...items);
    if (items.length < 500) break;
  }
  return all;
}

const inChunks = async (items, size, work) => {
  const results = [];
  for (let i = 0; i < items.length; i += size) results.push(...(await Promise.allSettled(items.slice(i, i + size).map(work))));
  return results;
};

/** One entry per search; the run takes the next slice so every country gets its turn. */
function buildTasks(hasJooble, hasCareerjet) {
  const tasks = [];
  for (const place of PLACES) {
    if (hasJooble) for (const q of JOOBLE_QUERIES) tasks.push({ source: "jooble", place, q });
    if (hasCareerjet && CAREERJET_LOCALES[place.slug]) for (const q of CAREERJET_QUERIES) tasks.push({ source: "careerjet", place, q });
  }
  return tasks;
}

/* ---------------- the daily run ---------------- */

export async function syncOffshoreJobs(base44) {
  const joobleKey = String(secrets.get("JOOBLE_API_KEY") || "").trim();
  const careerjetKey = String(secrets.get("CAREERJET_API_KEY") || "").trim();
  const userIp = String(secrets.get("CAREERJET_USER_IP") || "").trim() || "127.0.0.1";
  const careerjetAuth = careerjetKey ? `Basic ${btoa(`${careerjetKey}:`)}` : "";
  const today = todayIso();
  const jobs = base44.asServiceRole.entities.Job;
  const syncs = base44.asServiceRole.entities.JobSync;

  const runs = await syncs.list({ sort: "-created_date", limit: 1 });
  let lastRun = runs?.items?.[0] || (Array.isArray(runs) ? runs[0] : null);
  if (lastRun?.last_run === today) return { ok: true, skipped: true, reason: "Vacancies were already refreshed today." };

  // Claim today before any work, so a slow or failing run is never retried by every visitor.
  const claim = { last_run: today, sources: "running" };
  if (lastRun) await syncs.update(lastRun.id, claim);
  else lastRun = await syncs.create(claim);

  const existing = await loadAll(jobs);
  const candidates = [];
  const report = { jooble: { configured: Boolean(joobleKey), calls: 0, ok: 0, found: 0, error: "" }, careerjet: { configured: Boolean(careerjetKey), calls: 0, ok: 0, found: 0, error: "" }, rigzone: { pages: RIGZONE_PAGES.length, ok: 0, found: 0 } };

  // rotating searches
  const tasks = buildTasks(Boolean(joobleKey), Boolean(careerjetKey));
  const start = tasks.length ? (Number(lastRun?.cursor) || 0) % tasks.length : 0;
  const slice = Array.from({ length: Math.min(SEARCH_TASKS_PER_RUN, tasks.length) }, (_, i) => tasks[(start + i) % tasks.length]);
  let careerjetBlocked = false;
  await inChunks(slice, CONCURRENCY, async (task) => {
    const stats = report[task.source];
    if (task.source === "careerjet" && careerjetBlocked) return;
    stats.calls += 1;
    const result = task.source === "jooble" ? await joobleSearch(joobleKey, task.place, task.q) : await careerjetSearch(careerjetAuth, userIp, task.place, task.q);
    if (result.error && !stats.error) stats.error = result.error;
    if (result.ok) stats.ok += 1;
    if (task.source === "careerjet" && (result.status === 401 || result.status === 403)) careerjetBlocked = true;
    stats.found += result.jobs.length;
    candidates.push(...result.jobs);
  });

  const feeds = await Promise.allSettled(
    RIGZONE_PAGES.map(async (url) => {
      const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; OffshoreRecruit/1.0)" }, signal: AbortSignal.timeout(20000) });
      if (!response.ok) return null;
      return parseRigzone(await response.text());
    })
  );
  for (const feed of feeds) {
    if (feed.status !== "fulfilled" || !feed.value) continue;
    report.rigzone.ok += 1;
    report.rigzone.found += feed.value.length;
    candidates.push(...feed.value);
  }

  // approved country + relevance, no guessing
  let outsideCountries = 0;
  let notOffshore = 0;
  const resolved = [];
  for (const candidate of candidates) {
    const place = resolveCountry(candidate.location, candidate.countryHint);
    if (!place) { outsideCountries += 1; continue; }
    if (candidate.broad && !isOffshoreRelevant(candidate.title, candidate.description)) { notOffshore += 1; continue; }
    resolved.push({ ...candidate, region: place.region, country: place.name, country_slug: place.slug, category: pickCategory(candidate.title || "") });
  }

  const plan = planSync({ existing, candidates: resolved, today });

  let created = 0;
  for (let i = 0; i < plan.creates.length; i += 100) {
    const part = plan.creates.slice(i, i + 100);
    await jobs.bulkCreate(part);
    created += part.length;
  }
  await inChunks(plan.refreshes, 20, (item) => jobs.update(item.id, item.patch));
  await inChunks(plan.closures, 20, (item) => jobs.update(item.id, { active: false }));

  let confirmedOpen = 0;
  let closedByPage = 0;
  await inChunks(plan.toCheck, 5, async (job) => {
    const state = await checkOpen(job.apply_url, fetch);
    if (state === "closed") { await jobs.update(job.id, { active: false }); closedByPage += 1; }
    else if (state === "open") { await jobs.update(job.id, { synced_on: today }); confirmedOpen += 1; }
  });

  const part = (name, s) => (s.configured ? `${name} ${s.ok}/${s.calls} ok, ${s.found} found${s.error ? `, error: ${s.error}` : ""}` : `${name} not configured`);
  const summary = [part("jooble", report.jooble), part("careerjet", report.careerjet), `rigzone ${report.rigzone.ok}/${report.rigzone.pages} ok, ${report.rigzone.found} found`, `created ${created}`].join(" | ").slice(0, 900);
  await syncs.update(lastRun.id, { last_run: today, sources: summary, cursor: tasks.length ? (start + slice.length) % tasks.length : 0 });

  return {
    ok: true,
    skipped: false,
    summary,
    report,
    searches: { total: tasks.length, ranThisRun: slice.length, nextStart: tasks.length ? (start + slice.length) % tasks.length : 0 },
    considered: candidates.length,
    outsideCountries,
    notOffshore,
    created,
    refreshed: plan.refreshes.length,
    duplicates: plan.stats.duplicates,
    closed: plan.closures.length + closedByPage,
    closedByPageCheck: closedByPage,
    confirmedOpenByPageCheck: confirmedOpen,
    rules: RULES,
  };
}
