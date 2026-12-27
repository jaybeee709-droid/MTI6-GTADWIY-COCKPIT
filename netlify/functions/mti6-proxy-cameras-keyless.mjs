import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

/* Lane C keyless camera stills (2026-12-27), NSW pattern: fixed
 * official HTTPS catalogue per action, limit 1-20, attribution +
 * licence carried, image hosts pinned, stills never live video,
 * execution DISABLED. Catalogue shapes dated-probed 2026-12-27
 * (docs/API-LANE-C-CAMERAS-2026-12-27.md); gateway legs themselves
 * are WIRED_UNTESTED_IN_PREVIEW until a post-deploy dated probe.
 * Seattle layer publishes locations only (no image field measured)
 * -> LOCATION_ONLY, imageUrl null, never a derived still URL.
 * Ashcam catalogue answered 403 blocked from the probe host; the
 * leg maps that honestly and never evades the block. Québec/Taiwan
 * stay LINK_OUT consumers (no gateway still leg). Private and
 * enforcement cameras excluded; public/official only. */

const UA = { "User-Agent": "MTI6-GTADWIY-COCKPIT (owner gateway; contact via app)" };
const MAX_CATALOGUE_BYTES = 8_000_000;
const today = () => new Date().toISOString().slice(0, 10);
const num = (v) => (Number.isFinite(v) ? v : null);
const str = (v) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 200) : null);

function pinned(raw, hosts) {
  if (!raw) return null;
  let u;
  try { u = new URL(raw.replace(/^http:\/\//, "https://")); } catch { return null; }
  if (u.protocol !== "https:" || !hosts.includes(u.hostname)) return null;
  if (/\.(mp4|m3u8|mjpeg)$/i.test(u.pathname)) return null;
  return u.toString();
}
const validLatLon = (lat, lon) => lat !== null && lon !== null
  && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

/* ---- pure parsers (exported for tests) ---- */
function geoFeatures(data) {
  return isPlainObject(data) && Array.isArray(data.features) ? data.features : null;
}
export function parseSeattle(data) {
  const feats = geoFeatures(data); if (!feats) return null;
  const out = [];
  for (const f of feats) {
    const p = isPlainObject(f?.properties) ? f.properties : {};
    const c = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
    const lon = num(c[0]), lat = num(c[1]);
    if (!validLatLon(lat, lon) || p.OBJECTID == null) continue;
    out.push({ id: String(p.OBJECTID), title: str(p.LOCATION) || String(p.OBJECTID),
      unitId: str(p.UNITID), serviceStatus: str(p.SERVSTAT), owner: str(p.OWNERSHIP),
      lat, lon, imageUrl: null, media: "LOCATION_ONLY", capturedAt: null });
  }
  return { count: feats.length, results: out };
}
export function parseKingCounty(data) {
  const feats = geoFeatures(data); if (!feats) return null;
  const out = [];
  for (const f of feats) {
    const p = isPlainObject(f?.properties) ? f.properties : {};
    const c = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
    const lon = num(c[0]), lat = num(c[1]);
    const imageUrl = pinned(str(p.ImageURL), ["info.kingcounty.gov"]);
    if (!validLatLon(lat, lon) || p.OBJECTID == null || !imageUrl) continue;
    out.push({ id: String(p.OBJECTID), title: str(p.Location) || String(p.OBJECTID),
      status: str(p.CurrentStatus), lat, lon, imageUrl, media: "STILL", capturedAt: null });
  }
  return { count: feats.length, results: out };
}
export function parseFinland(data) {
  const feats = geoFeatures(data); if (!feats) return null;
  const out = [];
  for (const f of feats) {
    const p = isPlainObject(f?.properties) ? f.properties : {};
    const c = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
    const lon = num(c[0]), lat = num(c[1]);
    if (!validLatLon(lat, lon)) continue;
    if (p.collectionStatus && !/GATHERING/i.test(String(p.collectionStatus))) continue;
    for (const pr of Array.isArray(p.presets) ? p.presets : []) {
      if (!isPlainObject(pr) || pr.inCollection === false || !str(pr.id)) continue;
      out.push({ id: pr.id, title: str(p.name) || pr.id, stationId: str(p.id),
        lat, lon, imageUrl: `https://weathercam.digitraffic.fi/${pr.id}.jpg`,
        media: "STILL", capturedAt: null, stationUpdatedAt: str(p.dataUpdatedTime) });
    }
  }
  return { count: out.length, results: out };
}
export function parseDriveBc(data) {
  if (!Array.isArray(data)) return null;
  const out = [];
  for (const r of data) {
    if (!isPlainObject(r) || r.id == null) continue;
    const c = Array.isArray(r.location?.coordinates) ? r.location.coordinates : [];
    const lon = num(c[0]), lat = num(c[1]);
    const rel = str(r.links?.imageDisplay);
    const imageUrl = rel ? pinned(rel.startsWith("/") ? `https://www.drivebc.ca${rel.split("?")[0]}` : rel,
      ["www.drivebc.ca"]) : null;
    if (!validLatLon(lat, lon) || !imageUrl) continue;
    out.push({ id: String(r.id), title: str(r.name) || String(r.id),
      highway: str(r.highway), lat, lon, imageUrl, media: "STILL",
      capturedAt: str(r.last_update_attempt),
      stale: r.marked_stale === true || r.marked_delayed === true, isOn: r.is_on !== false });
  }
  return { count: data.length, results: out };
}
export function parseAshcam(data) {
  const list = isPlainObject(data) && Array.isArray(data.webcams) ? data.webcams : null;
  if (!list) return null;
  const out = [];
  for (const r of list) {
    if (!isPlainObject(r) || r.hasImages === false || !str(r.webcamCode)) continue;
    const lat = num(r.latitude), lon = num(r.longitude);
    const imageUrl = pinned(str(r.currentImageUrl),
      ["volcview.wr.usgs.gov", "avo-volcview.wr.usgs.gov"]);
    if (!validLatLon(lat, lon) || !imageUrl) continue;
    out.push({ id: r.webcamCode, title: str(r.webcamName) || r.webcamCode,
      lat, lon, imageUrl, media: "STILL",
      capturedAt: str(r.newestImage?.imageDate) || str(r.lastImageDate) });
  }
  return { count: list.length, results: out };
}
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<(?:[\\w-]+:)?${name}[^>]*>([^<]*)<`, "i"));
  return m ? m[1].trim() : "";
};
const blocks = (xml, name) =>
  [...xml.matchAll(new RegExp(`<(?:[\\w-]+:)?${name}[\\s>][\\s\\S]*?</(?:[\\w-]+:)?${name}>`, "gi"))]
    .map((m) => m[0]);
export function parseHongKong(xml) {
  if (typeof xml !== "string") return null;
  const rows = blocks(xml, "image");
  if (!rows.length) return null;
  const out = [];
  for (const b of rows) {
    const key = tag(b, "key");
    const lat = num(Number(tag(b, "latitude"))), lon = num(Number(tag(b, "longitude")));
    const imageUrl = pinned(tag(b, "url") || (key ? `https://tdcctv.data.one.gov.hk/${key}.JPG` : ""),
      ["tdcctv.data.one.gov.hk"]);
    if (!key || !validLatLon(lat, lon) || !imageUrl) continue;
    out.push({ id: key, title: str(tag(b, "description")) || key,
      district: str(tag(b, "district")), lat, lon, imageUrl,
      media: "STILL", capturedAt: null });
  }
  return { count: rows.length, results: out };
}
export function parseSpain(xml) {
  if (typeof xml !== "string") return null;
  const rows = blocks(xml, "device");
  if (!rows.length) return null;
  const out = [];
  for (const b of rows) {
    if (tag(b, "typeOfDevice") !== "camera") continue;
    const id = b.match(/\bid="([^"]+)"/)?.[1] || null;
    const lat = num(Number(tag(b, "latitude"))), lon = num(Number(tag(b, "longitude")));
    const imageUrl = pinned(tag(b, "deviceUrl"), ["etraffic.dgt.es"]);
    if (!id || !validLatLon(lat, lon) || !imageUrl) continue;
    const road = str(tag(b, "roadName")), province = str(tag(b, "province"));
    out.push({ id, title: [road, province].filter(Boolean).join(" ") || id,
      lat, lon, imageUrl, media: "STILL", capturedAt: null,
      deviceInfoUpdatedAt: str(tag(b, "lastUpdateOfDeviceInformation")) });
  }
  return { count: rows.length, results: out };
}

