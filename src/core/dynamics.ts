import { isWire, profileFor } from "./outlets";
import type { Analysis, CoverageItem, Dispatch } from "./types";

/**
 * How the story moved through a market, and how much it matters.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  Why this exists
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  The four measures say how far coverage sits from the record. They do not
 *  say how it got there, or whether it is the kind of gap that matters. Those
 *  are the two questions a researcher asks next, and both are answerable from
 *  data already in the corpus rather than from anybody's judgement:
 *
 *   · **Dynamics** — every item carries a filing timestamp and an outlet whose
 *     reach is a matter of record. Order them and the market's own sequence
 *     appears: who filed first, whether a wire led, and whether a substitution
 *     was present in the first item or entered later. A term that arrives in
 *     the opening wire copy and is then repeated is a different problem from
 *     one a national desk invented on day two, and the remedies are different.
 *
 *   · **Gravity** — a score of 67 means nothing on its own. What a reader
 *     needs is the mechanism: which measure is carrying the number, and what
 *     that specific failure does to a reader in that market.
 *
 *  Everything below is computed. Where the corpus cannot support a statement,
 *  the field is null and the interface says nothing rather than guessing.
 */

export interface CascadeItem {
  outlet: string;
  at: string;
  isWire: boolean;
  /** The official term's substitute, where this item carried one. */
  variant: string | null;
}

export interface Dynamics {
  firstAt: string;
  lastAt: string;
  /** Hours between the first and last item in this market. */
  windowHours: number;
  /** Hours between the record being filed and this market's first item. */
  latencyHours: number | null;
  first: CascadeItem;
  /** True when the earliest item came from a wire. */
  wireLed: boolean;
  /**
   * Where the first substitution appeared, if any did. Null when the market
   * used the record's own wording throughout.
   */
  substitutionEnteredWith: CascadeItem | null;
  /** True when the substitution was already present in the market's first item. */
  arrivedSubstituted: boolean;
  cascade: CascadeItem[];
  /** Downstream outlets that repeated a variant after it first appeared. */
  repeatedAfter: number;
}

const hours = (a: string, b: string) =>
  Math.max(0, Math.round(((+new Date(b) - +new Date(a)) / 3_600_000) * 10) / 10);

export function readDynamics(dispatch: Dispatch, items: CoverageItem[]): Dynamics | null {
  const local = items.filter((i) => i.country !== "SA");
  if (local.length === 0) return null;

  const variants = dispatch.officialTerms.flatMap((t) =>
    t.variants.map((v) => ({ term: v.term, official: t.official })),
  );

  const cascade: CascadeItem[] = [...local]
    .sort((a, b) => +new Date(a.seenAt) - +new Date(b.seenAt))
    .map((i) => {
      const text = `${i.title} ${i.excerpt ?? ""}`.toLowerCase();
      const hit = variants.find(
        (v) => text.includes(v.term.toLowerCase()) && !text.includes(v.official.toLowerCase()),
      );
      return {
        outlet: i.outlet,
        at: i.seenAt,
        isWire: isWire(i.outlet),
        variant: hit?.term ?? null,
      };
    });

  const firstSub = cascade.find((c) => c.variant !== null) ?? null;
  const repeatedAfter = firstSub
    ? cascade.filter((c) => c.variant !== null && +new Date(c.at) > +new Date(firstSub.at)).length
    : 0;

  return {
    firstAt: cascade[0].at,
    lastAt: cascade[cascade.length - 1].at,
    windowHours: hours(cascade[0].at, cascade[cascade.length - 1].at),
    latencyHours: dispatch.issuedAt ? hours(dispatch.issuedAt, cascade[0].at) : null,
    first: cascade[0],
    wireLed: cascade[0].isWire,
    substitutionEnteredWith: firstSub,
    arrivedSubstituted: firstSub !== null && firstSub.at === cascade[0].at,
    cascade,
    repeatedAfter,
  };
}

/* ------------------------------------------------------------------ gravity */

export interface Gravity {
  /** The measure carrying the score. */
  driver: string;
  /** One line naming the mechanism, not the number. */
  mechanism: string;
  /** What it costs a reader in this market. */
  consequence: string;
  /** How far it is likely to spread, given who published. */
  reach: string;
}

/**
 * What the number means, in consequence rather than arithmetic.
 *
 * A score is only useful if the reader can say what would be different if it
 * were lower. Each branch names the specific failure and what it does to
 * somebody reading that market's press — not "drift is high", which tells a
 * policy researcher nothing they can put in a paragraph.
 */
export function readGravity(
  analysis: Analysis,
  dynamics: Dynamics | null,
  items: CoverageItem[],
  countryName: string,
): Gravity {
  const worst = [...analysis.measures].sort((a, b) => b.score - a.score)[0];
  const wireCount = items.filter((i) => profileFor(i.outlet).reach === "wire").length;
  const intlCount = items.filter((i) => profileFor(i.outlet).reach === "international").length;

  const reach =
    wireCount > 0
      ? `A wire carried this. Whatever wording it used is inherited by downstream papers in markets nobody has read yet, which makes ${countryName} a source of the problem elsewhere rather than only a site of it.`
      : intlCount > 0
        ? "An outlet read well outside its own market carried this, so the reading travels further than the country it was filed in."
        : "Coverage here is national in reach. The effect is contained in this market, which makes it cheaper to address and easier to measure again.";

  switch (worst.id) {
    case "omission":
      return {
        driver: "Silence",
        mechanism: `${worst.evidence.length} stated point${worst.evidence.length === 1 ? "" : "s"} from the record appear in no item published here.`,
        consequence: `A reader in ${countryName} can follow this story attentively and still never encounter those points. This is not a dispute about interpretation — the material never arrived, so there is nothing for a reader to disagree with or verify.`,
        reach,
      };
    case "frame":
      return {
        driver: "Framing",
        mechanism: `The dominant reading here is ${analysis.reading.readsAs.toLowerCase()}, where the record puts the story in ${analysis.reading.filedAs.toLowerCase()}.`,
        consequence: `Facts can be reported accurately inside a frame that leads a reader somewhere the source did not. Corrections do not reach this: there is nothing factually wrong to correct, which is what makes frame divergence the most durable of the four.`,
        reach,
      };
    case "lexical":
      return {
        driver: "Lexicon",
        mechanism: `${worst.evidence.length} of the record's own terms were replaced with something carrying different weight.`,
        consequence: dynamics?.arrivedSubstituted
          ? `The substitution was present in the first item filed here, so this market never saw the original wording. Every subsequent piece was written against a term that was already wrong.`
          : `The substitution entered after the story broke, which means the original wording was available and was displaced — a different problem from never having arrived.`,
        reach,
      };
    default:
      return {
        driver: "Attribution",
        mechanism: `Most coverage here does not name the Kingdom or its statement as the source.`,
        consequence: `Unattributed claims cannot be checked by a reader and cannot be cited by the next journalist. The story continues to circulate while its origin drops away, and what fills the gap is whichever analyst was willing to speak.`,
        reach,
      };
  }
}
