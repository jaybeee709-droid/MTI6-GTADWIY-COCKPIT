/* MTI6 research Dec 28-29 lane A (2026-12-29): markets keyless
 * legs — Trifecta Signals sentiment, BIS WS_XRU/WS_EER rates,
 * Commodity Origins index, FxTrusts headlines.
 *
 * Endpoint shapes verified from provider docs 2026-12-29:
 * trifectasignals.com/api (fear-gauge.json fields),
 * stats.bis.org SDMX v1 /data/{flow}/{key}?format=csv
 * (WS_XRU key FREQ.REF_AREA.CURRENCY.COLLECTION, units per
 * USD; WS_EER key FREQ.EER_TYPE.EER_BASKET.REF_AREA),
 * commodityorigins.com/developers/ + /data/index.json shape,
 * fxtrusts.com free-forex-news-api (/api/v1/market-news).
 * Waypoint Quant market-status is CATALOG ONLY (terms bar
 * republishing the dataset; internal SCHEDULE check only) —
 * no gateway action here, by design.
 *
 * Read/observation only; execution DISABLED. No key/account.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters. 429/402 hard stop, no retry, no fallback hop.
 * Absent = null never 0; reported 0 stays 0. Normalized only.
 * Freshness is DELAYED / REFERENCE / MONTHLY / CACHED, never
 * LIVE. CONFIGURED_UNTESTED until dated Deploy Preview probe. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const RESEARCH2928_MARKETS_ACTIONS = [
  "trifecta.sentiment", "bis.rates",
  "commodityorigins.index", "fxtrusts.headlines",
];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const limitOf = (v, d, max) => v === undefined ? d : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const strList = (v, max = 8) => Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).slice(0, max) : [];
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED", ...fields }, null, 200);
const bad = (s, m) => fail("INVALID_REQUEST", m, 400, s);
const shape = (s) => fail("UPSTREAM_ERROR", `${s} shape mismatch; NO_DATA.`, 502, s);

async function call(source, url, fetchImpl, { text = false, accept = "application/json" } = {}) {
  const f = fetchImpl || fetch; let res;
  try {
    res = await f(url, { headers: { "User-Agent": UA, Accept: accept },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) }; }
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
  if (res.status === 404) return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try { return { data: text ? await res.text() : await res.json() }; }
  catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}

/* Trifecta Signals Fear Gauge (keyless, free with credit link;
 * research queue reports 60/min 2,000/day — guard far below).
 * Daily-close reading: DELAYED, never LIVE, as-of always. */
async function trifecta(payload, fetchImpl) {
  if (unknownKey(payload, new Set([]))) return bad("trifecta", "no parameters.");
  const r = await call("trifecta", "https://trifectasignals.com/fear-gauge.json", fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || num(r.data.value) === null || !str(r.data.asOf, 20))
    return shape("Trifecta Signals");
  const c = isPlainObject(r.data.components) ? r.data.components : {};
  const recent = Array.isArray(r.data.recent) ? r.data.recent.filter(isPlainObject)
    .slice(0, 7).map((x) => ({ date: str(x.date, 20), value: num(x.value), zone: str(x.zone, 60) })) : [];
  return done("trifecta", "Trifecta Signals", { state: "RESULTS",
    freshness: "DELAYED", basis: str(r.data.basis, 60) ?? "daily close",
    gauge: str(r.data.gauge, 120), value: num(r.data.value),
    zone: str(r.data.zone, 60), asOf: str(r.data.asOf, 20),
    prevValue: num(r.data.prevValue), prevDate: str(r.data.prevDate, 20),
    prevZone: str(r.data.prevZone, 60), change: num(r.data.change),
    components: { momentum: num(c.momentum), volatility: num(c.volatility),
      safeHaven: num(c.safeHaven), junk: num(c.junk),
      breadth: num(c.breadth), strength: num(c.strength) },
    recent,
    creditLink: "https://trifectasignals.com/api",
    attribution: "Trifecta Signals (trifectasignals.com) — credit link required",
    licence: "Free to use with a credit link back to Trifecta Signals (provider terms)",
    note: "DELAYED daily-close sentiment, settles at the close and does not move intraday; never LIVE. Proprietary single-source gauge — cross-check CBOE/Fed. As-of date is the close the reading belongs to. Absent field = null, never 0." });
}

