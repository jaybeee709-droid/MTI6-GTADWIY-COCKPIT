/* MTI6 next lane C (2026-12-27): keyless knowledge/nature gateway
 * legs — NASA EONET, GBIF, iNaturalist, Open Library, Internet
 * Archive metadata, Europe PMC, PubMed E-utilities, Semantic
 * Scholar (unauthenticated shared pool; key optional upstream,
 * none used or needed here).
 *
 * Census check first: none of these was a gateway action (browser
 * tier fetchers existed for most; that is not a gateway leg).
 * ReliefWeb was SKIPPED: since 2025-11-01 its API requires a
 * pre-approved appname (official apidoc.reliefweb.int) — that is
 * an account-like credential, out of scope for a keyless lane.
 *
 * Read/observation only; execution DISABLED. No key/account used.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters only — no caller-supplied URL/path. Upstream
 * 429/402 = RATE_LIMITED/QUOTA hard stop: no retry, no fallback
 * hop inside the action. Absent figures stay null (UNKNOWN/
 * NO_DATA, never 0); bodies normalized field-by-field, never
 * echoed. Observer identity, precise occurrence coordinates and
 * photos are dropped (GBIF/iNaturalist).
 *
 * State: dated Deploy Preview probe 2026-12-27 ~09:25 EST —
 * 7 legs CONNECTION_TESTED (that date/leg only); Semantic
 * Scholar RATE_LIMITED (upstream 429, hard stop, not retried,
 * not connection-tested). Success here does not claim
 * CONNECTED/LIVE/STAR routing. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const KEYLESS_KNOWLEDGE_ACTIONS = [
  "nasa.eonet", "gbif.occurrences", "inaturalist.observations",
  "openlibrary.search", "archive.search", "europepmc.search",
  "pubmed.search", "semanticscholar.search",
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
const queryOf = (v) => {
  const q = str(v, 200);
  return q && !/[\0-\x1f]/.test(q) ? q : null;
};
const pointOf = (p) => {
  const lat = num(p.lat), lon = num(p.lon);
  return lat !== null && lon !== null && lat >= -90 && lat <= 90
    && lon >= -180 && lon <= 180 ? { lat, lon } : null;
};
const radiusOf = (v) =>
  v === undefined ? 5
    : typeof v === "number" && v >= 1 && v <= 50 ? v : null;

function done(source, provider, fields) {
  /* Semantic Scholar was RATE_LIMITED 429 on the dated probe;
   * a later success is not retroactively connection-tested. */
  const tested = source !== "semantic-scholar";
  return envelope(true, source, {
    provider,
    connection: tested ? "CONNECTION_TESTED" : "RATE_LIMITED_DATED",
    ...(tested ? { connectionTested: "2026-12-27" }
      : { rateLimitedAt: "2026-12-27" }),
    execution: "DISABLED", ...fields,
  }, null, 200);
}
const bad = (source, msg) => fail("INVALID_REQUEST", msg, 400, source);

