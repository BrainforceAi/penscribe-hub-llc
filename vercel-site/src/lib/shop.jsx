import { createContext, useContext, useEffect, useMemo, useState } from "react";
import ratesData from "@/data/rates.json";
import { COUNTRIES, CV_PACKAGES, courseBySlug, docById } from "@/lib/catalog";

const RATES = ratesData.rates;
const BASE = ratesData.base;

const TZ_COUNTRY = {
  "Africa/Lagos": "NG",
  "Africa/Accra": "GH",
  "Africa/Nairobi": "KE",
  "Africa/Johannesburg": "ZA",
  "Africa/Cairo": "EG",
  "Africa/Luanda": "AO",
  "Africa/Maputo": "MZ",
  "Africa/Windhoek": "NA",
  "Africa/Dar_es_Salaam": "TZ",
  "Africa/Kampala": "UG",
  "Africa/Lusaka": "ZM",
  "Africa/Douala": "CM",
  "Africa/Libreville": "GA",
  "Africa/Abidjan": "CI",
  "Africa/Dakar": "SN",
  "Africa/Casablanca": "MA",
  "Africa/Algiers": "DZ",
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Karachi": "PK",
  "Asia/Dhaka": "BD",
  "Asia/Colombo": "LK",
  "Asia/Manila": "PH",
  "Asia/Jakarta": "ID",
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Bangkok": "TH",
  "Asia/Ho_Chi_Minh": "VN",
  "Asia/Singapore": "SG",
  "Asia/Shanghai": "CN",
  "Asia/Hong_Kong": "HK",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Dubai": "AE",
  "Asia/Riyadh": "SA",
  "Asia/Qatar": "QA",
  "Asia/Kuwait": "KW",
  "Asia/Muscat": "OM",
  "Asia/Bahrain": "BH",
  "Asia/Baghdad": "IQ",
  "Asia/Amman": "JO",
  "Asia/Baku": "AZ",
  "Asia/Almaty": "KZ",
  "Europe/London": "GB",
  "Europe/Dublin": "IE",
  "Europe/Amsterdam": "NL",
  "Europe/Paris": "FR",
  "Europe/Berlin": "DE",
  "Europe/Madrid": "ES",
  "Europe/Rome": "IT",
  "Europe/Lisbon": "PT",
  "Europe/Brussels": "BE",
  "Europe/Athens": "GR",
  "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK",
  "Europe/Stockholm": "SE",
  "Europe/Zurich": "CH",
  "Europe/Warsaw": "PL",
  "Europe/Bucharest": "RO",
  "Europe/Istanbul": "TR",
  "Europe/Moscow": "RU",
  "Europe/Kiev": "UA",
  "Europe/Kyiv": "UA",
  "America/New_York": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Edmonton": "CA",
  "America/Sao_Paulo": "BR",
  "America/Mexico_City": "MX",
  "America/Argentina/Buenos_Aires": "AR",
  "America/Bogota": "CO",
  "America/Santiago": "CL",
  "America/Lima": "PE",
  "America/Guyana": "GY",
  "America/Paramaribo": "SR",
  "America/Port_of_Spain": "TT",
  "America/Jamaica": "JM",
  "Australia/Perth": "AU",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Darwin": "AU",
  "Pacific/Auckland": "NZ",
};

const countryByCode = (code) => COUNTRIES.find((country) => country.code === code);

function detectCountry() {
  try {
    const saved = localStorage.getItem("ol_country");
    if (saved && countryByCode(saved)) return saved;
  } catch {
    /* ignore */
  }
  try {
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language || ""];
    for (const language of languages) {
      const match = /-([A-Za-z]{2})$/.exec(language);
      if (match && countryByCode(match[1].toUpperCase())) return match[1].toUpperCase();
    }
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TZ_COUNTRY[zone] && countryByCode(TZ_COUNTRY[zone])) return TZ_COUNTRY[zone];
  } catch {
    /* ignore */
  }
  return "ZZ";
}

