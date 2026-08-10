/**
 * Pre-computes the globe's land dots and writes them as a source file.
 *
 * The 21st.dev component this is adapted from fetches Natural Earth land
 * polygons from GitHub at runtime and then runs point-in-polygon over them in
 * the browser. Neither half of that survives here: the Artifact host blocks
 * every outbound request, and doing tens of thousands of ray casts on the main
 * thread while someone is dragging the globe is a dropped-frame machine.
 *
 * So both happen once, here, and the browser receives a flat list of
 * coordinates it only has to project. Run with:
 *
 *   node scripts/build-land-dots.mjs
 *
 * Re-run only if the dot density changes; the output is committed.
 */
import { writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { geoContains } from "d3-geo";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const SOURCE =
  "https://raw.githubusercontent.com/martynafford/natural-earth-geojson/master/110m/physical/ne_110m_land.json";

/** Degrees between candidate dots. Lower is denser and heavier. */
const STEP = 1.6;
/**
 * Antarctica is dropped. It occupies a quarter of the dots at this density,
 * carries no press, and at the tilts this globe uses it is mostly a white
 * smear along the bottom edge that makes the sphere look bottom-heavy.
 */
const MIN_LAT = -60;
const MAX_LAT = 84;

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`land data: ${res.status}`);
const land = await res.json();

const dots = [];
for (let lat = MIN_LAT; lat <= MAX_LAT; lat += STEP) {
  /**
   * Longitude spacing widens as latitude rises, so dots stay roughly evenly
   * spaced on the sphere's surface instead of bunching into a dense cap at
   * the poles. Without this correction Scandinavia and Canada look like solid
   * blocks while the equator looks sparse.
   */
  const lonStep = STEP / Math.max(0.28, Math.cos((lat * Math.PI) / 180));
  for (let lon = -180; lon <= 180; lon += lonStep) {
    const point = [lon, lat];
    if (land.features.some((f) => geoContains(f, point))) {
      dots.push([Math.round(lon * 10) / 10, Math.round(lat * 10) / 10]);
    }
  }
}

const flat = dots.flat();
const out = `/**
 * Land dots for the globe — ${dots.length} points, generated offline.
 *
 * Written by scripts/build-land-dots.mjs from Natural Earth 110m land
 * polygons. Stored as one flat array of lon,lat pairs rather than an array of
 * tuples: it is a third of the bytes and the render loop reads it by index
 * anyway. Antarctica and the high Arctic are excluded on purpose.
 *
 * Do not hand-edit. Re-run the script.
 */
export const LAND_DOTS = new Float32Array([${flat.join(",")}]);

/** Number of [lon, lat] pairs in LAND_DOTS. */
export const LAND_DOT_COUNT = ${dots.length};
`;

await writeFile(join(ROOT, "src", "core", "landDots.ts"), out, "utf8");
console.log(`${dots.length} dots · ${(out.length / 1024).toFixed(0)} kb -> src/core/landDots.ts`);

/* ---------------------------------------------------------------------- */
/*  Land outlines                                                          */
/* ---------------------------------------------------------------------- */

/**
 * The dots alone read as a halftone blob. What makes the reference component
 * look like a wireframe is a thin stroke around every landmass, so the
 * coastlines are also emitted — simplified hard, because the full 110m
 * geometry is far more precision than a 700-pixel sphere can show.
 *
 * Three reductions, in order: drop rings with too few points to be visible,
 * keep every Nth vertex, and round what survives to one decimal place
 * (about 11 km at the equator, comfortably under one pixel here).
 */
const KEEP_EVERY = 2;
const MIN_RING_POINTS = 8;

const rings = [];
for (const f of land.features) {
  const polys =
    f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    // Outer ring only. Holes are invisible at this scale and double the data.
    const ring = poly[0];
    if (!ring || ring.length < MIN_RING_POINTS) continue;
    const thinned = ring.filter((_, i) => i % KEEP_EVERY === 0 || i === ring.length - 1);
    if (thinned.length < MIN_RING_POINTS) continue;
    const bounds = thinned.reduce(
      (acc, [lon, lat]) => [
        Math.min(acc[0], lat), Math.max(acc[1], lat),
      ],
      [90, -90],
    );
    // Antarctica again, and the high Arctic: excluded to match the dots.
    if (bounds[1] < MIN_LAT || bounds[0] > MAX_LAT) continue;
    rings.push(thinned.map(([lon, lat]) => [Math.round(lon * 10) / 10, Math.round(lat * 10) / 10]));
  }
}

const outlineOut = `/**
 * Land outlines for the globe — ${rings.length} coastline rings, generated offline.
 *
 * Written by scripts/build-land-dots.mjs from the same Natural Earth 110m
 * source as the dots, then simplified: outer rings only, every ${KEEP_EVERY}nd vertex,
 * one decimal place. That is roughly 11 km of precision, which is under a
 * pixel at the sizes this globe draws.
 *
 * Shipped as GeoJSON so d3-geo's path generator can consume it directly and
 * handle the sphere clipping for us.
 *
 * Do not hand-edit. Re-run the script.
 */
import type { FeatureCollection, MultiLineString } from "geojson";

export const LAND_OUTLINES: FeatureCollection<MultiLineString> = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {},
      geometry: {
        type: "MultiLineString",
        coordinates: ${JSON.stringify(rings)},
      },
    },
  ],
};
`;

await writeFile(join(ROOT, "src", "core", "landOutlines.ts"), outlineOut, "utf8");
console.log(`${rings.length} rings · ${(outlineOut.length / 1024).toFixed(0)} kb -> src/core/landOutlines.ts`);
