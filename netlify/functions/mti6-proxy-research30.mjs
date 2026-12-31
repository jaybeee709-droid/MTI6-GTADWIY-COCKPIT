/* MTI6 research Dec 30 lane A (2026-12-30): keyless legs —
 * AllRatesToday ECB reference, PocketWorld aggregator,
 * Live Environment Streams licensed subset, DryScout flood
 * calendar, AlterLab headlines, jaym2026 phish-feed.
 *
 * CONFIGURED_UNTESTED until dated Deploy Preview probes; no
 * LIVE claim anywhere. No signup/key/wallet/execution.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters, bounded rows. 429/402 hard stop, no retry, no
 * fallback hop. Absent = null never 0; reported 0 stays 0.
 * NOT wired here (catalog-faded in src/research30-legs.ts):
 * Noozra (now key + saved card, personal/non-commercial),
 * OAIO sentiment (licence UNKNOWN/conflicting), zachlagden
 * malicious list (974k entries, mixed upstream licences incl.
 * CC BY-NC/GPL — too large + licence-unclear for a bounded
 * gateway check; corroborating link-out only), PocketWorld
 * Windy webcam leg, Live Environment Streams' 19 unlicensed
 * sources. Phish verdicts are warn-tier corroboration only,
 * never sole block authority. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const RESEARCH30_ACTIONS = [
  "allratestoday.ecb", "pocketworld.earth", "envstreams.licensed",
  "dryscout.flood", "alterlab.headlines", "phishfeed.check",
];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const MAX_TEXT_BYTES = 3_000_000;
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const bool = (v) => typeof v === "boolean" ? v : null;
const limitOf = (v, d, max) => v === undefined ? d : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const httpsUrl = (v) => { const s = str(v, 600); return s && s.startsWith("https://") ? s : null; };
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED", ...fields }, null, 200);
const bad = (s, m) => fail("INVALID_REQUEST", m, 400, s);
const shape = (s) => fail("UPSTREAM_ERROR", `${s} shape mismatch; NO_DATA.`, 502, s);
const DOMAIN_RE = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const domainOf = (v) => {
  const d = typeof v === "string" ? v.trim().toLowerCase().replace(/\.$/, "") : null;
  return d && DOMAIN_RE.test(d) ? d : null;
};

async function call(source, url, fetchImpl, { text = false } = {}) {
  const f = fetchImpl || fetch; let res;
  try {
    res = await f(url, { method: "GET",
      headers: { "User-Agent": UA, Accept: text ? "text/plain" : "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) }; }
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
  if (res.status === 404) return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try {
    if (text) {
      const t = await res.text();
      if (typeof t !== "string" || t.length > MAX_TEXT_BYTES)
        return { error: fail("UPSTREAM_ERROR", `${source} list exceeded bounded size cap; NO_DATA, list not partially trusted.`, 502, source) };
      return { text: t };
    }
    return { data: await res.json() };
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}

/* AllRatesToday open ECB (allratestoday.com/open-api/,
 * verified 2026-12-30): keyless, free commercial use, visible
 * attribution LINK required where rates shown publicly,
 * 1 request/min/IP (429 + Retry-After), daily ECB reference
 * table re-based to any of 30 codes — REFERENCE/DAILY, never
 * a live feed. Cache an hour+; date names the fixing. */
