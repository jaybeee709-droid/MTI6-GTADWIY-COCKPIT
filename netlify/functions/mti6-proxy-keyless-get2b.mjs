/* MTI6 get2 lane B (2026-12-27): next keyless gateway legs —
 * DBpedia Lookup, MusicBrainz artist search, Open Food Facts
 * product, BLS public series (unregistered v1), FCC census
 * block, Census Geocoder, Wikidata entity search, TVmaze shows.
 *
 * Census check first (gateway actions, not browser fetchers):
 * none of these was a gateway action at 149 actions / 95
 * families (browser/direct consumers exist for some, e.g.
 * Wikidata — a browser fetcher is not a gateway leg).
 * census.geocode joins the existing keyed census family
 * (census.population); the geocoder leg itself is keyless.
 * Skipped honestly: REST Countries (v5 key required),
 * Nominatim / USGS water / NOAA / GBIF (already wired legs or
 * consumers), BLS v2 registered tier (registration key —
 * only the unregistered v1 surface is used, 25 queries/day).
 *
 * Read/observation only; execution DISABLED. No key/account.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters only. 429/402 = hard stop, no retry, no fallback
 * hop inside the action. Absent = null, never 0; reported 0
 * stays 0. Bodies normalized field-by-field, never echoed.
 * State: CONNECTION_TESTED 2026-12-27 ~17:22 EST (dated
 * Deploy Preview probes, all 8 legs ok RESULTS; record in
 * src/dated-probes-get2b-2026-12-27.ts). That date/leg only:
 * never CONNECTED/LIVE/STAR-authorized. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const KEYLESS_GET2_B_ACTIONS = [
  "dbpedia.lookup", "musicbrainz.artists", "openfoodfacts.product",
  "bls.series", "fcc.block", "census.geocode",
  "wikidata.search", "tvmaze.shows",
];

const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const str = (v, max = 300) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const firstStr = (v, max = 300) =>
  Array.isArray(v) ? str(v.find((x) => typeof x === "string"), max) : str(v, max);
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "" && v.trim() !== "-") {
    const n = Number(v.replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  return null;
};
const limitOf = (v, dflt, max) =>
  v === undefined ? dflt
    : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const queryOf = (v) => {
  const q = str(v, 200);
  return q && !/[\0-\x1f]/.test(q) ? q : undefined;
};
const stripHtml = (v, max = 300) => {
  const s = str(v, 2000);
  if (!s) return null;
  const text = s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.slice(0, max) : null;
};
const httpsUrl = (v) => {
  const s = str(v, 600);
  return s && s.startsWith("https://") ? s : null;
};
const strList = (v, max = 8) => Array.isArray(v)
  ? v.filter((x) => typeof x === "string" && x.trim()).slice(0, max) : [];

function done(source, provider, fields) {
  return envelope(true, source, {
    provider, connection: "CONNECTION_TESTED",
    execution: "DISABLED", ...fields,
  }, null, 200);
}
const bad = (source, msg) => fail("INVALID_REQUEST", msg, 400, source);
const shape = (source) =>
  fail("UPSTREAM_ERROR", `${source} shape mismatch; NO_DATA.`, 502, source);

async function call(source, url, fetchImpl, rateLimitedStatuses = []) {
  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) };
  }
  if (res.status === 429 || rateLimitedStatuses.includes(res.status))
    return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP ${res.status}); hard stop, no retry, no fallback hop.`, 429, source) };
  if (res.status === 402)
    return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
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

/* ---- DBpedia Lookup (keyless; CC BY-SA 3.0 / GFDL, attribute
 * DBpedia + Wikipedia; descriptive User-Agent). ---- */
