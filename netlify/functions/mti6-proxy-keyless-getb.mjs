/* MTI6 get lane B (2026-12-27): next keyless gateway legs —
 * Wikimedia Commons search, Openverse images, openFDA
 * enforcement, Library of Congress search, Sunrise-Sunset times,
 * USGS elevated volcanoes, NOAA SWPC planetary Kp, Grants.gov
 * search2.
 *
 * Census check first (gateway actions, not browser fetchers):
 * none of these was a gateway action. Frankfurter (fx.rates) and
 * USAspending (usaspending.awards) already are — duplicates
 * skipped. REST Countries SKIPPED: official v5 docs require an
 * API key on every endpoint (v1-v4 taken down). CDC Socrata
 * DEFERRED: anonymous SODA works, but licence/methodology is
 * per-dataset and needs a named allowlisted dataset first.
 * openFDA caveat: its official authentication page says a key is
 * required yet publishes no-key limits (240/min, 1,000/day/IP);
 * this leg uses no key, guard budget far below, and the dated
 * preview probe settles it — a refusal answers honestly.
 *
 * Read/observation only; execution DISABLED. No key/account.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters only. 429/402 = hard stop, no retry, no fallback
 * hop inside the action (fallback is named in the matrix for a
 * caller-level decision, never auto-hopped). Absent = null,
 * never 0; reported 0 stays 0. Bodies normalized field-by-field.
 * State: dated Deploy Preview probe 2026-12-27 ~10:01 EST —
 * 6 legs CONNECTION_TESTED (that date/leg only);
 * commons.search + loc.search UPSTREAM_ERROR (gateway 502,
 * not retried, not connection-tested). Success here does not
 * claim CONNECTED/LIVE/STAR routing. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const KEYLESS_GET_B_ACTIONS = [
  "commons.search", "openverse.images", "openfda.enforcement",
  "loc.search", "sunrise.times", "usgs.volcanoes",
  "swpc.kp", "grants.search",
];

const UA = "MTI6-GTADWIY-COCKPIT (owner gateway; contact via app)";
const str = (v, max = 300) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
};
const limitOf = (v, dflt, max) =>
  v === undefined ? dflt
    : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const queryOf = (v, required = true) => {
  if (v === undefined && !required) return null;
  const q = str(v, 200);
  return q && !/[\0-\x1f]/.test(q) ? q : undefined;
};
const stripHtml = (v, max = 200) => {
  const s = str(v, 2000);
  if (!s) return null;
  const text = s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.slice(0, max) : null;
};
const httpsUrl = (v) => {
  const s = str(v, 600);
  return s && s.startsWith("https://") ? s : null;
};

function done(source, provider, fields) {
  /* Commons + LOC answered 502 UPSTREAM_ERROR on the dated
   * probe; a later success is not retroactively tested. */
  const tested = source !== "wikimedia-commons"
    && source !== "library-of-congress";
  return envelope(true, source, {
    provider,
    // Commons/LOC success after their dated 502 is CONFIGURED_
    // UNTESTED until a dated Deploy Preview gateway probe record
    // promotes them; never retroactively CONNECTION_TESTED.
    connection: tested ? "CONNECTION_TESTED" : "CONFIGURED_UNTESTED",
    ...(tested ? { connectionTested: "2026-12-27" }
      : { upstreamErrorAt: "2026-12-27" }),
    execution: "DISABLED", ...fields,
  }, null, 200);
}
const bad = (source, msg) => fail("INVALID_REQUEST", msg, 400, source);

async function call(source, url, fetchImpl, init = {}) {
  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(url, {
      ...init,
      headers: { "User-Agent": UA, Accept: "application/json", ...(init.headers || {}) },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) };
  }
  const retryAfter = res.headers && typeof res.headers.get === "function"
    ? res.headers.get("retry-after") : null;
  const extra = retryAfter ? { retryAfter } : undefined;
  if (res.status === 429)
    return { error: fail("RATE_LIMITED", `${source} rate limited; hard stop, no retry, no fallback hop.`, 429, source, extra) };
  if (res.status === 402)
    return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source, extra) };
  if (res.status === 404)
    return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok)
    return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try {
    return { data: await res.json() };
  } catch {
    return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) };
  }
}
const shape = (source) =>
  fail("UPSTREAM_ERROR", `${source} shape mismatch; NO_DATA.`, 502, source);

