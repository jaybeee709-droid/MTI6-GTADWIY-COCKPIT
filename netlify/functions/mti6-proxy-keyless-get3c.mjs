/* MTI6 get3-C keyless legs (2026-12-29, Lane A): ECB FX, Bank of
 * England series, Launch Library 2, OpenF1 (historical only),
 * Jolpica F1, WoRMS, ChEMBL, RCSB PDB, AlphaFold, Open Targets,
 * ChecklistBank, LibriVox, PoetryDB, JSONPlaceholder (TEST ONLY).
 * Dated direct upstream probes 2026-12-29 answered HTTP 200 keyless
 * for all 14 (docs/API-GET3-C-KEYLESS-2026-12-29.md); that does NOT
 * promote any leg: CONFIGURED_UNTESTED (JSONPlaceholder TEST_ONLY)
 * until one dated Deploy Preview gateway probe per leg after deploy.
 * Read/observation only; execution DISABLED. No key/account.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * params, normalized fields only (upstream body never echoed).
 * 429/402 hard stop with Retry-After carried, no retry, no
 * fallback hop. Absent = null never 0; reported 0 stays 0. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const KEYLESS_GET3_C_ACTIONS = [
  "ecb.fxRate", "boe.series", "launchlibrary.upcoming",
  "openf1.sessions", "jolpica.results", "worms.taxon",
  "chembl.molecule", "rcsb.entry", "alphafold.prediction",
  "opentargets.target", "checklistbank.datasets",
  "librivox.audiobooks", "poetrydb.poem", "jsonplaceholder.post",
];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const limitOf = (v, d, max) => v === undefined ? d : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const queryOf = (v, max = 200) => { const q = str(v, max); return q && q.length >= 2 && !/[\0-\x1f]/.test(q) ? q : undefined; };
const httpsUrl = (v) => { const s = str(v, 600); return s && s.startsWith("https://") ? s : null; };
const stripHtml = (v, max = 300) => {
  const s = str(v, 4000); if (!s) return null;
  const t = s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return t ? t.slice(0, max) : null;
};
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED", ...fields }, null, 200);
const bad = (s, m) => fail("INVALID_REQUEST", m, 400, s);
const shape = (s) => fail("UPSTREAM_ERROR", `${s} shape mismatch; NO_DATA.`, 502, s);
const dateOk = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)
  && Number.isFinite(Date.parse(v + "T00:00:00Z"));
const spanDays = (a, b) => (Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000;

async function callRaw(source, url, fetchImpl, init = {}) {
  const f = fetchImpl || fetch; let res;
  try {
    res = await f(url, { ...init,
      headers: { "User-Agent": UA, Accept: "application/json", ...(init.headers || {}) },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) }; }
  const retryAfter = res.headers && typeof res.headers.get === "function"
    ? res.headers.get("retry-after") : null;
  const extra = retryAfter ? { retryAfter } : undefined;
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source, extra) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source, extra) };
  if (res.status === 404) return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  return { res };
}
async function call(source, url, fetchImpl, init = {}) {
  const r = await callRaw(source, url, fetchImpl, init);
  if (r.error) return r;
  try { return { data: await r.res.json() }; }
  catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}
async function callText(source, url, fetchImpl) {
  const r = await callRaw(source, url, fetchImpl, { headers: { Accept: "text/csv" } });
  if (r.error) return r;
  try { return { data: await r.res.text() }; }
  catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}

/* ECB euro foreign-exchange reference rates (SDMX-JSON). Reference
 * rate only, never a tradable quote. Dimension order is read from
 * structure.dimensions, never assumed. */
