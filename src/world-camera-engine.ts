/* World Camera Engine (Lane B, 2026-12-30, base eda2248).
 * Repo-first audit — ALREADY IN, not rebuilt here:
 * - src/world-camera-registry.ts:12-24 media/state/source model,
 *   :35-64 wired map-leg meta, :70-126 world candidates,
 *   :133-159 US/world coverage + CAMERA_SCOPES (geographic scopes,
 *   NOT the 12 subject categories below), :202-208 rules
 *   (still is still, blocked is a gate, source+licence+timestamp).
 * - src/research2928-worldcams.ts:20-30 per-country traffic classes,
 *   :159-185 177-country spine + HK/SG rows, :208-223 map pin model
 *   (no category/state/city/status/actions), :224-253 validator.
 * - src/town-cameras.ts:15-22 town/stream model (UNMEASURED),
 *   :114-130 streamsForTown/nearbyCameras, :155-165 wildlife/fish.
 * - src/fifty-b-cameras.ts:19-33 freshness FRESH/STALE/UNKNOWN_AGE/
 *   LINK_OUT at 3x cadence (no LIVE/NEAR_LIVE/OFFLINE derivation).
 * - src/camera-safety.ts:57-68 owner-camera status/stream label law
 *   (JPEG still = NEAR-LIVE, never live video) — owner cams, not world.
 * - src/LiveFeedsPanel.tsx:10-80 keyless feed panel (not cameras);
 *   src/worlds/TownCamerasPanel.tsx + settings/
 *   WorldCameraRegistryPanel.tsx render the registries above.
 * - DriveBC already tested: src/research30-cameras.ts:12-38
 *   (CONNECTION_TESTED 2026-12-27, 1072 cams dated, live API pin).
 * MISSING, built here only: the 12 subject-category registry with
 * honest coverage, the camera info-window model + validator, status
 * derivation LIVE/NEAR_LIVE/STALE/OFFLINE (+UNKNOWN where unproven —
 * unknown is never dressed as a measured state), broken-link handling.
 * Pure module: fetches nothing, no CSS, no shared-file edits.
 * A still photo is NEVER live video. Execution DISABLED. */

export const WORLD_CAMERA_ENGINE_CAN_EXECUTE = false as const;

/* Whole-world traffic coverage as recorded after the Dec 29
 * keep-going stack. Source of record for these parts:
 * src/gateway-action-census.ts:120. Note the base rows in
 * research2928-worldcams.ts alone still derive 10/14/10/145
 * (docs/RESEARCH2928-WORLDCAMS-2026-12-29.md:52); the 12/28/10/129
 * split includes worldcams2-* overrides not merged into those rows.
 * Whole-world is NOT done: 129 gap countries remain owed. */
export const WORLD_TRAFFIC_COVERAGE_179 = {
  total: 179, wired: 12, catalog: 28, faded: 10, gap: 129,
  wholeWorldDone: false,
  evidence: 'src/gateway-action-census.ts:120 (179 = wired 12 + catalog 28 + faded 10 + gap 129, whole-world NOT done)',
} as const;

/* ---- 12 subject categories, honest coverage from evidence ---- */
export type CameraCategoryId =
  | 'highway-traffic' | 'city' | 'transit' | 'airport'
  | 'harbor-marina' | 'beach' | 'mountain' | 'national-park'
  | 'weather' | 'wildlife' | 'construction' | 'tourist';
export type CategoryCoverage =
  | 'WIRED' | 'WIRED_PARTIAL' | 'CATALOG_LINK_OUT'
  | 'FADED_BLOCKED' | 'UNKNOWN_GAP';
export interface CameraCategory {
  id: CameraCategoryId; label: string; coverage: CategoryCoverage;
  evidence: string[]; note: string;
  /* No category is whole-world complete; claiming so needs a
   * per-country audit that does not exist for any of the 12. */
  wholeWorldDone: false;
}
const cat = (id: CameraCategoryId, label: string,
  coverage: CategoryCoverage, evidence: string[], note: string): CameraCategory =>
  ({ id, label, coverage, evidence, note, wholeWorldDone: false });