async function call(source, url, fetchImpl) {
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
  if (res.status === 429)
    return { error: fail("RATE_LIMITED", `${source} rate limited; hard stop, no retry, no fallback hop.`, 429, source) };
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
const shape = (source) =>
  fail("UPSTREAM_ERROR", `${source} shape mismatch; NO_DATA.`, 502, source);

/* ---- NASA EONET natural events (keyless; NASA open data). ---- */
async function eonet(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit", "status"])))
    return bad("nasa-eonet", "limit/status only.");
  const limit = limitOf(payload.limit, 10, 50);
  const status = payload.status === undefined ? "open" : payload.status;
  if (limit === null || !["open", "closed", "all"].includes(status))
    return bad("nasa-eonet", "limit 1-50; status open|closed|all.");
  const r = await call("nasa-eonet",
    `https://eonet.gsfc.nasa.gov/api/v3/events?status=${status}&limit=${limit}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.events)) return shape("NASA EONET");
  const events = r.data.events.filter(isPlainObject).slice(0, limit).map((e) => {
    let latestAt = null, lat = null, lon = null, magnitudeValue = null, magnitudeUnit = null;
    if (Array.isArray(e.geometry)) {
      for (const g of e.geometry.filter(isPlainObject)) {
        const date = str(g.date, 40);
        if (!date || (latestAt !== null && date <= latestAt)) continue;
        latestAt = date;
        magnitudeValue = num(g.magnitudeValue);
        magnitudeUnit = str(g.magnitudeUnit, 40);
        if (g.type === "Point" && Array.isArray(g.coordinates)) {
          lon = num(g.coordinates[0]); lat = num(g.coordinates[1]);
        } else { lat = null; lon = null; }
      }
    }
    return {
      id: str(e.id, 80), title: str(e.title, 300),
      categories: Array.isArray(e.categories)
        ? e.categories.filter(isPlainObject).map((c) => str(c.title, 80)).filter(Boolean).slice(0, 6) : [],
      latestAt, lat, lon, magnitudeValue, magnitudeUnit,
      closed: str(e.closed, 40),
      sourceIds: Array.isArray(e.sources)
        ? e.sources.filter(isPlainObject).map((s) => str(s.id, 60)).filter(Boolean).slice(0, 6) : [],
    };
  });
  return done("nasa-eonet", "NASA EONET", {
    state: events.length ? "RESULTS" : "NO_DATA", status,
    count: events.length, events,
    attribution: "NASA Earth Observatory Natural Event Tracker (EONET)",
    licence: "NASA open data; curated event metadata, source agencies credited per event",
    note: "Curated/dated natural events, never live video or a warning. Polygon geometry keeps lat/lon null (UNKNOWN), never an invented centre.",
  });
}

/* ---- GBIF occurrences near a point (keyless; per-dataset
 * licence CC0/CC BY/CC BY-NC, cite publishers). Coordinates and
 * recorder identity dropped. ---- */
async function gbif(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["lat", "lon", "radiusKm", "limit"])))
    return bad("gbif", "lat/lon/radiusKm/limit only.");
  const point = pointOf(payload), radius = radiusOf(payload.radiusKm);
  const limit = limitOf(payload.limit, 10, 50);
  if (!point || radius === null || limit === null)
    return bad("gbif", "lat -90..90, lon -180..180, radiusKm 1-50, limit 1-50.");
  const p = new URLSearchParams({
    decimalLatitude: String(point.lat), decimalLongitude: String(point.lon),
    radius: `${radius}km`, limit: String(limit),
  });
  const r = await call("gbif", `https://api.gbif.org/v1/occurrence/search?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results)) return shape("GBIF");
  const rows = r.data.results.filter(isPlainObject).slice(0, limit).map((x) => ({
    key: num(x.key), scientificName: str(x.scientificName, 200),
    eventDate: str(x.eventDate, 40), basisOfRecord: str(x.basisOfRecord, 60),
    datasetKey: str(x.datasetKey, 60), licence: str(x.license, 120),
  }));
  return done("gbif", "GBIF", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedCount: num(r.data.count), radiusKm: radius, count: rows.length, rows,
    attribution: "GBIF.org and the data publishers of each dataset",
    licence: null,
    note: "Per-dataset licence (CC0/CC BY/CC BY-NC) carried per row where reported; null = UNKNOWN, cite publishers/DOI for reuse. Historical occurrences, not live presence; coordinates/recorder dropped.",
  });
}

/* ---- iNaturalist observations near a point (keyless reads;
 * official guidance ~1 req/s, ~10k/day — guard budget far below).
 * Per-observation licence carried; observer/coords/photos dropped. */
async function inaturalist(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["lat", "lon", "radiusKm", "limit", "qualityGrade"])))
    return bad("inaturalist", "lat/lon/radiusKm/limit/qualityGrade only.");
  const point = pointOf(payload), radius = radiusOf(payload.radiusKm);
  const limit = limitOf(payload.limit, 10, 50);
  const grade = payload.qualityGrade === undefined ? null : payload.qualityGrade;
  if (!point || radius === null || limit === null
      || (grade !== null && !["research", "needs_id", "casual"].includes(grade)))
    return bad("inaturalist", "lat/lon, radiusKm 1-50, limit 1-50, qualityGrade research|needs_id|casual.");
  const p = new URLSearchParams({
    lat: String(point.lat), lng: String(point.lon), radius: String(radius),
    per_page: String(limit), order_by: "observed_on", order: "desc",
  });
  if (grade) p.set("quality_grade", grade);
  const r = await call("inaturalist", `https://api.inaturalist.org/v1/observations?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results)) return shape("iNaturalist");
  const rows = r.data.results.filter(isPlainObject).slice(0, limit).map((x) => {
    const taxon = isPlainObject(x.taxon) ? x.taxon : {};
    return {
      id: num(x.id), taxonName: str(taxon.name, 200) ?? str(x.species_guess, 200),
      commonName: str(taxon.preferred_common_name, 200),
      observedOn: str(x.observed_on, 20), qualityGrade: str(x.quality_grade, 30),
      licenceCode: str(x.license_code, 40),
    };
  });
  return done("inaturalist", "iNaturalist", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedTotal: num(r.data.total_results), radiusKm: radius, count: rows.length, rows,
    attribution: "iNaturalist and each observer (per-observation licence)",
    licence: null,
    note: "Community observations, not verified presence. Licence is per observation (licenceCode, null = UNKNOWN/all-rights-reserved possible); observer identity, coordinates and photos dropped. Bulk use belongs in GBIF/exports, not this leg.",
  });
}

/* ---- Open Library search (keyless catalogue metadata). ---- */
async function openlibrary(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("openlibrary", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 50);
  if (!query || limit === null) return bad("openlibrary", "query 1-200 chars, limit 1-50.");
  const p = new URLSearchParams({ q: query, limit: String(limit),
    fields: "key,title,author_name,first_publish_year,edition_count" });
  const r = await call("openlibrary", `https://openlibrary.org/search.json?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.docs)) return shape("Open Library");
  const rows = r.data.docs.filter(isPlainObject).slice(0, limit).map((d) => ({
    key: str(d.key, 80), title: str(d.title, 400),
    authors: Array.isArray(d.author_name)
      ? d.author_name.filter((a) => typeof a === "string").slice(0, 10) : [],
    firstPublishYear: num(d.first_publish_year), editionCount: num(d.edition_count),
  }));
  return done("openlibrary", "Open Library", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(r.data.numFound), count: rows.length, rows,
    attribution: "Open Library (Internet Archive)",
    licence: null,
    note: "Community-contributed catalogue metadata as reported; null year/count = UNKNOWN. No book text carried; rights in works stay with rights-holders.",
  });
}