const ECB_CURRENCIES = new Set(["USD","GBP","JPY","CHF","CAD","AUD","NZD","SEK","NOK","DKK","PLN","CZK","HUF","RON","BGN","TRY","CNY","HKD","SGD","KRW","INR","BRL","MXN","ZAR","ILS","IDR","MYR","PHP","THB"]);
async function ecb(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["currency", "startPeriod", "endPeriod"]))) return bad("ecb", "currency/startPeriod/endPeriod only.");
  const currency = typeof payload.currency === "string" ? payload.currency.trim().toUpperCase() : null;
  const { startPeriod, endPeriod } = payload;
  if (!currency || !ECB_CURRENCIES.has(currency) || !dateOk(startPeriod) || !dateOk(endPeriod)
      || spanDays(startPeriod, endPeriod) < 0 || spanDays(startPeriod, endPeriod) > 31)
    return bad("ecb", "currency ECB allowlist, startPeriod/endPeriod YYYY-MM-DD, span <=31d.");
  const p = new URLSearchParams({ format: "jsondata", startPeriod, endPeriod });
  const r = await call("ecb", `https://data-api.ecb.europa.eu/service/data/EXR/D.${currency}.EUR.SP00.A?${p}`, fetchImpl);
  if (r.error) return r.error;
  const dims = isPlainObject(r.data) && isPlainObject(r.data.structure)
    && isPlainObject(r.data.structure.dimensions) ? r.data.structure.dimensions.observation : null;
  const timeDim = Array.isArray(dims) ? dims.find((d) => isPlainObject(d) && d.id === "TIME_PERIOD") : null;
  const dates = timeDim && Array.isArray(timeDim.values) ? timeDim.values : null;
  const series = isPlainObject(r.data) && Array.isArray(r.data.dataSets)
    && isPlainObject(r.data.dataSets[0]) && isPlainObject(r.data.dataSets[0].series)
    ? Object.values(r.data.dataSets[0].series)[0] : null;
  if (!dates || !isPlainObject(series) || !isPlainObject(series.observations)) return shape("ECB");
  const rows = Object.keys(series.observations)
    .map((k) => Number(k)).filter((i) => Number.isInteger(i) && i >= 0)
    .sort((a, b) => a - b).slice(0, 40).map((i) => {
      const obs = series.observations[String(i)];
      return { date: isPlainObject(dates[i]) ? str(dates[i].id, 20) : null,
        rate: Array.isArray(obs) ? num(obs[0]) : null };
    });
  return done("ecb", "European Central Bank", { state: rows.length ? "RESULTS" : "NO_DATA",
    currency, base: "EUR", count: rows.length, rows,
    attribution: "European Central Bank (ECB Data Portal)",
    licence: "ECB data reuse with attribution (see ECB terms)",
    note: "Daily euro reference rate, not a tradable quote and not a live price. Absent observation = null, never 0." });
}

