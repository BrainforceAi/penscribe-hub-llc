import ratesData from "@/data/rates.json";
import { CV_PACKAGES, courseBySlug, docById } from "@/lib/catalog";

/**
 * Prices in US dollars, worked out from the price list with the same rounding the cart shows to visitors who see USD.
 * The checkout page and the server both use this, so the amount charged is always recomputed on the server and
 * never taken from the browser.
 */
export const MIN_ORDER_USD = 50;

const USD_PER_THB = ratesData.rates.USD;
const round = (value) => (value >= 10 ? Math.round(value) : Math.round(value * 100) / 100);

/** items: [{ kind: "course" | "doc" | "cv", slug?, id?, qty? }] -> priced lines (unknown items are dropped). */
export function priceLines(items) {
  const lines = [];
  for (const item of Array.isArray(items) ? items : []) {
    const qty = Math.max(1, Math.min(20, Math.floor(Number(item?.qty)) || 1));
    if (item?.kind === "course") {
      const course = courseBySlug(item.slug);
      if (!course) continue;
      lines.push({ key: `course:${course.slug}`, name: course.name, meta: course.sku ? `Course ${course.sku}` : "Course", qty, unitUsd: round(course.priceTHB * USD_PER_THB) });
    } else if (item?.kind === "doc") {
      const doc = docById(item.id);
      if (!doc) continue;
      lines.push({ key: `doc:${item.id}`, name: doc.name, meta: doc.category, qty: 1, unitUsd: round(doc.usd) });
    } else if (item?.kind === "cv") {
      const pack = CV_PACKAGES.find((entry) => entry.id === item.id);
      if (!pack) continue;
      lines.push({ key: `cv:${pack.id}`, name: `${pack.name} CV package`, meta: "CV service", qty: 1, unitUsd: round(pack.priceUsd) });
    }
  }
  return lines;
}

export const orderTotalUsd = (items) =>
  Math.round(priceLines(items).reduce((sum, line) => sum + line.unitUsd * line.qty, 0) * 100) / 100;

export const formatUsd = (amount) =>
  `$${Number(amount).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;
