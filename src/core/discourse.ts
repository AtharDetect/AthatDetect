import { classifyFrame, frameById } from "./frames";
import { countryByGdelt } from "./countries";
import { FUNDING_LABEL, profileFor } from "./outlets";
import type {
  Analysis,
  Band,
  CoverageItem,
  Dispatch,
  Evidence,
  FrameId,
  Measure,
  SourceGroup,
} from "./types";

/**
 * Discourse analysis against the Kingdom's own record.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  No model is asked for an opinion anywhere in this file.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  Four things are measured, because a government communications desk will not
 *  act on a number it cannot argue with in a meeting. Each one is computed
 *  from string comparisons between the SPA text and the published coverage,
 *  and each finding carries the exact fragment that triggered it so the
 *  interface can show the substitution inside its own sentence rather than
 *  asserting that one happened.
 *
 *  The same input produces the same score every time. A framing score that
 *  changes between runs is not evidence, and the desk will be asked to defend
 *  it in front of people who did not run it.
 */

/**
 * Weights.
 *
 * Silence carries the most because it is the finding a research audience
 * cannot get anywhere else. Framing and wording are visible to anyone who
 * reads the coverage; what a market declined to repeat is invisible by
 * construction, and only shows up when you hold the coverage against the
 * source text line by line. That is the measurement worth having.
 */
const WEIGHTS = { omission: 0.35, frame: 0.25, lexical: 0.22, attribution: 0.18 } as const;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** Whole-word-ish containment, tolerant of punctuation and case. */
function contains(haystack: string, needle: string): boolean {
  return haystack.toLowerCase().includes(needle.toLowerCase());
}

/** The searchable text of an item: its headline plus any captured fragment. */
const textOf = (item: CoverageItem) => `${item.title} ${item.excerpt ?? ""}`;

/* ------------------------------------------------------------------ frames */

function measureFrame(
  items: CoverageItem[],
  intended: FrameId,
): { measure: Measure; mix: Analysis["frameMix"]; worldFrame: FrameId; unclassified: number } {
  const counts = new Map<FrameId, number>();
  const examples = new Map<FrameId, CoverageItem>();
  let unclassified = 0;

  for (const item of items) {
    const f = classifyFrame(textOf(item));
    if (!f) {
      unclassified += 1;
      continue;
    }
    counts.set(f, (counts.get(f) ?? 0) + 1);
    if (!examples.has(f)) examples.set(f, item);
  }

  const classified = [...counts.values()].reduce((a, b) => a + b, 0);
  const mix = [...counts.entries()]
    .map(([frame, count]) => ({ frame, count, share: classified ? count / classified : 0 }))
    .sort((a, b) => b.count - a.count);

  const worldFrame = mix[0]?.frame ?? intended;
  const onMessage = classified ? (counts.get(intended) ?? 0) / classified : 1;
  const score = clamp((1 - onMessage) * 100);

  const evidence: Evidence[] = mix
    .filter((m) => m.frame !== intended)
    .slice(0, 4)
    .map((m) => {
      const ex = examples.get(m.frame)!;
      return {
        quote: ex.title,
        outlet: ex.outlet,
        url: ex.url,
        trigger: frameById(m.frame).label,
        note: `${Math.round(m.share * 100)}% of classified coverage reads this as ${frameById(
          m.frame,
        ).label.toLowerCase()} — ${frameById(m.frame).gloss.toLowerCase()}`,
      };
    });

  return {
    measure: {
      id: "frame",
      label: "Framing",
      plain: "What the coverage says the story is about",
      score,
      /* Branch on whether the dominant frame actually changed, not on the
         score. A market can put a quarter of its coverage somewhere else and
         still lead on the filed frame, and saying "filed as X, read as X" made
         the tool look like it could not read its own output. */
      headline:
        worldFrame === intended
          ? score < 20
            ? `Read here as ${frameById(intended).label.toLowerCase()}, which is how it was filed.`
            : `Still leads on ${frameById(intended).label.toLowerCase()} as filed, but ${Math.round(
                score,
              )}% of the coverage has moved elsewhere.`
          : `Filed as ${frameById(intended).label.toLowerCase()}. Read here as ${frameById(
              worldFrame,
            ).label.toLowerCase()}.`,
      evidence,
    },
    mix,
    worldFrame,
    unclassified,
  };
}

/* ----------------------------------------------------------------- lexical */

/**
 * The strongest measure in the tool, because it needs no interpretation.
 *
 * SPA wrote a term. Either an outlet reproduced it or it reached for something
 * else. Severity is how far the substitution moves the meaning — not how rude
 * it is. "Mecca" for "Makkah" is a transliteration; "Deterrence" for "Defence"
 * changes what the instrument is.
 */
