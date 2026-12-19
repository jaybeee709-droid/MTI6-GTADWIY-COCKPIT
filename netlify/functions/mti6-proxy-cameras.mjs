import { envelope, isPlainObject, unknownKey, isFiniteNumber, UPSTREAM_TIMEOUT_MS, MAX_BBOX_SPAN_DEG } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — cameras (NYC, California, Maryland, Louisiana, Utah). Split from netlify/functions/mti6-proxy.mjs (v264,
// move-only refactor): behavior unchanged. The entry file keeps the
// handler, the 24-action allowlist, and all Netlify env reads; handlers
// in this module receive keys/config as parameters from the entry.

const NYCDOT_CAMERAS_URL = "https://webcams.nyctmc.org/api/cameras";
const MAX_CAMERAS = 400;

const CALTRANS_CCTV_BASE = "https://caltrans-gis.dot.ca.gov/arcgis/rest/services/CHhighway/CCTV/FeatureServer/0/query";
const MAX_CALTRANS_CAMERAS = 200;
const MARYLAND_CHART_BASE = "https://chartimap1.sha.maryland.gov/arcgis/rest/services/CHART/Cameras/MapServer/0/query";
const MAX_MARYLAND_CAMERAS = 200;

// v237 — Louisiana 511 (Baton Rouge city + St. George city
// ArcGIS views of the same 511LA feed; both send no CORS
// header, so both go through the proxy and merge server-side).
const LOUISIANA_BR_BASE = "https://maps.brla.gov/gis/rest/services/Transportation/Traffic_Camera/MapServer/0/query";
const LOUISIANA_SG_BASE = "https://gis.stgeorgela.gov/server/rest/services/Traffic_Cameras/FeatureServer/0/query";
const MAX_LOUISIANA_CAMERAS = 200;

// v237 — Utah UDOT (IBI 511 platform). The keyless
// GetUserCameras endpoint answers JSON but only after a
// session cookie is set by the homepage — the proxy does
// the two-step server-side. It returns a fixed set of 10
// featured cameras, not the statewide list (that needs the
// free UDOT developer key — see KEYS-NEEDED-2026-11-25.md).
const UDOT_HOME_URL = "https://www.udottraffic.utah.gov";
const UDOT_CAMERAS_URL = "https://www.udottraffic.utah.gov/Camera/GetUserCameras";

// ------------------------------------------------------------------
// Cameras: cameras.nyc (NYCDOT traffic cameras) — same
// discipline: validate first, normalize everything that comes
// back, static error strings, never echo the upstream body.
// The action takes no parameters: the client filters the online
// list by distance from the map centre.
// ------------------------------------------------------------------

function camerasFail(code, message, status) {
  return envelope(false, "nycdot", null, { code, message }, status);
}

export async function handleCamerasNyc(payload) {
  // BLOCKED_AGREEMENT (lane14): NYC DOT agreement request sent
  // 2026-12-18, awaiting reply/signature. Reachability is not
  // rights — refuse before any upstream fetch until signed.
  if (!isPlainObject(payload)) {
    return camerasFail("INVALID_REQUEST", "cameras.nyc payload must be an object.", 400);
  }
  const bad = unknownKey(payload, new Set([]));
  if (bad) {
    return camerasFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cameras.nyc.", 400);
  }
  return camerasFail("BLOCKED_AGREEMENT",
    "NYC DOT cameras BLOCKED_AGREEMENT: agreement request sent 2026-12-18, awaiting signature; no ingest until signed. 511NY also BLOCKED awaiting approval.", 403);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(NYCDOT_CAMERAS_URL, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
  } catch {
    return camerasFail("UPSTREAM_ERROR", "NYCDOT could not be reached.", 502);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || !Array.isArray(data)) {
    return camerasFail("UPSTREAM_ERROR", "NYCDOT returned an unexpected error.", 502);
  }
  const cameras = [];
  for (const row of data) {
    if (!row || typeof row !== "object") continue;
    const id = typeof row.id === "string" && row.id.length > 0 ? row.id : null;
    const name = typeof row.name === "string" && row.name.length > 0 ? row.name : null;
    const lat = typeof row.latitude === "number" && Number.isFinite(row.latitude) ? row.latitude : null;
    const lon = typeof row.longitude === "number" && Number.isFinite(row.longitude) ? row.longitude : null;
    const imageUrl = typeof row.imageUrl === "string" && row.imageUrl.length > 0 ? row.imageUrl : null;
    const online = row.isOnline === true || row.isOnline === "true";
    if (!id || !name || lat === null || lon === null || !imageUrl || !online) continue;
    cameras.push({
      id,
      name,
      lat,
      lon,
      area: typeof row.area === "string" && row.area.length > 0 ? row.area : null,
      imageUrl
    });
    if (cameras.length >= MAX_CAMERAS) break;
  }
  return envelope(true, "nycdot", { cameras }, null, 200);
}

// ------------------------------------------------------------------
// California cameras: cameras.california (Caltrans CCTV ArcGIS
// FeatureServer) — same discipline: validate the bounding box
// first (no upstream call for bad input), normalize everything
// that comes back, static error strings, never echo the
// upstream body. Only in-service cameras with a snapshot image
// URL are returned.
// ------------------------------------------------------------------

function caltransFail(code, message, status) {
  return envelope(false, "caltrans", null, { code, message }, status);
}

function validateCaltransBbox(payload) {
  if (!isPlainObject(payload)) {
    return { error: caltransFail("INVALID_REQUEST", "cameras.california payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["minLon", "minLat", "maxLon", "maxLat"]));
  if (bad) {
    return { error: caltransFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cameras.california.", 400) };
  }
  const nums = ["minLon", "minLat", "maxLon", "maxLat"].map((k) => payload[k]);
  if (nums.some((v) => !isFiniteNumber(v))) {
    return { error: caltransFail("INVALID_REQUEST", "minLon, minLat, maxLon and maxLat must all be numbers.", 400) };
  }
  const [minLon, minLat, maxLon, maxLat] = nums;
  if (minLon < -180 || maxLon > 180 || minLat < -90 || maxLat > 90 || minLon >= maxLon || minLat >= maxLat) {
    return { error: caltransFail("INVALID_REQUEST", "The bounding box must be a valid lon/lat range.", 400) };
  }
  if (maxLon - minLon > MAX_BBOX_SPAN_DEG || maxLat - minLat > MAX_BBOX_SPAN_DEG) {
    return { error: caltransFail("INVALID_REQUEST", "The bounding box span must be at most 12 degrees per side.", 400) };
  }
  return { minLon, minLat, maxLon, maxLat };
}

export async function handleCamerasCalifornia(payload) {
  const validated = validateCaltransBbox(payload);
  if (validated.error) return validated.error;
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "OBJECTID,locationName,nearbyPlace,longitude,latitude,inService,currentImageURL,county,route",
    f: "json",
    returnGeometry: "false",
    resultRecordCount: String(MAX_CALTRANS_CAMERAS),
    geometry: validated.minLon + "," + validated.minLat + "," + validated.maxLon + "," + validated.maxLat,
    geometryType: "esriGeometryEnvelope",
    spatialRel: "esriSpatialRelIntersects",
    inSR: "4326"
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(CALTRANS_CCTV_BASE + "?" + params.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
  } catch {
    return caltransFail("UPSTREAM_ERROR", "Caltrans could not be reached.", 502);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || data === null || typeof data !== "object" || !Array.isArray(data.features)) {
    return caltransFail("UPSTREAM_ERROR", "Caltrans returned an unexpected error.", 502);
  }
  const cameras = [];
  for (const f of data.features) {
    if (!f || typeof f !== "object") continue;
    const a = f.attributes && typeof f.attributes === "object" ? f.attributes : null;
    if (!a) continue;
    const id = typeof a.OBJECTID === "number" ? a.OBJECTID : null;
    const name = typeof a.locationName === "string" && a.locationName.length > 0 ? a.locationName : null;
    const lat = typeof a.latitude === "number" && Number.isFinite(a.latitude) ? a.latitude : null;
    const lon = typeof a.longitude === "number" && Number.isFinite(a.longitude) ? a.longitude : null;
    const imageUrl = typeof a.currentImageURL === "string" && a.currentImageURL.length > 0 ? a.currentImageURL : null;
    const inService = a.inService === true || a.inService === "True";
    if (id === null || !name || lat === null || lon === null || !imageUrl || !inService) continue;
    cameras.push({
      id,
      name,
      lat,
      lon,
      nearbyPlace: typeof a.nearbyPlace === "string" && a.nearbyPlace.length > 0 ? a.nearbyPlace : null,
      county: typeof a.county === "string" && a.county.length > 0 ? a.county : null,
      route: typeof a.route === "string" && a.route.length > 0 ? a.route : null,
      imageUrl
    });
    if (cameras.length >= MAX_CALTRANS_CAMERAS) break;
  }
  return envelope(true, "caltrans", { cameras }, null, 200);
}

// Maryland cameras: cameras.maryland (MDOT SHA CHART Cameras
// MapServer) — same discipline as California: validate the
// bounding box first, normalize what comes back, static error
// strings, never echo the upstream body. CHART serves VIDEO
// (CCTVPublicURL / HLS), not stills, so the client shows these
// as links, not inline images. Only cameras with a video URL
// are returned.

function marylandFail(code, message, status) {
  return envelope(false, "maryland", null, { code, message }, status);
}

function validateMarylandBbox(payload) {
  if (!isPlainObject(payload)) {
    return { error: marylandFail("INVALID_REQUEST", "cameras.maryland payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["minLon", "minLat", "maxLon", "maxLat"]));
  if (bad) {
    return { error: marylandFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cameras.maryland.", 400) };
  }
  const nums = ["minLon", "minLat", "maxLon", "maxLat"].map((k) => payload[k]);
  if (nums.some((v) => !isFiniteNumber(v))) {
    return { error: marylandFail("INVALID_REQUEST", "minLon, minLat, maxLon and maxLat must all be numbers.", 400) };
  }
  const [minLon, minLat, maxLon, maxLat] = nums;
  if (minLon < -180 || maxLon > 180 || minLat < -90 || maxLat > 90 || minLon >= maxLon || minLat >= maxLat) {
    return { error: marylandFail("INVALID_REQUEST", "The bounding box must be a valid lon/lat range.", 400) };
  }
  if (maxLon - minLon > MAX_BBOX_SPAN_DEG || maxLat - minLat > MAX_BBOX_SPAN_DEG) {
    return { error: marylandFail("INVALID_REQUEST", "The bounding box span must be at most 12 degrees per side.", 400) };
  }
  return { minLon, minLat, maxLon, maxLat };
}

export async function handleCamerasMaryland(payload) {
  const validated = validateMarylandBbox(payload);
  if (validated.error) return validated.error;
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "rowid,ID,location,CCTVPublicURL,Latitude,Longitude",
    f: "json",
    returnGeometry: "false",
    resultRecordCount: String(MAX_MARYLAND_CAMERAS),
    geometry: validated.minLon + "," + validated.minLat + "," + validated.maxLon + "," + validated.maxLat,
    geometryType: "esriGeometryEnvelope",
    spatialRel: "esriSpatialRelIntersects",
    inSR: "4326"
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(MARYLAND_CHART_BASE + "?" + params.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
  } catch {
    return marylandFail("UPSTREAM_ERROR", "Maryland CHART could not be reached.", 502);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok || data === null || typeof data !== "object" || !Array.isArray(data.features)) {
    return marylandFail("UPSTREAM_ERROR", "Maryland CHART returned an unexpected error.", 502);
  }
  const cameras = [];
  for (const f of data.features) {
    if (!f || typeof f !== "object") continue;
    const a = f.attributes && typeof f.attributes === "object" ? f.attributes : null;
    if (!a) continue;
    const id = typeof a.rowid === "number" ? a.rowid : null;
    const name = typeof a.location === "string" && a.location.length > 0 ? a.location : null;
    const lat = typeof a.Latitude === "number" && Number.isFinite(a.Latitude) ? a.Latitude : null;
    const lon = typeof a.Longitude === "number" && Number.isFinite(a.Longitude) ? a.Longitude : null;
    const videoUrl = typeof a.CCTVPublicURL === "string" && a.CCTVPublicURL.length > 0 ? a.CCTVPublicURL : null;
    if (id === null || !name || lat === null || lon === null || !videoUrl) continue;
    cameras.push({ id, name, lat, lon, area: "MARYLAND", imageUrl: videoUrl });
    if (cameras.length >= MAX_MARYLAND_CAMERAS) break;
  }
  return envelope(true, "maryland", { cameras }, null, 200);
}

// Louisiana cameras: cameras.louisiana (Baton Rouge + St.
// George ArcGIS views of the 511LA feed) — same bbox
// discipline as Maryland. Both services send no CORS header,
// so the proxy queries both and merges the results. The
// image URL is the 511LA Cctv page URL (an image, like
// Ontario's). Only cameras with an image URL are returned.

function louisianaFail(code, message, status) {
  return envelope(false, "louisiana", null, { code, message }, status);
}

function validateLouisianaBbox(payload) {
  if (!isPlainObject(payload)) {
    return { error: louisianaFail("INVALID_REQUEST", "cameras.louisiana payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["minLon", "minLat", "maxLon", "maxLat"]));
  if (bad) {
    return { error: louisianaFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cameras.louisiana.", 400) };
  }
  const nums = ["minLon", "minLat", "maxLon", "maxLat"].map((k) => payload[k]);
  if (nums.some((v) => !isFiniteNumber(v))) {
    return { error: louisianaFail("INVALID_REQUEST", "minLon, minLat, maxLon and maxLat must all be numbers.", 400) };
  }
  const [minLon, minLat, maxLon, maxLat] = nums;
  if (minLon < -180 || maxLon > 180 || minLat < -90 || maxLat > 90 || minLon >= maxLon || minLat >= maxLat) {
    return { error: louisianaFail("INVALID_REQUEST", "The bounding box must be a valid lon/lat range.", 400) };
  }
  if (maxLon - minLon > MAX_BBOX_SPAN_DEG || maxLat - minLat > MAX_BBOX_SPAN_DEG) {
    return { error: louisianaFail("INVALID_REQUEST", "The bounding box span must be at most 12 degrees per side.", 400) };
  }
  return { minLon, minLat, maxLon, maxLat };
}

export async function handleCamerasLouisiana(payload) {
  const validated = validateLouisianaBbox(payload);
  if (validated.error) return validated.error;
  const params = new URLSearchParams({
    where: "1=1",
    outFields: "ID,IMAGE_VIEW",
    f: "json",
    returnGeometry: "true",
    resultRecordCount: String(MAX_LOUISIANA_CAMERAS),
    geometry: validated.minLon + "," + validated.minLat + "," + validated.maxLon + "," + validated.maxLat,
    geometryType: "esriGeometryEnvelope",
    spatialRel: "esriSpatialRelIntersects",
    inSR: "4326",
    // v238 fix: both Louisiana services store geometry in
    // Louisiana State Plane (feet). Without outSR the
    // response came back in feet (lat 699314, lon 3341977)
    // and every camera was silently filtered out client-side.
    outSR: "4326"
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let results;
  try {
    results = await Promise.allSettled([
      fetch(LOUISIANA_BR_BASE + "?" + params.toString(), { signal: controller.signal, headers: { Accept: "application/json" } }),
      fetch(LOUISIANA_SG_BASE + "?" + params.toString(), { signal: controller.signal, headers: { Accept: "application/json" } })
    ]);
  } catch {
    return louisianaFail("UPSTREAM_ERROR", "Louisiana 511 could not be reached.", 502);
  } finally {
    clearTimeout(timer);
  }
  const cameras = [];
  const sources = [
    { result: results[0], prefix: "br", namePrefix: "BATON ROUGE CAMERA" },
    { result: results[1], prefix: "sg", namePrefix: "ST. GEORGE CAMERA" }
  ];
  for (const src of sources) {
    if (src.result.status !== "fulfilled") continue;
    const res = src.result.value;
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!res.ok || data === null || typeof data !== "object" || !Array.isArray(data.features)) continue;
    for (const f of data.features) {
      if (!f || typeof f !== "object") continue;
      const a = f.attributes && typeof f.attributes === "object" ? f.attributes : null;
      if (!a) continue;
      const id = typeof a.ID === "number" ? a.ID : null;
      const imageUrl = typeof a.IMAGE_VIEW === "string" && a.IMAGE_VIEW.length > 0 ? a.IMAGE_VIEW : null;
      const lat = f.geometry && typeof f.geometry.y === "number" && Number.isFinite(f.geometry.y) ? f.geometry.y : null;
      const lon = f.geometry && typeof f.geometry.x === "number" && Number.isFinite(f.geometry.x) ? f.geometry.x : null;
      if (id === null || !imageUrl || lat === null || lon === null) continue;
      cameras.push({ id: src.prefix + "-" + id, name: src.namePrefix + " " + id, lat, lon, area: "LOUISIANA", imageUrl });
      if (cameras.length >= MAX_LOUISIANA_CAMERAS) break;
    }
    if (cameras.length >= MAX_LOUISIANA_CAMERAS) break;
  }
  if (results.every((r) => r.status === "rejected")) {
    return louisianaFail("UPSTREAM_ERROR", "Louisiana 511 could not be reached.", 502);
  }
  return envelope(true, "louisiana", { cameras }, null, 200);
}

// Utah cameras: cameras.utah (UDOT IBI GetUserCameras) —
// two-step: GET the homepage to set the session cookie,
// then GET the JSON listing with that cookie. The listing
// returns a fixed set of 10 featured cameras. Payload must
// be an object with no keys (no bbox — the endpoint ignores
// one). The client filters by distance as usual.

function utahFail(code, message, status) {
  return envelope(false, "utah", null, { code, message }, status);
}

export async function handleCamerasUtah(payload) {
  if (!isPlainObject(payload)) {
    return utahFail("INVALID_REQUEST", "cameras.utah payload must be an object.", 400);
  }
  const bad = unknownKey(payload, new Set([]));
  if (bad) {
    return utahFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for cameras.utah.", 400);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let cookie = "";
  try {
    const home = await fetch(UDOT_HOME_URL, { signal: controller.signal, headers: { Accept: "text/html" } });
    if (typeof home.headers.getSetCookie === "function") {
      cookie = home.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
    } else {
      const single = home.headers.get("set-cookie");
      if (single) cookie = single.split(";")[0];
    }
    if (!home.ok) {
      return utahFail("UPSTREAM_ERROR", "UDOT Traffic could not be reached.", 502);
    }
  } catch {
    return utahFail("UPSTREAM_ERROR", "UDOT Traffic could not be reached.", 502);
  }
  let res;
  try {
    res = await fetch(UDOT_CAMERAS_URL, {
      signal: controller.signal,
      headers: { Accept: "application/json", ...(cookie ? { Cookie: cookie } : {}) }
    });
  } catch {
    return utahFail("UPSTREAM_ERROR", "UDOT cameras could not be reached.", 502);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  if (!res.ok || data === null || typeof data !== "object" || !Array.isArray(data.data)) {
    return utahFail("UPSTREAM_ERROR", "UDOT cameras returned an unexpected response.", 502);
  }
  const cameras = [];
  for (const c of data.data) {
    if (!c || typeof c !== "object") continue;
    const id = typeof c.id === "number" ? c.id : null;
    const name = typeof c.location === "string" && c.location.length > 0 ? c.location : (typeof c.roadway === "string" ? c.roadway : null);
    const wkt = c.latLng && c.latLng.geography && typeof c.latLng.geography.wellKnownText === "string" ? c.latLng.geography.wellKnownText : null;
    const m = wkt ? wkt.match(/POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)/) : null;
    const lon = m ? Number(m[1]) : null;
    const lat = m ? Number(m[2]) : null;
    const images = Array.isArray(c.images) ? c.images : [];
    const first = images.length > 0 && images[0] && typeof images[0] === "object" ? images[0] : null;
    const imagePath = first && typeof first.imageUrl === "string" && first.imageUrl.length > 0 && !first.disabled && !first.blocked ? first.imageUrl : null;
    if (id === null || !name || lat === null || lon === null || !Number.isFinite(lat) || !Number.isFinite(lon) || !imagePath) continue;
    cameras.push({ id, name, lat, lon, area: "UTAH", imageUrl: UDOT_HOME_URL + imagePath });
  }
  return envelope(true, "utah", { cameras }, null, 200);
}
