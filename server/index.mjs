/**
 * Production server. Serves the built client and mounts the same API
 * middleware the dev server uses. No framework, no dependencies — the whole
 * thing is meant to drop into an institution's own environment.
 *
 *   npm run build && npm start
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { apiMiddleware } from "./api.mjs";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..", "dist");
const PORT = Number(process.env.PORT ?? 5180);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

async function serveStatic(req, res) {
  const url = new URL(req.url ?? "/", "http://localhost");
  // normalize() collapses "..", so a request can't escape dist/.
  const rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
  let file = join(ROOT, rel);

  if (!file.startsWith(ROOT)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const info = await stat(file);
    if (info.isDirectory()) file = join(file, "index.html");
  } catch {
    // Fall back to the app shell only for navigations. A missing .js or .css
    // must 404 — answering with HTML turns a stale asset reference into an
    // unreadable MIME error in the console.
    if (extname(rel)) {
      res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
      return;
    }
    file = join(ROOT, "index.html");
  }

  try {
    const body = await readFile(file);
    const ext = extname(file);
    res.writeHead(200, {
      "Content-Type": MIME[ext] ?? "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
  }
}

createServer((req, res) => {
  apiMiddleware(req, res, () => serveStatic(req, res)).catch((err) => {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, reason: "internal error" }));
  });
}).listen(PORT, () => {
  console.log(`Athar running on http://localhost:${PORT}`);
});
