/**
 * The subject, and the desk that speaks for it.
 *
 * Athar is not configured for a company any more. The subject is the Kingdom,
 * and the item of record is whatever the Saudi Press Agency filed — which is
 * the point of the tool: a government entity does not need a private corpus,
 * it needs its own national wire treated as the reference text.
 *
 * Everything below is taken from SPA's own site. The agency description is
 * quoted from the "Information about the agency" block on spa.gov.sa.
 */
export const KINGDOM = {
  name: "Kingdom of Saudi Arabia",
  short: "Saudi Arabia",
  nameAr: "المملكة العربية السعودية",
  capital: "Riyadh",
  /** The Kingdom's clock. Fixed offset — Saudi Arabia does not observe DST. */
  zone: "Asia/Riyadh",
} as const;

export const AGENCY = {
  name: "Saudi Press Agency",
  short: "SPA",
  nameAr: "وكالة الأنباء السعودية",
  abbrevAr: "واس",
  founded: 1971,
  site: "spa.gov.sa",
  /** SPA's own statement of purpose, from spa.gov.sa. */
  mission:
    "SPA seeks to be an influential voice of the Kingdom of Saudi Arabia in the Arab and Islamic worlds, as well as globally.",

  /**
   * The languages SPA's public site carries the record in.
   *
   * This is the number the whole product turns on. Everywhere outside this
   * list, the version a market reads is somebody else's translation of the
   * Kingdom's words — made at wire speed, by whoever was on shift.
   */
  publishesIn: ["arabic", "english"],
} as const;

/** Does the Kingdom's own wire speak this market's language? */
export const publishesIn = (langCode: string) =>
  (AGENCY.publishesIn as readonly string[]).includes(langCode);

/**
 * The Saudi actors already present in every market.
 *
 * The argument of the third screen: none of these need to be created. They
 * exist, they are staffed, and on any given day they are not pointed at the
 * same sentence. Streamlining them is the product.
 */
export const ACTORS = [
  {
    id: "ministry" as const,
    label: "Ministry or government entity",
    labelAr: "وزارة أو جهة حكومية",
    strength:
      "Owns the subject matter and can put a named official behind a figure. Nothing downstream can say more than the entity has cleared.",
  },
  {
    id: "embassy" as const,
    label: "Embassy",
    labelAr: "سفارة",
    strength:
      "Reaches the foreign ministry and the national press of one country directly, in that country's language and on its clock.",
  },
  {
    id: "consulate" as const,
    label: "Consulate",
    labelAr: "قنصلية",
    strength:
      "Sits in the commercial city rather than the political capital, which is usually where the business desk is.",
  },
  {
    id: "agency" as const,
    label: "SPA and Saudi outlets abroad",
    labelAr: "واس والمنصات السعودية بلغات أخرى",
    strength:
      "Publishes the record itself, in the market's language, so the wire has a citable original instead of a second-hand rendering.",
  },
  {
    id: "company" as const,
    label: "Saudi company in-market",
    labelAr: "شركة سعودية في السوق",
    strength:
      "Already has commercial relationships and a local communications desk. Speaks to trade press that will not take a government call.",
  },
  {
    id: "professional" as const,
    label: "Saudi professionals and academics",
    labelAr: "مختصون وأكاديميون سعوديون",
    strength:
      "Can appear as an expert rather than a spokesperson, which is the only route into an opinion page or a broadcast panel.",
  },
];

export const actorById = (id: string) => ACTORS.find((a) => a.id === id);
