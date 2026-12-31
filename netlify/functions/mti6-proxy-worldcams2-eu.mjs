/* Lane D world cameras EU (owner Dec 29 2026). Genuinely-new
 * keyless leg only: Norway Statens vegvesen CCTV stills via
 * the official public OGC API Features collection (NLOD 2.0
 * dataset; DATEX node itself is account-gated and NOT used).
 * Fixed HTTPS hosts, bounded limit, attribution+licence
 * carried, stills NEAR-LIVE_STILL never live video, HLS
 * never embedded. 429/402 hard stop, no retry/fallback.
 * Absent = null, never 0. CONFIGURED_UNTESTED until a dated
 * Deploy Preview probe confirms no-auth intended public
 * access; 401/403 or contrary terms = revert Norway to
 * faded owner-tap. Execution DISABLED. No private or
 * enforcement cameras, no ID/plate/face tracking. */
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const WORLDCAMS2_EU_ACTIONS = ["cameras.norway"];
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const UPSTREAM = "https://ogckart-sn1.atlas.vegvesen.no/ogc/features/v1/collections/datex_3_1:CctvSimple_v2/items";
const str = (v, max = 300) => typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
const num = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const limitOf = (v) => v === undefined ? 20
  : Number.isInteger(v) && v >= 1 && v <= 50 ? v : null;

/* Pure parser (exported for tests). GeoJSON features from the
 * Vegvesen OGC collection; property names upper-case in the
 * published view, lower-case tolerated. Faulty/unavailable
 * cameras dropped; image host pinned; stream URLs dropped. */
export function parseNorway(data) {
  const feats = isPlainObject(data) && Array.isArray(data.features) ? data.features : null;
  if (!feats) return null;
  const out = [];
  for (const f of feats) {
    const p = isPlainObject(f?.properties) ? f.properties : {};
    const get = (...names) => {
      for (const n of names) if (p[n] != null && p[n] !== "") return p[n];
      return null;
    };
    const status = str(get("STATUS_STILL_IMAGE_AVAILABILITY", "status_still_image_availability"), 120);
    if (status && /fault|unavailable|offline|outofservice/i.test(status)) continue;
    const rawImg = str(get("STILL_IMAGE_URL", "still_image_url", "imageUrl"), 600);
    let imageUrl = null;
    if (rawImg) {
      try {
        const u = new URL(rawImg.replace(/^http:\/\//, "https://"));
        if (u.protocol === "https:" && u.hostname === "kamera.atlas.vegvesen.no"
          && !/\.(mp4|m3u8|mjpeg)$/i.test(u.pathname)) imageUrl = u.toString();
      } catch { /* dropped */ }
    }
    const coords = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
    const lon = num(coords[0]), lat = num(coords[1]);
    const id = get("CAMERA_ID", "camera_id", "id") ?? f?.id;
    if (!imageUrl || id == null) continue;
    if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180
      || (lat === 0 && lon === 0)) continue;
    out.push({
      id: String(id),
      title: str(get("DESCRIPTION", "description", "name"))
        ?? `Norway camera ${id}`,
      orientation: str(get("ORIENTATION_DESCRIPTION", "orientation_description"), 120),
      road: str(get("ROAD_NUMBER", "road_number"), 40),
      lat, lon, imageUrl, media: "NEAR-LIVE_STILL",
      capturedAt: str(get("LAST_UPDATE_TIME", "last_update_time", "PUBLICATION_TIME", "publication_time"), 40),
    });
  }
  return { count: feats.length, results: out };
}

async function norway(payload, fetchImpl) {
  const source = "cameras-norway";
  if (unknownKey(payload, new Set(["limit"])))
    return fail("INVALID_REQUEST", "limit only.", 400, source);
  const limit = limitOf(payload.limit);
  if (limit === null)
    return fail("INVALID_REQUEST", "limit 1-50.", 400, source);
  const f = fetchImpl || fetch;
  let res;
  try {
    res = await f(`${UPSTREAM}?f=application%2Fgeo%2Bjson&limit=${limit}`, {
      headers: { "User-Agent": UA, Accept: "application/geo+json, application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return fail("UPSTREAM_ERROR", `${source} unreachable/timeout; NO_DATA, never invented, no retry.`, 502, source);
  }
  if (res.status === 429)
    return fail("RATE_LIMITED", `${source} rate limited (HTTP 429); hard stop, no retry, no fallback hop.`, 429, source);
  if (res.status === 402)
    return fail("QUOTA", `${source} quota/payment required; hard stop, no retry.`, 402, source);
  if (res.status === 401 || res.status === 403)
    return fail("NOT_CONFIGURED", `${source} answered HTTP ${res.status}; keyless access not confirmed — revert Norway to faded owner-tap, NO_DATA.`, 502, source);
  if (!res.ok)
    return fail("UPSTREAM_ERROR", `${source} answered HTTP ${res.status}; NO_DATA.`, 502, source);
  let data;
  try { data = await res.json(); }
  catch { return fail("UPSTREAM_ERROR", `${source} returned an unreadable body; NO_DATA.`, 502, source); }
  const parsed = parseNorway(data);
  if (!parsed)
    return fail("UPSTREAM_ERROR", "Vegvesen OGC CCTV shape mismatch; NO_DATA.", 502, source);
  return envelope(true, source, {
    provider: "Statens vegvesen",
    connection: "CONFIGURED_UNTESTED", execution: "DISABLED",
    state: parsed.results.length ? "RESULTS" : "NO_DATA",
    label: "NEAR-LIVE_STILL",
    reportedTotal: parsed.count, count: parsed.results.length,
    results: parsed.results,
    attribution: "Statens vegvesen",
    licence: "NLOD 2.0 (Norwegian Licence for Open Government Data)",
    note: "Official OGC API Features CCTV view, stills only — a still is not live video; HLS never embedded. DATEX node account route not used. Dated Deploy Preview probe owed; faulty cameras dropped.",
  }, null, 200);
}

export async function handleWorldcams2EuLeg(action, payload, fetchImpl) {
  const p = isPlainObject(payload) ? payload : {};
  switch (action) {
    case "cameras.norway": return norway(p, fetchImpl);
    default: return null;
  }
}
export function worldcams2EuCanExecute() { return false; }