/* ---- Wikimedia Commons file search (keyless MediaWiki Action
 * API; descriptive User-Agent; licence/author per file). ---- */
async function commons(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("wikimedia-commons", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  if (!query || limit === null) return bad("wikimedia-commons", "query 1-200 chars, limit 1-20.");
  const p = new URLSearchParams({
    action: "query", format: "json", formatversion: "2",
    generator: "search", gsrsearch: query, gsrnamespace: "6",
    gsrlimit: String(limit), prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist",
    iiurlwidth: "640",
  });
  const r = await call("wikimedia-commons",
    `https://commons.wikimedia.org/w/api.php?${p}`, fetchImpl);
  if (r.error) return r.error;
  const pages = isPlainObject(r.data) && isPlainObject(r.data.query)
    ? r.data.query.pages : null;
  if (!Array.isArray(pages)) return shape("Wikimedia Commons");
  const rows = pages.filter(isPlainObject).slice(0, limit).map((pg) => {
    const info = Array.isArray(pg.imageinfo) && isPlainObject(pg.imageinfo[0])
      ? pg.imageinfo[0] : {};
    const meta = isPlainObject(info.extmetadata) ? info.extmetadata : {};
    const metaVal = (k) => isPlainObject(meta[k]) ? meta[k].value : null;
    return {
      title: str(pg.title, 300),
      pageUrl: httpsUrl(info.descriptionurl),
      imageUrl: httpsUrl(info.url), thumbUrl: httpsUrl(info.thumburl),
      width: num(info.width), height: num(info.height),
      mime: str(info.mime, 80),
      licence: str(metaVal("LicenseShortName"), 120),
      licenceUrl: httpsUrl(metaVal("LicenseUrl")),
      artist: stripHtml(metaVal("Artist")),
    };
  });
  const totalHits = isPlainObject(r.data.query.searchinfo)
    ? num(r.data.query.searchinfo.totalhits) : null;
  return done("wikimedia-commons", "Wikimedia Commons", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: totalHits, count: rows.length, rows,
    attribution: "Wikimedia Commons and each file's author (per-file licence)",
    licence: null,
    note: "Licence is per file (licence/licenceUrl/artist carried, null = UNKNOWN, never assumed free). Metadata + URLs only; no image bytes carried.",
  });
}

/* ---- Openverse image search (anonymous tier; official terms:
 * per-work CC licence, Openverse does not verify licence status;
 * anonymous limits in response headers, guard far below). ---- */
