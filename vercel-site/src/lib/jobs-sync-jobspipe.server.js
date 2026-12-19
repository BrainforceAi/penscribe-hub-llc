import { secrets } from "base44:runtime";
import locations from "../data/locations.json";
import { dedupeKey } from "./jobs-sync-core.js";
import { buildPlaces } from "./jobs-geo.js";

/**
 * JobsPipe source (JOBSPIPE_API_KEY secret): real postings from many ATS feeds and job boards, searched by offshore
 * job title in every approved country. Runs once a day, straight after the main sync.
 *
 * Credits: a job costs 1 credit the first time it is returned and nothing after that, so each run only asks for
 * postings from the last 7 days and stops early when the credit balance gets low. Nothing is invented: only fields
 * the posting itself carries are stored (the full advert text included), and the original posting link is kept
 * on the record but never shown on the site.
 */

const ENDPOINT = "https://api.jobspipe.dev/v1/jobs/search";
const PLACES = buildPlaces(locations.regions, ["russia"]);
const BY_SLUG = Object.fromEntries(PLACES.map((place) => [place.slug, place]));
const DESCRIPTION_CHARS = 8000;
// Adverts saved with less text than this get their full text filled in from JobsPipe on the next run.
const BRIEF_CHARS = 500;
const DAY = 864e5;

const CODES = { GB: "united-kingdom", US: "usa-gulf-of-mexico", CA: "canada", AU: "australia", IE: "ireland", NL: "netherlands", NO: "norway", DK: "denmark", ZA: "south-africa", BR: "brazil", MX: "mexico", AR: "argentina", CO: "colombia", AE: "uae", SA: "saudi-arabia", QA: "qatar", KW: "kuwait", OM: "oman", BH: "bahrain", IQ: "iraq", TT: "trinidad-tobago", AZ: "azerbaijan", KZ: "kazakhstan", GY: "guyana", SR: "suriname" };
const TITLE_TERMS = ["offshore", "roustabout", "driller", "drilling rig", "rig crew", "rigger", "toolpusher", "subsea", "ROV", "FPSO", "deckhand", "dynamic positioning", "wireline", "mooring", "wellsite", "platform operator"];

// Keep clearly offshore field and project roles; drop mining/geotech drillers, telecom, IT, animation, yachts and office jobs.
const STRONG = /offshore|off-shore|roustabout|toolpusher|derrick|subsea|\brov\b|fpso|dynamic positioning|\bdpo\b|\bpsv\b|mooring|drilling rig|well ?site|deckhand|\bdriller\b|rigger/i;
const EXCLUDE_TITLE = /telecom|tower|network|optical|document controller|administration|procurement|orçament|viagens|travel|crewing coordinator|commercial|comercial|ejecutivo|researcher|solar|environmental|underground|diamond|groundwater|geotech|grouter|oracle|opentext|developer|events|piling|franna|professor|phd|sales|recruit|attorney|lawyer|software|accountant|character rigger|animat|yacht|marina|cnc|verktøy|logistics|senior manager dsv/i;
const EXCLUDE_COMPANY = /greenpeace|bass pro|rigarus|quickly travel|labella|redfield|groundwater|flevo|aarbakke|analog/i;
const PLAIN_DRILLER = /\bdriller\b/i;
const OFFSHORE_CLEAR = /offshore|subsea|\brov\b|fpso|\bpsv\b|roustabout|toolpusher/i;

const CATEGORY_RULES = [
  ["entry", /roustabout|trainee|entry level|deckhand/i],
  ["subsea", /subsea|\brov\b/i],
  ["drilling", /drill|toolpusher|derrick/i],
  ["hse", /safety|hse|doctor|paramedic|nurse|medic/i],
  ["marine", /vessel|marine|psv|fleet|3rd engineer/i],
  ["engineering", /engineer|manager|director|superintendent|supervisor|lead|inspector|specialist|project/i],
  ["maintenance", /rigger|lasher|technician|mechanic|foreman|commissioning/i],
];
const pickCategory = (title) => {
  for (const [category, pattern] of CATEGORY_RULES) if (pattern.test(title)) return category;
  return "operations";
};

const clean = (value) => String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
// Same as clean, but keeps paragraph and bullet line breaks so the advert reads properly on the job page.
const cleanText = (value) =>
  String(value || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h\d|ul|ol)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, DESCRIPTION_CHARS);
const isoDate = (value) => (/^(\d{4}-\d{2}-\d{2})/.exec(String(value || "")) || [])[1] || "";

function wanted(job) {
  const title = String(job.job_title || "");
  if (!CODES[String(job.country_code || "").toUpperCase()]) return false;
  if (job.status === "closed" || !job.url) return false;
  if (!STRONG.test(title) || EXCLUDE_TITLE.test(title) || EXCLUDE_COMPANY.test(String(job.company || ""))) return false;
  if (PLAIN_DRILLER.test(title) && !OFFSHORE_CLEAR.test(title) && !/oil|rig|well|gas/i.test(`${title} ${job.company}`)) return false;
  return true;
}

