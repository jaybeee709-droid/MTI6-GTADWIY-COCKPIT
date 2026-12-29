/* Lane E world traffic cameras (owner Dec 29 11:09 EST:
 * "whole entire world traffic cameras"). Genuinely-new
 * keyless legs only; existing cameras.* / austin.cameras /
 * iceland.webcams never duplicated. Fixed HTTPS hosts,
 * bounded limit, attribution+licence carried, stills
 * NEAR-LIVE_STILL never live video, metadata/link-out
 * labelled as such. 429/402 hard stop, no retry/fallback.
 * Absent = null, never 0. CONFIGURED_UNTESTED until a dated
 * Deploy Preview probe. Execution DISABLED. No private or
 * enforcement cameras, no ID/plate/face tracking. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const RESEARCH2928_WORLDCAMS_ACTIONS = [
  "cameras.singapore", "cameras.calgary", "cameras.livetrafficcam",
  "cameras.quebec", "cameras.taiwan",
];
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
function pinned(raw, hosts) {
  if (!raw) return null;
  let u;
  try { u = new URL(raw.replace(/^http:\/\//, "https://")); } catch { return null; }
  if (u.protocol !== "https:" || !hosts.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`)))
    return null;
  if (/\.(mp4|m3u8|mjpeg)$/i.test(u.pathname)) return null;
  return u.toString();
}

async function call(source, url, fetchImpl, accept = "application/json") {
  const f = fetchImpl || fetch; let res;
  try {
    res = await f(url, { headers: { "User-Agent": UA, Accept: accept },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch { return { error: fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source) }; }
  if (res.status === 429) return { error: fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source) };
  if (res.status === 402) return { error: fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source) };
  if (res.status === 404) return { error: fail("NOT_FOUND", `${source} found nothing for that request; NO_DATA.`, 404, source) };
  if (!res.ok) return { error: fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source) };
  try { return { data: accept.includes("json") ? await res.json() : await res.text() }; }
  catch { return { error: fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source) }; }
}

/* ---- pure parsers (exported for tests) ---- */
export function parseSingapore(data) {
  const items = isPlainObject(data) && Array.isArray(data.items) ? data.items : null;
  const cams = items && isPlainObject(items[0]) && Array.isArray(items[0].cameras)
    ? items[0].cameras : null;
  if (!cams) return null;
  const out = [];
  for (const c of cams) {
    if (!isPlainObject(c)) continue;
    const lat = num(c.location?.latitude), lon = num(c.location?.longitude);
    const imageUrl = pinned(str(c.image, 600), ["images.data.gov.sg"]);
    if (!validLatLon(lat, lon) || !imageUrl || c.camera_id == null) continue;
    out.push({ id: String(c.camera_id), title: `Singapore camera ${c.camera_id}`,
      lat, lon, imageUrl, media: "NEAR-LIVE_STILL",
      capturedAt: str(c.timestamp, 40) });
  }
  return { count: cams.length, results: out,
    feedTimestamp: str(items[0].timestamp, 40) };
}
export function parseCalgary(data) {
  if (!Array.isArray(data)) return null;
  const out = [];
  for (const r of data) {
    if (!isPlainObject(r)) continue;
    const rawUrl = str(r.camera_url?.url ?? r.camera_url, 600);
    const imageUrl = pinned(rawUrl, ["trafficcam.calgary.ca", "calgary.ca"]);
    const coords = Array.isArray(r.point?.coordinates) ? r.point.coordinates : [];
    const lat = num(r.latitude ?? r.lat ?? coords[1]);
    const lon = num(r.longitude ?? r.lon ?? r.lng ?? coords[0]);
    const title = str(r.description ?? r.name ?? r.location ?? r.camera_name);
    if (!validLatLon(lat, lon) || !imageUrl) continue;
    out.push({ id: title ?? imageUrl, title: title ?? "Calgary traffic camera",
      quadrant: str(r.quadrant, 20), lat, lon, imageUrl,
      media: "NEAR-LIVE_STILL", capturedAt: null });
  }
  return { count: data.length, results: out };
}
export function parseLiveTrafficCam(data) {
  const cams = isPlainObject(data) && Array.isArray(data.cams) ? data.cams : null;
  if (!cams) return null;
  const out = [];
  for (const c of cams) {
    if (!isPlainObject(c)) continue;
    const lat = num(c.lat), lon = num(c.lng ?? c.lon);
    if (!validLatLon(lat, lon) || c.id == null) continue;
    let officialUrl = null;
    const raw = str(c.official_url, 600);
    if (raw) { try { const u = new URL(raw); if (u.protocol === "https:") officialUrl = u.toString(); } catch { /* dropped */ } }
    out.push({ id: String(c.id), title: str(c.name) ?? String(c.id),
      slug: str(c.slug, 120), route: str(c.route, 80), state: str(c.state, 10),
      lat, lon, imageUrl: null, officialUrl, media: "LOCATION_ONLY",
      liveStatus: ["live", "stale", "dead"].includes(c.live_status) ? c.live_status : null,
      lastLiveAt: str(c.last_live_at, 40),
      attribution: str(c.attribution) });
  }
  return { count: cams.length, results: out };
}
export function parseQuebec(data) {
  const feats = isPlainObject(data) && Array.isArray(data.features) ? data.features : null;
  if (!feats) return null;
  const out = [];
  for (const f of feats) {
    const p = isPlainObject(f?.properties) ? f.properties : {};
    const c = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
    const lon = num(c[0]), lat = num(c[1]);
    if (!validLatLon(lat, lon)) continue;
    const title = str(p.nom ?? p.name ?? p.titre ?? p.description ?? p.localisation)
      ?? str(p.id ?? p.code ?? p.no_camera);
    out.push({ id: String(p.id ?? p.code ?? p.no_camera ?? title ?? `${lat},${lon}`),
      title: title ?? "Québec 511 camera", lat, lon, imageUrl: null,
      officialUrl: "https://www.quebec511.info/", media: "LOCATION_ONLY",
      capturedAt: null });
  }
  return { count: feats.length, results: out };
}
const tagOf = (xml, names) => {
  for (const n of names) {
    const m = xml.match(new RegExp(`<(?:[\\w-]+:)?${n}[^>]*>([^<]*)<`, "i"));
    if (m && m[1].trim()) return m[1].trim();
  }
  return null;
};
export function parseTaiwan(xml) {
  if (typeof xml !== "string" || !/<CCTV[\s>]/i.test(xml)) return null;
  const blocks = [...xml.matchAll(/<(?:[\w-]+:)?CCTV[\s>][\s\S]*?<\/(?:[\w-]+:)?CCTV>/gi)]
    .map((m) => m[0]);
  if (!blocks.length) return null;
  const out = [];
  for (const b of blocks) {
    const lat = num(tagOf(b, ["PositionLat", "Latitude", "Lat"]));
    const lon = num(tagOf(b, ["PositionLon", "Longitude", "Lon"]));
    const name = str(tagOf(b, ["CCTVID", "CCTVName", "Name"]));
    const rawStream = str(tagOf(b, ["VideoStreamURL", "StreamURL", "URL"]), 600);
    let streamUrl = null;
    if (rawStream) {
      try { const u = new URL(rawStream);
        if (u.protocol === "https:" && u.hostname.endsWith(".gov.tw")) streamUrl = u.toString();
      } catch { /* dropped */ }
    }
    if (!validLatLon(lat, lon) || !name) continue;
    out.push({ id: name, title: name, lat, lon, imageUrl: null,
      officialUrl: streamUrl, media: "LINK_OUT", capturedAt: null });
  }
  return { count: blocks.length, results: out };
}

