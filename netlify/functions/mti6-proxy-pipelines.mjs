import { envelope, isPlainObject, unknownKey, isIntInRange, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — pipelines (CoinGecko crypto.* + market.prices, geo.geocode). Split from netlify/functions/mti6-proxy.mjs (v264,
// move-only refactor): behavior unchanged. The entry file keeps the
// handler, the 24-action allowlist, and all Netlify env reads; handlers
// in this module receive keys/config as parameters from the entry.

// ------------------------------------------------------------------
// Pipelines: market.prices (CoinGecko) + geo.geocode (Geoapify →
// LocationIQ chain) — same discipline: validate first, keys only
// from Netlify env, normalized responses, static error strings.
// ------------------------------------------------------------------

function pipelineFail(source, code, message, status, extra) {
  const error = { code, message };
  if (extra) {
    for (const k of Object.keys(extra)) error[k] = extra[k];
  }
  return envelope(false, source, null, error, status);
}

// Quota error envelope (P1 vocabulary): the helper for QUOTA_EXHAUSTED
// and other quota codes (RATE_LIMITED for per-minute windows). Defined
// now, first used in P9 — the vocabulary exists before anything
// crosses the boundary.
function quotaFail(source, code, message, status) { return envelope(false, source, null, { code, message }, status); }

const COINGECKO_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export async function handleMarketPrices(payload, apiKey) {
  // Thin alias for crypto.simplePrice (P9): same validation, same
  // handler, same response — the keyed path, never keyless.
  // validateMarketPrices is removed (subsumed by validateSimplePrice).
  return handleSimplePrice(payload, apiKey);
}

// ------------------------------------------------------------------
// CoinGecko (P9, U2) — the five keyed crypto.* actions. Every
// handler validates first (no upstream call for bad input), requires
// the server-side Demo key (missing key → AUTH_REQUIRED, never a
// keyless upstream attempt), then calls the upstream with the key in
// the server-side x-cg-demo-api-key header only. Responses are
// normalized to the pinned shapes; upstream bodies are never echoed.
// ------------------------------------------------------------------

function coinGeckoMissingKey() {
  return pipelineFail("coingecko", "AUTH_REQUIRED", "No CoinGecko Demo key is configured on the server (Netlify MTI6_COINGECKO_API_KEY or COINGECKO_API_KEY).", 401);
}

async function callCoinGecko(path, searchParams, apiKey) {
  const url = new URL("https://api.coingecko.com/api/v3" + path);
  for (const [k, v] of Object.entries(searchParams)) url.searchParams.set(k, v);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json", "x-cg-demo-api-key": apiKey }
    });
  } catch {
    return { error: pipelineFail("coingecko", "UPSTREAM_ERROR", "CoinGecko could not be reached.", 502) };
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (res.status === 401 || res.status === 403) {
    return { error: pipelineFail("coingecko", "AUTH_REQUIRED", "CoinGecko rejected the API key. Check the MTI6_COINGECKO_API_KEY / COINGECKO_API_KEY Netlify variable.", 401) };
  }
  if (res.status === 429) {
    const retryAfter = res.headers ? res.headers.get("retry-after") : null;
    const extra = retryAfter ? { retryAfter } : undefined;
    return { error: pipelineFail("coingecko", "RATE_LIMITED", "CoinGecko rate limit reached. The client governor will serve its cached or fallback result.", 429, extra) };
  }
  if (res.status === 404) {
    return { error: pipelineFail("coingecko", "NOT_FOUND", "CoinGecko found nothing for that request.", 404) };
  }
  if (!res.ok || data === null || typeof data !== "object") {
    return { error: pipelineFail("coingecko", "UPSTREAM_ERROR", "CoinGecko returned an unexpected error.", 502) };
  }
  return { data };
}

const COINGECKO_DAYS = new Set([1, 7, 30, 90, 365]);

function validateSimplePrice(payload) {
  if (!isPlainObject(payload)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "crypto.simplePrice payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["ids"]));
  if (bad) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for crypto.simplePrice.", 400) };
  }
  const ids = payload.ids;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 25 ||
      ids.some((i) => typeof i !== "string" || !COINGECKO_ID_RE.test(i))) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "ids must be an array of 1 to 25 CoinGecko asset ids.", 400) };
  }
  return { ids: [...new Set(ids)] };
}

export async function handleSimplePrice(payload, apiKey) {
  const validated = validateSimplePrice(payload);
  if (validated.error) return validated.error;
  if (!apiKey) return coinGeckoMissingKey();
  const result = await callCoinGecko("/simple/price", { ids: validated.ids.join(","), vs_currencies: "usd", include_24hr_change: "true" }, apiKey);
  if (result.error) return result.error;
  const data = result.data;
  const prices = {};
  for (const id of validated.ids) {
    const row = data[id];
    if (row && typeof row.usd === "number" && Number.isFinite(row.usd)) {
      prices[id] = {
        usd: row.usd,
        change24h: typeof row.usd_24h_change === "number" && Number.isFinite(row.usd_24h_change)
          ? row.usd_24h_change
          : null
      };
    }
  }
  return envelope(true, "coingecko", { prices, keyed: true }, null, 200);
}

