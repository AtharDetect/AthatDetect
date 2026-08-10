import type { Frame, FrameId } from "./types";

/**
 * Framing in the Entman sense: a frame is not a topic, it is the selection of
 * what a reader is told the story is *about*. Two outlets can report identical
 * facts under different frames and leave audiences with incompatible
 * conclusions — which is exactly the failure this tool exists to catch, since
 * a translation can be word-perfect and still land inside the wrong frame.
 *
 * Markers are deliberately narrow. A wide list scores everything as everything
 * and the output stops meaning anything to the person reading it.
 */
export const FRAMES: Frame[] = [
  {
    id: "defence",
    label: "Defence & obligation",
    gloss: "Presented as an arrangement between states about who defends whom.",
    markers: [
      "defence", "defense", "mutual defence", "mutual defense", "collective security",
      "deterrence", "treaty", "agreement", "signatory", "obligation", "article 5",
      "armed attack", "military cooperation", "joint defence", "joint defense",
    ],
  },
  {
    id: "geopolitical",
    label: "Realignment",
    gloss: "Presented as a move in a contest for influence, usually away from someone.",
    markers: [
      "realign", "pivot", "bloc", "axis", "alliance", "leverage", "hedge",
      "counterweight", "sphere", "multipolar", "guarantor", "umbrella",
      "rivalry", "rival", "positioning", "clout", "post-american", "eroding",
    ],
  },
  {
    id: "energy",
    label: "Energy & supply",
    gloss: "Presented as barrels, shipping lanes and price.",
    markers: [
      "oil", "opec", "barrel", "crude", "refinery", "supply", "shipment",
      "tanker", "chokepoint", "hormuz", "strait", "shipping", "navigation",
      "gas", "lng", "energy price", "exports", "petrochemical",
    ],
  },
  {
    id: "faith",
    label: "Faith & the Two Holy Mosques",
    gloss: "Presented through Islam, pilgrimage and the Kingdom's custodial role.",
    markers: [
      "islamic", "muslim", "makkah", "mecca", "medina", "madinah", "hajj",
      "umrah", "pilgrim", "pilgrimage", "custodian", "holy mosque", "ummah",
      "sunni", "brotherhood", "solidarity",
    ],
  },
  {
    id: "economy",
    label: "Economy & investment",
    gloss: "Presented as commerce — capital, trade and operations.",
    markers: [
      "investment", "investor", "economy", "economic", "gdp", "trade",
      "capital", "diversification", "non-oil", "private sector", "revenue",
      "contract", "procurement", "growth", "startup", "fintech",
    ],
  },
  {
    id: "technology",
    label: "Technology & capability",
    gloss: "Presented as what the country can build, run and govern.",
    markers: [
      "artificial intelligence", "data centre", "data center", "chip",
      "semiconductor", "cloud", "digital", "compute", "adoption", "platform",
      "innovation", "research", "ethics", "governance framework",
    ],
  },
  {
    id: "humanitarian",
    label: "Relief & humanitarian",
    gloss: "Presented as aid, casualties and civilian consequence.",
    markers: [
      "relief", "aid", "humanitarian", "civilian", "wounded", "casualties",
      "displaced", "refugee", "famine", "shelter", "ksrelief", "food basket",
      "medical", "evacuation",
    ],
  },
  {
    id: "culture",
    label: "Culture & standing",
    gloss: "Presented as image, hosting and soft power.",
    markers: [
      "heritage", "tourism", "tourist", "festival", "entertainment", "film",
      "hosting", "expo", "olympic", "world cup", "museum", "unesco",
      "reputation", "image", "soft power",
    ],
  },
];

export const frameById = (id: FrameId) => FRAMES.find((f) => f.id === id)!;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Whole-word match with a simple plural, so "war" does not fire inside
 * "warehouse" and "ai" does not fire inside "said" — while "prices" still
 * matches the marker "price".
 */
const markerCache = new Map<string, RegExp>();
function hasMarker(text: string, marker: string): boolean {
  let re = markerCache.get(marker);
  if (!re) {
    re = new RegExp(`\\b${escapeRe(marker)}(?:s|es)?\\b`, "i");
    markerCache.set(marker, re);
  }
  return re.test(text);
}

/**
 * Score one piece of text against every frame and return the strongest, or
 * null when nothing matched.
 *
 * Returning null matters. An earlier version fell back to the market's usual
 * frame, so every headline carrying no framing signal was counted as evidence
 * of the very drift being measured — the prior quietly became the finding.
 * Unclassified items are excluded from the share and reported separately.
 */
export function classifyFrame(text: string): FrameId | null {
  let best: FrameId | null = null;
  let bestScore = 0;

  for (const frame of FRAMES) {
    let hits = 0;
    for (const marker of frame.markers) {
      if (hasMarker(text, marker)) hits += 1;
    }
    if (hits > bestScore) {
      bestScore = hits;
      best = frame.id;
    }
  }

  return best;
}
