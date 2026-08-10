import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ClipboardCopy,
  FileText,
  Download,
  FlaskConical,
  HelpCircle,
  Lock,
  PenLine,
} from "lucide-react";
import { Eyebrow, Meter, Panel, SectionHead, toneFor } from "@/components/ui";
import { positionOf, type MarketComparison } from "@/core/discourse";
import type { Dynamics, Gravity } from "@/core/dynamics";
import { FUNDING_LABEL, REACH_LABEL, profileFor } from "@/core/outlets";
import type { CoverageResult } from "@/lib/api";
import { AGENCY, KINGDOM } from "@/core/kingdom";
import type {
  Analysis as AnalysisReport,
  Communique as BriefDoc,
  Target,
  Theme,
} from "@/core/types";
import { cn } from "@/lib/cn";

interface Props {
  doc: BriefDoc;
  report: AnalysisReport;
  target: Target;
  theme: Theme;
  /** The same theme in every market that carried it. */
  comparison: MarketComparison[];
  dynamics: Dynamics | null;
  gravity: Gravity | null;
  coverage: CoverageResult;
  onBack: () => void;
}

/**
 * The brief.
 *
 * ────────────────────────────────────────────────────────────────────────────
 *  What changed, and why it matters.
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  This screen used to issue instructions: embassy does X by 09:00, ministry
 *  does Y. That was the wrong product for the wrong reader. Nobody outside a
 *  foreign ministry can tell an embassy what to do, and a research institute
 *  reading it would rightly stop trusting everything above it.
 *
 *  It is now a research brief. It reports what the record said, what this
 *  market carried, and — the part nothing else produces — what it did not
 *  carry. Where it touches communication it offers implications for
 *  consideration, attributed to the measure that raised them, and stops.
 *
 *  ── The argument for why this is not just faster ──
 *
 *  Speed is not the claim. Any model can summarise a day's coverage in
 *  seconds. Three things here cannot be got that way:
 *
 *   · **Absence is measured.** A summariser summarises what is present. The
 *     only way to see what a market declined to repeat is to hold its coverage
 *     against the source text claim by claim, which is what this does.
 *   · **It is reproducible.** No model sits in the measurement path, so the
 *     same corpus yields the same numbers on any machine on any day. A number
 *     that changes between runs cannot go in a published paper.
 *   · **It is citable.** Every figure traces to a URL and a verbatim fragment,
 *     and a named person signs it. "The AI said so" is not a footnote.
 */

const STAMP = new Intl.DateTimeFormat("en-GB", {
  timeZone: KINGDOM.zone,
  dateStyle: "full",
  timeStyle: "short",
});