/* Bank of England IADB CSV series. Empty cell = null, never 0. */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const boeDate = (iso) => { const [y, m, d] = iso.split("-"); return `${d}/${MONTHS[Number(m) - 1]}/${y}`; };
async function boe(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["seriesCode", "from", "to"]))) return bad("boe", "seriesCode/from/to only.");
  const seriesCode = typeof payload.seriesCode === "string" ? payload.seriesCode.trim().toUpperCase() : null;
  const { from, to } = payload;
  if (!seriesCode || !/^[A-Z0-9]{4,12}$/.test(seriesCode) || !dateOk(from) || !dateOk(to)
      || spanDays(from, to) < 0 || spanDays(from, to) > 92)
    return bad("boe", "seriesCode 4-12 alphanumerics, from/to YYYY-MM-DD, span <=92d.");
  const p = new URLSearchParams({ "csv.x": "yes", Datefrom: boeDate(from), Dateto: boeDate(to),
    SeriesCodes: seriesCode, CSVF: "TN", UsingCodes: "Y", VPD: "Y" });
  const r = await callText("boe", `https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (typeof r.data !== "string") return shape("Bank of England");
  const lines = r.data.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length || !lines[0].toUpperCase().includes(seriesCode)) return shape("Bank of England");
  const rows = lines.slice(1, 121).map((line) => {
    const idx = line.lastIndexOf(",");
    const date = idx > 0 ? str(line.slice(0, idx), 30) : null;
    const raw = idx > 0 ? line.slice(idx + 1).trim() : "";
    return { date, value: raw === "" ? null : num(raw) };
  });
  return done("boe", "Bank of England", { state: rows.length ? "RESULTS" : "NO_DATA",
    seriesCode, count: rows.length, rows,
    attribution: "Bank of England Interactive Database",
    licence: "Bank of England terms; attribution required",
    note: "Official series as reported; empty CSV cell = null, never 0. Reference data, not a tradable quote." });
}

/* Launch Library 2 upcoming launches. NET is scheduled, can slip. */
async function launchLibrary(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("launchlibrary", "limit only.");
  const limit = limitOf(payload.limit, 3, 5);
  if (limit === null) return bad("launchlibrary", "limit 1-5.");
  const r = await call("launchlibrary", `https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=${limit}&format=json`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results)) return shape("Launch Library 2");
  const rows = r.data.results.filter(isPlainObject).slice(0, limit).map((x) => ({
    id: str(x.id, 80), name: str(x.name, 300), net: str(x.net, 40),
    statusName: isPlainObject(x.status) ? str(x.status.name, 80) : null,
    provider: isPlainObject(x.launch_service_provider) ? str(x.launch_service_provider.name, 160) : null,
    padLocation: isPlainObject(x.pad) && isPlainObject(x.pad.location) ? str(x.pad.location.name, 200) : null,
  }));
  return done("launchlibrary", "Launch Library 2 (The Space Devs)", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedTotal: num(r.data.count), count: rows.length, rows,
    attribution: "Launch Library 2 by The Space Devs",
    licence: "Launch Library data terms; attribution required",
    note: "NET is a scheduled window and can slip; this is not a live launch feed. Unauthenticated pool is tight — guard budget is deliberately small." });
}

/* OpenF1 sessions — HISTORICAL ONLY. Current/future year rejected:
 * real-time OpenF1 is paid and is never claimed here. */
async function openf1(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["year", "sessionName"]))) return bad("openf1", "year/sessionName only.");
  const { year } = payload;
  const sessionName = payload.sessionName === undefined ? "Race" : payload.sessionName;
  if (!Number.isInteger(year) || year < 2023 || year > 2025
      || !["Race", "Qualifying", "Practice", "Sprint"].includes(sessionName))
    return bad("openf1", "year 2023-2025 historical only, sessionName Race|Qualifying|Practice|Sprint.");
  const p = new URLSearchParams({ year: String(year), session_name: sessionName });
  const r = await call("openf1", `https://api.openf1.org/v1/sessions?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("OpenF1");
  const rows = r.data.filter(isPlainObject).slice(0, 30).map((x) => ({
    sessionKey: num(x.session_key), meetingKey: num(x.meeting_key),
    circuit: str(x.circuit_short_name, 120), country: str(x.country_name, 120),
    dateStart: str(x.date_start, 40), year: num(x.year),
  }));
  return done("openf1", "OpenF1", { state: rows.length ? "RESULTS" : "NO_DATA",
    year, sessionName, count: rows.length, rows,
    attribution: "OpenF1 (openf1.org)",
    licence: "OpenF1 terms; historical data keyless, real-time paid",
    note: "Historical sessions only (2023-2025 validation cap). Never live timing; current/future years are rejected, not fetched." });
}

/* Jolpica (Ergast successor) F1 results archive. */
async function jolpica(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["season", "round", "limit"]))) return bad("jolpica", "season/round/limit only.");
  const { season, round } = payload, limit = limitOf(payload.limit, 10, 10);
  if (!Number.isInteger(season) || season < 1950 || season > 2025
      || !Number.isInteger(round) || round < 1 || round > 30 || limit === null)
    return bad("jolpica", "season 1950-2025, round 1-30, limit 1-10.");
  const r = await call("jolpica", `https://api.jolpi.ca/ergast/f1/${season}/${round}/results.json?limit=${limit}`, fetchImpl);
  if (r.error) return r.error;
  const races = isPlainObject(r.data) && isPlainObject(r.data.MRData)
    && isPlainObject(r.data.MRData.RaceTable) ? r.data.MRData.RaceTable.Races : null;
  if (!Array.isArray(races)) return shape("Jolpica");
  const race = isPlainObject(races[0]) ? races[0] : null;
  const results = race && Array.isArray(race.Results) ? race.Results : [];
  const rows = results.filter(isPlainObject).slice(0, limit).map((x) => ({
    position: num(x.position),
    driver: isPlainObject(x.Driver)
      ? str([str(x.Driver.givenName, 80), str(x.Driver.familyName, 80)].filter(Boolean).join(" "), 160) : null,
    constructor: isPlainObject(x.Constructor) ? str(x.Constructor.name, 120) : null,
    points: num(x.points), status: str(x.status, 80),
  }));
  return done("jolpica", "Jolpica F1 (Ergast successor)", {
    state: rows.length ? "RESULTS" : "NO_DATA", season, round,
    raceName: race ? str(race.raceName, 200) : null,
    circuit: race && isPlainObject(race.Circuit) ? str(race.Circuit.circuitName, 200) : null,
    count: rows.length, rows,
    attribution: "Jolpica F1 API (Ergast successor)",
    licence: "Jolpica/Ergast data terms; attribution required",
    note: "Archive results as reported; absent points = null, never 0. Not live timing." });
}

