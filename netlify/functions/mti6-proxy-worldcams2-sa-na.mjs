/* Lane A SA+NA world cameras (owner Dec 29). Genuinely-new
 * keyless legs only: Medellín SIMM open dataset (metadata/
 * locations) + Ottawa documented camera-location JSON.
 * Images are NOT fetched: Medellín stills stay link-out at
 * SIMM mapas, Ottawa images need a free certificate (faded
 * owner-tap). Fixed HTTPS hosts, bounded limit, licence
 * carried, LOCATION_ONLY never live video. 429/402 hard
 * stop, no retry/fallback. Absent = null, never 0.
 * CONFIGURED_UNTESTED until dated Deploy Preview probe
 * (schema confirm owed both legs). Execution DISABLED.
 * No enforcement/surveillance cameras, no ID/plate/face. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const WORLDCAMS2_SA_NA_ACTIONS = ["cameras.medellin", "cameras.ottawa"];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const limitOf = (v) => v === undefined ? 20
  : Number.isInteger(v) && v >= 1 && v <= 50 ? v : null;
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED", ...fields }, null, 200);
const bad = (s, m) => fail("INVALID_REQUEST", m, 400, s);
const shape = (s) => fail("UPSTREAM_ERROR", `${s} shape mismatch; NO_DATA.`, 502, s);
const validLatLon = (lat, lon) => lat !== null && lon !== null
  && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0);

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

/* ---- pure parsers (exported for tests) ---- */
const ENFORCEMENT = /fotodetec|salva ?vidas|infracci|comparendo/i;
export function parseMedellin(data) {
  if (!Array.isArray(data)) return null;
  const out = [];
  for (const r of data) {
    if (!isPlainObject(r)) continue;
    const title = str(r.nombre ?? r.name ?? r.descripcion ?? r.ubicacion
      ?? r.direccion ?? r.interseccion);
    const kind = str(r.tipo ?? r.tipo_camara ?? r.subsistema ?? r.categoria, 80);
    if (ENFORCEMENT.test(`${title ?? ""} ${kind ?? ""}`)) continue;
    const pt = isPlainObject(r.ubicacion_geografica) ? r.ubicacion_geografica
      : isPlainObject(r.location) ? r.location : {};
    const lat = num(r.latitud ?? r.lat ?? r.latitude ?? pt.latitude);
    const lon = num(r.longitud ?? r.lon ?? r.lng ?? r.longitude ?? pt.longitude);
    if (!validLatLon(lat, lon)) continue;
    const id = str(r.id ?? r.codigo ?? r.identificador ?? r.camera_id, 80) ?? title;
    if (!id) continue;
    out.push({ id, title: title ?? `Medellín SIMM camera ${id}`, kind,
      lat, lon, imageUrl: null,
      officialUrl: "https://www.medellin.gov.co/SIMM/mapas",
      media: "LOCATION_ONLY", capturedAt: null });
  }
  return { count: data.length, results: out };
}
export function parseOttawa(data) {
  const rows = Array.isArray(data) ? data
    : isPlainObject(data) && Array.isArray(data.cameras) ? data.cameras : null;
  if (!rows) return null;
  const out = [];
  for (const r of rows) {
    if (!isPlainObject(r)) continue;
    const lat = num(r.latitude ?? r.lat), lon = num(r.longitude ?? r.lon ?? r.lng);
    const number = r.camera_number ?? r.Id ?? r.id;
    if (!validLatLon(lat, lon) || number == null) continue;
    out.push({ id: String(number),
      title: str(r.name) ?? `Ottawa camera ${number}`,
      titleFr: str(r.name_french), owner: str(r.camera_owner, 20),
      lat, lon, imageUrl: null,
      officialUrl: "https://traffic.ottawa.ca/opendata",
      media: "LOCATION_ONLY", capturedAt: null });
  }
  return { count: rows.length, results: out };
}

/* ---- legs ---- */
async function medellin(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("cameras-medellin", "limit only.");
  const limit = limitOf(payload.limit);
  if (limit === null) return bad("cameras-medellin", "limit 1-50.");
  const r = await call("cameras-medellin",
    `https://www.datos.gov.co/resource/6ic8-r398.json?$limit=${limit}`, fetchImpl);
  if (r.error) return r.error;
  const parsed = parseMedellin(r.data);
  if (!parsed) return shape("datos.gov.co Cámaras CCTV Movilidad SIMM");
  return done("cameras-medellin", "Alcaldía de Medellín SIMM via datos.gov.co", {
    state: parsed.results.length ? "RESULTS" : "NO_DATA", label: "LOCATION_ONLY",
    reportedTotal: parsed.count, count: parsed.results.length, results: parsed.results,
    attribution: "Alcaldía de Medellín — Secretaría de Movilidad (SIMM)",
    licence: "Open licence per Ley 1712 de 2014 (reuse without legal restrictions, per Medellín open-data page)",
    note: "Dataset metadata/locations only; SIMM mapas stills (~3 min refresh) stay link-out, never hotlinked. Fotodetección enforcement rows dropped. Schema confirm owed on dated probe." });
}
async function ottawa(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("cameras-ottawa", "limit only.");
  const limit = limitOf(payload.limit);
  if (limit === null) return bad("cameras-ottawa", "limit 1-50.");
  const r = await call("cameras-ottawa",
    "https://traffic.ottawa.ca/map/service/camera", fetchImpl);
  if (r.error) return r.error;
  const parsed = parseOttawa(r.data);
  if (!parsed) return shape("City of Ottawa traffic camera list");
  const results = parsed.results.slice(0, limit);
  return done("cameras-ottawa", "City of Ottawa Traffic", {
    state: results.length ? "RESULTS" : "NO_DATA", label: "LOCATION_ONLY",
    reportedTotal: parsed.count, count: results.length, results,
    attribution: "City of Ottawa (MTO cameras marked owner=MTO)",
    licence: "UNVERIFIED on traffic.ottawa.ca/opendata; FAQ permits developer reuse of JSON data — confirm OGL-Ottawa before republication",
    note: "Documented keyless location JSON only. Camera images require a free certificate/access key (60s interval) — owner-tap faded, never derived or hotlinked. Schema confirm owed on dated probe." });
}

export async function handleWorldcams2SaNaLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "cameras.medellin": return medellin(p, fetchImpl);
    case "cameras.ottawa": return ottawa(p, fetchImpl);
    default: return null;
  }
}
export function worldcams2SaNaCanExecute() { return false; }
