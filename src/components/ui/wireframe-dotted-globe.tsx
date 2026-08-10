"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { LAND_DOTS } from "@/core/landDots";
import { LAND_OUTLINES } from "@/core/landOutlines";

/**
 * Wireframe Dotted Globe
 * ──────────────────────
 * Adapted from moazamtrade's component on 21st.dev. A d3-geo orthographic
 * projection drawn to canvas: a sphere, a graticule, simplified coastlines and
 * halftone land dots.
 *
 * Four departures from the published original, each forced by this project:
 *
 *  1. **The land data is compiled in, not fetched.** The original pulls
 *     Natural Earth GeoJSON from GitHub on mount and runs point-in-polygon in
 *     the browser. This app ships as a single file to a host that blocks every
 *     outbound request, and doing tens of thousands of ray casts on the main
 *     thread while somebody drags the globe drops frames regardless. Both are
 *     precomputed by `scripts/build-land-dots.mjs`.
 *
 *  2. **It does not spin.** The original auto-rotates and resumes spinning
 *     after you let go. This globe is read, not watched — a map that moves
 *     while you study it is a map you lose your place on. Rotation happens
 *     only under the hand, or when the app turns it to face a selection.
 *
 *  3. **The sphere can never be cropped.** The original scales the projection
 *     freely on wheel, so zooming past the canvas guillotines the sphere into
 *     a flat-sided rectangle. Here the radius is clamped to what the frame can
 *     hold, so it stays a complete circle at any zoom.
 *
 *  4. **Rotation and zoom are controlled by the caller.** The original owns
 *     them internally, which makes it impossible to fly the globe to a
 *     selection from outside. `drawGlobe` is exported as a pure renderer so
 *     the host can own the animation and overlay its own markers on the same
 *     projection.
 *
 * The default export is the standalone, drop-in version with drag-to-rotate.
 */

export interface DrawGlobeOptions {
  /** Canvas CSS pixel size. Assumed square-ish; the sphere fits the shorter side. */
  width: number;
  height: number;
  /** d3 rotation as [lambda, phi]. Centring [lon, lat] means [-lon, -lat]. */
  rotation: [number, number];
  /** 1 is at rest. Clamped so the sphere always fits. */
  zoom?: number;
  /** Fraction of the frame's short side the sphere fills at zoom 1. */
  fillAtRest?: number;
  /** Hard ceiling, so the sphere is never wider than the frame. */
  fillMax?: number;
  palette?: Partial<typeof DEFAULT_PALETTE>;
}

const DEFAULT_PALETTE = {
  /** The sphere's own body. */
  ocean: "#0a0e16",
  /** The limb. */
  rim: "rgba(69,224,189,0.22)",
  graticule: "rgba(140,160,190,0.10)",
  coast: "rgba(190,205,228,0.34)",
  dot: "#8fa3c2",
};

/**
 * Draws one frame and returns the projection, so the caller can place its own
 * overlays against exactly the geometry that was painted.
 */
export function drawGlobe(ctx: CanvasRenderingContext2D, opts: DrawGlobeOptions) {
  const {
    width: w,
    height: h,
    rotation,
    zoom = 1,
    fillAtRest = 0.52,
    fillMax = 0.94,
  } = opts;
  const palette = { ...DEFAULT_PALETTE, ...opts.palette };

  const half = Math.min(w, h) / 2;
  const r = Math.min(half * fillMax, half * fillAtRest * zoom);

  const projection = geoOrthographic()
    .clipAngle(90)
    .scale(r)
    .translate([w / 2, h / 2])
    .rotate([rotation[0], rotation[1], 0]);
  const path = geoPath(projection, ctx);

  ctx.clearRect(0, 0, w, h);

  // The sphere. Drawn as a circle, which is why it cannot acquire a square edge.
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2);
  ctx.fillStyle = palette.ocean;
  ctx.fill();
  ctx.strokeStyle = palette.rim;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Graticule. Very faint — it is what gives the sphere its curvature.
  ctx.beginPath();
  path(geoGraticule10());
  ctx.strokeStyle = palette.graticule;
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // Coastlines. The stroke is what makes this read as a wireframe rather than
  // as a scatter of confetti; d3 handles the sphere clipping.
  ctx.beginPath();
  path(LAND_OUTLINES);
  ctx.strokeStyle = palette.coast;
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Halftone land dots, faded toward the limb so the curve reads.
  const centre: [number, number] = [-rotation[0], -rotation[1]];
  const dotR = Math.max(0.55, r * 0.0040);
  ctx.fillStyle = palette.dot;
  for (let i = 0; i < LAND_DOTS.length; i += 2) {
    const lon = LAND_DOTS[i];
    const lat = LAND_DOTS[i + 1];
    const d = geoDistance([lon, lat], centre);
    if (d > Math.PI / 2 - 0.02) continue;
    const p = projection([lon, lat]);
    if (!p) continue;
    ctx.globalAlpha = 0.22 + (1 - d / (Math.PI / 2)) * 0.6;
    ctx.beginPath();
    ctx.arc(p[0], p[1], dotR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  return { projection, radius: r, centre };
}

/** Is this point on the visible hemisphere, and how close to the limb? */
export function visibility(lon: number, lat: number, rotation: [number, number]) {
  const d = geoDistance([lon, lat], [-rotation[0], -rotation[1]]);
  return { distance: d, visible: d < Math.PI / 2 - 0.06, fade: Math.min(1, (Math.PI / 2 - d) * 6) };
}

/* ------------------------------------------------------------------------ */
/*  Standalone drop-in                                                       */
/* ------------------------------------------------------------------------ */

interface WireframeDottedGlobeProps {
  width?: number;
  height?: number;
  className?: string;
  /** Opening rotation. Defaults to a view centred on the Arabian peninsula. */
  initialRotation?: [number, number];
  zoom?: number;
  palette?: Partial<typeof DEFAULT_PALETTE>;
  /** Shown bottom-left. Pass null to hide. */
  hint?: string | null;
}

export default function WireframeDottedGlobe({
  width = 800,
  height = 600,
  className = "",
  initialRotation = [-46, -18],
  zoom = 1,
  palette,
  hint = "Drag to rotate",
}: WireframeDottedGlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rot = useRef<[number, number]>(initialRotation);
  const dragging = useRef(false);
  const start = useRef({ x: 0, y: 0, rot: initialRotation });
  const [ready, setReady] = useState(false);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = wrap.offsetWidth || width;
    const h = wrap.offsetHeight || height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGlobe(ctx, { width: w, height: h, rotation: rot.current, zoom, palette });
  }, [width, height, zoom, palette]);

  useEffect(() => {
    render();
    setReady(true);
    const ro = new ResizeObserver(render);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [render]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      rot.current = [
        start.current.rot[0] + (e.clientX - start.current.x) * 0.32,
        Math.max(-80, Math.min(80, start.current.rot[1] - (e.clientY - start.current.y) * 0.32)),
      ];
      render();
    };
    const up = () => { dragging.current = false; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [render]);

  return (
    <div ref={wrapRef} className={`relative ${className}`} style={{ width, height, maxWidth: "100%" }}>
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          dragging.current = true;
          start.current = { x: e.clientX, y: e.clientY, rot: [...rot.current] as [number, number] };
        }}
        className="h-full w-full transition-opacity duration-500"
        style={{ opacity: ready ? 1 : 0, cursor: "grab", touchAction: "none" }}
        aria-label="Interactive globe. Drag to rotate."
      />
      {hint && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-white/10 bg-black/40 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white/50 backdrop-blur">
          {hint}
        </div>
      )}
    </div>
  );
}
