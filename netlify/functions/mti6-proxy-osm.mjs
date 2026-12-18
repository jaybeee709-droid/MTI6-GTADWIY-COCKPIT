import { envelope, isPlainObject, unknownKey, isIntInRange, isFiniteNumber, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — OpenStreetMap Nominatim polite seam (Lane 7, 2026-12-18).
// No API key exists or is needed. Nominatim usage policy is the contract:
// max 1 request/second for the WHOLE app, a valid identifying
// User-Agent/Referer, results cached, attribution shown, and NO
// autocomplete / bulk / systematic querying. This handler therefore:
//  - refuses to call upstream until the integrator supplies an
//    identifying contact (MTI6_OSM_CONTACT, read in mti6-proxy.mjs and
//    passed in as config; it is an identifier, not a secret) — without
//    it the leg answers NOT_CONFIGURED and calls nothing;
//  - serializes upstream calls through one in-instance queue with a
//    >=1100ms gap and caches normalized results (24h, bounded);
//  - accepts exactly one short query (or one lat/lon) per call and
//    refuses autocomplete/bulk-shaped payloads by construction.
// LIMITATION, stated honestly: Netlify may run several function
// instances, so an in-instance queue cannot by itself guarantee the
// app-wide 1 req/s ceiling. Before this leg is labelled anything
// above NOT_CONNECTED, the integrator must either confirm traffic is
// low enough that cache+queue keeps the app under 1 req/s, or back
// the limiter/cache with shared storage (e.g. Netlify Blobs, already
// used by the bot runtime). Until a dated probe passes, state stays
// NOT_CONNECTED / health UNMEASURED. Read-only; execution DISABLED.

export const OSM_ATTRIBUTION = "© OpenStreetMap contributors";
export const OSM_LICENCE = "ODbL 1.0 — https://opendatacommons.org/licenses/odbl/";
const SOURCE = "openstreetmap";
const MIN_GAP_MS = 1100; // >1s: policy ceiling is 1 req/s app-wide
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX = 500;
const cache = new Map(); // key -> { at, data }
let queue = Promise.resolve();
let lastUpstreamAt = 0;

function fail(code, message, status, extra) {
  const error = { code, message };
  if (extra) for (const k of Object.keys(extra)) error[k] = extra[k];
  return envelope(false, SOURCE, null, error, status);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cacheGet(key, now) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (now - hit.at > CACHE_TTL_MS) { cache.delete(key); return null; }
  return hit.data;
}
function cachePut(key, data, now) {
  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
  cache.set(key, { at: now, data });
}

/** Serialize fn behind the app-wide polite gap. Injectable clock/sleep
 *  exist only so the seam test can run without real waiting. */
export function polite(fn, deps = {}) {
  const now = deps.now || Date.now;
  const wait = deps.sleep || sleep;
  const gap = deps.minGapMs ?? MIN_GAP_MS;
  const run = queue.then(async () => {
    const delay = lastUpstreamAt + gap - now();
    if (delay > 0) await wait(delay);
    lastUpstreamAt = now();
    return fn();
  });
  queue = run.catch(() => {});
  return run;
}

function identifyingHeaders(config) {
  const contact = config && typeof config.contact === "string" ? config.contact.trim() : "";
  // Printable ASCII, no parens: the contact rides inside the
  // User-Agent comment "(<contact>)", so "(" / ")" or non-ASCII
  // would make the identifying header malformed.
  if (!contact || contact.length > 120 || /[^\x20-\x7E]|[()]/.test(contact)) return null;
  const headers = {
    "User-Agent": `MTI6-GTADWIY-Cockpit/0.1 (${contact})`,
    Accept: "application/json",
  };
  const referer = config && typeof config.referer === "string" ? config.referer.trim() : "";
  if (/^https:\/\/[^\s\r\n]+$/.test(referer)) headers.Referer = referer;
  return headers;
}

async function callNominatim(path, headers, fetchImpl) {
  const doFetch = fetchImpl || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await doFetch(`https://nominatim.openstreetmap.org${path}`, {
      method: "GET", headers, signal: controller.signal,
    });
  } catch {
    return { error: fail("UPSTREAM_ERROR", "OpenStreetMap Nominatim could not be reached; no place is invented.", 502) };
  } finally { clearTimeout(timer); }
  if (res.status === 429) {
    const retryAfter = res.headers ? res.headers.get("retry-after") : null;
    return { error: fail("RATE_LIMITED", "OpenStreetMap rate limit reached; retry shortly. The 1 req/s app-wide ceiling is a hard stop, never retried in a loop.", 429, retryAfter ? { retryAfter } : undefined) };
  }
  if (res.status === 403) {
    return { error: fail("AUTH_REJECTED", "OpenStreetMap refused the request (identifying User-Agent/Referer or usage policy). Fix MTI6_OSM_CONTACT; do not retry around the refusal.", 403) };
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || data === null) {
    return { error: fail("UPSTREAM_ERROR", "OpenStreetMap returned an unexpected error; no place is invented.", 502) };
  }
  return { data };
}

const num = (v) => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};
const str = (v) => (typeof v === "string" && v.length > 0 ? v : null);