async function dbpedia(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("dbpedia", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  if (!query || limit === null) return bad("dbpedia", "query 1-200 chars, limit 1-20.");
  const p = new URLSearchParams({ query, maxResults: String(limit), format: "json" });
  const r = await call("dbpedia", `https://lookup.dbpedia.org/api/search?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.docs)) return shape("DBpedia");
  const rows = r.data.docs.filter(isPlainObject).slice(0, limit).map((x) => ({
    resource: httpsUrl(firstStr(x.resource, 600)),
    label: firstStr(x.label, 300),
    comment: firstStr(x.comment, 400),
    categories: strList(x.categories),
    types: strList(x.typeName),
    refCount: num(x.refCount),
  }));
  return done("dbpedia", "DBpedia Lookup", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    count: rows.length, rows,
    attribution: "DBpedia and Wikipedia contributors",
    licence: "CC BY-SA 3.0 and GFDL (DBpedia knowledge base)",
    note: "Entity lookup metadata only; snapshot data can lag Wikipedia. Absent field = null, never invented.",
  });
}

/* ---- MusicBrainz artist search (official: no API key
 * currently, meaningful User-Agent required, max 1 call/sec;
 * core data CC0, supplementary tags/ratings CC BY-NC-SA 3.0 —
 * supplementary fields are not carried; non-commercial service
 * term noted. Rate limit answers 503 = hard stop here). ---- */
async function musicbrainz(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("musicbrainz", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  if (!query || limit === null) return bad("musicbrainz", "query 1-200 chars, limit 1-20.");
  const lucene = `artist:"${query.replace(/["\\]/g, " ")}"`;
  const p = new URLSearchParams({ query: lucene, fmt: "json", limit: String(limit) });
  const r = await call("musicbrainz",
    `https://musicbrainz.org/ws/2/artist/?${p}`, fetchImpl, [503]);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.artists)) return shape("MusicBrainz");
  const rows = r.data.artists.filter(isPlainObject).slice(0, limit).map((x) => {
    const life = isPlainObject(x["life-span"]) ? x["life-span"] : {};
    const area = isPlainObject(x.area) ? x.area : {};
    return {
      id: str(x.id, 60), name: str(x.name, 300),
      sortName: str(x["sort-name"], 300),
      type: str(x.type, 60), country: str(x.country, 10),
      area: str(area.name, 200),
      disambiguation: str(x.disambiguation, 300),
      score: num(x.score),
      begin: str(life.begin, 20), end: str(life.end, 20),
      ended: typeof life.ended === "boolean" ? life.ended : null,
    };
  });
  return done("musicbrainz", "MusicBrainz", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(r.data.count), count: rows.length, rows,
    attribution: "MusicBrainz (MetaBrainz Foundation)",
    licence: "Core data CC0; supplementary data CC BY-NC-SA 3.0 (not carried)",
    note: "Artist metadata only, no audio. Official limit 1 call/sec with meaningful User-Agent; guard far below, 503/429 = hard stop. Non-commercial service term applies upstream.",
  });
}

/* ---- Open Food Facts product by barcode (reads need no
 * authentication beyond a custom User-Agent; product reads
 * 15/min/IP, guard far below; database ODbL, contents DbCL,
 * images CC BY-SA — image URLs are not carried). ---- */
async function openfoodfacts(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["barcode"])))
    return bad("openfoodfacts", "barcode only.");
  const barcode = str(payload.barcode, 14);
  if (!barcode || !/^\d{8,14}$/.test(barcode))
    return bad("openfoodfacts", "barcode 8-14 digits.");
  const fields = "code,product_name,brands,quantity,nutriscore_grade,"
    + "nova_group,ecoscore_grade,allergens_tags,ingredients_text,"
    + "labels_tags,countries_tags,nutriments";
  const r = await call("openfoodfacts",
    `https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=${fields}`,
    fetchImpl, [503]);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("Open Food Facts");
  const x = isPlainObject(r.data.product) ? r.data.product : null;
  if (!x || num(r.data.status) === 0)
    return done("openfoodfacts", "Open Food Facts", {
      state: "NO_DATA", barcode, product: null,
      attribution: "Open Food Facts contributors",
      licence: "Database ODbL 1.0; contents DbCL 1.0",
      note: "No product reported for that barcode; NO_DATA, never invented.",
    });
  const nut = isPlainObject(x.nutriments) ? x.nutriments : {};
  return done("openfoodfacts", "Open Food Facts", {
    state: "RESULTS", barcode,
    product: {
      code: str(x.code, 20), name: str(x.product_name, 300),
      brands: str(x.brands, 300), quantity: str(x.quantity, 80),
      nutriscoreGrade: str(x.nutriscore_grade, 10),
      novaGroup: num(x.nova_group),
      ecoscoreGrade: str(x.ecoscore_grade, 20),
      allergens: strList(x.allergens_tags, 12),
      ingredients: str(x.ingredients_text, 600),
      labels: strList(x.labels_tags, 12),
      countries: strList(x.countries_tags, 12),
      energyKcal100g: num(nut["energy-kcal_100g"]),
      sugars100g: num(nut.sugars_100g),
      salt100g: num(nut.salt_100g),
      proteins100g: num(nut.proteins_100g),
    },
    attribution: "Open Food Facts contributors",
    licence: "Database ODbL 1.0; contents DbCL 1.0; images CC BY-SA (not carried)",
    note: "Crowd-sourced label data as reported, completeness varies; absent nutrient = null, never 0. Not dietary/medical advice.",
  });
}

