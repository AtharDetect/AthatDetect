# Athar · أثر

**Detect. Analyse. Communicate.** Three steps, one instrument, for the desks
that speak for Saudi Arabia abroad.

Track 06 — التواصل الإعلامي الدولي والترجمة · Newsthon, Future of News Conference

---

## The problem, restated

> العالم لا ينتظر، إما أن يصله صوت الوطن بلغته لحظة الحدث، أو تصله رواية وسيطة كتبها غيرنا بتصرف.

The failure this track describes is not bad translation. A statement can be
rendered word-perfect and still arrive as a different story, because between
the Arabic release and the foreign reader sit a wire desk and a foreign editor,
and each one reframes. By the time anyone notices, the correction is chasing a
narrative that has already set.

## Why this is not another monitoring platform

Every government entity already has monitoring. There is an entire separate
track of this hackathon about it. Monitoring tells you, accurately and too late,
that the story got away from you.

The gap is between the three things nobody does in one place:

| Step | Question | What you get |
|---|---|---|
| **1 Detect** | What is this region arguing about? | Click a region. One theme, the question underneath it, and the events driving it — before you read a single article |
| **2 Analyse** | How far has it moved from what we said? | A 0–100 score across four measures, computed against the SPA text, each opening onto the evidence |
| **3 Communicate** | Who fixes it, in what language, by when? | A plan assigning each gap to the Saudi actor already in that market who can close it |

Three in one, from a region click to an executable brief.

## The worked example is real, and it is unusually clean

