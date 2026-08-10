import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Lock,
  Radio,
  TrendingUp,
} from "lucide-react";
import { BandChip, Eyebrow, Meter, Panel, Provenance, SectionHead, toneFor } from "@/components/ui";
import { BAND_LABEL, measureWeight } from "@/core/discourse";
import type { Dynamics, Gravity } from "@/core/dynamics";
import { frameById } from "@/core/frames";
import { FUNDING_LABEL, REACH_LABEL, profileFor } from "@/core/outlets";
import { AGENCY } from "@/core/kingdom";
import type { Analysis as AnalysisReport, Dispatch, Measure, Target, Theme } from "@/core/types";
import type { CoverageResult } from "@/lib/api";
import { cn } from "@/lib/cn";

interface Props {
  report: AnalysisReport;
  target: Target;
  theme: Theme;
  dispatch: Dispatch;
  coverage: CoverageResult;
  dynamics: Dynamics | null;
  gravity: Gravity | null;
  onNext: () => void;
  onBack: () => void;
}

/**
 * Step 2 — the reading.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  What this screen is for, and what it deliberately leaves to step 3.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  This is the diagnosis. It answers three questions and stops:
 *
 *    What happened?       the four measures, with the evidence inline
 *    How serious is it?   the mechanism, and what it costs a reader here
 *    How did it happen?   the market's own filing order
 *
 *  It does not carry the comparison, the open questions, the method note, the
 *  citation or the source appendix. Those belong to the document a researcher
 *  takes away, and an earlier build put them in both places — so step 3 read
 *  as a restatement of step 2 and neither screen justified its own existence.
 *
 *  The record appears here only as a reference: headline, filing time, the
 *  stated points the measures are computed against. The full text lives in
 *  the dossier and its export, because that is the artefact somebody keeps.
 */

const clock = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC",
  }).format(new Date(iso));

function Highlight({ text, trigger, hex }: { text: string; trigger?: string; hex: string }) {
  if (!trigger) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(trigger.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="trigger" style={{ color: hex }}>{text.slice(idx, idx + trigger.length)}</span>
      {text.slice(idx + trigger.length)}
    </>
  );
}

