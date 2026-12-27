/* MTI6 API lane B (2026-12-27): keyless database gateway legs.
 * SEC EDGAR, USAspending, NYC Open Data/Socrata, Digitraffic
 * Marine, Crossref, arXiv, OpenAlex, FRED public CSV.
 *
 * Read/observation only; execution DISABLED. No key/account is
 * used by any leg here (keyed fred.series stays separate).
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters only — no caller-supplied URL, SoQL, or path.
 * Upstream 429/402 = RATE_LIMITED/QUOTA hard stop: no retry and
 * no fallback hop to another provider inside the action.
 * Absent/unreported figures stay null (UNKNOWN/NO_DATA, never 0);
 * upstream bodies are normalized field-by-field, never echoed.
 *
 * State: CONNECTION_TESTED 2026-12-27 ~08:35 EST on Deploy
 * Preview (dated record; never LIVE/STAR-authorized). Was
 * CONFIGURED_UNTESTED until the integrator recorded a
 * dated Deploy Preview probe after deploy. A successful answer
 * here does not by itself claim CONNECTED/LIVE/STAR routing.
 * Anonymous shape checks 2026-12-27 (one curl each, this host):
 * EDGAR/NYC/Crossref/arXiv/OpenAlex HTTP 200; USAspending and
 * FRED CSV timed out (20s, no retry); Digitraffic answered 406
 * requiring Accept-Encoding: gzip (set below; Node fetch also
 * decompresses). Those checks are NOT the preview probe. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const KEYLESS_DB_ACTIONS = [
  "edgar.submissions", "usaspending.awards", "nyc.socrata",
  "digitraffic.marine", "crossref.work", "arxiv.search",
  "openalex.work", "fred.csv",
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
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DOI_RE = /^10\.\d{4,9}\/\S+$/;

function done(source, provider, fields) {
  return envelope(true, source, {
    provider, connection: "CONNECTION_TESTED", connectionTested: "2026-12-27",
    execution: "DISABLED", ...fields,
  }, null, 200);
}
const bad = (source, msg) => fail("INVALID_REQUEST", msg, 400, source);

/* Single upstream call. kind: "json" | "text". 429/402 hard
 * stop; 401/403 on a keyless leg is UPSTREAM_ERROR (no key to
 * re-copy, never AUTH_REJECTED theatre); 404 = NOT_FOUND. */
async function call(source, url, { method = "GET", headers = {}, body, kind = "json" } = {}, fetchImpl) {
  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(url, {
      method, body,
      headers: { "User-Agent": UA, Accept: kind === "json" ? "application/json" : "text/plain, text/csv, application/atom+xml", ...headers },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) };
  }
  if (res.status === 429) {
    const ra = res.headers?.get?.("retry-after");
    const e = fail("RATE_LIMITED", `${source} rate limited; hard stop, no retry, no fallback hop.`, 429, source);
    if (ra) { /* retry-after carried in note only via header read above */ }
    return { error: e, retryAfter: ra ?? null };
  }
  if (res.status === 402)
    return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
  if (res.status === 404)
    return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok)
    return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try {
    return { data: kind === "json" ? await res.json() : await res.text() };
  } catch {
    return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) };
  }
}

/* ---- SEC EDGAR submissions (declared UA, fair access <=10/s;
 * guard budget is far below that). Issuer-reported filings. ---- */
async function edgar(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["cik", "limit"])))
    return bad("sec-edgar", "cik/limit only.");
  const digits = typeof payload.cik === "number" || typeof payload.cik === "string"
    ? String(payload.cik).replace(/\D/g, "") : "";
  if (!digits || digits.length > 10)
    return bad("sec-edgar", "cik must be 1-10 digits.");
  const limit = limitOf(payload.limit, 10, 50);
  if (limit === null) return bad("sec-edgar", "limit must be an integer 1-50.");
  const cik = digits.padStart(10, "0");
  const r = await call("sec-edgar",
    `https://data.sec.gov/submissions/CIK${cik}.json`, {}, fetchImpl);
  if (r.error) return r.error;
  const d = r.data, recent = d?.filings?.recent;
  if (!isPlainObject(d) || !isPlainObject(recent) || !Array.isArray(recent.accessionNumber))
    return fail("UPSTREAM_ERROR", "SEC EDGAR submissions shape mismatch; NO_DATA.", 502, "sec-edgar");
  const at = (arr, i) => (Array.isArray(arr) ? arr[i] ?? null : null);
  const filings = recent.accessionNumber.slice(0, limit).map((acc, i) => ({
    accession: str(acc, 30), form: str(at(recent.form, i), 20),
    filingDate: str(at(recent.filingDate, i), 10),
    reportDate: str(at(recent.reportDate, i), 10),
    primaryDocument: str(at(recent.primaryDocument, i), 160),
  }));
  return done("sec-edgar", "SEC EDGAR", {
    state: filings.length ? "RESULTS" : "NO_DATA",
    cik, name: str(d.name, 200),
    tickers: Array.isArray(d.tickers) ? d.tickers.filter((t) => typeof t === "string").slice(0, 10) : null,
    exchanges: Array.isArray(d.exchanges) ? d.exchanges.filter((t) => typeof t === "string").slice(0, 10) : null,
    sicDescription: str(d.sicDescription, 120),
    count: filings.length, filings,
    attribution: "SEC EDGAR (US government filings, public)",
    note: "Issuer-reported filings, not SEC-verified truth; observation only, no advice/execution. Empty reportDate stays null, never invented.",
  });
}