On **7 August 2026** at **13:54 Riyadh time**, SPA filed the joint statement of
the Makkah Al-Mukarramah Summit for Joint Defence. The instrument is named in
that text, by its signatories, as the **Makkah Joint Defence Agreement**
([spa.gov.sa/en/N2649227](https://www.spa.gov.sa/en/N2649227)).

Within forty-eight hours it had become, in print:

| Rendering | Who published it |
|---|---|
| Makkah Joint Defence Agreement | SPA · [Dawn](https://www.dawn.com/news/2021248) |
| **Mecca** Joint Defence Agreement | [Reuters](https://www.reuters.com/world/asia-pacific/saudi-arabia-turkey-pakistan-sign-joint-defence-deal-amid-regional-turmoil-2026-08-07/) · [BBC](https://www.bbc.com/news/articles/c30418m4mj4o) · [Atlantic Council](https://www.atlanticcouncil.org/dispatches/why-saudi-arabia-pakistan-and-turkey-just-signed-a-defense-pact/) |
| Mecca Joint **Deterrence** Agreement | [Al Jazeera](https://www.aljazeera.com/news/2026/8/9/which-other-countries-could-join-the-turkiye-saudi-pakistan-defence-pact) |
| NATO-style collective defense **alliance** | [Breaking Defense](https://breakingdefense.com/2026/08/saudi-arabia-turkey-pakistan-ink-joint-defense-agreement/) |
| The Makkah **Accord** | [PBS NewsHour](https://www.pbs.org/newshour/world/pakistan-says-new-defense-pact-with-saudi-arabia-and-turkey-is-purely-defensive-and-open-to-others) |

Four different instruments, from one statement. *Deterrence* describes an
intended effect on an adversary; *defence* describes an obligation between the
parties. An *alliance* imports a treaty structure the text does not establish.
An *accord* implies a settlement between parties who had been in dispute.

Nobody involved was being dishonest. They were on deadline, and the Kingdom did
not put a rendering in front of them in their language before they had to
choose one. That is the entire thesis of this project, and it is measurable.

## How the score is calculated

No model is asked for an opinion. The same coverage produces the same score
every time, because a framing score that changes between runs is not evidence
and cannot be defended in a meeting.

1. **What they say the story is about** (30%) — framing analysis in the Entman
   sense. Items carrying no framing signal are excluded and reported separately
   rather than counted as drift: otherwise the market's prior quietly becomes
   the finding.
2. **The words they swapped** (30%) — measured against the terms in the SPA text
   itself, not against a style guide someone wrote. Severity is how far the
   substitution moves the meaning, not how rude it is.
3. **Whether the Kingdom is named** (20%) — coverage that names the source is
   reproducing a statement; coverage that hedges is relaying a rumour in the
   same words, and a desk that cannot cite an original reaches for an analyst
   who will speak.
4. **Facts that did not travel** (20%) — which stated points failed to survive.

Bands: **Aligned** (<25) · **Watch** (<50) · **Diverging** (<75) · **Contested**.

Every finding carries the exact fragment that triggered it, so the interface
highlights the substitution inside its own sentence instead of restating it.

## The communique

The third screen's argument is that **none of this needs to be built**. Saudi
Arabia already has all of these people in every one of these markets:

- **Ministries and government entities** — own the subject and can put a named
  official behind a figure
- **Embassies** — reach a foreign ministry and a national press directly, in
  that country's language and on its clock
- **Consulates** — sit in the commercial city, which is where the business desk
  is
- **SPA and Saudi outlets publishing in other languages** — can make the record
  itself citable instead of paraphrasable
- **Saudi companies in-market** — talk to trade press that will not take a
  government call
- **Saudi professionals and academics** — can appear as an expert rather than a
  spokesperson, which is the only route into an opinion page or a panel

What is missing is that on any given morning they are not pointed at the same
sentence. So Athar takes each measure that fired and assigns it to whichever of
them can actually fix it, with a deadline in that market's own working day —
because the one thing a desk under pressure gets wrong is a timezone conversion.

Each move carries alternatives. A plan with exactly one route is an instruction,
and a desk that disagrees with it has nowhere to go.

## The translation layer

The message is produced in the language the market reads, and labelled honestly:

- **Arabic and English** — the Kingdom's own languages, which SPA publishes. No
  machine translation involved, and the interface says so.
- **French, Spanish, German, Italian, Portuguese, Russian, Turkish, Chinese,
  Japanese, Korean, Indonesian** — rendered with the official term pinned, marked
  **machine translated**, and **export stays locked until someone confirms a
  speaker of that language has read it**.
- **Persian** — deliberately not configured, with the reason stated: during an
  active dispute the Kingdom's route into that discourse is a record that can be
  cited against, not copy placed through outlets that will not carry it.

The instrument's name is pinned; the city's name is not. Turkish writes *Mekke*,
Chinese writes *麦加*, Korean writes *메카*. Forcing a transliteration into those
would read as an error to a native speaker and get corrected by the desk anyway
— and pinning a term you cannot enforce teaches a desk to ignore the whole list.

## Design decisions worth defending

**The three screens do not look alike.** They do three different jobs, so they
are three different visual worlds — detect is a cyan instrument, analysis is a
violet document under examination, communique is a brass instruction. One CSS
custom property drives all of it, so no component knows which stage it is in.

**The record is the only thing on screen that looks like a document.** It is the
one thing nobody may edit, and it should not look like the things they can.

**The editor holds the pen.** Athar proposes; the editor rewrites both the
target-language draft and the English freely.

**There is no publish button.** Athar hands a named desk a brief and stops.
That is the only version of this tool a government entity could adopt.

**Silence is a finding.** A region that published nothing gets a stated finding,
not an empty panel. Reach you do not have is the cheapest gap on the map to close.

**Provenance is always visible**, and a dated capture is never called live.

## Running it

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:5180>. For a production build:

```bash
npm run build && npm start
```

No API keys, no account. Nothing leaves the host it runs on — which is the
deployment story, not an accident: an institution will not send unpublished copy
to someone else's endpoint.

## Data, and what is claimed about it

**The record** — [spa.gov.sa](https://www.spa.gov.sa). Every dispatch is
transcribed verbatim at the article number given, with SPA's own Riyadh and GMT
timestamps as filed.

**The coverage** — every row was published by the outlet named, at the URL
given, and every quoted fragment is real. Captured 10 August 2026, and the
interface shows that date wherever the corpus is used.

**Live** — [GDELT DOC 2.0](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/)
runs behind `npm run dev` and `npm start`. The single-file build has no server
and no outbound network, so the live path is compiled out of it rather than left
to fail — a page that fakes a live badge over static data would be committing
the exact offence this project is about.

## Swapping the subject

Everything Saudi-specific lives in four files:

- `src/core/kingdom.ts` — the subject, its wire, and the actors it has abroad
- `src/core/record.ts` — the dispatches and the coverage
- `src/core/translations.ts` — the renderings and the pinned terms
- `src/core/countries.ts` — the per-market notes

`discourse.ts`, `communique.ts` and `scope.ts` assume nothing about what is in
them. Point them at another national wire and every reading changes with it —
which is also the licensing model, and why the track brief asks for something
every national agency could adopt.

## Stack

React 19 · TypeScript · Vite · Tailwind v4 · [cobe](https://github.com/shuding/cobe)
(globe, adapted from [21st.dev](https://21st.dev)) · Node, no framework and no
runtime dependencies on the server.

`src/core/` is plain TypeScript with no React and no network calls, so the same
engine runs in the browser, in Node, or inside a government entity's own
environment.

---

Abdullah Alsulami · Abdulmalik Algernas · Mujib Almutairi · Mohammed Almutairi · Muhannad Almutairi