/* WoRMS marine taxon records (CC-BY, cite WoRMS). */
async function worms(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["name"]))) return bad("worms", "name only.");
  const name = queryOf(payload.name, 120);
  if (!name) return bad("worms", "name 2-120 chars.");
  const r = await call("worms", `https://www.marinespecies.org/rest/AphiaRecordsByName/${encodeURIComponent(name)}?like=false&marine_only=false`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("WoRMS");
  const rows = r.data.filter(isPlainObject).slice(0, 5).map((x) => ({
    aphiaId: num(x.AphiaID), scientificName: str(x.scientificname, 200),
    authority: str(x.authority, 200), status: str(x.status, 60),
    rank: str(x.rank, 60), validName: str(x.valid_name, 200),
  }));
  return done("worms", "WoRMS", { state: rows.length ? "RESULTS" : "NO_DATA",
    query: name, count: rows.length, rows,
    attribution: "World Register of Marine Species (WoRMS)",
    licence: "CC BY; cite WoRMS per record",
    note: "Taxon register rows as reported; status/rank carried, never reinterpreted." });
}

/* ChEMBL molecule record. Research data, not medical advice. */
async function chembl(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["chemblId"]))) return bad("chembl", "chemblId only.");
  const chemblId = typeof payload.chemblId === "string" ? payload.chemblId.trim().toUpperCase() : null;
  if (!chemblId || !/^CHEMBL[0-9]+$/.test(chemblId)) return bad("chembl", "chemblId like CHEMBL25.");
  const r = await call("chembl", `https://www.ebi.ac.uk/chembl/api/data/molecule/${chemblId}.json`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !str(r.data.molecule_chembl_id, 40)) return shape("ChEMBL");
  return done("chembl", "ChEMBL (EMBL-EBI)", { state: "RESULTS",
    chemblId: str(r.data.molecule_chembl_id, 40),
    prefName: str(r.data.pref_name, 200),
    maxPhase: num(r.data.max_phase), firstApproval: num(r.data.first_approval),
    moleculeType: str(r.data.molecule_type, 80),
    atc: Array.isArray(r.data.atc_classifications)
      ? r.data.atc_classifications.filter((a) => typeof a === "string").slice(0, 8) : [],
    attribution: "ChEMBL, EMBL-EBI",
    licence: "CC BY-SA 3.0",
    note: "Research compound data as reported; not medical advice and not a safety verdict. Absent phase/approval = null." });
}

/* RCSB PDB experimental entry. CC0. */
async function rcsb(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["pdbId"]))) return bad("rcsb", "pdbId only.");
  const pdbId = typeof payload.pdbId === "string" ? payload.pdbId.trim().toUpperCase() : null;
  if (!pdbId || !/^[A-Z0-9]{4}$/.test(pdbId)) return bad("rcsb", "pdbId 4 alphanumerics.");
  const r = await call("rcsb", `https://data.rcsb.org/rest/v1/core/entry/${pdbId}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data)) return shape("RCSB PDB");
  const info = isPlainObject(r.data.rcsb_entry_info) ? r.data.rcsb_entry_info : {};
  const res = Array.isArray(info.resolution_combined) ? num(info.resolution_combined[0]) : null;
  const citation = Array.isArray(r.data.citation) && isPlainObject(r.data.citation[0]) ? r.data.citation[0] : {};
  return done("rcsb", "RCSB Protein Data Bank", { state: "RESULTS",
    pdbId, title: isPlainObject(r.data.struct) ? str(r.data.struct.title, 400) : null,
    method: Array.isArray(r.data.exptl) && isPlainObject(r.data.exptl[0]) ? str(r.data.exptl[0].method, 120) : null,
    resolution: res,
    depositDate: isPlainObject(r.data.rcsb_accession_info) ? str(r.data.rcsb_accession_info.deposit_date, 40) : null,
    authors: Array.isArray(citation.rcsb_authors)
      ? citation.rcsb_authors.filter((a) => typeof a === "string").slice(0, 8) : [],
    attribution: "RCSB Protein Data Bank",
    licence: "CC0",
    note: "Experimental structure entry as reported; absent resolution = null, never 0. Distinct from AlphaFold predicted models." });
}

/* AlphaFold predicted model. PREDICTED, never experimental. */
async function alphafold(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["uniprotId"]))) return bad("alphafold", "uniprotId only.");
  const uniprotId = typeof payload.uniprotId === "string" ? payload.uniprotId.trim().toUpperCase() : null;
  if (!uniprotId || !/^[A-Z0-9]{6,10}$/.test(uniprotId)) return bad("alphafold", "uniprotId 6-10 alphanumerics.");
  const r = await call("alphafold", `https://alphafold.ebi.ac.uk/api/prediction/${uniprotId}`, fetchImpl);
  if (r.error) return r.error;
  const entry = Array.isArray(r.data) ? r.data[0] : r.data;
  if (!isPlainObject(entry) || !str(entry.modelEntityId, 80)) return shape("AlphaFold");
  return done("alphafold", "AlphaFold Protein Structure Database (EMBL-EBI)", {
    state: "RESULTS", uniprotId,
    modelEntityId: str(entry.modelEntityId, 80),
    globalMetric: num(entry.globalMetricValue),
    fractionPlddtVeryHigh: num(entry.fractionPlddtVeryHigh),
    modelCreatedDate: str(entry.modelCreatedDate, 40),
    pdbUrl: httpsUrl(entry.pdbUrl),
    attribution: "AlphaFold DB, EMBL-EBI / DeepMind",
    licence: "CC BY 4.0",
    note: "PREDICTED model, never an experimental structure; pLDDT is a confidence metric, not a measurement. Absent metric = null." });
}

