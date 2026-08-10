# Athar — working context

Read this first. It carries the decisions and constraints that are not obvious
from the code. `README.md` is the judge-facing document; this file is for
whoever is building.

## What this is

**Athar (أثر)** — a three-in-one international communication instrument for
**Newsthon**, the 12-day hackathon run by the WAS/SPA Academy alongside the
Future of News Conference.

- **Track 06** — التواصل الإعلامي الدولي والترجمة (international media
  communication & translation)
- **The track's problem**: "العالم لا ينتظر" — either the nation's voice reaches
  the world in its own language at the moment of the event, or an intermediary
  narrative written by someone else does.
- **Judging**: 30% applicability & sustainability · 30% creativity ·
  10% solution quality · 10% presentation · 10% media impact · 10% teamwork
- **Team** (credit only, no per-person roles): Abdullah Alsulami, Abdulmalik
  Algernas, Mujib Almutairi, Mohammed Almutairi, Muhannad Almutairi

**The product thesis**: every government entity already has monitoring — Track
01 is a whole separate track about it. Monitoring alone tells you the story got
away from you. Athar is the three steps in one tool: **detect** what a country is
arguing about, **analyse** how far it has moved from what the Kingdom actually
said, and **communicate** — a plan assigning each gap to the Saudi actor already
in that market who can close it.

The subject is **Saudi Arabia**. The item of record is **spa.gov.sa**. There is
no configured customer company: the tool is for any government entity, and SPA
is the national wire they all file through.

## Environment

Node is **not** on the system PATH by default. A portable install lives at:

```
C:\Users\mujfa\AppData\Local\nodejs-portable
```

It has been added to the user PATH, but a fresh shell may need:

```bash
$env:Path = "$env:Path;C:\Users\mujfa\AppData\Local\nodejs-portable"
```

Project root is `D:\Projects\athar`. Do **not** build in `V:\Microsoft VS Code`
— that is the VS Code install directory, which is where sessions start.

```bash
npm run dev        # vite on :5180, with the API middleware mounted
npm run build      # tsc --noEmit && vite build
npm start          # production: node server/index.mjs, serves dist/ + API
npm run artifact   # single-file build -> build/athar.html
```

## Published artifact

<https://claude.ai/code/artifact/f66d4c0e-0e17-4a58-b7de-c335f9e1ef97>

Republish by running `npm run artifact` then calling the Artifact tool with
`build/athar.html` **and that URL** — otherwise a new session mints a new link.

`npm run artifact` sets `ATHAR_ARTIFACT=1` (via `scripts/artifact-build.mjs`,
because npm on Windows runs scripts through cmd.exe where inline env vars are a
syntax error). That compiles `__ARTIFACT__` to `true`, which removes the live
fetch entirely — the host has no server and a CSP that blocks outbound
requests, and firing a request at it only to report the refusal as a
"monitoring outage" would be a worse lie than saying plainly that the build
reads a dated capture.

## Architecture

```
src/core/          plain TypeScript, no React, no network — runs anywhere
  kingdom.ts         the subject (Saudi Arabia), SPA, and the six actor types
  countries.ts       26 world-stage countries, media-hub coordinates
  regions.ts         8 regions — globe navigation only, never analysable
  scope.ts           resolves ONE country into a Target (see the country rule)
  record.ts          SPA dispatches + verified international coverage
  frames.ts          Entman-style framing, whole-word marker matching
  outlets.ts         outlet funding + reach, for the source-mix measure
  translations.ts    13 languages: lead lines and pinned terms
  discourse.ts       the four measures and the index
  communique.ts      the actor-assigned plan
src/views/         Detect · Analysis · Communique
server/            api.mjs (GDELT proxy, cache, rate-limit queue) + index.mjs
```

The four measures, weighted: **frame 30% · lexical 30% · attribution 20% ·
omission 20%**. Every finding carries the exact trigger fragment so the UI can
highlight it inside the quote rather than restating it.

## The country rule — the single most important constraint

**One country is the only unit of analysis.** Regions exist on the globe purely
as a way of reaching a country without hunting through twenty-six dots. They are
navigation. They are not analysable.