/* ---- USAspending award search (POST, bounded window required).
 * Amount = obligated to date, not outlays/cash paid. ---- */
const AWARD_CODES = {
  contracts: ["A", "B", "C", "D"], grants: ["02", "03", "04", "05"],
  loans: ["07", "08"], directPayments: ["06", "10"], other: ["09", "11"],
};
async function usaspending(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["group", "startDate", "endDate", "keyword", "agency", "limit", "page"])))
    return bad("usaspending", "group/startDate/endDate/keyword/agency/limit/page only.");
  const codes = AWARD_CODES[payload.group];
  if (!codes) return bad("usaspending", "group must be contracts|grants|loans|directPayments|other.");
  if (!DATE_RE.test(payload.startDate || "") || !DATE_RE.test(payload.endDate || "")
      || payload.startDate > payload.endDate)
    return bad("usaspending", "bounded startDate<=endDate (YYYY-MM-DD) required; unbounded scan refused.");
  const limit = limitOf(payload.limit, 10, 50);
  const page = limitOf(payload.page, 1, 20);
  if (limit === null || page === null)
    return bad("usaspending", "limit 1-50, page 1-20.");
  const keyword = payload.keyword === undefined ? null : str(payload.keyword, 80);
  const agency = payload.agency === undefined ? null : str(payload.agency, 120);
  if ((payload.keyword !== undefined && !keyword) || (payload.agency !== undefined && !agency))
    return bad("usaspending", "keyword/agency must be non-empty strings.");
  const filters = { award_type_codes: codes,
    time_period: [{ start_date: payload.startDate, end_date: payload.endDate }] };
  if (keyword) filters.keywords = [keyword];
  if (agency) filters.agencies = [{ type: "awarding", tier: "toptier", name: agency }];
  const r = await call("usaspending",
    "https://api.usaspending.gov/api/v2/search/spending_by_award/",
    { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filters, page, limit, sort: "Award Amount", order: "desc", subawards: false,
        fields: ["Award ID", "Recipient Name", "Award Amount", "Awarding Agency",
          "Start Date", "End Date", "Award Type", "generated_internal_id"] }) },
    fetchImpl);
  if (r.error) return r.error;
  if (!isPlainObject(r.data) || !Array.isArray(r.data.results))
    return fail("UPSTREAM_ERROR", "USAspending shape mismatch; NO_DATA.", 502, "usaspending");
  const awards = r.data.results.filter(isPlainObject).slice(0, limit).map((a) => ({
    awardId: str(a["Award ID"], 80), recipient: str(a["Recipient Name"], 200),
    amount: num(a["Award Amount"]), agency: str(a["Awarding Agency"], 200),
    startDate: str(a["Start Date"], 10), endDate: str(a["End Date"], 10),
    awardType: str(a["Award Type"], 60), internalId: str(a.generated_internal_id, 120),
  }));
  const meta = isPlainObject(r.data.page_metadata) ? r.data.page_metadata : {};
  return done("usaspending", "USAspending.gov", {
    state: awards.length ? "RESULTS" : "NO_DATA",
    group: payload.group, startDate: payload.startDate, endDate: payload.endDate,
    count: awards.length, awards,
    hasNext: typeof meta.hasNext === "boolean" ? meta.hasNext : null,
    attribution: "USAspending.gov (US federal spending data, public)",
    note: "Obligated amount as reported, not outlays/cash paid; federal data lags and is restated. Null amount = NO_DATA, never $0.",
  });
}

