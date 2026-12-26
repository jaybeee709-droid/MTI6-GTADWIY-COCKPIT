import { envelope, isPlainObject, unknownKey, isIntInRange, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — CoinMarketCap Basic (2026-12-13, Daniel: bots grab
// every free API; CMC free Basic account created, no card/KYC).
// Read-only market observation only. The key is read ONLY from the
// Netlify env MTI6_CMC_API_KEY by the entry file and passed in; it
// travels only in the server-to-server X-CMC_PRO_API_KEY header,
// is never logged/echoed, and upstream bodies are never returned —
// responses are normalized, unreported figures stay null (UNKNOWN,
// never zero). Basic plan recorded at signup: 15,000 credits/month,
// 50 calls/min; credits are not calls, so no call cap is claimed.
// No account, order, or execution surface exists here.

function cmcFail(code, message, status, extra) {
  const error = { code, message };
  if (extra) for (const k of Object.keys(extra)) error[k] = extra[k];
  return envelope(false, "coinmarketcap", null, error, status);
}

function missingKey() {
  return cmcFail("NOT_CONFIGURED",
    "No CoinMarketCap key is configured on the server yet (Netlify MTI6_CMC_API_KEY). Gateway leg is wired; key placement is pending.",
    503);
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const str = (v) => (typeof v === "string" && v.length > 0 ? v : null);

async function callCmc(path, searchParams, apiKey, fetchImpl) {
  const url = new URL("https://pro-api.coinmarketcap.com" + path);
  for (const [k, v] of Object.entries(searchParams)) url.searchParams.set(k, v);
  const doFetch = fetchImpl || fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await doFetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json", "X-CMC_PRO_API_KEY": apiKey },
    });
  } catch {
    return { error: cmcFail("UPSTREAM_ERROR", "CoinMarketCap could not be reached.", 502) };
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (res.status === 401 || res.status === 403) {
    return { error: cmcFail("AUTH_REJECTED",
      "CoinMarketCap rejected the API key. Re-copy MTI6_CMC_API_KEY into Netlify from the CMC dashboard.", 401) };
  }
  if (res.status === 429) {
    const retryAfter = res.headers ? res.headers.get("retry-after") : null;
    return { error: cmcFail("RATE_LIMITED",
      "CoinMarketCap rate/credit limit reached (429) — hard stop, no fallback rotation in this request.",
      429, retryAfter ? { retryAfter } : undefined) };
  }
  if (res.status === 404) {
    return { error: cmcFail("NOT_FOUND", "CoinMarketCap found nothing for that request.", 404) };
  }
  if (!res.ok || data === null || typeof data !== "object") {
    return { error: cmcFail("UPSTREAM_ERROR", "CoinMarketCap returned an unexpected error.", 502) };
  }
  // CMC wraps payloads in { status: { error_code, ... }, data }.
  const status = isPlainObject(data.status) ? data.status : null;
  if (status && typeof status.error_code === "number" && status.error_code !== 0) {
    return { error: cmcFail("UPSTREAM_ERROR", "CoinMarketCap returned an error status.", 502) };
  }
  return { data: data.data, creditCount: status ? num(status.credit_count) : null };
}

function validateEmpty(payload, action) {
  if (!isPlainObject(payload)) {
    return { error: cmcFail("INVALID_REQUEST", action + " payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set());
  if (bad) {
    return { error: cmcFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for " + action + ".", 400) };
  }
  return {};
}

/** cmc.keyInfo — verify leg: plan + usage counters as CMC reports
 *  them (null = UNKNOWN). Never returns the key or account email. */
export async function handleCmcKeyInfo(payload, apiKey, fetchImpl) {
  const v = validateEmpty(payload, "cmc.keyInfo");
  if (v.error) return v.error;
  if (!apiKey) return missingKey();
  const result = await callCmc("/v1/key/info", {}, apiKey, fetchImpl);
  if (result.error) return result.error;
  const d = isPlainObject(result.data) ? result.data : {};
  const plan = isPlainObject(d.plan) ? d.plan : {};
  const usage = isPlainObject(d.usage) ? d.usage : {};
  const day = isPlainObject(usage.current_day) ? usage.current_day : {};
  const month = isPlainObject(usage.current_month) ? usage.current_month : {};
  return envelope(true, "coinmarketcap", {
    configured: true,
    plan: {
      name: str(plan.name),
      creditLimitMonthly: num(plan.credit_limit_monthly),
      creditLimitMonthlyReset: str(plan.credit_limit_monthly_reset),
      rateLimitMinute: num(plan.rate_limit_minute),
    },
    usage: {
      creditsUsedToday: num(day.credits_used),
      creditsLeftToday: num(day.credits_left),
      creditsUsedMonth: num(month.credits_used),
      creditsLeftMonth: num(month.credits_left),
    },
    note: "CMC-reported plan/usage only; null = UNKNOWN, never zero. Key value never leaves Netlify env.",
  }, null, 200);
}

const CMC_SYMBOL_RE = /^[A-Z0-9][A-Z0-9._-]{0,19}$/;

function quoteRow(row) {
  if (!isPlainObject(row)) return null;
  const quote = isPlainObject(row.quote) && isPlainObject(row.quote.USD) ? row.quote.USD : {};
  return {
    id: num(row.id),
    name: str(row.name),
    symbol: str(row.symbol),
    slug: str(row.slug),
    cmcRank: num(row.cmc_rank),
    priceUsd: num(quote.price),
    change24hPct: num(quote.percent_change_24h),
    change7dPct: num(quote.percent_change_7d),
    marketCapUsd: num(quote.market_cap),
    volume24hUsd: num(quote.volume_24h),
    lastUpdated: str(quote.last_updated) || str(row.last_updated),
  };
}

/** cmc.quotesLatest — symbols allowlist-validated, USD only. A
 *  symbol CMC does not return is reported missing, never priced 0. */
export async function handleCmcQuotesLatest(payload, apiKey, fetchImpl) {
  if (!isPlainObject(payload)) {
    return cmcFail("INVALID_REQUEST", "cmc.quotesLatest payload must be an object.", 400);
  }
  const bad = unknownKey(payload, new Set(["symbols"]));
  if (bad) return cmcFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cmc.quotesLatest.", 400);
  const symbols = payload.symbols;
  if (!Array.isArray(symbols) || symbols.length < 1 || symbols.length > 25 ||
      symbols.some((s) => typeof s !== "string" || !CMC_SYMBOL_RE.test(s))) {
    return cmcFail("INVALID_REQUEST", "symbols must be an array of 1 to 25 uppercase CMC symbols.", 400);
  }
  if (!apiKey) return missingKey();
  const wanted = [...new Set(symbols)];
  const result = await callCmc("/v1/cryptocurrency/quotes/latest",
    { symbol: wanted.join(","), convert: "USD" }, apiKey, fetchImpl);
  if (result.error) return result.error;
  const data = isPlainObject(result.data) ? result.data : {};
  const quotes = [];
  const missing = [];
  for (const sym of wanted) {
    // CMC returns an object per symbol (newer plans: array of rows).
    const raw = data[sym];
    const row = quoteRow(Array.isArray(raw) ? raw[0] : raw);
    if (row && row.priceUsd !== null) quotes.push(row);
    else missing.push(sym);
  }
  return envelope(true, "coinmarketcap", {
    quotes, missing, creditCount: result.creditCount,
    note: "CoinMarketCap Basic observation only. Missing symbol = UNKNOWN, never zero. Not a tradable quote.",
  }, null, 200);
}

/** cmc.listingsLatest — bounded page of top listings, USD only. */
export async function handleCmcListingsLatest(payload, apiKey, fetchImpl) {
  if (!isPlainObject(payload)) {
    return cmcFail("INVALID_REQUEST", "cmc.listingsLatest payload must be an object.", 400);
  }
  const bad = unknownKey(payload, new Set(["start", "limit"]));
  if (bad) return cmcFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cmc.listingsLatest.", 400);
  const start = payload.start === undefined ? 1 : payload.start;
  const limit = payload.limit === undefined ? 25 : payload.limit;
  if (!isIntInRange(start, 1, 5000)) {
    return cmcFail("INVALID_REQUEST", "start must be an integer from 1 to 5000.", 400);
  }
  if (!isIntInRange(limit, 1, 100)) {
    return cmcFail("INVALID_REQUEST", "limit must be an integer from 1 to 100.", 400);
  }
  if (!apiKey) return missingKey();
  const result = await callCmc("/v1/cryptocurrency/listings/latest",
    { start: String(start), limit: String(limit), convert: "USD" }, apiKey, fetchImpl);
  if (result.error) return result.error;
  const rows = Array.isArray(result.data) ? result.data.map(quoteRow).filter(Boolean) : [];
  return envelope(true, "coinmarketcap", {
    listings: rows, creditCount: result.creditCount,
    note: "CoinMarketCap Basic observation only; null fields are UNKNOWN, never zero.",
  }, null, 200);
}

/** cmc.globalMetrics — total market context, USD only. */
export async function handleCmcGlobalMetrics(payload, apiKey, fetchImpl) {
  const v = validateEmpty(payload, "cmc.globalMetrics");
  if (v.error) return v.error;
  if (!apiKey) return missingKey();
  const result = await callCmc("/v1/global-metrics/quotes/latest",
    { convert: "USD" }, apiKey, fetchImpl);
  if (result.error) return result.error;
  const d = isPlainObject(result.data) ? result.data : {};
  const quote = isPlainObject(d.quote) && isPlainObject(d.quote.USD) ? d.quote.USD : {};
  return envelope(true, "coinmarketcap", {
    activeCryptocurrencies: num(d.active_cryptocurrencies),
    activeExchanges: num(d.active_exchanges),
    btcDominancePct: num(d.btc_dominance),
    ethDominancePct: num(d.eth_dominance),
    totalMarketCapUsd: num(quote.total_market_cap),
    totalVolume24hUsd: num(quote.total_volume_24h),
    lastUpdated: str(d.last_updated),
    creditCount: result.creditCount,
    note: "CoinMarketCap Basic observation only; null = UNKNOWN, never zero.",
  }, null, 200);
}