export const CAMERA_CATEGORIES: CameraCategory[] = [
  cat('highway-traffic', 'Highway / traffic', 'WIRED', [
    'src/gateway-action-census.ts:120 (179 = 12 wired + 28 catalog + 10 faded + 129 gap)',
    'src/world-camera-registry.ts:73 (DriveBC CONNECTION_TESTED_DATED, gateway cameras.drivebc)',
    'src/research30-cameras.ts:12-38 (DriveBC already-in, 1072 cams dated 2026-12-27)',
    'src/world-camera-registry.ts:38 (Caltrans stills wired; streaming not wired)',
  ], 'Strongest category, still NOT whole-world: 129 gap countries owed. Stills NEAR-LIVE, never live video.'),
  cat('city', 'City', 'WIRED', [
    'src/world-camera-registry.ts:63 (Toronto traffic stills on map)',
    'src/world-camera-registry.ts:49 (Austin city cameras on map)',
    'src/world-camera-registry.ts:40 (TfL JamCams London stills)',
    'src/world-camera-registry.ts:96 (Seattle LOCATION_ONLY, no image field)',
  ], 'Named cities wired; no city-coverage census exists, so no completeness claim.'),
  cat('transit', 'Transit', 'UNKNOWN_GAP', [
    'audit 2026-12-30: no transit/station camera leg in src/world-camera-registry.ts or src/research2928-worldcams.ts',
    'src/world-camera-registry.ts:40 (TfL JamCams are road traffic, not transit cameras)',
  ], 'UNKNOWN: no dedicated transit camera source catalogued. Do not relabel road cams as transit.'),
  cat('airport', 'Airport', 'UNKNOWN_GAP', [
    'docs/GPS-PROVIDER-MATRIX-2026-12-25.md:1079 (airport cams mentioned as mostly YouTube embeds/licensed players — mention only, no leg wired or catalogued in code)',
  ], 'UNKNOWN: no airport camera leg or catalog row in code. A doc mention is not coverage.'),
  cat('harbor-marina', 'Harbor / marina', 'CATALOG_LINK_OUT', [
    'src/world-camera-registry.ts:122 (Panomax port webcams BLOCKED_APPROVAL, partner embed)',
    'src/world-camera-registry.ts:124 (Webcamtaxi ports directory LINK_OUT only)',
  ], 'Link-out catalog only; partner embed needs approval (owner decision), never scrape players.'),
  cat('beach', 'Beach', 'CATALOG_LINK_OUT', [
    'src/world-camera-registry.ts:123 (Surfline beaches LINK_OUT, commercial embed)',
    'src/world-camera-registry.ts:124 (Webcamtaxi beaches LINK_OUT only)',
    'src/world-camera-registry.ts:89 (explore.org link-out incl. surf/wildlife)',
  ], 'No wired free beach stills leg; commercial cams stay link-out.'),
  cat('mountain', 'Mountain', 'WIRED_PARTIAL', [
    'src/world-camera-registry.ts:98 (USGS Ashcam volcano stills CONNECTION_TESTED_DATED)',
    'src/world-camera-registry.ts:121 (feratel ski/tourism BLOCKED_APPROVAL partner embed)',
    'src/world-camera-registry.ts:122 (Panomax ski BLOCKED_APPROVAL partner embed)',
  ], 'Volcano stills wired; general mountain/ski cams blocked behind partner approval. Partial only.'),
  cat('national-park', 'National park', 'FADED_BLOCKED', [
    'src/world-camera-registry.ts:71 (NPS webcams KEY_STORED_NOT_TESTED, dated test owed)',
    'src/worlds/WorldGlobe-streams-data.ts:85 (Etosha National Park stream catalogued)',
    'src/town-cameras.ts:19-22 (catalog streams UNMEASURED until player shows)',
  ], 'NPS key stored, leg untested; park streams catalogued UNMEASURED. Faded until dated test.'),
  cat('weather', 'Weather', 'WIRED_PARTIAL', [
    'src/world-camera-registry.ts:74 (Finland road weather cameras CONNECTION_TESTED_DATED, ~10 min stills)',
    'src/worlds/TownCamerasPanel.tsx:102 (GEO weather stills every ~10-15 min, no live satellite video)',
  ], 'Road-weather stills wired for Finland; weather imagery is dated stills, never live video. Partial.'),
  cat('wildlife', 'Wildlife', 'CATALOG_LINK_OUT', [
    'src/world-camera-registry.ts:89 (explore.org wildlife/ocean LINK_OUT)',
    'src/world-camera-registry.ts:119 (Cornell Lab Bird Cams LINK_OUT/embed per cam)',
    'src/town-cameras.ts:155 (wildlifeStreams catalog, UNMEASURED)',
  ], 'Catalog/link-out only; live only at source or when an official embed actually plays.'),
  cat('construction', 'Construction', 'UNKNOWN_GAP', [
    'audit 2026-12-30: no construction camera leg or catalog row in src/world-camera-registry.ts, src/town-cameras.ts, or src/research2928-worldcams.ts',
  ], 'UNKNOWN: nothing catalogued. Project cams are usually owner/contractor feeds — rights check before any catalog row.'),
  cat('tourist', 'Tourist', 'CATALOG_LINK_OUT', [
    'src/world-camera-registry.ts:87 (EarthCam landmarks LINK_OUT, commercial)',
    'src/world-camera-registry.ts:88 (SkylineWebcams LINK_OUT, no API)',
    'src/world-camera-registry.ts:121-122 (feratel/Panomax tourism BLOCKED_APPROVAL)',
  ], 'Landmark/tourist cams are commercial or partner-gated: link-out only, never scrape HLS.'),
];
export const cameraCategory = (id: string): CameraCategory | null =>
  CAMERA_CATEGORIES.find((c) => c.id === id) ?? null;
