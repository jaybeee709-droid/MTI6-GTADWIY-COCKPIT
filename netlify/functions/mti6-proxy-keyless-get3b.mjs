/* MTI6 get3 lane B (2026-12-27): next keyless gateway legs —
 * Nager.Date holidays, Open-Meteo air quality + geocoding,
 * CoinPaprika ticker, PokeAPI pokemon, Datamuse words,
 * JokeAPI safe joke, Open Library ISBN edition.
 *
 * Census first (gateway actions at 157/102): Frankfurter
 * (fx.rates) and Library of Congress (loc.search) already
 * wired; openmeteo.current / openlibrary.search exist, so
 * airQuality/geocode/isbn join those families as distinct
 * actions. CoinPaprika existed only inside the sovereign
 * price chain, not as a gateway action. Skipped honestly:
 * REST Countries + exchangerate.host (access key required),
 * Bored API (original dead, successor licence unclear),
 * ipapi.co (arbitrary-IP geolocation privacy + tight free
 * cap), Open Library covers binary (per-cover rights
 * UNKNOWN; only the cover id/URL from the edition record is
 * carried), USGS significant-quake variant (not distinct
 * from usgs.quakes).
 *
 * Read/observation only; execution DISABLED. No key/account.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters. 429/402 hard stop, no retry, no fallback hop.
 * Absent = null never 0; reported 0 stays 0. Normalized only.
 * CONFIGURED_UNTESTED until dated Deploy Preview probe. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const KEYLESS_GET3_B_ACTIONS = [
  "nager.holidays", "openmeteo.airQuality", "openmeteo.geocode",
  "coinpaprika.ticker", "pokeapi.pokemon", "datamuse.words",
  "jokeapi.joke", "openlibrary.isbn",
];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const limitOf = (v, d, max) => v === undefined ? d : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const queryOf = (v) => { const q = str(v, 200); return q && !/[\0-\x1f]/.test(q) ? q : undefined; };
const strList = (v, max = 8) => Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).slice(0, max) : [];
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED", ...fields }, null, 200);
const bad = (s, m) => fail("INVALID_REQUEST", m, 400, s);
const shape = (s) => fail("UPSTREAM_ERROR", `${s} shape mismatch; NO_DATA.`, 502, s);

async function call(source, url, fetchImpl) {
  const f = fetchImpl || fetch; let res;
  try {
    res = await f(url, { headers: { "User-Agent": UA, Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) }; }
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
  if (res.status === 404) return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try { return { data: await res.json() }; }
  catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}

/* Nager.Date v4 (no key; MIT project, hosted API terms:
 * private/non-profit free, commercial use needs sponsorship —
 * MTI6 is private single-user, no commercial claim made). */
async function nager(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["countryCode", "year", "limit"]))) return bad("nager", "countryCode/year/limit only.");
  const cc = typeof payload.countryCode === "string" ? payload.countryCode.trim() : null, limit = limitOf(payload.limit, 40, 60);
  const year = payload.year;
  if (!cc || !/^[A-Za-z]{2}$/.test(cc) || !Number.isInteger(year) || year < 2000 || year > 2100 || limit === null)
    return bad("nager", "countryCode 2 letters, year 2000-2100, limit 1-60.");
  const code = cc.toUpperCase();
  const r = await call("nager", `https://nagerholidays.com/api/v4/Holidays/${code}/${year}`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("Nager.Date");
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((x) => ({
    date: str(x.date, 20), name: str(x.name, 300), localName: str(x.localName, 300),
    countryCode: str(x.countryCode, 10) ?? code,
    global: typeof x.global === "boolean" ? x.global : null,
    fixed: typeof x.fixed === "boolean" ? x.fixed : null,
    types: strList(x.holidayTypes ?? x.types),
    subdivisions: strList(x.subdivisionCodes ?? x.counties, 12),
  }));
  return done("nager", "Nager.Date", { state: rows.length ? "RESULTS" : "NO_DATA",
    countryCode: code, year, reportedTotal: r.data.length, count: rows.length, rows,
    attribution: "Nager.Date (nagerholidays.com)",
    licence: "MIT project; hosted API free for private/non-profit use, commercial use requires sponsorship",
    note: "Holiday reference only; regional rows carry subdivision codes, global=false is not nationwide. Lunar-calendar holidays can shift with moon sighting; verify official sources when it matters." });
}

/* Open-Meteo air quality (keyless non-commercial, CC BY 4.0;
 * CAMS model output, not a station measurement). */
