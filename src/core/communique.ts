import { publishesIn } from "./kingdom";

import { LEADS, NOT_CONFIGURED, languageInfo, leadFor, pinFor } from "./translations";
import type {
  ActorId,
  OpenQuestion,
  Analysis,
  Communique,
  CoverageItem,
  Dispatch,
  Draft,
  Measure,
  Move,
  Target,
  Theme,
} from "./types";

/**
 * The communication strategy.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  The argument this screen makes.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  Saudi Arabia already has people in every one of these markets. Embassies,
 *  consulates, ministries with their own communications teams, Saudi companies
 *  with local desks, Saudi academics who are already invited onto panels, and
 *  a national wire that publishes in two languages. None of that needs to be
 *  built.
 *
 *  What is missing is that on any given morning they are not pointed at the
 *  same sentence. So this file does not invent a campaign — it takes what was
 *  measured on the previous screen and assigns each failure to whichever actor
 *  is actually able to fix it, with a deadline in that market's own working
 *  day.
 *
 *  Two rules hold throughout:
 *   · Every move traces to a measure that fired. Nothing is here because it
 *     sounded like good practice.
 *   · There is no publish button anywhere in this product. Athar hands a named
 *     desk a brief and stops.
 */

/** Above this, a measure is treated as having fired and earns a move. */
const THRESHOLD = 35;

const fired = (analysis: Analysis, id: Measure["id"]) =>
  (analysis.measures.find((m) => m.id === id)?.score ?? 0) >= THRESHOLD;

const scoreOf = (analysis: Analysis, id: Measure["id"]) =>
  analysis.measures.find((m) => m.id === id)?.score ?? 0;

/* ------------------------------------------------------------------ timing */

/**
 * The hour a market's desks lock the day's agenda, in that market's own time.
 *
 * Expressed locally on purpose. A deadline written in UTC has to be converted
 * by the person acting on it, and the one thing a communications desk under
 * pressure will get wrong is a timezone conversion.
 */
const LOCK_HOUR = 9;

function windowFor(target: Target): { window: string; rationale: string } {
  const city = target.hub.split(" · ")[0];
  return {
    window: `Before ${String(LOCK_HOUR).padStart(2, "0")}:00 in ${city}`,
    rationale: `${city} desks set the day's running order first thing. Copy that lands after that is a correction chasing a story that has already been filed — and corrections are read by a fraction of the people who read the original.`,
  };
}

/* ------------------------------------------------------------------- draft */

function buildDraft(theme: Theme, target: Target): Draft {
  const info = languageInfo(target.langCode);
  const text = leadFor(theme.id, target.langCode);
  const pin = pinFor(theme.id, target.langCode);

  if (!text) {
    return {
      langCode: target.langCode,
      language: info.label,
      rtl: info.rtl,
      text: NOT_CONFIGURED[target.langCode] ?? LEADS[theme.id]?.english ?? "",
      machineTranslated: false,
      missing: true,
      pinnedTerms: [],
    };
  }

  const english = pinFor(theme.id, "english");

  return {
    langCode: target.langCode,
    language: info.label,
    rtl: info.rtl,
    text,
    // Arabic and English are the Kingdom's own languages; SPA writes both.
    machineTranslated: !publishesIn(target.langCode),
    missing: false,
    // Only worth showing where the rendering actually differs. In an
    // English-language market the pin maps the term to itself, and printing
    // "X → X" makes the interface look like it is padding.
    pinnedTerms: pin && english && pin !== english ? [{ source: english, target: pin }] : [],
  };
}

/* ------------------------------------------------------------------- moves */

