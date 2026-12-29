import { envelope, isPlainObject, unknownKey, isIntInRange, isFiniteNumber, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";
import { sanitizeChatMessages } from "./mti6-bot-security.mjs";

// MTI6 proxy — new free-API gateway legs (2026-12-16, Lane 2
// GATEWAY-ACTIONS-NEW-APIS): groq.chat, openweather.current,
// dexpaprika.token, alphavantage.quote, finnhub.quote,
// serpapi.search, guardian.search, cesium.status.
// LI.FI (lifi.quote) and OpenAQ
// (openaq.locations) already live in mti6-proxy-freequeue.mjs.
//
// Code side only: key placement in Netlify is Daniel's step.
// Each leg is wired ready-but-honest: with no key
// configured it answers NOT_CONFIGURED (503) and calls nothing
// upstream — no keyless fallback invents data, even where the
// provider offers a keyless tier (DexPaprika). Keys are read
// ONLY from Netlify env by the entry file and passed in; they
// travel only server-to-server, are never logged/echoed, and
// upstream bodies are never returned — responses are normalized
// field-by-field, unreported figures stay null (UNKNOWN, never
// zero). Read/observation only: no execution, signing, trading,
// swapping, or autonomous action exists in any leg.
//
// Env-name reconciliation (canonical ONE name per provider,
// matching src/free-api-gateway-seams.ts): the gateway reads
// MTI6_<PROVIDER>_API_KEY first and accepts the shorter queue
// alias MTI6_<PROVIDER>_KEY as a fallback (the CoinGecko
// precedent), so a key placed under either recorded name works;
// new placements should use the canonical _API_KEY name.
//   Groq          MTI6_GROQ_API_KEY          (no alias)
//   OpenWeather   MTI6_OPENWEATHER_API_KEY   alias MTI6_OPENWEATHER_KEY
//   DexPaprika    MTI6_DEXPAPRIKA_API_KEY    alias MTI6_DEXPAPRIKA_KEY
//   Alpha Vantage MTI6_ALPHA_VANTAGE_API_KEY (the name the key
//                 is stored under in Netlify; read FIRST so a
//                 stale value under an older name can never
//                 shadow it) aliases MTI6_ALPHAVANTAGE_API_KEY,
//                 MTI6_ALPHAVANTAGE_KEY
//   Guardian      MTI6_GUARDIAN_API_KEY      (no alias)
//   Cesium ion    MTI6_CESIUM_ION_TOKEN      (cesium.status is
//                 presence-only boolean; cesium.token hands the
//                 URL-restricted client token to the owner-session
//                 preview viewer only — see handleCesiumToken)
//   Finnhub       MTI6_FINNHUB_API_KEY       alias MTI6_FINNHUB_KEY
//   SerpApi       MTI6_SERPAPI_API_KEY       alias MTI6_SERPAPI_KEY
//   LI.FI         MTI6_LIFI_API_KEY          (freequeue module)
//   OpenAQ        MTI6_OPENAQ_API_KEY        alias MTI6_OPENAQ_KEY
//
// Free-tier honesty: OpenWeather uses ONLY the free current-
// weather endpoint (data/2.5/weather) — One Call is never
// called (it needs a card and bills past 1,000 calls/day).
// Alpha Vantage free is 25 requests/day and SerpApi free is
// 250 searches/month: quota exhaustion is reported as
// RATE_LIMITED, never papered over, and nothing auto-upgrades.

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
const numStr = (v) => {
  if (typeof v !== "string" || v.trim() === "") return null;
  const n = Number(v.replace(/%$/, ""));
  return Number.isFinite(n) ? n : null;
};
const headerInt = (res, name) => {
  const v = res && res.headers ? res.headers.get(name) : null;
  if (typeof v !== "string" || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

async function callJson(source, url, init, fetchImpl, providerName, envName) {
  const doFetch = fetchImpl || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await doFetch(url, { ...init, signal: controller.signal });
  } catch {
    // Static message only: some upstream URLs carry the key in
    // the query string (OpenWeather/Alpha Vantage/SerpApi/Guardian), so
    // the URL is never logged or echoed.
    return { error: fail(source, "UPSTREAM_ERROR", providerName + " could not be reached.", 502) };
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 401 || res.status === 403) {
    return { error: fail(source, "AUTH_REJECTED",
      providerName + " rejected the API key. Re-copy " + envName + " into Netlify from the provider dashboard.", 401) };
  }
  if (res.status === 402) {
    return { error: fail(source, "QUOTA",
      providerName + " free credits exhausted. Retry as the window rolls; no paid upgrade is attempted.", 402) };
  }
  if (res.status === 429) {
    const retryAfter = res.headers ? res.headers.get("retry-after") : null;
    return { error: fail(source, "RATE_LIMITED",
      providerName + " free-tier rate/quota limit reached; retry later. No paid upgrade is attempted.", 429,
      retryAfter ? { retryAfter } : undefined) };
  }
  if (res.status === 404) {
    return { error: fail(source, "NOT_FOUND", providerName + " found nothing for that request.", 404) };
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || data === null || typeof data !== "object") {
    return { error: fail(source, "UPSTREAM_ERROR",
      providerName + " returned an unexpected error; no figure is invented.", 502) };
  }
  return { data, res };
}

function validatePayload(source, action, payload, allowed) {
  if (!isPlainObject(payload)) {
    return { error: fail(source, "INVALID_REQUEST", action + " payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(allowed));
  if (bad) {
    return { error: fail(source, "INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for " + action + ".", 400) };
  }
  return {};
}

/* ---------------- Groq chat (inference/read only) ---------------- */

// Free-plan production models only. The Llama 3.x ids are kept
// for accounts that still have them; if Groq has retired one for
// the account the upstream error is reported honestly. No
// compound/tool models: no web tools, no autonomous action.
// STAR routing through Groq needs its own ruling — this leg
// existing does not authorize it.
export const GROQ_MODELS = [
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];
const GROQ_DEFAULT_MODEL = "openai/gpt-oss-20b";
const GROQ_ROLES = new Set(["user", "assistant"]); // Lane C: client system refused

/** groq.chat — one bounded chat completion. Inference only:
 *  no tools, no streaming, no function calls are accepted. */
export async function handleGroqChat(payload, apiKey, fetchImpl) {
  const v = validatePayload("groq", "groq.chat", payload, ["messages", "model", "maxTokens", "temperature"]);
  if (v.error) return v.error;
  const { messages } = payload;
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
    return fail("groq", "INVALID_REQUEST", "messages must be an array of 1 to 20 {role, content} objects.", 400);
  }
  let totalChars = 0;
  for (const m of messages) {
    if (!isPlainObject(m) || unknownKey(m, new Set(["role", "content"])) ||
        !GROQ_ROLES.has(m.role) || typeof m.content !== "string" ||
        m.content.length < 1 || m.content.length > 8000) {
      return fail("groq", "INVALID_REQUEST",
        "each message needs role user|assistant (client system refused) and content of 1 to 8000 characters.", 400);
    }
    totalChars += m.content.length;
  }
  if (totalChars > 24000) {
    return fail("groq", "INVALID_REQUEST", "messages total content must be at most 24000 characters.", 400);
  }
  const model = payload.model === undefined ? GROQ_DEFAULT_MODEL : payload.model;
  if (!GROQ_MODELS.includes(model)) {
    return fail("groq", "INVALID_REQUEST",
      "model must be one of the allowlisted free-plan models: " + GROQ_MODELS.join(", ") + ".", 400);
  }
  const maxTokens = payload.maxTokens === undefined ? 512 : payload.maxTokens;
  if (!isIntInRange(maxTokens, 1, 2048)) {
    return fail("groq", "INVALID_REQUEST", "maxTokens must be an integer from 1 to 2048.", 400);
  }
  let temperature;
  if (payload.temperature !== undefined) {
    if (!isFiniteNumber(payload.temperature) || payload.temperature < 0 || payload.temperature > 2) {
      return fail("groq", "INVALID_REQUEST", "temperature must be a number from 0 to 2.", 400);
    }
    temperature = payload.temperature;
  }
  if (!apiKey) return notConfigured("groq", "MTI6_GROQ_API_KEY", "Groq");
  const result = await callJson("groq", "https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
    body: JSON.stringify({
      model,
      messages: sanitizeChatMessages(messages, { maxMessages: 20, maxChars: 8000, maxTotal: 24000 }).messages,
      max_completion_tokens: maxTokens,
      ...(temperature !== undefined ? { temperature } : {}),
    }),
  }, fetchImpl, "Groq", "MTI6_GROQ_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  const choice = Array.isArray(d.choices) && isPlainObject(d.choices[0]) ? d.choices[0] : {};
  const message = isPlainObject(choice.message) ? choice.message : {};
  const usage = isPlainObject(d.usage) ? d.usage : {};
  const reply = str(message.content);
  if (reply === null) {
    return envelope(true, "groq", {
      state: "NO_DATA", reply: null, model: str(d.model) || model,
      note: "Groq returned no reply text; nothing is invented.",
    }, null, 200);
  }
  return envelope(true, "groq", {
    state: "REPLY",
    reply,
    model: str(d.model) || model,
    finishReason: str(choice.finish_reason),
    usage: {
      promptTokens: num(usage.prompt_tokens),
      completionTokens: num(usage.completion_tokens),
      totalTokens: num(usage.total_tokens),
    },
    rateLimit: {
      remainingRequests: headerInt(result.res, "x-ratelimit-remaining-requests"),
      remainingTokens: headerInt(result.res, "x-ratelimit-remaining-tokens"),
    },
    note: "Groq free-plan inference only — no tools, no autonomous action. This leg does not authorize STAR routing; that needs its own ruling. Null = UNKNOWN, never zero.",
  }, null, 200);
}

/* ---------------- OpenWeather current (free only) ---------------- */

/** openweather.current — free current-weather endpoint only.
 *  One Call is never called (card + pay-per-call). */
export async function handleOpenWeatherCurrent(payload, apiKey, fetchImpl) {
  const v = validatePayload("openweather", "openweather.current", payload, ["lat", "lon", "units"]);
  if (v.error) return v.error;
  const { lat, lon } = payload;
  if (!isFiniteNumber(lat) || lat < -90 || lat > 90 || !isFiniteNumber(lon) || lon < -180 || lon > 180) {
    return fail("openweather", "INVALID_REQUEST", "lat must be -90..90 and lon -180..180.", 400);
  }
  const units = payload.units === undefined ? "metric" : payload.units;
  if (!["metric", "imperial", "standard"].includes(units)) {
    return fail("openweather", "INVALID_REQUEST", "units must be metric, imperial, or standard.", 400);
  }
  if (!apiKey) return notConfigured("openweather", "MTI6_OPENWEATHER_API_KEY", "OpenWeather");
  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lon));
  url.searchParams.set("units", units);
  url.searchParams.set("appid", apiKey);
  const result = await callJson("openweather", url.toString(), {
    headers: { Accept: "application/json" },
  }, fetchImpl, "OpenWeather", "MTI6_OPENWEATHER_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  // OpenWeather reports cod as number 200 on success, string on
  // some errors; anything else is an upstream error, not weather.
  if (Number(d.cod) !== 200) {
    return fail("openweather", "UPSTREAM_ERROR",
      "OpenWeather returned an unexpected response; no weather is invented.", 502);
  }
  const main = isPlainObject(d.main) ? d.main : {};
  const wind = isPlainObject(d.wind) ? d.wind : {};
  const sys = isPlainObject(d.sys) ? d.sys : {};
  const cond = Array.isArray(d.weather) && isPlainObject(d.weather[0]) ? d.weather[0] : {};
  const iso = (epoch) => (num(epoch) !== null ? new Date(epoch * 1000).toISOString() : null);
  return envelope(true, "openweather", {
    name: str(d.name),
    country: str(sys.country),
    units,
    temp: num(main.temp),
    feelsLike: num(main.feels_like),
    tempMin: num(main.temp_min),
    tempMax: num(main.temp_max),
    humidityPct: num(main.humidity),
    pressureHpa: num(main.pressure),
    windSpeed: num(wind.speed),
    windDeg: num(wind.deg),
    condition: str(cond.main),
    description: str(cond.description),
    observedAt: iso(d.dt),
    sunriseAt: iso(sys.sunrise),
    sunsetAt: iso(sys.sunset),
    note: "OpenWeather free current weather as reported (ODbL, attribution required). One Call is not used. Null = UNKNOWN, never zero.",
  }, null, 200);
}

/* ---------------- DexPaprika token (quote only) ---------------- */

const NETWORK_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;
// Per-instance 60s cache (free data may lag up to 60s): courtesy
// guard, not a global quota ledger. Truth stays NOT_CONNECTED
// until a key is placed and one dated call succeeds.
const dexCache = new Map();
const TOKEN_ADDRESS_RE = /^(0x[0-9a-fA-F]{40}|[A-Za-z0-9]{32,64})$/;

/** dexpaprika.token — DEX token price observation only.
 *  Free host api.dexpaprika.com (never api-pro); the key is the
 *  entire Authorization header value, per DexPaprika docs.
 *  Keyless access exists upstream but is NOT used: no key,
 *  NOT_CONFIGURED, nothing called. */
export async function handleDexPaprikaToken(payload, apiKey, fetchImpl) {
  const v = validatePayload("dexpaprika", "dexpaprika.token", payload, ["network", "tokenAddress"]);
  if (v.error) return v.error;
  const { network, tokenAddress } = payload;
  if (typeof network !== "string" || !NETWORK_RE.test(network)) {
    return fail("dexpaprika", "INVALID_REQUEST", "network must be a lowercase network id (e.g. ethereum, solana, base).", 400);
  }
  if (typeof tokenAddress !== "string" || !TOKEN_ADDRESS_RE.test(tokenAddress)) {
    return fail("dexpaprika", "INVALID_REQUEST", "tokenAddress must be a token contract/mint address.", 400);
  }
  if (!apiKey) return notConfigured("dexpaprika", "MTI6_DEXPAPRIKA_API_KEY", "DexPaprika");
  const cacheAddr = tokenAddress.startsWith("0x") ? tokenAddress.toLowerCase() : tokenAddress;
  const dexCacheKey = network + ":" + cacheAddr;
  const dexCached = dexCache.get(dexCacheKey);
  if (dexCached && Date.now() - dexCached.at < 60000) {
    return envelope(true, "dexpaprika", { ...dexCached.data, cache: "HIT",
      cacheAgeMs: Date.now() - dexCached.at }, null, 200);
  }
  const url = "https://api.dexpaprika.com/networks/" + encodeURIComponent(network) +
    "/tokens/" + encodeURIComponent(tokenAddress);
  const result = await callJson("dexpaprika", url, {
    headers: { Accept: "application/json", Authorization: apiKey },
  }, fetchImpl, "DexPaprika", "MTI6_DEXPAPRIKA_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  // Malformed 200 is UPSTREAM_ERROR, never NO_DATA (lane02): NO_DATA
  // is only a well-formed summary with absent/zero/negative price.
  if (!isPlainObject(d) || Array.isArray(d) || !isPlainObject(d.summary)) {
    return fail("dexpaprika", "UPSTREAM_ERROR", "DexPaprika returned a malformed response; no quote is invented.", 502);
  }
  // Identity mismatch: never serve another token's quote (lane02).
  const idOk = d.id === undefined || (typeof d.id === "string" &&
    (tokenAddress.startsWith("0x") ? d.id.toLowerCase() === tokenAddress.toLowerCase() : d.id === tokenAddress));
  if ((d.chain !== undefined && d.chain !== network) || !idOk) {
    return fail("dexpaprika", "UPSTREAM_ERROR", "DexPaprika response identity does not match the requested token; not served or cached.", 502);
  }
  const summary = d.summary;
  const rawPrice = num(summary.price_usd) ?? num(d.price_usd);
  // Zero/negative price is NO_DATA, never a $0 quote (lane02).
  const priceUsd = rawPrice !== null && rawPrice > 0 ? rawPrice : null;
  const posOrNull = (x) => { const n = num(x); return n !== null && n >= 0 ? n : null; };
  if (priceUsd === null) {
    const noData = {
      state: "NO_DATA", quoteOnly: true, execution: "DISABLED",
      network, tokenAddress, priceUsd: null, freshness: "DELAYED_UP_TO_60S",
      source: "DexPaprika free tier", measuredAt: new Date().toISOString(),
      cacheAgeMs: 0, cache: "MISS",
      note: "DexPaprika returned no usable price for this token; no quote is invented.",
    };
    if (dexCache.size >= 500) dexCache.delete(dexCache.keys().next().value);
    dexCache.set(dexCacheKey, { at: Date.now(), data: noData });
    return envelope(true, "dexpaprika", noData, null, 200);
  }
  const quote = {
    state: "QUOTE", quoteOnly: true, execution: "DISABLED", freshness: "DELAYED_UP_TO_60S",
    source: "DexPaprika free tier", measuredAt: new Date().toISOString(),
    cacheAgeMs: 0, cache: "MISS",
    network: str(d.chain) || network,
    tokenAddress: str(d.id) || tokenAddress,
    name: str(d.name),
    symbol: str(d.symbol),
    priceUsd,
    liquidityUsd: posOrNull(summary.liquidity_usd),
    volumeUsd24h: posOrNull(summary.volume_usd_24h) ?? posOrNull(summary["24h"] && summary["24h"].volume_usd),
    fdvUsd: posOrNull(summary.fdv) ?? posOrNull(d.fdv),
    note: "DexPaprika free-tier DEX observation only (data may lag up to 60s; non-commercial) — a quote is an observation, never a swap or trade. Null = UNKNOWN, never zero.",
  };
  if (dexCache.size >= 500) dexCache.delete(dexCache.keys().next().value);
  dexCache.set(dexCacheKey, { at: Date.now(), data: quote });
  return envelope(true, "dexpaprika", quote, null, 200);
}

/* ---------------- Alpha Vantage quote (quote only) ---------------- */

const AV_SYMBOL_RE = /^[A-Z0-9][A-Z0-9._-]{0,19}$/;

/** alphavantage.quote — GLOBAL_QUOTE observation only.
 *  Free tier is 25 requests/day: Alpha Vantage signals quota
 *  with a 200 + Note/Information body, reported RATE_LIMITED. */
export async function handleAlphaVantageQuote(payload, apiKey, fetchImpl) {
  const v = validatePayload("alphavantage", "alphavantage.quote", payload, ["symbol"]);
  if (v.error) return v.error;
  const symbol = typeof payload.symbol === "string" ? payload.symbol.trim().toUpperCase() : "";
  if (!AV_SYMBOL_RE.test(symbol)) {
    return fail("alphavantage", "INVALID_REQUEST", "symbol must be a ticker symbol (e.g. IBM).", 400);
  }
  if (!apiKey) return notConfigured("alphavantage", "MTI6_ALPHA_VANTAGE_API_KEY", "Alpha Vantage");
  const url = new URL("https://www.alphavantage.co/query");
  url.searchParams.set("function", "GLOBAL_QUOTE");
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("apikey", apiKey);
  const result = await callJson("alphavantage", url.toString(), {
    headers: { Accept: "application/json" },
  }, fetchImpl, "Alpha Vantage", "MTI6_ALPHA_VANTAGE_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  if (str(d.Note) || str(d.Information)) {
    return fail("alphavantage", "RATE_LIMITED",
      "Alpha Vantage free-tier quota reached (25 requests/day). Cache and retry tomorrow; no paid upgrade is attempted.", 429);
  }
  if (str(d["Error Message"])) {
    return fail("alphavantage", "NOT_FOUND", "Alpha Vantage found nothing for that symbol.", 404);
  }
  const q = isPlainObject(d["Global Quote"]) ? d["Global Quote"] : {};
  const price = numStr(q["05. price"]);
  if (price === null) {
    return envelope(true, "alphavantage", {
      state: "NO_DATA", quoteOnly: true, execution: "DISABLED",
      symbol, price: null,
      note: "Alpha Vantage returned no usable quote for this symbol; no price is invented.",
    }, null, 200);
  }
  return envelope(true, "alphavantage", {
    state: "QUOTE", quoteOnly: true, execution: "DISABLED",
    symbol: str(q["01. symbol"]) || symbol,
    open: numStr(q["02. open"]),
    high: numStr(q["03. high"]),
    low: numStr(q["04. low"]),
    price,
    volume: numStr(q["06. volume"]),
    latestTradingDay: str(q["07. latest trading day"]),
    previousClose: numStr(q["08. previous close"]),
    change: numStr(q["09. change"]),
    changePercent: numStr(q["10. change percent"]),
    note: "Alpha Vantage free-tier quote observation only (25 requests/day; personal non-commercial) — never a trade. Null = UNKNOWN, never zero.",
  }, null, 200);
}

/* ---------------- Finnhub quote (quote only) ---------------- */

const FINNHUB_SYMBOL_RE = /^\^?[A-Z0-9][A-Z0-9._:-]{0,19}$/;

/** finnhub.quote — US stock quote observation only. Finnhub
 *  answers unknown symbols with all-zero fields; that is
 *  NO_DATA here, never a $0 price. */
export async function handleFinnhubQuote(payload, apiKey, fetchImpl) {
  const v = validatePayload("finnhub", "finnhub.quote", payload, ["symbol"]);
  if (v.error) return v.error;
  const symbol = typeof payload.symbol === "string" ? payload.symbol.trim().toUpperCase() : "";
  if (!FINNHUB_SYMBOL_RE.test(symbol)) {
    return fail("finnhub", "INVALID_REQUEST", "symbol must be a ticker symbol (e.g. AAPL).", 400);
  }
  if (!apiKey) return notConfigured("finnhub", "MTI6_FINNHUB_API_KEY", "Finnhub");
  const url = new URL("https://finnhub.io/api/v1/quote");
  url.searchParams.set("symbol", symbol);
  const result = await callJson("finnhub", url.toString(), {
    headers: { Accept: "application/json", "X-Finnhub-Token": apiKey },
  }, fetchImpl, "Finnhub", "MTI6_FINNHUB_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  const current = num(d.c);
  const timestamp = num(d.t);
  if (current === null || (current === 0 && (timestamp === null || timestamp === 0))) {
    return envelope(true, "finnhub", {
      state: "NO_DATA", quoteOnly: true, execution: "DISABLED",
      symbol, price: null,
      note: "Finnhub returned no usable quote for this symbol; no price is invented (an all-zero upstream row is NO_DATA, never $0).",
    }, null, 200);
  }
  return envelope(true, "finnhub", {
    state: "QUOTE", quoteOnly: true, execution: "DISABLED",
    symbol,
    price: current,
    change: num(d.d),
    changePercent: num(d.dp),
    high: num(d.h),
    low: num(d.l),
    open: num(d.o),
    previousClose: num(d.pc),
    quotedAt: timestamp !== null && timestamp > 0 ? new Date(timestamp * 1000).toISOString() : null,
    note: "Finnhub free-tier quote observation only (personal use) — never a trade. Null = UNKNOWN, never zero.",
  }, null, 200);
}

/* ---------------- SerpApi search (read only) ---------------- */

const SERPAPI_ENGINES = new Set(["google", "bing", "duckduckgo"]);

/** serpapi.search — structured SERP read only. Free tier is
 *  250 searches/month, 50/hour: quota is a hard stop reported
 *  as RATE_LIMITED. SerpApi can carry an error key inside a
 *  200; a no-results error is NO_DATA, never invented results. */
export async function handleSerpApiSearch(payload, apiKey, fetchImpl) {
  const v = validatePayload("serpapi", "serpapi.search", payload, ["q", "engine", "num"]);
  if (v.error) return v.error;
  const q = typeof payload.q === "string" ? payload.q.trim() : "";
  if (q.length < 1 || q.length > 300) {
    return fail("serpapi", "INVALID_REQUEST", "q must be a search query of 1 to 300 characters.", 400);
  }
  const engine = payload.engine === undefined ? "google" : payload.engine;
  if (!SERPAPI_ENGINES.has(engine)) {
    return fail("serpapi", "INVALID_REQUEST", "engine must be google, bing, or duckduckgo.", 400);
  }
  const numResults = payload.num === undefined ? 10 : payload.num;
  if (!isIntInRange(numResults, 1, 10)) {
    return fail("serpapi", "INVALID_REQUEST", "num must be an integer from 1 to 10.", 400);
  }
  if (!apiKey) return notConfigured("serpapi", "MTI6_SERPAPI_API_KEY", "SerpApi");
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", engine);
  url.searchParams.set("q", q);
  url.searchParams.set("num", String(numResults));
  url.searchParams.set("api_key", apiKey);
  const result = await callJson("serpapi", url.toString(), {
    headers: { Accept: "application/json" },
  }, fetchImpl, "SerpApi", "MTI6_SERPAPI_API_KEY");
  if (result.error) return result.error;
  const d = result.data;
  const upstreamError = str(d.error);
  if (upstreamError) {
    if (/run out|quota|limit|exceeded/i.test(upstreamError)) {
      return fail("serpapi", "RATE_LIMITED",
        "SerpApi free-tier quota reached (250 searches/month, 50/hour). Cache and retry later; no paid upgrade is attempted.", 429);
    }
    if (/no results|hasn'?t returned any results|did not match/i.test(upstreamError)) {
      return envelope(true, "serpapi", {
        state: "NO_DATA", engine, q, results: [],
        note: "SerpApi reported no results for this query; none are invented.",
      }, null, 200);
    }
    return fail("serpapi", "UPSTREAM_ERROR",
      "SerpApi returned an unexpected error; no results are invented.", 502);
  }
  const rows = Array.isArray(d.organic_results)
    ? d.organic_results.filter(isPlainObject).slice(0, 10).map((r) => ({
        position: num(r.position),
        title: str(r.title),
        link: str(r.link),
        snippet: str(r.snippet),
        source: str(r.source),
      }))
    : [];
  const info = isPlainObject(d.search_information) ? d.search_information : {};
  return envelope(true, "serpapi", {
    state: rows.length > 0 ? "RESULTS" : "NO_DATA",
    engine,
    q,
    reportedTotalResults: num(info.total_results),
    results: rows,
    note: "SerpApi free-tier SERP read only (250 searches/month, 50/hour; cache, quota is a hard stop). Answered-but-empty means no organic results returned. Null = UNKNOWN, never zero.",
  }, null, 200);
}

/* ---------------- Guardian search (read only) ---------------- */

const GUARDIAN_SECTION_RE = /^[a-z0-9][a-z0-9/-]{0,63}$/;
const GUARDIAN_ORDER_BY = new Set(["newest", "oldest", "relevance"]);

/** guardian.search — Guardian Open Platform headline search
 *  observation only. Fixed HTTPS upstream; the key travels only
 *  in the server-to-server api-key query parameter (the shape
 *  the provider requires) and is never logged or echoed.
 *  Results are normalized field-by-field; only Guardian article
 *  URLs on www.theguardian.com are returned. */
export async function handleGuardianSearch(payload, apiKey, fetchImpl) {
  const v = validatePayload("guardian", "guardian.search", payload,
    ["q", "section", "pageSize", "orderBy"]);
  if (v.error) return v.error;
  const q = payload.q === undefined ? null
    : typeof payload.q === "string" ? payload.q.trim() : "";
  if (q !== null && (q.length < 1 || q.length > 200)) {
    return fail("guardian", "INVALID_REQUEST",
      "q must be a search query of 1 to 200 characters.", 400);
  }
  const section = payload.section === undefined ? null : payload.section;
  if (section !== null &&
      (typeof section !== "string" || !GUARDIAN_SECTION_RE.test(section))) {
    return fail("guardian", "INVALID_REQUEST",
      "section must be a Guardian section id (e.g. world, technology).", 400);
  }
  const pageSize = payload.pageSize === undefined ? 10 : payload.pageSize;
  if (!isIntInRange(pageSize, 1, 20)) {
    return fail("guardian", "INVALID_REQUEST",
      "pageSize must be an integer from 1 to 20.", 400);
  }
  const orderBy = payload.orderBy === undefined ? "newest" : payload.orderBy;
  if (!GUARDIAN_ORDER_BY.has(orderBy)) {
    return fail("guardian", "INVALID_REQUEST",
      "orderBy must be newest, oldest, or relevance.", 400);
  }
  if (!apiKey) return notConfigured("guardian", "MTI6_GUARDIAN_API_KEY", "Guardian");
  const url = new URL("https://content.guardianapis.com/search");
  url.searchParams.set("api-key", apiKey);
  url.searchParams.set("format", "json");
  url.searchParams.set("page-size", String(pageSize));
  url.searchParams.set("order-by", orderBy);
  if (q !== null) url.searchParams.set("q", q);
  if (section !== null) url.searchParams.set("section", section);
  const result = await callJson("guardian", url.toString(), {
    headers: { Accept: "application/json" },
  }, fetchImpl, "Guardian", "MTI6_GUARDIAN_API_KEY");
  if (result.error) return result.error;
  const resp = isPlainObject(result.data.response) ? result.data.response : null;
  if (resp === null || resp.status !== "ok" || !Array.isArray(resp.results)) {
    return fail("guardian", "UPSTREAM_ERROR",
      "Guardian returned an unexpected response; no headlines are invented.", 502);
  }
  const articleUrl = (raw) => {
    if (typeof raw !== "string") return null;
    try {
      const u = new URL(raw);
      return u.protocol === "https:" && u.hostname === "www.theguardian.com"
        ? u.toString() : null;
    } catch { return null; }
  };
  const results = resp.results.filter(isPlainObject).slice(0, 20).map((r) => ({
    id: str(r.id),
    sectionId: str(r.sectionId),
    sectionName: str(r.sectionName),
    publishedAt: str(r.webPublicationDate),
    title: str(r.webTitle),
    url: articleUrl(r.webUrl),
  }));
  return envelope(true, "guardian", {
    state: results.length > 0 ? "RESULTS" : "NO_DATA",
    q, section, orderBy, pageSize,
    total: num(resp.total),
    currentPage: num(resp.currentPage),
    pages: num(resp.pages),
    results,
    note: "Guardian Open Platform headline observation only via the MTI6 gateway; the key stays server-side. Answered-but-empty means no matching headlines returned. Null = UNKNOWN, never zero.",
  }, null, 200);
}

/* ---------------- Cesium ion status (presence only) ---------------- */

/** cesium.status — reports ONLY whether MTI6_CESIUM_ION_TOKEN is
 *  present in the server env. The dispatcher passes a boolean;
 *  the token value never enters this handler, is never returned,
 *  and no upstream call is made. Presence is not connected: the
 *  ion leg stays NOT_CONNECTED until a dated measured load test.
 *  This status does not hand the token to the browser viewer. */
export async function handleCesiumStatus(payload, tokenPresent) {
  const v = validatePayload("cesium", "cesium.status", payload, []);
  if (v.error) return v.error;
  const configured = tokenPresent === true;
  return envelope(true, "cesium", {
    state: configured ? "CONFIGURED_PRESENCE_ONLY" : "NOT_CONFIGURED",
    configured,
    connection: "NOT_CONNECTED",
    probedByThisCall: false,
    envName: "MTI6_CESIUM_ION_TOKEN",
    note: configured
      ? "Cesium ion token is present in the server env (presence only, value never returned). Presence is not connected: NOT_CONNECTED until a dated measured load test."
      : "No Cesium ion token is configured on the server yet (Netlify MTI6_CESIUM_ION_TOKEN). Status leg is wired; token placement is pending.",
  }, null, 200);
}

/* ------------- Cesium ion token hand-off (preview only) ------------- */

/** cesium.token — Cesium ion access tokens are CLIENT tokens by
 *  design: the viewer must present one, and this token is
 *  URL-restricted to the Deploy Preview origin (stored in Netlify
 *  2026-12-24; editing the restriction would regenerate it, so it
 *  was left as-is). The dispatcher only calls this after a valid
 *  owner session (same gate as browser.fetch) AND only in the
 *  deploy-preview context, so the value reaches Daniel's unlocked
 *  preview viewer and nowhere else. Any other context refuses:
 *  on production/branch origins Cesium itself would reject this
 *  token, and a fresh token/restriction is an owner step there.
 *  Handing over the token is NOT a connection test: connection
 *  stays NOT_CONNECTED until a dated measured tiles load. */
export async function handleCesiumToken(payload, token, deployContext) {
  const v = validatePayload("cesium", "cesium.token", payload, []);
  if (v.error) return v.error;
  if (typeof token !== "string" || token.trim().length === 0) {
    return fail("cesium", "NOT_CONFIGURED",
      "No Cesium ion token is configured on the server yet (Netlify MTI6_CESIUM_ION_TOKEN). Token leg is wired; token placement is pending.",
      503);
  }
  if (deployContext !== "deploy-preview") {
    return fail("cesium", "PREVIEW_ONLY",
      "The stored Cesium ion token is URL-restricted to the Deploy Preview origin, so it is only handed to the preview viewer. This context (" +
      (typeof deployContext === "string" && deployContext ? deployContext : "UNKNOWN") +
      ") needs its own token/restriction before ion loads here; free layers still work.",
      403);
  }
  return envelope(true, "cesium", {
    state: "TOKEN_HANDED_TO_OWNER_PREVIEW",
    token: token.trim(),
    restriction: "URL_RESTRICTED_DEPLOY_PREVIEW_ONLY",
    connection: "NOT_CONNECTED",
    probedByThisCall: false,
    envName: "MTI6_CESIUM_ION_TOKEN",
    note: "Owner-session preview hand-off of the URL-restricted Cesium ion client token for the 3D viewer. This is not a connection test: NOT_CONNECTED until a dated measured tiles load in preview.",
  }, null, 200);
}

/* ------------- Eden AI + Ollama model catalogs (read only) ------------- */
// Keys stored in Netlify 2026-12-24 (MTI6_EDENAI_API_KEY,
// MTI6_OLLAMA_API_KEY) had no gateway leg until this census wire.
// Catalog reads only: no inference call is made, so no credits are
// spent and STAR routing is NOT authorized by these legs existing.
// DeepSeek is revoked/excluded: any deepseek* model id returned by
// an upstream catalog is filtered out, never listed or routed.

const modelNames = (rows, fields) => rows.filter(isPlainObject)
  .map((r) => fields.map((f) => str(r[f])).find(Boolean) ?? null)
  .filter((n) => n !== null && !/deepseek/i.test(n));

/** edenai.models — Eden AI v3 model catalog observation. The
 *  catalog may answer without auth, so a 200 proves the catalog
 *  answered, NOT that the stored key is valid: keyProven stays
 *  false and the leg stays KEY_STORED until a dated measured
 *  authenticated call. Key travels only in the Bearer header. */
export async function handleEdenAiModels(payload, apiKey, fetchImpl) {
  const v = validatePayload("edenai", "edenai.models", payload, ["limit"]);
  if (v.error) return v.error;
  const limit = payload.limit === undefined ? 20 : payload.limit;
  if (!isIntInRange(limit, 1, 50)) {
    return fail("edenai", "INVALID_REQUEST",
      "limit must be an integer from 1 to 50.", 400);
  }
  if (!apiKey) return notConfigured("edenai", "MTI6_EDENAI_API_KEY", "Eden AI");
  const result = await callJson("edenai", "https://api.edenai.run/v3/models", {
    headers: { Accept: "application/json", Authorization: "Bearer " + apiKey },
  }, fetchImpl, "Eden AI", "MTI6_EDENAI_API_KEY");
  if (result.error) return result.error;
  const rows = Array.isArray(result.data.data) ? result.data.data
    : Array.isArray(result.data.models) ? result.data.models : null;
  if (rows === null) {
    return fail("edenai", "UPSTREAM_ERROR",
      "Eden AI returned an unexpected catalog shape; no models are invented.", 502);
  }
  const names = modelNames(rows, ["id", "name", "model"]);
  return envelope(true, "edenai", {
    state: names.length > 0 ? "RESULTS" : "NO_DATA",
    total: names.length,
    models: names.slice(0, limit),
    keyProven: false,
    connection: "KEY_STORED_NOT_TESTED",
    note: "Eden AI catalog observation only; no inference, no credits spent, STAR routing not authorized. Catalog may answer keyless, so this does not prove the stored key. DeepSeek models are excluded.",
  }, null, 200);
}

/** ollama.models — Ollama Cloud model list (GET ollama.com/api/tags,
 *  Bearer key). Unlike Eden, this endpoint requires the key, so a
 *  measured 200 with model rows is connection evidence for the
 *  stored key; until that dated probe runs the leg is KEY_STORED.
 *  No inference call, no credits spent. */
export async function handleOllamaModels(payload, apiKey, fetchImpl) {
  const v = validatePayload("ollama", "ollama.models", payload, ["limit"]);
  if (v.error) return v.error;
  const limit = payload.limit === undefined ? 20 : payload.limit;
  if (!isIntInRange(limit, 1, 50)) {
    return fail("ollama", "INVALID_REQUEST",
      "limit must be an integer from 1 to 50.", 400);
  }
  if (!apiKey) return notConfigured("ollama", "MTI6_OLLAMA_API_KEY", "Ollama");
  const result = await callJson("ollama", "https://ollama.com/api/tags", {
    headers: { Accept: "application/json", Authorization: "Bearer " + apiKey },
  }, fetchImpl, "Ollama", "MTI6_OLLAMA_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.models)) {
    return fail("ollama", "UPSTREAM_ERROR",
      "Ollama returned an unexpected model-list shape; no models are invented.", 502);
  }
  const names = modelNames(result.data.models, ["name", "model"]);
  return envelope(true, "ollama", {
    state: names.length > 0 ? "RESULTS" : "NO_DATA",
    total: names.length,
    models: names.slice(0, limit),
    keyProven: names.length > 0,
    connection: "KEY_STORED_NOT_TESTED",
    note: "Ollama Cloud model-list observation only; no inference, no credits spent, STAR routing not authorized. A dated measured 200 here is the connection test for the stored key. DeepSeek models are excluded.",
  }, null, 200);
}

/** huggingface.models — Hugging Face Inference Providers
 *  OpenAI-compatible model catalog (GET router.huggingface.co
 *  /v1/models, Bearer token from MTI6_HUGGINGFACE_API_KEY,
 *  stored in Netlify 2026-12-28 from Daniel's existing
 *  Danieljrich169@gmail.com account). Catalog observation
 *  only: NO inference call, no credits spent, STAR routing
 *  NOT authorized. The catalog may answer a subset keyless,
 *  so a 200 proves the catalog answered, NOT the token:
 *  keyProven stays false and the leg stays KEY_STORED until
 *  a dated authenticated probe. DeepSeek models excluded. */
export async function handleHuggingFaceModels(payload, apiKey, fetchImpl) {
  const v = validatePayload("huggingface", "huggingface.models", payload, ["limit"]);
  if (v.error) return v.error;
  const limit = payload.limit === undefined ? 20 : payload.limit;
  if (!isIntInRange(limit, 1, 50)) {
    return fail("huggingface", "INVALID_REQUEST",
      "limit must be an integer from 1 to 50.", 400);
  }
  if (!apiKey) return notConfigured("huggingface", "MTI6_HUGGINGFACE_API_KEY", "Hugging Face");
  const result = await callJson("huggingface", "https://router.huggingface.co/v1/models", {
    headers: { Accept: "application/json", Authorization: "Bearer " + apiKey },
  }, fetchImpl, "Hugging Face", "MTI6_HUGGINGFACE_API_KEY");
  if (result.error) return result.error;
  const rows = Array.isArray(result.data.data) ? result.data.data
    : Array.isArray(result.data.models) ? result.data.models : null;
  if (rows === null) {
    return fail("huggingface", "UPSTREAM_ERROR",
      "Hugging Face returned an unexpected catalog shape; no models are invented.", 502);
  }
  const names = modelNames(rows, ["id", "name", "model"]);
  return envelope(true, "huggingface", {
    state: names.length > 0 ? "RESULTS" : "NO_DATA",
    total: names.length,
    models: names.slice(0, limit),
    keyProven: false,
    connection: "KEY_STORED_NOT_TESTED",
    note: "Hugging Face Inference Providers catalog observation only; no inference, no credits spent, STAR routing not authorized. Catalog may answer keyless, so this does not prove the stored token. DeepSeek models are excluded.",
  }, null, 200);
}

/* ---- Dec 26 next batch: NYT/OpenChargeMap/NREL/NPS/GNews/FRED ----
 * Endpoints + auth shape verified from the paste-box TEST LIVE
 * definitions in src/api-keys.ts (same official read-only URLs).
 * No key yet for any of these: NOT_CONFIGURED, nothing called,
 * NOT_CONNECTED until signup + key placement + dated measured
 * probe. Placement per docs/APIS-TO-GET-2026-12-26.md is app box
 * by default (FRED app box added Dec 26); the gateway leg reads
 * the Netlify env NAME only if Daniel chooses Netlify instead —
 * one home per key, not both. 429 = RATE_LIMITED hard stop. */
const httpsUrl = (raw) => {
  if (typeof raw !== "string") return null;
  try { const u = new URL(raw); return u.protocol === "https:" ? u.toString() : null; }
  catch { return null; }
};
const limitOf = (payload, dflt, max) =>
  payload.limit === undefined ? dflt : payload.limit;
const badLimit = (limit, max) => !isIntInRange(limit, 1, max);

/** nyt.topStories — NYT Top Stories headline observation. */
const NYT_SECTIONS = new Set(["home","world","us","politics","business","technology","science","health","arts","books","movies","sports","travel","food","opinion"]);
export async function handleNytTopStories(payload, apiKey, fetchImpl) {
  const v = validatePayload("nyt", "nyt.topStories", payload, ["section", "limit"]);
  if (v.error) return v.error;
  const section = payload.section === undefined ? "home" : payload.section;
  if (!NYT_SECTIONS.has(section)) return fail("nyt", "INVALID_REQUEST", "section must be a NYT Top Stories section id (e.g. home, world).", 400);
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("nyt", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  if (!apiKey) return notConfigured("nyt", "MTI6_NYT_API_KEY", "NYT");
  const url = new URL("https://api.nytimes.com/svc/topstories/v2/" + section + ".json");
  url.searchParams.set("api-key", apiKey);
  const result = await callJson("nyt", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "NYT", "MTI6_NYT_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.results)) return fail("nyt", "UPSTREAM_ERROR", "NYT returned an unexpected response; no headlines are invented.", 502);
  const results = result.data.results.filter(isPlainObject).slice(0, limit).map((r) => ({
    title: str(r.title), section: str(r.section), publishedAt: str(r.published_date), url: httpsUrl(r.url),
  }));
  return envelope(true, "nyt", { state: results.length ? "RESULTS" : "NO_DATA", section, connection: "NOT_CONNECTED", results,
    note: "NYT Top Stories headline observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}

/** openchargemap.poi — EV charging point observation. */
export async function handleOpenChargeMapPoi(payload, apiKey, fetchImpl) {
  const v = validatePayload("openchargemap", "openchargemap.poi", payload, ["limit", "countryCode"]);
  if (v.error) return v.error;
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("openchargemap", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  const countryCode = payload.countryCode === undefined ? null : payload.countryCode;
  if (countryCode !== null && (typeof countryCode !== "string" || !/^[A-Z]{2}$/.test(countryCode)))
    return fail("openchargemap", "INVALID_REQUEST", "countryCode must be a 2-letter uppercase code (e.g. US).", 400);
  if (!apiKey) return notConfigured("openchargemap", "MTI6_OPENCHARGEMAP_API_KEY", "OpenChargeMap");
  const url = new URL("https://api.openchargemap.io/v3/poi/");
  url.searchParams.set("output", "json");
  url.searchParams.set("maxresults", String(limit));
  if (countryCode) url.searchParams.set("countrycode", countryCode);
  url.searchParams.set("key", apiKey);
  const result = await callJson("openchargemap", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "OpenChargeMap", "MTI6_OPENCHARGEMAP_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data)) return fail("openchargemap", "UPSTREAM_ERROR", "OpenChargeMap returned an unexpected response; no charging points are invented.", 502);
  const results = result.data.filter(isPlainObject).slice(0, limit).map((r) => {
    const a = isPlainObject(r.AddressInfo) ? r.AddressInfo : {};
    return { id: num(r.ID), title: str(a.Title), town: str(a.Town), points: num(r.NumberOfPoints),
      lat: num(a.Latitude), lon: num(a.Longitude) };
  });
  return envelope(true, "openchargemap", { state: results.length ? "RESULTS" : "NO_DATA", countryCode, connection: "NOT_CONNECTED", results,
    note: "OpenChargeMap EV charging point observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}

/** nrel.stations — NREL/NLR alternative-fuel station observation. */
export async function handleNrelStations(payload, apiKey, fetchImpl) {
  const v = validatePayload("nrel", "nrel.stations", payload, ["limit"]);
  if (v.error) return v.error;
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("nrel", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  if (!apiKey) return notConfigured("nrel", "MTI6_NREL_API_KEY", "NREL");
  const url = new URL("https://developer.nrel.gov/api/alt-fuel-stations/v1.json");
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("api_key", apiKey);
  const result = await callJson("nrel", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "NREL", "MTI6_NREL_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.fuel_stations)) return fail("nrel", "UPSTREAM_ERROR", "NREL returned an unexpected response; no stations are invented.", 502);
  const results = result.data.fuel_stations.filter(isPlainObject).slice(0, limit).map((r) => ({
    name: str(r.station_name), city: str(r.city), state: str(r.state), fuelType: str(r.fuel_type_code),
  }));
  return envelope(true, "nrel", { state: results.length ? "RESULTS" : "NO_DATA", total: num(result.data.total_results), connection: "NOT_CONNECTED", results,
    note: "NREL/NLR alt-fuel station observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}

/** nps.parks — National Park Service park observation. */
export async function handleNpsParks(payload, apiKey, fetchImpl) {
  const v = validatePayload("nps", "nps.parks", payload, ["limit", "q"]);
  if (v.error) return v.error;
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("nps", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  const q = payload.q === undefined ? null : typeof payload.q === "string" ? payload.q.trim() : "";
  if (q !== null && (q.length < 1 || q.length > 100)) return fail("nps", "INVALID_REQUEST", "q must be 1 to 100 characters.", 400);
  if (!apiKey) return notConfigured("nps", "MTI6_NPS_API_KEY", "NPS");
  const url = new URL("https://developer.nps.gov/api/v1/parks");
  url.searchParams.set("limit", String(limit));
  if (q !== null) url.searchParams.set("q", q);
  url.searchParams.set("api_key", apiKey);
  const result = await callJson("nps", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "NPS", "MTI6_NPS_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.data)) return fail("nps", "UPSTREAM_ERROR", "NPS returned an unexpected response; no parks are invented.", 502);
  const results = result.data.data.filter(isPlainObject).slice(0, limit).map((r) => ({
    name: str(r.fullName), parkCode: str(r.parkCode), states: str(r.states), url: httpsUrl(r.url),
  }));
  return envelope(true, "nps", { state: results.length ? "RESULTS" : "NO_DATA", total: numStr(result.data.total), connection: "NOT_CONNECTED", results,
    note: "NPS park observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}

/** gnews.topHeadlines — GNews headline observation (free ~100/day). */
const GNEWS_CATEGORIES = new Set(["general","world","nation","business","technology","entertainment","sports","science","health"]);
export async function handleGNewsTopHeadlines(payload, apiKey, fetchImpl) {
  const v = validatePayload("gnews", "gnews.topHeadlines", payload, ["category", "lang", "limit"]);
  if (v.error) return v.error;
  const category = payload.category === undefined ? "general" : payload.category;
  if (!GNEWS_CATEGORIES.has(category)) return fail("gnews", "INVALID_REQUEST", "category must be a GNews category (e.g. general, world).", 400);
  const lang = payload.lang === undefined ? "en" : payload.lang;
  if (typeof lang !== "string" || !/^[a-z]{2}$/.test(lang)) return fail("gnews", "INVALID_REQUEST", "lang must be a 2-letter lowercase code (e.g. en).", 400);
  const limit = limitOf(payload, 10, 10);
  if (badLimit(limit, 10)) return fail("gnews", "INVALID_REQUEST", "limit must be an integer from 1 to 10 (free tier).", 400);
  if (!apiKey) return notConfigured("gnews", "MTI6_GNEWS_API_KEY", "GNews");
  const url = new URL("https://gnews.io/api/v4/top-headlines");
  url.searchParams.set("category", category);
  url.searchParams.set("lang", lang);
  url.searchParams.set("max", String(limit));
  url.searchParams.set("apikey", apiKey);
  const result = await callJson("gnews", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "GNews", "MTI6_GNEWS_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.articles)) return fail("gnews", "UPSTREAM_ERROR", "GNews returned an unexpected response; no headlines are invented.", 502);
  const results = result.data.articles.filter(isPlainObject).slice(0, limit).map((r) => ({
    title: str(r.title), publishedAt: str(r.publishedAt), url: httpsUrl(r.url),
    source: isPlainObject(r.source) ? str(r.source.name) : null,
  }));
  return envelope(true, "gnews", { state: results.length ? "RESULTS" : "NO_DATA", category, lang, total: num(result.data.totalArticles), connection: "NOT_CONNECTED", results,
    note: "GNews headline observation only (free tier ~100/day, 429 hard stop); NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}

/** fred.series — FRED economic series metadata observation. */
export async function handleFredSeries(payload, apiKey, fetchImpl) {
  const v = validatePayload("fred", "fred.series", payload, ["seriesId"]);
  if (v.error) return v.error;
  const seriesId = typeof payload.seriesId === "string" ? payload.seriesId.trim().toUpperCase() : "";
  if (!/^[A-Z0-9][A-Z0-9._-]{0,63}$/.test(seriesId)) return fail("fred", "INVALID_REQUEST", "seriesId must be a FRED series id (e.g. GDP).", 400);
  if (!apiKey) return notConfigured("fred", "MTI6_FRED_API_KEY", "FRED");
  const url = new URL("https://api.stlouisfed.org/fred/series");
  url.searchParams.set("series_id", seriesId);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("file_type", "json");
  const result = await callJson("fred", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "FRED", "MTI6_FRED_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.seriess)) return fail("fred", "UPSTREAM_ERROR", "FRED returned an unexpected response; no series is invented.", 502);
  const results = result.data.seriess.filter(isPlainObject).slice(0, 5).map((r) => ({
    id: str(r.id), title: str(r.title), units: str(r.units), frequency: str(r.frequency),
    lastUpdated: str(r.last_updated),
  }));
  return envelope(true, "fred", { state: results.length ? "RESULTS" : "NO_DATA", seriesId, connection: "NOT_CONNECTED", results,
    note: "FRED series metadata observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}

/* ---- Dec 26 get-next batch: EIA/RIDB/Congress/CourtListener/USDA/Census ----
 * Free email-only-or-stop signups, paste boxes already in
 * src/api-keys.ts with these exact official read-only endpoints.
 * No key yet: NOT_CONFIGURED, nothing called, NOT_CONNECTED until
 * signup + key placement + dated measured probe. App box default;
 * Netlify env NAME read only if Daniel chooses Netlify (one home).
 * Hard ones skipped to next: YouTube (Google project), AirLabs
 * (waitlist), GeoNames (username), TwelveData/N2YO/MediaStack/
 * API-SPORTS/Mapricot/Sparcero/OpenGeocoding/USAJobs/VA (next). */
export async function handleEiaPrices(payload, apiKey, fetchImpl) {
  const v = validatePayload("eia", "eia.prices", payload, ["limit"]);
  if (v.error) return v.error;
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("eia", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  if (!apiKey) return notConfigured("eia", "MTI6_EIA_API_KEY", "EIA");
  const url = new URL("https://api.eia.gov/v2/petroleum/pri/gnd/data/");
  url.searchParams.set("frequency", "weekly"); url.searchParams.set("data[0]", "value");
  url.searchParams.set("length", String(limit)); url.searchParams.set("api_key", apiKey);
  const result = await callJson("eia", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "EIA", "MTI6_EIA_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.response?.data)) return fail("eia", "UPSTREAM_ERROR", "EIA returned an unexpected response; no prices are invented.", 502);
  const results = result.data.response.data.filter(isPlainObject).slice(0, limit).map((r) => ({
    period: str(r.period), area: str(r.areaName) || str(r.duoarea), product: str(r.productName) || str(r.product),
    value: num(r.value), units: str(r.units),
  }));
  return envelope(true, "eia", { state: results.length ? "RESULTS" : "NO_DATA", connection: "NOT_CONNECTED", results,
    note: "EIA energy price observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}
export async function handleRidbFacilities(payload, apiKey, fetchImpl) {
  const v = validatePayload("ridb", "ridb.facilities", payload, ["limit", "q"]);
  if (v.error) return v.error;
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("ridb", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  const q = payload.q === undefined ? null : typeof payload.q === "string" ? payload.q.trim() : "";
  if (q !== null && (q.length < 1 || q.length > 100)) return fail("ridb", "INVALID_REQUEST", "q must be 1 to 100 characters.", 400);
  if (!apiKey) return notConfigured("ridb", "MTI6_RIDB_API_KEY", "RIDB");
  const url = new URL("https://ridb.recreation.gov/api/v1/facilities");
  url.searchParams.set("limit", String(limit)); if (q !== null) url.searchParams.set("query", q);
  const result = await callJson("ridb", url.toString(), { headers: { Accept: "application/json", apikey: apiKey } }, fetchImpl, "RIDB", "MTI6_RIDB_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.RECDATA)) return fail("ridb", "UPSTREAM_ERROR", "RIDB returned an unexpected response; no facilities are invented.", 502);
  const results = result.data.RECDATA.filter(isPlainObject).slice(0, limit).map((r) => ({
    name: str(r.FacilityName), type: str(r.FacilityTypeDescription), lat: num(r.FacilityLatitude), lon: num(r.FacilityLongitude),
  }));
  return envelope(true, "ridb", { state: results.length ? "RESULTS" : "NO_DATA", total: num(result.data.METADATA?.RESULTS?.TOTAL_COUNT), connection: "NOT_CONNECTED", results,
    note: "RIDB recreation facility observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}
export async function handleCongressBills(payload, apiKey, fetchImpl) {
  const v = validatePayload("congress", "congress.bills", payload, ["limit"]);
  if (v.error) return v.error;
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("congress", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  if (!apiKey) return notConfigured("congress", "MTI6_CONGRESS_API_KEY", "Congress.gov");
  const url = new URL("https://api.congress.gov/v3/bill");
  url.searchParams.set("limit", String(limit)); url.searchParams.set("api_key", apiKey);
  const result = await callJson("congress", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "Congress.gov", "MTI6_CONGRESS_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.bills)) return fail("congress", "UPSTREAM_ERROR", "Congress.gov returned an unexpected response; no bills are invented.", 502);
  const results = result.data.bills.filter(isPlainObject).slice(0, limit).map((r) => ({
    title: str(r.title), congress: num(r.congress), type: str(r.type), number: str(r.number), url: httpsUrl(r.url),
  }));
  return envelope(true, "congress", { state: results.length ? "RESULTS" : "NO_DATA", connection: "NOT_CONNECTED", results,
    note: "Congress.gov bill observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}
export async function handleCourtListenerSearch(payload, apiKey, fetchImpl) {
  const v = validatePayload("courtlistener", "courtlistener.search", payload, ["q", "limit"]);
  if (v.error) return v.error;
  const q = typeof payload.q === "string" ? payload.q.trim() : "";
  if (q.length < 1 || q.length > 200) return fail("courtlistener", "INVALID_REQUEST", "q must be 1 to 200 characters.", 400);
  const limit = limitOf(payload, 10, 20);
  if (badLimit(limit, 20)) return fail("courtlistener", "INVALID_REQUEST", "limit must be an integer from 1 to 20.", 400);
  if (!apiKey) return notConfigured("courtlistener", "MTI6_COURTLISTENER_API_KEY", "CourtListener");
  const url = new URL("https://www.courtlistener.com/api/rest/v4/search/");
  url.searchParams.set("q", q); url.searchParams.set("page_size", String(limit));
  const result = await callJson("courtlistener", url.toString(), { headers: { Accept: "application/json", Authorization: "Token " + apiKey } }, fetchImpl, "CourtListener", "MTI6_COURTLISTENER_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data.results)) return fail("courtlistener", "UPSTREAM_ERROR", "CourtListener returned an unexpected response; no cases are invented.", 502);
  const results = result.data.results.filter(isPlainObject).slice(0, limit).map((r) => ({
    caseName: str(r.caseName), court: str(r.court), dateFiled: str(r.dateFiled),
  }));
  return envelope(true, "courtlistener", { state: results.length ? "RESULTS" : "NO_DATA", total: num(result.data.count), connection: "NOT_CONNECTED", results,
    note: "CourtListener public case search observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}
export async function handleUsdaCounts(payload, apiKey, fetchImpl) {
  const v = validatePayload("usda", "usda.counts", payload, ["commodity", "year"]);
  if (v.error) return v.error;
  const commodity = typeof payload.commodity === "string" ? payload.commodity.trim().toUpperCase() : "";
  if (!/^[A-Z][A-Z ]{0,39}$/.test(commodity)) return fail("usda", "INVALID_REQUEST", "commodity must be a USDA commodity name (e.g. CORN).", 400);
  const year = payload.year === undefined ? 2024 : payload.year;
  if (!isIntInRange(year, 1900, 2100)) return fail("usda", "INVALID_REQUEST", "year must be an integer from 1900 to 2100.", 400);
  if (!apiKey) return notConfigured("usda", "MTI6_USDA_QUICKSTATS_API_KEY", "USDA QuickStats");
  const url = new URL("https://quickstats.nass.usda.gov/api/get_counts/");
  url.searchParams.set("key", apiKey); url.searchParams.set("commodity_desc", commodity); url.searchParams.set("year", String(year));
  const result = await callJson("usda", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "USDA QuickStats", "MTI6_USDA_QUICKSTATS_API_KEY");
  if (result.error) return result.error;
  if (typeof result.data.count !== "number") return fail("usda", "UPSTREAM_ERROR", "USDA QuickStats returned an unexpected response; no count is invented.", 502);
  return envelope(true, "usda", { state: "RESULTS", commodity, year, count: num(result.data.count), connection: "NOT_CONNECTED", results: [{ commodity, year, count: num(result.data.count) }],
    note: "USDA QuickStats record-count observation only; NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}
export async function handleCensusPopulation(payload, apiKey, fetchImpl) {
  const v = validatePayload("census", "census.population", payload, ["state"]);
  if (v.error) return v.error;
  const state = typeof payload.state === "string" ? payload.state.trim() : "";
  if (!/^\d{2}$/.test(state)) return fail("census", "INVALID_REQUEST", "state must be a 2-digit Census state FIPS code (e.g. 36).", 400);
  if (!apiKey) return notConfigured("census", "MTI6_CENSUS_API_KEY", "Census ACS");
  const url = new URL("https://api.census.gov/data/2023/acs/acs5");
  url.searchParams.set("get", "NAME,B01003_001E"); url.searchParams.set("for", "state:" + state); url.searchParams.set("key", apiKey);
  const result = await callJson("census", url.toString(), { headers: { Accept: "application/json" } }, fetchImpl, "Census ACS", "MTI6_CENSUS_API_KEY");
  if (result.error) return result.error;
  if (!Array.isArray(result.data) || !Array.isArray(result.data[1])) return fail("census", "UPSTREAM_ERROR", "Census ACS returned an unexpected response; no population is invented.", 502);
  const row = result.data[1];
  const results = [{ name: str(row[0]), population: numStr(row[1]), stateFips: str(row[2]) }];
  return envelope(true, "census", { state: "RESULTS", connection: "NOT_CONNECTED", results,
    note: "Census ACS 2023 5-year population observation only (dated survey, never live); NOT_CONNECTED until a dated measured probe. Null = UNKNOWN, never zero." }, null, 200);
}