async function airQuality(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["lat", "lon"]))) return bad("openmeteo-air", "lat/lon only.");
  const lat = num(payload.lat), lon = num(payload.lon);
  if (lat === null || lon === null || lat < -90 || lat > 90 || lon < -180 || lon > 180)
    return bad("openmeteo-air", "lat -90..90, lon -180..180.");
  const p = new URLSearchParams({ latitude: String(lat), longitude: String(lon),
    current: "european_aqi,us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,carbon_monoxide",
    timezone: "auto" });
  const r = await call("openmeteo-air", `https://air-quality-api.open-meteo.com/v1/air-quality?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !isPlainObject(r.data.current)) return shape("Open-Meteo Air Quality");
  const c = r.data.current, u = isPlainObject(r.data.current_units) ? r.data.current_units : {};
  return done("openmeteo-air", "Open-Meteo Air Quality (CAMS)", { state: "RESULTS", lat, lon,
    time: str(c.time, 40), timezone: str(r.data.timezone, 80),
    europeanAqi: num(c.european_aqi), usAqi: num(c.us_aqi),
    pm25: num(c.pm2_5), pm10: num(c.pm10), ozone: num(c.ozone),
    nitrogenDioxide: num(c.nitrogen_dioxide), carbonMonoxide: num(c.carbon_monoxide),
    units: { pm25: str(u.pm2_5, 30), pm10: str(u.pm10, 30), ozone: str(u.ozone, 30) },
    attribution: "Air quality data by Open-Meteo.com (Copernicus CAMS)",
    licence: "CC BY 4.0; free tier non-commercial",
    note: "Modelled CAMS values for the grid cell, not a local station reading and not health advice. Absent pollutant = null, never 0; reported 0 is real." });
}

/* Open-Meteo geocoding (keyless; GeoNames-derived, CC BY). */
async function geocode(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit", "countryCode"]))) return bad("openmeteo-geocode", "query/limit/countryCode only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 5, 10);
  const cc = payload.countryCode === undefined ? null : typeof payload.countryCode === "string" ? payload.countryCode.trim() : null;
  if (!query || limit === null || (payload.countryCode !== undefined && (!cc || !/^[A-Za-z]{2}$/.test(cc))))
    return bad("openmeteo-geocode", "query 1-200 chars, limit 1-10, countryCode 2 letters.");
  const p = new URLSearchParams({ name: query, count: String(limit), language: "en", format: "json" });
  if (cc) p.set("countryCode", cc.toUpperCase());
  const r = await call("openmeteo-geocode", `https://geocoding-api.open-meteo.com/v1/search?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("Open-Meteo Geocoding");
  const results = Array.isArray(r.data.results) ? r.data.results : [];
  const rows = results.filter(isPlainObject).slice(0, limit).map((x) => ({
    id: num(x.id), name: str(x.name, 300), lat: num(x.latitude), lon: num(x.longitude),
    country: str(x.country, 160), countryCode: str(x.country_code, 10),
    admin1: str(x.admin1, 160), population: num(x.population),
    timezone: str(x.timezone, 80), featureCode: str(x.feature_code, 20),
  }));
  return done("openmeteo-geocode", "Open-Meteo Geocoding", {
    state: rows.length ? "RESULTS" : "NO_DATA", query, count: rows.length, rows,
    attribution: "Geocoding by Open-Meteo.com; place data GeoNames",
    licence: "CC BY 4.0 (Open-Meteo data; GeoNames CC BY); free tier non-commercial",
    note: "Place-name search, ambiguous names need country/admin1 to disambiguate. Absent population = null, never 0." });
}

/* CoinPaprika ticker (official docs: most endpoints without
 * a key; free 20,000/month per IP, 10 req/s, personal use).
 * Observation only — never a trade/return claim. */
