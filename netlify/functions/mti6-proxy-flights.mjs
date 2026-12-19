import { envelope, isPlainObject, unknownKey, isFiniteNumber, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

// MTI6 proxy — flights.nearby (adsb.lol) + disasters.gdacs (GDACS). Split from netlify/functions/mti6-proxy.mjs (v264,
// move-only refactor): behavior unchanged. The entry file keeps the
// handler, the 24-action allowlist, and all Netlify env reads; handlers
// in this module receive keys/config as parameters from the entry.

const ADSB_LOL_BASE = "https://api.adsb.lol/v2";

const GDACS_EVENTS_URL = "https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH";
const MAX_DISASTERS = 100;

const MAX_FLIGHT_DIST_NM = 100;
const MAX_FLIGHTS = 40;

// ------------------------------------------------------------------
// Flights: flights.nearby (adsb.lol) — same discipline: validate
// first, normalize everything that comes back, static error
// strings, never echo the upstream body.
// ------------------------------------------------------------------

function flightsFail(code, message, status) {
  return envelope(false, "adsb.lol", null, { code, message }, status);
}

function validateFlightsNearby(payload) {
  if (!isPlainObject(payload)) {
    return { error: flightsFail("INVALID_REQUEST", "flights.nearby payload must be an object.", 400) };
  }
  const bad = unknownKey(payload, new Set(["lat", "lon", "dist"]));
  if (bad) {
    return { error: flightsFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for flights.nearby.", 400) };
  }
  if (!isFiniteNumber(payload.lat) || payload.lat < -90 || payload.lat > 90) {
    return { error: flightsFail("INVALID_REQUEST", "lat must be a number between -90 and 90.", 400) };
  }
  if (!isFiniteNumber(payload.lon) || payload.lon < -180 || payload.lon > 180) {
    return { error: flightsFail("INVALID_REQUEST", "lon must be a number between -180 and 180.", 400) };
  }
  const dist = payload.dist === undefined ? 25 : payload.dist;
  if (!isFiniteNumber(dist) || dist <= 0 || dist > MAX_FLIGHT_DIST_NM) {
    return { error: flightsFail("INVALID_REQUEST", "dist must be a number greater than 0 and at most 100 (nautical miles).", 400) };
  }
  return { lat: payload.lat, lon: payload.lon, dist };
}

function haversineKm(aLat, aLon, bLat, bLon) {
  const r = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(h)));
}

export async function handleFlightsNearby(payload) {
  const validated = validateFlightsNearby(payload);
  if (validated.error) return validated.error;
  const url = ADSB_LOL_BASE + "/lat/" + validated.lat + "/lon/" + validated.lon + "/dist/" + validated.dist;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
  } catch {
    return flightsFail("UPSTREAM_ERROR", "adsb.lol could not be reached.", 502);
  } finally {
    clearTimeout(timer);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (res.status === 429) {
    return flightsFail("RATE_LIMITED", "adsb.lol rate limit reached. Wait and try again.", 429);
  }
  if (!res.ok || data === null || typeof data !== "object" || !Array.isArray(data.ac)) {
    return flightsFail("UPSTREAM_ERROR", "adsb.lol returned an unexpected error.", 502);
  }
  const aircraft = [];
  for (const row of data.ac) {
    if (!row || typeof row !== "object") continue;
    const lat = typeof row.lat === "number" && Number.isFinite(row.lat) && Math.abs(row.lat) <= 90 ? row.lat : null;
    const lon = typeof row.lon === "number" && Number.isFinite(row.lon) && Math.abs(row.lon) <= 180 ? row.lon : null;
    if (lat === null || lon === null) continue;
    // ICAO hex only (optional ~ non-ICAO marker); anything else dropped,
    // never echoed. Callsign alnum only, else UNKNOWN.
    const hex = typeof row.hex === "string" && /^~?[0-9a-fA-F]{6}$/.test(row.hex.trim())
      ? row.hex.trim().toLowerCase() : null;
    if (!hex) continue;
    const cs = typeof row.flight === "string" ? row.flight.trim().toUpperCase() : "";
    const callsign = /^[A-Z0-9]{2,10}$/.test(cs) ? cs : "UNKNOWN";
    const seenAgeSec = typeof row.seen_pos === "number" && Number.isFinite(row.seen_pos) && row.seen_pos >= 0
      ? row.seen_pos : (typeof row.seen === "number" && Number.isFinite(row.seen) && row.seen >= 0 ? row.seen : null);
    const alt = row.alt_baro === "ground"
      ? "ground"
      : typeof row.alt_baro === "number" && Number.isFinite(row.alt_baro)
        ? row.alt_baro
        : null;
    const speed = typeof row.gs === "number" && Number.isFinite(row.gs) ? row.gs : null;
    const heading = typeof row.track === "number" && Number.isFinite(row.track) ? row.track : null;
    const clean = (v) => typeof v === "string" && /^[A-Za-z0-9 ._-]{1,16}$/.test(v.trim()) ? v.trim() : null;
    aircraft.push({
      hex, callsign, lat, lon, alt, speed, heading, seenAgeSec,
      truth: seenAgeSec === null ? "NO_DATA" : seenAgeSec <= 60 ? "LIVE" : seenAgeSec <= 300 ? "DELAYED" : "STALE",
      reg: clean(row.r), type: clean(row.t),
      vrate: typeof row.baro_rate === "number" && Number.isFinite(row.baro_rate) ? row.baro_rate : null,
      distKm: haversineKm(validated.lat, validated.lon, lat, lon)
    });
  }
  aircraft.sort((a, b) => a.distKm - b.distKm);
  const shown = aircraft.slice(0, MAX_FLIGHTS);
  return envelope(true, "adsb.lol", {
    aircraft: shown, count: shown.length,
    // Server fetch time so clients label DELAYED/STALE honestly;
    // per-row truth from seen age; route never invented (none in ADS-B).
    fetchedAt: new Date().toISOString(),
    truth: shown.length === 0 ? "NO_DATA" : shown.some((a) => a.truth === "LIVE") ? "LIVE" : shown[0].truth,
    attribution: "adsb.lol — ODbL 1.0", radiusNm: validated.dist
  }, null, 200);
}