export function Communique({
  doc, report, target, theme, comparison, dynamics, gravity, coverage, onBack,
}: Props) {
  const position = positionOf(target.gdelt, comparison);
  const [lead, setLead] = useState(doc.lead);
  const [draft, setDraft] = useState(doc.draft.text);
  const [analyst, setAnalyst] = useState("");
  const [institution, setInstitution] = useState("");
  const [status, setStatus] = useState<"idle" | "opened" | "attempted" | "copied" | "blocked">("idle");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const signed = analyst.trim().length >= 2;
  const canExport = signed && !doc.draft.missing;
  const tone = toneFor(report.index);

  const buildBrief = () => {
    const rule = "=".repeat(76);
    const thin = "-".repeat(76);
    return [
      rule,
      `ATHAR — RESEARCH BRIEF`,
      `${target.theName.toUpperCase()} · ${theme.label.toUpperCase()}`,
      rule,
      "",
      `Prepared        ${STAMP.format(new Date())} (Riyadh)`,
      `Analyst         ${analyst.trim()}${institution.trim() ? ` — ${institution.trim()}` : ""}`,
      `Market          ${target.name} · ${target.hub} · reads in ${target.language}`,
      `Corpus          ${report.sampleSize} items · ${new Set(doc.figures.flatMap((f) => f.carriedBy)).size || "0"} outlets carrying figures`,
      `Index           ${report.index}/100 (${report.band})`,
      `Classification  ${report.reading.statement}`,
      "",
      rule,
      "1 · EXECUTIVE FINDING",
      rule,
      report.reading.statement,
      `Drift index ${report.index} of 100 — ${report.band}. ${
        doc.silences.length
          ? `${doc.silences.length} stated point${doc.silences.length === 1 ? " is" : "s are"} absent from every item published in ${target.theName}.`
          : "Every stated point survived into this market's coverage."
      }`,
      "",
      rule,
      "2 · WHAT DID NOT TRAVEL",
      rule,
      ...(doc.silences.length
        ? doc.silences.flatMap((s) => [`  ABSENT: ${s.label}`, `          ${s.implication}`, ""])
        : ["  Nothing. Every stated point appears somewhere in this market's coverage.", ""]),
      rule,
      "3 · STATED FIGURES",
      rule,
      ...doc.figures.flatMap((f) => [
        `  [${f.survived ? "CARRIED" : "ABSENT "}] ${f.label}`,
        f.carriedBy.length ? `             via ${f.carriedBy.join(", ")}` : "",
        "",
      ]).filter(Boolean),
      rule,
      "4 · THE RECORD",
      rule,
      doc.recordHeadline,
      doc.recordUrl,
      "",
      thin,
      `Lead line, English`,
      thin,
      lead,
      "",
      thin,
      `Lead line, ${doc.targetLanguage}${doc.draft.machineTranslated ? " (machine translated — cleared by the analyst above)" : ""}`,
      thin,
      draft,
      "",
      ...(doc.doNotSay.length
        ? [
            rule,
            "5 · WHERE THE WORDING MOVED",
            rule,
            ...doc.doNotSay.flatMap((d) => [`  Published:  ${d.term}`, `  In record:  ${d.insteadUse}`, `  Effect:     ${d.why}`, ""]),
          ]
        : []),
      rule,
      `${doc.doNotSay.length ? "6" : "5"} · OPEN QUESTIONS`,
      rule,
      ...doc.questions.flatMap((q, i) => [`  Q${i + 1}. ${q.question}`, `       ${q.why}`, ""]),
      rule,
      `${doc.doNotSay.length ? "7" : "6"} · METHOD`,
      rule,
      ...doc.method.map((m) => `  · ${m}`),
      "",
      rule,
      "This brief reports measurements and open questions. It does not issue",
      "instructions to any mission, ministry or outlet. Athar hands a named",
      `analyst a brief and stops. Record: ${AGENCY.name} · ${AGENCY.site}`,
      rule,
      "",
    ].join("\n");
  };

  /**
   * A citation, so the brief can be referenced rather than described.
   *
   * The reason research tooling rarely reaches published work is that its
   * output cannot be cited: no author, no date, no stated method, no stable
   * reference. This supplies all four in the form a footnote needs.
   */
  const citation = () => {
    const d = new Date().toISOString().slice(0, 10);
    const who = analyst.trim() || "[analyst]";
    const org = institution.trim() ? " (" + institution.trim() + ")" : "";
    return (
      who + org + '. "' + theme.label + ": coverage in " + target.theName +
      " measured against the Saudi Press Agency record." + '" Athar discourse measurement, ' +
      report.sampleSize + "-item corpus, captured " + d + ". Source text: " + AGENCY.name +
      ", " + doc.recordUrl + ". Index " + report.index + "/100 (" + report.band + "); " +
      doc.silences.length + " of " + doc.figures.length + " stated points absent."
    );
  };

  /** The brief as a typeset document, for printing or saving to PDF. */
  const buildPrintable = () => {
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const section = (n: string, title: string, body: string) =>
      "<section><h2><span class=\"n\">" + n + "</span>" + esc(title) + "</h2>" + body + "</section>";

    const css = [
      "@page { margin: 20mm 18mm; }",
      "*{box-sizing:border-box}",
      "body{margin:0 auto;padding:32px 40px 64px;background:#fff;color:#14171f;max-width:900px;",
      "font:14px/1.65 Georgia,'Iowan Old Style',serif}",
      "header{border-bottom:2px solid #14171f;padding-bottom:14px;margin-bottom:22px}",
      ".kicker{font:600 10px/1 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:#5c6472}",
      "h1{font-size:27px;line-height:1.18;margin:10px 0 6px;font-weight:600;letter-spacing:-.01em}",
      ".sub{color:#4a5260;font-size:13.5px}",
      "table.meta{width:100%;border-collapse:collapse;margin:18px 0 26px;font-size:12.5px}",
      "table.meta td{padding:4px 0;vertical-align:top;border-bottom:1px solid #e7e9ee}",
      "table.meta td:first-child{width:150px;font:600 10px/1.6 ui-monospace,monospace;",
      "letter-spacing:.13em;text-transform:uppercase;color:#5c6472}",
      "h2{font-size:16px;margin:30px 0 10px;padding-bottom:6px;border-bottom:1px solid #d8dbe2;font-weight:600}",
      "h2 .n{font:600 10px/1 ui-monospace,monospace;color:#8a919e;margin-right:10px;letter-spacing:.12em}",
      ".lede{font-size:16.5px;line-height:1.5;margin:0 0 10px}",
      ".idx{display:inline-block;font:600 30px/1 ui-monospace,monospace;margin-right:10px}",
      "ul{margin:0;padding-left:18px}li{margin:0 0 9px}",
      ".absent{border-left:3px solid #c0392b;padding:8px 0 8px 13px;margin:0 0 13px}",
      ".absent b{display:block;font-weight:600}",
      ".absent span{display:block;color:#4a5260;font-size:12.5px;margin-top:4px}",
      ".fig{display:flex;gap:11px;padding:7px 0;border-bottom:1px solid #eef0f3;font-size:13px}",
      ".tag{flex:0 0 62px;font:600 9px/1.9 ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase}",
      ".carried{color:#1e7a45}.missing{color:#c0392b}",
      ".via{color:#8a919e;font-size:11.5px}",
      "blockquote{margin:0;padding:12px 15px;background:#f6f7f9;border-left:3px solid #14171f;font-size:13.5px}",
      ".lang{font-size:14px;padding:12px 15px;background:#f6f7f9;margin-top:9px}",
      ".rtl{direction:rtl;text-align:right}",
      ".q{margin:0 0 13px}.q b{font-weight:600}",
      ".q span{display:block;color:#4a5260;font-size:12.5px;margin-top:3px}",
      ".cite{background:#f6f7f9;border:1px solid #d8dbe2;padding:13px 15px;font-size:12px;",
      "line-height:1.6;font-family:ui-monospace,monospace}",
      ".method li{font-size:12.5px;color:#3a414d}",
      "footer{margin-top:34px;padding-top:13px;border-top:1px solid #d8dbe2;font-size:11.5px;color:#5c6472}",
      ".sign{margin-top:26px;padding:14px 16px;border:1px solid #14171f}",
      ".sign b{display:block;font-size:13px}",
      "@media print{body{padding:0}.noprint{display:none}section{break-inside:avoid}}",
      ".noprint{position:fixed;top:12px;right:12px;display:flex;gap:8px}",
      ".noprint button{font:600 12px/1 system-ui,sans-serif;padding:9px 14px;border-radius:7px;",
      "border:1px solid #14171f;background:#14171f;color:#fff;cursor:pointer}",
      ".noprint button.alt{background:#fff;color:#14171f}",
    ].join("");

    const silenceBody = doc.silences.length
      ? doc.silences
          .map((s) => "<div class=\"absent\"><b>" + esc(s.label) + "</b><span>" + esc(s.implication) + "</span></div>")
          .join("")
      : "<p>Nothing. Every stated point appears somewhere in this market's coverage.</p>";

    const figuresBody = doc.figures
      .map((f) =>
        "<div class=\"fig\"><span class=\"tag " + (f.survived ? "carried" : "missing") + "\">" +
        (f.survived ? "carried" : "absent") + "</span><span>" + esc(f.label) +
        (f.carriedBy.length ? "<br><span class=\"via\">via " + esc(f.carriedBy.join(", ")) + "</span>" : "") +
        "</span></div>",
      )
      .join("");

    const recordBody =
      "<blockquote>" + esc(doc.recordHeadline) + "</blockquote>" +
      "<p class=\"via\" style=\"margin-top:8px\">English lead line</p>" +
      "<div class=\"lang\">" + esc(lead) + "</div>" +
      "<p class=\"via\" style=\"margin-top:12px\">" + esc(doc.targetLanguage) +
      (doc.draft.machineTranslated ? " — machine translated, cleared by the named analyst" : "") + "</p>" +
      "<div class=\"lang" + (doc.draft.rtl ? " rtl" : "") + "\">" + esc(draft) + "</div>";

    const wordingBody = doc.doNotSay
      .map((d) =>
        "<div class=\"q\"><b>" + esc(d.term) + "</b> — the record says <b>" + esc(d.insteadUse) +
        "</b><span>" + esc(d.why) + "</span></div>",
      )
      .join("");

    const questionsBody = doc.questions
      .map((q, i) => "<div class=\"q\"><b>Q" + (i + 1) + ". " + esc(q.question) + "</b><span>" + esc(q.why) + "</span></div>")
      .join("");

    const methodBody =
      "<ul class=\"method\">" + doc.method.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul>";

    const execBody =
      "<p class=\"lede\"><span class=\"idx\">" + report.index + "</span>of 100 — " + esc(report.band) + "</p>" +
      "<p class=\"lede\">" + esc(report.reading.statement) + "</p><p>" +
      (doc.silences.length
        ? "<b>" + doc.silences.length + " stated point" + (doc.silences.length === 1 ? "" : "s") +
          "</b> from the record " + (doc.silences.length === 1 ? "is" : "are") +
          " absent from every item published in " + esc(target.theName) + "."
        : "Every stated point in the record survived into this market's coverage.") +
      "</p>";

    const n = (a: string, b: string) => (doc.doNotSay.length ? a : b);

    return (
      "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
      "<title>Athar brief — " + esc(target.name) + "</title><style>" + css + "</style></head><body>" +
      "<div class=\"noprint\">" +
      "<button onclick=\"window.print()\">Save as PDF / Print</button>" +
      "<button class=\"alt\" onclick=\"window.close()\">Close</button></div>" +
      "<header><div class=\"kicker\">Athar · Research brief · Track 06, Newsthon</div>" +
      "<h1>" + esc(theme.label) + " — how " + esc(target.theName) + " carried it</h1>" +
      "<p class=\"sub\">" + esc(report.reading.statement) + "</p></header>" +
      "<table class=\"meta\">" +
      "<tr><td>Prepared</td><td>" + esc(STAMP.format(new Date())) + " (Riyadh)</td></tr>" +
      "<tr><td>Analyst</td><td>" + esc(analyst.trim() || "[unsigned]") +
      (institution.trim() ? " — " + esc(institution.trim()) : "") + "</td></tr>" +
      "<tr><td>Market</td><td>" + esc(target.name) + " · " + esc(target.hub) + " · reads in " + esc(target.language) + "</td></tr>" +
      "<tr><td>Corpus</td><td>" + report.sampleSize + " item" + (report.sampleSize === 1 ? "" : "s") +
      ", published in " + esc(target.theName) + " only</td></tr>" +
      "<tr><td>Source text</td><td>" + esc(doc.recordHeadline) + "<br><span class=\"via\">" + esc(doc.recordUrl) + "</span></td></tr>" +
      "</table>" +
      section("01", "Executive finding", execBody) +
      section("02", "What did not travel", silenceBody) +
      section("03", "Stated figures", figuresBody) +
      section("04", "The record, and how it reads here", recordBody) +
      (doc.doNotSay.length ? section("05", "Where the wording moved", wordingBody) : "") +
      section(n("06", "05"), "Open questions", questionsBody) +
      section(n("07", "06"), "Method", methodBody) +
      section(n("08", "07"), "Citation", "<div class=\"cite\">" + esc(citation()) + "</div>") +
      "<div class=\"sign\"><b>Signed off by " + esc(analyst.trim() || "[unsigned]") +
      (institution.trim() ? ", " + esc(institution.trim()) : "") + "</b>" +
      "<span class=\"via\">Athar measures and stops. This brief reports measurements and open " +
      "questions, and issues no instruction to any mission, ministry or outlet. Whether these " +
      "findings amount to something worth acting on is the analyst's judgement.</span></div>" +
      "<footer>Record: " + esc(AGENCY.name) + " · " + esc(AGENCY.site) +
      " — quoted verbatim, never altered. Athar · Track 06, international media communication " +
      "and translation · Newsthon.</footer></body></html>"
    );
  };

  /**
   * Open the brief as a real document in a real tab.
   *
   * ── Why not a download ──
   *
   * Three attempts at a file download have now failed for the same reason:
   * this page runs inside a sandboxed frame, and a sandboxed frame without
   * `allow-downloads` discards `a[download]` silently. There is no event to
   * catch and nothing to report, which is why the button kept claiming
   * success while nothing reached the desktop.
   *
   * A new tab is not sandboxed. Opening the brief there as a formatted HTML
   * document gives the reader the browser's own Save and Print — and Print to
   * PDF is what a research institute wanted from this in the first place. A
   * typeset PDF with a citation block is a better deliverable than a .txt
   * file, so the constraint pushed this to the right answer.
   */
  const openBrief = () => {
    setError(null);
    const html = buildPrintable();
    const w = window.open("", "_blank", "noopener,noreferrer,width=920,height=1000");
    if (!w) {
      setStatus("blocked");
      setPreview(buildBrief());
      setError(
        "Your browser blocked the pop-up. Allow pop-ups for this page, or copy the brief from below.",
      );
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    setStatus("opened");
  };

  /** A plain-text copy, for anyone who wants the raw material. */
  const downloadText = () => {
    const filename = `athar-brief-${target.id}-${new Date().toISOString().slice(0, 10)}.txt`;
    const body = buildBrief();
    setPreview(body);
    try {
      const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus("attempted");
    } catch {
      setStatus("blocked");
    }
  };

  const copyBrief = async () => {
    const body = preview ?? buildBrief();
    if (!preview) setPreview(body);
    try {
      await navigator.clipboard.writeText(body);
      setStatus("copied");
      return;
    } catch { /* fall through */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = body;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      setStatus(ok ? "copied" : "blocked");
      if (!ok) setError("This frame blocks copying. The brief is below — select it and copy manually.");
    } catch {
      setStatus("blocked");
      setError("This frame blocks copying. The brief is below — select it and copy manually.");
    }
  };

  return (
    <div className="space-y-7">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div>
        <button
          onClick={onBack}
          className="mb-2 inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-ink-faint transition-colors hover:text-[var(--brand)]"
        >
          <ArrowLeft className="size-3" /> Back to analysis
        </button>
        <Eyebrow brand className="mb-2">
          Step 3 of 3 — Dossier
        </Eyebrow>
        <h1 className="step-title max-w-4xl text-[30px] sm:text-[40px]">
          The {target.theName} dossier.
        </h1>
        <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-ink-dim">
          The reading is done. This is the working document: the findings placed against every
          other market that ran the same story, the questions they open, what the method cannot
          see, a citation, and every source. It issues no instruction to any mission or ministry —
          the last word belongs to the analyst who signs it.
        </p>
      </div>

      {/* ── Findings carried forward ──────────────────────────────────
          One line per measure. The evidence behind each of them is on the
          analysis screen and is deliberately not repeated here — a dossier
          that restates the reading it follows makes the reader check whether
          the two agree, which is work with no payoff. */}
      <div>
        <SectionHead
          label="Established on the previous screen, carried here as given"
          title="Findings"
          aside={
            <button
              onClick={onBack}
              className="cursor-pointer font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint transition-colors hover:text-[var(--brand)]"
            >
              See the evidence
            </button>
          }
        />
        <Panel className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3">
            <span className={cn("tnum font-mono text-[26px] font-semibold leading-none", tone.text)}>
              {report.index}
            </span>
            <span className={cn("font-mono text-[10px] uppercase tracking-[0.13em]", tone.text)}>
              {report.band}
            </span>
            <span className="h-4 w-px bg-line" />
            <span className="step-title text-[16px]">{report.reading.statement}</span>
          </div>

          {report.measures.map((m, i) => {
            const t2 = toneFor(m.score);
            return (
              <div
                key={m.id}
                className={cn("flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5", i > 0 && "border-t border-line-soft")}
              >
                <span className="w-24 shrink-0 font-mono text-[10px] uppercase tracking-[0.11em] text-ink-faint">
                  {m.label}
                </span>
                <span className={cn("tnum w-7 shrink-0 font-mono text-[13px] font-semibold", t2.text)}>
                  {m.score}
                </span>
                <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-ink-dim">{m.headline}</span>
              </div>
            );
          })}

          {gravity && (
            <div className="border-t border-line bg-inset px-4 py-3">
              <Eyebrow className="mb-1.5">Why it matters here</Eyebrow>
              <p className="text-[12.5px] leading-relaxed text-ink-dim">{gravity.consequence}</p>
            </div>
          )}
        </Panel>
      </div>

      {/* ── Context ───────────────────────────────────────────────────── */}
      <div>
        <SectionHead
          label="What a reader coming to this cold needs first"
          title="Context"
        />
        <Panel className="px-5 py-4">
          <p className="text-[13.5px] leading-relaxed text-ink-dim">
            <span className="font-medium text-ink">{theme.label}</span> has been running since{" "}
            {new Date(theme.since).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.
            The question the coverage is arguing about is: <span className="italic">{theme.question}</span>
          </p>
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-dim">
            The Kingdom's position on it is fixed in a single document — {doc.recordHeadline} —
            filed by {AGENCY.name} at 
            <a
              href={doc.recordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--brand)] underline decoration-dotted underline-offset-2"
            >
              {AGENCY.site}
            </a>
            . Every measurement in this dossier is the distance between that text and what{" "}
            {target.theName} published.
          </p>
          {dynamics && (
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink-dim">
              {target.theName} ran the story over {dynamics.windowHours} hours across{" "}
              {dynamics.cascade.length} items, opening with {dynamics.first.outlet}
              {dynamics.latencyHours !== null && <> {dynamics.latencyHours} hours after the record was issued</>}.
            </p>
          )}
        </Panel>
      </div>

      {/* ── The renderings. The translation deliverable, and the track. ── */}
      <div>
        <SectionHead
          label="Track 06 — international media communication and translation"
          title={`The line, in ${doc.targetLanguage}`}
          aside={
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--brand)]">
              <PenLine className="size-3" /> Both fields are yours to rewrite
            </span>
          }
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <Eyebrow brand>
                {doc.targetLanguage}
                {target.languageNative !== doc.targetLanguage && ` · ${target.languageNative}`}
              </Eyebrow>
              {doc.draft.missing ? (
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-warn">
                  <AlertTriangle className="size-3" /> Not configured
                </span>
              ) : doc.draft.machineTranslated ? (
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-warn">
                  Machine translated · needs a native reader
                </span>
              ) : (
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-good">
                  {AGENCY.short} publishes in this language
                </span>
              )}
            </div>
            {doc.draft.missing ? (
              <p className="px-4 py-4 text-[13px] leading-relaxed text-ink-dim">{doc.draft.text}</p>
            ) : (
              <>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  dir={doc.draft.rtl ? "rtl" : "ltr"}
                  rows={7}
                  aria-label={`Lead line in ${doc.targetLanguage}`}
                  className={cn(
                    "w-full resize-y bg-transparent px-4 py-3.5 text-[14px] leading-relaxed text-ink focus:bg-raised/25 focus:outline-none",
                    doc.draft.rtl && "ar text-right",
                  )}
                />
                {doc.draft.pinnedTerms.length > 0 && (
                  <div className="border-t border-line px-4 py-2.5">
                    <Eyebrow className="mb-1.5">Term pinned in this rendering</Eyebrow>
                    {doc.draft.pinnedTerms.map((tp) => (
                      <p key={tp.source} className="text-[11.5px] text-ink-dim">
                        <span className="font-mono text-ink-faint">{tp.source}</span>
                        <span className="mx-1.5 text-ink-faint">→</span>
                        <span className="text-[var(--brand)]">{tp.target}</span>
                      </p>
                    ))}
                  </div>
                )}
              </>
            )}
          </Panel>

          <Panel className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <Eyebrow>English</Eyebrow>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                From the record — no new facts
              </span>
            </div>
            <textarea
              value={lead}
              onChange={(e) => setLead(e.target.value)}
              rows={7}
              aria-label="English lead line"
              className="w-full resize-y bg-transparent px-4 py-3.5 text-[13.5px] leading-relaxed text-ink focus:bg-raised/25 focus:outline-none"
            />
          </Panel>
        </div>
        <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-faint">
          The track's problem is that a nation's own words either reach a market in its language at
          the moment of the event, or an intermediary version does. These two fields are the
          smallest useful form of that: one sentence, in both languages, with the record's own term
          pinned inside it.
        </p>
      </div>

      {/* ── Comparative baseline ──────────────────────────────────────── */}
      {comparison.length > 1 && position && (
        <div>
          <SectionHead
            label="The same source text, measured the same way, in every market that carried it"
            title="Is this distinctive, or is it just Tuesday?"
            aside={
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                {comparison.length} markets compared
              </span>
            }
          />

          <Panel tone="key" className="mb-3 px-5 py-4">
            <p className="step-title text-[19px]">
              {target.theName} ranks {position.rank} of {position.of} for drift, against a field
              median of {position.median}.
            </p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-dim">
              {position.standing === "high" ? (
                <>
                  That puts it in the most divergent quarter of the field
                  {position.gap !== 0 && (
                    <>
                      , {Math.abs(position.gap)} point{Math.abs(position.gap) === 1 ? "" : "s"}{" "}
                      {position.gap > 0 ? "above" : "below"} the median
                    </>
                  )}
                  . That is a claim worth making in writing: whatever happened here did not happen
                  everywhere, and the table below is the evidence for saying so.
                </>
              ) : position.standing === "low" ? (
                <>
                  That puts it among the markets closest to the record — {Math.abs(position.gap)}{" "}
                  point{Math.abs(position.gap) === 1 ? "" : "s"} below the median. Worth noting as a
                  control case: whatever is going wrong elsewhere is not going wrong here, and
                  asking why is often more productive than asking about the outliers.
                </>
              ) : (
                <>
                  That is mid-field, which is itself a result. Whatever happened here is not
                  particular to {target.theName}, and a paper arguing that it was would not survive
                  this table.
                </>
              )}
            </p>
          </Panel>

          <Panel className="overflow-hidden">
            {comparison.map((row, i) => {
              const t2 = toneFor(row.index);
              const isThis = row.gdelt === target.gdelt;
              return (
                <div
                  key={row.gdelt}
                  className={cn(
                    "row flex items-center gap-3 px-4 py-2.5",
                    i > 0 && "border-t border-line-soft",
                    isThis && "bg-[var(--brand-soft)]",
                  )}
                >
                  <span className="tnum w-5 shrink-0 font-mono text-[10px] text-ink-faint">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-[13px]",
                      isThis ? "font-medium text-ink" : "text-ink-dim",
                    )}
                  >
                    {row.name}
                    {isThis && (
                      <span className="ml-2 font-mono text-[9px] uppercase tracking-[0.11em] text-[var(--brand)]">
                        this brief
                      </span>
                    )}
                  </span>
                  <span className="hidden shrink-0 font-mono text-[9.5px] uppercase tracking-[0.09em] text-ink-faint sm:inline">
                    {row.silences} absent
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-ink-faint">
                    {row.items} item{row.items === 1 ? "" : "s"}
                  </span>
                  <span className="w-16 shrink-0 sm:w-24">
                    <Meter value={row.index} />
                  </span>
                  <span className={cn("tnum w-7 shrink-0 text-right font-mono text-[13px] font-semibold", t2.text)}>
                    {row.index}
                  </span>
                </div>
              );
            })}
          </Panel>

          <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-faint">
            Framing research is routinely criticised for measuring one corpus in isolation, which
            leaves a study unable to say whether a frame was distinctive or simply what every desk
            reached for that week. Both columns here come from the same deterministic measurement,
            so the baseline and the case are computed identically and the gap between them means
            something.
          </p>
        </div>
      )}

      {/* ── Open questions ────────────────────────────────────────────── */}
      <div>
        <SectionHead
          label="What this reading raises and cannot settle"
          title="Open questions"
          aside={
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
              Where to take the research next
            </span>
          }
        />
        <div className="stagger grid grid-cols-1 gap-3 lg:grid-cols-2">
          {doc.questions.map((q, i) => (
            <Panel key={q.question} className="flex gap-3 px-4 py-3.5">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-[var(--brand-line)] bg-[var(--brand-soft)] font-mono text-[10px] font-semibold text-[var(--brand)]">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-medium leading-snug text-ink">{q.question}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink-dim">{q.why}</p>
              </div>
            </Panel>
          ))}
        </div>
      </div>

      {/* ── Method ────────────────────────────────────────────────────── */}
      <div>
        <SectionHead
          label="So the brief can be cited, and rerun"
          title="Method"
          aside={
            <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[var(--brand)]">
              <FlaskConical className="size-3" /> No model in the measurement path
            </span>
          }
        />
        <Panel className="px-5 py-4">
          <ul className="space-y-2">
            {doc.method.map((m) => (
              <li key={m} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink-dim">
                <span className="mt-[8px] size-1 shrink-0 rounded-full bg-[var(--brand)]" />
                {m}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-[12px] leading-relaxed text-ink-faint">
            <span className="text-ink-dim">Why this is not simply faster.</span> Any model can
            summarise a day's coverage in seconds, and a summary describes what is present. Absence
            only becomes visible when coverage is held against the source text claim by claim, which
            is what the silence measure does. Because no model sits in the measurement path, the
            same corpus yields the same numbers on any machine on any day — and a figure that
            changes between runs cannot go into a published paper. Every number here traces to a URL
            and a verbatim fragment, and a named person signs it.
          </p>
        </Panel>
      </div>

      {/* ── Limitations ───────────────────────────────────────────────── */}
      <div>
        <SectionHead
          label="Stated up front, because a method that hides them is not one"
          title="What this cannot see"
        />
        <Panel className="px-5 py-4">
          <ul className="space-y-2.5">
            {[
              `The corpus is ${report.sampleSize} item${report.sampleSize === 1 ? "" : "s"} from ${new Set(coverage.items.map((i) => i.outlet)).size} outlet${new Set(coverage.items.map((i) => i.outlet)).size === 1 ? "" : "s"}. Broadcast, paywalled and print-only coverage is invisible to it, so this is the reachable open web rather than the whole market.`,
              "An absence is measured, not explained. A point cut for length leaves exactly the same trace as one cut for effect, and nothing here can separate the two.",
              "Framing is classified by keyword against a fixed marker set. It is reproducible and blunt: irony, images and headline-body mismatch are not read at all.",
              coverage.provenance === "live"
                ? "Coverage was fetched live and reflects one moment. Re-running it later will produce a different corpus."
                : `Coverage is a dated capture from ${coverage.capturedOn}, not a live feed. Anything published after that date is absent by construction, not by the market's choice.`,
              "A single reading has no baseline in time. Comparison here is across markets, not across weeks, so it cannot distinguish a shift from a standing habit.",
            ].map((l) => (
              <li key={l} className="flex gap-2.5 text-[12.5px] leading-relaxed text-ink-dim">
                <span className="mt-[8px] size-1 shrink-0 rounded-full bg-warn" />
                {l}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* ── Source appendix ───────────────────────────────────────────── */}
      <div>
        <SectionHead
          label="Every item the measurements were computed from"
          title="Sources"
          aside={
            <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
              {coverage.items.length} items · {new Set(coverage.items.map((i) => i.outlet)).size} outlets
            </span>
          }
        />
        <Panel className="overflow-hidden">
          {coverage.items.map((item, i) => {
            const pf = profileFor(item.outlet);
            return (
              <div key={item.id} className={cn("px-4 py-2.5", i > 0 && "border-t border-line-soft")}>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="tnum shrink-0 font-mono text-[10px] text-ink-faint">
                    [{String(i + 1).padStart(2, "0")}]
                  </span>
                  <span className="text-[12.5px] font-medium text-ink">{item.outlet}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.09em] text-ink-faint">
                    {FUNDING_LABEL[pf.funding]} · {REACH_LABEL[pf.reach]} · {item.language} ·{" "}
                    {new Date(item.seenAt).toISOString().slice(0, 10)}
                  </span>
                </div>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 block text-[12px] leading-snug text-ink-dim transition-colors hover:text-[var(--brand)]"
                >
                  {item.title}
                </a>
                <p className="truncate font-mono text-[9.5px] text-ink-faint">{item.url}</p>
              </div>
            );
          })}
        </Panel>
      </div>

      {/* ── Sign-off ──────────────────────────────────────────────────── */}
      <Panel tone="key" className="overflow-hidden">
        <div className="border-b border-line px-5 py-3">
          <Eyebrow brand>Analyst sign-off</Eyebrow>
        </div>

        <div className="flex flex-col gap-5 px-5 py-4 lg:flex-row lg:items-start">
          <div className="max-w-lg flex-1">
            <h3 className="step-title text-[19px]">The last word is a person's, not the tool's.</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-dim">
              Athar measures and stops. Everything above is a reading of published text; whether it
              amounts to a finding worth acting on is a judgement, and judgement carries a name. The
              export stays closed until somebody puts theirs against it
              {doc.draft.machineTranslated
                ? `, including the ${doc.targetLanguage} rendering, which is machine output until a reader of that language has cleared it.`
                : "."}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow mb-1.5 block">Analyst</span>
                <input
                  value={analyst}
                  onChange={(e) => setAnalyst(e.target.value)}
                  placeholder="Name"
                  className="w-full rounded-lg border border-line bg-inset px-3 py-2.5 text-[13px] text-ink placeholder:text-ink-faint focus:border-[var(--brand-line)] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="eyebrow mb-1.5 block">Institution</span>
                <input
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-lg border border-line bg-inset px-3 py-2.5 text-[13px] text-ink placeholder:text-ink-faint focus:border-[var(--brand-line)] focus:outline-none"
                />
              </label>
            </div>
            {!signed && (
              <p className="mt-2 font-mono text-[9.5px] uppercase tracking-[0.1em] text-warn">
                Export locked until an analyst is named
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2 lg:w-72">
            <button
              onClick={openBrief}
              disabled={!canExport}
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-[13px] font-medium transition-all duration-200",
                canExport
                  ? "cursor-pointer bg-[var(--brand)] text-void hover:brightness-110 active:scale-[0.98]"
                  : "cursor-not-allowed border border-line text-ink-faint opacity-50",
              )}
            >
              {status === "opened" ? <Check className="size-4" /> : canExport ? <FileText className="size-4" /> : <Lock className="size-4" />}
              {status === "opened" ? "Opened in a new tab" : "Open the brief as a document"}
            </button>

            <p className="text-[11px] leading-snug text-ink-faint">
              Opens in its own tab, typeset and ready to <span className="text-ink-dim">Save as PDF</span> or
              print. That route works where an in-frame download does not.
            </p>

            <div className="mt-1 flex w-full gap-2">
              <button
                onClick={downloadText}
                disabled={!canExport}
                title="Plain-text copy of the same brief"
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[12px] font-medium transition-all",
                  canExport
                    ? "cursor-pointer border-line bg-raised text-ink-dim hover:border-[var(--brand-line)] hover:text-[var(--brand)]"
                    : "cursor-not-allowed border-line text-ink-faint opacity-50",
                )}
              >
                <Download className="size-3.5" /> .txt
              </button>
              <button
                onClick={copyBrief}
                disabled={!canExport}
                title="Copy the whole brief"
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[12px] font-medium transition-all",
                  canExport
                    ? "cursor-pointer border-line bg-raised text-ink-dim hover:border-[var(--brand-line)] hover:text-[var(--brand)]"
                    : "cursor-not-allowed border-line text-ink-faint opacity-50",
                )}
              >
                {status === "copied" ? <Check className="size-3.5" /> : <ClipboardCopy className="size-3.5" />}
                {status === "copied" ? "Copied" : "Copy"}
              </button>
            </div>

            {status === "attempted" && (
              <p className="text-[11px] leading-snug text-ink-dim">
                Text file sent to your browser. If nothing arrived, use the document button above —
                a new tab is not sandboxed and can always save.
              </p>
            )}
            {status === "copied" && <p className="text-[11px] text-good">The brief is on your clipboard.</p>}
            {error && <p className="text-[11px] leading-snug text-warn">{error}</p>}

            <span className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
              Confidence {doc.confidence}% · {report.sampleSize}-item sample
            </span>
          </div>
        </div>
      </Panel>

      {preview && (
        <Panel className="animate-rise overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <Eyebrow brand>The {target.name} brief</Eyebrow>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint">
              {(preview.length / 1024).toFixed(1)} KB · plain text · click to select all
            </span>
          </div>
          <textarea
            readOnly
            value={preview}
            rows={18}
            onFocus={(e) => e.currentTarget.select()}
            aria-label={`Exported brief for ${target.name}`}
            className="w-full resize-y bg-inset px-4 py-3.5 font-mono text-[11.5px] leading-relaxed text-ink-dim focus:outline-none"
          />
        </Panel>
      )}

      <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-faint">
        <HelpCircle className="mt-0.5 size-3 shrink-0" />
        <span>
          {KINGDOM.name} · record from {AGENCY.name}. Reading {theme.label} in {target.theName}. This
          brief reports measurements and open questions and issues no instruction to any mission,
          ministry or outlet. Track 06 — international media communication and translation, Newsthon.
        </span>
      </p>
    </div>
  );
}