function buildMoves(analysis: Analysis, target: Target): Move[] {
  const moves: Omit<Move, "order" | "when">[] = [];
  const marketLang = languageInfo(target.langCode).label;
  const speaksIt = publishesIn(target.langCode);
  const leadOutlet = target.outlets[0] ?? "the national wire";

  /* The baseline move. Runs whatever the scores, because an uncitable record
     is the precondition for every other failure on this screen. */
  moves.push({
    actor: "agency",
    action: speaksIt
      ? `Push the ${marketLang} original to ${leadOutlet}`
      : `Publish the record in ${marketLang}, and make it the citable original`,
    detail: speaksIt
      ? `The Kingdom already files in ${marketLang}. The gap here is placement, not language: make sure ${leadOutlet} is holding the original rather than a rewrite of it.`
      : `SPA publishes in Arabic and English only, so every reader in this market currently meets this story through somebody else's rendering. A ${marketLang} original on the Kingdom's own wire gives desks something to quote instead of something to paraphrase.`,
    driver: "attribution",
    hourLocal: LOCK_HOUR,
    options: [
      {
        label: "Route through the embassy press office instead",
        detail: "Slower, but it arrives with a named official attached, which some desks require before they will run a government line.",
      },
      {
        label: "Place with the regional wire first",
        detail: `Whatever ${leadOutlet} files is inherited downstream. One placement there beats five national ones.`,
      },
    ],
  });

  if (fired(analysis, "lexical")) {
    moves.push({
      actor: "embassy",
      action: `Send the correct name of the instrument to ${leadOutlet}`,
      detail: `Coverage in this market is not using the wording in the record. This is the cheapest correction available and the one with the longest half-life — a term fixed in the wire copy today is the term every downstream paper uses next week.`,
      driver: "lexical",
      hourLocal: LOCK_HOUR - 1,
      options: [
        {
          label: "Style note rather than a correction request",
          detail: "A one-line note on preferred rendering reads as helpful; a correction request reads as pressure and gets filed.",
        },
        {
          label: "Let the consulate handle the commercial desks",
          detail: "Business desks sit in a different city from the political ones and take a different call.",
        },
      ],
    });
  }

  if (fired(analysis, "frame")) {
    moves.push({
      actor: "professional",
      action: "Put a Saudi specialist into the analysis, not the news slot",
      detail: `This market has settled on a reading the record does not support. A spokesperson cannot dislodge a frame — a spokesperson confirms one. A Saudi academic or practitioner appearing as an expert can, because the slot itself carries a different authority.`,
      driver: "frame",
      hourLocal: LOCK_HOUR + 3,
      options: [
        {
          label: "Op-ed under a named Saudi byline",
          detail: "Slower to place, but it is the version that gets cited afterwards.",
        },
        {
          label: "Background briefing for correspondents",
          detail: "No quotes, no attribution. Changes the next piece rather than this one.",
        },
      ],
    });
  }

  if (fired(analysis, "attribution")) {
    moves.push({
      actor: "ministry",
      action: "Put a named official behind the statement",
      detail: `Most of the coverage read here carries no visible attribution to the Kingdom. Desks that cannot cite an original reach for an analyst who will speak, and the analyst's framing becomes the story. A named official with a clearable quote removes the reason to go looking.`,
      driver: "attribution",
      hourLocal: LOCK_HOUR,
      options: [
        {
          label: "Written statement rather than an interview",
          detail: "Controls the wording exactly, at the cost of the broadcast slot.",
        },
        {
          label: "Joint attribution with the co-signatory states",
          detail: "Harder to characterise as one country's messaging when three governments say it together.",
        },
      ],
    });
  }

  /* Omission belongs to the consulate, not to SPA.

     It used to be a second `agency` move, which meant the plan showed "SPA and
     Saudi outlets abroad" twice with different instructions under it — the
     desk reading it cannot tell whether that is one job or two. Every actor
     appears at most once, and the actor is chosen for the job: a fact sheet
     put in front of named correspondents is consular press work. */
  if (fired(analysis, "omission")) {
    moves.push({
      actor: "consulate",
      action: "Put the missing points in front of correspondents, on one page",
      detail: `Specific stated facts are absent from every item read in this market. Buried in a long statement they will stay absent — issued as a short standalone item with the citation attached, they are quotable on their own.`,
      driver: "omission",
      hourLocal: LOCK_HOUR + 1,
      options: [
        {
          label: "Have SPA reissue them as a standalone item instead",
          detail:
            "Buried in a long statement they stay buried. Filed on their own with the citation attached, they are quotable — and it puts the wire, not a diplomat, behind the numbers.",
        },
        {
          label: "Hand it to the specialist press first",
          detail:
            "Trade and defence titles will run detail that general desks cut, and general desks read them.",
        },
      ],
    });
  }

  /* Market-facing actors. Iran is excluded on purpose: during an active
     dispute there is no commercial channel to brief through, and pretending
     otherwise would put an unexecutable line in a plan. */
  if (target.id !== "ir") {
    moves.push({
      actor: "company",
      action: `Brief the trade press through a Saudi company operating in ${target.name}`,
      detail: `Trade titles will not take a call from an embassy and will take one from a counterparty they already deal with. They also print detail the general desks cut — and the general desks read them.`,
      driver: "omission",
      hourLocal: LOCK_HOUR + 5,
      options: [
        {
          label: "Chamber of commerce channel",
          detail: "Slower and less targeted, but it does not read as government messaging at all.",
        },
      ],
    });
  }

  /**
   * One move per actor, and never two.
   *
   * A plan that names the same body twice with different instructions under it
   * reads as a drafting error, and a desk cannot tell whether it is one job or
   * two. Where the same actor would be assigned twice, the second assignment
   * is dropped rather than renamed — the work it described is already covered
   * by that actor's own move.
   */
  const seen = new Set<ActorId>();
  const unique = moves.filter((m) => {
    if (seen.has(m.actor)) return false;
    seen.add(m.actor);
    return true;
  });

  return unique
    .slice(0, 6)
    .map((m, i) => ({
      ...m,
      order: i + 1,
      when: `Before ${String(m.hourLocal).padStart(2, "0")}:00 local`,
    }));
}

