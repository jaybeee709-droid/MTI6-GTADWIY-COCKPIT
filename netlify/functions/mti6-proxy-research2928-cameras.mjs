/* MTI6 research Dec 28-29 lane B cameras (2026-12-29).
 * Census first: Hong Kong TD already gateway-wired as
 * cameras.hongkong (mti6-proxy-cameras-keyless.mjs,
 * CONNECTION_TESTED 2026-12-27) and Caltrans as
 * cameras.california (mti6-proxy-cameras.mjs) — NOT duplicated
 * here. Austin existed map-only (fetchAtd ArcGIS + registry
 * WIRED_MAP), no gateway action, so austin.cameras is new.
 * Iceland Vegagerdin was docs-only, so iceland.webcams is new.
 * Rotterdam port cams end 2026-12-31: catalog warning, no leg.
 *
 * NEAR-LIVE stills only, never LIVE VIDEO, no ID/plate/tracking,
 * no image bytes fetched/proxied (metadata + pinned image URL).
 * Read/observation only; execution DISABLED. No key/account.
 * One upstream call per action, fixed HTTPS hosts, allowlisted
 * parameters. 429/402 hard stop, no retry, no fallback hop.
 * Absent = null never 0. CONFIGURED_UNTESTED until dated
 * Deploy Preview probe. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const RESEARCH2928_CAMERAS_ACTIONS = ["austin.cameras", "iceland.webcams"];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const limitOf = (v, d, max) => v === undefined ? d : Number.isInteger(v) && v >= 1 && v <= max ? v : null;
const latLon = (lat, lon) => lat !== null && lon !== null && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
  ? { lat, lon } : { lat: null, lon: null };
/* Pinned https image URL: exact host or subdomain of suffix. */
function pinned(v, suffixes) {
  const s = str(v, 600); if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || u.username || u.password) return null;
    return suffixes.some((d) => u.hostname === d || u.hostname.endsWith("." + d)) ? u.href : null;
  } catch { return null; }
}
const done = (source, provider, fields) => envelope(true, source,
  { provider, connection: "CONFIGURED_UNTESTED", execution: "DISABLED",
    media: "NEAR-LIVE_STILL", liveVideo: false, ...fields }, null, 200);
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

/* Austin traffic cameras (Socrata b4k4-adkb, verified
 * 2026-12-29 via /api/views/b4k4-adkb.json: licenseId
 * PUBLIC_DOMAIN, attribution City of Austin, 1,011 rows,
 * fields camera_id/location_name/camera_status/
 * screenshot_address/location GeoJSON point; screenshots
 * published every 5 minutes per dataset description).
 * Fixed TURNED_ON filter + explicit $select; bounded $limit. */
async function austin(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit"]))) return bad("austin-cameras", "limit only.");
  const limit = limitOf(payload.limit, 25, 100);
  if (limit === null) return bad("austin-cameras", "limit 1-100.");
  const p = new URLSearchParams({
    "$select": "camera_id,location_name,camera_status,screenshot_address,location,modified_date",
    "$where": "camera_status='TURNED_ON'",
    "$order": "camera_id", "$limit": String(limit),
  });
  const r = await call("austin-cameras",
    `https://data.austintexas.gov/resource/b4k4-adkb.json?${p}`, fetchImpl);
  if (r.error) return r.error;
  if (!Array.isArray(r.data)) return shape("Austin Socrata");
  const rows = r.data.filter(isPlainObject).slice(0, limit).map((x) => {
    const c = isPlainObject(x.location) && Array.isArray(x.location.coordinates)
      ? x.location.coordinates : [];
    return {
      id: str(x.camera_id, 40), title: str(x.location_name, 300),
      status: str(x.camera_status, 40),
      ...latLon(num(c[1]), num(c[0])),
      imageUrl: pinned(x.screenshot_address, ["austinmobility.io", "austintexas.gov"]),
      modifiedDate: str(x.modified_date, 40), capturedAt: null,
    };
  }).filter((x) => x.id !== null);
  return done("austin-cameras", "City of Austin Traffic Cameras (Socrata)", {
    state: rows.length ? "RESULTS" : "NO_DATA", count: rows.length, rows,
    attribution: "City of Austin, Texas - data.austintexas.gov",
    licence: "PUBLIC_DOMAIN (dataset licenseId, verified 2026-12-29)",
    note: "NEAR-LIVE stills (screenshots every ~5 min per dataset), never live video; capturedAt UNKNOWN (modified_date is catalog time, not image time). Metadata + pinned image URL only; no bulk image fetch, no ID/plate/tracking. Map fetcher (fetchAtd) already existed; this is the first gateway action.",
  });
}