function validateCoinMarkets(payload) {
  if (!isPlainObject(payload)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "crypto.coinMarkets payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["vs_currency", "per_page", "page"]));
  if (bad) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for crypto.coinMarkets.", 400) };
  }
  if (payload.vs_currency !== "usd") {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "vs_currency must be \"usd\".", 400) };
  }
  const perPage = payload.per_page === undefined ? 10 : payload.per_page;
  const page = payload.page === undefined ? 1 : payload.page;
  if (!isIntInRange(perPage, 1, 100)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "per_page must be an integer from 1 to 100.", 400) };
  }
  if (!isIntInRange(page, 1, 100)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "page must be an integer from 1 to 100.", 400) };
  }
  return { vs_currency: "usd", per_page: perPage, page };
}

export async function handleCoinMarkets(payload, apiKey) {
  const validated = validateCoinMarkets(payload);
  if (validated.error) return validated.error;
  if (!apiKey) return coinGeckoMissingKey();
  const result = await callCoinGecko("/coins/markets", { vs_currency: "usd", per_page: String(validated.per_page), page: String(validated.page) }, apiKey);
  if (result.error) return result.error;
  const data = result.data;
  if (!Array.isArray(data)) {
    return pipelineFail("coingecko", "UPSTREAM_ERROR", "CoinGecko returned an unexpected error.", 502);
  }
  return envelope(true, "coingecko", { markets: data }, null, 200);
}

function validateCoin(payload) {
  if (!isPlainObject(payload)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "crypto.coin payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["id"]));
  if (bad) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for crypto.coin.", 400) };
  }
  if (typeof payload.id !== "string" || !COINGECKO_ID_RE.test(payload.id)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "id must be a CoinGecko asset id.", 400) };
  }
  return { id: payload.id };
}

export async function handleCoin(payload, apiKey) {
  const validated = validateCoin(payload);
  if (validated.error) return validated.error;
  if (!apiKey) return coinGeckoMissingKey();
  const result = await callCoinGecko("/coins/" + encodeURIComponent(validated.id), {}, apiKey);
  if (result.error) return result.error;
  return envelope(true, "coingecko", { coin: result.data }, null, 200);
}

function validateMarketChart(payload) {
  if (!isPlainObject(payload)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "crypto.marketChart payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["id", "days"]));
  if (bad) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for crypto.marketChart.", 400) };
  }
  if (typeof payload.id !== "string" || !COINGECKO_ID_RE.test(payload.id)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "id must be a CoinGecko asset id.", 400) };
  }
  if (!COINGECKO_DAYS.has(payload.days)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "days must be one of 1, 7, 30, 90, 365.", 400) };
  }
  return { id: payload.id, days: payload.days };
}

export async function handleMarketChart(payload, apiKey) {
  const validated = validateMarketChart(payload);
  if (validated.error) return validated.error;
  if (!apiKey) return coinGeckoMissingKey();
  const result = await callCoinGecko("/coins/" + encodeURIComponent(validated.id) + "/market_chart", { vs_currency: "usd", days: String(validated.days) }, apiKey);
  if (result.error) return result.error;
  const data = result.data;
  const raw = Array.isArray(data.prices) ? data.prices : null;
  if (!raw) {
    return pipelineFail("coingecko", "UPSTREAM_ERROR", "CoinGecko returned an unexpected error.", 502);
  }
  const points = raw
    .filter((pt) => Array.isArray(pt) && typeof pt[0] === "number" && typeof pt[1] === "number")
    .map(([t, p]) => ({ t, p }));
  return envelope(true, "coingecko", { points }, null, 200);
}

function validateSearch(payload) {
  if (!isPlainObject(payload)) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "crypto.search payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["query"]));
  if (bad) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for crypto.search.", 400) };
  }
  if (typeof payload.query !== "string" || payload.query.length < 1 || payload.query.length > 100) {
    return { error: pipelineFail("coingecko", "INVALID_REQUEST", "query must be a string of 1 to 100 characters.", 400) };
  }
  return { query: payload.query };
}

export async function handleSearch(payload, apiKey) {
  const validated = validateSearch(payload);
  if (validated.error) return validated.error;
  if (!apiKey) return coinGeckoMissingKey();
  const result = await callCoinGecko("/search", { query: validated.query }, apiKey);
  if (result.error) return result.error;
  const data = result.data;
  const raw = Array.isArray(data.coins) ? data.coins : [];
  const coins = raw
    .filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && typeof c.symbol === "string")
    .map((c) => ({ id: c.id, name: c.name, symbol: c.symbol }));
  return envelope(true, "coingecko", { coins }, null, 200);
}