async function coinpaprika(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["coinId"]))) return bad("coinpaprika", "coinId only.");
  const coinId = str(payload.coinId, 80);
  if (!coinId || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(coinId))
    return bad("coinpaprika", "coinId like btc-bitcoin (lowercase slug).");
  const r = await call("coinpaprika",
    `https://api.coinpaprika.com/v1/tickers/${coinId}?quotes=USD`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !isPlainObject(r.data.quotes)) return shape("CoinPaprika");
  const q = isPlainObject(r.data.quotes.USD) ? r.data.quotes.USD : {};
  return done("coinpaprika", "CoinPaprika", { state: "RESULTS", coinId,
    id: str(r.data.id, 80), name: str(r.data.name, 200), symbol: str(r.data.symbol, 30),
    rank: num(r.data.rank), priceUsd: num(q.price),
    volume24hUsd: num(q.volume_24h), marketCapUsd: num(q.market_cap),
    percentChange24h: num(q.percent_change_24h),
    percentChange7d: num(q.percent_change_7d),
    athPriceUsd: num(q.ath_price), athDate: str(q.ath_date, 40),
    totalSupply: num(r.data.total_supply), maxSupply: num(r.data.max_supply),
    lastUpdated: str(r.data.last_updated, 40),
    attribution: "CoinPaprika",
    licence: "Free plan personal use; commercial/redistribution needs a paid plan",
    note: "Aggregated observation only, free data can lag minutes; absent field = null, never 0. Not a quote to trade on, no return promised, execution DISABLED." });
}

/* PokeAPI (keyless, fair-use cache policy; Pokemon IP belongs
 * to Nintendo/Game Freak/Creatures — metadata only, sprites
 * not carried). */
async function pokeapi(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["nameOrId"]))) return bad("pokeapi", "nameOrId only.");
  const raw = str(payload.nameOrId, 60);
  if (!raw || !/^[A-Za-z0-9-]+$/.test(raw)) return bad("pokeapi", "nameOrId letters/digits/hyphens.");
  const key = raw.toLowerCase();
  const r = await call("pokeapi", `https://pokeapi.co/api/v2/pokemon/${key}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || num(r.data.id) === null) return shape("PokeAPI");
  const named = (v) => Array.isArray(v) ? v.filter(isPlainObject)
    .map((x) => str(isPlainObject(x.type) ? x.type.name : isPlainObject(x.ability) ? x.ability.name : null, 80))
    .filter(Boolean).slice(0, 8) : [];
  const stats = Array.isArray(r.data.stats) ? r.data.stats.filter(isPlainObject).slice(0, 8).map((x) => ({
    name: str(isPlainObject(x.stat) ? x.stat.name : null, 60), baseStat: num(x.base_stat) })) : [];
  return done("pokeapi", "PokeAPI", { state: "RESULTS", nameOrId: key,
    id: num(r.data.id), name: str(r.data.name, 120),
    heightDecimetres: num(r.data.height), weightHectograms: num(r.data.weight),
    baseExperience: num(r.data.base_experience),
    types: named(r.data.types), abilities: named(r.data.abilities), stats,
    attribution: "PokeAPI (pokeapi.co); Pokemon and names are trademarks of Nintendo/Game Freak/Creatures Inc.",
    licence: "API keyless under fair-use/cache policy; underlying game IP not licensed here",
    note: "Game metadata only; sprites/artwork not carried. Cache locally per fair-use policy; absent field = null, never 0." });
}

/* Datamuse words (keyless today, 100k/day guidance,
 * acknowledge Datamuse; secondary reports say a key will be
 * required from 2027-02-01 — recheck before that date, this
 * leg must not silently keep claiming keyless after it). */
async function datamuse(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "relation", "limit"]))) return bad("datamuse", "query/relation/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 20);
  const relation = payload.relation === undefined ? "ml" : str(payload.relation, 10);
  if (!query || limit === null || !["ml", "rel_syn", "rel_rhy", "sl"].includes(relation))
    return bad("datamuse", "query 1-200 chars, relation ml|rel_syn|rel_rhy|sl, limit 1-20.");
  const p = new URLSearchParams({ [relation]: query, max: String(limit) });
  const r = await call("datamuse", `https://api.datamuse.com/words?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("Datamuse");
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((x) => ({
    word: str(x.word, 120), score: num(x.score), tags: strList(x.tags, 8) }));
  return done("datamuse", "Datamuse", { state: rows.length ? "RESULTS" : "NO_DATA",
    query, relation, reportedTotal: r.data.length, count: rows.length, rows,
    attribution: "Datamuse API (datamuse.com)",
    licence: "Keyless use with acknowledgement; contact Datamuse for customer-facing apps",
    note: "Word-finding scores are Datamuse ranking, not definitions. Keyless status reported to change 2027-02-01; recheck terms before then. Absent score = null." });
}

/* JokeAPI (official: no token/payment, 120 req/min). Safe
 * mode + all blacklist flags are FIXED here; Dark category
 * is not offered, and an unsafe-flagged answer is dropped. */