/* Minimal CSV row split (quoted fields, doubled quotes). */
function csvRows(text) {
  const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

/* BIS Data Portal SDMX (keyless official statistics; cite BIS).
 * WS_XRU: central-bank rates, units of currency per 1 USD
 * (incl. EUR/GBP), weekly release lag. WS_EER: effective-rate
 * indices. REFERENCE/DELAYED, never LIVE, never a tradable
 * quote. Fixed host stats.bis.org, allowlisted key parts only. */
async function bis(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["dataset", "freq", "refArea", "currency",
    "collection", "eerType", "basket", "limit"])))
    return bad("bis", "dataset/freq/refArea/currency/collection/eerType/basket/limit only.");
  const dataset = payload.dataset === undefined ? "WS_XRU" : str(payload.dataset, 10);
  const limit = limitOf(payload.limit, 5, 12);
  const refArea = payload.refArea === undefined ? (dataset === "WS_EER" ? "US" : "JP")
    : typeof payload.refArea === "string" ? payload.refArea.trim().toUpperCase() : null;
  const freq = payload.freq === undefined ? (dataset === "WS_EER" ? "M" : "D") : str(payload.freq, 2);
  if (!["WS_XRU", "WS_EER"].includes(dataset) || limit === null
    || !refArea || !/^[A-Z]{2}$/.test(refArea) || !["D", "M"].includes(freq))
    return bad("bis", "dataset WS_XRU|WS_EER, freq D|M, refArea 2 letters (XM=euro area), limit 1-12.");
  let key, unitNote;
  if (dataset === "WS_XRU") {
    if (payload.eerType !== undefined || payload.basket !== undefined)
      return bad("bis", "eerType/basket are WS_EER only.");
    const currency = payload.currency === undefined ? "JPY"
      : typeof payload.currency === "string" ? payload.currency.trim().toUpperCase() : null;
    const collection = payload.collection === undefined ? "A" : str(payload.collection, 2);
    if (!currency || !/^[A-Z]{3}$/.test(currency) || !["A", "E"].includes(collection))
      return bad("bis", "currency 3 letters, collection A (average)|E (end of period).");
    key = `${freq}.${refArea}.${currency}.${collection}`;
    unitNote = "Units of currency per 1 US dollar (including EUR/GBP) — invert before comparing with USD-per-unit quotes.";
  } else {
    if (payload.currency !== undefined || payload.collection !== undefined)
      return bad("bis", "currency/collection are WS_XRU only.");
    const eerType = payload.eerType === undefined ? "N" : str(payload.eerType, 2);
    const basket = payload.basket === undefined ? "B" : str(payload.basket, 2);
    if (!["N", "R"].includes(eerType) || !["B", "N"].includes(basket))
      return bad("bis", "eerType N (nominal)|R (real), basket B (broad)|N (narrow).");
    key = `${freq}.${eerType}.${basket}.${refArea}`;
    unitNote = "Effective exchange-rate index (BIS methodology, broad basket = 64 economies where B); an index level, not a currency price.";
  }
  const p = new URLSearchParams({ lastNObservations: String(limit), format: "csv" });
  const r = await call("bis", `https://stats.bis.org/api/v1/data/${dataset}/${key}?${p}`,
    fetchImpl, { text: true, accept: "text/csv" });
  if (r.error) return r.error;
  if (typeof r.data !== "string" || !r.data.trim()) return shape("BIS");
  const rows = csvRows(r.data);
  if (rows.length < 1) return shape("BIS");
  const head = rows[0].map((h) => h.trim().toUpperCase());
  const col = (name) => head.indexOf(name);
  const timeCol = col("TIME_PERIOD"), valCol = col("OBS_VALUE");
  const titleCol = head.findIndex((h) => h.includes("TITLE"));
  if (timeCol < 0 || valCol < 0) return shape("BIS");
  const obs = rows.slice(1, 1 + limit).map((row) => ({
    period: str(row[timeCol], 20), value: num(row[valCol]),
    title: titleCol >= 0 ? str(row[titleCol], 300) : null,
  }));
  return done("bis", "Bank for International Settlements (BIS Data Portal)", {
    state: obs.length ? "RESULTS" : "NO_DATA",
    freshness: "REFERENCE_DELAYED", dataset, key, freq, refArea,
    count: obs.length, observations: obs,
    asOf: obs.length ? obs[obs.length - 1].period : null,
    attribution: "Source: Bank for International Settlements (BIS), data.bis.org",
    licence: "BIS statistics open for use with citation of the BIS as source (BIS terms of permitted use)",
    note: `Official REFERENCE/DELAYED statistics with a release lag; never LIVE and never a tradable quote. ${unitNote} Absent observation = null, never 0.` });
}

/* Commodity Origins index (keyless static JSON, CORS *,
 * 24h CDN cache, sources update at most monthly — fetch once
 * and cache, never poll). Derived tables CC BY 4.0; upstream
 * rows keep their own licence — source_id carried per price,
 * per-source licence lives in the commodity file's sources
 * map and is NOT in the index, so it is null here, not
 * invented. Aggregator, not a primary feed. */