/* ---- Internet Archive metadata search (keyless advancedsearch;
 * metadata only, per-item rights). ---- */
async function archive(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit", "mediaType"])))
    return bad("internet-archive", "query/limit/mediaType only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 50);
  const mediaType = payload.mediaType === undefined ? null : payload.mediaType;
  if (!query || limit === null
      || (mediaType !== null && !["texts", "audio", "movies", "image", "data", "web"].includes(mediaType)))
    return bad("internet-archive", "query 1-200 chars, limit 1-50, mediaType texts|audio|movies|image|data|web.");
  const q = mediaType ? `(${query}) AND mediatype:(${mediaType})` : query;
  const p = new URLSearchParams({ q, rows: String(limit), page: "1", output: "json" });
  for (const f of ["identifier", "title", "mediatype", "date", "licenseurl"])
    p.append("fl[]", f);
  const r = await call("internet-archive", `https://archive.org/advancedsearch.php?${p}`, fetchImpl);
  if (r.error) return r.error;
  const resp = isPlainObject(r.data) ? r.data.response : null;
  if (!isPlainObject(resp) || !Array.isArray(resp.docs)) return shape("Internet Archive");
  const rows = resp.docs.filter(isPlainObject).slice(0, limit).map((d) => ({
    identifier: str(d.identifier, 200),
    title: str(Array.isArray(d.title) ? d.title[0] : d.title, 400),
    mediaType: str(d.mediatype, 40), date: str(d.date, 40),
    licenceUrl: str(d.licenseurl, 300),
  }));
  return done("internet-archive", "Internet Archive", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(resp.numFound), count: rows.length, rows,
    attribution: "Internet Archive and item contributors",
    licence: null,
    note: "Catalogue metadata only, no item content carried. Rights are per item (licenceUrl where reported, null = UNKNOWN, never assumed public domain).",
  });
}

/* ---- Europe PMC search (keyless, EMBL-EBI; per-article licence). */
async function europepmc(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("europepmc", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 50);
  if (!query || limit === null) return bad("europepmc", "query 1-200 chars, limit 1-50.");
  const p = new URLSearchParams({ query, format: "json",
    pageSize: String(limit), resultType: "lite" });
  const r = await call("europepmc",
    `https://www.ebi.ac.uk/europepmc/webservices/rest/search?${p}`, fetchImpl);
  if (r.error) return r.error;
  const list = isPlainObject(r.data) && isPlainObject(r.data.resultList)
    ? r.data.resultList.result : null;
  if (!Array.isArray(list)) return shape("Europe PMC");
  const rows = list.filter(isPlainObject).slice(0, limit).map((x) => ({
    id: str(x.id, 60), source: str(x.source, 20), title: str(x.title, 400),
    journalTitle: str(x.journalTitle, 200), pubYear: str(x.pubYear, 10),
    citedByCount: num(x.citedByCount),
    isOpenAccess: typeof x.isOpenAccess === "string" ? x.isOpenAccess : null,
    doi: str(x.doi, 200),
  }));
  return done("europepmc", "Europe PMC", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(r.data.hitCount), count: rows.length, rows,
    attribution: "Europe PMC (EMBL-EBI) and article publishers",
    licence: null,
    note: "Catalogue metadata only, not medical advice; authors/full text not carried. Licence per article (isOpenAccess as reported, null = UNKNOWN). Cited-by Europe PMC-reported only.",
  });
}