const round = (value) => (value >= 10 ? Math.round(value) : Math.round(value * 100) / 100);

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [country, setCountryState] = useState("ZZ");
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    setCountryState(detectCountry());
    try {
      const raw = localStorage.getItem("ol_cart");
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) setItems(parsed);
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("ol_cart", JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, loaded]);

  const currency = countryByCode(country)?.cur || "USD";

  const value = useMemo(() => {
    const rateFor = (cur) => (cur === BASE ? 1 : RATES[cur]);

    const fromTHB = (thb) => {
      let cur = currency;
      let rate = rateFor(cur);
      if (!rate) {
        cur = "USD";
        rate = RATES.USD;
      }
      return { amount: round(thb * rate), currency: cur };
    };

    const fromUSD = (usd) => {
      let cur = currency;
      let rate = cur === "USD" ? 1 : RATES[cur] / RATES.USD;
      if (!rate || !Number.isFinite(rate)) {
        cur = "USD";
        rate = 1;
      }
      return { amount: round(usd * rate), currency: cur };
    };

    const money = (amount, cur = currency) => {
      const digits = amount < 10 && amount % 1 ? 2 : 0;
      try {
        return new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: cur,
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(amount);
      } catch {
        return `${cur} ${amount}`;
      }
    };

    const add = (item) =>
      setItems((prev) => {
        const index = prev.findIndex((entry) => entry.key === item.key);
        if (index === -1) return [...prev, { ...item, qty: item.qty || 1 }];
        const next = [...prev];
        next[index] = { ...next[index], qty: Math.min(20, (next[index].qty || 1) + (item.qty || 1)) };
        return next;
      });

    const cart = {
      items,
      count: items.reduce((total, item) => total + (item.qty || 1), 0),
      addCourse: (slug, qty = 1) => add({ key: `course:${slug}`, kind: "course", slug, qty }),
      addDoc: (id) => add({ key: `doc:${id}`, kind: "doc", id, qty: 1 }),
      addCv: (id) => add({ key: `cv:${id}`, kind: "cv", id, qty: 1 }),
      setQty: (key, qty) =>
        setItems((prev) =>
          prev.map((item) => (item.key === key ? { ...item, qty: Math.max(1, Math.min(20, qty)) } : item))
        ),
      remove: (key) => setItems((prev) => prev.filter((item) => item.key !== key)),
      clear: () => setItems([]),
      has: (key) => items.some((item) => item.key === key),
      open: () => setCartOpen(true),
      close: () => setCartOpen(false),
      cartOpen,
    };

    const lines = items
      .map((item) => {
        if (item.kind === "course") {
          const course = courseBySlug(item.slug);
          if (!course) return null;
          const price = fromTHB(course.priceTHB);
          return {
            key: item.key,
            qty: item.qty || 1,
            name: course.name,
            meta: course.sku ? `Course ${course.sku}` : "Course",
            href: `/certification/${course.slug}`,
            unit: price.amount,
            currency: price.currency,
          };
        }
        if (item.kind === "doc") {
          const doc = docById(item.id);
          if (!doc) return null;
          const price = fromUSD(doc.usd);
          return {
            key: item.key,
            qty: 1,
            name: doc.name,
            meta: doc.category,
            unit: price.amount,
            currency: price.currency,
          };
        }
        const pack = CV_PACKAGES.find((entry) => entry.id === item.id);
        if (!pack) return null;
        const price = fromUSD(pack.priceUsd);
        return {
          key: item.key,
          qty: 1,
          name: `${pack.name} CV package`,
          meta: "CV service",
          unit: price.amount,
          currency: price.currency,
        };
      })
      .filter(Boolean);

    const total = lines.reduce((sum, line) => sum + line.unit * line.qty, 0);

    return {
      country,
      currency,
      setCountry: (code) => {
        setCountryState(code);
        try {
          localStorage.setItem("ol_country", code);
        } catch {
          /* ignore */
        }
      },
      fromTHB,
      fromUSD,
      money,
      cart,
      lines,
      total,
      rateNote: ratesData.asOf,
    };
  }, [country, currency, items, cartOpen]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}

export { countryByCode };