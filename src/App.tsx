import { useCallback, useState } from "react";
import { analyse, compareMarkets, type MarketComparison } from "@/core/discourse";
import { readDynamics, readGravity, type Dynamics, type Gravity } from "@/core/dynamics";
import { buildCommunique } from "@/core/communique";
import { COVERED_COUNTRIES, coverageForCountry, recordFor, themeForCountry } from "@/core/record";
import { AGENCY, KINGDOM } from "@/core/kingdom";
import { countryById } from "@/core/countries";
import { targetFor } from "@/core/scope";
import { loadCoverage, type CoverageResult } from "@/lib/api";
import type {
  Analysis as AnalysisReport,
  Communique as CommuniqueDoc,
  Dispatch,
  Scope,
  Target,
  Theme,
} from "@/core/types";
import { Detect } from "@/views/Detect";
import { Analysis } from "@/views/Analysis";
import { Communique } from "@/views/Communique";
import { RiyadhClock, Sweep } from "@/components/ui";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/cn";

type Step = "detect" | "analysis" | "communique";

const STEPS: { id: Step; n: string; label: string }[] = [
  { id: "detect", n: "1", label: "Detect" },
  { id: "analysis", n: "2", label: "Analysis" },
  { id: "communique", n: "3", label: "Dossier" },
];

export default function App() {
  const [step, setStep] = useState<Step>("detect");
  const [scope, setScope] = useState<Scope | null>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [theme, setTheme] = useState<Theme | null>(null);
  const [dispatch, setDispatch] = useState<Dispatch | null>(null);
  const [coverage, setCoverage] = useState<CoverageResult | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [doc, setDoc] = useState<CommuniqueDoc | null>(null);
  const [comparison, setComparison] = useState<MarketComparison[]>([]);
  const [dynamics, setDynamics] = useState<Dynamics | null>(null);
  const [gravity, setGravity] = useState<Gravity | null>(null);
  const [busy, setBusy] = useState(false);
  /** Countries already read, so the globe can mark them. */
  const [done, setDone] = useState<string[]>([]);

  /**
   * One country in, one reading out.
   *
   * The theme is whatever this country actually published on — not assigned,
   * not inherited from its region. If it published nothing there is nothing to
   * run, and the Detect screen has already said so rather than sending anyone
   * here to look at a scored empty set.
   */
  const run = useCallback(async (next: Scope) => {
    const country = countryById(next.id);
    if (!country) return;

    const found = themeForCountry(country.gdelt);
    if (!found) return;

    const t = targetFor(next);
    const d = recordFor(found.theme.id);

    setScope(next);
    setBusy(true);
    try {
      const result = await loadCoverage(t, found.theme);
      if (!result.items.length) return;

      const analysis = analyse(d, found.theme.intendedFrame, result.items);

      setTarget(t);
      setTheme(found.theme);
      setDispatch(d);
      setCoverage(result);
      setReport(analysis);
      /* How the story moved through this market, and what the number means
         in consequence terms. Both are read off the corpus. */
      const dyn = readDynamics(d, result.items);
      setDynamics(dyn);
      setGravity(readGravity(analysis, dyn, result.items, t.theName));
      setDoc(buildCommunique(found.theme, d, analysis, t, result.items));
      /* Every market that carried the same theme, measured identically, so
         the brief can say whether this reading is distinctive or ordinary. */
      setComparison(
        compareMarkets(
          d,
          found.theme.intendedFrame,
          COVERED_COUNTRIES.map((code) => ({
            gdelt: code,
            items: coverageForCountry(found.theme.id, code),
          })),
        ),
      );
      setDone((prev) => (prev.includes(t.id) ? prev : [...prev, t.id]));
      setStep("analysis");
    } finally {
      setBusy(false);
    }
  }, []);

  const reachable: Record<Step, boolean> = {
    detect: true,
    analysis: !!report,
    communique: !!doc,
  };

  return (
    <div className="relative z-10 min-h-dvh">
      <header className="sticky top-0 z-50 border-b border-line bg-void/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1340px] items-center gap-4 px-4 sm:px-6">
          <button
            onClick={() => setStep("detect")}
            title="Athar — international communication, in three steps"
            className="shrink-0 cursor-pointer text-left transition-opacity hover:opacity-80"
          >
            <Logo />
          </button>

          <span className="hidden items-center gap-2 md:flex">
            <span className="h-4 w-px bg-line" />
            <span className="font-mono text-[10px] uppercase tracking-[0.13em] text-ink-faint">
              {KINGDOM.short} · record from {AGENCY.short}
            </span>
          </span>

          {/* Where you are in the flow, and what you are reading. */}
          {target && (
            <span className="hidden items-center gap-2 lg:flex">
              <span className="h-4 w-px bg-line" />
              <span className="font-mono text-[10px] uppercase tracking-[0.13em] text-[var(--brand)]">
                {target.name}
              </span>
            </span>
          )}

          <nav className="ml-auto flex items-center gap-0.5 sm:gap-1">
            {STEPS.map((s) => {
              const active = step === s.id;
              const ok = reachable[s.id];
              return (
                <button
                  key={s.id}
                  disabled={!ok}
                  onClick={() => setStep(s.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors sm:px-2.5",
                    active
                      ? "text-[var(--brand)]"
                      : ok
                        ? "cursor-pointer text-ink-faint hover:text-ink-dim"
                        : "text-ink-faint/40",
                  )}
                >
                  <span className="tnum">{s.n}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                  {active && <span className="size-1 rounded-full bg-[var(--brand)]" />}
                </button>
              );
            })}
            <span className="mx-1 hidden h-4 w-px bg-line sm:mx-2 sm:block" />
            <RiyadhClock className="hidden sm:inline" />
          </nav>
        </div>
        {busy && <Sweep className="absolute inset-x-0 bottom-0" />}
      </header>

      <main className="mx-auto max-w-[1340px] px-4 pb-24 pt-6 sm:px-6 sm:pt-9">
        {/* Keyed so each step remounts and plays its entrance. Deliberately a
            CSS animation rather than an exit/enter pair: content that waits on
            an animation to finish is content that can fail to appear. */}
        <div key={step} className="animate-rise">
          {step === "detect" && (
            <Detect scope={scope} onScope={setScope} onRun={run} busy={busy} doneIds={done} />
          )}

          {step === "analysis" && report && target && theme && dispatch && coverage && (
            <Analysis
              report={report}
              target={target}
              theme={theme}
              dispatch={dispatch}
              coverage={coverage}
              dynamics={dynamics}
              gravity={gravity}
              onNext={() => setStep("communique")}
              onBack={() => setStep("detect")}
            />
          )}

          {step === "communique" && doc && target && theme && (
            <Communique
              doc={doc}
              report={report!}
              target={target}
              theme={theme}
              comparison={comparison}
              dynamics={dynamics}
              gravity={gravity}
              coverage={coverage!}
              onBack={() => setStep("analysis")}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-line/60">
        <div className="mx-auto flex max-w-[1340px] flex-col gap-3 px-4 py-6 text-[11px] text-ink-faint sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="max-w-xl leading-relaxed">
Detect, analyse, brief — one instrument, three steps, one country at a time. Built for
            research institutes advising Saudi government entities on how the Kingdom is read
            abroad. Track 06 — international media communication and translation, Newsthon.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em]">
            Abdullah Alsulami · Abdulmalik Algernas · Mujib Almutairi · Mohammed Almutairi ·
            Muhannad Almutairi
          </p>
        </div>
      </footer>
    </div>
  );
}
