// International dialling codes by country (ISO 3166 code, as used in currencies.json).
const DIAL = {
  US: "1", CA: "1", GB: "44", AU: "61", NZ: "64", IE: "353", NL: "31", FR: "33", DE: "49", ES: "34", IT: "39", PT: "351",
  BE: "32", GR: "30", NO: "47", DK: "45", SE: "46", CH: "41", PL: "48", RO: "40", AE: "971", SA: "966", QA: "974",
  KW: "965", OM: "968", BH: "973", IQ: "964", JO: "962", TR: "90", ZA: "27", NG: "234", GH: "233", KE: "254", TZ: "255",
  UG: "256", ZM: "260", AO: "244", MZ: "258", NA: "264", BW: "267", CM: "237", GA: "241", CI: "225", SN: "221", EG: "20",
  MA: "212", DZ: "213", LY: "218", IN: "91", PK: "92", BD: "880", LK: "94", NP: "977", PH: "63", ID: "62", MY: "60",
  TH: "66", VN: "84", SG: "65", CN: "86", HK: "852", JP: "81", KR: "82", BN: "673", MM: "95", BR: "55", MX: "52",
  AR: "54", CO: "57", CL: "56", PE: "51", GY: "592", SR: "597", TT: "1868", JM: "1876", AZ: "994", KZ: "7", RU: "7",
  UA: "380",
};

/** Dialling code for a country code, or "" when the country is not known (for example "Other country"). */
export const dialCode = (countryCode) => DIAL[String(countryCode || "").toUpperCase()] || "";