/* ---- legs ---- */
const arcgis = (base, outFields) =>
  `${base}?where=1%3D1&outFields=${encodeURIComponent(outFields)}&f=geojson&resultRecordCount=2000`;
export const KEYLESS_CAMERA_LEGS = {
  "cameras.seattle": { source: "seattle-sdot", provider: "Seattle SDOT",
    url: arcgis("https://services.arcgis.com/ZOyb2t4B0UYuYNYH/arcgis/rest/services/SDOT_Traffic_Cameras/FeatureServer/0/query",
      "OBJECTID,LOCATION,UNITID,SERVSTAT,OWNERSHIP"),
    kind: "json", parse: parseSeattle, attribution: "SDOT / WSDOT",
    licence: "PDDL (Seattle GIS)",
    note: "Locations only: the published layer carries no image field (measured 2026-12-27); no still URL is derived or claimed." },
  "cameras.kingcounty": { source: "kingcounty-cams", provider: "King County Roads Services",
    url: arcgis("https://gismaps.kingcounty.gov/arcgis/rest/services/RoadAlerts/KingCo_Traffic_Cameras/MapServer/4/query",
      "OBJECTID,Location,ImageURL,CurrentStatus"),
    kind: "json", parse: parseKingCounty, attribution: "King County Roads Services",
    licence: "King County copyright, attribution required",
    note: "Explicit public outFields only; asset/staff columns are never fetched. Dated stills, never live video." },
  "cameras.finland": { source: "finland-digitraffic", provider: "Fintraffic Digitraffic",
    url: "https://tie.digitraffic.fi/api/weathercam/v1/stations",
    headers: { "Digitraffic-User": "MTI6-GTADWIY-COCKPIT" },
    kind: "json", parse: parseFinland,
    attribution: "Source: Fintraffic / digitraffic.fi, license CC BY 4.0", licence: "CC BY 4.0",
    note: "Gathering stations, in-collection presets only; ~10 min stills, never live video. Upstream requires gzip (fetch negotiates it)." },
  "cameras.hongkong": { source: "hongkong-td", provider: "Hong Kong Transport Department",
    url: "https://static.data.gov.hk/td/traffic-snapshot-images/code/Traffic_Camera_Locations_En.xml",
    kind: "xml", parse: parseHongKong,
    attribution: "Transport Department / DATA.GOV.HK",
    licence: "DATA.GOV.HK terms, reuse with credit",
    note: "2-min 320x240 snapshots; a No Service frame is unavailable and must be labelled, never called live." },
  "cameras.spain": { source: "spain-dgt", provider: "Spain DGT",
    url: "https://nap.dgt.es/datex2/v3/dgt/DevicePublication/camaras_datex2_v37.xml",
    kind: "xml", parse: parseSpain, attribution: "DGT (nap.dgt.es)",
    licence: "CC BY (NAP listing)",
    note: "DATEX II device stills, excl. Catalonia/Basque at source; capturedAt UNKNOWN (device-info time is not image time), never live video." },
  "cameras.drivebc": { source: "drivebc", provider: "DriveBC",
    url: "https://www.drivebc.ca/api/webcams/",
    kind: "json", parse: parseDriveBc,
    attribution: "DriveBC. Contains information licensed under the Open Government Licence – British Columbia",
    licence: "Open Government Licence – British Columbia",
    note: "Stills with last_update_attempt age; stale cams labelled stale, never dropped silently or called live." },
  "cameras.ashcam": { source: "usgs-ashcam", provider: "USGS Ashcam",
    url: "https://volcview.wr.usgs.gov/ashcam-api/webcamApi/webcams",
    kind: "json", parse: parseAshcam,
    attribution: "USGS Volcano Hazards Program / Ashcam",
    licence: "USGS federal work, public domain; credit USGS",
    note: "Volcano stills, observation only, NOT a safety source. Catalogue answered 403 blocked from the 2026-12-27 probe host; read endpoints only, write/admin never called." },
};
export const KEYLESS_CAMERA_ACTIONS = Object.keys(KEYLESS_CAMERA_LEGS);

