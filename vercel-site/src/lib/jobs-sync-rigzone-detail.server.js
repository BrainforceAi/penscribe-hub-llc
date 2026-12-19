/**
 * Rigzone lists only a short summary on its search pages. The full advert (summary, qualifications, duties, pay,
 * rotation, terms) is on each job's own page, so this step opens the pages of saved Rigzone jobs that still hold
 * only the short summary and stores the full text. It reads at most RUN_LIMIT pages per run and never invents
 * anything: a rotation is stored only when the advert states one.
 */

const RUN_LIMIT = 25;
const BRIEF_CHARS = 700;
const DESCRIPTION_CHARS = 8000;
const MARKER = '<div class="text" style="margin-top:30px">';

const decode = (text) =>
  String(text || "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

/** Pulls the advert text out of a Rigzone job page as plain text with line breaks. Returns "" when not found. */
export function parseRigzoneAdvert(html) {
  const start = String(html || "").indexOf(MARKER);
  if (start < 0) return "";
  const end = html.indexOf("</div>", start + MARKER.length);
  if (end < 0) return "";
  const raw = html.slice(start + MARKER.length, end);
  return decode(
    raw
      .replace(/<b>\s*([^<]{2,80}?)\s*<\/b>/gi, "\n$1\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<li[^>]*>/gi, "\n- ")
      .replace(/<\/(ul|ol|p)>/gi, "\n")
      .replace(/<\/li>/gi, "")
      .replace(/<[^>]*>/g, " ")
  )
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/^CONTACT:.*$/gim, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, DESCRIPTION_CHARS);
}

/** "ROTATION: Equal Rotation" -> "Equal Rotation". Only what the advert states. */
export function statedRotation(advert) {
  const match = /^ROTATION:\s*(.{2,80})$/im.exec(advert || "");
  return match ? match[1].trim() : "";
}

export async function fillRigzoneDetails(base44) {
  const jobs = base44.asServiceRole.entities.Job;
  const page = await jobs.filter({ source: "rigzone.com", active: true }, { limit: 500 });
  const records = (page?.items || page || []).filter((job) => String(job.description || "").length < BRIEF_CHARS && /^https:\/\/www\.rigzone\.com\//.test(job.apply_url || ""));

  let filled = 0;
  let failed = 0;
  for (const job of records.slice(0, RUN_LIMIT)) {
    try {
      const response = await fetch(job.apply_url, { headers: { "user-agent": "Mozilla/5.0 (compatible; OffshoreRecruit/1.0)" }, signal: AbortSignal.timeout(20000) });
      if (!response.ok) { failed += 1; continue; }
      const advert = parseRigzoneAdvert(await response.text());
      if (advert.length <= String(job.description || "").length + 50) continue;
      const patch = { description: advert };
      const rotation = statedRotation(advert);
      if (rotation && !job.rotation) patch.rotation = rotation;
      await jobs.update(job.id, patch);
      filled += 1;
    } catch {
      failed += 1;
    }
  }
  return { summary: `rigzone full texts ${filled} added, ${failed} failed, ${Math.max(0, records.length - RUN_LIMIT)} waiting` };
}
