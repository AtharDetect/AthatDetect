/**
 * Athar core types.
 *
 * Everything in src/core is plain TypeScript with no React and no network
 * calls, so the same engine runs in the browser, in Node, or inside a
 * government entity's own environment without modification.
 *
 * The subject is the Kingdom of Saudi Arabia. The item of record is whatever
 * the Saudi Press Agency published. Everything else in here is a measurement
 * of the distance between the two.
 */

export type FrameId =
  | "defence"
  | "geopolitical"
  | "energy"
  | "faith"
  | "economy"
  | "technology"
  | "humanitarian"
  | "culture";

export interface Frame {
  id: FrameId;
  label: string;
  gloss: string;
  markers: string[];
}

/* ------------------------------------------------------------------ places */

export interface Region {
  id: string;
  name: string;
  /** Short form for the globe chip. */
  short: string;
  /**
   * Visual centroid, placed over the landmass this region's presses actually
   * sit on — not the arithmetic mean of its countries, which for a region
   * spanning an ocean lands in the sea.
   */
  location: [number, number];
  /**
   * How far to zoom when this region is opened. Per-region because the regions
   * are not the same size: Europe fits in a few degrees, East Asia runs from
   * Seoul to Jakarta. One shared zoom either buried Europe or pushed half of
   * Asia over the horizon.
   */
  zoom: number;
  /** The language a region-wide communique is written in. */
  draftLang: string;
  draftLanguage: string;
  /** IANA zone of the region's earliest agenda-setting desk. */
  zone: string;
}

export interface Country {
  id: string;
  region: string;
  name: string;
  /** The city the desks actually sit in. */
  hub: string;
  /**
   * [latitude, longitude] of the media hub — the newsroom, not the country's
   * geographic centroid. On a monitoring instrument the dot means "the desk
   * that writes about you is here", and for Russia or the United States those
   * two points are two thousand kilometres apart.
   */
  location: [number, number];
  language: string;
  langCode: string;
  /** GDELT source-country code (FIPS 10-4), for the live path. */
  gdelt: string;
  /** Outlets that set the agenda here. Real publications only. */
  outlets: string[];
  /** IANA zone, so deadlines render in the desk's own working day. */
  zone: string;
  /** How this press habitually reads the Kingdom. */
  register: string;
  /**
   * A fact about this market established from published reporting, or null.
   * Left null rather than filled with a plausible guess — an invented
   * relationship produces a plan nobody can execute.
   */
  note: string | null;
}

/**
 * What a reading covers: one country. Never more.
 *
 * Regions still exist on the globe, but only as a way of getting to a country
 * without hunting through twenty-six dots. They are navigation, not a unit of
 * analysis — because "what is Europe saying" has no answer. Europe is six
 * presses working in five languages, and averaging them produces a number that
 * describes none of them while looking like it describes all of them.
 */
export type Scope = { kind: "country"; id: string };

/** A resolved scope. One country, its language, its outlets, its clock. */
export interface Target {
  id: string;
  name: string;
  /** The name with its definite article where it takes one — "the United Kingdom". */
  theName: string;
  hub: string;
  langCode: string;
  language: string;
  /** The endonym, for showing the language as its speakers write it. */
  languageNative: string;
  outlets: string[];
  register: string;
  zone: string;
  /** GDELT source-country code. */
  gdelt: string;
  regionId: string;
  regionName: string;
}

/* ------------------------------------------------- the Saudi item of record */

/** A fact stated by SPA that ought to survive into coverage. */
export interface KeyClaim {
  id: string;
  label: string;
  /** Strings that count as this claim having survived. */
  tokens: string[];
}

/**
 * A term the Kingdom committed to in its own English, and the renderings the
 * world reached for instead.
 *
 * This is not a style guide — it is derived from the SPA text itself. If SPA
 * wrote "Makkah Joint Defence Agreement", that is the official term, and every
 * departure from it is measurable without anyone's opinion entering the score.
 */
export interface OfficialTerm {
  official: string;
  /** What the official term denotes, in plain words. */
  meaning: string;
  variants: {
    term: string;
    /** 0–1. How far the substitution moves the meaning. */
    severity: number;
    effect: string;
  }[];
}

/** One SPA dispatch, verbatim. Nothing here is written by us. */
export interface Dispatch {
  /** SPA's own article number. */
  id: string;
  themeId: string;
  /** SPA's English headline, exactly as filed. */
  headline: string;
  /** SPA's dateline line, exactly as filed. */
  dateline: string;
  /** The body, verbatim. This is the record; nothing may alter it. */
  body: string;
  url: string;
  issuedAt: string;
  /** SPA stamps both. Riyadh is the Kingdom's clock, so it leads. */
  riyadhTime: string;
  gmtTime: string;
  officialTerms: OfficialTerm[];
  keyClaims: KeyClaim[];
  /** A cleared, attributable sentence lifted from the record itself. */
  attributable: string;
}

/**
 * What a region is currently talking about, where Saudi Arabia is concerned.
 *
 * A theme is the unit the first screen works in. Nobody opens a monitoring
 * tool wanting "all coverage" — they want to know what the argument currently
 * is, and then read into it.
 */
export interface Theme {
  id: string;
  label: string;
  labelAr: string;
  /** The question the world is actually asking. Plain language, no jargon. */
  question: string;
  /** The frame the Kingdom's own record puts the story in. */
  intendedFrame: FrameId;
  /** SPA dispatches that constitute the record for this theme. */
  dispatchIds: string[];
  since: string;
  /** Query used to pull live coverage for this theme. */
  query: string;
}

