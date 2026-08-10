import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Minus, Plus, RotateCcw } from "lucide-react";
import { COUNTRIES, HOME } from "@/core/countries";
import { REGIONS } from "@/core/regions";
import { drawGlobe, visibility } from "@/components/ui/wireframe-dotted-globe";
import { cn } from "@/lib/cn";

/**
 * The globe.
 *
 * Adapted from moazamtrade's Wireframe Dotted Globe on 21st.dev — a d3-geo
 * orthographic projection drawn to canvas as halftone land dots over a
 * graticule. Three deliberate departures from the original:
 *
 *  1. **It does not spin.** The original auto-rotates and resumes spinning
 *     after you let go. A map that moves while you are reading it is a map you
 *     lose your place on, and this one is read, not watched. Rotation happens
 *     only when a hand is on it, or when a region is chosen and it turns to
 *     face you.
 *
 *  2. **The land data is compiled in.** The original fetches Natural Earth
 *     polygons from GitHub and runs point-in-polygon in the browser. The
 *     Artifact host blocks every outbound request, so the dots are computed
 *     offline by scripts/build-land-dots.mjs and shipped as a Float32Array.
 *
 *  3. **The sphere is never cut.** This is the whole reason for the rewrite.
 *     The previous globe drew at a radius that outgrew its own canvas as soon
 *     as you zoomed, so drilling into a region guillotined the sphere into a
 *     flat-sided rectangle. Here the radius is clamped to what the frame can
 *     hold, so the globe is always a complete circle floating in space with
 *     air around it. Zoom magnifies; it never crops.
 */


const ZOOM_MIN = 1;
const ZOOM_MAX = 1.8;

/** Marker colour by reading, matching toneFor() in the interface exactly. */
const RAMP = [
  { max: 25, hex: "#4ade80" },
  { max: 50, hex: "#facc15" },
  { max: 75, hex: "#f97316" },
  { max: 101, hex: "#ef4444" },
];
const rampFor = (index: number) => RAMP.find((r) => index < r.max) ?? RAMP[RAMP.length - 1];

/** Worse readings beat faster. Anything calm enough to ignore does not beat. */
const BEAT_THRESHOLD = 40;
const beatFor = (index: number) => `${Math.max(0.85, 2.6 - (index / 100) * 1.8).toFixed(2)}s`;

const SHORT: Record<string, string> = {
  "United States": "USA",
  "United Kingdom": "UK",
  "United Arab Emirates": "UAE",
  "South Africa": "S. Africa",
  "South Korea": "S. Korea",
};

interface Node {
  id: string;
  name: string;
  short: string;
  location: [number, number];
  kind: "region" | "country" | "home";
}

interface GlobeProps {
  regionId: string | null;
  onRegion: (id: string | null) => void;
  countryId: string | null;
  onCountry: (id: string) => void;
  /** Urgency by node id, 0–100. Drives marker colour and beat rate. */
  severity?: Record<string, number>;
}

/** Shortest signed angular difference, so a turn never goes the long way. */
const shortest = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

