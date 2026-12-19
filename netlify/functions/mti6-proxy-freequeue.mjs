import { envelope, isPlainObject, unknownKey, isIntInRange, isFiniteNumber, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — free-API queue continuation (2026-12-13, Daniel:
// "keep building and fetching the apis"). Code side only: LI.FI,
// Relay, OpenAQ and NASA FIRMS keys are NOT in Netlify yet —
// signup/verification/key placement are Daniel/browser steps and
// are NOT attempted here. Each leg is wired ready-but-honest: with
// no key configured it answers NOT_CONFIGURED (503) and calls
// nothing upstream. Keys are read ONLY from Netlify env by the
// entry file (MTI6_LIFI_API_KEY, MTI6_RELAY_API_KEY,
// MTI6_OPENAQ_API_KEY, MTI6_NASA_FIRMS_MAP_KEY) and passed in;
// they travel only server-to-server, are never logged/echoed, and
// upstream bodies are never returned — responses are normalized
// field-by-field, unreported figures stay null (UNKNOWN, never
// zero).
//
// QUOTE-ONLY WALL (LI.FI + Relay): both upstreams require a public
// from/user address to price a route and both return executable
// material (LI.FI transactionRequest, Relay steps). MTI6 accepts
// the public address for pricing only, and by construction drops
// every executable field — transactionRequest, steps, request ids
// and approval data are never returned, so nothing received from
// this gateway can be signed or executed. No /execute, no status
// polling for execution, no signing, no broadcasting exists here.
// Keyless probes 2026-12-13: LI.FI /v1/chains 200 CORS *, keyless
// quote 429 rate-limited; Relay /chains 200 CORS *, keyless quote
// timed out; OpenAQ without X-API-Key 401 (key required). Cost
// classes: all four FREE_KEY_REQUIRED / FREE_WITH_LIMITS (free
// tiers with limits once Daniel places the keys) — never blanket
// "free keyless".

function fail(source, code, message, status, extra) {
  const error = { code, message };
  if (extra) for (const k of Object.keys(extra)) error[k] = extra[k];
  return envelope(false, source, null, error, status);
}

function notConfigured(source, envName, providerName) {
  return fail(source, "NOT_CONFIGURED",
    "No " + providerName + " key is configured on the server yet (Netlify " + envName + "). Gateway leg is wired; key placement is pending.",
    503);
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v) => (typeof v === "string" && v.length > 0 ? v : null);
const digits = (v) => (typeof v === "string" && /^[0-9]{1,40}$/.test(v) ? v : null);
const EVM_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
const TOKEN_RE = /^(0x[0-9a-fA-F]{40}|[A-Za-z0-9][A-Za-z0-9._-]{0,31})$/;

async function callUpstream(source, url, init, fetchImpl, providerName, envName) {
  const doFetch = fetchImpl || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await doFetch(url, { ...init, signal: controller.signal });
  } catch {
    // Static message only: for NASA FIRMS the URL itself carries
    // the MAP_KEY in its path, so the URL is never logged/echoed.
    return { error: fail(source, "UPSTREAM_ERROR", providerName + " could not be reached.", 502) };
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 401 || res.status === 403) {
    return { error: fail(source, "AUTH_REJECTED",
      providerName + " rejected the API key. Re-copy " + envName + " into Netlify from the provider dashboard.", 401) };
  }
  if (res.status === 429) {
    const retryAfter = res.headers ? res.headers.get("retry-after") : null;
    return { error: fail(source, "RATE_LIMITED",
      providerName + " rate limit reached; retry shortly.", 429, retryAfter ? { retryAfter } : undefined) };
  }
  if (res.status === 404) {
    return { error: fail(source, "NOT_FOUND", providerName + " found nothing for that request.", 404) };
  }
  return { res };
}

async function callJson(source, url, init, fetchImpl, providerName, envName) {
  const r = await callUpstream(source, url, init, fetchImpl, providerName, envName);
  if (r.error) return r;
  let data = null;
  try { data = await r.res.json(); } catch { data = null; }
  if (!r.res.ok || data === null || typeof data !== "object") {
    return { error: fail(source, "UPSTREAM_ERROR", providerName + " returned an unexpected error; no figure is invented.", 502) };
  }
  return { data };
}

/* ---------------- LI.FI quote (quote-only) ---------------- */

function validateLifiQuote(payload) {
  const bad0 = !isPlainObject(payload)
    ? "lifi.quote payload must be an object."
    : null;
  if (bad0) return { error: fail("lifi", "INVALID_REQUEST", bad0, 400) };
  for (const banned of ["toAddress", "recipient", "receiver"]) {
    if (Object.prototype.hasOwnProperty.call(payload, banned)) {
      return { error: fail("lifi", "QUOTE_ONLY",
        "lifi.quote is quote-only: \"" + banned + "\" is refused. MTI6 prices a route and returns no transaction; nothing can execute from this.", 400) };
    }
  }
  const bad = unknownKey(payload, new Set(["fromChain", "toChain", "fromToken", "toToken", "fromAmount", "fromAddress", "slippage"]));
  if (bad) return { error: fail("lifi", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for lifi.quote.", 400) };
  const { fromChain, toChain, fromToken, toToken, fromAmount, fromAddress } = payload;
  if (!isIntInRange(fromChain, 1, 999999999) || !isIntInRange(toChain, 1, 999999999)) {
    return { error: fail("lifi", "INVALID_REQUEST", "fromChain and toChain must be positive integer chain ids.", 400) };
  }
  if (typeof fromToken !== "string" || !TOKEN_RE.test(fromToken) ||
      typeof toToken !== "string" || !TOKEN_RE.test(toToken)) {
    return { error: fail("lifi", "INVALID_REQUEST", "fromToken and toToken must be token addresses or symbols.", 400) };
  }
  if (!digits(fromAmount) || BigInt(fromAmount) <= 0n) {
    return { error: fail("lifi", "INVALID_REQUEST", "fromAmount must be a positive integer string in the token's smallest unit.", 400) };
  }
  if (typeof fromAddress === "string" && /^0x0{40}$/i.test(fromAddress)) {
    return { error: fail("lifi", "INVALID_REQUEST", "fromAddress is the zero/dead address; quote stays UNMEASURED until a public watch-only address is shared. No upstream call was made.", 400) };
  }
  if (typeof fromAddress !== "string" || !EVM_ADDRESS_RE.test(fromAddress)) {
    return { error: fail("lifi", "INVALID_REQUEST", "fromAddress must be a public EVM address (pricing only; no transaction is returned).", 400) };
  }
  let slippage;
  if (payload.slippage !== undefined) {
    if (!isFiniteNumber(payload.slippage) || payload.slippage < 0 || payload.slippage > 0.5) {
      return { error: fail("lifi", "INVALID_REQUEST", "slippage must be a number from 0 to 0.5.", 400) };
    }
    slippage = payload.slippage;
  }
  return { fromChain, toChain, fromToken, toToken, fromAmount, fromAddress, slippage };
}

/** lifi.quote — LI.FI route pricing only. The upstream
 *  transactionRequest is dropped by construction. */
export async function handleLifiQuote(payload, apiKey, fetchImpl) {
  const v = validateLifiQuote(payload);
  if (v.error) return v.error;
  if (!apiKey) return notConfigured("lifi", "MTI6_LIFI_API_KEY", "LI.FI");
  const url = new URL("https://li.quest/v1/quote");
  url.searchParams.set("fromChain", String(v.fromChain));
  url.searchParams.set("toChain", String(v.toChain));
  url.searchParams.set("fromToken", v.fromToken);
  url.searchParams.set("toToken", v.toToken);
  url.searchParams.set("fromAmount", v.fromAmount);
  url.searchParams.set("fromAddress", v.fromAddress);
  if (v.slippage !== undefined) url.searchParams.set("slippage", String(v.slippage));
  const result = await callJson("lifi", url.toString(), {
    headers: { Accept: "application/json", "x-lifi-api-key": apiKey },
  }, fetchImpl, "LI.FI", "MTI6_LIFI_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  const estimate = isPlainObject(d.estimate) ? d.estimate : {};
  const action = isPlainObject(d.action) ? d.action : {};
  const toolDetails = isPlainObject(d.toolDetails) ? d.toolDetails : {};
  const toAmount = digits(estimate.toAmount);
  if (!toAmount || BigInt(toAmount) <= 0n) {
    return envelope(true, "lifi", {
      state: "NO_DATA", quoteOnly: true, execution: "DISABLED",
      fromChain: v.fromChain, toChain: v.toChain, fromAmount: v.fromAmount,
      toAmount: null, note: "LI.FI returned no usable route for this pair/amount; no quote is invented.",
    }, null, 200);
  }
  return envelope(true, "lifi", {
    state: "QUOTE", quoteOnly: true, execution: "DISABLED",
    tool: str(d.tool) || str(toolDetails.name),
    fromChain: num(action.fromChainId) ?? v.fromChain,
    toChain: num(action.toChainId) ?? v.toChain,
    fromAmount: digits(estimate.fromAmount) || v.fromAmount,
    toAmount,
    toAmountMin: digits(estimate.toAmountMin),
    fromAmountUsd: str(estimate.fromAmountUSD),
    toAmountUsd: str(estimate.toAmountUSD),
    executionDurationSeconds: num(estimate.executionDuration),
    gasCosts: Array.isArray(estimate.gasCosts)
      ? estimate.gasCosts.filter(isPlainObject).slice(0, 5).map((g) => ({
          type: str(g.type), amount: digits(g.amount), amountUsd: str(g.amountUSD),
        }))
      : null,
    feeCosts: Array.isArray(estimate.feeCosts)
      ? estimate.feeCosts.filter(isPlainObject).slice(0, 5).map((f) => ({
          name: str(f.name), amount: digits(f.amount), amountUsd: str(f.amountUSD),
        }))
      : null,
    note: "LI.FI quote only — the upstream transactionRequest was dropped and is never returned; nothing can be signed or executed from this. A quote is an observation, never a trade.",
  }, null, 200);
}

/* ---------------- Relay quote (quote-only) ---------------- */

function validateRelayQuote(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("relay", "INVALID_REQUEST", "relay.quote payload must be an object.", 400) };
  }
  for (const banned of ["recipient", "refundTo", "referrer"]) {
    if (Object.prototype.hasOwnProperty.call(payload, banned)) {
      return { error: fail("relay", "QUOTE_ONLY",
        "relay.quote is quote-only: \"" + banned + "\" is refused. MTI6 prices a route via POST /quote/v3 and returns no steps; nothing can execute from this.", 400) };
    }
  }
  const bad = unknownKey(payload, new Set(["user", "originChainId", "destinationChainId", "originCurrency", "destinationCurrency", "amount", "tradeType"]));
  if (bad) return { error: fail("relay", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for relay.quote.", 400) };
  const { user, originChainId, destinationChainId, originCurrency, destinationCurrency, amount } = payload;
  if (typeof user === "string" && /^0x0{40}$/i.test(user)) {
    return { error: fail("relay", "INVALID_REQUEST", "user is the zero/dead address; quote stays NOT_CONNECTED/UNMEASURED until a public watch-only address is shared. No upstream call was made.", 400) };
  }
  if (typeof user !== "string" || !EVM_ADDRESS_RE.test(user)) {
    return { error: fail("relay", "INVALID_REQUEST", "user must be a public EVM address (pricing only; no steps are returned).", 400) };
  }
  if (!isIntInRange(originChainId, 1, 999999999) || !isIntInRange(destinationChainId, 1, 999999999)) {
    return { error: fail("relay", "INVALID_REQUEST", "originChainId and destinationChainId must be positive integer chain ids.", 400) };
  }
  if (typeof originCurrency !== "string" || !EVM_ADDRESS_RE.test(originCurrency) ||
      typeof destinationCurrency !== "string" || !EVM_ADDRESS_RE.test(destinationCurrency)) {
    return { error: fail("relay", "INVALID_REQUEST", "originCurrency and destinationCurrency must be token contract addresses (zero address for native).", 400) };
  }
  if (!digits(amount) || BigInt(amount) <= 0n) {
    return { error: fail("relay", "INVALID_REQUEST", "amount must be a positive integer string in the token's smallest unit.", 400) };
  }
  const tradeType = payload.tradeType === undefined ? "EXACT_INPUT" : payload.tradeType;
  if (tradeType !== "EXACT_INPUT" && tradeType !== "EXACT_OUTPUT") {
    return { error: fail("relay", "INVALID_REQUEST", "tradeType must be EXACT_INPUT or EXACT_OUTPUT.", 400) };
  }
  return { user, originChainId, destinationChainId, originCurrency, destinationCurrency, amount, tradeType };
}

/** relay.quote — Relay POST /quote/v3 pricing only. The upstream
 *  steps array (executable calldata) is dropped by construction. */
export async function handleRelayQuote(payload, apiKey, fetchImpl) {
  const v = validateRelayQuote(payload);
  if (v.error) return v.error;
  if (!apiKey) return notConfigured("relay", "MTI6_RELAY_API_KEY", "Relay");
  const result = await callJson("relay", "https://api.relay.link/quote/v3", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", "x-api-key": apiKey },
    body: JSON.stringify({
      user: v.user,
      originChainId: v.originChainId,
      destinationChainId: v.destinationChainId,
      originCurrency: v.originCurrency,
      destinationCurrency: v.destinationCurrency,
      amount: v.amount,
      tradeType: v.tradeType,
    }),
  }, fetchImpl, "Relay", "MTI6_RELAY_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  const details = isPlainObject(d.details) ? d.details : {};
  const currencyIn = isPlainObject(details.currencyIn) ? details.currencyIn : {};
  const currencyOut = isPlainObject(details.currencyOut) ? details.currencyOut : {};
  const fees = isPlainObject(d.fees) ? d.fees : {};
  const feeAmount = (f) => (isPlainObject(f) ? digits(f.amount) : null);
  const outAmount = digits(currencyOut.amount);
  if (!outAmount || BigInt(outAmount) <= 0n) {
    return envelope(true, "relay", {
      state: "NO_DATA", quoteOnly: true, execution: "DISABLED",
      originChainId: v.originChainId, destinationChainId: v.destinationChainId,
      amountIn: v.amount, amountOut: null,
      note: "Relay returned no usable route for this pair/amount; no quote is invented.",
    }, null, 200);
  }
  return envelope(true, "relay", {
    state: "QUOTE", quoteOnly: true, execution: "DISABLED",
    originChainId: v.originChainId,
    destinationChainId: v.destinationChainId,
    tradeType: v.tradeType,
    amountIn: digits(currencyIn.amount) || v.amount,
    amountInUsd: str(currencyIn.amountUsd),
    amountOut: outAmount,
    amountOutUsd: str(currencyOut.amountUsd),
    minimumAmountOut: digits(currencyOut.minimumAmount),
    rate: str(details.rate),
    timeEstimateSeconds: num(details.timeEstimate),
    fees: {
      gas: feeAmount(fees.gas),
      relayer: feeAmount(fees.relayer),
      relayerGas: feeAmount(fees.relayerGas),
      relayerService: feeAmount(fees.relayerService),
    },
    note: "Relay quote only (POST /quote/v3) — the upstream steps were dropped and are never returned; nothing can be signed or executed from this. A quote is an observation, never a trade.",
  }, null, 200);
}

/* ---------------- OpenAQ locations ---------------- */

function validateOpenAqLocations(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("openaq", "INVALID_REQUEST", "openaq.locations payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["lat", "lon", "radiusM", "limit"]));
  if (bad) return { error: fail("openaq", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for openaq.locations.", 400) };
  const { lat, lon } = payload;
  if (!isFiniteNumber(lat) || lat < -90 || lat > 90 || !isFiniteNumber(lon) || lon < -180 || lon > 180) {
    return { error: fail("openaq", "INVALID_REQUEST", "lat must be -90..90 and lon -180..180.", 400) };
  }
  const radiusM = payload.radiusM === undefined ? 25000 : payload.radiusM;
  if (!isIntInRange(radiusM, 100, 25000)) {
    return { error: fail("openaq", "INVALID_REQUEST", "radiusM must be an integer from 100 to 25000 (OpenAQ cap).", 400) };
  }
  const limit = payload.limit === undefined ? 10 : payload.limit;
  if (!isIntInRange(limit, 1, 50)) {
    return { error: fail("openaq", "INVALID_REQUEST", "limit must be an integer from 1 to 50.", 400) };
  }
  return { lat, lon, radiusM, limit };
}

// Per-instance 15-min cache (4dp key, bounded 500): courtesy guard,
// not a global quota ledger. Truth stays NOT_CONNECTED until a
// key is placed and one dated call succeeds.
const openAqCache = new Map();
function normalizeOpenAqLicenses(v) {
  if (!Array.isArray(v)) return [];
  return v.filter(isPlainObject).slice(0, 5).map((l) => ({
    name: str(l.name),
    attribution: isPlainObject(l.attribution) ? str(l.attribution.name) : str(l.attribution),
    commercialUseAllowed: typeof l.commercialUseAllowed === "boolean" ? l.commercialUseAllowed : null,
    attributionRequired: typeof l.attributionRequired === "boolean" ? l.attributionRequired : null,
  }));
}

/** openaq.locations — monitoring stations near a point. Station
 *  metadata only; no measurements are claimed from this leg.
 *  Provider/owner/licenses/attribution preserved (terms require it). */
export async function handleOpenAqLocations(payload, apiKey, fetchImpl) {
  const v = validateOpenAqLocations(payload);
  if (v.error) return v.error;
  if (!apiKey) return notConfigured("openaq", "MTI6_OPENAQ_API_KEY", "OpenAQ");
  // Slice A: 4dp key (~11m; OpenAQ truncates coords to 4dp) — the
  // old 2dp key collided distinct 100m-radius centers. Bounded Map.
  const aqLat = Number(v.lat.toFixed(4)), aqLon = Number(v.lon.toFixed(4));
  const aqCacheKey = aqLat.toFixed(4) + ":" + aqLon.toFixed(4) + ":" + v.radiusM + ":" + v.limit;
  const aqCached = openAqCache.get(aqCacheKey);
  if (aqCached && Date.now() - aqCached.at < 15 * 60000) {
    return envelope(true, "openaq", { ...aqCached.data, cache: "HIT",
      cacheAgeMs: Date.now() - aqCached.at }, null, 200);
  }
  const url = new URL("https://api.openaq.org/v3/locations");
  url.searchParams.set("coordinates", aqLat + "," + aqLon);
  url.searchParams.set("radius", String(v.radiusM));
  url.searchParams.set("limit", String(v.limit));
  const result = await callJson("openaq", url.toString(), {
    headers: { Accept: "application/json", "X-API-Key": apiKey },
  }, fetchImpl, "OpenAQ", "MTI6_OPENAQ_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  // Malformed 200 must not masquerade as NO_DATA (false "no
  // station in radius"): unexpected shape = UPSTREAM_ERROR.
  if (!isPlainObject(d) || !Array.isArray(d.results)) {
    return fail("openaq", "UPSTREAM_ERROR",
      "OpenAQ returned an unexpected shape; no figure invented.", 502);
  }
  const meta = isPlainObject(d.meta) ? d.meta : {};
  // Non-object entries are a malformed 200, not "no station":
  // dropping them would fabricate NO_DATA / undercount showing.
  if (d.results.some((r) => !isPlainObject(r))) {
    return fail("openaq", "UPSTREAM_ERROR",
      "OpenAQ returned an unexpected shape; no figure invented.", 502);
  }
  const rows = d.results.slice(0, 50).map((r) => {
        const country = isPlainObject(r.country) ? r.country : {};
        return {
          id: num(r.id),
          name: str(r.name),
          locality: str(r.locality),
          countryCode: str(country.code),
          provider: isPlainObject(r.provider) ? str(r.provider.name) : str(r.provider),
          owner: isPlainObject(r.owner) ? str(r.owner.name) : str(r.owner),
          licenses: normalizeOpenAqLicenses(r.licenses),
          isMonitor: typeof r.isMonitor === "boolean" ? r.isMonitor : null,
          sensorCount: Array.isArray(r.sensors) ? r.sensors.length : null,
          datetimeLastUtc: isPlainObject(r.datetimeLast) ? str(r.datetimeLast.utc) : null,
        };
      });
  const measuredAt = new Date().toISOString();
  const aqData = {
    state: rows.length ? "STATIONS" : "NO_DATA",
    reportedFound: num(meta.found),
    showing: rows.length,
    locations: rows,
    // Attribution is terms-required: preserved server-side on MISS
    // and HIT; client must render it before any live display.
    attribution: "Air-quality station data via OpenAQ (openaq.org); credit each location's provider/license as returned.",
    attributionRequired: rows.some((r) => r.licenses.some((l) => l.attributionRequired === true)) || rows.length > 0,
    measuredAt, cacheAgeMs: 0,
    cache: "MISS",
    note: "OpenAQ monitoring stations near the point as reported — station metadata only, no air-quality measurement is claimed here. Answered-but-empty means no station in radius. Null = UNKNOWN, never zero.",
  };
  if (openAqCache.size >= 500) openAqCache.delete(openAqCache.keys().next().value);
  openAqCache.set(aqCacheKey, { at: Date.now(), data: aqData });
  return envelope(true, "openaq", aqData, null, 200);
}

/* ---------------- NASA FIRMS area ---------------- */

const FIRMS_SOURCES = new Set(["VIIRS_SNPP_NRT", "VIIRS_NOAA20_NRT", "VIIRS_NOAA21_NRT", "MODIS_NRT"]);

function validateFirmsArea(payload) {
  if (!isPlainObject(payload)) {
    return { error: fail("nasa-firms", "INVALID_REQUEST", "nasa.firmsArea payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["west", "south", "east", "north", "dayRange", "source"]));
  if (bad) return { error: fail("nasa-firms", "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for nasa.firmsArea.", 400) };
  const { west, south, east, north } = payload;
  if (!isFiniteNumber(west) || !isFiniteNumber(east) || west < -180 || east > 180 || west >= east ||
      !isFiniteNumber(south) || !isFiniteNumber(north) || south < -90 || north > 90 || south >= north) {
    return { error: fail("nasa-firms", "INVALID_REQUEST", "west<east within -180..180 and south<north within -90..90 are required.", 400) };
  }
  if (east - west > 20 || north - south > 20) {
    return { error: fail("nasa-firms", "INVALID_REQUEST", "Bounding box span must be at most 20 degrees per side.", 400) };
  }
  const dayRange = payload.dayRange === undefined ? 1 : payload.dayRange;
  if (!isIntInRange(dayRange, 1, 5)) {
    return { error: fail("nasa-firms", "INVALID_REQUEST", "dayRange must be an integer from 1 to 5.", 400) };
  }
  const source = payload.source === undefined ? "VIIRS_SNPP_NRT" : payload.source;
  if (!FIRMS_SOURCES.has(source)) {
    return { error: fail("nasa-firms", "INVALID_REQUEST", "source must be one of VIIRS_SNPP_NRT, VIIRS_NOAA20_NRT, VIIRS_NOAA21_NRT, MODIS_NRT.", 400) };
  }
  return { west, south, east, north, dayRange, source };
}

/** Pure CSV summary: detection count + latest acquisition stamp +
 *  instruments present. Coordinates are public satellite fire
 *  detections; only the count/stamps are carried, not a pin list. */
export function summarizeFirmsCsv(csv) {
  if (typeof csv !== "string") return null;
  const lines = csv.trim().split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return null;
  const header = lines[0].split(",").map((h) => h.trim());
  const dateIdx = header.indexOf("acq_date");
  const timeIdx = header.indexOf("acq_time");
  const satIdx = header.indexOf("satellite");
  if (dateIdx === -1) return null; // not a FIRMS CSV (e.g. an error body)
  let latest = null;
  const satellites = new Set();
  let detections = 0;
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    if (cols.length < header.length) continue;
    detections += 1;
    const stamp = (cols[dateIdx] || "").trim() + " " + (timeIdx >= 0 ? (cols[timeIdx] || "").trim().padStart(4, "0") : "");
    if (/^\d{4}-\d{2}-\d{2}/.test(stamp) && (latest === null || stamp > latest)) latest = stamp;
    if (satIdx >= 0 && cols[satIdx] && cols[satIdx].trim()) satellites.add(cols[satIdx].trim());
  }
  return { detections, latestAcquisition: latest, satellites: [...satellites].slice(0, 5) };
}

/** nasa.firmsArea — active-fire detections in a bbox. The MAP_KEY
 *  rides the upstream URL path (FIRMS design), so the URL is built
 *  here, never logged, and every error message is static. */
export async function handleNasaFirmsArea(payload, mapKey, fetchImpl) {
  const v = validateFirmsArea(payload);
  if (v.error) return v.error;
  if (!mapKey) return notConfigured("nasa-firms", "MTI6_NASA_FIRMS_MAP_KEY", "NASA FIRMS");
  const bbox = [v.west, v.south, v.east, v.north].join(",");
  const url = "https://firms.modaps.eosdis.nasa.gov/api/area/csv/" +
    encodeURIComponent(mapKey) + "/" + v.source + "/" + bbox + "/" + v.dayRange;
  const r = await callUpstream("nasa-firms", url, {
    headers: { Accept: "text/csv" },
  }, fetchImpl, "NASA FIRMS", "MTI6_NASA_FIRMS_MAP_KEY");
  if (r.error) return r.error;
  let text = null;
  try { text = await r.res.text(); } catch { text = null; }
  const summary = r.res.ok ? summarizeFirmsCsv(text) : null;
  if (!summary) {
    return fail("nasa-firms", "UPSTREAM_ERROR",
      "NASA FIRMS returned an unexpected response; no detection count is invented. If this persists, re-copy MTI6_NASA_FIRMS_MAP_KEY into Netlify.", 502);
  }
  return envelope(true, "nasa-firms", {
    source: v.source,
    dayRange: v.dayRange,
    bbox: { west: v.west, south: v.south, east: v.east, north: v.north },
    detections: summary.detections,
    latestAcquisition: summary.latestAcquisition,
    satellites: summary.satellites,
    note: "NASA FIRMS active-fire detections in the box over the day range, as reported — satellite thermal detections, not confirmed fires. Answered with zero detections means none reported in the box. The MAP_KEY never leaves the server.",
  }, null, 200);
}