function MeasureCard({
  measure, open, onToggle, country,
}: { measure: Measure; open: boolean; onToggle: () => void; country: string }) {
  const tone = toneFor(measure.score);
  const weight = Math.round(measureWeight(measure.id) * 100);

  return (
    <Panel className={cn("overflow-hidden transition-colors", open && "border-[var(--brand-line)]")}>
      <button onClick={onToggle} className="row flex w-full cursor-pointer items-start gap-3.5 px-4 py-3.5 text-left">
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span className="step-title text-[17px] leading-none">{measure.label}</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
              {weight}% of the index
            </span>
          </span>
          <span className="mt-1 block text-[11.5px] leading-snug text-ink-faint">{measure.plain}</span>
          <span className="mt-1.5 block text-[12.5px] leading-snug text-ink-dim">{measure.headline}</span>
          <Meter value={measure.score} className="mt-2.5" />
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className={cn("tnum font-mono text-[19px] font-semibold", tone.text)}>{measure.score}</span>
          <ChevronDown className={cn("size-3.5 text-ink-faint transition-transform", open && "rotate-180")} />
        </span>
      </button>

      {open && (
        <div className="border-t border-line bg-inset px-4 py-3.5">
          {measure.evidence.length ? (
            <ul className="stagger space-y-3">
              {measure.evidence.map((e, i) => (
                <li key={i} className="panel-inset px-3 py-2.5">
                  <p className="text-[12.5px] leading-relaxed text-ink">
                    <Highlight text={e.quote} trigger={e.trigger} hex={tone.hex} />
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-dim">{e.note}</p>
                  <p className="mt-1.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
                    {e.outlet}
                    {e.url && (
                      <a href={e.url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 transition-colors hover:text-[var(--brand)]">
                        source <ExternalLink className="size-2.5" />
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12.5px] text-ink-faint">Nothing fired on this measure in {country}'s coverage.</p>
          )}
        </div>
      )}
    </Panel>
  );
}

export function Analysis({
  report, target, theme, dispatch, coverage, dynamics, gravity, onNext, onBack,
}: Props) {
  const [open, setOpen] = useState<string | null>(
    [...report.measures].sort((a, b) => b.score - a.score)[0]?.id ?? null,
  );
  const tone = toneFor(report.index);

  const byOutlet = [...coverage.items.reduce((m, i) => {
    m.set(i.outlet, [...(m.get(i.outlet) ?? []), i]);
    return m;
  }, new Map<string, typeof coverage.items>())].sort((a, b) => b[1].length - a[1].length);

  return (
    <div className="space-y-7">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div>
        <button onClick={onBack}
          className="mb-2 inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-ink-faint transition-colors hover:text-[var(--brand)]">
          <ArrowLeft className="size-3" /> Back to detect
        </button>
        <Eyebrow brand className="mb-2">Step 2 of 3 — Analysis</Eyebrow>
        <h1 className="step-title max-w-4xl text-[30px] sm:text-[40px]">
          What {target.theName} carried, how far it moved, and how it got there.
        </h1>
        <p className="mt-3 max-w-3xl text-[13.5px] leading-relaxed text-ink-dim">
          Everything here was published in {target.theName}. The measures are computed against the{" "}
          {AGENCY.short} text and nothing else; the sequence is read off the outlets' own filing
          times.
        </p>
      </div>

      {/* ── The reading, in one strip ─────────────────────────────────── */}
      <Panel tone="key" className="overflow-hidden">
        <div className="grid grid-cols-2 divide-y divide-line md:grid-cols-4 md:divide-x md:divide-y-0">
          <div className="px-4 py-3.5">
            <Eyebrow className="mb-1.5">Drift index</Eyebrow>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className={cn("tnum font-mono text-[38px] font-semibold leading-none", tone.text)}>
                {report.index}
              </span>
              <BandChip band={report.band} label={BAND_LABEL[report.band]} />
            </div>
          </div>
          <div className="px-4 py-3.5">
            <Eyebrow className="mb-1.5">Market</Eyebrow>
            <p className="text-[15px] font-medium text-ink">{target.name}</p>
            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
              {target.hub} · reads in {target.language}
            </p>
          </div>
          <div className="px-4 py-3.5">
            <Eyebrow className="mb-1.5">Corpus</Eyebrow>
            <p className="text-[15px] font-medium text-ink">
              {report.sampleSize} item{report.sampleSize === 1 ? "" : "s"}
            </p>
            <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
              {byOutlet.length} outlet{byOutlet.length === 1 ? "" : "s"} · {report.unclassified} unframed
            </p>
          </div>
          <div className="px-4 py-3.5">
            <Eyebrow className="mb-1.5">Provenance</Eyebrow>
            <Provenance live={coverage.provenance === "live"} capturedOn={coverage.capturedOn} />
            {coverage.reason && (
              <p className="mt-1.5 text-[10.5px] leading-snug text-ink-faint">{coverage.reason}</p>
            )}
          </div>
        </div>

        {/* Classification and gravity together: what it is, and why it matters. */}
        <div className="border-t border-line px-4 py-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="eyebrow">Classification</span>
            <p className="step-title text-[19px]">{report.reading.statement}</p>
            {report.reading.shifted && (
              <span className="rounded-full border border-warn/40 bg-warn/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-warn">
                Frame shifted
              </span>
            )}
          </div>

          {gravity && (
            <div className="mt-3.5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-line-soft pt-3.5 lg:grid-cols-3">
              <div>
                <Eyebrow className="mb-1">Carried by · {gravity.driver}</Eyebrow>
                <p className="text-[12.5px] leading-relaxed text-ink-dim">{gravity.mechanism}</p>
              </div>
              <div>
                <Eyebrow className="mb-1">What it costs a reader here</Eyebrow>
                <p className="text-[12.5px] leading-relaxed text-ink-dim">{gravity.consequence}</p>
              </div>
              <div>
                <Eyebrow className="mb-1">How far it travels</Eyebrow>
                <p className="text-[12.5px] leading-relaxed text-ink-dim">{gravity.reach}</p>
              </div>
            </div>
          )}
        </div>
      </Panel>

      {/* ── The four measures ─────────────────────────────────────────── */}
      <div>
        <SectionHead
          label={`Computed on ${target.theName}'s ${report.sampleSize} items alone`}
          title="The reading, broken open"
          aside={
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
              Open one to see the evidence behind it
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {report.measures.map((m) => (
            <MeasureCard key={m.id} measure={m} country={target.theName}
              open={open === m.id} onToggle={() => setOpen(open === m.id ? null : m.id)} />
          ))}
        </div>
      </div>

      {/* ── Dynamics: the market's own sequence ───────────────────────── */}
      {dynamics && dynamics.cascade.length > 1 && (
        <div>
          <SectionHead
            label="Read off the outlets' own filing times"
            title="How it moved through the market"
            aside={
              <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                <TrendingUp className="size-3" /> {dynamics.windowHours}h window
              </span>
            }
          />

          <Panel className="mb-3 px-5 py-4">
            <p className="text-[13.5px] leading-relaxed text-ink-dim">
              <span className="font-medium text-ink">{dynamics.first.outlet}</span> filed first
              {dynamics.latencyHours !== null && (
                <>, {dynamics.latencyHours}h after the record was issued</>
              )}
              {dynamics.wireLed && <> — a wire, so downstream desks inherited its wording</>}.
              {dynamics.substitutionEnteredWith ? (
                dynamics.arrivedSubstituted ? (
                  <>
                    {" "}The substitution{" "}
                    <span className="text-alert">"{dynamics.substitutionEnteredWith.variant}"</span>{" "}
                    was already present in that first item, so this market never saw the record's
                    own wording.
                    {dynamics.repeatedAfter > 0 && (
                      <> {dynamics.repeatedAfter} later item{dynamics.repeatedAfter === 1 ? "" : "s"} repeated it.</>
                    )}
                  </>
                ) : (
                  <>
                    {" "}The substitution{" "}
                    <span className="text-alert">"{dynamics.substitutionEnteredWith.variant}"</span>{" "}
                    entered with {dynamics.substitutionEnteredWith.outlet}, after the story had
                    already broken here — the original wording was available and was displaced.
                  </>
                )
              ) : (
                <> No substitution appeared: this market held the record's wording throughout.</>
              )}
            </p>
          </Panel>

          <Panel className="overflow-hidden">
            {dynamics.cascade.map((c, i) => (
              <div key={`${c.outlet}-${c.at}`}
                className={cn("row flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5", i > 0 && "border-t border-line-soft")}>
                <span className="tnum w-5 shrink-0 font-mono text-[10px] text-ink-faint">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="tnum shrink-0 font-mono text-[10.5px] text-ink-faint">{clock(c.at)}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink-dim">{c.outlet}</span>
                {c.isWire && (
                  <span className="flex shrink-0 items-center gap-1 rounded border border-line-soft px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                    <Radio className="size-2.5" /> wire
                  </span>
                )}
                {c.variant ? (
                  <span className="shrink-0 rounded bg-alert/12 px-1.5 py-0.5 font-mono text-[9.5px] text-alert">
                    "{c.variant}"
                  </span>
                ) : (
                  <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.1em] text-good">
                    on record
                  </span>
                )}
              </div>
            ))}
          </Panel>
          <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-faint">
            Sequence matters because the remedies differ. A term that arrives inside the first wire
            copy and is then repeated is an upstream problem; one a national desk introduces on the
            second day is a local one. Times shown in UTC so the order is unambiguous.
          </p>
        </div>
      )}

      {/* ── Who published, and how they read it ───────────────────────── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <SectionHead
            label={`${byOutlet.length} outlet${byOutlet.length === 1 ? "" : "s"}, each listed once`}
            title="The evidence base"
          />
          <Panel className="overflow-hidden">
            {byOutlet.map(([outlet, list], i) => {
              const p = profileFor(outlet);
              return (
                <div key={outlet} className={cn("px-4 py-3", i > 0 && "border-t border-line-soft")}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="text-[13px] font-medium text-ink">{outlet}</span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.09em] text-ink-faint">
                      {FUNDING_LABEL[p.funding]} · {REACH_LABEL[p.reach]}
                      {list.length > 1 && ` · ${list.length} items`}
                    </span>
                  </div>
                  <ul className="mt-1.5 space-y-1.5">
                    {list.map((item) => (
                      <li key={item.id}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                          className="group flex gap-2 text-[12.5px] leading-snug text-ink-dim transition-colors hover:text-ink">
                          <span className="mt-[7px] size-1 shrink-0 rounded-full bg-ink-faint/60 transition-colors group-hover:bg-[var(--brand)]" />
                          <span className="min-w-0">
                            {item.title}
                            <span className="ml-1.5 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.09em] text-ink-faint">
                              {item.language}
                            </span>
                          </span>
                        </a>
                        {item.excerpt && (
                          <p className="mt-1 border-l border-line pl-2.5 text-[11.5px] italic leading-relaxed text-ink-faint">
                            {item.excerpt}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel className="px-4 py-3.5">
            <Eyebrow className="mb-2.5">What {target.theName} says it is about</Eyebrow>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-line">
              {report.frameMix.map((m) => (
                <div key={m.frame} title={`${frameById(m.frame).label} — ${Math.round(m.share * 100)}%`}
                  style={{
                    width: `${m.share * 100}%`,
                    background: `var(--color-frame-${m.frame})`,
                    opacity: m.frame === report.intendedFrame ? 1 : 0.5,
                  }} />
              ))}
            </div>
            <ul className="mt-3 space-y-1.5">
              {report.frameMix.slice(0, 4).map((m) => (
                <li key={m.frame} className="flex items-center gap-2 text-[12px]">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: `var(--color-frame-${m.frame})` }} />
                  <span className={cn(m.frame === report.intendedFrame ? "text-ink" : "text-ink-dim")}>
                    {frameById(m.frame).label}
                  </span>
                  {m.frame === report.intendedFrame && (
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-good">as filed</span>
                  )}
                  <span className="tnum ml-auto font-mono text-[11px] text-ink-faint">
                    {Math.round(m.share * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="px-4 py-3.5">
            <Eyebrow className="mb-2.5">Who funds the outlets carrying it</Eyebrow>
            <ul className="space-y-2">
              {report.sourceMix.map((g) => (
                <li key={g.key}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[12px] text-ink-dim">
                      {FUNDING_LABEL[g.key as keyof typeof FUNDING_LABEL] ?? g.label}
                    </span>
                    <span className="tnum shrink-0 font-mono text-[11px] text-ink-faint">
                      {g.count} · {Math.round(g.share * 100)}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line-soft pt-2.5 text-[11px] leading-relaxed text-ink-faint">
              Funding is public record and predicts whether a desk reproduces an official statement
              or reframes it. Political leaning was tried and dropped — the axis means different
              things in Cairo, Delhi and Berlin, so it became an opinion rather than a measurement.
            </p>
          </Panel>

          {/* The record, as a reference only. Full text lives in the dossier. */}
          <Panel className="px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <Eyebrow>Measured against</Eyebrow>
              <span className="flex shrink-0 items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                <Lock className="size-3" /> Never altered
              </span>
            </div>
            <p className="mt-2 text-[12.5px] font-medium leading-snug text-ink">{dispatch.headline}</p>
            <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
              {dispatch.dateline} · {dispatch.riyadhTime} Riyadh
            </p>
            <ul className="mt-2.5 space-y-1">
              {dispatch.keyClaims.map((c) => (
                <li key={c.id} className="flex gap-2 text-[11.5px] leading-snug text-ink-dim">
                  <span className="mt-[6px] size-1 shrink-0 rounded-full bg-[var(--brand)]" />
                  {c.label}
                </li>
              ))}
            </ul>
            <a href={dispatch.url} target="_blank" rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint transition-colors hover:text-[var(--brand)]">
              {AGENCY.site}/{dispatch.id} <ExternalLink className="size-2.5" />
            </a>
          </Panel>
        </div>
      </div>

      {/* ── Handoff: name what the next screen adds, not what it repeats ── */}
      <Panel tone="key" className="flex flex-wrap items-center justify-between gap-5 px-5 py-4">
        <div className="max-w-2xl">
          <h3 className="step-title text-[19px]">
            This is the reading. The dossier is what you work from.
          </h3>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-dim">
            It carries the findings forward and adds what a reading on its own cannot give you: the
            same measurement across every other market that ran this story, the questions it opens,
            what the method cannot see, a citation, and the full source appendix — signed by a named
            analyst.
          </p>
        </div>
        <button onClick={onNext}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-[13px] font-medium text-void transition-all hover:brightness-110 active:scale-[0.98]">
          Build the {target.name} dossier <ArrowRight className="size-3.5" />
        </button>
      </Panel>

      <p className="text-[11px] leading-relaxed text-ink-faint">
        Theme: {theme.label}. {theme.question}
      </p>
    </div>
  );
}