async function commodityOrigins(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["slug", "category", "limit"])))
    return bad("commodityorigins", "slug/category/limit only.");
  const slug = payload.slug === undefined ? null : str(payload.slug, 60);
  const category = payload.category === undefined ? null : str(payload.category, 40);
  const limit = limitOf(payload.limit, 20, 30);
  if (limit === null
    || (payload.slug !== undefined && (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)))
    || (payload.category !== undefined && (!category || !/^[a-z-]+$/.test(category))))
    return bad("commodityorigins", "slug lowercase-hyphen, category lowercase, limit 1-30.");
  const r = await call("commodityorigins", "https://commodityorigins.com/data/index.json", fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.commodities)) return shape("Commodity Origins");
  let items = r.data.commodities.filter(isPlainObject);
  const reportedTotal = items.length;
  if (slug) items = items.filter((x) => x.slug === slug);
  if (category) items = items.filter((x) => x.category === category);
  const rows = items.slice(0, limit).map((x) => {
    const price = isPlainObject(x.price) ? x.price : {};
    const top3 = Array.isArray(x.top3) ? x.top3.filter(isPlainObject).slice(0, 3)
      .map((t) => ({ iso3: str(t.iso3, 4), name: str(t.name, 120), sharePct: num(t.share) })) : [];
    return { slug: str(x.slug, 60), name: str(x.name, 160),
      category: str(x.category, 40), tier: num(x.tier), top3,
      productionYear: num(x.production_year), productionUnit: str(x.production_unit, 60),
      price: { label: str(price.label, 200), latestValue: num(price.latest_value),
        latestDate: str(price.latest_date, 20), unit: str(price.unit, 40),
        change1mPct: num(price.chg_1m), change12mPct: num(price.chg_12m),
        sourceId: str(price.source_id, 60), sourceLicence: null },
      pageUrl: str(x.url, 120) ? `https://commodityorigins.com${str(x.url, 120)}` : null,
      jsonPath: str(x.json, 120) };
  });
  return done("commodityorigins", "Commodity Origins", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    freshness: "MONTHLY_REFERENCE",
    generatedAt: str(r.data.generated_at, 40),
    reportedTotal, count: rows.length, rows,
    attribution: "Commodity Origins (commodityorigins.com); underlying source per price sourceId",
    licence: "Derived tables/prose CC BY 4.0; upstream rows keep their own per-source licence (see commodity file sources map) — preserved, never relicensed here",
    note: "Static monthly-at-most reference index (120 commodities), aggregator not primary feed or independent confirmation; benchmark latestDate is the price vintage, never LIVE. Cache; do not poll. Absent field = null, never 0." });
}

/* FxTrusts headlines (keyless, CORS *, 30/min 500/day, 5-min
 * edge cache). Headline + link ONLY: summary, image and AI
 * insight reasoning are dropped here; publisher terms govern
 * the articles. AI sentiment tag is not a price or a signal. */
async function fxtrusts(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["category", "sentiment", "ticker", "limit"])))
    return bad("fxtrusts", "category/sentiment/ticker/limit only.");
  const category = payload.category === undefined ? null : str(payload.category, 20);
  const sentiment = payload.sentiment === undefined ? null : str(payload.sentiment, 20);
  const ticker = payload.ticker === undefined ? null
    : typeof payload.ticker === "string" ? payload.ticker.trim().toUpperCase() : null;
  const limit = limitOf(payload.limit, 10, 20);
  if (limit === null
    || (category !== null && !["forex", "crypto", "commodities", "macro", "equities"].includes(category))
    || (sentiment !== null && !["positive", "neutral", "negative"].includes(sentiment))
    || (payload.ticker !== undefined && (!ticker || !/^[A-Z0-9.\-]{1,12}$/.test(ticker))))
    return bad("fxtrusts", "category forex|crypto|commodities|macro|equities, sentiment positive|neutral|negative, ticker 1-12 chars, limit 1-20.");
  const p = new URLSearchParams({ limit: String(limit) });
  if (category) p.set("category", category);
  if (sentiment) p.set("sentiment", sentiment);
  if (ticker) p.set("ticker", ticker);
  const r = await call("fxtrusts", `https://fxtrusts.com/api/v1/market-news?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.articles)) return shape("FxTrusts");
  const rows = r.data.articles.filter(isPlainObject).slice(0, limit).map((x) => ({
    title: str(x.title, 400), url: str(x.url, 600),
    publisher: str(x.publisher, 160), publisherUrl: str(x.publisherUrl, 300),
    publishedAt: str(x.publishedAt, 40), category: str(x.category, 40),
    sentiment: ["positive", "neutral", "negative"].includes(x.sentiment) ? x.sentiment : null,
    tickers: strList(x.tickers, 8),
  })).filter((x) => x.title && x.url);
  return done("fxtrusts", "FxTrusts", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    freshness: "CACHED_HEADLINES",
    updatedAt: str(r.data.updatedAt, 40),
    cached: typeof r.data.cached === "boolean" ? r.data.cached : null,
    stale: typeof r.data.stale === "boolean" ? r.data.stale : null,
    totalMatched: num(r.data.totalMatched), count: rows.length, rows,
    attribution: str(r.data.attribution, 300) ?? "FxTrusts aggregated headlines; articles belong to their publishers",
    licence: "Headline/link-only; article body and images are the publishers' — link back, never republish full copy",
    note: "Aggregator headlines on a 5-minute cache; never LIVE prices. AI sentiment tag is a label on the story, sentiment is not price and not a trading signal. Summary/insights dropped by design. Absent field = null." });
}

export async function handleResearch2928MarketsLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "trifecta.sentiment": return trifecta(p, fetchImpl);
    case "bis.rates": return bis(p, fetchImpl);
    case "commodityorigins.index": return commodityOrigins(p, fetchImpl);
    case "fxtrusts.headlines": return fxtrusts(p, fetchImpl);
    default: return null;
  }
}
export function research2928MarketsCanExecute() { return false; }
