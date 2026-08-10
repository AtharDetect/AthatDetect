import { COUNTRIES } from "./countries";
import type { Region } from "./types";

/**
 * Eight regions. The globe opens on these, not on countries.
 *
 * Two rules govern the numbers below, and both exist because an earlier
 * version got them wrong:
 *
 * 1. `location` sits on **land**, inside the region it names. A label floating
 *    in an ocean between its own countries reads as a mistake even when the
 *    arithmetic is right.
 * 2. `zoom` is per-region, because the regions are not the same size. Europe
 *    fits in a few degrees and wants a close view; East Asia runs from Seoul
 *    to Jakarta and needs a wide one. A single zoom level either buried Europe
 *    in a pile or pushed half of Asia over the horizon.
 */
export const REGIONS: Region[] = [
  {
    id: "north-america",
    name: "North America",
    short: "N. America",
    location: [44, -96], // South Dakota — central, on land
    zoom: 1.5,
    draftLang: "english",
    draftLanguage: "English",
    zone: "America/New_York",
  },
  {
    id: "latin-america",
    name: "Latin America",
    short: "Latin America",
    location: [-13, -57], // Mato Grosso, Brazil
    zoom: 1.42,
    draftLang: "spanish",
    draftLanguage: "Spanish",
    zone: "America/Sao_Paulo",
  },
  {
    id: "europe",
    name: "Europe",
    short: "Europe",
    location: [50, 11], // Thuringia — the geographic middle of the six
    zoom: 1.82,
    draftLang: "french",
    draftLanguage: "French",
    zone: "Europe/Paris",
  },
  {
    id: "mena",
    name: "Middle East & North Africa",
    short: "MENA",
    location: [29.5, 39], // northern Arabian peninsula, clear of Riyadh itself
    zoom: 1.7,
    draftLang: "arabic",
    draftLanguage: "Arabic",
    zone: "Asia/Dubai",
  },
  {
    id: "africa",
    name: "Sub-Saharan Africa",
    short: "Africa",
    location: [2, 21], // Congo basin
    zoom: 1.5,
    draftLang: "english",
    draftLanguage: "English",
    zone: "Africa/Lagos",
  },
  {
    id: "south-asia",
    name: "South Asia",
    short: "S. Asia",
    location: [27, 74], // Rajasthan, between Delhi and Islamabad
    zoom: 1.88,
    draftLang: "english",
    draftLanguage: "English",
    zone: "Asia/Karachi",
  },
  {
    id: "east-asia",
    name: "East & Southeast Asia",
    short: "East Asia",
    location: [24, 113], // Guangdong — on land, central to Seoul–Jakarta
    zoom: 1.3,
    draftLang: "chinese",
    draftLanguage: "Chinese",
    zone: "Asia/Singapore",
  },
  {
    id: "oceania",
    name: "Oceania",
    short: "Oceania",
    location: [-25, 134], // central Australia
    zoom: 1.66,
    draftLang: "english",
    draftLanguage: "English",
    zone: "Australia/Sydney",
  },
];

export const regionById = (id: string) => REGIONS.find((r) => r.id === id);

export const countriesInRegion = (regionId: string) =>
  COUNTRIES.filter((c) => c.region === regionId);

export const regionOf = (countryId: string) =>
  REGIONS.find((r) => r.id === COUNTRIES.find((c) => c.id === countryId)?.region);
