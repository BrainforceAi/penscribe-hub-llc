/**
 * Which approved country (and job-board region) an advert belongs to.
 * Pure logic with no platform imports. Only countries listed in src/data/locations.json are accepted,
 * so the board can never show a country the business does not serve. Russia is excluded by default (sanctions).
 */
export const BOARD_REGIONS = ["North America", "Europe", "Middle East", "Brazil", "Latin America & Caribbean", "Asia-Pacific", "Caspian & Eurasia", "South Africa"];

const BOARD_REGION_OF = {
  "south-africa": "South Africa",
  uae: "Middle East", "saudi-arabia": "Middle East", qatar: "Middle East", kuwait: "Middle East", oman: "Middle East", bahrain: "Middle East", iraq: "Middle East",
  "united-kingdom": "Europe", norway: "Europe", netherlands: "Europe", denmark: "Europe", ireland: "Europe",
  "usa-gulf-of-mexico": "North America", canada: "North America",
  brazil: "Brazil",
  mexico: "Latin America & Caribbean", colombia: "Latin America & Caribbean", argentina: "Latin America & Caribbean", guyana: "Latin America & Caribbean", suriname: "Latin America & Caribbean", "trinidad-tobago": "Latin America & Caribbean",
  australia: "Asia-Pacific",
  azerbaijan: "Caspian & Eurasia", kazakhstan: "Caspian & Eurasia", russia: "Caspian & Eurasia",
};

/** Flat list of the countries we serve, with the name to show and the board region. */
export function buildPlaces(regions, excluded = ["russia"]) {
  return regions
    .flatMap((r) => r.countries)
    .filter((c) => !excluded.includes(c.slug))
    .map((c) => ({ slug: c.slug, name: c.name.split(":")[0].trim(), fullName: c.name, region: BOARD_REGION_OF[c.slug] || null }))
    .filter((p) => p.region);
}

/* unambiguous place names only (no bare "Georgetown", "Victoria" or "Perth") */
const ALIASES = {
  "united-kingdom": ["UK", "England", "Scotland", "Wales", "Great Britain", "Aberdeen", "Aberdeenshire", "Great Yarmouth", "Lowestoft", "Teesside", "Peterhead", "Inverness"],
  "usa-gulf-of-mexico": ["USA", "US", "U.S.", "U.S.A.", "United States", "United States of America", "Texas", "Louisiana", "Houston", "Lafayette", "Houma", "New Iberia", "Morgan City", "Gulf of Mexico"],
  norway: ["Stavanger", "Bergen", "Oslo", "Kristiansund", "Haugesund", "Sandnes"],
  denmark: ["Esbjerg", "Copenhagen"],
  netherlands: ["Den Helder", "Rotterdam", "Amsterdam", "Holland", "The Hague", "IJmuiden"],
  ireland: ["Dublin", "Cork", "Republic of Ireland"],
  uae: ["UAE", "United Arab Emirates", "Abu Dhabi", "Dubai", "Sharjah", "Ras Al Khaimah", "Das Island", "Mussafah"],
  "saudi-arabia": ["Saudi", "KSA", "Dammam", "Al Khobar", "Dhahran", "Ras Tanura", "Jubail", "Riyadh"],
  qatar: ["Doha", "Ras Laffan", "Mesaieed"],
  kuwait: ["Kuwait City", "Ahmadi"],
  oman: ["Muscat", "Sohar", "Duqm"],
  bahrain: ["Manama"],
  iraq: ["Basra", "Basrah", "Baghdad"],
  brazil: ["Rio de Janeiro", "Macaé", "Macae", "Niterói", "Santos", "Brasil"],
  mexico: ["Ciudad del Carmen", "Campeche", "Dos Bocas", "Mexico City", "Villahermosa"],
  guyana: ["Georgetown, Guyana"],
  suriname: ["Paramaribo"],
  "trinidad-tobago": ["Trinidad", "Tobago", "Port of Spain", "Point Lisas"],
  canada: ["Newfoundland", "St. John's", "Halifax", "Nova Scotia", "Calgary", "Alberta", "Labrador"],
  colombia: ["Cartagena", "Bogotá", "Bogota"],
  argentina: ["Buenos Aires", "Neuquén", "Neuquen", "Tierra del Fuego"],
  australia: ["Western Australia", "Perth, WA", "Karratha", "Darwin", "Northern Territory", "Melbourne", "Queensland"],
  "south-africa": ["Cape Town", "Saldanha", "Richards Bay", "Durban", "Port Elizabeth", "Gqeberha"],
  azerbaijan: ["Baku"],
  kazakhstan: ["Atyrau", "Aktau", "Astana"],
};

/** Country code used by a source's search (Careerjet locale, Adzuna country...) -> our slug. Only a fallback. */
export const HINT_CODES = { gb: "united-kingdom", uk: "united-kingdom", us: "usa-gulf-of-mexico", au: "australia", ca: "canada", nl: "netherlands", za: "south-africa", br: "brazil", mx: "mexico", no: "norway", dk: "denmark", ie: "ireland", ae: "uae", sa: "saudi-arabia", qa: "qatar", kw: "kuwait", om: "oman", bh: "bahrain", iq: "iraq", ar: "argentina", co: "colombia", tt: "trinidad-tobago", az: "azerbaijan", kz: "kazakhstan", gy: "guyana", sr: "suriname" };

const US_STATE = /^(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)$/;
const CA_PROVINCE = /^(AB|BC|MB|NB|NL|NS|NT|NU|ON|PE|QC|SK|YT)$/;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function makeResolver(places) {
  const bySlug = Object.fromEntries(places.map((p) => [p.slug, p]));
  const rules = places.map((p) => {
    const words = [p.name, p.name.replace(/&/g, "and"), p.fullName.split(":")[0], ...(ALIASES[p.slug] || [])];
    return { p, re: new RegExp("(?:^|[^\\p{L}])(?:" + [...new Set(words)].map(esc).join("|") + ")(?:$|[^\\p{L}])", "iu") };
  });
  return (location, hintCode) => {
    const text = String(location || "");
    const parts = text.split(",").map((s) => s.trim()).filter(Boolean);
    const last = parts[parts.length - 1] || "";
    const before = parts[parts.length - 2] || "";
    const hint = HINT_CODES[String(hintCode || "").toLowerCase()];
    // "Houston, TX" / "St. John's, NL": a state or province code decides the country
    if (parts.length > 1 && US_STATE.test(last) && !(last === "WA" && hint === "australia") && bySlug["usa-gulf-of-mexico"]) return bySlug["usa-gulf-of-mexico"];
    if (parts.length > 1 && CA_PROVINCE.test(last) && bySlug.canada) return bySlug.canada;
    if (parts.length > 2 && US_STATE.test(before) && bySlug["usa-gulf-of-mexico"]) return bySlug["usa-gulf-of-mexico"];
    for (const r of rules) if (r.re.test(text)) return r.p;
    return (hint && bySlug[hint]) || null;
  };
}