function validateGeocode(payload) {
  if (!isPlainObject(payload)) {
    return { error: pipelineFail("geoapify", "INVALID_REQUEST", "geo.geocode payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["q"]));
  if (bad) {
    return { error: pipelineFail("geoapify", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for geo.geocode.", 400) };
  }
  if (typeof payload.q !== "string" || payload.q.trim().length < 1 || payload.q.trim().length > 120) {
    return { error: pipelineFail("geoapify", "INVALID_REQUEST", "q must be a place search string of 1 to 120 characters.", 400) };
  }
  return { q: payload.q.trim() };
}

// Lane result: results[] | {rateLimited,provider,retryAfter} | null.
// 429 is distinguished so the chain can HARD STOP instead of
// rotating to the next geocoder (Lane A 2026-12-26).
function geoRateLimited(provider, res) {
  let retryAfter = null;
  try { retryAfter = res.headers && res.headers.get ? res.headers.get("retry-after") : null; } catch { retryAfter = null; }
  return { rateLimited: true, provider, retryAfter };
}
async function geocodeViaGeoapify(q, apiKey, fetchImpl) {
  const url = new URL("https://api.geoapify.com/v1/geocode/search");
  url.searchParams.set("text", q);
  url.searchParams.set("limit", "5");
  url.searchParams.set("apiKey", apiKey);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await (fetchImpl || fetch)(url.toString(), { signal: controller.signal, headers: { Accept: "application/json" } });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 429) return geoRateLimited("geoapify", res);
  if (!res.ok) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {
    return null;
  }
  const features = data && Array.isArray(data.features) ? data.features : [];
  const results = [];
  for (const f of features) {
    const p = f && f.properties ? f.properties : null;
    if (p && typeof p.lat === "number" && typeof p.lon === "number" &&
        Number.isFinite(p.lat) && Number.isFinite(p.lon)) {
      results.push({ label: typeof p.formatted === "string" ? p.formatted : q, lat: p.lat, lon: p.lon });
    }
  }
  return results;
}

async function geocodeViaLocationIQ(q, apiKey, fetchImpl) {
  const url = new URL("https://us1.locationiq.com/v1/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "5");
  url.searchParams.set("key", apiKey);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await (fetchImpl || fetch)(url.toString(), { signal: controller.signal, headers: { Accept: "application/json" } });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 429) return geoRateLimited("locationiq", res);
  if (!res.ok) return null;
  let data = null;
  try {
    data = await res.json();
  } catch {
    return null;
  }
  const rows = Array.isArray(data) ? data : [];
  const results = [];
  for (const r of rows) {
    const lat = r ? Number.parseFloat(r.lat) : NaN;
    const lon = r ? Number.parseFloat(r.lon) : NaN;
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      results.push({ label: typeof r.display_name === "string" ? r.display_name : q, lat, lon });
    }
  }
  return results;
}

// The geocoding fallback chain: Geoapify first (the owner's
// researched primary), LocationIQ second. A provider that errors
// or returns nothing falls through to the next — EXCEPT 429,
// which HARD STOPS the chain as RATE_LIMITED with no rotation
// (Lane A 2026-12-26); the response names the provider that
// actually answered. Neither configured → NOT_CONFIGURED, and
// nothing is placed anywhere.
export async function handleGeocode(payload, pipelineKeys, deps = {}) {
  const fetchImpl = deps.fetchImpl ?? null;
  const validated = validateGeocode(payload);
  if (validated.error) return validated.error;
  const geoapifyKey = pipelineKeys.geoapify;
  const locationiqKey = pipelineKeys.locationiq;
  if (!geoapifyKey && !locationiqKey) {
    return pipelineFail("geoapify", "NOT_CONFIGURED", "No geocoding key is configured on the server (Netlify MTI6_GEOAPIFY_KEY or MTI6_LOCATIONIQ_KEY).", 503);
  }
  const hardStop = (r) => pipelineFail(r.provider, "RATE_LIMITED",
    r.provider + " rate limit reached (429) — hard stop, no fallback rotation in this request. Retry later.",
    429, r.retryAfter ? { retryAfter: r.retryAfter, hardStop: true } : { hardStop: true });
  if (geoapifyKey) {
    const results = await geocodeViaGeoapify(validated.q, geoapifyKey, fetchImpl);
    if (results && results.rateLimited) return hardStop(results);
    if (results && results.length > 0) {
      return envelope(true, "geoapify", { results, provider: "geoapify" }, null, 200);
    }
  }
  if (locationiqKey) {
    const results = await geocodeViaLocationIQ(validated.q, locationiqKey, fetchImpl);
    if (results && results.rateLimited) return hardStop(results);
    if (results && results.length > 0) {
      return envelope(true, "locationiq", { results, provider: "locationiq" }, null, 200);
    }
  }
  return pipelineFail("geoapify", "NOT_FOUND", "No geocoding provider found that place.", 404);
}
