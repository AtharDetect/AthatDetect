/**
 * Fetches the variable webfonts and rewrites them as data URIs.
 *
 * The Artifact host blocks external requests, so a <link> to Google Fonts
 * fails silently and the page falls back to system faces — which would quietly
 * undo the typography. Variable fonts keep this to two files for seven weights.
 */
import https from "node:https";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const get = (url, binary = false) =>
  new Promise((resolve, reject) => {
    https
      .get(url, { headers: { "User-Agent": UA }, timeout: 30000 }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return get(res.headers.location, binary).then(resolve, reject);
        }
        if (res.statusCode !== 200) return reject(new Error(`${res.statusCode} for ${url}`));
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => resolve(binary ? Buffer.concat(chunks) : Buffer.concat(chunks).toString()));
      })
      .on("error", reject)
      .on("timeout", function () { this.destroy(new Error("timeout")); });
  });

const CSS_URL =
  "https://fonts.googleapis.com/css2" +
  "?family=Inter:wght@400..700" +
  "&family=JetBrains+Mono:wght@400..600" +
  // Three weights now. Newsreader carries the wordmark, every stage title and
  // the body of the record itself, so one weight is no longer enough.
  "&family=Newsreader:wght@400..600" +
  // Two weights, and only the Arabic cut — Latin is already covered by Inter.
  "&family=IBM+Plex+Sans+Arabic:wght@400;600" +
  "&display=swap";

const css = await get(CSS_URL);

const blocks = css.split("@font-face").slice(1).map((b) => "@font-face" + b.split("}")[0] + "}");

/**
 * Keep the Latin cuts for the interface faces and the Arabic cut for the
 * Arabic face — nothing else. Asking Google for a family returns every subset
 * it has, and shipping the Cyrillic and Vietnamese cuts of a face used for one
 * word triples the payload for no one's benefit.
 */
const isArabicFamily = (b) => /IBM Plex Sans Arabic/.test(b);
const latin = blocks.filter((b) =>
  isArabicFamily(b) ? /U\+06[0-9A-F]{2}/i.test(b) : /U\+0000-00FF/.test(b),
);

let out = "";
let total = 0;

for (const block of latin) {
  const url = block.match(/url\((https:\/\/[^)]+\.woff2)\)/)?.[1];
  if (!url) continue;
  const family = block.match(/font-family:\s*'([^']+)'/)?.[1] ?? "?";
  const buf = await get(url, true);
  total += buf.length;
  const dataUri = `url(data:font/woff2;base64,${buf.toString("base64")}) format('woff2')`;
  out += block.replace(/src:\s*url\([^)]+\)\s*format\([^)]+\)/, `src: ${dataUri}`) + "\n";
  console.log(`  ${family.padEnd(16)} ${(buf.length / 1024).toFixed(1)} KB`);
}

await mkdir(join(ROOT, "build"), { recursive: true });
await writeFile(join(ROOT, "build", "fonts.css"), out, "utf8");
console.log(`\n${latin.length} faces · ${(total / 1024).toFixed(1)} KB raw -> build/fonts.css`);