function normalizePlace(p) {
  if (!isPlainObject(p)) return null;
  const lat = num(p.lat), lon = num(p.lon);
  if (lat === null || lon === null) return null;
  return {
    placeId: num(p.place_id),
    displayName: str(p.display_name),
    lat, lon,
    class: str(p.class), type: str(p.type),
    boundingBox: Array.isArray(p.boundingbox) && p.boundingbox.length === 4
      ? p.boundingbox.map(num) : null,
    licence: str(p.licence),
  };
}

function notConfigured() {
  return fail("NOT_CONFIGURED",
    "OpenStreetMap leg is wired but not enabled: set MTI6_OSM_CONTACT (identifying contact for the Nominatim User-Agent; not a secret) in Netlify first. Nothing was called upstream.",
    503);
}

/** osm.geocode — one short place query. No autocomplete, no bulk. */
export async function handleOsmGeocode(payload, config, fetchImpl, deps = {}) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "osm.geocode payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["q", "limit", "language"]));
  if (bad) return fail("INVALID_REQUEST", `Unknown parameter "${bad}" for osm.geocode. Autocomplete/bulk querying is refused by Nominatim policy.`, 400);
  const q = typeof payload.q === "string" ? payload.q.trim().replace(/\s+/g, " ") : "";
  if (q.length < 2 || q.length > 120) return fail("INVALID_REQUEST", "q must be one short place query (2-120 chars).", 400);
  const limit = payload.limit === undefined ? 5 : payload.limit;
  if (!isIntInRange(limit, 1, 5)) return fail("INVALID_REQUEST", "limit must be an integer from 1 to 5.", 400);
  const language = payload.language === undefined ? "en" : payload.language;
  if (typeof language !== "string" || !/^[a-z]{2}(-[A-Za-z]{2})?$/.test(language)) {
    return fail("INVALID_REQUEST", "language must be a short language tag such as \"en\".", 400);
  }
  const headers = identifyingHeaders(config);
  if (!headers) return notConfigured();
  const now = (deps.now || Date.now)();
  const key = `search|${language}|${limit}|${q.toLowerCase()}`;
  const hit = cacheGet(key, now);
  if (hit) return envelope(true, SOURCE, { ...hit, cached: true }, null, 200);
  const path = `/search?format=jsonv2&limit=${limit}&accept-language=${encodeURIComponent(language)}&q=${encodeURIComponent(q)}`;
  const r = await polite(() => callNominatim(path, headers, fetchImpl), deps);
  if (r.error) return r.error;
  const results = (Array.isArray(r.data) ? r.data : []).map(normalizePlace).filter(Boolean);
  const data = {
    provider: SOURCE, results, reportedFound: results.length,
    attribution: OSM_ATTRIBUTION, licence: OSM_LICENCE, cached: false,
  };
  cachePut(key, data, (deps.now || Date.now)());
  return envelope(true, SOURCE, data, null, 200);
}

/** osm.reverse — one coordinate pair to its nearest named place. */
export async function handleOsmReverse(payload, config, fetchImpl, deps = {}) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "osm.reverse payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["lat", "lon", "zoom", "language"]));
  if (bad) return fail("INVALID_REQUEST", `Unknown parameter "${bad}" for osm.reverse. Bulk reverse-geocoding is refused by Nominatim policy.`, 400);
  const { lat, lon } = payload;
  if (!isFiniteNumber(lat) || lat < -90 || lat > 90 || !isFiniteNumber(lon) || lon < -180 || lon > 180) {
    return fail("INVALID_REQUEST", "lat must be -90..90 and lon -180..180.", 400);
  }
  const zoom = payload.zoom === undefined ? 18 : payload.zoom;
  if (!isIntInRange(zoom, 0, 18)) return fail("INVALID_REQUEST", "zoom must be an integer from 0 to 18.", 400);
  const language = payload.language === undefined ? "en" : payload.language;
  if (typeof language !== "string" || !/^[a-z]{2}(-[A-Za-z]{2})?$/.test(language)) {
    return fail("INVALID_REQUEST", "language must be a short language tag such as \"en\".", 400);
  }
  const headers = identifyingHeaders(config);
  if (!headers) return notConfigured();
  const now = (deps.now || Date.now)();
  const key = `reverse|${language}|${zoom}|${lat.toFixed(5)},${lon.toFixed(5)}`;
  const hit = cacheGet(key, now);
  if (hit) return envelope(true, SOURCE, { ...hit, cached: true }, null, 200);
  const path = `/reverse?format=jsonv2&zoom=${zoom}&accept-language=${encodeURIComponent(language)}&lat=${lat}&lon=${lon}`;
  const r = await polite(() => callNominatim(path, headers, fetchImpl), deps);
  if (r.error) return r.error;
  const place = normalizePlace(r.data);
  const data = {
    provider: SOURCE, results: place ? [place] : [],
    reportedFound: place ? 1 : 0,
    attribution: OSM_ATTRIBUTION, licence: OSM_LICENCE, cached: false,
  };
  cachePut(key, data, (deps.now || Date.now)());
  return envelope(true, SOURCE, data, null, 200);
}