/* ---- NYC Open Data / Socrata SODA (anonymous; shared throttle
 * pool). Structured $where only, no raw SoQL passthrough.
 * Licence is per dataset; unstated = hold, never assumed CC. ---- */
const FIELD_RE = /^[a-z][a-z0-9_]{0,60}$/;
const WHERE_OPS = new Set(["=", "!=", ">", "<", ">=", "<="]);
function buildWhere(clauses) {
  if (!Array.isArray(clauses) || !clauses.length || clauses.length > 6) return null;
  const parts = [];
  for (const c of clauses) {
    if (!isPlainObject(c) || unknownKey(c, new Set(["field", "op", "value"]))
        || !FIELD_RE.test(c.field || "") || !WHERE_OPS.has(c.op)) return null;
    if (typeof c.value === "number") {
      if (!Number.isFinite(c.value)) return null;
      parts.push(`${c.field} ${c.op} ${c.value}`);
    } else if (typeof c.value === "string" && c.value.length <= 100 && !/[\0-\x1f]/.test(c.value)) {
      parts.push(`${c.field} ${c.op} '${c.value.replace(/'/g, "''")}'`);
    } else return null;
  }
  return parts.join(" AND ");
}
async function nycSocrata(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["dataset", "limit", "offset", "orderField", "select", "where"])))
    return bad("nyc-socrata", "dataset/limit/offset/orderField/select/where only.");
  if (!/^[a-z0-9]{4}-[a-z0-9]{4}$/.test(payload.dataset || ""))
    return bad("nyc-socrata", "dataset must be a Socrata dataset id (xxxx-xxxx).");
  const limit = limitOf(payload.limit, 10, 100);
  if (limit === null) return bad("nyc-socrata", "limit must be an integer 1-100.");
  const p = new URLSearchParams({ $limit: String(limit) });
  if (payload.offset !== undefined) {
    if (!Number.isInteger(payload.offset) || payload.offset < 0 || payload.offset > 1000)
      return bad("nyc-socrata", "offset must be an integer 0-1000.");
    p.set("$offset", String(payload.offset));
  }
  if (payload.orderField !== undefined) {
    if (!FIELD_RE.test(payload.orderField || ""))
      return bad("nyc-socrata", "orderField must be a field name.");
    p.set("$order", `${payload.orderField} DESC`);
  }
  if (payload.select !== undefined) {
    if (!Array.isArray(payload.select) || !payload.select.length || payload.select.length > 12
        || !payload.select.every((f) => FIELD_RE.test(f || "")))
      return bad("nyc-socrata", "select must be 1-12 field names.");
    p.set("$select", payload.select.join(","));
  }
  if (payload.where !== undefined) {
    const w = buildWhere(payload.where);
    if (!w) return bad("nyc-socrata", "where must be 1-6 structured {field,op,value} clauses.");
    p.set("$where", w);
  }
  const r = await call("nyc-socrata",
    `https://data.cityofnewyork.us/resource/${payload.dataset}.json?${p}`, {}, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data))
    return fail("UPSTREAM_ERROR", "NYC Socrata shape mismatch; NO_DATA.", 502, "nyc-socrata");
  /* Rows normalized generically: scalar fields only, strings
   * capped, nested objects dropped (no person-level passthrough
   * beyond what the dataset itself publishes as scalars). */
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((row) => {
    const out = {};
    for (const [k, v] of Object.entries(row).slice(0, 40)) {
      if (!FIELD_RE.test(k)) continue;
      out[k] = typeof v === "string" ? v.slice(0, 300)
        : typeof v === "number" && Number.isFinite(v) ? v
        : typeof v === "boolean" ? v : null;
    }
    return out;
  });
  return done("nyc-socrata", "NYC Open Data (Socrata)", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    dataset: payload.dataset, count: rows.length, rows,
    attribution: "NYC Open Data / dataset owner as named in dataset metadata",
    licence: null,
    note: "Licence is per dataset and not fetched by this leg: unstated = HOLD for reuse beyond display with attribution, never assumed CC. Null field = UNKNOWN, never 0. Anonymous shared throttle; 429 hard stop.",
  });
}

/* ---- Digitraffic Marine (Fintraffic, CC BY 4.0). Aggregate
 * only: vessel identifiers (MMSI/name/IMO) never carried.
 * Finland/Baltic only. gzip required upstream (406 otherwise). */