async function allRatesToday(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["base"]))) return bad("allratestoday", "base only.");
  const base = payload.base === undefined ? "USD"
    : typeof payload.base === "string" ? payload.base.trim().toUpperCase() : null;
  if (!base || !/^[A-Z]{3}$/.test(base)) return bad("allratestoday", "base 3-letter currency code in the ECB table.");
  const r = await call("allratestoday", `https://allratestoday.com/api/open/latest/${base}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !isPlainObject(r.data.rates)) return shape("AllRatesToday");
  const rows = Object.entries(r.data.rates)
    .filter(([code]) => /^[A-Z]{3}$/.test(code))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 40)
    .map(([code, value]) => ({ code, rate: num(value) }));
  if (!rows.length) return shape("AllRatesToday");
  return done("allratestoday", "AllRatesToday (ECB reference)", {
    state: "RESULTS", cadence: "REFERENCE_DAILY_NOT_LIVE",
    base: str(r.data.base_code, 10) ?? base,
    rateDate: str(r.data.date, 20),
    timeLastUpdateUtc: str(r.data.time_last_update_utc, 60),
    timeNextUpdateUtc: str(r.data.time_next_update_utc, 60),
    count: rows.length, rows,
    attribution: "Exchange rates by AllRatesToday",
    attributionUrl: "https://allratestoday.com",
    attributionRequired: true,
    licence: "Free personal/commercial keyless use; a visible followable link to AllRatesToday is required on any public page/screen showing the rates (terms section 3.4)",
    rateLimit: "1 request/minute/IP upstream; cache at least an hour — table changes once a day after the 16:00 CET fixing",
    note: "ECB daily REFERENCE rates re-based inside the table, not live mid-market prices and not a trading quote. rateDate is the fixing date; absent rate = null, never 0." });
}

/* PocketWorld (pocketworld.org/api, verified 2026-12-30):
 * keyless aggregator over NASA/NOAA/USGS/Open-Meteo etc.,
 * 300 req/60s/IP. AGGREGATOR FALLBACK ONLY: upstream
 * source_kind/status/simulated/stale fields are surfaced
 * verbatim and freshness is never blanket-labelled LIVE —
 * simulated or stale-retained data stays labelled as such.
 * The Windy webcam leg is deliberately NOT offered. */
const POCKETWORLD_KINDS = {
  summary: "live-summary", quakes: "quakes", storms: "storms",
  wildfires: "wildfires", floods: "floods", sst: "sst",
};
function scalarRow(x) {
  const out = {};
  for (const [k, v] of Object.entries(x).slice(0, 24)) {
    if (typeof v === "string") out[k] = v.slice(0, 300);
    else if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    else if (typeof v === "boolean" || v === null) out[k] = v;
  }
  return out;
}
async function pocketWorld(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["kind", "limit"]))) return bad("pocketworld", "kind/limit only.");
  const kind = payload.kind === undefined ? "summary" : str(payload.kind, 20);
  const limit = limitOf(payload.limit, 20, 50);
  if (!kind || !(kind in POCKETWORLD_KINDS) || limit === null)
    return bad("pocketworld", `kind ${Object.keys(POCKETWORLD_KINDS).join("|")} (Windy webcam leg not wired), limit 1-50.`);
  const r = await call("pocketworld", `https://pocketworld.org/api/${POCKETWORLD_KINDS[kind]}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) && !Array.isArray(r.data)) return shape("PocketWorld");
  const top = isPlainObject(r.data) ? r.data : {};
  const arr = Array.isArray(r.data) ? r.data
    : ["items", "events", "data", "results", "features", "points"]
        .map((k) => top[k]).find(Array.isArray) ?? [];
  const rows = arr.filter(isPlainObject).slice(0, limit)
    .map((x) => scalarRow(isPlainObject(x.properties) ? { ...x.properties } : x));
  const sourceKind = str(top.source_kind, 80);
  const simulated = bool(top.simulated) ?? bool(top.is_simulated)
    ?? (sourceKind && /simul/i.test(sourceKind) ? true : null);
  const stale = bool(top.stale) ?? bool(top.is_stale)
    ?? (sourceKind && /stale|retained/i.test(sourceKind) ? true : null);
  return done("pocketworld", "PocketWorld (aggregator)", {
    state: rows.length || Object.keys(top).length ? "RESULTS" : "NO_DATA",
    kind, role: "AGGREGATOR_FALLBACK_NEVER_BLANKET_LIVE",
    freshness: simulated ? "SIMULATED" : stale ? "STALE" : "UNKNOWN_FRESHNESS",
    simulated, stale, sourceKind,
    upstreamStatus: str(top.status, 80),
    observedAt: str(top.observed_at, 60), generatedAt: str(top.generated_at, 60),
    datasetId: str(top.dataset_id, 120), fallbackReason: str(top.fallback_reason, 300),
    reportedTotal: arr.length, count: rows.length, rows,
    summary: rows.length ? null : scalarRow(top),
    attribution: "PocketWorld (pocketworld.org); underlying data NASA/NOAA/USGS/Open-Meteo and other named upstream sources — attribute them per their terms",
    licence: "Free keyless API (300 req/60s/IP); commercial terms not stated on the API page — verify before commercial display, attribute upstream sources",
    note: "Aggregator fallback surface: simulated/stale/source_kind are surfaced, never relabelled LIVE. UNKNOWN_FRESHNESS means upstream sent no freshness proof. Prefer the primary source leg where MTI6 has one." });
}