export function cameraCategoryCounts() {
  const byCoverage: Record<string, number> = {};
  for (const c of CAMERA_CATEGORIES) byCoverage[c.coverage] = (byCoverage[c.coverage] ?? 0) + 1;
  return { total: CAMERA_CATEGORIES.length, byCoverage,
    unknownGap: CAMERA_CATEGORIES.filter((c) => c.coverage === 'UNKNOWN_GAP').map((c) => c.id) };
}

/* ---- Status derivation: feed kind + age, honesty first ---- */
export type CameraFeedKind =
  | 'LIVE_VIDEO_STREAM' | 'STILL_PHOTO' | 'LINK_OUT' | 'LOCATION_ONLY' | 'NONE';
export type CameraStatus = 'LIVE' | 'NEAR_LIVE' | 'STALE' | 'OFFLINE' | 'UNKNOWN';
export const DEFAULT_STILL_CADENCE_MIN = 15;
export const NEAR_LIVE_CADENCE_MULTIPLE = 3; // aligns fifty-b-cameras.ts:14-25
export const STILL_OFFLINE_AFTER_MS = 24 * 3600_000;
export const CLOCK_SKEW_TOLERANCE_MS = 5 * 60_000;

export interface CameraStatusInput {
  feedKind: CameraFeedKind;
  lastUpdateMs: number | null;
  nowMs: number;
  cadenceMin?: number | null;
  /* Measured playing state for streams; null = unmeasured. */
  playing?: boolean | null;
  /* Measured reachability; false = probe failed (see broken-link). */
  reachable?: boolean | null;
}
export function deriveCameraStatus(i: CameraStatusInput): CameraStatus {
  if (i.reachable === false) return 'OFFLINE';
  if (i.feedKind === 'NONE') return 'OFFLINE';
  if (i.feedKind === 'LOCATION_ONLY' || i.feedKind === 'LINK_OUT') return 'UNKNOWN';
  const age = i.lastUpdateMs == null ? null : i.nowMs - i.lastUpdateMs;
  if (age != null && age < -CLOCK_SKEW_TOLERANCE_MS) return 'UNKNOWN'; // future stamp: trust nothing
  const cadence = i.cadenceMin != null && i.cadenceMin > 0
    ? i.cadenceMin : DEFAULT_STILL_CADENCE_MIN;
  const nearLiveMs = cadence * NEAR_LIVE_CADENCE_MULTIPLE * 60_000;
  if (i.feedKind === 'STILL_PHOTO') {
    /* A still photo is NEVER live video, however fresh. */
    if (age == null) return 'UNKNOWN';
    if (age <= nearLiveMs) return 'NEAR_LIVE';
    if (age <= STILL_OFFLINE_AFTER_MS) return 'STALE';
    return 'OFFLINE';
  }
  /* LIVE_VIDEO_STREAM: LIVE only while measured playing with a
   * non-contradictory timestamp. Unmeasured = UNKNOWN (town
   * streams UNMEASURED law), stopped + old stamp = STALE. */
  if (i.playing === true) {
    if (age != null && age > Math.max(nearLiveMs, 15 * 60_000)) return 'STALE';
    return 'LIVE';
  }
  if (age == null) return 'UNKNOWN';
  if (age > STILL_OFFLINE_AFTER_MS) return 'OFFLINE';
  if (age > nearLiveMs) return 'STALE';
  return 'UNKNOWN'; // recent stamp but not measured playing: not LIVE
}
export function cameraStatusLabel(status: CameraStatus, feedKind: CameraFeedKind): string {
  switch (status) {
    case 'LIVE': return 'LIVE VIDEO — playing now';
    case 'NEAR_LIVE': return 'NEAR-LIVE still photo — not live video';
    case 'STALE': return feedKind === 'STILL_PHOTO'
      ? 'STALE still photo — not current conditions' : 'STALE — feed not current';
    case 'OFFLINE': return 'OFFLINE — no current feed';
    default: return feedKind === 'LINK_OUT'
      ? 'UNKNOWN — view at source (link-out, unmeasured)'
      : 'UNKNOWN — status unmeasured';
  }
}