/* -------------------------------------------------------------- assembly */

export function buildCommunique(
  theme: Theme,
  dispatch: Dispatch,
  analysis: Analysis,
  target: Target,
  items: CoverageItem[],
): Communique {
  const draft = buildDraft(theme, target);

  /* Which substitutions actually appeared in this market's coverage. Terms
     nobody used are not listed — a do-not-say list padded with hypotheticals
     is a list nobody reads to the end of. */
  const corpus = items.map((i) => `${i.title} ${i.excerpt ?? ""}`).join(" ").toLowerCase();
  const doNotSay = dispatch.officialTerms
    .flatMap((term) =>
      term.variants
        .filter((v) => corpus.includes(v.term.toLowerCase()))
        .map((v) => ({ term: v.term, insteadUse: term.official, why: v.effect })),
    )
    .slice(0, 5);

  const rationale = analysis.measures
    .filter((m) => m.score >= THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .map((m) => ({
      driver: m.id,
      text: m.headline,
      why: `${m.plain} scored ${m.score} out of 100 in this market.`,
    }));

  /* Confidence falls with the sample, because four measures over three
     headlines is arithmetic, not evidence. Stated rather than hidden. */
  const confidence = Math.max(
    25,
    Math.min(95, Math.round(40 + Math.min(items.length, 14) * 4 - (analysis.unclassified > items.length / 2 ? 15 : 0))),
  );

  return {
    recordHeadline: dispatch.headline,
    recordBody: dispatch.body,
    recordUrl: dispatch.url,
    lead: LEADS[theme.id]?.english ?? dispatch.attributable,
    rationale,
    draft,
    moves: buildMoves(analysis, target),
    termPins: dispatch.officialTerms.map((t) => ({
      official: t.official,
      target: pinFor(theme.id, target.langCode),
    })),
    targetLanguage: draft.language,
    doNotSay,
    timing: windowFor(target),
    confidence,

    /* ---- the research layer ---------------------------------------- */

    figures: dispatch.keyClaims.map((claim) => {
      const carriedBy = [
        ...new Set(
          items
            .filter((i) =>
              claim.tokens.some((tok) => `${i.title} ${i.excerpt ?? ""}`.toLowerCase().includes(tok.toLowerCase())),
            )
            .map((i) => i.outlet),
        ),
      ];
      return { label: claim.label, survived: carriedBy.length > 0, carriedBy };
    }),

    silences: (analysis.measures.find((m) => m.id === "omission")?.evidence ?? []).map((e) => ({
      label: e.quote,
      implication: e.note,
    })),

    /**
     * Questions, not answers.
     *
     * A brief that tells a researcher what to conclude is worth less than one
     * that tells them precisely where to look. These are generated from what
     * actually fired, so they are specific to this market rather than a
     * generic checklist — and every one of them is a question this tool can
     * pose but cannot settle, which is the honest boundary of the method.
     */
    questions: buildQuestions(analysis, target, items),

    method: [
      `Source text: ${dispatch.headline} — ${AGENCY_NAME} ${dispatch.id}, ${dispatch.dateline}, filed ${dispatch.riyadhTime} Riyadh / ${dispatch.gmtTime} GMT.`,
      `Corpus: every item traced to an outlet publishing in ${target.name}. ${items.length} item${items.length === 1 ? "" : "s"} across ${new Set(items.map((i) => i.outlet)).size} outlet${new Set(items.map((i) => i.outlet)).size === 1 ? "" : "s"}. No coverage from any other market is included, and none is substituted where this market is thin.`,
      "Framing: keyword classification in the Entman sense, whole-word matched. Items carrying no framing signal are reported separately and excluded from the share rather than counted as drift.",
      "Lexicon: string comparison against terms taken from the source text itself, not from an external style guide. Severity is the distance the substitution moves the meaning, fixed per term in advance.",
      "Silence: a stated fact counts as carried if any of its tokens appear in any item. Absence is reported as absence and is not evidence of intent.",
      `Weights: silence 35, framing 25, lexicon 22, attribution 18. Index is their weighted mean, 0–100.`,
      "The method is deterministic. The same corpus produces the same numbers on any machine, at any time, with no model in the path.",
    ],
  };
}

const AGENCY_NAME = "Saudi Press Agency";

/**
 * Research questions, derived from what actually fired in this market.
 */
function buildQuestions(analysis: Analysis, target: Target, items: CoverageItem[]): OpenQuestion[] {
  const out: OpenQuestion[] = [];
  const silence = scoreOf(analysis, "omission");
  const frame = scoreOf(analysis, "frame");
  const lexical = scoreOf(analysis, "lexical");
  const attribution = scoreOf(analysis, "attribution");
  const outlets = [...new Set(items.map((i) => i.outlet))];

  if (silence >= THRESHOLD) {
    out.push({
      question: `Did ${target.theName}'s outlets omit these points, or did the wire copy they inherited already lack them?`,
      why: "The two have identical fingerprints in the published text and completely different remedies. Tracing one item back to the agency copy it was filed from separates them, and that is archive work rather than measurement.",
    });
  }
  if (frame >= THRESHOLD) {
    out.push({
      question: `Is the framing in ${target.theName} particular to this event, or this market's standing frame for the Kingdom?`,
      why: "A single reading cannot tell a reaction from a habit. The same measurement run across earlier announcements would show whether this is a shift or a baseline.",
    });
  }
  if (lexical >= THRESHOLD) {
    out.push({
      question: "Which rendering entered this market first, and did the others inherit it?",
      why: "Substitutions propagate from whichever desk filed earliest. Ordering the items by timestamp shows whether one outlet set the term for the rest — which turns a diffuse problem into a single point of contact.",
    });
  }
  if (attribution >= THRESHOLD) {
    out.push({
      question: "Who is quoted in place of the Kingdom, and how often are the same voices used?",
      why: "Where coverage does not cite the source it cites somebody. Naming those voices and counting their recurrence identifies the market's de facto interpreters of Saudi policy.",
    });
  }
  if (outlets.length < 4) {
    out.push({
      question: `Is ${outlets.length} outlet${outlets.length === 1 ? "" : "s"} the whole of this market's coverage, or the whole of what is reachable?`,
      why: "Paywalled, broadcast and non-digital coverage are invisible to this method. A subscription archive or a broadcast monitor would establish whether the sample is the market or merely the open web.",
    });
  }
  out.push({
    question: "What did adjacent markets carry that this one did not?",
    why: "Running the same reading on a neighbour with a comparable press turns a single-market finding into a comparative one, which is what makes it publishable.",
  });
  return out.slice(0, 5);
}

export { THRESHOLD as MOVE_THRESHOLD, scoreOf };