/* Live Environment Streams (github.com/william-ricchiuti/
 * Live-Environment-Streams, verified 2026-12-30): dataset
 * CC BY 4.0, but only 5 of 24 sources publish a licence or
 * open-data terms (2,776 of 6,619 streams): caltrans (public
 * domain in general), iowa_dot (CC BY 4.0), mdsha (open data
 * locations/links), vegvesen_video (NLOD), tdx_city_cctv
 * (OGDL 1.0 for 48 of 63 Keelung streams). The other 19 are
 * NOT surfaced. Licences cover data, none mentions live
 * footage — metadata/link-out only, no rebroadcast right.
 * Fetches sources.json and returns ONLY the 5 allowlisted
 * source records (scalar fields); unknown shape = NO_DATA. */
export const ENVSTREAMS_LICENSED_SOURCES = [
  "caltrans", "iowa_dot", "mdsha", "vegvesen_video", "tdx_city_cctv",
];
async function envStreams(payload, fetchImpl) {
  if (unknownKey(payload, new Set())) return bad("envstreams", "no parameters.");
  const r = await call("envstreams",
    "https://raw.githubusercontent.com/william-ricchiuti/Live-Environment-Streams/main/sources.json", fetchImpl);
  if (r.error) return r.error;
  const entries = Array.isArray(r.data)
    ? r.data.filter(isPlainObject).map((x) => [str(x.id, 60) ?? str(x.key, 60) ?? str(x.source_family, 60), x])
    : isPlainObject(r.data)
      ? Object.entries(r.data).filter(([, v]) => isPlainObject(v))
      : [];
  const rows = entries
    .filter(([id]) => ENVSTREAMS_LICENSED_SOURCES.includes(id))
    .map(([id, v]) => ({ id, ...scalarRow(v) }));
  if (!entries.length) return shape("Live Environment Streams sources");
  return done("envstreams", "Live Environment Streams (licensed subset)", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    licensedSources: ENVSTREAMS_LICENSED_SOURCES,
    licensedCount: rows.length, reportedSourceTotal: entries.length,
    excludedUnlicensed: entries.length - rows.length,
    count: rows.length, rows,
    streamCountsAsReported20261230: { caltrans: 1675, iowa_dot: 543, mdsha: 404, vegvesen_video: 106, tdx_city_cctv: 63 },
    attribution: "Live Environment Streams (William Ricchiuti), CC BY 4.0 for the dataset; keep each operator attribution (Norway/Iowa/Maryland/Keelung require it)",
    licence: "Dataset CC BY 4.0; per-source data terms: caltrans public domain in general, iowa_dot CC BY 4.0, mdsha open data (locations/links), vegvesen_video NLOD, tdx_city_cctv OGDL 1.0 for 48/63. No licence here grants live-footage rebroadcast; 15 Keelung streams are licence-not-confirmed and stay excluded from any stream surface",
    note: "Only the 5 licensed/open-data sources of 24 are surfaced; the other 19 (no terms found / unclear / unread) are never returned. Metadata/link-out only — ask the operator before recording or rebroadcasting video. Export dated 2026-11-03 upstream; expect some cameras offline." });
}

/* DryScout US Flood Calendar (waterdamagerestorationplano
 * texas.com/data/flood-api/, verified 2026-12-30): keyless
 * historical NOAA/NCEI Flood + Flash Flood reports
 * 2016-2025, CC BY 4.0 compilation, cite DryScout +
 * NOAA/NCEI. HISTORICAL ONLY — no live warnings, no
 * address-level prediction, not property risk. */
