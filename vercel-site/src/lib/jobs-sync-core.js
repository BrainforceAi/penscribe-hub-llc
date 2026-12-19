/**
 * Pure logic for the vacancy sync. No platform imports, so it can be tested anywhere.
 *
 * Rules this file enforces:
 *  - Nothing is invented. A closing date or rotation exists only if the advert states it.
 *    A missing employer is shown as "Employer not named", never as a made-up company.
 *  - A vacancy is closed (never deleted) when its stated closing date has passed, when it is older
 *    than maxAgeDays and the source no longer lists it, when nothing has confirmed it is still open for
 *    confirmWithinDays, or when its own page says it is closed. Dropping off a results list is NOT treated as closed: newer adverts
 *    simply push older ones off the page.
 */
export const RULES = { maxAgeDays: 45, confirmWithinDays: 7, pageChecksPerRun: 40 };

const DAY = 864e5;
export const daysBetween = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

export const normalizeUrl = (value) =>
  String(value || "")
    .trim()
    .replace(/&amp;/g, "&")
    .replace(/#.*$/, "");

export const dedupeKey = (company, title) =>
  `${String(company || "").toLowerCase().trim()}|${String(title || "").toLowerCase().replace(/\s+/g, " ").trim()}`;

const ROTATION = /\b(14\/14|21\/21|28\/28|14\/21|21\/28|28\/14|2\/2|2\/3|3\/3|2\/4|3\/4|4\/4|7\/7|6\/6|5\/2|35\/35|42\/42|56\/28)\b/;
/** A rotation only if the advert says one. Never a country default. */
export const statedRotation = (text) => {
  const match = ROTATION.exec(String(text || ""));
  return match ? match[1] : "";
};

const OFFSHORE =
  /\b(offshore|off-shore|oil\s*(?:and|&|\/)\s*gas|fpso|drill\s?ship|jack-?up|semi-?submersible|north sea|subsea|rov|wellhead|topside|lng|petroleum|saturation diving|dp operator|dynamic positioning|pipelay|well control|iwcf|bosiet|opito|huet|offshore wind|drilling (?:rig|contractor|crew)|rig|platform (?:operator|crew|technician)|seafarer|stcw)\b/i;
const NOT_RELEVANT_TITLE = /\b(barista|cashier|call cent(?:re|er)|sales assistant|petrol station|gas station|forecourt|oil change|lube tech|hairdresser|delivery driver|truck driver|taxi|dentist|dental)\b/i;
/** For broad search sources only: keeps adverts that clearly relate to offshore, oil and gas or marine work. */
export const isOffshoreRelevant = (title, description) =>
  !NOT_RELEVANT_TITLE.test(String(title || "")) && (OFFSHORE.test(String(title || "")) || OFFSHORE.test(String(description || "").slice(0, 2000)));

const NOT_NAMED = "Employer not named";

/** Builds the stored record from an already-resolved candidate. Only fields the advert supplied. */
export function buildRecord(candidate, today) {
  const listed = candidate.posted_at || today;
  const record = {
    title: String(candidate.title || "").trim().slice(0, 140),
    company: String(candidate.company || "").trim().slice(0, 100) || NOT_NAMED,
    location: String(candidate.location || candidate.country || "").slice(0, 160),
    region: candidate.region,
    country: candidate.country,
    country_slug: candidate.country_slug,
    category: candidate.category,
    description: candidate.description || "",
    apply_url: normalizeUrl(candidate.apply_url),
    source: candidate.source || "",
    posted_at: candidate.posted_at || undefined,
    listed_on: listed,
    synced_on: today,
    rotation: statedRotation(`${candidate.title} ${candidate.description}`),
    active: true,
  };
  if (candidate.closes_on) record.closes_on = candidate.closes_on; // only when the advert states one
  if (!record.posted_at) delete record.posted_at;
  return record;
}

/** Why a vacancy should be closed on `today`, or null if it should stay. */
export function closeReason(job, today, rules = RULES) {
  if (job.closes_on && job.closes_on < today) return "closing date passed";
  const listed = job.listed_on || String(job.created_date || "").slice(0, 10);
  // Age is only a backstop for adverts nothing confirms. One the source itself still lists today is open, however old.
  if (job.synced_on !== today && listed && daysBetween(listed, today) > rules.maxAgeDays) return `older than ${rules.maxAgeDays} days`;
  const confirmed = job.synced_on || listed;
  if (confirmed && daysBetween(confirmed, today) > rules.confirmWithinDays) return `not confirmed open for ${rules.confirmWithinDays} days`;
  return null;
}

const CLOSED_PHRASES =
  /(no longer (?:available|accepting|open)|(?:job|position|vacancy|posting|role|listing)\s+(?:has\s+|is\s+|was\s+)?(?:been\s+)?(?:expired|closed|filled|removed|withdrawn)|this (?:job|position|vacancy) (?:is )?(?:closed|expired|unavailable)|applications? (?:are |is )?(?:now )?closed)/i;

/** "closed" only on clear evidence. Anything uncertain returns "unknown", and unknown never closes a job. */
export function judgePage(status, text) {
  if (status === 404 || status === 410) return "closed";
  if (status >= 200 && status < 300 && CLOSED_PHRASES.test(String(text || "").slice(0, 120000))) return "closed";
  if (status >= 200 && status < 300) return "open";
  return "unknown";
}

export async function checkOpen(url, fetchFn) {
  try {
    const response = await fetchFn(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; OffshoreRecruit/1.0)" },
      signal: AbortSignal.timeout(10000),
      redirect: "follow",
    });
    const text = response.status >= 200 && response.status < 300 ? await response.text() : "";
    return judgePage(response.status, text);
  } catch {
    return "unknown";
  }
}