export async function handleKeylessCameras(action, payload, fetchImpl) {
  const leg = KEYLESS_CAMERA_LEGS[action];
  if (!leg) return fail("UNSUPPORTED_ACTION", "That MTI6 action is not enabled.", 400);
  if (!isPlainObject(payload) || unknownKey(payload, new Set(["limit"])))
    return fail("INVALID_REQUEST", "limit only.", 400, leg.source);
  const limit = payload.limit === undefined ? 5 : payload.limit;
  if (!Number.isInteger(limit) || limit < 1 || limit > 20)
    return fail("INVALID_REQUEST", "limit must be an integer 1-20.", 400, leg.source);
  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(leg.url, { headers: { Accept: leg.kind === "xml" ? "application/xml" : "application/json",
      ...UA, ...(leg.headers || {}) }, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  } catch {
    return fail("UPSTREAM_ERROR", `${leg.provider} unreachable; NO_DATA, never invented.`, 502, leg.source);
  }
  if (res.status === 429)
    return fail("RATE_LIMITED", `${leg.provider} rate limited; hard stop, no retry this run.`, 429, leg.source);
  if (res.status === 402)
    return fail("QUOTA", `${leg.provider} quota exhausted; hard stop, no retry this run.`, 402, leg.source);
  if (res.status === 401 || res.status === 403)
    return fail("UPSTREAM_BLOCKED", `${leg.provider} blocked the catalogue request (HTTP ${res.status}); NO_DATA, block never evaded.`, 502, leg.source);
  if (!res.ok)
    return fail("UPSTREAM_ERROR", `${leg.provider} answered HTTP ${res.status}; NO_DATA.`, 502, leg.source);
  let text;
  try { text = await res.text(); } catch {
    return fail("UPSTREAM_ERROR", `${leg.provider} body unreadable; NO_DATA.`, 502, leg.source);
  }
  if (text.length > MAX_CATALOGUE_BYTES)
    return fail("UPSTREAM_ERROR", `${leg.provider} catalogue over size cap; NO_DATA.`, 502, leg.source);
  let parsed = null;
  try { parsed = leg.parse(leg.kind === "xml" ? text : JSON.parse(text)); } catch { parsed = null; }
  if (!parsed)
    return fail("UPSTREAM_ERROR", `${leg.provider} catalogue shape mismatch; NO_DATA.`, 502, leg.source);
  const results = parsed.results.slice(0, limit);
  return envelope(true, leg.source, {
    provider: leg.provider, state: results.length ? "RESULTS" : "NO_DATA",
    count: parsed.count, usable: parsed.results.length, results,
    connectionTested: today(), execution: "DISABLED",
    attribution: leg.attribution, licence: leg.licence, note: leg.note,
  }, null, 200);
}