/* ---- BLS public series, UNREGISTERED v1 only (official FAQ:
 * v2 requires registration; unregistered = 25 queries/day,
 * 25 series/query, 10 years. Guard budget far below 25/day.
 * US government data, cite BLS. Value "-" = null). ---- */
async function bls(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["seriesId", "limit"])))
    return bad("bls", "seriesId/limit only.");
  const seriesId = str(payload.seriesId, 25);
  const limit = limitOf(payload.limit, 25, 60);
  if (!seriesId || !/^[A-Za-z0-9]{3,25}$/.test(seriesId) || limit === null)
    return bad("bls", "seriesId 3-25 alphanumerics, limit 1-60.");
  const id = seriesId.toUpperCase();
  const r = await call("bls",
    `https://api.bls.gov/publicAPI/v1/timeseries/data/${id}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("BLS");
  if (r.data.status !== "REQUEST_SUCCEEDED") {
    const msg = Array.isArray(r.data.message)
      ? r.data.message.filter((m) => typeof m === "string").join(" ") : "";
    if (/exceed|limit|quota/i.test(msg))
      return fail("RATE_LIMITED", "BLS unregistered daily limit reported; hard stop, no retry.", 429, "bls");
    return fail("UPSTREAM_ERROR", "BLS did not succeed for that series; NO_DATA.", 502, "bls");
  }
  const series = isPlainObject(r.data.Results) && Array.isArray(r.data.Results.series)
    ? r.data.Results.series.filter(isPlainObject) : null;
  if (!series) return shape("BLS");
  const first = series[0] || {};
  const data = Array.isArray(first.data) ? first.data.filter(isPlainObject) : [];
  const rows = data.slice(0, limit).map((x) => ({
    year: num(x.year), period: str(x.period, 10),
    periodName: str(x.periodName, 40),
    value: num(x.value),
    footnotes: Array.isArray(x.footnotes)
      ? x.footnotes.filter(isPlainObject)
        .map((f) => str(f.text, 200)).filter(Boolean).slice(0, 4) : [],
  }));
  return done("bls", "U.S. Bureau of Labor Statistics", {
    state: rows.length ? "RESULTS" : "NO_DATA", seriesId: id,
    reportedTotal: data.length, count: rows.length, rows,
    attribution: "U.S. Bureau of Labor Statistics (cite BLS as source)",
    licence: "US government data, public domain",
    note: "Unregistered v1 surface only (25 queries/day upstream, guard far below); no catalog/calculations. Absent/suppressed value = null, never 0; a reported 0 is real. Observation only, never a trade signal.",
  });
}

/* ---- FCC census block conversion (public Geo API, no auth
 * documented; US federal data. Outside coverage = NO_DATA,
 * never a guessed block). ---- */
async function fcc(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["lat", "lon", "censusYear"])))
    return bad("fcc", "lat/lon/censusYear only.");
  const lat = num(payload.lat), lon = num(payload.lon);
  const censusYear = payload.censusYear === undefined ? 2020 : payload.censusYear;
  if (lat === null || lon === null || lat < -90 || lat > 90
      || lon < -180 || lon > 180 || ![2010, 2020].includes(censusYear))
    return bad("fcc", "lat -90..90, lon -180..180, censusYear 2010|2020.");
  const p = new URLSearchParams({
    latitude: String(lat), longitude: String(lon),
    censusYear: String(censusYear), format: "json",
  });
  const r = await call("fcc", `https://geo.fcc.gov/api/census/block/find?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("FCC");
  const block = isPlainObject(r.data.Block) ? r.data.Block : {};
  const county = isPlainObject(r.data.County) ? r.data.County : {};
  const state = isPlainObject(r.data.State) ? r.data.State : {};
  const blockFips = str(block.FIPS, 20);
  return done("fcc", "Federal Communications Commission (Geo API)", {
    state: blockFips ? "RESULTS" : "NO_DATA", lat, lon, censusYear,
    blockFips, countyFips: str(county.FIPS, 10),
    countyName: str(county.name, 160),
    stateFips: str(state.FIPS, 10), stateCode: str(state.code, 10),
    stateName: str(state.name, 160),
    attribution: "Federal Communications Commission; census geography by U.S. Census Bureau",
    licence: "US federal data, public domain",
    note: "Point-to-census-block conversion for the named census vintage only; no match (water/outside US) = NO_DATA with null fields, never guessed.",
  });
}