async function jokeapi(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["category"]))) return bad("jokeapi", "category only.");
  const category = payload.category === undefined ? "Any" : str(payload.category, 20);
  if (!["Any", "Programming", "Misc", "Pun", "Spooky", "Christmas"].includes(category))
    return bad("jokeapi", "category Any|Programming|Misc|Pun|Spooky|Christmas (Dark not offered).");
  const p = new URLSearchParams({
    blacklistFlags: "nsfw,religious,political,racist,sexist,explicit", "safe-mode": "" });
  const r = await call("jokeapi", `https://v2.jokeapi.dev/joke/${category}?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("JokeAPI");
  const flags = isPlainObject(r.data.flags) ? r.data.flags : {};
  const unsafe = r.data.error === true || r.data.safe !== true
    || Object.values(flags).some((v) => v === true);
  if (unsafe) return done("jokeapi", "JokeAPI", { state: "NO_DATA", category, joke: null,
    attribution: "JokeAPI (Sv443)", licence: "MIT (service); jokes as served",
    note: "Answer was error/unsafe-flagged and was dropped, never shown. Safe-mode + blacklist are fixed in this leg." });
  return done("jokeapi", "JokeAPI", { state: "RESULTS", category,
    joke: { id: num(r.data.id), category: str(r.data.category, 40),
      type: str(r.data.type, 20), text: str(r.data.joke, 1000),
      setup: str(r.data.setup, 1000), delivery: str(r.data.delivery, 1000),
      safe: true },
    attribution: "JokeAPI (Sv443)", licence: "MIT (service); jokes as served",
    note: "Safe-mode + all blacklist flags fixed upstream; 120 req/min upstream, guard far below. Absent text/setup = null per joke type." });
}

/* Open Library ISBN edition (keyless; /isbn redirects to the
 * edition record — fetch follows it on the same fixed host
 * family; catalogue metadata, cover rights per-cover UNKNOWN
 * so only the cover id + constructed URL are carried). */
async function openlibraryIsbn(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["isbn"]))) return bad("openlibrary-isbn", "isbn only.");
  const raw = str(payload.isbn, 20);
  const isbn = raw ? raw.replace(/[-\s]/g, "").toUpperCase() : null;
  if (!isbn || !/^(\d{9}[\dX]|\d{13})$/.test(isbn)) return bad("openlibrary-isbn", "isbn 10 or 13 chars, hyphens allowed.");
  const r = await call("openlibrary-isbn", `https://openlibrary.org/isbn/${isbn}.json`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !str(r.data.title, 400)) return shape("Open Library ISBN");
  const covers = Array.isArray(r.data.covers)
    ? r.data.covers.filter((x) => Number.isInteger(x) && x > 0) : [];
  const authors = Array.isArray(r.data.authors) ? r.data.authors.filter(isPlainObject)
    .map((x) => str(x.key, 60)).filter(Boolean).slice(0, 8) : [];
  return done("openlibrary-isbn", "Open Library", { state: "RESULTS", isbn,
    editionKey: str(r.data.key, 60), title: str(r.data.title, 400),
    subtitle: str(r.data.subtitle, 400),
    publishers: strList(r.data.publishers, 8),
    publishDate: str(r.data.publish_date, 60),
    numberOfPages: num(r.data.number_of_pages),
    isbn10: strList(r.data.isbn_10, 4), isbn13: strList(r.data.isbn_13, 4),
    authorKeys: authors, coverId: covers[0] ?? null,
    coverUrl: covers[0] ? `https://covers.openlibrary.org/b/id/${covers[0]}-M.jpg` : null,
    attribution: "Open Library (Internet Archive)",
    licence: "Catalogue metadata; cover image rights per-cover UNKNOWN",
    note: "Edition metadata only, crowd/catalogue-sourced; author names need the author record (keys carried). Absent pages/date/cover = null, never 0." });
}

export async function handleKeylessGet3BLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "nager.holidays": return nager(p, fetchImpl);
    case "openmeteo.airQuality": return airQuality(p, fetchImpl);
    case "openmeteo.geocode": return geocode(p, fetchImpl);
    case "coinpaprika.ticker": return coinpaprika(p, fetchImpl);
    case "pokeapi.pokemon": return pokeapi(p, fetchImpl);
    case "datamuse.words": return datamuse(p, fetchImpl);
    case "jokeapi.joke": return jokeapi(p, fetchImpl);
    case "openlibrary.isbn": return openlibraryIsbn(p, fetchImpl);
    default: return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
}
export function keylessGet3BCanExecute() { return false; }