/* Open Targets target lookup. Server-fixed GraphQL query only;
 * caller-supplied GraphQL is rejected by unknownKey. */
async function openTargets(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["ensemblId"]))) return bad("opentargets", "ensemblId only; caller GraphQL is never accepted.");
  const ensemblId = typeof payload.ensemblId === "string" ? payload.ensemblId.trim().toUpperCase() : null;
  if (!ensemblId || !/^ENSG[0-9]{11}$/.test(ensemblId)) return bad("opentargets", "ensemblId like ENSG00000157764.");
  const query = "query($id:String!){target(ensemblId:$id){id approvedSymbol approvedName biotype}}";
  const r = await call("opentargets", "https://api.platform.opentargets.org/api/v4/graphql", fetchImpl, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { id: ensemblId } }),
  });
  if (r.error) return r.error;
  const target = isPlainObject(r.data) && isPlainObject(r.data.data) ? r.data.data.target : null;
  if (!isPlainObject(target) || !str(target.id, 40)) return shape("Open Targets");
  return done("opentargets", "Open Targets Platform", { state: "RESULTS",
    id: str(target.id, 40), approvedSymbol: str(target.approvedSymbol, 80),
    approvedName: str(target.approvedName, 300), biotype: str(target.biotype, 80),
    attribution: "Open Targets Platform",
    licence: "CC BY 4.0 (Open Targets data terms)",
    note: "Target identity only from a server-fixed query; association research data, not clinical advice." });
}