export function Globe({ regionId, onRegion, countryId, onCountry, severity = {} }: GlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [ready, setReady] = useState(false);

  const nodes: Node[] = useMemo(() => {
    if (!regionId) {
      return REGIONS.map((r) => ({
        id: r.id, name: r.name, short: r.short, location: r.location, kind: "region" as const,
      }));
    }
    return [
      { id: HOME.id, name: HOME.name, short: "Riyadh", location: HOME.location, kind: "home" as const },
      ...COUNTRIES.filter((c) => c.region === regionId).map((c) => ({
        id: c.id, name: c.name, short: SHORT[c.name] ?? c.name,
        location: c.location, kind: "country" as const,
      })),
    ];
  }, [regionId]);

  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  /* Rotation is stored as d3 expects it: [lambda, phi]. Centring [lon, lat]
     means rotating to [-lon, -lat], which is the only piece of globe maths
     anyone needs to remember here. */
  const rot = useRef<[number, number]>([-46, -18]);
  const target = useRef<[number, number] | null>(null);
  const zoom = useRef(ZOOM_MIN);
  const targetZoom = useRef(ZOOM_MIN);

  const dragging = useRef(false);
  const dragged = useRef(false);
  const start = useRef({ x: 0, y: 0, rot: [0, 0] as [number, number] });
  const suppressUntil = useRef(0);

  const drawRef = useRef<(() => void) | null>(null);
  const settleRef = useRef<(() => void) | null>(null);

  /* Turn to face whatever was selected. */
  useEffect(() => {
    const focus =
      (countryId && nodes.find((n) => n.id === countryId)) ||
      (regionId && REGIONS.find((r) => r.id === regionId)) ||
      null;

    if (focus) {
      target.current = [-focus.location[1], -focus.location[0]];
      targetZoom.current = countryId ? 1.65 : (REGIONS.find((r) => r.id === regionId)?.zoom ?? 1.3);
    } else {
      target.current = [-46, -18];
      targetZoom.current = ZOOM_MIN;
    }
    drawRef.current?.();

    /* If the frame loop never runs — a backgrounded tab, reduced motion, a
       host that is not compositing — snap rather than leave the globe aimed
       somewhere nobody asked for. */
    const t = setTimeout(() => settleRef.current?.(), 420);
    return () => clearTimeout(t);
  }, [nodes, regionId, countryId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.offsetWidth;
      h = wrap.offsetHeight;
      if (!w || !h) return false;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    /**
     * One frame: the sphere from the shared renderer, then this app's own
     * markers positioned against the very projection that was just painted.
     * Sharing the renderer is what keeps the dots and the markers from
     * disagreeing about where a country is.
     */
    /**
     * One frame: the sphere from the shared renderer, then this app's own
     * markers positioned against the very projection that was just painted.
     *
     * ── Label de-collision ──
     *
     * The region centroids are not evenly spread. MENA, South Asia and East
     * Asia sit within about seventy degrees of longitude and at similar
     * latitudes, so on the opening view their labels landed on top of each
     * other and became unreadable — three names in the same band of pixels.
     *
     * So labels are placed rather than positioned. Every visible one is
     * measured, sorted by how much it deserves the space, and offered vertical
     * slots until it finds one nothing else has taken. Anything that cannot be
     * placed loses its label and keeps its dot, which is the right sacrifice:
     * a marker with no name is still clickable and still carries its colour,
     * whereas two names overlapping destroys both.
     */
    const draw = () => {
      if (!w || !h) return;
      const { projection } = drawGlobe(ctx, {
        width: w,
        height: h,
        rotation: rot.current,
        zoom: zoom.current,
      });

      interface Placed {
        el: HTMLButtonElement;
        label: HTMLElement | null;
        x: number;
        y: number;
        fade: number;
        priority: number;
        width: number;
        height: number;
      }

      const shown: Placed[] = [];

      /* Pass 1 — project, and hide anything over the horizon. */
      for (const node of nodesRef.current) {
        const el = nodeRefs.current[node.id];
        if (!el) continue;
        const [lat, lon] = node.location;
        const { visible, fade } = visibility(lon, lat, rot.current);
        const p = projection([lon, lat]);

        if (!p || !visible) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          const l = el.querySelector<HTMLElement>("[data-label]");
          if (l) l.style.opacity = "0";
          continue;
        }

        el.style.transform = `translate3d(${p[0]}px, ${p[1]}px, 0) translate(-50%, -50%)`;
        el.style.opacity = String(fade);
        el.style.pointerEvents = fade > 0.6 ? "auto" : "none";
        el.style.zIndex = String(200 + Math.round(fade * 40) + (node.id === countryId ? 300 : 0));

        shown.push({
          el,
          label: el.querySelector<HTMLElement>("[data-label]"),
          x: p[0],
          y: p[1],
          fade,
          /* Who wins a contested slot: the selection first, then the home
             marker, then whatever is reading worst — the urgent ones are the
             names somebody is looking for. */
          priority:
            (node.id === countryId ? 1000 : 0) +
            (node.kind === "home" ? 500 : 0) +
            (severity[node.id] ?? 0),
          width: 0,
          height: 0,
        });
      }

      /* Pass 2 — measure every label in one batch, so the layout is flushed
         once rather than once per marker. */
      for (const s of shown) {
        s.width = s.label ? s.label.offsetWidth : 0;
        s.height = s.label ? s.label.offsetHeight : 0;
      }

      /* Pass 3 — greedy placement into the nearest free vertical slot. */
      const taken: { x: number; y: number; w: number; h: number }[] = [];
      /* Boxes are inflated by this much on every side before testing. Labels
         that merely touch still read as collided, and an earlier version used
         a hard-coded height smaller than the rendered one, which let two
         names clip by a couple of pixels and look broken. */
      const GAP = 5;
      const SLOTS = [0, -26, 26, -50, 50, -74, 74, -98, 98];
      /* The label is not positioned at the marker's centre. It hangs off a
         32px hit target with an 8px margin, so its true left edge is 24px
         clear of the projected point. Modelling it as 10px was close enough
         to pass at rest and wrong enough to collide once the globe turned —
         the collision test has to use the geometry the browser actually
         renders, not an approximation of it. */
      const OFFSET = 16 + 8;
      const hits = (a: (typeof taken)[number], b: (typeof taken)[number]) =>
        a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

      for (const s of [...shown].sort((a, b) => b.priority - a.priority)) {
        const label = s.label;
        if (!label) continue;
        if (s.fade <= 0.6) {
          label.style.opacity = "0";
          continue;
        }

        const flip = s.x > w * 0.62;
        const left = flip ? s.x - OFFSET - s.width : s.x + OFFSET;

        let placedAt: number | null = null;
        for (const dy of SLOTS) {
          const box = {
            x: left - GAP,
            y: s.y + dy - s.height / 2 - GAP,
            w: s.width + GAP * 2,
            h: s.height + GAP * 2,
          };
          if (!taken.some((r) => hits(r, box))) {
            taken.push(box);
            placedAt = dy;
            break;
          }
        }

        if (placedAt === null) {
          // No room. Drop the name, keep the dot.
          label.style.opacity = "0";
          continue;
        }

        label.style.opacity = "1";
        label.style.left = flip ? "auto" : "100%";
        label.style.right = flip ? "100%" : "auto";
        label.style.marginLeft = flip ? "0" : "8px";
        label.style.marginRight = flip ? "8px" : "0";
        label.style.transform = `translateY(calc(-50% + ${placedAt}px))`;
      }
    };

    drawRef.current = draw;

    settleRef.current = () => {
      const pending =
        target.current !== null || Math.abs(targetZoom.current - zoom.current) > 0.01;
      if (!pending) return;
      if (target.current) rot.current = [...target.current];
      target.current = null;
      zoom.current = targetZoom.current;
      draw();
    };

    const loop = () => {
      let moved = false;
      if (target.current) {
        const dl = shortest(target.current[0] - rot.current[0]);
        const dp = target.current[1] - rot.current[1];
        if (Math.abs(dl) < 0.25 && Math.abs(dp) < 0.25) {
          rot.current = [...target.current];
          target.current = null;
        } else {
          rot.current = [rot.current[0] + dl * 0.11, rot.current[1] + dp * 0.11];
        }
        moved = true;
      }
      if (Math.abs(targetZoom.current - zoom.current) > 0.002) {
        zoom.current += (targetZoom.current - zoom.current) * 0.12;
        moved = true;
      }
      if (moved || dragging.current) draw();
      raf = requestAnimationFrame(loop);
    };

    /* The element can measure zero on first commit while fonts settle, and a
       non-compositing host never delivers a ResizeObserver callback. A timer
       retry does not depend on rendering, so the globe still comes up. */
    let tries = 0;
    const boot = () => {
      if (!size()) {
        if (tries++ < 60) setTimeout(boot, 50);
        return;
      }
      draw();
      setReady(true);
      loop();
      setTimeout(() => settleRef.current?.(), 420);
    };

    const ro = new ResizeObserver(() => {
      if (size()) draw();
    });
    ro.observe(wrap);
    boot();

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      drawRef.current = null;
      settleRef.current = null;
    };
  }, [countryId]);

  /* ---------------------------------------------------------- interaction */

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    dragged.current = false;
    target.current = null;
    start.current = { x: e.clientX, y: e.clientY, rot: [...rot.current] as [number, number] };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }, []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragged.current = true;
      // Slower at higher zoom, so the same hand movement covers the same
      // ground on the sphere rather than flinging it.
      const k = 0.32 / zoom.current;
      rot.current = [
        start.current.rot[0] + dx * k,
        Math.max(-80, Math.min(80, start.current.rot[1] - dy * k)),
      ];
      drawRef.current?.();
    };
    const up = () => {
      if (!dragging.current) return;
      dragging.current = false;
      if (dragged.current) suppressUntil.current = Date.now() + 250;
      dragged.current = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", up, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const setZoom = useCallback((next: number) => {
    targetZoom.current = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, next));
  }, []);

  const activeRegion = regionId ? REGIONS.find((r) => r.id === regionId) : null;

  return (
    <div className="relative">
      {/* Atmosphere, behind and wider than the sphere. */}
      <div
        aria-hidden
        className="animate-scan pointer-events-none absolute inset-0 blur-[90px]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(69,224,189,0.13), rgba(69,224,189,0.03) 44%, transparent 68%)",
        }}
      />

      <div
        ref={wrapRef}
        className="relative mx-auto aspect-[4/3] w-full select-none sm:aspect-[16/10]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={onPointerDown}
          aria-label="Globe. Drag to rotate. Choose a region, then a country."
          className={cn(
            "absolute inset-0 h-full w-full transition-opacity duration-700",
            ready ? "opacity-100" : "opacity-0",
          )}
          style={{ cursor: dragging.current ? "grabbing" : "grab", touchAction: "none" }}
        />

        {nodes.map((node) => {
          const isHome = node.kind === "home";
          const isSelected = countryId === node.id;
          const sev = severity[node.id];
          const ramp = sev !== undefined ? rampFor(sev) : null;
          const beats = sev !== undefined && sev >= BEAT_THRESHOLD;

          return (
            <button
              key={node.id}
              ref={(el) => { nodeRefs.current[node.id] = el; }}
              type="button"
              disabled={isHome}
              onClick={() => {
                if (isHome) return;
                if (Date.now() < suppressUntil.current) return;
                if (node.kind === "region") onRegion(node.id);
                else onCountry(node.id);
              }}
              title={node.name}
              className="group absolute left-0 top-0 grid size-8 cursor-pointer place-items-center opacity-0 transition-opacity duration-200 disabled:cursor-default"
            >
              <span className="relative block" style={{ color: ramp?.hex }}>
                {beats && <span className="beacon-ring" style={{ ["--beat" as string]: beatFor(sev!) }} />}
                <span
                  className={cn(
                    "relative block rounded-full ring-2 ring-void/70 transition-all duration-200",
                    isHome
                      ? "size-[10px] animate-beacon bg-[#f2ead6]"
                      : isSelected
                        ? "size-[12px]"
                        : ramp
                          ? "size-[9px] group-hover:scale-125"
                          : "size-[6px] bg-[#5b6880] group-hover:bg-brand",
                  )}
                  style={{
                    background: isHome ? undefined : ramp ? ramp.hex : undefined,
                    boxShadow: isHome
                      ? "0 0 14px 3px rgba(242,234,214,0.45)"
                      : ramp
                        ? `0 0 14px 3px ${ramp.hex}66`
                        : "0 0 6px 1px rgba(91,104,128,0.3)",
                    outline: isSelected ? "2px solid var(--brand)" : undefined,
                    outlineOffset: isSelected ? "3px" : undefined,
                  }}
                />
              </span>

              <span
                data-label
                className={cn(
                  "absolute top-1/2 flex -translate-y-1/2 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-[4px] font-mono text-[10px] font-medium tracking-[0.04em] transition-opacity duration-200",
                  isSelected
                    ? "border-brand/60 bg-brand/15 text-brand"
                    : isHome
                      ? "border-ink-faint/40 bg-void/85 text-ink"
                      : "border-line bg-void/88 text-ink group-hover:border-brand/50",
                )}
                style={{
                  backdropFilter: "blur(6px)",
                  opacity: 0,
                  left: "100%",
                  borderColor: ramp && !isSelected ? `${ramp.hex}55` : undefined,
                }}
              >
                {node.short}
                {sev !== undefined ? (
                  <>
                    <span className="h-2.5 w-px" style={{ background: `${ramp!.hex}55` }} />
                    <span className="tnum font-semibold" style={{ color: ramp!.hex }}>{sev}</span>
                  </>
                ) : !isHome ? (
                  <>
                    <span className="h-2.5 w-px bg-ink-faint/40" />
                    <span className="text-[9px] uppercase tracking-[0.1em] text-ink-faint">silent</span>
                  </>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {/* Where you are, and the way back. */}
      <div className="absolute left-1 top-1 flex items-center gap-1.5 sm:left-2 sm:top-2">
        {activeRegion ? (
          <>
            <button
              onClick={() => onRegion(null)}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-panel/85 px-2 py-1 text-[11px] text-ink-dim backdrop-blur transition-colors hover:border-brand/40 hover:text-brand"
            >
              <ChevronLeft className="size-3" /> All regions
            </button>
            <span className="rounded-md border border-brand/30 bg-brand/10 px-2 py-1 text-[11px] font-medium text-brand">
              {activeRegion.name}
            </span>
          </>
        ) : (
          <span className="rounded-md border border-line-soft bg-panel/70 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-faint backdrop-blur">
            Drag to turn · click a region
          </span>
        )}
      </div>

      <div className="absolute bottom-1 right-1 flex items-center gap-1 sm:bottom-2 sm:right-2">
        <button
          type="button"
          onClick={() => { rot.current = [-46, -18]; target.current = null; setZoom(ZOOM_MIN); drawRef.current?.(); }}
          title="Back to Riyadh"
          className="grid size-7 cursor-pointer place-items-center rounded border border-line bg-panel/85 text-ink-dim backdrop-blur transition-colors hover:border-brand/40 hover:text-brand"
        >
          <RotateCcw className="size-3" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(targetZoom.current - 0.2)}
          title="Zoom out"
          className="grid size-7 cursor-pointer place-items-center rounded border border-line bg-panel/85 text-ink-dim backdrop-blur transition-colors hover:border-brand/40 hover:text-brand"
        >
          <Minus className="size-3" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(targetZoom.current + 0.2)}
          title="Zoom in"
          className="grid size-7 cursor-pointer place-items-center rounded border border-line bg-panel/85 text-ink-dim backdrop-blur transition-colors hover:border-brand/40 hover:text-brand"
        >
          <Plus className="size-3" />
        </button>
      </div>
    </div>
  );
}