This was learned the hard way. An earlier build let you "analyse Europe", which
meant: a region `Target` with a made-up draft language (Europe's was French),
outlets borrowed from whichever countries came first, and a coverage set pooled
across markets. Ask it about the United Kingdom and it answered with Al Jazeera,
Daily Sabah and a French draft that a British desk would never send. The user's
words: *"EVERYTHING IN STEP 2 MUST BE RELATED TO THE COUNTRY WE CHOSE."*

Consequences, all of which must hold:

- `Scope` is `{ kind: "country"; id }` and nothing else.
- **There is no widening.** `coverageForCountry` returns exactly what that
  country published. A country with nothing returns `[]`, and the interface
  names the silence in that country's own outlets. Never borrow a neighbour's
  coverage to fill a screen — a reading assembled from markets nobody asked
  about is not a thin answer, it is a wrong one that looks complete.
- Language, outlets, actors, deadline clock and draft all come from the one
  country. The UK gets English; France gets French.
- Fourteen of twenty-six markets currently hold nothing. That is the result of
  the research, not a gap in it, and it is surfaced as a finding: the globe
  draws silent countries dim and the ranked list omits them rather than scoring
  them zero.

## Non-negotiables

These have been established over many rounds. Do not quietly reverse them.

1. **Nothing invented that looks like fact.** Every SPA dispatch is transcribed
   verbatim from spa.gov.sa at the article number in its `id`. Every coverage
   row was published by the outlet named, at the URL given. Every `excerpt` is
   a real fragment. If a fact cannot be sourced, the field is `null` — never a
   plausible guess. This is the single thing the user cares most about:
   *"if we lose our credibility, we lose."*
2. **The SPA record is never modified.** Everything derives from it, and it is
   the only surface in the product styled as a document rather than a panel.
3. **No publish button.** Athar hands a named desk a brief and stops.
4. **The editor holds the pen.** Both text areas are editable, visibly so.
5. **Machine translation is labelled as such**, and **export is locked until a
   named person signs off** — every language, not only the translated ones. A
   statement leaving under the Kingdom's name with nobody's name on the
   clearance is the failure this product exists to argue about.
6. **Provenance is always visible** — `Live` (red) vs `Captured <date>`. Never
   hide where data came from, and never call a capture live.
7. **The measurement is deterministic.** No model opinions in the score. AI
   sits in translation, behind a review gate.
8. **Silence is a finding.** A country with no coverage gets a panel naming its
   own outlets and saying they published nothing — never an empty state, and
   never another country's coverage in its place.

## User preferences learned the hard way

- **Hates jargon and clutter.** Plain language. "What they say the story is
  about", not "frame shift analysis". If a section cannot be justified, cut it.
- **"I don't want to feel lost while looking at it."** Fewer, larger objects
  per screen. One `panel-key` per screen, never two.
- **One accent colour. Do not reintroduce per-stage hues.** A build that gave
  each step its own colour — cyan, violet, brass — was rejected outright: it
  read as three unrelated products wearing the same logo, and the interface
  appeared to change identity mid-task. `--brand` (#45e0bd) is fixed. Steps are
  distinguished by layout, density and typography, never by rebranding.
- **Severity colour is sacred and separate.** green → red on `toneFor()`, kept
  off all three stage accents so a low score never reads as a control.
- **Rejected three logos** (arcs, quote marks, abstract marks). Settled on a
  **wordmark only** — "Athar" in Newsreader + أثر. Do not reintroduce a symbol.
- **Everything must look interactive if it is.** Cursor, hover and ring states
  on anything clickable.
- **Rejected left/right political labelling** as the source axis — it does not
  travel across 26 countries. Uses **funding type** (public record) instead.
- **Deleted: the style guide screen.** It was cut on request. The term pins now
  live inside the communique where they are acted on, derived from the SPA text
  itself rather than from a separate authored guide.
- **The globe is the centrepiece of screen one**, full width, with nothing
  beside it. A side panel next to it was removed on request.
- **Riyadh time, never UTC.** This is a Saudi instrument.

## The map — do not regress this

Two things were wrong and are now verified fixed. Both were noticed by the user
before they were noticed in code.

- **Region membership and placement.** Russia sat in the Europe region with a
  centroid at `[61.5, 90]` — central Siberia. Country markers now sit on the
  **media hub** (Moscow, Washington, São Paulo…), not the geographic centroid,
  because on a monitoring instrument the dot means "the desk that writes about
  you is here".
- **Per-region zoom.** One shared zoom either buried Europe in a pile or pushed
  half of Asia over the horizon. Each region carries its own `zoom`.

Verified numerically in-page (see below): fitted φ and zoom match the configured
values with **RMS error 0 px**, and west→east screen order is monotonic in
longitude for both Europe and East Asia.

## Verification notes

The Claude Code Browser pane often does **not composite**, which means
`requestAnimationFrame` and `ResizeObserver` never fire. Consequences:

- **Screenshots time out.** Verify with `read_page` / `javascript_tool`.
- The globe's fly-to eases inside the rAF loop, so on such a host it never ran
  and the sphere stayed pointing wherever it was. There is now a **settle
  timeout** (`settleRef`, 420 ms) that snaps straight to the target rotation and
  zoom if the loop has not consumed them. Keep it: it is also what makes the
  globe correct under `prefers-reduced-motion` and in a backgrounded tab.
- cobe's `update()` draws **synchronously**, so pixels can be read back if the
  context is created with `preserveDrawingBuffer`.

To verify marker placement without rendering, read the markers' `translate3d`
values out of the DOM and least-squares fit φ and zoom against
`x = half + cos(lat)·cos(lon+φ)·half·0.855·zoom`. A correct build fits to under
a pixel and recovers the region's configured zoom exactly.

## Known limitations — state these honestly, do not paper over them

- **The published artifact is never live.** No outbound network on that host,
  and the only runtime capabilities available on this account are `downloads`
  and `mcp` (with no connectors attached). The corpus is a dated capture and the
  interface says so on every screen that uses it.
- **Africa and Latin America have no captured coverage of the lead theme.** That
  is a real search result, not a gap in the work — those outlets did not cover
  the Makkah agreement in anything reachable. It is surfaced as a finding.
- **Persian has no rendering configured**, deliberately, with the reason stated
  in the interface rather than left blank.
- **The 13 translations are hand-written, not from a translation engine.** They
  are accurate, but a native speaker on the panel is the main exposure. The
  review gate is the honest answer.
- **Coverage is English-language.** Searches for French, German, Spanish and
  Latin American coverage of the lead theme returned nothing reachable, so the
  corpus under-represents non-anglophone framing — which, awkwardly, is the
  thing the tool is most about. Worth another pass.

## Open items

- More captured coverage in non-English outlets would strengthen the region
  readings considerably.
- No public deployment of the live-GDELT version yet; that needs a host running
  the Node server (Render/Railway) and the user's own login.