const MARINE = {
  "ais-locations": "https://meri.digitraffic.fi/api/ais/v1/locations",
  "port-calls": "https://meri.digitraffic.fi/api/port-call/v1/port-calls",
  "sea-state": "https://meri.digitraffic.fi/api/sse/v1/measurements",
};
async function digitraffic(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["endpoint"])))
    return bad("digitraffic-marine", "endpoint only.");
  const endpoint = payload.endpoint === undefined ? "port-calls" : payload.endpoint;
  const url = MARINE[endpoint];
  if (!url) return bad("digitraffic-marine", "endpoint must be ais-locations|port-calls|sea-state (ais-vessels excluded: identifiers).");
  const r = await call("digitraffic-marine", url, {
    headers: { "Digitraffic-User": "MTI6-GTADWIY-COCKPIT", "Accept-Encoding": "gzip" },
  }, fetchImpl);
  if (r.error) return r.error;
  const d = r.data;
  let summary = null;
  if (endpoint === "ais-locations" && isPlainObject(d) && Array.isArray(d.features)) {
    let stale = 0, freshnessUnknown = 0, headingUnknown = 0;
    const now = Date.now();
    for (const f of d.features) {
      const p = isPlainObject(f?.properties) ? f.properties : {};
      const ts = num(p.timestampExternal);
      if (ts === null) freshnessUnknown++;
      else if (now - ts > 30 * 60_000) stale++;
      const h = num(p.heading);
      if (h === null || h === 511 || h < 0 || h > 360) headingUnknown++;
    }
    summary = { total: d.features.length, stale, freshnessUnknown, headingUnknown };
  } else if (endpoint === "port-calls") {
    const list = isPlainObject(d) && Array.isArray(d.portCalls) ? d.portCalls
      : Array.isArray(d) ? d : null;
    if (list) {
      const byPort = {}; let etaUnknown = 0;
      for (const c of list.filter(isPlainObject)) {
        const port = str(c.portToVisit, 10) || "UNKNOWN";
        byPort[port] = (byPort[port] || 0) + 1;
        if (!c.eta) etaUnknown++;
      }
      summary = { total: list.length, byPort, etaUnknown };
    }
  } else if (endpoint === "sea-state") {
    const list = isPlainObject(d) && Array.isArray(d.features) ? d.features
      : Array.isArray(d) ? d : null;
    if (list) summary = { total: list.length };
  }
  if (!summary)
    return fail("UPSTREAM_ERROR", "Digitraffic Marine shape mismatch; NO_DATA, no vessel data invented.", 502, "digitraffic-marine");
  return done("digitraffic-marine", "Digitraffic Marine", {
    state: summary.total ? "RESULTS" : "NO_DATA",
    endpoint, summary,
    attribution: "Source: Fintraffic, Digitraffic Marine (CC BY 4.0)",
    note: "Finland/Baltic coverage only, never global shipping. Aggregate counts only; no MMSI/name/IMO carried. Stale/unknown freshness labelled, never shown as current.",
  });
}

/* ---- Scholarly: Crossref / arXiv / OpenAlex, one provider per
 * action (no chain hop inside an action; 429 stops that leg).
 * Preprints labelled not peer-reviewed; cited-by per-provider. */