/* ---- Census Geocoder one-line address (official service for
 * the general public, no key in the documented request form;
 * US/PR/island areas only; TIGER interpolation, not rooftop).
 * Address is caller-supplied and sent only to this fixed host;
 * it is not echoed back beyond the matched address upstream
 * returns. ---- */
async function censusGeocode(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["address", "limit"])))
    return bad("census-geocoder", "address/limit only.");
  const address = str(payload.address, 300);
  const limit = limitOf(payload.limit, 5, 5);
  if (!address || /[\0-\x1f]/.test(address) || limit === null)
    return bad("census-geocoder", "address 1-300 chars, limit 1-5.");
  const p = new URLSearchParams({
    address, benchmark: "Public_AR_Current", format: "json",
  });
  const r = await call("census-geocoder",
    `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?${p}`, fetchImpl);
  if (r.error) return r.error;
  const matches = isPlainObject(r.data) && isPlainObject(r.data.result)
    && Array.isArray(r.data.result.addressMatches)
    ? r.data.result.addressMatches : null;
  if (!matches) return shape("Census Geocoder");
  const rows = matches.filter(isPlainObject).slice(0, limit).map((x) => {
    const coords = isPlainObject(x.coordinates) ? x.coordinates : {};
    const comp = isPlainObject(x.addressComponents) ? x.addressComponents : {};
    const tiger = isPlainObject(x.tigerLine) ? x.tigerLine : {};
    return {
      matchedAddress: str(x.matchedAddress, 400),
      lat: num(coords.y), lon: num(coords.x),
      city: str(comp.city, 160), state: str(comp.state, 10),
      zip: str(comp.zip, 10),
      tigerLineId: str(tiger.tigerLineId, 30),
      side: str(tiger.side, 10),
    };
  });
  return done("census-geocoder", "U.S. Census Bureau Geocoder", {
    state: rows.length ? "RESULTS" : "NO_MATCH",
    reportedTotal: matches.length, count: rows.length, rows,
    attribution: "U.S. Census Bureau Geocoding Services (MAF/TIGER)",
    licence: "US federal data, public domain",
    note: "TIGER road-network interpolation, not a rooftop point; US/Puerto Rico/island areas only. No match = NO_MATCH, never a guessed coordinate. Keyless leg; census.population stays separately keyed.",
  });
}

/* ---- Wikidata entity search (CC0 structured data, courtesy
 * attribution; Wikimedia User-Agent/robot policy, 429 hard
 * stop; label search is ambiguous — description disambiguates). */
