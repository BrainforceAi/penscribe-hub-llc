import locations from "@/data/locations.json";
import coursesData from "@/data/courses.json";
import documents from "@/data/documents.json";
import docplan from "@/data/docplan.json";
import checklists from "@/data/checklists.json";
import docmap from "@/data/docmap.json";
import resourcesData from "@/data/resources.json";
import jobtitles from "@/data/jobtitles.json";
import currencies from "@/data/currencies.json";

export const REGIONS = locations.regions;
export const CATEGORIES = locations.categories;
export const COUNTRIES = currencies.countries;
export const COURSES = coursesData.courses;
export const COURSE_BASE = coursesData.baseCurrency;
export const DOC_CATALOG = documents.catalog;
export const DOC_PACKAGES = documents.packages;
export const DOC_TERMS = documents.terms;
export const ROLE_INFO = docplan.roleInfo;
export const CAT_ROLE = docplan.catRole;
export const DOC_CORE = docplan.docCore;
export const CV_SERVICES = docplan.cvServices;
export const PKG_FOR_ROLE = docplan.pkgForRole;
export const PKG_COVERS = docplan.pkgCovers;
export const DOC_ROLES = checklists.roles;
export const DOC_PRIORITY = checklists.priority;
export const DOC_MAP = docmap.map;
export const RESOURCES = resourcesData.resources;
export const JOB_TITLES = jobtitles.titles;
export const JOB_RULES = jobtitles.rules.map(([source, role]) => [new RegExp(source), role]);
export const ALL_COUNTRIES = REGIONS.flatMap((region) =>
  region.countries.map((country) => ({ ...country, region: region.name }))
);
export const DOC_COUNT = DOC_CATALOG.reduce((total, category) => total + category.items.length, 0);
export const COURSE_CATEGORIES = [...new Set(COURSES.map((course) => course.category))];

export const catName = (id) => CATEGORIES.find((category) => category.id === id)?.name || id;
export const courseBySlug = (slug) => COURSES.find((course) => course.slug === slug);
export const resourceBySlug = (slug) => RESOURCES.find((item) => item.slug === slug);

const DOC_INDEX = new Map();
const DOC_NAME_INDEX = new Map();
DOC_CATALOG.forEach((category) =>
  category.items.forEach((item) => {
    const entry = { ...item, category: category.name, kind: "item" };
    DOC_INDEX.set(item.id, entry);
    DOC_NAME_INDEX.set(item.name, entry);
  })
);
DOC_PACKAGES.forEach((pack) => DOC_INDEX.set(pack.id, { ...pack, category: "Documentation package", kind: "package" }));

export const docByName = (name) => DOC_NAME_INDEX.get(name);

/**
 * A documentation package normally has one fixed price. When a customer already holds some of the documents the package
 * covers, the package is sold without those services and the price drops in proportion to their value in the price list.
 * An adjusted package has the id "<package id>~<mask>", where bit i of the mask (base 36) marks the i-th covered
 * service (in PKG_COVERS order) as removed. Prices are worked out here from the price list, so the cart, the checkout
 * page and the server always agree.
 */
function adjustedPackage(base, mask) {
  const covers = PKG_COVERS[base.name] || [];
  const values = covers.map((name) => DOC_NAME_INDEX.get(name)?.usd || 0);
  const total = values.reduce((sum, value) => sum + value, 0);
  const dropped = covers.map((_, index) => index).filter((index) => mask & (1 << index));
  if (!covers.length || !total || !dropped.length || dropped.length >= covers.length) return undefined;
  const kept = total - dropped.reduce((sum, index) => sum + values[index], 0);
  return {
    ...base,
    id: `${base.id}~${mask.toString(36)}`,
    name: `${base.name} (without ${dropped.length} you already have)`,
    usd: Math.max(1, Math.round((base.usd * kept) / total)),
    listUsd: base.usd,
    kept: covers.filter((_, index) => !dropped.includes(index)),
    droppedNames: dropped.map((index) => covers[index]),
    category: "Documentation package",
    kind: "package",
  };
}