function doiOf(payload, source) {
  const raw = str(payload.doi, 200);
  const d = raw ? raw.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").toLowerCase() : null;
  return d && DOI_RE.test(d) ? d : null;
}
async function crossref(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["doi"]))) return bad("crossref", "doi only.");
  const doi = doiOf(payload);
  if (!doi) return bad("crossref", "doi must be a DOI (10.xxxx/...).");
  const r = await call("crossref",
    `https://api.crossref.org/works/${encodeURIComponent(doi)}`, {}, fetchImpl);
  if (r.error) return r.error;
  const m = r.data?.message;
  if (!isPlainObject(m))
    return fail("UPSTREAM_ERROR", "Crossref shape mismatch; NO_DATA.", 502, "crossref");
  const yearParts = m.published?.["date-parts"]?.[0] ?? m["published-print"]?.["date-parts"]?.[0];
  const updates = Array.isArray(m["update-to"]) ? m["update-to"].filter(isPlainObject) : [];
  return done("crossref", "Crossref", {
    state: "RESULTS", doi: str(m.DOI, 200)?.toLowerCase() ?? doi,
    title: str(Array.isArray(m.title) ? m.title[0] : m.title, 400),
    year: Array.isArray(yearParts) ? num(yearParts[0]) : null,
    type: str(m.type, 60),
    authors: Array.isArray(m.author)
      ? m.author.filter(isPlainObject)
          .map((a) => [str(a.given, 80), str(a.family, 80)].filter(Boolean).join(" "))
          .filter(Boolean).slice(0, 20) : [],
    venue: str(Array.isArray(m["container-title"]) ? m["container-title"][0] : null, 200),
    citedBy: num(m["is-referenced-by-count"]),
    preprint: m.type === "posted-content",
    /* No update-to = retraction status UNKNOWN (null), not clean. */
    retracted: updates.length
      ? updates.some((u) => /retract/i.test(str(u.type, 60) || "")) : null,
    licence: "Bibliographic facts; abstract/full text remain rights-holder's",
    attribution: "Crossref",
    note: "Publisher-deposited metadata, may lag corrections. Cited-by is Crossref-reported only. Retracted null = UNKNOWN.",
  });
}
async function arxiv(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["id", "query", "limit"])))
    return bad("arxiv", "id/query/limit only.");
  const limit = limitOf(payload.limit, 5, 25);
  if (limit === null) return bad("arxiv", "limit must be an integer 1-25.");
  const idRaw = payload.id === undefined ? null : str(payload.id, 40);
  const idMatch = idRaw?.match(/(?:arxiv\.org\/abs\/|arXiv:)?(\d{4}\.\d{4,5})(v\d+)?$/i);
  const query = payload.query === undefined ? null : str(payload.query, 200);
  if ((payload.id !== undefined && !idMatch) || (payload.query !== undefined && !query)
      || (!idMatch && !query))
    return bad("arxiv", "supply id (NNNN.NNNNN) or query.");
  const p = new URLSearchParams({ start: "0", max_results: String(limit) });
  if (idMatch) p.set("id_list", idMatch[1]);
  else p.set("search_query", `all:${query.replace(/["()]/g, " ")}`);
  const r = await call("arxiv", `https://export.arxiv.org/api/query?${p}`,
    { kind: "text" }, fetchImpl);
  if (r.error) return r.error;
  const xml = typeof r.data === "string" ? r.data : "";
  if (!xml.includes("<feed"))
    return fail("UPSTREAM_ERROR", "arXiv Atom shape mismatch; NO_DATA.", 502, "arxiv");
  const tag = (e, name) => {
    const mm = e.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
    return mm ? mm[1].replace(/\s+/g, " ").trim().slice(0, 400) || null : null;
  };
  const results = xml.split("<entry>").slice(1, limit + 1).map((e) => {
    const published = tag(e, "published");
    const idTag = tag(e, "id");
    const idm = idTag?.match(/(\d{4}\.\d{4,5})(v\d+)?$/);
    return {
      arxivId: idm ? idm[1] : null, title: tag(e, "title"),
      year: published ? num(published.slice(0, 4)) : null,
      authors: [...e.matchAll(/<author>[\s\S]*?<name>([^<]+)<\/name>/g)]
        .map((x) => x[1].trim().slice(0, 120)).slice(0, 20),
      categories: [...e.matchAll(/<category[^>]*term="([^"]+)"/g)]
        .map((x) => x[1].slice(0, 40)).slice(0, 6),
      preprint: true, retracted: null, citedBy: null,
    };
  });
  return done("arxiv", "arXiv", {
    state: results.length ? "RESULTS" : "NO_DATA",
    count: results.length, results,
    licence: "Metadata CC0; e-print licence is the author's, not carried",
    attribution: "arXiv.org",
    note: "PREPRINTS — not peer-reviewed. Retraction status UNKNOWN (null). No cited-by from arXiv (null, never 0).",
  });
}
async function openalex(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["doi", "id"]))) return bad("openalex", "doi/id only.");
  const doi = payload.doi === undefined ? null : doiOf(payload);
  const id = payload.id === undefined ? null : str(payload.id, 30);
  if ((payload.doi !== undefined && !doi)
      || (payload.id !== undefined && !/^W\d{1,15}$/.test(id || ""))
      || (!doi && !id))
    return bad("openalex", "supply doi or OpenAlex work id (W...).");
  const path = doi ? `works/https://doi.org/${doi}` : `works/${id}`;
  const r = await call("openalex", `https://api.openalex.org/${path}`, {}, fetchImpl);
  if (r.error) return r.error;
  const w = r.data;
  if (!isPlainObject(w) || !str(w.id, 120))
    return fail("UPSTREAM_ERROR", "OpenAlex shape mismatch; NO_DATA.", 502, "openalex");
  const arxivRaw = isPlainObject(w.ids) ? str(w.ids.arxiv, 120) : null;
  const arxivMatch = arxivRaw?.match(/(\d{4}\.\d{4,5})(v\d+)?$/);
  return done("openalex", "OpenAlex", {
    state: "RESULTS",
    id: str(w.id, 120),
    doi: str(w.doi, 200)?.replace(/^https?:\/\/doi\.org\//i, "").toLowerCase() ?? null,
    arxivId: arxivMatch ? arxivMatch[1] : null,
    title: str(w.title ?? w.display_name, 400),
    year: num(w.publication_year), type: str(w.type, 60),
    authors: Array.isArray(w.authorships)
      ? w.authorships.filter(isPlainObject)
          .map((a) => (isPlainObject(a.author) ? str(a.author.display_name, 120) : null))
          .filter(Boolean).slice(0, 20) : [],
    venue: isPlainObject(w.primary_location) && isPlainObject(w.primary_location.source)
      ? str(w.primary_location.source.display_name, 200) : null,
    citedBy: num(w.cited_by_count),
    preprint: w.type === "preprint",
    retracted: typeof w.is_retracted === "boolean" ? w.is_retracted : null,
    licence: "Metadata CC0",
    attribution: "OpenAlex",
    note: "Cited-by is OpenAlex-reported only, never merged with other providers. Retracted null = UNKNOWN.",
  });
}