async function wikidata(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit", "language"])))
    return bad("wikidata", "query/limit/language only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  const language = payload.language === undefined ? "en" : str(payload.language, 10);
  if (!query || limit === null || !language || !/^[a-z]{2,3}(-[a-z]{2,8})?$/.test(language))
    return bad("wikidata", "query 1-200 chars, limit 1-20, language like en.");
  const p = new URLSearchParams({
    action: "wbsearchentities", search: query, language,
    uselang: language, type: "item", limit: String(limit), format: "json",
  });
  const r = await call("wikidata", `https://www.wikidata.org/w/api.php?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.search)) return shape("Wikidata");
  const rows = r.data.search.filter(isPlainObject).slice(0, limit).map((x) => {
    const match = isPlainObject(x.match) ? x.match : {};
    return {
      id: str(x.id, 20), label: str(x.label, 300),
      description: str(x.description, 400),
      conceptUrl: httpsUrl(x.concepturi),
      matchType: str(match.type, 40), matchText: str(match.text, 300),
    };
  });
  const info = isPlainObject(r.data.searchinfo) ? r.data.searchinfo : {};
  return done("wikidata", "Wikidata", {
    state: rows.length ? "RESULTS" : "NO_DATA", query, language,
    reportedTotal: num(info.totalhits), count: rows.length, rows,
    attribution: "Wikidata (courtesy attribution; CC0 requires none)",
    licence: "CC0 1.0 (structured data)",
    note: "Label search only; ambiguous names need the description to disambiguate. Absent description = null, never invented.",
  });
}

/* ---- TVmaze show search (keyless public API; CC BY-SA,
 * attribution by linking back via each show url, which is
 * carried; at least 20 calls/10s/IP upstream, guard far below;
 * summary HTML stripped and truncated). ---- */
async function tvmaze(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("tvmaze", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  if (!query || limit === null) return bad("tvmaze", "query 1-200 chars, limit 1-20.");
  const p = new URLSearchParams({ q: query });
  const r = await call("tvmaze", `https://api.tvmaze.com/search/shows?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("TVmaze");
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((x) => {
    const s = isPlainObject(x.show) ? x.show : {};
    const rating = isPlainObject(s.rating) ? s.rating : {};
    const network = isPlainObject(s.network) ? s.network
      : isPlainObject(s.webChannel) ? s.webChannel : {};
    const country = isPlainObject(network.country) ? network.country : {};
    const externals = isPlainObject(s.externals) ? s.externals : {};
    return {
      id: num(s.id), name: str(s.name, 300), url: httpsUrl(s.url),
      type: str(s.type, 60), language: str(s.language, 60),
      genres: strList(s.genres, 8), status: str(s.status, 60),
      runtimeMinutes: num(s.runtime) ?? num(s.averageRuntime),
      premiered: str(s.premiered, 20), ended: str(s.ended, 20),
      ratingAverage: num(rating.average),
      network: str(network.name, 200), countryCode: str(country.code, 10),
      imdbId: str(externals.imdb, 30),
      thetvdbId: num(externals.thetvdb),
      summary: stripHtml(s.summary, 300),
      score: num(x.score),
    };
  });
  return done("tvmaze", "TVmaze", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: r.data.length, count: rows.length, rows,
    attribution: "TVmaze (link back via each show url)",
    licence: "CC BY-SA (attribution + ShareAlike)",
    note: "Show metadata only, no streams. Absent rating/runtime/date = null, never 0. Upstream caches ~60 min, status can lag.",
  });
}

export async function handleKeylessGet2BLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "dbpedia.lookup": return dbpedia(p, fetchImpl);
    case "musicbrainz.artists": return musicbrainz(p, fetchImpl);
    case "openfoodfacts.product": return openfoodfacts(p, fetchImpl);
    case "bls.series": return bls(p, fetchImpl);
    case "fcc.block": return fcc(p, fetchImpl);
    case "census.geocode": return censusGeocode(p, fetchImpl);
    case "wikidata.search": return wikidata(p, fetchImpl);
    case "tvmaze.shows": return tvmaze(p, fetchImpl);
    default: return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
}
export function keylessGet2BCanExecute() { return false; }