function toRecord(job, today) {
  const slug = CODES[String(job.country_code).toUpperCase()];
  const place = BY_SLUG[slug];
  const title = clean(job.job_title).replace(/^Job Title:\s*/i, "").slice(0, 110);
  const posted = isoDate(job.date_posted);
  return {
    title,
    company: clean(job.company).slice(0, 80) || "Employer not named",
    location: [clean(job.location), place.name].filter(Boolean).join(", ").slice(0, 120),
    region: place.region,
    country: place.name,
    country_slug: slug,
    category: pickCategory(title),
    apply_url: job.url,
    source: "jobspipe.dev",
    posted_at: posted || undefined,
    listed_on: posted || today,
    synced_on: today,
    description: cleanText(job.description),
    active: true,
  };
}

const chunk = (items, size) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));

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

export async function syncJobspipe(base44, today) {
  const key = String(secrets.get("JOBSPIPE_API_KEY") || "").trim();
  if (!key) return { configured: false, summary: "jobspipe not configured" };

  const jobs = base44.asServiceRole.entities.Job;
  const existing = await loadAll(jobs);
  const byUrl = new Map(existing.map((job) => [job.apply_url, job]));
  const byKey = new Set(existing.map((job) => `${dedupeKey(job.company, job.title)}|${job.country_slug}`));

  // Backfill mode: recently saved adverts that only hold a short summary get their full text. It looks back over the
  // whole 45 days (those jobs are already paid for) instead of the usual 7. Adverts that are short at the source
  // are only retried for 3 days after they were saved, so this cannot repeat forever.
  const backfill = existing.some(
    (job) => job.source === "jobspipe.dev" && String(job.description || "").length < BRIEF_CHARS && Date.parse(today) - Date.parse(String(job.created_date || "").slice(0, 10)) < 3 * DAY
  );
  const since = new Date(Date.parse(today) - (backfill ? 45 : 7) * DAY).toISOString().slice(0, 10);
  const maxPages = backfill ? 4 : 3;

  const found = [];
  const seenUrls = new Set();
  let calls = 0;
  let credits = null;
  let error = "";

  groups: for (const codes of chunk(Object.keys(CODES), 5)) {
    let cursor;
    for (let page = 0; page < maxPages; page += 1) {
      if (credits != null && credits < 150) { error = error || "credit balance low, stopped early"; break groups; }
      calls += 1;
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
        body: JSON.stringify({ job_title_or: TITLE_TERMS, job_country_code_or: codes, posted_at_gte: since, limit: 100, ...(cursor ? { cursor } : {}) }),
        signal: AbortSignal.timeout(25000),
      }).catch((e) => ({ ok: false, status: 0, text: async () => String(e?.message || e) }));
      if (!response.ok) {
        error = error || `JobsPipe HTTP ${response.status} ${String(await response.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 120)}`;
        break;
      }
      const payload = await response.json();
      const rows = Array.isArray(payload?.data) ? payload.data : [];
      credits = payload?.metadata?.credits_remaining ?? credits;
      for (const row of rows) {
        if (!wanted(row) || seenUrls.has(row.url)) continue;
        seenUrls.add(row.url);
        found.push(row);
      }
      cursor = payload?.metadata?.next_cursor;
      if (!cursor || rows.length < 25) break;
    }
  }

  const creates = [];
  const refreshed = [];
  let filledIn = 0;
  for (const row of found) {
    const record = toRecord(row, today);
    const match = byUrl.get(record.apply_url);
    if (match) {
      const patch = { synced_on: today, active: true };
      if (record.description.length > String(match.description || "").length + 50) {
        patch.description = record.description;
        filledIn += 1;
      }
      refreshed.push({ id: match.id, patch });
      continue;
    }
    const key2 = `${dedupeKey(record.company, record.title)}|${record.country_slug}`;
    if (byKey.has(key2)) continue;
    byKey.add(key2);
    creates.push(record);
  }

  for (const part of chunk(creates, 100)) await jobs.bulkCreate(part);
  for (const part of chunk(refreshed, 20)) await Promise.allSettled(part.map((item) => jobs.update(item.id, item.patch)));

  const summary = `jobspipe ${calls} calls, ${found.length} matched, ${creates.length} new, ${filledIn} full texts added${credits != null ? `, ${credits} credits left` : ""}${error ? `, error: ${error}` : ""}`;
  return { configured: true, summary, created: creates.length };
}

/** Runs after the main sync and adds its line to the saved run summary. */
export async function runJobspipeAfterSync(base44) {
  const today = new Date().toISOString().slice(0, 10);
  const result = await syncJobspipe(base44, today);
  const syncs = base44.asServiceRole.entities.JobSync;
  const runs = await syncs.list({ sort: "-created_date", limit: 1 });
  const latest = runs?.items?.[0] || (Array.isArray(runs) ? runs[0] : null);
  if (latest) await syncs.update(latest.id, { sources: `${latest.sources || ""} | ${result.summary}`.slice(0, 1200) });
  return result;
}