/* ---- PubMed E-utilities esearch (keyless <=3 req/s upstream;
 * guard far below). NCBI asks for tool+email: tool sent, email
 * deliberately not sent (no personal address in upstream URLs),
 * so NCBI may block — that answers UPSTREAM_ERROR honestly. ---- */
async function pubmed(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("pubmed", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 50);
  if (!query || limit === null) return bad("pubmed", "query 1-200 chars, limit 1-50.");
  const p = new URLSearchParams({ db: "pubmed", term: query, retmode: "json",
    retmax: String(limit), sort: "date", tool: "mti6-gtadwiy-cockpit" });
  const r = await call("pubmed",
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?${p}`, fetchImpl);
  if (r.error) return r.error;
  const es = isPlainObject(r.data) ? r.data.esearchresult : null;
  if (!isPlainObject(es) || !Array.isArray(es.idlist)) return shape("PubMed");
  const ids = es.idlist.filter((x) => typeof x === "string" && /^\d+$/.test(x)).slice(0, limit);
  return done("pubmed", "PubMed (NCBI E-utilities)", {
    state: ids.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(es.count), count: ids.length, ids,
    attribution: "PubMed / National Library of Medicine (NCBI)",
    licence: null,
    note: "Index IDs/count only, not medical advice; abstracts/full text not carried and may be publisher-copyright. Tool parameter sent, no email (see handler header).",
  });
}

/* ---- Semantic Scholar paper search (unauthenticated shared pool
 * per official tutorial; individual key optional upstream, none
 * used). 429 is expected under shared-pool load: hard stop. ---- */
async function semanticscholar(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["query", "limit"])))
    return bad("semantic-scholar", "query/limit only.");
  const query = queryOf(payload.query), limit = limitOf(payload.limit, 10, 25);
  if (!query || limit === null) return bad("semantic-scholar", "query 1-200 chars, limit 1-25.");
  const p = new URLSearchParams({ query, limit: String(limit),
    fields: "title,year,citationCount,externalIds,venue,publicationTypes" });
  const r = await call("semantic-scholar",
    `https://api.semanticscholar.org/graph/v1/paper/search?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.data)) return shape("Semantic Scholar");
  const rows = r.data.data.filter(isPlainObject).slice(0, limit).map((x) => ({
    paperId: str(x.paperId, 80), title: str(x.title, 400),
    year: num(x.year), citedByCount: num(x.citationCount),
    doi: isPlainObject(x.externalIds) ? str(x.externalIds.DOI, 200) : null,
    venue: str(x.venue, 200),
    publicationTypes: Array.isArray(x.publicationTypes)
      ? x.publicationTypes.filter((t) => typeof t === "string").slice(0, 6) : [],
  }));
  return done("semantic-scholar", "Semantic Scholar", {
    state: rows.length ? "RESULTS" : "NO_DATA", query,
    reportedTotal: num(r.data.total), count: rows.length, rows,
    attribution: "Semantic Scholar (Allen Institute for AI)",
    licence: null,
    note: "Unauthenticated shared-pool leg (key optional upstream, none used); 429 = hard stop, no retry. Cited-by Semantic Scholar-reported only, never merged; per-paper rights stay with publishers.",
  });
}

export async function handleKeylessKnowledgeLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "nasa.eonet": return eonet(p, fetchImpl);
    case "gbif.occurrences": return gbif(p, fetchImpl);
    case "inaturalist.observations": return inaturalist(p, fetchImpl);
    case "openlibrary.search": return openlibrary(p, fetchImpl);
    case "archive.search": return archive(p, fetchImpl);
    case "europepmc.search": return europepmc(p, fetchImpl);
    case "pubmed.search": return pubmed(p, fetchImpl);
    case "semanticscholar.search": return semanticscholar(p, fetchImpl);
    default: return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
}
export function keylessKnowledgeCanExecute() { return false; }
