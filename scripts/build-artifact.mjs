/**
 * Folds the built app into one self-contained page.
 *
 * The Artifact host applies a strict CSP — no external scripts, styles, fonts
 * or network calls — and wraps the file in its own document shell. So this
 * emits body-level content only: styles, the mount point, and the bundle
 * inlined as a module.
 */
import { readFile, writeFile, readdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");

const assets = await readdir(join(DIST, "assets"));
const cssName = assets.find((f) => f.endsWith(".css"));
const jsName = assets.find((f) => f.endsWith(".js"));
if (!cssName || !jsName) throw new Error("run `npm run build` first");

const [fonts, css, js] = await Promise.all([
  readFile(join(ROOT, "build", "fonts.css"), "utf8"),
  readFile(join(DIST, "assets", cssName), "utf8"),
  readFile(join(DIST, "assets", jsName), "utf8"),
]);

// Any absolute URL left in the bundle would be blocked at runtime, so surface
// it now rather than discovering it as a blank panel on the hosted page.
const external = [...js.matchAll(/https?:\/\/[a-z0-9.-]+/gi)]
  .map((m) => m[0])
  .filter((u) => !/w3\.org|schema\.org|localhost|gdeltproject/.test(u));
if (external.length) console.warn("external refs found:", [...new Set(external)].slice(0, 8));

/**
 * Athar commits to a single dark world on purpose — it is an instrument
 * console, and a light variant would misrepresent what it is. Pin the ground
 * so the host's light theme cannot bleed through around it.
 */
const commitDark = `
:root { color-scheme: dark; }
html, body { background: #080a0f !important; }
`;

const page = `<title>Athar — Detect · Analyse · Communicate</title>
<style>
${fonts}
${css}
${commitDark}
</style>
<div id="root"></div>
<script type="module">
${js.replace(/<\/script/gi, "<\\/script")}
</script>
`;

const out = join(ROOT, "build", "athar.html");
await writeFile(out, page, "utf8");
console.log(`fonts ${(fonts.length / 1024).toFixed(0)}kb · css ${(css.length / 1024).toFixed(0)}kb · js ${(js.length / 1024).toFixed(0)}kb`);
console.log(`-> ${out}  (${(page.length / 1024).toFixed(0)} kb)`);