async function openverse(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit", "licenseType"])))
    return bad("openverse", "query/limit/licenseType only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  const licenseType = payload.licenseType === undefined ? null : payload.licenseType;
  if (!query || limit === null
      || (licenseType !== null && !["commercial", "modification"].includes(licenseType)))
    return bad("openverse", "query 1-200 chars, limit 1-20 (anonymous page cap), licenseType commercial|modification.");
  const p = new URLSearchParams({ q: query, page_size: String(limit) });
  if (licenseType) p.set("license_type", licenseType);
  const r = await call("openverse", `https://api.openverse.org/v1/images/?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results)) return shape("Openverse");
  const rows = r.data.results.filter(isPlainObject).slice(0, limit).map((x) => ({
    id: str(x.id, 80), title: str(x.title, 300),
    creator: str(x.creator, 200),
    licence: str(x.license, 60), licenceVersion: str(x.license_version, 20),
    licenceUrl: httpsUrl(x.license_url),
    attribution: str(x.attribution, 500),
    landingUrl: httpsUrl(x.foreign_landing_url),
    imageUrl: httpsUrl(x.url), thumbUrl: httpsUrl(x.thumbnail),
    width: num(x.width), height: num(x.height),
  }));
  return done("openverse", "Openverse", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(r.data.result_count), count: rows.length, rows,
    attribution: "Openverse and each work's creator (attribution string per row)",
    licence: null,
    note: "Per-work licence as reported by Openverse, which does not verify licence status; null = UNKNOWN. Anonymous tier, no registration used; 429 = hard stop.",
  });
}

/* ---- openFDA enforcement reports (no key used; official page
 * publishes no-key limits 240/min + 1,000/day/IP beside a
 * key-required line — see header. CC0 data, disclaimer carried
 * as a flag; never medical advice). ---- */
async function openfda(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit", "endpoint"])))
    return bad("openfda", "query/limit/endpoint only.");
  const query = queryOf(payload.query, false);
  const limit = limitOf(payload.limit, 10, 25);
  const endpoint = payload.endpoint === undefined ? "drug" : payload.endpoint;
  if (query === undefined || limit === null
      || !["drug", "food", "device"].includes(endpoint))
    return bad("openfda", "query optional 1-200 chars, limit 1-25, endpoint drug|food|device.");
  const p = new URLSearchParams({ limit: String(limit), sort: "report_date:desc" });
  if (query) p.set("search", `product_description:"${query.replace(/["\\]/g, " ")}"`);
  const r = await call("openfda",
    `https://api.fda.gov/${endpoint}/enforcement.json?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results)) return shape("openFDA");
  const meta = isPlainObject(r.data.meta) ? r.data.meta : {};
  const resultsMeta = isPlainObject(meta.results) ? meta.results : {};
  const rows = r.data.results.filter(isPlainObject).slice(0, limit).map((x) => ({
    recallNumber: str(x.recall_number, 60),
    productDescription: str(x.product_description, 400),
    reason: str(x.reason_for_recall, 400),
    classification: str(x.classification, 40),
    status: str(x.status, 60),
    reportDate: str(x.report_date, 20),
    recallInitiationDate: str(x.recall_initiation_date, 20),
    city: str(x.city, 100), state: str(x.state, 60),
    country: str(x.country, 60),
    voluntaryMandated: str(x.voluntary_mandated, 60),
  }));
  return done("openfda", "openFDA", {
    state: rows.length ? "RESULTS" : "NO_DATA", endpoint,
    query, reportedTotal: num(resultsMeta.total),
    lastUpdated: str(meta.last_updated, 40),
    disclaimerPresent: typeof meta.disclaimer === "string" && meta.disclaimer.length > 0,
    count: rows.length, rows,
    attribution: "openFDA / U.S. Food and Drug Administration",
    licence: "CC0 (openFDA licence page, unless otherwise noted)",
    note: "Enforcement reports as reported, unvalidated; not medical advice and not a safety verdict on any product. No API key used (see handler header caveat).",
  });
}

/* ---- Library of Congress JSON search (official: no API key or
 * authentication; 20 req/min JSON API limit, guard far below;
 * format endpoints only, never /search/; rights per item, the
 * Library generally does not own rights). ---- */
async function loc(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit", "format"])))
    return bad("library-of-congress", "query/limit/format only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  const format = payload.format === undefined ? "photos" : payload.format;
  if (!query || limit === null || !["photos", "maps", "books"].includes(format))
    return bad("library-of-congress", "query 1-200 chars, limit 1-20, format photos|maps|books.");
  // at=results,pagination: LOC documented field slimming. Direct
  // checks 2026-12-29 timed out >20s with and without it (gateway
  // timeout is 10s), so LOC stays UPSTREAM_ERROR until a dated
  // gateway probe answers; slimming only shrinks a success body.
  const p = new URLSearchParams({ q: query, fo: "json", c: String(limit), sp: "1", at: "results,pagination" });
  const r = await call("library-of-congress",
    `https://www.loc.gov/${format}/?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results)) return shape("Library of Congress");
  const rows = r.data.results.filter(isPlainObject).slice(0, limit).map((x) => ({
    title: str(x.title, 400), date: str(x.date, 40),
    url: httpsUrl(x.url), imageUrl: httpsUrl(x.image_url),
    contributors: Array.isArray(x.contributor)
      ? x.contributor.filter((c) => typeof c === "string").slice(0, 6) : [],
    rights: str(x.rights, 300) ?? str(x.rights_advisory, 300),
  }));
  const pagination = isPlainObject(r.data.pagination) ? r.data.pagination : {};
  return done("library-of-congress", "Library of Congress", {
    state: rows.length ? "RESULTS" : "NO_DATA", query, format,
    reportedTotal: num(pagination.of), count: rows.length, rows,
    attribution: "Library of Congress (loc.gov) and item contributors",
    licence: null,
    note: "Catalogue metadata only. Rights are per item (rights carried where reported, null = UNKNOWN); the Library generally does not own rights in collection materials.",
  });
}