/* Iceland Vegagerdin webcams (keyless JSON, ~499 views;
 * fields Maelist_nr/Myndavel/Vegheiti/NrVegur/Skyring/Slod/
 * Breidd/Lengd per secondary field listing 2026-12-28/29).
 * Licence CC BY is secondary-reported only: CONFIRM on the
 * official Vegagerdin terms before redistribution; rows carry
 * licenceConfirmRequired until then. Whole catalog is one
 * upstream call; answer is bounded client-side, never bulk
 * image fetch. Icelandic credit carried verbatim. */
async function iceland(payload, fetchImpl) {
  if (unknownKey(payload, new Set(["limit", "road"]))) return bad("iceland-webcams", "limit/road only.");
  const limit = limitOf(payload.limit, 25, 100);
  const road = payload.road === undefined ? null : str(payload.road, 20);
  if (limit === null || (payload.road !== undefined && (!road || /[^\w .-]/.test(road))))
    return bad("iceland-webcams", "limit 1-100, road short plain text.");
  const r = await call("iceland-webcams",
    "https://gagnaveita.vegagerdin.is/api/vefmyndavelar2014_1", fetchImpl);
  if (r.error) return r.error;
  let list = null;
  if (Array.isArray(r.data)) list = r.data;
  else if (isPlainObject(r.data))
    list = Object.values(r.data).find((v) => Array.isArray(v)) ?? null;
  if (!list) return shape("Vegagerdin webcams");
  const all = list.filter(isPlainObject).map((x) => ({
    id: num(x.Maelist_nr ?? x.maelist_nr) !== null
      ? String(num(x.Maelist_nr ?? x.maelist_nr)) : str(x.Maelist_nr ?? x.id, 40),
    title: str(x.Myndavel ?? x.myndavel ?? x.heiti, 300),
    roadName: str(x.Vegheiti ?? x.vegheiti, 200),
    roadNumber: str(x.NrVegur ?? x.nrVegur, 20),
    description: str(x.Skyring ?? x.skyring, 300),
    ...latLon(num(x.Breidd ?? x.breidd), num(x.Lengd ?? x.lengd)),
    imageUrl: pinned(x.Slod ?? x.slod ?? x.mynd_slod, ["vegagerdin.is"]),
    capturedAt: null,
  })).filter((x) => x.id !== null || x.title !== null);
  const filtered = road
    ? all.filter((x) => x.roadNumber === road || x.roadName === road) : all;
  const rows = filtered.slice(0, limit);
  return done("iceland-webcams", "Vegagerdin (Icelandic Road and Coastal Administration)", {
    state: rows.length ? "RESULTS" : "NO_DATA",
    reportedTotal: list.length, matched: filtered.length, count: rows.length, rows,
    licenceConfirmRequired: true,
    attribution: "Vegagerdin / Icelandic Road and Coastal Administration (vefmyndavelar)",
    licence: "CC BY secondary-reported only — CONFIRM official Vegagerdin terms before redistribution",
    note: "NEAR-LIVE stills, never live video; capturedAt UNKNOWN. Metadata + pinned vegagerdin.is image URL only, no bulk image fetch, no ID/plate/tracking. Do not redistribute rows/images until licence is confirmed on official terms.",
  });
}

export async function handleResearch2928CamerasLeg(action, payload, fetchImpl) {
  if (!RESEARCH2928_CAMERAS_ACTIONS.includes(action)) return null;
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "austin.cameras": return austin(p, fetchImpl);
    case "iceland.webcams": return iceland(p, fetchImpl);
    default: return null;
  }
}
export function research2928CamerasCanExecute() { return false; }