/* ChecklistBank dataset catalogue. Per-dataset licence varies. */
async function checklistBank(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("checklistbank", "limit only.");
  const limit = limitOf(payload.limit, 5, 10);
  if (limit === null) return bad("checklistbank", "limit 1-10.");
  const r = await call("checklistbank", `https://api.checklistbank.org/dataset?limit=${limit}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.result)) return shape("ChecklistBank");
  const rows = r.data.result.filter(isPlainObject).slice(0, limit).map((x) => ({
    key: num(x.key), title: str(x.title, 300), alias: str(x.alias, 120),
    size: num(x.size), modified: str(x.modified, 40),
    licence: str(x.license, 120),
  }));
  return done("checklistbank", "ChecklistBank (Catalogue of Life)", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedTotal: num(r.data.total), count: rows.length, rows,
    attribution: "ChecklistBank / Catalogue of Life",
    licence: null,
    note: "Per-dataset licence varies: licence carried per row, null = UNKNOWN, never assumed free." });
}

/* LibriVox public-domain audiobook metadata. No audio proxy. */
async function librivox(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit", "offset"]))) return bad("librivox", "limit/offset only.");
  const limit = limitOf(payload.limit, 5, 10);
  const offset = payload.offset === undefined ? 0 : payload.offset;
  if (limit === null || !Number.isInteger(offset) || offset < 0 || offset > 10000)
    return bad("librivox", "limit 1-10, offset 0-10000.");
  const p = new URLSearchParams({ format: "json", limit: String(limit), offset: String(offset) });
  const r = await call("librivox", `https://librivox.org/api/feed/audiobooks/?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.books)) return shape("LibriVox");
  const rows = r.data.books.filter(isPlainObject).slice(0, limit).map((x) => ({
    id: num(x.id) ?? str(x.id, 40), title: str(x.title, 300),
    authors: Array.isArray(x.authors) ? x.authors.filter(isPlainObject).slice(0, 6)
      .map((a) => str([str(a.first_name, 80), str(a.last_name, 80)].filter(Boolean).join(" "), 160))
      .filter(Boolean) : [],
    language: str(x.language, 80), totalTime: str(x.totaltime, 40),
    urlLibrivox: httpsUrl(x.url_librivox),
    description: stripHtml(x.description, 300),
  }));
  return done("librivox", "LibriVox", { state: rows.length ? "RESULTS" : "NO_DATA",
    count: rows.length, rows,
    attribution: "LibriVox (public-domain recordings)",
    licence: "Recordings public domain; metadata as reported",
    note: "Catalogue metadata only; no audio bytes are proxied. Description HTML stripped and capped." });
}

/* PoetryDB poem by title. Per-poem rights UNKNOWN; lines capped. */
async function poetrydb(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["title"]))) return bad("poetrydb", "title only.");
  const title = queryOf(payload.title, 120);
  if (!title) return bad("poetrydb", "title 2-120 chars.");
  const r = await call("poetrydb", `https://poetrydb.org/title/${encodeURIComponent(title)}`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("PoetryDB");
  const rows = r.data.filter(isPlainObject).slice(0, 3).map((x) => {
    const lines = Array.isArray(x.lines)
      ? x.lines.filter((l) => typeof l === "string").slice(0, 40) : [];
    return { title: str(x.title, 300), author: str(x.author, 200),
      lineCount: num(x.linecount), lines };
  });
  return done("poetrydb", "PoetryDB", { state: rows.length ? "RESULTS" : "NO_DATA",
    query: title, count: rows.length, rows,
    attribution: "PoetryDB; poem by its named author",
    licence: null,
    note: "Per-poem rights UNKNOWN (null licence); lines capped at 40, attribution always, no bulk harvest." });
}

/* JSONPlaceholder — TEST ONLY fake data. Never a provider, never
 * CONNECTION_TESTED, never STAR/user data. */
async function jsonPlaceholder(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["id"]))) return bad("jsonplaceholder", "id only.");
  const { id } = payload;
  if (!Number.isInteger(id) || id < 1 || id > 100) return bad("jsonplaceholder", "id 1-100.");
  const r = await call("jsonplaceholder", `https://jsonplaceholder.typicode.com/posts/${id}`, fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || num(r.data.id) === null) return shape("JSONPlaceholder");
  return envelope(true, "jsonplaceholder", {
    provider: "JSONPlaceholder (TEST ONLY)", connection: "TEST_ONLY",
    execution: "DISABLED", testOnly: true, state: "RESULTS",
    id: num(r.data.id), userId: num(r.data.userId),
    title: str(r.data.title, 300), body: str(r.data.body, 600),
    attribution: "JSONPlaceholder fake test data",
    licence: "Test fixture service; content is fake",
    note: "TEST ONLY: fake post data for plumbing tests. Never a provider, never CONNECTION_TESTED, never user/STAR data.",
  }, null, 200);
}

export async function handleKeylessGet3CLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "ecb.fxRate": return ecb(p, fetchImpl);
    case "boe.series": return boe(p, fetchImpl);
    case "launchlibrary.upcoming": return launchLibrary(p, fetchImpl);
    case "openf1.sessions": return openf1(p, fetchImpl);
    case "jolpica.results": return jolpica(p, fetchImpl);
    case "worms.taxon": return worms(p, fetchImpl);
    case "chembl.molecule": return chembl(p, fetchImpl);
    case "rcsb.entry": return rcsb(p, fetchImpl);
    case "alphafold.prediction": return alphafold(p, fetchImpl);
    case "opentargets.target": return openTargets(p, fetchImpl);
    case "checklistbank.datasets": return checklistBank(p, fetchImpl);
    case "librivox.audiobooks": return librivox(p, fetchImpl);
    case "poetrydb.poem": return poetrydb(p, fetchImpl);
    case "jsonplaceholder.post": return jsonPlaceholder(p, fetchImpl);
    default: return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
}
export function keylessGet3CCanExecute() { return false; }
