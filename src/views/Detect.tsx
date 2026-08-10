import { useMemo, useState } from "react";
import { ArrowRight, ExternalLink, Search, VolumeX } from "lucide-react";
import { Globe } from "@/components/Globe";
import { Button, Eyebrow, LiveDot, Panel, RiyadhClock } from "@/components/ui";
import { AGENCY, KINGDOM } from "@/core/kingdom";
import { COUNTRIES, countryById } from "@/core/countries";
import { REGIONS, countriesInRegion } from "@/core/regions";
import {
  CAPTURED_ON,
  coverageForCountry,
  recordFor,
  themeForCountry,
} from "@/core/record";
import { analyse } from "@/core/discourse";
import { targetFor } from "@/core/scope";
import type { Scope } from "@/core/types";

interface Props {
  scope: Scope | null;
  onScope: (s: Scope | null) => void;
  onRun: (s: Scope) => void;
  busy: boolean;
  /** Countries already read. Kept for the stepper, not drawn on the globe. */
  doneIds?: string[];
}

const dayMonth = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: KINGDOM.zone }).format(
    new Date(iso),
  );

/**
 * Score every country once, then roll each region up to its worst country.
 *
 * Computed at module scope because it depends on nothing but the corpus, and
 * recomputing twenty-six analyses on every render of a globe that redraws
 * sixty times a second is how a page starts dropping frames.
 *
 * A region takes its **worst** member rather than an average. The question the
 * map answers is "where do I look first", and an average hides one contested
 * market behind five calm ones — which is exactly the market you needed to see.
 */
const URGENCY: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  for (const c of COUNTRIES) {
    const found = themeForCountry(c.gdelt);
    if (!found) continue;
    const items = coverageForCountry(found.theme.id, c.gdelt);
    if (!items.length) continue;
    out[c.id] = analyse(recordFor(found.theme.id), found.theme.intendedFrame, items).index;
  }
  for (const r of REGIONS) {
    const scores = countriesInRegion(r.id)
      .map((c) => out[c.id])
      .filter((n): n is number => n !== undefined);
    if (scores.length) out[r.id] = Math.max(...scores);
  }
  return out;
})();

const scoredCountries = COUNTRIES.filter((c) => URGENCY[c.id] !== undefined);
const worstCountry = [...scoredCountries].sort((a, b) => URGENCY[b.id] - URGENCY[a.id])[0];

/** The same four bands the score uses, named once for the legend. */
const BANDS = [
  { label: "Aligned", hex: "#4ade80", range: "0–24" },
  { label: "Watch", hex: "#facc15", range: "25–49" },
  { label: "Diverging", hex: "#f97316", range: "50–74" },
  { label: "Contested", hex: "#ef4444", range: "75+" },
];