/* ---- Broken-link handling ---- */
export type LinkState =
  | 'OK' | 'BROKEN_PERMANENT' | 'BROKEN_TRANSIENT' | 'BLOCKED' | 'CHANGED' | 'UNKNOWN';
export interface LinkProbe {
  httpStatus?: number | null;
  error?: 'DNS' | 'TLS' | 'TIMEOUT' | 'NETWORK' | 'REDIRECT_LOOP' | 'EMPTY' | null;
  contentType?: string | null;
  /* Signed still URLs expire (Windy token ~10 min registry:37;
   * Singapore links ~15 min registry:78): a 403 may be expiry,
   * not a dead camera — re-query the source, never mark dead. */
  signedUrlMayHaveExpired?: boolean;
}
export interface BrokenLinkVerdict {
  state: LinkState; displayStatus: CameraStatus;
  action: string; retryAfterMin: number | null;
  keepLastGoodLabelledStale: boolean; showSourceLinkOut: boolean;
}
export function classifyBrokenLink(p: LinkProbe): BrokenLinkVerdict {
  const v = (state: LinkState, displayStatus: CameraStatus, action: string,
    retryAfterMin: number | null): BrokenLinkVerdict => ({
    state, displayStatus, action, retryAfterMin,
    keepLastGoodLabelledStale: state !== 'OK',
    showSourceLinkOut: state !== 'OK',
  });
  if (p.error === 'REDIRECT_LOOP')
    return v('BROKEN_PERMANENT', 'OFFLINE', 'Redirect loop: mark OFFLINE, keep metadata + source link, never invent a replacement URL.', 10080);
  if (p.error)
    return v('BROKEN_TRANSIENT', 'UNKNOWN', `${p.error} probe failure: keep last-good frame labelled STALE, retry with backoff, do not delete the camera.`, 30);
  const s = p.httpStatus ?? null;
  if (s == null) return v('UNKNOWN', 'UNKNOWN', 'No probe result: status UNKNOWN, never assumed live or dead.', null);
  if (s >= 200 && s < 300) {
    if (p.contentType && /text\/html/i.test(p.contentType))
      return v('CHANGED', 'UNKNOWN', '200 but HTML where an image/stream was expected (error page or login wall): never render as a frame, re-check source terms/path.', 1440);
    return v('OK', 'UNKNOWN', 'Link answered; status still derives from feed kind + age, not from reachability alone.', null);
  }
  if (s === 404 || s === 410)
    return v('BROKEN_PERMANENT', 'OFFLINE', 'Gone (404/410): mark OFFLINE, keep the record + official source link, recheck weekly; never fabricate a new feed URL.', 10080);
  if (s === 401 || s === 403) {
    if (p.signedUrlMayHaveExpired)
      return v('BROKEN_TRANSIENT', 'UNKNOWN', '403 on a signed URL: likely expired token — re-query the source for a fresh URL before judging the camera.', 5);
    return v('BLOCKED', 'UNKNOWN', '401/403 is a gate (key/agreement), not a broken camera: stay faded/blocked, never route around rights.', null);
  }
  if (s === 429)
    return v('BROKEN_TRANSIENT', 'UNKNOWN', 'Rate-limited (429): back off, keep last-good labelled STALE, respect provider quota.', 60);
  if (s >= 500)
    return v('BROKEN_TRANSIENT', 'UNKNOWN', 'Upstream 5xx: keep last-good labelled STALE, retry with backoff.', 30);
  if (s >= 300 && s < 400)
    return v('CHANGED', 'UNKNOWN', 'Unresolved redirect: follow only to the official source, re-verify licence/attribution before rewiring.', 1440);
  return v('UNKNOWN', 'UNKNOWN', `Unexpected HTTP ${s}: status UNKNOWN until re-probed.`, 1440);
}

