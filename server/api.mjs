/**
 * Athar API layer.
 *
 * Deliberately thin: it fetches and normalises coverage, and nothing else. All
 * analysis lives in src/core as portable TypeScript, so an institution running
 * Athar on its own infrastructure can point this file at an internal archive
 * instead of GDELT without touching the engine.
 *
 * GDELT's DOC 2.0 API is public and needs no key, but it rate-limits
 * aggressively. Two things keep us inside it: a 15-minute response cache and a
 * single-file request queue with a minimum gap between calls. When it refuses
 * anyway, we say so in the payload rather than pretending.
 */

const GDELT = "https://api.gdeltproject.org/api/v2/doc/doc";
const CACHE_TTL_MS = 15 * 60 * 1000;
const MIN_GAP_MS = 6000;
// GDELT is frequently slow to first byte; anything under ~20s produces
// spurious timeouts that look like outages.
const REQUEST_TIMEOUT_MS = 20000;
const CONNECT_RETRIES = 1;

const cache = new Map();
let lastCallAt = 0;
let queue = Promise.resolve();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Serialise outbound calls and space them, so we never trip the limiter. */
function schedule(task) {
  const run = queue.then(async () => {
    const gap = Date.now() - lastCallAt;
    if (gap < MIN_GAP_MS) await sleep(MIN_GAP_MS - gap);
    lastCallAt = Date.now();
    return task();
  });
  // Keep the chain alive even if this task rejects.
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** "www.lemonde.fr" -> "Lemonde". Good enough for a placement list. */
function outletFromDomain(domain = "") {
  const core = domain.replace(/^www\./, "").split(".")[0] ?? domain;
  return core
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim() || domain;
}

/** GDELT stamps are YYYYMMDDTHHMMSSZ. */
function parseSeenDate(raw) {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(raw ?? "");
  if (!m) return new Date().toISOString();
  const [, y, mo, d, h, mi, s] = m;
  return new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`).toISOString();
}

function buildQuery({ q, lang, countries }) {
  const parts = [`(${q})`];
  if (lang) parts.push(`sourcelang:${lang}`);
  const list = (countries ?? "").split(",").map((c) => c.trim()).filter(Boolean);
  if (list.length === 1) parts.push(`sourcecountry:${list[0]}`);
  else if (list.length > 1) parts.push(`(${list.map((c) => `sourcecountry:${c}`).join(" OR ")})`);
  return parts.join(" ");
}

async function fetchCoverage({ q, lang, countries, timespan = "3d" }) {
  const query = buildQuery({ q, lang, countries });
  const key = `${query}|${timespan}`;

  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return { ...hit.payload, cached: true };
  }

  /** Expired coverage is still real coverage; it beats dropping to samples. */
  const stale = (reason) =>
    hit
      ? { ...hit.payload, cached: true, stale: true, ageMinutes: Math.round((Date.now() - hit.at) / 60000), reason }
      : { ok: false, reason, items: [] };

  const url =
    `${GDELT}?query=${encodeURIComponent(query)}` +
    `&mode=artlist&maxrecords=40&format=json&sort=datedesc&timespan=${encodeURIComponent(timespan)}`;

  let res;
  for (let attempt = 0; ; attempt++) {
    try {
      res = await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: { "User-Agent": "Athar/1.0 (newsroom monitoring prototype)" },
      });
      break;
    } catch (err) {
      // Cold connections to GDELT time out often enough to be worth one retry.
      if (attempt >= CONNECT_RETRIES) {
        return stale(err?.name === "TimeoutError" ? "upstream timeout" : "network unreachable");
      }
      await sleep(1200);
    }
  }

  try {
    if (!res.ok) {
      return stale(res.status === 429 ? "rate-limited" : `upstream ${res.status}`);
    }

    // GDELT answers 200 with a plain-text notice for both rate limiting and
    // malformed queries, so the status code alone does not tell us which.
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      const notice = text.slice(0, 200).replace(/\s+/g, " ").trim();
      const throttled = /rate limit|too many|try again|exceeded/i.test(notice);
      return stale(throttled ? "rate-limited" : `upstream rejected the query: ${notice.slice(0, 80)}`);
    }

    const items = (data.articles ?? []).map((a, i) => ({
      id: `gdelt-${i}-${a.url?.slice(-12) ?? i}`,
      title: (a.title ?? "").trim(),
      outlet: outletFromDomain(a.domain),
      domain: a.domain ?? "",
      url: a.url ?? "",
      language: a.language ?? lang ?? "",
      country: a.sourcecountry ?? "",
      seenAt: parseSeenDate(a.seendate),
    })).filter((a) => a.title.length > 12);

    const payload = { ok: true, items, query, fetchedAt: new Date().toISOString() };
    cache.set(key, { at: Date.now(), payload });
    return payload;
  } catch (err) {
    const reason = err?.name === "TimeoutError" ? "upstream timeout" : "response unreadable";
    return { ok: false, reason, items: [] };
  }
}

function send(res, status, body) {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(json);
}

/**
 * Connect-style middleware. Mounted by the Vite dev server and by
 * server/index.mjs in production, so both run identical code.
 */
export async function apiMiddleware(req, res, next) {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (!url.pathname.startsWith("/api/")) return next?.();

  if (url.pathname === "/api/health") {
    return send(res, 200, { ok: true, cacheEntries: cache.size, at: new Date().toISOString() });
  }

  if (url.pathname === "/api/coverage") {
    const q = url.searchParams.get("q");
    if (!q) return send(res, 400, { ok: false, reason: "missing q" });

    const result = await schedule(() =>
      fetchCoverage({
        q,
        lang: url.searchParams.get("lang") ?? "",
        countries: url.searchParams.get("countries") ?? "",
        timespan: url.searchParams.get("timespan") ?? "3d",
      }),
    );

    return send(res, 200, result);
  }

  return send(res, 404, { ok: false, reason: "unknown endpoint" });
}
