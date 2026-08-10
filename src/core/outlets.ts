import type { OutletProfile } from "./types";

/**
 * How each outlet is funded, and how far it reaches.
 *
 * Funding is a matter of public record; political leaning is an argument. An
 * earlier version split coverage left/right, which does not travel — the axis
 * means something different in Cairo, Delhi and Berlin, and the classification
 * quietly became the analyst's opinion rather than a measurement.
 *
 * Funding type survives translation. "State-funded" means the same thing
 * everywhere, and it is the fact that actually predicts whether a desk will
 * reproduce an official statement or reframe it.
 *
 * `reach` matters separately: a wire's rendering is inherited by hundreds of
 * downstream papers, so a term that drifts at Reuters has drifted everywhere
 * by the evening. A national daily's rendering stops at its own border.
 */
const PROFILES: Record<string, OutletProfile> = {
  /* wires — what these file is what the world inherits */
  "Reuters": { funding: "commercial", reach: "wire" },
  "Associated Press": { funding: "nonprofit", reach: "wire" },
  "Agence France-Presse": { funding: "public", reach: "wire" },
  "Saudi Press Agency": { funding: "state", reach: "wire" },
  "Anadolu Agency": { funding: "state", reach: "wire" },
  "WAM": { funding: "state", reach: "wire" },
  "Qatar News Agency": { funding: "state", reach: "wire" },
  "Middle East News Agency": { funding: "state", reach: "wire" },
  "Associated Press of Pakistan": { funding: "state", reach: "wire" },
  "Press Trust of India": { funding: "commercial", reach: "wire" },
  "Xinhua": { funding: "state", reach: "wire" },
  "Kyodo News": { funding: "nonprofit", reach: "wire" },
  "Yonhap": { funding: "public", reach: "wire" },
  "Antara": { funding: "state", reach: "wire" },
  "TASS": { funding: "state", reach: "wire" },
  "RIA Novosti": { funding: "state", reach: "wire" },
  "Interfax": { funding: "commercial", reach: "wire" },
  "EFE": { funding: "public", reach: "wire" },
  "ANSA": { funding: "nonprofit", reach: "wire" },
  "dpa": { funding: "nonprofit", reach: "wire" },
  "IRNA": { funding: "state", reach: "wire" },
  "Australian Associated Press": { funding: "nonprofit", reach: "wire" },
  "Agência Brasil": { funding: "state", reach: "wire" },

  /* international broadcasters and papers read outside their own market */
  "BBC News": { funding: "public", reach: "international" },
  "Al Jazeera": { funding: "state", reach: "international" },
  "Al Jazeera English": { funding: "state", reach: "international" },
  "CNN": { funding: "commercial", reach: "international" },
  "The New York Times": { funding: "commercial", reach: "international" },
  "The Washington Post": { funding: "commercial", reach: "international" },
  "Financial Times": { funding: "commercial", reach: "international" },
  "The Guardian": { funding: "commercial", reach: "international" },
  "The Economist": { funding: "commercial", reach: "international" },
  "PBS NewsHour": { funding: "nonprofit", reach: "international" },
  "Deutsche Welle": { funding: "public", reach: "international" },
  "France 24": { funding: "public", reach: "international" },
  "TRT Haber": { funding: "state", reach: "international" },
  "Press TV": { funding: "state", reach: "international" },
  "Global Times": { funding: "state", reach: "international" },
  "China Daily": { funding: "state", reach: "international" },
  "NHK": { funding: "public", reach: "international" },
  "Al Arabiya": { funding: "commercial", reach: "international" },
  "The National": { funding: "state", reach: "international" },

  /* specialist and analytical — small audiences, disproportionate influence */
  "Breaking Defense": { funding: "commercial", reach: "specialist" },
  "Atlantic Council": { funding: "nonprofit", reach: "specialist" },
  "Council on Foreign Relations": { funding: "nonprofit", reach: "specialist" },
  "Chatham House": { funding: "nonprofit", reach: "specialist" },
  "Nikkei": { funding: "commercial", reach: "specialist" },
  "Caixin": { funding: "commercial", reach: "specialist" },
  "Zawya": { funding: "commercial", reach: "specialist" },
  "The Business Times": { funding: "commercial", reach: "specialist" },
  "Les Échos": { funding: "commercial", reach: "specialist" },
  "Il Sole 24 Ore": { funding: "commercial", reach: "specialist" },
  "Handelsblatt": { funding: "commercial", reach: "specialist" },
  "The Economic Times": { funding: "commercial", reach: "specialist" },
  "Mean.ceo": { funding: "commercial", reach: "specialist" },
  "News.az": { funding: "commercial", reach: "specialist" },

  /* national dailies */
  "Dawn": { funding: "commercial", reach: "national" },
  "Firstpost": { funding: "commercial", reach: "national" },
  "The Hindu": { funding: "commercial", reach: "national" },
  "The Times of India": { funding: "commercial", reach: "national" },
  "Daily Sabah": { funding: "state", reach: "national" },
  "Hürriyet": { funding: "commercial", reach: "national" },
  "Le Monde": { funding: "commercial", reach: "national" },
  "Le Figaro": { funding: "commercial", reach: "national" },
  "Frankfurter Allgemeine Zeitung": { funding: "commercial", reach: "national" },
  "Süddeutsche Zeitung": { funding: "commercial", reach: "national" },
  "Corriere della Sera": { funding: "commercial", reach: "national" },
  "La Repubblica": { funding: "commercial", reach: "national" },
  "El País": { funding: "commercial", reach: "national" },
  "El Mundo": { funding: "commercial", reach: "national" },
  "La Vanguardia": { funding: "commercial", reach: "national" },
  "Kommersant": { funding: "commercial", reach: "national" },
  "Al-Ahram": { funding: "state", reach: "national" },
  "Ahram Online": { funding: "state", reach: "national" },
  "Al-Masry Al-Youm": { funding: "commercial", reach: "national" },
  "Gulf News": { funding: "commercial", reach: "national" },
  "The Peninsula": { funding: "commercial", reach: "national" },
  "Tasnim News": { funding: "state", reach: "national" },
  "Mehr News": { funding: "state", reach: "national" },
  "Premium Times": { funding: "nonprofit", reach: "national" },
  "The Punch": { funding: "commercial", reach: "national" },
  "Vanguard": { funding: "commercial", reach: "national" },
  "ThisDay": { funding: "commercial", reach: "national" },
  "Daily Nation": { funding: "commercial", reach: "national" },
  "The Standard": { funding: "commercial", reach: "national" },
  "The EastAfrican": { funding: "commercial", reach: "national" },
  "News24": { funding: "commercial", reach: "national" },
  "Business Day": { funding: "commercial", reach: "national" },
  "Mail & Guardian": { funding: "commercial", reach: "national" },
  "SABC News": { funding: "public", reach: "national" },
  "The Straits Times": { funding: "commercial", reach: "national" },
  "Channel NewsAsia": { funding: "state", reach: "national" },
  "Kompas": { funding: "commercial", reach: "national" },
  "The Jakarta Post": { funding: "commercial", reach: "national" },
  "Tempo": { funding: "commercial", reach: "national" },
  "The Korea Herald": { funding: "commercial", reach: "national" },
  "Chosun Ilbo": { funding: "commercial", reach: "national" },
  "Asahi Shimbun": { funding: "commercial", reach: "national" },
  "The Globe and Mail": { funding: "commercial", reach: "national" },
  "CBC News": { funding: "public", reach: "national" },
  "National Post": { funding: "commercial", reach: "national" },
  "Folha de S.Paulo": { funding: "commercial", reach: "national" },
  "O Globo": { funding: "commercial", reach: "national" },
  "Estadão": { funding: "commercial", reach: "national" },
  "Reforma": { funding: "commercial", reach: "national" },
  "El Universal": { funding: "commercial", reach: "national" },
  "Milenio": { funding: "commercial", reach: "national" },
  "La Jornada": { funding: "commercial", reach: "national" },
  "The Sydney Morning Herald": { funding: "commercial", reach: "national" },
  "The Australian": { funding: "commercial", reach: "national" },
  "ABC News": { funding: "public", reach: "national" },
  "The News International": { funding: "commercial", reach: "national" },
  "Geo News": { funding: "commercial", reach: "national" },
  "The Korea Times": { funding: "commercial", reach: "national" },
};

export const FUNDING_LABEL: Record<OutletProfile["funding"], string> = {
  state: "State-funded",
  public: "Public broadcaster",
  commercial: "Commercial",
  nonprofit: "Non-profit or cooperative",
};

export const REACH_LABEL: Record<OutletProfile["reach"], string> = {
  wire: "Wire",
  international: "International",
  national: "National",
  specialist: "Specialist",
};

/**
 * Unknown outlets are classified `commercial`/`national` rather than dropped.
 *
 * Dropping them would quietly shrink the sample and change the shares, which
 * is a worse error than a slightly blunt default on an outlet nobody in the
 * corpus is arguing about.
 */
export function profileFor(outlet: string): OutletProfile {
  return PROFILES[outlet] ?? { funding: "commercial", reach: "national" };
}

export const isWire = (outlet: string) => profileFor(outlet).reach === "wire";