/* ---- FRED public CSV (fredgraph.csv, keyless). Distinct from
 * keyed fred.series. "." = not reported -> null, never 0.
 * Per-series licence: check the series page before reuse. ---- */
async function fredCsv(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["seriesId", "start", "end", "limit"])))
    return bad("fred-csv", "seriesId/start/end/limit only.");
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/.test(payload.seriesId || ""))
    return bad("fred-csv", "seriesId must be a FRED series id (e.g. GDP).");
  for (const k of ["start", "end"])
    if (payload[k] !== undefined && !DATE_RE.test(payload[k]))
      return bad("fred-csv", "start/end must be YYYY-MM-DD.");
  if (payload.start && payload.end && payload.start > payload.end)
    return bad("fred-csv", "start must be <= end.");
  const limit = limitOf(payload.limit, 120, 500);
  if (limit === null) return bad("fred-csv", "limit must be an integer 1-500.");
  const p = new URLSearchParams({ id: payload.seriesId });
  if (payload.start) p.set("cosd", payload.start);
  if (payload.end) p.set("coed", payload.end);
  const r = await call("fred-csv",
    `https://fred.stlouisfed.org/graph/fredgraph.csv?${p}`, { kind: "text" }, fetchImpl);
  if (r.error) return r.error;
  const text = typeof r.data === "string" ? r.data : "";
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length || !/^(observation_)?date,/i.test(lines[0]))
    return fail("UPSTREAM_ERROR", "FRED CSV shape mismatch; NO_DATA, no value invented.", 502, "fred-csv");
  const points = [];
  for (const line of lines.slice(1)) {
    const [date, raw] = line.split(",");
    if (!DATE_RE.test((date || "").trim())) continue;
    const v = (raw || "").trim();
    points.push({ date: date.trim(), value: v === "." || v === "" ? null : num(v) });
  }
  const kept = points.slice(-limit);
  return done("fred-csv", "FRED public CSV", {
    state: kept.length ? "RESULTS" : "NO_DATA",
    seriesId: payload.seriesId, count: kept.length,
    totalPoints: points.length, points: kept,
    attribution: "FRED, Federal Reserve Bank of St. Louis",
    licence: null,
    note: "Per-series licence (check the series page before reuse); licence not fetched by this leg, so null = UNKNOWN. '.' = not reported -> null, never zero. Keyless CSV leg only; keyed fred.series is separate.",
  });
}

export async function handleKeylessDbLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "edgar.submissions": return edgar(p, fetchImpl);
    case "usaspending.awards": return usaspending(p, fetchImpl);
    case "nyc.socrata": return nycSocrata(p, fetchImpl);
    case "digitraffic.marine": return digitraffic(p, fetchImpl);
    case "crossref.work": return crossref(p, fetchImpl);
    case "arxiv.search": return arxiv(p, fetchImpl);
    case "openalex.work": return openalex(p, fetchImpl);
    case "fred.csv": return fredCsv(p, fetchImpl);
    default: return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  }
}
export function keylessDbCanExecute() { return false; }
