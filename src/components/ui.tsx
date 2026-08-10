import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { KINGDOM } from "@/core/kingdom";
import type { Band } from "@/core/types";

export function Panel({
  children,
  className,
  tone = "base",
  ...rest
}: {
  children: ReactNode;
  className?: string;
  /** `key` marks the primary object of a screen. Use it once per screen. */
  tone?: "base" | "key" | "inset";
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative",
        tone === "key" ? "panel-key" : tone === "inset" ? "panel-inset" : "panel",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Eyebrow({
  children,
  className,
  brand = false,
}: {
  children: ReactNode;
  className?: string;
  brand?: boolean;
}) {
  return <div className={cn(brand ? "eyebrow-brand" : "eyebrow", className)}>{children}</div>;
}

/**
 * A section head. One per major block, so a screen can be scanned by its
 * headings alone — which is the actual test of whether it is navigable.
 */
export function SectionHead({
  label,
  title,
  aside,
  className,
}: {
  label: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <Eyebrow brand className="mb-1.5">
          {label}
        </Eyebrow>
        <h2 className="step-title text-[19px] sm:text-[21px]">{title}</h2>
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}

const BAND_TONE: Record<Band, string> = {
  aligned: "text-good border-good/35 bg-good/10",
  watch: "text-mid border-mid/35 bg-mid/10",
  diverging: "text-warn border-warn/40 bg-warn/10",
  contested: "text-alert border-alert/40 bg-alert/10",
};

export function BandChip({ band, label }: { band: Band; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]",
        BAND_TONE[band],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

/**
 * Score colour follows the measurement, never the layout.
 *
 * A plain green-to-red ramp, because the number means "how far this has moved
 * from what the Kingdom said" and nobody should have to consult a key. Kept
 * off all three stage accents so a low score never reads as just another
 * control.
 */
export function toneFor(score: number) {
  if (score < 25) return { text: "text-good", bg: "bg-good", hex: "#4ade80", label: "Aligned" };
  if (score < 50) return { text: "text-mid", bg: "bg-mid", hex: "#facc15", label: "Watch" };
  if (score < 75) return { text: "text-warn", bg: "bg-warn", hex: "#f97316", label: "Diverging" };
  return { text: "text-alert", bg: "bg-alert", hex: "#ef4444", label: "Contested" };
}

/** The red recording light. Newsrooms use one; so does this. */
export function LiveDot({ className }: { className?: string }) {
  return (
    <span className={cn("relative flex size-2", className)}>
      <span
        className="absolute inline-flex size-full animate-ping rounded-full opacity-70"
        style={{ background: "var(--color-live)" }}
      />
      <span
        className="relative inline-flex size-2 rounded-full"
        style={{ background: "var(--color-live)", boxShadow: "0 0 8px 2px rgba(255,59,48,0.55)" }}
      />
    </span>
  );
}

/**
 * The Kingdom's clock.
 *
 * Riyadh, not UTC. This is a Saudi instrument used by Saudi desks, and the
 * time that matters is the time on the wall where the decision gets made.
 * Asia/Riyadh is a fixed +03 with no daylight saving, so the offset never
 * shifts underneath anyone.
 */
export function RiyadhClock({ className }: { className?: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: KINGDOM.zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);

  return (
    <span className={cn("tnum font-mono text-[10px] text-ink-dim", className)}>
      {time} <span className="text-ink-faint">Riyadh</span>
    </span>
  );
}

/** The same clock, for any market, so a deadline never needs converting. */
export function LocalClock({ zone, className }: { zone: string; className?: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  let time = "—";
  try {
    time = new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);
  } catch {
    /* An unknown zone shows a dash rather than throwing the screen away. */
  }

  return <span className={cn("tnum font-mono", className)}>{time}</span>;
}

export function Meter({
  value,
  className,
  height = 3,
}: {
  value: number;
  className?: string;
  height?: number;
}) {
  const tone = toneFor(value);
  return (
    <div
      className={cn("w-full overflow-hidden rounded-full bg-line", className)}
      style={{ height }}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-700 ease-out", tone.bg)}
        style={{ width: `${Math.max(2, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...rest
}: {
  children: ReactNode;
  variant?: "primary" | "ghost" | "quiet";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-40",
        variant === "primary" &&
          "text-void hover:brightness-110 active:brightness-95 brand-bg shadow-[0_8px_24px_-10px_var(--brand)]",
        variant === "ghost" &&
          "border border-line bg-raised text-ink hover:border-[var(--brand-line)] hover:text-[var(--brand)]",
        variant === "quiet" && "text-ink-dim hover:text-ink",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/** A quiet indeterminate bar for the one place we actually wait on a network. */
export function Sweep({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-px w-full overflow-hidden bg-line", className)}>
      <div
        className="absolute inset-y-0 w-1/4"
        style={{
          background: "linear-gradient(to right, transparent, var(--brand), transparent)",
          animation: "athar-sweep 1.3s ease-in-out infinite",
        }}
      />
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-[160px] items-center justify-center px-6 text-center text-[13px] text-ink-faint">
      {children}
    </div>
  );
}

/**
 * Where a reading came from, stated on every screen that uses one.
 *
 * Never hidden and never softened. `Live` means a request went out and came
 * back; anything else names the capture date, because the honest answer to
 * "is this live?" on a page with no network is "no, and here is when it was
 * taken".
 */
export function Provenance({
  live,
  capturedOn,
  reason,
  className,
}: {
  live: boolean;
  capturedOn?: string;
  reason?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em]",
        live ? "border-live/40 text-live" : "border-line text-ink-faint",
        className,
      )}
      style={live ? { background: "rgba(255,59,48,0.07)" } : undefined}
    >
      {live ? (
        <>
          <LiveDot className="size-1.5" /> Live
        </>
      ) : (
        <>Captured {capturedOn}</>
      )}
      {reason && <span className="normal-case tracking-normal opacity-70">· {reason}</span>}
    </span>
  );
}
