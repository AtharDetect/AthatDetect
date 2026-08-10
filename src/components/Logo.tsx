import { cn } from "@/lib/cn";

/**
 * A wordmark, not a symbol.
 *
 * Three abstract marks were tried and none of them earned their place — an
 * icon that needs a caption is worse than no icon. The name does the work
 * instead, set in Newsreader, a face drawn for news typography: enough
 * contrast to look editorial rather than like another product logo, and it
 * sits beside the Arabic without either looking bolted on.
 *
 * The Arabic is not decoration. The output is bilingual by definition, and the
 * lockup says so before the interface does.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-baseline gap-2", className)}>
      <span
        className="text-[21px] font-medium uppercase leading-none tracking-[0.14em] text-ink"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Athar
      </span>
      <span aria-hidden className="h-[13px] w-px translate-y-[1px] bg-line" />
      {/* Tracks the active stage, so the mark belongs to whichever screen you
          are on rather than sitting outside the system. */}
      <span
        className="ar text-[14px] leading-none transition-colors duration-500"
        style={{ color: "color-mix(in oklab, var(--brand) 85%, transparent)" }}
      >
        أثر
      </span>
    </span>
  );
}