async function dryScout(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["state", "area", "limit"]))) return bad("dryscout", "state/area/limit only.");
  const limit = limitOf(payload.limit, 20, 50);
  const state = payload.state === undefined ? null
    : typeof payload.state === "string" ? payload.state.trim().toUpperCase() : null;
  const area = payload.area === undefined ? null
    : typeof payload.area === "string" ? payload.area.trim().toUpperCase() : null;
  if (limit === null || (state && area)
      || (payload.state !== undefined && (!state || !/^[A-Z]{2}$/.test(state)))
      || (payload.area !== undefined && (!area || !/^[A-Z]{2}-[A-Z0-9]{2,4}$/.test(area))))
    return bad("dryscout", "state XX xor area XX-### (e.g. TX-085), or neither for the states directory; limit 1-50.");
  const path = area ? `areas/${area}.json` : state ? `states/${state}.json` : "states.json";
  const r = await call("dryscout",
    `https://waterdamagerestorationplanotexas.com/api/v1/${path}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("DryScout flood calendar");
  const items = Array.isArray(r.data.items) ? r.data.items.filter(isPlainObject) : null;
  const events = Array.isArray(r.data.events) ? r.data.events.filter(isPlainObject) : [];
  const rows = (items ?? events).slice(0, limit).map(scalarRow);
  return done("dryscout", "DryScout US Flood Calendar", {
    state: rows.length || isPlainObject(r.data.totals) ? "RESULTS" : "NO_DATA",
    scope: area ? "AREA" : state ? "STATE" : "STATES_DIRECTORY",
    stateCode: state, areaId: area, coverage: "HISTORICAL_2016_2025_NOT_LIVE",
    totals: isPlainObject(r.data.totals) ? scalarRow(r.data.totals) : null,
    months: Array.isArray(r.data.months) ? r.data.months.slice(0, 12).map((m) => isPlainObject(m) ? scalarRow(m) : num(m)) : null,
    years: Array.isArray(r.data.years) ? r.data.years.slice(0, 10).map((y) => isPlainObject(y) ? scalarRow(y) : num(y)) : null,
    reportedTotal: (items ?? events).length, count: rows.length, rows,
    attribution: "DryScout US Flood Calendar 2016-2025 v1.0.0, derived from NOAA/NCEI Storm Events Database",
    licence: "CC BY 4.0 for DryScout original compilation; cite DryScout and NOAA/NCEI. No key, no published quota, no uptime guarantee",
    note: "Historical reported events only (2016-2025): NOT live alerts, NOT a forecast, NOT property-level risk. Reports/episodes/start-dates are different units — never sum them as one count. Absent totals = null, never 0." });
}

/* AlterLab headlines (alterlab.io/docs/api/news, verified
 * 2026-12-30): keyless 60/hr/IP, cache refreshed ~15 min,
 * metadata only, every item links to the publisher.
 * LINK-OUT ONLY: headline + publisher link, no article
 * text, and the upstream scrape next_action is dropped —
 * MTI6 never scrapes the linked article through this leg.
 * Attribution "News via AlterLab" required where shown. */
async function alterLab(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["q", "category", "source", "language", "limit"])))
    return bad("alterlab", "q/category/source/language/limit only.");
  const limit = limitOf(payload.limit, 20, 50);
  const q = payload.q === undefined ? null : str(payload.q, 120);
  const category = payload.category === undefined ? null : str(payload.category, 40);
  const source = payload.source === undefined ? null : str(payload.source, 60);
  const language = payload.language === undefined ? null : str(payload.language, 10);
  if (limit === null
      || (payload.q !== undefined && !q)
      || (category && !/^[a-z][a-z0-9-]*$/.test(category))
      || (source && !/^[a-z0-9][a-z0-9-]*$/.test(source))
      || (language && !/^[a-z]{2}(-[a-z]{2})?$/i.test(language)))
    return bad("alterlab", "q text, category/source slugs, language code, limit 1-50.");
  const p = new URLSearchParams({ limit: String(limit) });
  if (q) p.set("q", q);
  if (category) p.set("category", category);
  if (source) p.set("source", source);
  if (language) p.set("language", language);
  const r = await call("alterlab", `https://api.alterlab.io/api/v1/news?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.items)) return shape("AlterLab headlines");
  const rows = r.data.items.filter(isPlainObject).slice(0, limit).map((x) => ({
    headline: str(x.headline, 400), url: httpsUrl(x.url),
    source: str(x.source, 60), sourceName: str(x.source_name, 120),
    publishedAt: str(x.published_at, 60), snippet: str(x.snippet, 300),
    category: str(x.category, 40), language: str(x.language, 10) }))
    .filter((x) => x.headline && x.url);
  return done("alterlab", "AlterLab Headlines", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedTotal: num(r.data.count), count: rows.length, rows,
    cadence: "CACHED_REFRESH_ABOUT_15_MIN_NOT_LIVE_WIRE",
    attribution: "News via AlterLab (https://alterlab.io/news-api)",
    attributionRequired: true,
    licence: "Keyless 60 requests/hour/IP; show \"News via AlterLab\" wherever headlines are displayed. Headlines/snippets remain the publishers'; link out, never republish article text",
    note: "Link-out only: headline, short snippet and publisher link. No article body is fetched or scraped through MTI6. Absent fields = null." });
}