/**
 * Decides what to write today.
 *  existing:   stored Job records
 *  candidates: already-resolved adverts found today (see buildRecord)
 * Returns { creates, refreshes, closures, toCheck, stats }.
 */
export function planSync({ existing, candidates, today, rules = RULES }) {
  const byUrl = new Map();
  const byKey = new Map();
  for (const job of existing) {
    const url = normalizeUrl(job.apply_url);
    if (url) byUrl.set(url, job);
    byKey.set(dedupeKey(job.company, job.title), job);
  }

  const creates = [];
  const refreshes = [];
  const seenIds = new Set();
  const batch = new Set();
  let duplicates = 0;

  for (const candidate of candidates) {
    const title = String(candidate.title || "").trim();
    const url = normalizeUrl(candidate.apply_url);
    if (!title || !url) continue;
    const key = dedupeKey(String(candidate.company || "").trim() || NOT_NAMED, title);
    const match = byUrl.get(url) || byKey.get(key);

    if (match) {
      if (seenIds.has(match.id)) { duplicates += 1; continue; }
      seenIds.add(match.id);
      const patch = {};
      if (match.synced_on !== today) patch.synced_on = today;
      const stillAllowed = !closeReason({ ...match, synced_on: today }, today, rules);
      if (match.active === false && stillAllowed) patch.active = true; // reappeared in the feed and still within limits
      if (Object.keys(patch).length) refreshes.push({ id: match.id, patch });
      continue;
    }
    if (batch.has(url) || batch.has(key)) { duplicates += 1; continue; }
    batch.add(url); batch.add(key);
    const record = buildRecord(candidate, today);
    if (closeReason(record, today, rules)) continue; // e.g. an advert that already states a past closing date
    creates.push(record);
  }

  const closures = [];
  const toCheck = [];
  for (const job of existing) {
    if (job.active === false) continue;
    const effective = seenIds.has(job.id) ? { ...job, synced_on: today } : job;
    const reason = closeReason(effective, today, rules);
    if (reason) { closures.push({ id: job.id, reason }); continue; }
    if (!seenIds.has(job.id) && job.apply_url && job.synced_on !== today) toCheck.push(job);
  }
  toCheck.sort((a, b) => String(a.synced_on || "").localeCompare(String(b.synced_on || "")));

  return {
    creates,
    refreshes,
    closures,
    toCheck: toCheck.slice(0, rules.pageChecksPerRun),
    stats: { duplicates, seen: seenIds.size, existing: existing.length },
  };
}