// ------------------------------------------------------------------
// Disasters: disasters.gdacs (GDACS global disaster list) —
// same discipline: validate first, normalize everything that
// comes back, static error strings, never echo the upstream
// body. The action takes no parameters: the client filters by
// type and distance.
// ------------------------------------------------------------------

function disastersFail(code, message, status) {
  return envelope(false, "gdacs", null, { code, message }, status);
}

const GDACS_TYPES = new Set(["DR", "TC", "EQ", "VO", "FL", "WF"]);

export async function handleDisastersGdacs(payload) {
  if (!isPlainObject(payload)) {
    return disastersFail("INVALID_REQUEST", "disasters.gdacs payload must be an object.", 400);
  }
  const bad = unknownKey(payload, new Set([]));
  if (bad) {
    return disastersFail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for disasters.gdacs.", 400);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let res;
  try {
    res = await fetch(GDACS_EVENTS_URL, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
  } catch {
    return disastersFail("UPSTREAM_ERROR", "GDACS could not be reached.", 502);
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
    return disastersFail("UPSTREAM_ERROR", "GDACS returned an unexpected error.", 502);
  }
  const events = [];
  for (const f of data.features) {
    if (!f || typeof f !== "object") continue;
    const p = f.properties && typeof f.properties === "object" ? f.properties : null;
    const coords = f.geometry && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates : null;
    if (!p || !coords) continue;
    const type = typeof p.eventtype === "string" ? p.eventtype : null;
    const eventid = typeof p.eventid === "number" ? p.eventid : null;
    const lon = typeof coords[0] === "number" && Number.isFinite(coords[0]) ? coords[0] : null;
    const lat = typeof coords[1] === "number" && Number.isFinite(coords[1]) ? coords[1] : null;
    if (!type || !GDACS_TYPES.has(type) || eventid === null || lat === null || lon === null) continue;
    const sev = p.severitydata && typeof p.severitydata === "object" ? p.severitydata : null;
    const url = p.url && typeof p.url === "object" ? p.url : null;
    events.push({
      id: type + "-" + eventid,
      type,
      name: typeof p.name === "string" && p.name.length > 0 ? p.name : (typeof p.eventname === "string" ? p.eventname : "UNNAMED"),
      country: typeof p.country === "string" && p.country.length > 0 ? p.country : null,
      alertlevel: typeof p.alertlevel === "string" && p.alertlevel.length > 0 ? p.alertlevel : null,
      alertscore: typeof p.alertscore === "number" && Number.isFinite(p.alertscore) ? p.alertscore : null,
      iscurrent: p.iscurrent === true || p.iscurrent === "true",
      fromdate: typeof p.fromdate === "string" ? p.fromdate : null,
      todate: typeof p.todate === "string" ? p.todate : null,
      severitytext: sev && typeof sev.severitytext === "string" ? sev.severitytext : null,
      lat,
      lon,
      reportUrl: url && typeof url.report === "string" && url.report.length > 0 ? url.report : null
    });
    if (events.length >= MAX_DISASTERS) break;
  }
  return envelope(true, "gdacs", { events }, null, 200);
}
