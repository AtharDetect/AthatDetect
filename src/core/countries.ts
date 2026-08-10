import type { Country } from "./types";

/**
 * Twenty-six countries that move the international conversation.
 *
 * This is not a list of markets Saudi Arabia trades with — it is a list of
 * presses whose reading of the Kingdom is inherited elsewhere. Which is a
 * different and much shorter list. A national paper that reproduces the wire
 * verbatim adds nothing to a monitoring picture; the wire desk it copied from
 * is the thing to watch.
 *
 * `location` is the **media hub**, not the country's geographic centroid. On a
 * monitoring instrument a dot means "the desk that writes about you sits
 * here". For Russia those two points are three thousand kilometres apart, and
 * putting Russia's marker in central Siberia while filing it under Europe was
 * the single most visibly wrong thing on the old globe.
 *
 * `note` carries a fact established from published reporting, and is null
 * wherever there is nothing sourced to put in it. An invented relationship
 * produces a plan nobody can execute.
 */
export const COUNTRIES: Country[] = [
  /* ------------------------------------------------------ North America */
  {
    id: "us", region: "north-america",
    name: "United States", hub: "Washington · New York",
    location: [38.9, -77.04], language: "English", langCode: "english", gdelt: "US",
    outlets: ["Reuters", "The New York Times", "The Washington Post", "CNN", "PBS NewsHour"],
    zone: "America/New_York",
    register:
      "Consequence first. Attribution belongs in the opening clause or the desk treats the statement as a claim rather than a fact.",
    note:
      "Coverage of the Makkah agreement is written through the question of whether Washington is still the Gulf's security guarantor.",
  },
  {
    id: "ca", region: "north-america",
    name: "Canada", hub: "Toronto",
    location: [43.65, -79.38], language: "English · French", langCode: "english", gdelt: "CA",
    outlets: ["The Globe and Mail", "CBC News", "National Post"],
    zone: "America/Toronto",
    register: "Institutional and policy-literate. Inherits the US framing, then applies a multilateral read to it.",
    note: null,
  },

  /* ------------------------------------------------------ Latin America */
  {
    id: "br", region: "latin-america",
    name: "Brazil", hub: "São Paulo",
    location: [-23.55, -46.63], language: "Portuguese", langCode: "portuguese", gdelt: "BR",
    outlets: ["Folha de S.Paulo", "O Globo", "Estadão", "Agência Brasil"],
    zone: "America/Sao_Paulo",
    register: "Energy pricing and food trade are the durable threads. Comfortable with scale, sceptical of abstraction.",
    note: null,
  },
  {
    id: "mx", region: "latin-america",
    name: "Mexico", hub: "Mexico City",
    location: [19.43, -99.13], language: "Spanish", langCode: "spanish", gdelt: "MX",
    outlets: ["Reforma", "El Universal", "Milenio", "La Jornada"],
    zone: "America/Mexico_City",
    register: "Narrative-led, and reads the Gulf almost entirely through the oil price and through Washington.",
    note: null,
  },

  /* -------------------------------------------------------------- Europe */
  {
    id: "uk", region: "europe",
    name: "United Kingdom", hub: "London",
    location: [51.51, -0.13], language: "English", langCode: "english", gdelt: "UK",
    outlets: ["Reuters", "BBC News", "Financial Times", "The Guardian", "The Economist"],
    zone: "Europe/London",
    register:
      "Terse and verb-forward. Whatever the London wire desk files is inherited worldwide within hours, including its choice of proper nouns.",
    note:
      "Reuters and BBC copy is the origin of most third-country renderings of Saudi announcements, so a term that drifts here drifts everywhere.",
  },
  {
    id: "fr", region: "europe",
    name: "France", hub: "Paris",
    location: [48.86, 2.35], language: "French", langCode: "french", gdelt: "FR",
    outlets: ["Agence France-Presse", "Le Monde", "Le Figaro", "France 24", "Les Échos"],
    zone: "Europe/Paris",
    register: "Formal register. Diplomatic vocabulary carries weight and institutional titles are expected in full on first mention.",
    note: null,
  },
  {
    id: "de", region: "europe",
    name: "Germany", hub: "Berlin",
    location: [52.52, 13.4], language: "German", langCode: "german", gdelt: "GM",
    outlets: ["dpa", "Frankfurter Allgemeine Zeitung", "Süddeutsche Zeitung", "Deutsche Welle"],
    zone: "Europe/Berlin",
    register: "Precision-led. Treaty language and legal obligation travel; unquantified commitment does not.",
    note: null,
  },
  {
    id: "it", region: "europe",
    name: "Italy", hub: "Rome",
    location: [41.9, 12.5], language: "Italian", langCode: "italian", gdelt: "IT",
    outlets: ["ANSA", "Corriere della Sera", "La Repubblica", "Il Sole 24 Ore"],
    zone: "Europe/Rome",
    register: "Energy and Mediterranean security dominate. Bilateral framing lands better than regional.",
    note: null,
  },
  {
    id: "es", region: "europe",
    name: "Spain", hub: "Madrid",
    location: [40.42, -3.7], language: "Spanish", langCode: "spanish", gdelt: "SP",
    outlets: ["EFE", "El País", "El Mundo", "La Vanguardia"],
    zone: "Europe/Madrid",
    register: "EFE's rendering is what most of Latin America reads, so Madrid is two markets rather than one.",
    note: null,
  },
  {
    id: "ru", region: "europe",
    name: "Russia", hub: "Moscow",
    location: [55.76, 37.62], language: "Russian", langCode: "russian", gdelt: "RS",
    outlets: ["TASS", "RIA Novosti", "Interfax", "Kommersant"],
    zone: "Europe/Moscow",
    register: "Market-mechanical on energy, and reads any Western security arrangement as a balance-of-power move by default.",
    note: null,
  },

  /* ------------------------------------------ Middle East & North Africa */
  {
    id: "ae", region: "mena",
    name: "United Arab Emirates", hub: "Dubai · Abu Dhabi",
    location: [25.2, 55.27], language: "Arabic · English", langCode: "arabic", gdelt: "AE",
    outlets: ["WAM", "The National", "Al Arabiya", "Gulf News", "Zawya"],
    zone: "Asia/Dubai",
    register: "Business-first and fast. Publishes in Arabic and English simultaneously, so a term set here propagates in both.",
    note:
      "The Kingdom publicly declared full solidarity with the UAE after the Strait of Hormuz tanker attack of 8 August 2026.",
  },
  {
    id: "qa", region: "mena",
    name: "Qatar", hub: "Doha",
    location: [25.29, 51.53], language: "Arabic · English", langCode: "arabic", gdelt: "QA",
    outlets: ["Al Jazeera", "Al Jazeera English", "Qatar News Agency", "The Peninsula"],
    zone: "Asia/Qatar",
    register:
      "Al Jazeera's English service is read as a global outlet rather than a regional one, and its wording is picked up far outside the Gulf.",
    note:
      "Al Jazeera's own copy on 9 August 2026 rendered the agreement as the Mecca Joint Deterrence Agreement in body text while its headline said defence pact.",
  },
  {
    id: "eg", region: "mena",
    name: "Egypt", hub: "Cairo",
    location: [30.04, 31.24], language: "Arabic", langCode: "arabic", gdelt: "EG",
    outlets: ["Middle East News Agency", "Al-Ahram", "Ahram Online", "Al-Masry Al-Youm"],
    zone: "Africa/Cairo",
    register: "Arabic framing set in Cairo re-enters the whole region quickly, and is read closely in the Gulf.",
    note:
      "Türkiye's foreign minister called Egypt a natural partner for the agreement and said he expects Cairo to join once technical issues are resolved.",
  },
  {
    id: "tr", region: "mena",
    name: "Türkiye", hub: "Istanbul · Ankara",
    location: [41.01, 28.98], language: "Turkish", langCode: "turkish", gdelt: "TU",
    outlets: ["Anadolu Agency", "TRT Haber", "Daily Sabah", "Hürriyet"],
    zone: "Europe/Istanbul",
    register: "A signatory press. Reports the agreement as its own achievement, which makes its framing favourable but not neutral.",
    note: "A signatory to the Makkah Joint Defence Agreement, signed at Al-Safa Palace on 7 August 2026.",
  },
  {
    id: "ir", region: "mena",
    name: "Iran", hub: "Tehran",
    location: [35.69, 51.39], language: "Persian", langCode: "persian", gdelt: "IR",
    outlets: ["IRNA", "Tasnim News", "Mehr News", "Press TV"],
    zone: "Asia/Tehran",
    register:
      "An adversarial press during an active conflict. Nothing unqualified survives here; dates, figures and named sources are the only things that blunt the prior.",
    note:
      "The Kingdom's foreign ministry publicly held Iran responsible for the Strait of Hormuz tanker attack of 8 August 2026.",
  },

  /* -------------------------------------------------- Sub-Saharan Africa */
  {
    id: "ng", region: "africa",
    name: "Nigeria", hub: "Lagos · Abuja",
    location: [6.52, 3.38], language: "English", langCode: "english", gdelt: "NI",
    outlets: ["Premium Times", "The Punch", "Vanguard", "ThisDay"],
    zone: "Africa/Lagos",
    register: "Energy and pilgrimage are the two standing threads. Commitments are judged against delivery history, so dates matter.",
    note: null,
  },
  {
    id: "ke", region: "africa",
    name: "Kenya", hub: "Nairobi",
    location: [-1.29, 36.82], language: "English · Swahili", langCode: "english", gdelt: "KE",
    outlets: ["Daily Nation", "The Standard", "The EastAfrican"],
    zone: "Africa/Nairobi",
    register: "The regional hub for East African pickup. Trade corridors and Red Sea security are the entry points.",
    note: null,
  },
  {
    id: "za", region: "africa",
    name: "South Africa", hub: "Johannesburg",
    location: [-26.2, 28.05], language: "English", langCode: "english", gdelt: "SF",
    outlets: ["News24", "Business Day", "Mail & Guardian", "SABC News"],
    zone: "Africa/Johannesburg",
    register: "Non-aligned by instinct. Reads Gulf security arrangements through a multipolarity frame rather than a Western one.",
    note: null,
  },

  /* ---------------------------------------------------------- South Asia */
  {
    id: "in", region: "south-asia",
    name: "India", hub: "New Delhi",
    location: [28.61, 77.21], language: "English · Hindi", langCode: "english", gdelt: "IN",
    outlets: ["Press Trust of India", "The Hindu", "The Times of India", "Firstpost", "The Economic Times"],
    zone: "Asia/Kolkata",
    register:
      "Reads any Saudi–Pakistan arrangement through its own security position first, and the economic relationship second.",
    note:
      "Indian coverage of the Makkah agreement led on the implications for India rather than on the agreement's stated purpose.",
  },
  {
    id: "pk", region: "south-asia",
    name: "Pakistan", hub: "Islamabad · Karachi",
    location: [33.68, 73.05], language: "Urdu · English", langCode: "english", gdelt: "PK",
    outlets: ["Dawn", "Associated Press of Pakistan", "The News International", "Geo News"],
    zone: "Asia/Karachi",
    register:
      "A signatory press, and the one that most consistently reproduced the agreement's official name rather than the wire's shortening of it.",
    note: "A signatory to the Makkah Joint Defence Agreement, signed at Al-Safa Palace on 7 August 2026.",
  },

  /* ----------------------------------------------- East & Southeast Asia */
  {
    id: "cn", region: "east-asia",
    name: "China", hub: "Beijing",
    location: [39.9, 116.4], language: "Chinese", langCode: "chinese", gdelt: "CH",
    outlets: ["Xinhua", "Global Times", "China Daily", "Caixin"],
    zone: "Asia/Shanghai",
    register: "Specifics travel, adjectives do not. Energy security and supply routes are the standing interest.",
    note: null,
  },
  {
    id: "jp", region: "east-asia",
    name: "Japan", hub: "Tokyo",
    location: [35.69, 139.69], language: "Japanese", langCode: "japanese", gdelt: "JA",
    outlets: ["Kyodo News", "Nikkei", "NHK", "Asahi Shimbun"],
    zone: "Asia/Tokyo",
    register: "Supply security above all. Volumes, timelines and named counterparties get reproduced; framing language does not.",
    note: null,
  },
  {
    id: "kr", region: "east-asia",
    name: "South Korea", hub: "Seoul",
    location: [37.57, 126.98], language: "Korean", langCode: "korean", gdelt: "KS",
    outlets: ["Yonhap", "The Korea Herald", "Chosun Ilbo"],
    zone: "Asia/Seoul",
    register: "Construction, shipbuilding and shipping-lane risk. Reads the Gulf as an operating environment, not a story.",
    note: null,
  },
  {
    id: "id", region: "east-asia",
    name: "Indonesia", hub: "Jakarta",
    location: [-6.21, 106.85], language: "Indonesian", langCode: "indonesian", gdelt: "ID",
    outlets: ["Antara", "Kompas", "The Jakarta Post", "Tempo"],
    zone: "Asia/Jakarta",
    register:
      "The world's largest Muslim population reads Makkah datelines closely. Pilgrimage and the Two Holy Mosques are the durable frame.",
    note: null,
  },
  {
    id: "sg", region: "east-asia",
    name: "Singapore", hub: "Singapore",
    location: [1.35, 103.82], language: "English", langCode: "english", gdelt: "SN",
    outlets: ["The Straits Times", "Channel NewsAsia", "The Business Times"],
    zone: "Asia/Singapore",
    register: "The regional desk of record for institutional readers. Sets the Asian read on Gulf risk.",
    note: null,
  },

  /* ------------------------------------------------------------- Oceania */
  {
    id: "au", region: "oceania",
    name: "Australia", hub: "Sydney",
    location: [-33.87, 151.21], language: "English", langCode: "english", gdelt: "AS",
    outlets: ["Australian Associated Press", "The Sydney Morning Herald", "The Australian", "ABC News"],
    zone: "Australia/Sydney",
    register:
      "Inherits the London wire almost verbatim, then applies a resources read. Whatever term Reuters chose is the term that lands here.",
    note: null,
  },
];

/** Where the record is filed from. Every arc on the globe starts here. */
export const HOME = {
  id: "sa",
  name: "Saudi Arabia",
  hub: "Riyadh",
  location: [24.71, 46.68] as [number, number],
};

export const countryById = (id: string) => COUNTRIES.find((c) => c.id === id);
export const countryByGdelt = (code: string) => COUNTRIES.find((c) => c.gdelt === code);