export const docById = (id) => {
  const direct = DOC_INDEX.get(id);
  if (direct) return direct;
  const match = /^(.+)~([0-9a-z]{1,6})$/.exec(String(id || ""));
  const base = match && DOC_INDEX.get(match[1]);
  return base && base.kind === "package" ? adjustedPackage(base, parseInt(match[2], 36)) : undefined;
};

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";

export function roleItems(roleId) {
  const role = DOC_ROLES.find((item) => item.id === roleId);
  if (!role) return [];
  return role.categories.flatMap((category) =>
    category.items.map(([title, priority]) => ({ title, priority, category: category.name }))
  );
}

const jobTitleIndex = () => {
  const index = new Map();
  JOB_TITLES.forEach(([title, role]) => index.set(title.toLowerCase(), { title, role }));
  return [...index.values()];
};

export function matchJob(text) {
  const value = String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (value.length < 2) return null;
  const exact = jobTitleIndex().find((item) => item.title.toLowerCase() === value);
  if (exact) return { role: exact.role, how: "exact", title: exact.title };
  for (const [rule, role] of JOB_RULES) {
    if (rule.test(value)) return { role, how: "keyword", title: String(text).trim() };
  }
  return { role: "general", how: "none", title: String(text).trim() };
}

export const CV_PACKAGES = [
  {
    id: "basic",
    name: "Basic",
    priceUsd: 200,
    summary: "A sharp, professional offshore CV that is ready to send.",
    bestFor: "Experienced offshore workers who need a CV that does them justice.",
    features: [
      "Full CV rewrite in a clean offshore format (up to 2 pages)",
      "Certificates, medical and tickets placed where recruiters look first",
      "Career history structured by rig or vessel, field, country and rotation",
      "Achievements written as measurable results, not job duties",
      "Keyword optimisation for recruiter search and screening software",
      "Spelling, grammar and layout proofing",
      "One revision round",
      "Editable Word and print-ready PDF",
    ],
    turnaround: "5 working days",
    revisions: "1 round",
  },
  {
    id: "standard",
    name: "Standard",
    priceUsd: 600,
    featured: true,
    summary: "A complete application toolkit that passes every check.",
    bestFor: "People applying for several roles, changing discipline or country, or returning after a gap.",
    features: [
      "Everything in Basic",
      "Tailored cover letter for your target role",
      "LinkedIn profile optimisation",
      "Certificate and document check for expiry and name mismatches",
      "Employer-ready application pack as clean PDFs",
      "45-minute one-to-one consultation",
      "CV in a second language (English, French, Portuguese, Spanish or Arabic)",
      "Two revision rounds",
      "Priority queue: delivered in 3 working days",
      "30 days of email support after delivery",
    ],
    turnaround: "3 working days",
    revisions: "2 rounds",
  },
  {
    id: "premium",
    name: "Premium",
    priceUsd: 1070,
    summary: "Hands-on guidance from CV to start date.",
    bestFor: "Career-changers, senior hires and first-timers who want the strongest possible start.",
    features: [
      "Everything in Standard",
      "Dedicated career consultant with a direct line for 90 days",
      "Executive-level CV plus a branded one-page candidate profile",
      "Three tailored cover letters",
      "Two mock interviews with technical, safety and salary questions",
      "Job-targeting strategy with a shortlist of roles, countries and employers",
      "Mobilisation plan for visa, medical and certificates",
      "Reference templates and summary",
      "Unlimited revisions for 60 days",
      "Express delivery: first draft in 48 hours",
      "Free CV refresh once within 12 months",
    ],
    turnaround: "48-hour first draft",
    revisions: "Unlimited (60 days)",
  },
];

export const cvPackageById = (id) => CV_PACKAGES.find((pack) => pack.id === id);