/* -------------------------------------------------------------- what landed */

export interface CoverageItem {
  id: string;
  themeId: string;
  title: string;
  outlet: string;
  domain: string;
  url: string;
  language: string;
  /** GDELT-style country code of the publishing outlet. */
  country: string;
  seenAt: string;
  /**
   * A verbatim fragment from the piece, where one was captured. Used to show
   * the substitution inside its own sentence rather than asserting it.
   */
  excerpt?: string;
}

export interface OutletProfile {
  /** How the outlet is funded — public record, not a judgement. */
  funding: "state" | "public" | "commercial" | "nonprofit";
  reach: "wire" | "national" | "international" | "specialist";
}

/** One funding group's share of the coverage. */
export interface SourceGroup {
  key: string;
  label: string;
  count: number;
  share: number;
  frame: FrameId | null;
  outlets: string[];
}

/* ------------------------------------------------------- analysis output */

export interface Evidence {
  /** The headline or sentence the finding is anchored to. */
  quote: string;
  outlet: string;
  url?: string;
  /** The exact fragment that triggered it, where there is one. */
  trigger?: string;
  note: string;
}

export interface Measure {
  id: "frame" | "lexical" | "attribution" | "omission";
  label: string;
  /** What an editor would call it out loud. */
  plain: string;
  /** 0–100. Higher means further from the Kingdom's own record. */
  score: number;
  headline: string;
  evidence: Evidence[];
}

export type Band = "aligned" | "watch" | "diverging" | "contested";

export interface Analysis {
  index: number;
  band: Band;
  measures: Measure[];
  frameMix: { frame: FrameId; share: number; count: number }[];
  worldFrame: FrameId;
  intendedFrame: FrameId;
  /**
   * The one-sentence classification a researcher can quote.
   *
   * "Filed as defence. Reads here as realignment." It is the finding most
   * likely to end up in somebody's paper, so it is produced as a formed
   * sentence rather than left for the reader to assemble from two labels.
   */
  reading: {
    filedAs: string;
    readsAs: string;
    shifted: boolean;
    statement: string;
  };
  sampleSize: number;
  /** Items carrying no framing signal. Reported, never counted as drift. */
  unclassified: number;
  sourceMix: SourceGroup[];
  generatedAt: string;
}

/* ----------------------------------------------------- communique output */

/**
 * Who acts.
 *
 * The whole argument of the third screen is that the Kingdom already has these
 * people in the market — they are simply not pointed at the same thing on the
 * same day. Each channel is a real category of Saudi actor, not a persona.
 */
export type ActorId =
  | "ministry"
  | "embassy"
  | "consulate"
  | "agency"
  | "company"
  | "professional";

export interface Actor {
  id: ActorId;
  label: string;
  labelAr: string;
  /** What this actor can do that the others cannot. */
  strength: string;
}

/** One executable move, owned by one kind of actor. */
export interface Move {
  order: number;
  actor: ActorId;
  action: string;
  detail: string;
  /** Which measure fired to justify this move. */
  driver: Measure["id"];
  /**
   * Deadline hour in the target market's own clock. Local on purpose: the one
   * thing a communications desk under pressure gets wrong is a timezone
   * conversion, so the plan never asks anyone to do one.
   */
  hourLocal: number;
  /** The same deadline, pre-formatted. */
  when: string;
  /** Other routes, because a plan with one option is an instruction. */
  options: { label: string; detail: string }[];
}

/**
 * The message in the language the market reads.
 *
 * SPA publishes in Arabic and English. Everywhere else, the version that lands
 * is somebody else's rendering — so Athar produces one, pins the official
 * terms inside it, and marks it unambiguously as machine output awaiting a
 * human who speaks the language.
 */
export interface Draft {
  langCode: string;
  language: string;
  rtl: boolean;
  text: string;
  /** False only for Arabic and English, which the Kingdom writes itself. */
  machineTranslated: boolean;
  /** Set when no rendering is configured. The interface says so. */
  missing: boolean;
  /** Official terms present in the rendering, with the wording they must use. */
  pinnedTerms: { source: string; target: string }[];
}

/** One stated fact, and whether this market's coverage carried it. */
export interface Figure {
  label: string;
  survived: boolean;
  /** Outlets that carried it, where any did. */
  carriedBy: string[];
}

/** A question the reading opens but cannot answer. */
export interface OpenQuestion {
  question: string;
  why: string;
}

export interface Communique {
  /** Unchanged, and shown as such. */
  recordHeadline: string;
  recordBody: string;
  recordUrl: string;
  /** The line the Kingdom should be leading with in this market. */
  lead: string;
  /** Why that line, tied to what was measured. */
  rationale: { driver: Measure["id"]; text: string; why: string }[];
  draft: Draft;
  moves: Move[];
  termPins: { official: string; target: string | null }[];
  targetLanguage: string;
  doNotSay: { term: string; insteadUse: string; why: string }[];
  timing: { window: string; rationale: string };
  /** 0–100. Falls with thin coverage samples. */
  confidence: number;

  /* ---- the research layer ------------------------------------------- */

  /** Every stated fact, and whether it reached readers in this market. */
  figures: Figure[];
  /**
   * What the record said that this market did not carry.
   *
   * The section the whole brief is built around. Everything else here can be
   * obtained by reading the coverage; this can only be obtained by holding
   * the coverage against the source, line by line.
   */
  silences: { label: string; implication: string }[];
  /** Questions the reading raises and deliberately does not answer. */
  questions: OpenQuestion[];
  /** How the numbers were produced, so the brief can be cited and rerun. */
  method: string[];
}