/* ---- legs ---- */
async function singapore(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("cameras-singapore", "limit only.");
  const limit = limitOf(payload.limit);
  if (limit === null) return bad("cameras-singapore", "limit 1-50.");
  const r = await call("cameras-singapore",
    "https://api.data.gov.sg/v1/transport/traffic-images", fetchImpl);
  if (r.error) return r.error;
  const parsed = parseSingapore(r.data);
  if (!parsed) return shape("data.gov.sg traffic-images");
  const results = parsed.results.slice(0, limit);
  return done("cameras-singapore", "LTA via data.gov.sg", {
    state: results.length ? "RESULTS" : "NO_DATA", label: "NEAR-LIVE_STILL",
    reportedTotal: parsed.count, count: results.length, results,
    feedTimestamp: parsed.feedTimestamp,
    attribution: "Contains information from Traffic Images accessed from data.gov.sg",
    licence: "Singapore Open Data Licence v1.0",
    note: "Expressway/checkpoint stills, image links rotate ~1-2 min; fetch fresh, never store. Fuller DataMall set needs free AccountKey (faded). Still is not live video." });
}
async function calgary(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("cameras-calgary", "limit only.");
  const limit = limitOf(payload.limit);
  if (limit === null) return bad("cameras-calgary", "limit 1-50.");
  const r = await call("cameras-calgary",
    `https://data.calgary.ca/resource/k7p9-kppz.json?$limit=${limit}`, fetchImpl);
  if (r.error) return r.error;
  const parsed = parseCalgary(r.data);
  if (!parsed) return shape("Open Calgary traffic cameras");
  return done("cameras-calgary", "City of Calgary Open Data", {
    state: parsed.results.length ? "RESULTS" : "NO_DATA", label: "NEAR-LIVE_STILL",
    reportedTotal: parsed.count, count: parsed.results.length, results: parsed.results,
    attribution: "The City of Calgary",
    licence: "Open Government Licence – City of Calgary v2.1 (dataset: See Terms of Use)",
    note: "Monitoring only, not enforcement; footage not recorded per dataset. Schema confirm owed on dated probe. Still is not live video." });
}
async function livetraf(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["state", "limit"])))
    return bad("cameras-livetrafficcam", "state/limit only.");
  const state = typeof payload.state === "string" ? payload.state.trim().toUpperCase() : null;
  const limit = limitOf(payload.limit);
  if (!state || !/^[A-Z]{2}$/.test(state) || limit === null)
    return bad("cameras-livetrafficcam", "state 2 letters, limit 1-50.");
  const r = await call("cameras-livetrafficcam",
    `https://livetrafficcam.com/api/cams.json?state=${state}`, fetchImpl);
  if (r.error) return r.error;
  const parsed = parseLiveTrafficCam(r.data);
  if (!parsed) return shape("LiveTrafficCam");
  const results = parsed.results.slice(0, limit);
  return done("cameras-livetrafficcam", "LiveTrafficCam (official DOT metadata)", {
    state: results.length ? "RESULTS" : "NO_DATA", label: "LOCATION_ONLY",
    usState: state, reportedTotal: parsed.count, count: results.length, results,
    attribution: "LiveTrafficCam; per-camera agency attribution carried in each row",
    licence: "Source files CC BY 4.0; camera feeds remain under operating agency terms",
    note: "Metadata + measured liveness only (liveStatus is the provider's HTTP check, not an MTI6 LIVE claim); view at officialUrl. Upstream caps 200/query, 60s edge cache." });
}
async function quebec(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("cameras-quebec", "limit only.");
  const limit = limitOf(payload.limit);
  if (limit === null) return bad("cameras-quebec", "limit 1-50.");
  const r = await call("cameras-quebec",
    "https://ws.mapserver.transports.gouv.qc.ca/swtq?service=wfs&version=2.0.0"
    + `&request=getfeature&typename=ms:infos_cameras&srsname=EPSG:4326&outputformat=geojson&count=${limit}`,
    fetchImpl);
  if (r.error) return r.error;
  const parsed = parseQuebec(r.data);
  if (!parsed) return shape("Québec 511 WFS");
  return done("cameras-quebec", "MTMD / Québec 511", {
    state: parsed.results.length ? "RESULTS" : "NO_DATA", label: "LOCATION_ONLY",
    reportedTotal: parsed.count, count: parsed.results.length, results: parsed.results,
    attribution: "MTMD / Québec 511",
    licence: "CC BY 4.0 dataset (locations/metadata); video embed unconfirmed",
    note: "Metadata + viewer link-out only; clip/still URLs never derived from camera codes." });
}
async function taiwan(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("cameras-taiwan", "limit only.");
  const limit = limitOf(payload.limit);
  if (limit === null) return bad("cameras-taiwan", "limit 1-50.");
  const r = await call("cameras-taiwan",
    "https://tisvcloud.freeway.gov.tw/history/motc20/CCTV.xml", fetchImpl,
    "application/xml, text/xml");
  if (r.error) return r.error;
  const parsed = parseTaiwan(r.data);
  if (!parsed) return shape("MOTC CCTV.xml");
  const results = parsed.results.slice(0, limit);
  return done("cameras-taiwan", "MOTC Freeway Bureau", {
    state: results.length ? "RESULTS" : "NO_DATA", label: "LINK_OUT",
    reportedTotal: parsed.count, count: results.length, results,
    attribution: "MOTC Freeway Bureau",
    licence: "Open Government Data License Taiwan v1.0",
    note: "Catalogue metadata only; MJPEG stream stays link-out at officialUrl, never rewritten into a derived still. Catalogue schema confirm owed on dated probe." });
}

export async function handleResearch2928WorldcamsLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "cameras.singapore": return singapore(p, fetchImpl);
    case "cameras.calgary": return calgary(p, fetchImpl);
    case "cameras.livetrafficcam": return livetraf(p, fetchImpl);
    case "cameras.quebec": return quebec(p, fetchImpl);
    case "cameras.taiwan": return taiwan(p, fetchImpl);
    default: return null;
  }
}
export function research2928WorldcamsCanExecute() { return false; }
