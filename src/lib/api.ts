import { CAPTURED_ON, coverageForCountry } from "@/core/record";
import type { CoverageItem, Target, Theme } from "@/core/types";

export type Provenance = "live" | "captured";

export interface CoverageResult {
  items: CoverageItem[];
  provenance: Provenance;
  /** Why we fell back, when we did. Surfaced in the interface, not swallowed. */
  reason?: string;
  /** Date the corpus was captured. Shown wherever it is used. */
  capturedOn?: string;
  fetchedAt: string;
}

/**
 * How long the interface waits on live monitoring before showing something.
 * The server keeps fetching past this point and caches the result, so a second
 * run on the same country usually comes back live and instant.
 */
const CLIENT_DEADLINE_MS = 6000;

declare const __ARTIFACT__: boolean;

/**
 * Coverage published in one country, on one theme.
 *
 * ── There is no widening. ──
 *
 * If this country published nothing, the result is empty and the interface
 * says so in that country's name. It does not reach for a neighbour's
 * coverage, a regional pool, or the corpus at large. A reading assembled from
 * markets you did not ask about is not a thin answer, it is a wrong one — and
 * it is wrong in the most expensive way, because it looks complete.
 *
 * ── Why the published page is never live ──
 *
 * The Artifact host applies a strict CSP with no outbound network, so the live
 * path is compiled out of that build entirely rather than left to fail. A fake
 * "live" badge over static data would be the exact offence this product
 * exists to argue against.
 */
export async function loadCoverage(target: Target, theme: Theme): Promise<CoverageResult> {
  const captured = (reason: string): CoverageResult => ({
    items: coverageForCountry(theme.id, target.gdelt),
    provenance: "captured",
    reason,
    capturedOn: CAPTURED_ON,
    fetchedAt: new Date().toISOString(),
  });

  if (typeof __ARTIFACT__ !== "undefined" && __ARTIFACT__) {
    return captured("single-file build — reads the dated capture");
  }

  try {
    const params = new URLSearchParams({
      q: theme.query,
      countries: target.gdelt,
      lang: target.langCode,
      timespan: "3d",
    });

    const res = await fetch(`/api/coverage?${params}`, {
      signal: AbortSignal.timeout(CLIENT_DEADLINE_MS),
    });
    if (!res.ok) return captured("no monitoring backend on this host");

    // A static host answers every path with the app shell, so a 200 is not
    // proof there is an API behind it.
    let data;
    try {
      data = await res.json();
    } catch {
      return captured("no monitoring backend on this host");
    }
    if (!data.ok) return captured(data.reason ?? "monitoring source unavailable");
    if (!data.items?.length) return captured(`no live coverage from ${target.name} in the last 72 hours`);

    return {
      items: (data.items as CoverageItem[])
        // Belt and braces: the proxy is asked for one country, and anything
        // that comes back from another one is dropped rather than shown.
        .filter((i) => i.country === target.gdelt)
        .map((i) => ({ ...i, themeId: theme.id })),
      provenance: "live",
      reason: data.stale ? `cached ${data.ageMinutes}m ago · upstream ${data.reason}` : undefined,
      fetchedAt: data.fetchedAt ?? new Date().toISOString(),
    };
  } catch (err) {
    return captured(
      (err as Error)?.name === "TimeoutError"
        ? "live source slow — run again to pick up the cached fetch"
        : "no monitoring backend on this host",
    );
  }
}