function measureLexical(items: CoverageItem[], dispatch: Dispatch): Measure {
  const evidence: Evidence[] = [];
  let weighted = 0;
  let possible = 0;

  for (const term of dispatch.officialTerms) {
    possible += 1;
    let worst = 0;

    for (const variant of term.variants) {
      for (const item of items) {
        const text = textOf(item);
        if (!contains(text, variant.term)) continue;
        // An outlet that used the official term as well is quoting, not
        // substituting — the official wording is present for the reader.
        if (contains(text, term.official)) continue;

        worst = Math.max(worst, variant.severity);
        if (evidence.length < 6) {
          evidence.push({
            quote: item.excerpt ?? item.title,
            outlet: item.outlet,
            url: item.url,
            trigger: variant.term,
            note: variant.effect,
          });
        }
      }
    }
    weighted += worst;
  }

  const score = clamp(possible ? (weighted / possible) * 100 : 0);

  return {
    id: "lexical",
    label: "Lexicon",
    plain: "Which of the Kingdom's own terms were replaced",
    score,
    headline: evidence.length
      ? `${evidence.length} substitution${evidence.length === 1 ? "" : "s"} found against the wording in the record.`
      : "Coverage is using the Kingdom's own terms.",
    evidence,
  };
}

/* ------------------------------------------------------------- attribution */

/**
 * Whether the Kingdom is the author of the sentence or its object.
 *
 * Coverage that names Saudi Arabia or its agency is reproducing a statement.
 * Coverage that hedges is relaying a rumour in the same words — and a desk
 * that cannot cite an original will reach for an analyst who will speak.
 */
function measureAttribution(items: CoverageItem[]): Measure {
  const NAMED = ["saudi press agency", "spa", "joint statement", "the kingdom", "saudi arabia said", "according to"];
  const evidence: Evidence[] = [];
  let named = 0;

  for (const item of items) {
    const text = textOf(item).toLowerCase();
    const hit = NAMED.some((n) => text.includes(n));
    if (hit) named += 1;
    else if (evidence.length < 4) {
      evidence.push({
        quote: item.title,
        outlet: item.outlet,
        url: item.url,
        note: "Carries no visible attribution to the Kingdom or to the joint statement, so the reader meets the claim without its source.",
      });
    }
  }

  const share = items.length ? named / items.length : 1;
  const score = clamp((1 - share) * 100);

  return {
    id: "attribution",
    label: "Attribution",
    plain: "Whether the Kingdom is named as the source",
    score,
    headline: `${named} of ${items.length} items point back to the Kingdom or its statement.`,
    evidence,
  };
}

/* ---------------------------------------------------------------- omission */

function measureOmission(items: CoverageItem[], dispatch: Dispatch): Measure {
  const corpus = items.map(textOf).join(" ").toLowerCase();
  const missing = dispatch.keyClaims.filter(
    (claim) => !claim.tokens.some((t) => corpus.includes(t.toLowerCase())),
  );

  const score = clamp(
    dispatch.keyClaims.length ? (missing.length / dispatch.keyClaims.length) * 100 : 0,
  );

  return {
    id: "omission",
    label: "Silence",
    plain: "Stated facts that did not travel",
    score,
    headline: missing.length
      ? `${missing.length} of ${dispatch.keyClaims.length} stated points are absent from every item published here.`
      : "Every stated point survived into this market's coverage.",
    evidence: missing.map((claim) => ({
      quote: claim.label,
      outlet: "Absent from all coverage read here",
      note:
        "Present in the source text and reproduced by no outlet in this market. An absence is not proof of intent — an editor cutting for length leaves the same trace as an editor cutting for effect — but it is the point at which a reader here stopped receiving what was said, and it is checkable against the record.",
    })),
  };
}

/* ------------------------------------------------------------- source mix */