/* ---- Sunrise-Sunset times (free, no key; attribution with a
 * visible link required wherever shown; reasonable volume). ---- */
async function sunrise(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["lat", "lon", "date"])))
    return bad("sunrise-sunset", "lat/lon/date only.");
  const lat = num(payload.lat), lon = num(payload.lon);
  const date = payload.date === undefined ? null : str(payload.date, 10);
  if (lat === null || lon === null || lat < -90 || lat > 90 || lon < -180 || lon > 180
      || (payload.date !== undefined && (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date))))
    return bad("sunrise-sunset", "lat -90..90, lon -180..180, date YYYY-MM-DD optional.");
  const p = new URLSearchParams({ lat: String(lat), lng: String(lon), formatted: "0" });
  if (date) p.set("date", date);
  const r = await call("sunrise-sunset",
    `https://api.sunrise-sunset.org/json?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !isPlainObject(r.data.results)
      || r.data.status !== "OK") return shape("Sunrise-Sunset");
  const x = r.data.results;
  return done("sunrise-sunset", "Sunrise-Sunset.org", {
    state: "RESULTS", lat, lon, date,
    sunriseUtc: str(x.sunrise, 40), sunsetUtc: str(x.sunset, 40),
    solarNoonUtc: str(x.solar_noon, 40),
    dayLengthSeconds: num(x.day_length),
    civilTwilightBeginUtc: str(x.civil_twilight_begin, 40),
    civilTwilightEndUtc: str(x.civil_twilight_end, 40),
    attribution: "Sun data by Sunrise-Sunset.org (https://sunrise-sunset.org)",
    licence: "Free to use with required attribution link",
    note: "Computed sun times in UTC for the point/date; absent field = null, never invented. Attribution link required wherever this is shown.",
  });
}

/* ---- USGS elevated volcanoes (HANS public API, no key
 * documented; US/US-monitored volcanoes above NORMAL only.
 * Empty list is a measured zero, not UNKNOWN. A WAF 403 answers
 * UPSTREAM_ERROR honestly.) ---- */
async function volcanoes(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"])))
    return bad("usgs-volcanoes", "limit only.");
  const limit = limitOf(payload.limit, 25, 50);
  if (limit === null) return bad("usgs-volcanoes", "limit 1-50.");
  const r = await call("usgs-volcanoes",
    "https://volcanoes.usgs.gov/hans-public/api/volcano/getElevatedVolcanoes", fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("USGS volcanoes");
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((x) => ({
    vnum: str(x.vnum, 20) ?? (num(x.vnum) !== null ? String(num(x.vnum)) : null),
    name: str(x.volcano_name, 160) ?? str(x.volcanoName, 160) ?? str(x.name, 160),
    observatory: str(x.observatory, 160),
    colorCode: str(x.color_code, 40) ?? str(x.colorCode, 40)
      ?? str(x.aviation_color_code, 40),
    alertLevel: str(x.alert_level, 40) ?? str(x.alertLevel, 40),
    noticeId: str(x.notice_identifier, 160) ?? str(x.noticeIdentifier, 160),
    noticeType: str(x.notice_type, 80) ?? str(x.noticeType, 80),
    noticeSentAt: str(x.notice_send_time, 60) ?? str(x.send_time, 60),
    noticeUrl: httpsUrl(x.notice_url) ?? httpsUrl(x.url),
    lat: num(x.latitude) ?? num(x.lat), lon: num(x.longitude) ?? num(x.lon),
  }));
  return done("usgs-volcanoes", "USGS Volcano Hazards Program (HANS)", {
    state: rows.length ? "RESULTS" : "NO_ELEVATED_REPORTED",
    reportedTotal: r.data.length, count: rows.length, rows,
    attribution: "U.S. Geological Survey Volcano Hazards Program",
    licence: "US government data, public domain (credit USGS)",
    note: "Only volcanoes currently above NORMAL (YELLOW/ORANGE/RED or ADVISORY/WATCH/WARNING) are listed; an empty list is a measured zero elevated, not UNKNOWN and not an all-clear for unmonitored volcanoes. Notice text not carried.",
  });
}

/* ---- NOAA SWPC planetary Kp (public JSON product, no key;
 * 3-hour periods, recent values preliminary/revisable). ---- */
async function swpcKp(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"])))
    return bad("noaa-swpc", "limit only.");
  const limit = limitOf(payload.limit, 8, 24);
  if (limit === null) return bad("noaa-swpc", "limit 1-24.");
  const r = await call("noaa-swpc",
    "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json", fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("NOAA SWPC");
  const all = r.data.filter(isPlainObject).map((x) => ({
    timeTag: str(x.time_tag, 40), kp: num(x.Kp) ?? num(x.kp),
    aRunning: num(x.a_running), stationCount: num(x.station_count),
  }));
  const rows = all.slice(-limit);
  return done("noaa-swpc", "NOAA Space Weather Prediction Center", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedTotal: all.length, count: rows.length, rows,
    latest: rows.length ? rows[rows.length - 1] : null,
    attribution: "NOAA / National Weather Service Space Weather Prediction Center",
    licence: "US government work, public domain",
    note: "Planetary Kp per 3-hour UTC period as reported; recent periods are preliminary and can be revised. Absent Kp = null, never 0; a reported 0 is a real quiet reading.",
  });
}

/* ---- Grants.gov search2 (official: authentication not
 * required for search2; POST search only, no application, no
 * eligibility/amount in hits — UNKNOWN, verify on listing). ---- */
async function grants(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["keyword", "limit", "oppStatuses"])))
    return bad("grants-gov", "keyword/limit/oppStatuses only.");
  const keyword = queryOf(payload.keyword, false);
  const limit = limitOf(payload.limit, 10, 25);
  const oppStatuses = payload.oppStatuses === undefined
    ? "posted|forecasted" : payload.oppStatuses;
  const allowed = ["posted", "forecasted", "closed", "archived"];
  if (keyword === undefined || limit === null
      || typeof oppStatuses !== "string"
      || !oppStatuses.split("|").every((s) => allowed.includes(s)))
    return bad("grants-gov", "keyword optional, limit 1-25, oppStatuses pipe list of posted|forecasted|closed|archived.");
  const r = await call("grants-gov", "https://api.grants.gov/v1/api/search2",
    fetchImpl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        keyword: keyword ?? "", oppStatuses, rows: limit,
        startRecordNum: 0, sortBy: "openDate|desc",
      }),
    });
  if (r.error) return r.error;
  const data = isPlainObject(r.data) ? r.data.data : null;
  if (!isPlainObject(data) || !Array.isArray(data.oppHits)) return shape("Grants.gov");
  const rows = data.oppHits.filter(isPlainObject).slice(0, limit).map((x) => {
    const id = str(x.id, 40) ?? (num(x.id) !== null ? String(num(x.id)) : null);
    return {
      id, number: str(x.number, 80), title: str(x.title, 400),
      agency: str(x.agency, 200), agencyCode: str(x.agencyCode, 40),
      oppStatus: str(x.oppStatus, 40),
      openDate: str(x.openDate, 20), closeDate: str(x.closeDate, 20),
      url: id ? `https://www.grants.gov/search-results-detail/${encodeURIComponent(id)}` : null,
      eligibility: null, awardAmount: null,
    };
  });
  return done("grants-gov", "Grants.gov", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    keyword, oppStatuses, reportedTotal: num(data.hitCount),
    count: rows.length, rows,
    attribution: "Federal grant opportunities via Grants.gov (official U.S. source)",
    licence: "US federal listings, public; verify terms on the official notice",
    note: "Search hits only: eligibility and award amounts are not in search2 hits (null = UNKNOWN, verify on Grants.gov). Observation only; no application is submitted and no return is promised.",
  });
}

export async function handleKeylessGetBLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "commons.search": return commons(p, fetchImpl);
    case "openverse.images": return openverse(p, fetchImpl);
    case "openfda.enforcement": return openfda(p, fetchImpl);
    case "loc.search": return loc(p, fetchImpl);
    case "sunrise.times": return sunrise(p, fetchImpl);
    case "usgs.volcanoes": return volcanoes(p, fetchImpl);
    case "swpc.kp": return swpcKp(p, fetchImpl);
    case "grants.search": return grants(p, fetchImpl);
    default: return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
}
export function keylessGetBCanExecute() { return false; }