/* jaym2026 phish-feed (github.com/jaym2026/phish-feed,
 * verified 2026-12-30): hourly current-state live-phishing
 * host slices all/crypto/dns, one hostname per line at the
 * stable feed.risingsunsolutions.com ingest URLs. Licence
 * line: "Data is published for defensive use. No warranty:
 * verify before enforcement." Single independent pipeline —
 * CORROBORATING WARN-TIER ONLY, never sole block authority.
 * Whole slice read server-side under cap; only the verdict
 * for the one queried domain returns, never the list. */
async function phishFeed(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["domain", "slice"]))) return bad("phishfeed", "domain/slice only.");
  const domain = domainOf(payload.domain);
  const slice = payload.slice === undefined ? "all" : str(payload.slice, 10);
  if (!domain || !["all", "crypto", "dns"].includes(slice))
    return bad("phishfeed", "domain like example.com (no scheme/path/port), slice all|crypto|dns.");
  const r = await call("phishfeed",
    `https://feed.risingsunsolutions.com/phishfeed_${slice}.hosts`, fetchImpl, { text: true });
  if (r.error) return r.error;
  const listed = new Set();
  for (const line of r.text.split(/\r?\n/)) {
    const tokens = line.trim().toLowerCase().split(/\s+/);
    const d = tokens.map((t) => domainOf(t)).find(Boolean) ?? null;
    if (d) listed.add(d);
  }
  if (!listed.size) return shape("jaym2026 phish-feed");
  const parts = domain.split(".");
  const parent = parts.length > 2 ? parts.slice(1).join(".") : null;
  const exactListed = listed.has(domain);
  const wwwListed = listed.has(`www.${domain}`);
  const parentListed = parent ? listed.has(parent) : null;
  return done("phishfeed", "jaym2026 phish-feed", {
    state: "RESULTS", domain, slice, listedTotal: listed.size,
    exactListed, wwwListed, parentListed,
    verdict: exactListed || wwwListed ? "LISTED_WARN" : parentListed ? "PARENT_LISTED_WARN" : "NOT_LISTED",
    authority: "CORROBORATING_WARN_ONLY_NEVER_SOLE_BLOCK",
    cadence: "HOURLY_CURRENT_STATE_NOT_ARCHIVE",
    attribution: "jaym2026 phish-feed (github.com/jaym2026/phish-feed)",
    licence: "Published for defensive use, no warranty — verify before enforcement (provider licence line, verified 2026-12-30)",
    note: "Single independent detection pipeline; a hit is corroborating warn-tier evidence only, never sole block authority — confirm with a second source before acting. NOT_LISTED means absent from this slice now, never proof a site is safe." });
}

export async function handleResearch30Leg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "allratestoday.ecb": return allRatesToday(p, fetchImpl);
    case "pocketworld.earth": return pocketWorld(p, fetchImpl);
    case "envstreams.licensed": return envStreams(p, fetchImpl);
    case "dryscout.flood": return dryScout(p, fetchImpl);
    case "alterlab.headlines": return alterLab(p, fetchImpl);
    case "phishfeed.check": return phishFeed(p, fetchImpl);
    default: return null;
  }
}
export function research30CanExecute() { return false; }
