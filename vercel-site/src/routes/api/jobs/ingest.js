import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import locations from "@/data/locations.json";
import { buildPlaces, makeResolver } from "@/lib/jobs-geo.js";
import { dedupeKey, isOffshoreRelevant } from "@/lib/jobs-sync-core.js";

/**
 * Lets a machine with a fixed IP address (for Careerjet, which only answers registered addresses) send the jobs it
 * collected. Requires the INGEST_TOKEN secret as a Bearer token. The same rules as the daily sync apply: only approved
 * countries, only offshore roles, no duplicates, nothing invented.
 */

const resolveCountry = makeResolver(buildPlaces(locations.regions, ["russia"]));
const MAX_JOBS = 300;

const CATEGORY_RULES = [
  ["entry", /roustabout|trainee|entry level|deckhand|helper|galley/i],
  ["subsea", /subsea|\brov\b|diver/i],
  ["drilling", /drill|toolpusher|derrick|floorhand|motorman/i],
  ["hse", /safety|hse|medic|paramedic/i],
  ["catering", /cook|chef|steward|catering/i],
  ["marine", /vessel|marine|captain|mate\b|dpo|deck/i],
  ["engineering", /engineer|manager|director|superintendent|supervisor/i],
  ["maintenance", /rigger|welder|fitter|technician|mechanic|electrician|crane/i],
];
const pickCategory = (title) => {
  for (const [category, pattern] of CATEGORY_RULES) if (pattern.test(title)) return category;
  return "operations";
};

const clean = (value) => String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const isoDate = (value) => (/^(\d{4}-\d{2}-\d{2})/.exec(String(value || "")) || [])[1] || "";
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

export const Route = createFileRoute("/api/jobs/ingest")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const token = String(secrets.get("INGEST_TOKEN") || "").trim();
        const sent = String(request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
        if (!token || sent.length !== token.length || sent !== token) {
          return Response.json({ ok: false }, { status: 401 });
        }
        let body;
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "Send JSON: { jobs: [...] }" }, { status: 400 });
        }
        const rows = Array.isArray(body?.jobs) ? body.jobs.slice(0, MAX_JOBS) : [];
        const today = new Date().toISOString().slice(0, 10);
        const jobs = context.getBase44().asServiceRole.entities.Job;
        const existing = await loadAll(jobs);
        const urls = new Set(existing.map((job) => job.apply_url));
        const keys = new Set(existing.map((job) => `${dedupeKey(job.company, job.title)}|${job.country_slug}`));

        const stats = { received: rows.length, created: 0, duplicates: 0, outsideCountries: 0, notOffshore: 0, invalid: 0 };
        const creates = [];
        for (const row of rows) {
          const title = clean(row.title).slice(0, 110);
          const url = String(row.apply_url || "").trim();
          if (!title || !/^https?:\/\//i.test(url)) { stats.invalid += 1; continue; }
          const place = resolveCountry(clean(row.location), String(row.countryHint || "").toLowerCase());
          if (!place) { stats.outsideCountries += 1; continue; }
          const description = String(row.description || "").replace(/<[^>]*>/g, " ").replace(/[ \t]+/g, " ").trim().slice(0, 8000);
          if (!isOffshoreRelevant(title, description)) { stats.notOffshore += 1; continue; }
          const company = clean(row.company).slice(0, 80) || "Employer not named";
          const key = `${dedupeKey(company, title)}|${place.slug}`;
          if (urls.has(url) || keys.has(key)) { stats.duplicates += 1; continue; }
          urls.add(url);
          keys.add(key);
          const posted = isoDate(row.posted_at);
          creates.push({
            title,
            company,
            location: clean(row.location).slice(0, 120),
            region: place.region,
            country: place.name,
            country_slug: place.slug,
            category: pickCategory(title),
            apply_url: url,
            source: clean(row.source).slice(0, 40) || "careerjet.com",
            posted_at: posted || undefined,
            listed_on: posted || today,
            synced_on: today,
            description,
            active: true,
          });
        }
        for (const part of chunk(creates, 100)) await jobs.bulkCreate(part);
        stats.created = creates.length;
        return Response.json({ ok: true, ...stats });
      },
    },
  },
});