/* ---- Camera info window model + validator ---- */
export interface CameraInfoWindow {
  cameraId: string; category: CameraCategoryId;
  location: { lat: number; lon: number; label: string };
  country: string; stateProvince: string | null; city: string | null;
  name: string;
  feed: { kind: CameraFeedKind; url: string | null; sourceUrl: string | null };
  source: { provider: string; attribution: string; licence: string };
  lastUpdateMs: number | null;
  cadenceMin: number | null;
  observedPlaying: boolean | null;
  reachable: boolean | null;
  status: CameraStatus; statusLabel: string;
  actions: { expand: boolean; zoom: boolean; fullscreen: boolean;
    nearby: boolean; returnToGlobe: true };
  nearbyCameraIds: string[];
  broken: BrokenLinkVerdict | null;
}
export interface CameraInfoInput {
  cameraId: string; category: CameraCategoryId;
  lat: number; lon: number; locationLabel: string;
  country: string; stateProvince?: string | null; city?: string | null;
  name: string;
  feedKind: CameraFeedKind; feedUrl?: string | null; sourceUrl?: string | null;
  provider: string; attribution: string; licence: string;
  lastUpdateMs: number | null; cadenceMin?: number | null;
  playing?: boolean | null; reachable?: boolean | null;
  nearbyCameraIds?: string[]; broken?: BrokenLinkVerdict | null;
}
export function buildCameraInfoWindow(i: CameraInfoInput, nowMs: number): CameraInfoWindow {
  const status = deriveCameraStatus({
    feedKind: i.feedKind, lastUpdateMs: i.lastUpdateMs, nowMs,
    cadenceMin: i.cadenceMin ?? null, playing: i.playing ?? null,
    reachable: i.reachable ?? null,
  });
  const inline = (i.feedKind === 'STILL_PHOTO' || i.feedKind === 'LIVE_VIDEO_STREAM')
    && !!i.feedUrl && status !== 'OFFLINE';
  return {
    cameraId: i.cameraId, category: i.category,
    location: { lat: i.lat, lon: i.lon, label: i.locationLabel },
    country: i.country, stateProvince: i.stateProvince ?? null,
    city: i.city ?? null, name: i.name,
    feed: { kind: i.feedKind, url: i.feedUrl ?? null, sourceUrl: i.sourceUrl ?? null },
    source: { provider: i.provider, attribution: i.attribution, licence: i.licence },
    lastUpdateMs: i.lastUpdateMs, cadenceMin: i.cadenceMin ?? null,
    observedPlaying: i.playing ?? null, reachable: i.reachable ?? null,
    status, statusLabel: cameraStatusLabel(status, i.feedKind),
    actions: {
      expand: inline, fullscreen: inline,
      zoom: Number.isFinite(i.lat) && Number.isFinite(i.lon),
      nearby: Number.isFinite(i.lat) && Number.isFinite(i.lon),
      returnToGlobe: true,
    },
    nearbyCameraIds: i.nearbyCameraIds ?? [],
    broken: i.broken ?? null,
  };
}
const isHttpUrl = (u: string) => /^https?:\/\/[^\s]+$/i.test(u);
export function validateCameraInfoWindow(w: CameraInfoWindow, nowMs: number): string[] {
  const p: string[] = [];
  if (!w.cameraId.trim()) p.push('cameraId empty');
  if (!cameraCategory(w.category)) p.push(`unknown category ${w.category}`);
  if (!w.name.trim()) p.push('name empty');
  if (!w.country.trim()) p.push('country empty');
  if (w.stateProvince === '') p.push('stateProvince empty string (use null = UNKNOWN)');
  if (w.city === '') p.push('city empty string (use null = UNKNOWN)');
  if (!(w.location.lat >= -90 && w.location.lat <= 90)) p.push('lat out of range');
  if (!(w.location.lon >= -180 && w.location.lon <= 180)) p.push('lon out of range');
  if (!w.location.label.trim()) p.push('location label empty');
  for (const k of ['provider', 'attribution', 'licence'] as const)
    if (!w.source[k].trim()) p.push(`source.${k} empty (no source = GAP, never invented)`);
  if ((w.status === 'LIVE' || w.status === 'NEAR_LIVE')
    && /^(unknown|unverified)$/i.test(w.source.provider.trim()))
    p.push(`${w.status} claimed with UNKNOWN provider`);
  if (w.feed.url && !isHttpUrl(w.feed.url)) p.push('feed url not http(s)');
  if (w.feed.sourceUrl && !isHttpUrl(w.feed.sourceUrl)) p.push('source url not http(s)');
  /* Core law: a still photo is NEVER live video. */
  if (w.feed.kind === 'STILL_PHOTO' && w.status === 'LIVE')
    p.push('STILL_PHOTO labelled LIVE — forbidden');
  if (w.status === 'LIVE' && w.feed.kind !== 'LIVE_VIDEO_STREAM')
    p.push('LIVE without LIVE_VIDEO_STREAM feed');
  if (w.status === 'NEAR_LIVE' && w.feed.kind !== 'STILL_PHOTO')
    p.push('NEAR_LIVE is for still photos only');
  if ((w.status === 'LIVE' || w.status === 'NEAR_LIVE') && !w.feed.url)
    p.push(`${w.status} claimed with no feed url`);
  if (w.lastUpdateMs != null && w.lastUpdateMs - nowMs > CLOCK_SKEW_TOLERANCE_MS)
    p.push('lastUpdate in the future');
  const derived = deriveCameraStatus({
    feedKind: w.feed.kind, lastUpdateMs: w.lastUpdateMs, nowMs,
    cadenceMin: w.cadenceMin, playing: w.observedPlaying, reachable: w.reachable,
  });
  if (derived !== w.status)
    p.push(`status ${w.status} does not match derived ${derived} (feed kind + age)`);
  if (w.statusLabel !== cameraStatusLabel(w.status, w.feed.kind))
    p.push('statusLabel does not match status/feed kind');
  if (w.actions.returnToGlobe !== true) p.push('returnToGlobe must always be available');
  if (w.status === 'OFFLINE' && (w.actions.expand || w.actions.fullscreen))
    p.push('OFFLINE camera offers expand/fullscreen');
  if ((w.feed.kind === 'LINK_OUT' || w.feed.kind === 'LOCATION_ONLY' || w.feed.kind === 'NONE')
    && (w.actions.expand || w.actions.fullscreen))
    p.push(`${w.feed.kind} must not offer inline expand/fullscreen (view at source)`);
  if (w.nearbyCameraIds.includes(w.cameraId)) p.push('nearby includes self');
  if (new Set(w.nearbyCameraIds).size !== w.nearbyCameraIds.length)
    p.push('nearbyCameraIds duplicates');
  if (w.broken && w.broken.state === 'BROKEN_PERMANENT' && w.status !== 'OFFLINE')
    p.push('permanently broken link not OFFLINE');
  return p;
}