function sourceMix(items: CoverageItem[]): SourceGroup[] {
  const groups = new Map<string, CoverageItem[]>();
  for (const item of items) {
    const key = profileFor(item.outlet).funding;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return [...groups.entries()]
    .map(([key, list]) => {
      const frameCounts = new Map<FrameId, number>();
      for (const i of list) {
        const f = classifyFrame(textOf(i));
        if (f) frameCounts.set(f, (frameCounts.get(f) ?? 0) + 1);
      }
      const frame = [...frameCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
      return {
        key,
        label: FUNDING_LABEL[key as keyof typeof FUNDING_LABEL],
        count: list.length,
        share: items.length ? list.length / items.length : 0,
        frame,
        outlets: [...new Set(list.map((i) => i.outlet))].slice(0, 5),
      };
    })
    .sort((a, b) => b.count - a.count);
}

/* --------------------------------------------------------------- assembly */

export function bandFor(index: number): Band {
  if (index < 25) return "aligned";
  if (index < 50) return "watch";
  if (index < 75) return "diverging";
  return "contested";
}

export const BAND_LABEL: Record<Band, string> = {
  aligned: "Aligned",
  watch: "Watch",
  diverging: "Diverging",
  contested: "Contested",
};

export function analyse(
  dispatch: Dispatch,
  intendedFrame: FrameId,
  items: CoverageItem[],
): Analysis {
  const frame = measureFrame(items, intendedFrame);
  const lexical = measureLexical(items, dispatch);
  const attribution = measureAttribution(items);
  const omission = measureOmission(items, dispatch);

  const measures: Measure[] = [frame.measure, lexical, attribution, omission];

  const index = clamp(
    frame.measure.score * WEIGHTS.frame +
      lexical.score * WEIGHTS.lexical +
      attribution.score * WEIGHTS.attribution +
      omission.score * WEIGHTS.omission,
  );

  return {
    index,
    band: bandFor(index),
    measures,
    frameMix: frame.mix,
    worldFrame: frame.worldFrame,
    intendedFrame,
    reading: {
      filedAs: frameById(intendedFrame).label,
      readsAs: frameById(frame.worldFrame).label,
      shifted: frame.worldFrame !== intendedFrame,
      statement:
        frame.worldFrame !== intendedFrame
          ? `Filed as ${frameById(intendedFrame).label.toLowerCase()}. Reads here as ${frameById(frame.worldFrame).label.toLowerCase()}.`
          : `Filed as ${frameById(intendedFrame).label.toLowerCase()}, and read here as ${frameById(frame.worldFrame).label.toLowerCase()}.`,
    },
    sampleSize: items.length,
    unclassified: frame.unclassified,
    sourceMix: sourceMix(items),
    generatedAt: new Date().toISOString(),
  };
}

export const measureWeight = (id: Measure["id"]) => WEIGHTS[id];

/**
 * Every country we hold coverage for, scored on its own terms and ranked.
 *
 * This is what replaced the old region reading. "Where do I look first" is a
 * real question, and the honest answer is a list of countries each measured
 * against its own press — not one number smeared across a continent.
 */
export function rankCountries(
  dispatchOf: (themeId: string) => Dispatch,
  coverageOf: (gdelt: string) => { themeId: string; items: CoverageItem[] } | null,
  codes: string[],
): { gdelt: string; name: string; count: number; index: number; band: Band }[] {
  const rows: { gdelt: string; name: string; count: number; index: number; band: Band }[] = [];

  for (const code of codes) {
    const found = coverageOf(code);
    if (!found || found.items.length === 0) continue;
    const dispatch = dispatchOf(found.themeId);
    const report = analyse(dispatch, classifyFrame(`${dispatch.headline} ${dispatch.body}`) ?? "defence", found.items);
    rows.push({
      gdelt: code,
      name: countryByGdelt(code)?.name ?? code,
      count: found.items.length,
      index: report.index,
      band: report.band,
    });
  }

  return rows.sort((a, b) => b.index - a.index);
}

/* ------------------------------------------------------- comparative base */

/**
 * The same theme, measured across every market that carried it.
 *
 * ── Why this exists ──
 *
 * A single-market reading is an observation, not a finding. Framing research
 * has a known weakness here: the literature measures salience within one
 * corpus and rarely holds two markets against each other, so a study can
 * report that a press framed something a particular way without establishing
 * whether that was distinctive or simply what everyone did that week.
 *
 * A think tank cannot publish "France framed it as realignment". It can
 * publish "France framed it as realignment where six of eight comparable
 * markets did not", and only the second is an argument. This produces the
 * comparison from the same deterministic measurement, so the baseline and the
 * case are computed identically and the difference between them means
 * something.
 */
export interface MarketComparison {
  gdelt: string;
  name: string;
  index: number;
  band: Band;
  items: number;
  /** Stated facts this market did not carry. */
  silences: number;
  frame: FrameId;
}

export function compareMarkets(
  dispatch: Dispatch,
  intendedFrame: FrameId,
  corpora: { gdelt: string; items: CoverageItem[] }[],
): MarketComparison[] {
  return corpora
    .filter((c) => c.items.length > 0 && c.gdelt !== "SA")
    .map((c) => {
      const report = analyse(dispatch, intendedFrame, c.items);
      return {
        gdelt: c.gdelt,
        name: countryByGdelt(c.gdelt)?.name ?? c.gdelt,
        index: report.index,
        band: report.band,
        items: c.items.length,
        silences: report.measures.find((m) => m.id === "omission")?.evidence.length ?? 0,
        frame: report.worldFrame,
      };
    })
    .sort((a, b) => b.index - a.index);
}

/**
 * Where one market sits in a comparison, in terms a paper can use.
 *
 * Rank decides the verdict, not distance from the median. An earlier version
 * used the gap alone and produced the sentence "ranks 2 of 13 ... sits close
 * to the middle of the field", which is nonsense to anyone reading the table
 * underneath it. Where a market places among its peers is the claim; the
 * median gap is the size of it.
 */
export function positionOf(
  gdelt: string,
  rows: MarketComparison[],
): {
  rank: number;
  of: number;
  median: number;
  gap: number;
  standing: "high" | "mid" | "low";
} | null {
  if (rows.length < 2) return null;
  const i = rows.findIndex((r) => r.gdelt === gdelt);
  if (i === -1) return null;

  const sorted = [...rows].map((r) => r.index).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);

  const rank = i + 1;
  const quartile = Math.max(1, Math.ceil(rows.length / 4));
  const standing: "high" | "mid" | "low" =
    rank <= quartile ? "high" : rank > rows.length - quartile ? "low" : "mid";

  return { rank, of: rows.length, median, gap: rows[i].index - median, standing };
}