function CountrySearch({ onSelect }: { onSelect: (id: string) => void }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(needle) ||
        c.hub.toLowerCase().includes(needle) ||
        c.language.toLowerCase().includes(needle),
    ).slice(0, 6);
  }, [q]);

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Jump straight to a country…"
        className="w-full rounded-lg border border-line bg-panel py-2.5 pl-9 pr-3 text-[12.5px] text-ink placeholder:text-ink-faint focus:border-[var(--brand-line)] focus:outline-none"
      />
      {results.length > 0 && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border border-line bg-panel shadow-2xl">
          {results.map((c) => {
            const s = URGENCY[c.id];
            return (
              <button
                key={c.id}
                onClick={() => { onSelect(c.id); setQ(""); }}
                className="row flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left"
              >
                <span
                  className="size-1.5 shrink-0 rounded-full"
                  style={{
                    background:
                      s === undefined
                        ? "rgba(97,108,132,0.5)"
                        : s < 25 ? "#4ade80" : s < 50 ? "#facc15" : s < 75 ? "#f97316" : "#ef4444",
                  }}
                />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-dim">{c.name}</span>
                <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.09em] text-ink-faint">
                  {s === undefined ? "silent" : s}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Detect({ scope, onScope, onRun, busy }: Props) {
  const [regionId, setRegionId] = useState<string | null>(null);

  const country = scope ? countryById(scope.id) ?? null : null;

  const selectRegion = (id: string | null) => {
    setRegionId(id);
    /* Choosing a region zooms the globe. It does not select anything to read —
       "what is Europe saying" has no answer, and the previous build's attempt
       to give one is what produced Al Jazeera under a UK heading. */
    if (!id) onScope(null);
  };

  const selectCountry = (id: string) => {
    const c = countryById(id);
    if (c) setRegionId(c.region);
    onScope({ kind: "country", id });
  };

  /** What this one country published, and the theme it published on. */
  const reading = useMemo(() => {
    if (!country) return null;
    const target = targetFor({ kind: "country", id: country.id });
    const found = themeForCountry(country.gdelt);
    if (!found) return { target, theme: null, items: [], dispatch: null, index: null };
    const items = coverageForCountry(found.theme.id, country.gdelt).sort(
      (a, b) => +new Date(b.seenAt) - +new Date(a.seenAt),
    );
    return {
      target,
      theme: found.theme,
      items,
      dispatch: recordFor(found.theme.id),
      index: URGENCY[country.id] ?? null,
    };
  }, [country]);

  const silentCount = COUNTRIES.length - scoredCountries.length;

  return (
    <div className="space-y-6">
      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="max-w-xl">
          <Eyebrow brand className="mb-2">
            Step 1 of 3 — Detect
          </Eyebrow>
          <h1 className="step-title text-[32px] sm:text-[42px]">
            What is the world saying about {KINGDOM.short}?
          </h1>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-dim">
            The map is the ranking. Every marker is coloured by how far that press has moved from
            the Kingdom's own words, and the worst of them beat fastest — so where to look first is
            something you see, not something you read.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2.5">
          <span
            className="flex items-center gap-2.5 rounded-lg border px-3 py-2"
            style={{ borderColor: "rgba(255,59,48,0.28)", background: "rgba(255,59,48,0.05)" }}
          >
            <LiveDot />
            <span
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: "var(--color-live)" }}
            >
              Listening
            </span>
            <span className="text-[11.5px] text-ink-dim">
              {COUNTRIES.length} countries · {REGIONS.length} regions
            </span>
            <RiyadhClock />
          </span>
          <CountrySearch onSelect={selectCountry} />
        </div>
      </div>

      {/* ── The globe. It is the ranking; there is no table under it. ──── */}
      <div>
        <div className="mx-auto w-full max-w-[1000px] px-0 sm:px-4">
          <Globe
            regionId={regionId}
            onRegion={selectRegion}
            countryId={country?.id ?? null}
            onCountry={selectCountry}
            severity={URGENCY}
          />
        </div>

        {/* The key. Four bands, one line, no scrolling to find it. */}
        <div className="mx-auto mt-1 max-w-[900px] px-4">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {BANDS.map((b) => (
              <span key={b.label} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: b.hex, boxShadow: `0 0 8px ${b.hex}66` }} />
                <span className="font-mono text-[9.5px] uppercase tracking-[0.11em]" style={{ color: b.hex }}>
                  {b.label}
                </span>
                <span className="font-mono text-[9.5px] text-ink-faint">{b.range}</span>
              </span>
            ))}
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-ink-faint/40" />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink-faint">
                {silentCount} silent
              </span>
            </span>
          </div>

          <p className="mt-2.5 text-center text-[12px] text-ink-dim">
            {regionId ? (
              <>Choose a country. Markers beat faster the further that press has moved.</>
            ) : (
              <>
                Worst reading right now:{" "}
                <button
                  onClick={() => selectCountry(worstCountry.id)}
                  className="cursor-pointer font-medium underline decoration-dotted underline-offset-2"
                  style={{ color: "#ef4444" }}
                >
                  {worstCountry.name} at {URGENCY[worstCountry.id]}
                </button>
                . Open a region, then a country.
              </>
            )}
          </p>
        </div>
      </div>

      {/* ── The readout, once a country is chosen ─────────────────────── */}
      {reading && country && (
        <Panel tone="key" className="animate-rise overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
            <div className="flex items-baseline gap-3">
              <h2 className="step-title text-[22px]">{country.name}</h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-ink-faint">
                {country.hub} · reads in {reading.target.language}
              </span>
            </div>
            <span className="flex items-center gap-3">
              {reading.index !== null && (
                <span
                  className="tnum rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                  style={{
                    color:
                      reading.index < 25 ? "#4ade80" : reading.index < 50 ? "#facc15" : reading.index < 75 ? "#f97316" : "#ef4444",
                    borderColor: `${reading.index < 25 ? "#4ade80" : reading.index < 50 ? "#facc15" : reading.index < 75 ? "#f97316" : "#ef4444"}55`,
                  }}
                >
                  {reading.index}
                </span>
              )}
              <span className="font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink-faint">
                {reading.items.length} item{reading.items.length === 1 ? "" : "s"}
              </span>
            </span>
          </div>

          {reading.theme ? (
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              <div className="border-b border-line px-5 py-4 lg:border-b-0 lg:border-r">
                <Eyebrow brand className="mb-2">
                  Running in {country.name}
                </Eyebrow>
                <h3 className="step-title text-[21px]">{reading.theme.label}</h3>
                <p dir="rtl" className="ar mt-1 text-[12.5px] text-ink-faint">
                  {reading.theme.labelAr}
                </p>
                <p className="mt-3 border-l-2 border-[var(--brand-line)] pl-3 text-[13px] italic leading-relaxed text-ink-dim">
                  {reading.theme.question}
                </p>

                {reading.dispatch && (
                  <div className="mt-4">
                    <Eyebrow className="mb-1.5">What {AGENCY.short} filed</Eyebrow>
                    <a href={reading.dispatch.url} target="_blank" rel="noopener noreferrer" className="group block">
                      <span className="block text-[12.5px] font-medium leading-snug text-ink">
                        {reading.dispatch.headline}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint transition-colors group-hover:text-[var(--brand)]">
                        {reading.dispatch.dateline} · {reading.dispatch.riyadhTime} Riyadh
                        <ExternalLink className="size-2.5" />
                      </span>
                    </a>
                  </div>
                )}
              </div>

              <div className="px-5 py-4">
                <Eyebrow className="mb-2.5">Published in {country.name}</Eyebrow>
                <ul className="stagger space-y-2.5">
                  {reading.items.slice(0, 6).map((item) => (
                    <li key={item.id}>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[var(--brand)]">
                            {item.outlet}
                          </span>
                          <span className="shrink-0 font-mono text-[9.5px] text-ink-faint">
                            {item.language} · {dayMonth(item.seenAt)}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-dim transition-colors group-hover:text-ink">
                          {item.title}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            /* Silence, named. Not an empty state — a result. */
            <div className="flex flex-col gap-3 px-5 py-6 sm:flex-row sm:items-start">
              <VolumeX className="mt-0.5 size-5 shrink-0 text-warn" />
              <div className="max-w-2xl">
                <h3 className="step-title text-[19px] text-warn">
                  {country.name} published nothing we can find.
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-dim">
                  Not one of {country.outlets.slice(0, 3).join(", ")} or their peers carried the
                  Kingdom's largest security announcement of the year. Athar will not fill that space
                  with another country's coverage — a reading assembled from markets you did not ask
                  about is not a thin answer, it is a wrong one.
                </p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-ink-dim">
                  <span className="font-medium text-ink">This is the finding.</span> Silence in a
                  market of {country.name}'s weight is a gap in reach, and it is the cheapest kind on
                  this map to close — there is no hostile framing to correct, only an absence to fill.
                </p>
              </div>
            </div>
          )}

          <div className="border-t border-line p-3">
            <Button
              onClick={() => onRun({ kind: "country", id: country.id })}
              disabled={busy || !reading.theme}
              className="w-full"
            >
              {busy
                ? "Reading…"
                : reading.theme
                  ? `Analyse what ${country.name} is saying`
                  : `Nothing to analyse from ${country.name}`}
              {!busy && reading.theme && <ArrowRight className="size-3.5" />}
            </Button>
          </div>
        </Panel>
      )}

      <p className="text-[11px] leading-relaxed text-ink-faint">
        {scoredCountries.length} of {COUNTRIES.length} markets are publishing about the Kingdom;{" "}
        {silentCount} are silent and are drawn dim rather than scored zero — a country that said
        nothing has not been measured, and the difference matters. Coverage captured {CAPTURED_ON};
        every item links to the piece it came from. The record is {AGENCY.name} — {AGENCY.site} —
        quoted verbatim and never altered.
      </p>
    </div>
  );
}