export function worldCameraEngineProblems(): string[] {
  const p: string[] = [];
  const ids = CAMERA_CATEGORIES.map((c) => c.id);
  if (ids.length !== 12) p.push(`categories ${ids.length} != 12`);
  if (new Set(ids).size !== ids.length) p.push('duplicate category id');
  for (const c of CAMERA_CATEGORIES) {
    if (!c.evidence.length) p.push(`${c.id} has no evidence`);
    if (!c.note.trim()) p.push(`${c.id} has no note`);
    if (c.wholeWorldDone) p.push(`${c.id} claims whole-world done`);
    if (c.coverage === 'UNKNOWN_GAP' && !/UNKNOWN/.test(c.note))
      p.push(`${c.id} UNKNOWN_GAP without UNKNOWN note`);
  }
  const c = WORLD_TRAFFIC_COVERAGE_179;
  if (c.wired + c.catalog + c.faded + c.gap !== c.total)
    p.push('179 coverage parts do not sum');
  if (c.wholeWorldDone) p.push('whole-world claimed done with 129 gaps');
  return p;
}
export const WORLD_CAMERA_ENGINE_RULES = [
  'STILL PHOTO IS NEVER LIVE VIDEO: fresh stills are NEAR_LIVE with last-update shown.',
  'LIVE only from a real stream measured playing; unmeasured streams are UNKNOWN.',
  'UNKNOWN where unproven (transit/airport/construction today) — never zero, never invented coverage.',
  'Broken link: permanent = OFFLINE + keep record/source link; transient = last-good labelled STALE + backoff; 401/403 = gate, never route around; expired signed URL = re-query source.',
  'Every info window carries location/country/state-province/city/name/feed/source/last-update/status + expand/zoom/fullscreen/nearby/return-to-globe, actions only where honest.',
  'Whole-world traffic cameras NOT done: 179 = 12 wired + 28 catalog + 10 faded + 129 gap.',
] as const;
