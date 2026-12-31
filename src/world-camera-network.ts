/* World Camera Network record schema + World Photography/Media
 * Library (Lane G, 2026-12-30, base e97ab0f).
 *
 * Repo-first audit — ALREADY IN, not rebuilt here:
 * - src/world-camera-registry.ts:12-24 SOURCE-level model
 *   (id/label/region/country/media/state/access/licence/
 *   attribution/refresh), :133-159 US/world coverage strings +
 *   CAMERA_SCOPES, :202-208 rules (public/authorized only, no
 *   private cameras). It has NO per-camera record: no coords,
 *   no continent/state/city/neighborhood/street/building
 *   hierarchy, no freshness/status per camera, and its rules
 *   are prose — nothing refuses a private-CCTV or credential
 *   URL record in code.
 * - src/world-camera-engine.ts (Lane B): 12 subject categories
 *   (:44-48), status derivation LIVE/NEAR_LIVE/STALE/OFFLINE/
 *   UNKNOWN (:134-183), broken links, info-window model +
 *   validator (:248-374). Info window stops at country/state/
 *   city; no continent/neighborhood/street/building, no access
 *   class, no private/credential refusal.
 * - src/world-geo-entity.ts (Lane C): shared geo entity +
 *   freshness contract; 'camera' is a point kind (:34-48) but
 *   carries no camera feed/access/licence semantics.
 * - src/research2928-worldcams.ts:20-30 per-country traffic
 *   classes over the 177-country spine + HK/SG; country rows,
 *   not camera records. Coverage of record: 179 = 12 wired +
 *   28 catalog + 10 faded + 129 gap, whole-world NOT done
 *   (src/gateway-action-census.ts:120, engine :36-41).
 * - src/town-cameras.ts town/stream catalog (UNMEASURED),
 *   src/camera-safety.ts OWNER cameras (separate, his own —
 *   never part of this public network), src/fifty-b-cameras.ts
 *   freshness buckets.
 * - Media already in: src/real-photo-pack.ts:27-44 RealPhoto
 *   (25 verified Commons photos: attribution/license/sourceUrl/
 *   lat/lng, no kind, no captured date field, no hierarchy),
 *   src/town-media.ts:28-42 media SOURCE templates (Commons/
 *   Openverse/Panoramax/NASA...), src/landmark-windows.ts:24-50
 *   landmark photo/video rows. No unified dated media-library
 *   record, no satellite/street/historical/terrain/360 kinds,
 *   no licence-UNKNOWN-faded rule in code.
 * MISSING, built here only: (1) the per-camera World Camera
 * Network record + validator enforcing public-authorized only
 * (private CCTV / enforcement / credential URLs REFUSED, not
 * faded), (2) per-continent region-discovery hunt lists of
 * authority types against the honest 179 coverage, (3) the
 * World Photography/Media Library record, separate from live:
 * dated, never LIVE, licence required or UNKNOWN = faded.
 * Pure module: fetches nothing, catalogues ZERO new cameras or
 * photos (no invented rows), no CSS, no shared-file edits.
 * Execution DISABLED. */
import {
  deriveCameraStatus, WORLD_TRAFFIC_COVERAGE_179,
  type CameraCategoryId, type CameraFeedKind, type CameraStatus,
} from './world-camera-engine.ts';

export const WORLD_CAMERA_NETWORK_CAN_EXECUTE = false as const;
export const WORLD_CAMERA_NETWORK_DATE = '2026-12-30' as const;
/* Re-exported so consumers read coverage from one place. */
export { WORLD_TRAFFIC_COVERAGE_179 };

/* ================= World Camera Network record ================= */

export const CAMERA_CONTINENTS = [
  'NA', 'SA', 'EU', 'AF', 'AS', 'OC', 'AN',
] as const;
export type CameraContinent = (typeof CAMERA_CONTINENTS)[number];
export const CAMERA_CONTINENT_NAMES: Record<CameraContinent, string> = {
  NA: 'North America', SA: 'South America', EU: 'Europe',
  AF: 'Africa', AS: 'Asia', OC: 'Oceania', AN: 'Antarctica',
};

/* Access is a closed set. Only PUBLIC_AUTHORIZED can ever be
 * accepted; every other value is a refusal, not a fade. Owner
 * cameras live in camera-safety.ts and never enter here. */
export type CameraAccess =
  | 'PUBLIC_AUTHORIZED'      // operator publishes it for the public
  | 'PRIVATE_CCTV'           // REFUSED: private premises CCTV
  | 'PRIVATE_RESIDENTIAL'    // REFUSED: home/yard/interior
  | 'ENFORCEMENT'            // REFUSED: plate/face/enforcement cams
  | 'CREDENTIAL_GATED'       // REFUSED: login/key-in-URL feeds
  | 'UNKNOWN_ACCESS';        // REFUSED until proven public
export type CameraScope =
  | 'PUBLIC_SPACE' | 'PRIVATE_PREMISES' | 'RESIDENTIAL_INTERIOR'
  | 'ENFORCEMENT' | 'UNKNOWN_SCOPE';
export type AuthorizationBasis =
  | 'OFFICIAL_PUBLIC_FEED' | 'OPEN_DATA_LICENCE'
  | 'OPERATOR_PUBLISHED_PUBLIC' | 'PUBLIC_DOMAIN'
  | 'NONE' | 'UNKNOWN_BASIS';

export interface CameraLocation {
  continent: CameraContinent;
  country: string;                    // required, never UNKNOWN
  state: string | null;               // null = UNKNOWN, never ''
  city: string | null;
  neighborhood: string | null;        // requires city
  street: string | null;              // requires city
  building: string | null;            // public building/landmark only
  coords: { lat: number; lon: number } | null; // null = UNKNOWN pin
}
export interface WorldCameraRecord {
  id: string;
  name: string;
  category: CameraCategoryId;         // Lane B 12 categories
  location: CameraLocation;
  provider: string;
  feed: { type: CameraFeedKind; url: string | null; sourceUrl: string | null };
  access: CameraAccess;
  scope: CameraScope;
  authorization: { basis: AuthorizationBasis; evidenceUrl: string | null };
  licence: string;                    // 'UNKNOWN' = faded, never bright
  attribution: string;
  refresh: { cadenceMin: number | null };  // null = UNKNOWN cadence
  freshness: { lastUpdateMs: number | null };
  status: CameraStatus;               // must match engine derivation
  observedPlaying: boolean | null;    // streams: null = unmeasured
  reachable: boolean | null;
}
export type CameraVerdict = 'ACCEPTED_BRIGHT' | 'ACCEPTED_FADED' | 'REFUSED' | 'INVALID';
export interface CameraValidation {
  verdict: CameraVerdict;
  refusals: string[];   // policy refusals: record must not be catalogued
  problems: string[];   // schema/honesty errors: fix the record
  fades: string[];      // accepted but faded/inert reasons
}

/* Credential-bearing URLs are refused wherever they appear:
 * userinfo (user:pass@ / user@), secret query params, and
 * non-http(s) schemes (rtsp:// etc. are player protocols, not
 * public web feeds, and almost always carry credentials). */
const SECRET_PARAM = /[?&](api[_-]?key|apikey|key|token|access[_-]?token|auth|password|passwd|secret|session|signature|sig)=/i;
export function credentialUrlReason(url: string): string | null {
  if (/^[a-z][a-z0-9+.-]*:\/\/[^/@\s]+@/i.test(url))
    return 'URL carries userinfo credentials (user:pass@) — refused, never store or render';
  if (SECRET_PARAM.test(url))
    return 'URL carries a secret query parameter (key/token/password) — refused; keys live in Netlify only, never in a record';
  if (!/^https?:\/\//i.test(url))
    return 'non-http(s) feed URL — refused (rtsp/player protocols are not public web feeds)';
  return null;
}
const isHttpUrl = (u: string) => /^https?:\/\/[^\s]+$/i.test(u);
const blank = (s: unknown) => typeof s !== 'string' || !s.trim();

export function validateWorldCameraRecord(
  r: WorldCameraRecord, nowMs: number,
): CameraValidation {
  const refusals: string[] = [], problems: string[] = [], fades: string[] = [];

  /* --- policy refusals first: public authorized only --- */
  if (r.access !== 'PUBLIC_AUTHORIZED')
    refusals.push(`access ${r.access} refused: World Camera Network is public-authorized only (private CCTV/residential/enforcement/credential-gated/unknown never catalogued)`);
  if (r.scope !== 'PUBLIC_SPACE')
    refusals.push(`scope ${r.scope} refused: only public-space cameras; private premises, residential interiors and enforcement are excluded`);
  if (r.authorization.basis === 'NONE' || r.authorization.basis === 'UNKNOWN_BASIS')
    refusals.push(`authorization basis ${r.authorization.basis} refused: no proven public authorization, no record (reachable is not licensed)`);
  for (const [field, url] of [['feed.url', r.feed.url],
    ['feed.sourceUrl', r.feed.sourceUrl],
    ['authorization.evidenceUrl', r.authorization.evidenceUrl]] as const) {
    if (url) {
      const why = credentialUrlReason(url);
      if (why) refusals.push(`${field}: ${why}`);
      else if (!isHttpUrl(url)) problems.push(`${field} not a valid http(s) URL`);
    }
  }

  /* --- schema / honesty problems --- */
  if (blank(r.id)) problems.push('id empty');
  if (blank(r.name)) problems.push('name empty');
  if (blank(r.provider) || /^(unknown|unverified)$/i.test(r.provider.trim()))
    problems.push('provider UNKNOWN (no provider = GAP, never invented)');
  if (blank(r.attribution)) problems.push('attribution empty (required on every record)');
  if (blank(r.licence)) problems.push('licence empty (use UNKNOWN = faded, never blank)');
  const L = r.location;
  if (!CAMERA_CONTINENTS.includes(L.continent))
    problems.push(`continent ${String(L.continent)} not one of ${CAMERA_CONTINENTS.join('/')}`);
  if (blank(L.country) || /^unknown$/i.test(L.country.trim()))
    problems.push('country required (UNKNOWN country = no record)');
  for (const k of ['state', 'city', 'neighborhood', 'street', 'building'] as const)
    if (L[k] === '') problems.push(`${k} empty string (use null = UNKNOWN)`);
  if (L.neighborhood && !L.city) problems.push('neighborhood without city (hierarchy broken)');
  if (L.street && !L.city) problems.push('street without city (hierarchy broken)');
  if (L.building && !L.city && !L.street)
    problems.push('building without city/street (hierarchy broken)');
  if (L.coords) {
    if (!(L.coords.lat >= -90 && L.coords.lat <= 90)) problems.push('lat out of range');
    if (!(L.coords.lon >= -180 && L.coords.lon <= 180)) problems.push('lon out of range');
    if (L.coords.lat === 0 && L.coords.lon === 0)
      problems.push('coords 0,0 refused (null-island placeholder, use null = UNKNOWN)');
  }
  if (r.refresh.cadenceMin != null && !(r.refresh.cadenceMin > 0))
    problems.push('refresh.cadenceMin must be > 0 or null (UNKNOWN)');
  if (r.freshness.lastUpdateMs != null && r.freshness.lastUpdateMs > nowMs + 5 * 60_000)
    problems.push('freshness.lastUpdateMs in the future (trust nothing)');

  /* Status must be the engine derivation, never hand-claimed:
   * stills are NEAR_LIVE at best, LIVE needs measured playing. */
  const derived = deriveCameraStatus({
    feedKind: r.feed.type, lastUpdateMs: r.freshness.lastUpdateMs,
    nowMs, cadenceMin: r.refresh.cadenceMin,
    playing: r.observedPlaying, reachable: r.reachable,
  });
  if (derived !== r.status)
    problems.push(`status ${r.status} does not match derived ${derived} (feed type + age)`);
  if ((r.status === 'LIVE' || r.status === 'NEAR_LIVE') && !r.feed.url)
    problems.push(`${r.status} claimed with no feed url`);

  /* --- fades: accepted but inert until proven --- */
  if (/^unknown$/i.test(r.licence.trim()))
    fades.push('licence UNKNOWN: faded/inert until licence is recorded');
  if (!L.coords) fades.push('coords UNKNOWN: no globe pin until recorded (never invented)');
  if (r.feed.type === 'LINK_OUT' || r.feed.type === 'LOCATION_ONLY')
    fades.push(`${r.feed.type}: view at source only, no inline feed`);
  if (r.status === 'UNKNOWN' || r.status === 'STALE' || r.status === 'OFFLINE')
    fades.push(`status ${r.status}: not current, shown faded with last-update`);
  if (!r.authorization.evidenceUrl)
    fades.push('authorization evidence URL not recorded: faded until cited');

  const verdict: CameraVerdict = refusals.length ? 'REFUSED'
    : problems.length ? 'INVALID'
    : fades.length ? 'ACCEPTED_FADED' : 'ACCEPTED_BRIGHT';
  /* Bright law: ACCEPTED_BRIGHT only when licence known, coords
   * known, evidence cited, and status LIVE/NEAR_LIVE — all of
   * those are fades above, so bright cannot slip through. */
  return { verdict, refusals, problems, fades };
}

/* ================= Region discovery hunt lists =================
 * What authority TYPES to hunt per continent to close the 129
 * gap countries. These are hunt targets, not coverage claims:
 * finding an authority proves nothing until a public feed +
 * licence + attribution are recorded per camera above. */
export interface RegionDiscovery {
  continent: CameraContinent;
  huntAuthorityTypes: string[];
  huntOrderNote: string;
  exclusions: string;
}
const COMMON_HUNT = [
  'national/state/provincial highway & transport authority (511-style traffic stills)',
  'city open-data portal traffic-camera layer',
  'national weather service road-weather / mountain-pass cameras',
  'national park / nature reserve public webcams',
  'port / harbor authority public channel & marina webcams',
  'airport authority public landside / approach webcams (never airside security)',
  'transit agency public station-plaza webcams (never platform CCTV)',
  'university / observatory / volcano & glacier monitoring public webcams',
  'tourism board landmark webcams (link-out unless licence allows embed)',
  'ski / beach / surf operator public webcams (link-out, commercial terms)',
];
const EXCLUSIONS =
  'Never hunt: private CCTV, residential/doorbell, enforcement/plate/face, '
  + 'credential-gated or login-wall feeds, undocumented backends. '
  + 'A public map alone is not a licence.';
export const REGION_DISCOVERY: RegionDiscovery[] = [
  { continent: 'NA', huntAuthorityTypes: [...COMMON_HUNT,
      'state DOT 511 programs + Canadian provincial 511 (DriveBC/Ontario/Quebec pattern)',
      'Mexican federal/state road authority (SICT/CAPUFE-style) public cameras'],
    huntOrderNote: 'Strongest coverage today (US/Canada wired legs); hunt order: remaining US state 511 gaps, Canadian provinces, then Mexico/Central America/Caribbean gap countries.',
    exclusions: EXCLUSIONS },
  { continent: 'SA', huntAuthorityTypes: [...COMMON_HUNT,
      'national road concessionaire public traffic cameras',
      'capital-city mobility secretariat open-data cameras'],
    huntOrderNote: 'Mostly gap/catalog today (Medellín leg configured-untested Dec 29); hunt capitals + national highway authorities first, licence per country.',
    exclusions: EXCLUSIONS },
  { continent: 'EU', huntAuthorityTypes: [...COMMON_HUNT,
      'national road administration open-data APIs (Finland/Norway pattern)',
      'regional (Land/autonomous community) traffic services'],
    huntOrderNote: 'Mixed: Finland/Norway/Spain legs exist, many NO_OFFICIAL_FREE_API rows; hunt national open-data APIs before city portals, respect per-country licence (OGL/CC variants).',
    exclusions: EXCLUSIONS },
  { continent: 'AF', huntAuthorityTypes: [...COMMON_HUNT,
      'national roads authority / toll concessionaire public cameras',
      'capital-city traffic management centre public portals'],
    huntOrderNote: 'Largest gap share (Africa 49 gap in Dec 29 keep-going stack); South Africa link-out only, Kenya enforcement excluded. Hunt official portals only; expect link-out/catalog, never scrape.',
    exclusions: EXCLUSIONS },
  { continent: 'AS', huntAuthorityTypes: [...COMMON_HUNT,
      'national expressway authority public traffic cameras',
      'city smart-traffic open-data portals (Singapore/HK/Taiwan pattern)'],
    huntOrderNote: 'Singapore/Hong Kong/Taiwan legs exist; many countries NO_OFFICIAL_FREE_API. Hunt expressway authorities + city open data; language/licence check per country.',
    exclusions: EXCLUSIONS },
  { continent: 'OC', huntAuthorityTypes: [...COMMON_HUNT,
      'state transport department traffic cameras (NSW/Queensland pattern)',
      'Pacific island national meteorological / disaster-office webcams'],
    huntOrderNote: 'NZ wired, AU states partial; Pacific islands mostly gap — met/disaster office webcams are the realistic public source there.',
    exclusions: EXCLUSIONS },
  { continent: 'AN', huntAuthorityTypes: [
      'research-station operator public webcams (national Antarctic programs)',
      'scientific observatory / weather station public webcams'],
    huntOrderNote: 'No traffic network exists; station webcams only, seasonal/offline is normal and labelled STALE/OFFLINE, never dressed as live.',
    exclusions: EXCLUSIONS },
];
export const regionDiscovery = (c: CameraContinent): RegionDiscovery | null =>
  REGION_DISCOVERY.find((d) => d.continent === c) ?? null;

/* ============ World Photography / Media Library ============
 * Separate from live cameras: every item is a dated artifact.
 * A webcam STILL archived here is a photograph with a capture
 * time, never a live feed. Licence required, or UNKNOWN =
 * faded/inert (view-at-source only, no bright render). */
export const MEDIA_KINDS = [
  'SATELLITE', 'STREET_LEVEL', 'HISTORICAL', 'LANDMARK',
  'WEBCAM_STILL', 'TERRAIN', 'USER_AUTHORIZED', 'PANORAMA_360',
] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];
export interface MediaLibraryRecord {
  id: string;
  title: string;
  kind: MediaKind;
  location: CameraLocation;           // same hierarchy as cameras
  /* ISO date/datetime the image was captured; null = UNKNOWN
   * date (faded). This is the date shown, always. */
  capturedAt: string | null;
  source: { provider: string; sourceUrl: string | null; mediaUrl: string | null };
  attribution: string;                // 'UNKNOWN' allowed only faded
  licence: string;                    // 'UNKNOWN' = faded/inert
  licenceUrl: string | null;
  /* USER_AUTHORIZED only: who authorized + scope, recorded. */
  userAuthorization: string | null;
  /* Hard law, typed: library media is never live. */
  isLive: false;
  claimedLive?: boolean;              // true = INVALID, always
}
export type MediaVerdict = 'ACCEPTED_BRIGHT' | 'ACCEPTED_FADED' | 'REFUSED' | 'INVALID';
export interface MediaValidation {
  verdict: MediaVerdict; refusals: string[]; problems: string[];
  fades: string[]; dateLabel: string;
}
export function mediaDateLabel(r: MediaLibraryRecord): string {
  return r.capturedAt
    ? `Dated ${r.capturedAt.slice(0, 10)} — photograph, not live`
    : 'Date UNKNOWN — photograph, not live';
}
export function validateMediaRecord(r: MediaLibraryRecord): MediaValidation {
  const refusals: string[] = [], problems: string[] = [], fades: string[] = [];
  if (r.claimedLive === true || (r.isLive as boolean) !== false)
    problems.push('library media claimed LIVE — forbidden: dated photograph, never live');
  if (blank(r.id)) problems.push('id empty');
  if (blank(r.title)) problems.push('title empty');
  if (!MEDIA_KINDS.includes(r.kind)) problems.push(`unknown media kind ${String(r.kind)}`);
  if (blank(r.source.provider)) problems.push('source.provider empty (no source = GAP)');
  if (blank(r.attribution)) problems.push('attribution empty (use UNKNOWN = faded)');
  if (blank(r.licence)) problems.push('licence empty (use UNKNOWN = faded, never blank)');
  for (const [field, url] of [['source.sourceUrl', r.source.sourceUrl],
    ['source.mediaUrl', r.source.mediaUrl], ['licenceUrl', r.licenceUrl]] as const) {
    if (url) {
      const why = credentialUrlReason(url);
      if (why) refusals.push(`${field}: ${why}`);
      else if (!isHttpUrl(url)) problems.push(`${field} not a valid http(s) URL`);
    }
  }
  const L = r.location;
  if (!CAMERA_CONTINENTS.includes(L.continent))
    problems.push(`continent ${String(L.continent)} invalid`);
  if (blank(L.country)) problems.push('country required');
  if (L.coords && (L.coords.lat === 0 && L.coords.lon === 0))
    problems.push('coords 0,0 refused (use null = UNKNOWN)');
  if (r.capturedAt != null && Number.isNaN(Date.parse(r.capturedAt)))
    problems.push(`capturedAt ${r.capturedAt} not a parseable date`);
  if (r.kind === 'USER_AUTHORIZED' && blank(r.userAuthorization ?? ''))
    refusals.push('USER_AUTHORIZED without recorded authorization (who + scope) — refused');
  if (r.kind !== 'USER_AUTHORIZED' && r.userAuthorization)
    problems.push('userAuthorization set on non-user media (wrong record shape)');

  if (/^unknown$/i.test(r.licence.trim()))
    fades.push('licence UNKNOWN: faded/inert, view at source only until licence recorded');
  if (/^unknown$/i.test(r.attribution.trim()))
    fades.push('attribution UNKNOWN: faded until creator is credited');
  if (!r.capturedAt)
    fades.push('captured date UNKNOWN: faded, date shown as UNKNOWN, never "now"');
  if ((r.kind === 'SATELLITE' || r.kind === 'WEBCAM_STILL' || r.kind === 'HISTORICAL')
    && !r.capturedAt)
    fades.push(`${r.kind} without capture date: kind is meaningless undated — faded`);
  if (!L.coords) fades.push('coords UNKNOWN: no globe pin until recorded');
  if (!r.source.sourceUrl) fades.push('source URL not recorded: faded until cited');

  const verdict: MediaVerdict = refusals.length ? 'REFUSED'
    : problems.length ? 'INVALID'
    : fades.length ? 'ACCEPTED_FADED' : 'ACCEPTED_BRIGHT';
  return { verdict, refusals, problems, fades, dateLabel: mediaDateLabel(r) };
}

/* Counts: this module catalogues zero rows itself — existing
 * rows stay in their home modules (registry sources, 25-photo
 * pack, town-media templates). Counts here are schema counts. */
export function worldCameraNetworkCounts() {
  return {
    continents: CAMERA_CONTINENTS.length,
    discoveryLists: REGION_DISCOVERY.length,
    huntAuthorityTypesTotal: REGION_DISCOVERY
      .reduce((n, d) => n + d.huntAuthorityTypes.length, 0),
    mediaKinds: MEDIA_KINDS.length,
    newCameraRowsCatalogued: 0,
    newMediaRowsCatalogued: 0,
    coverage179: { ...WORLD_TRAFFIC_COVERAGE_179 },
  };
}
export function worldCameraNetworkProblems(): string[] {
  const p: string[] = [];
  if (REGION_DISCOVERY.length !== CAMERA_CONTINENTS.length)
    p.push('discovery list missing a continent');
  for (const c of CAMERA_CONTINENTS)
    if (!regionDiscovery(c)) p.push(`no discovery list for ${c}`);
  for (const d of REGION_DISCOVERY) {
    if (d.huntAuthorityTypes.length < 2) p.push(`${d.continent} hunt list too thin`);
    if (!/private CCTV/i.test(d.exclusions)) p.push(`${d.continent} exclusions omit private CCTV`);
    if (new Set(d.huntAuthorityTypes).size !== d.huntAuthorityTypes.length)
      p.push(`${d.continent} duplicate hunt authority type`);
  }
  if (MEDIA_KINDS.length !== 8) p.push(`media kinds ${MEDIA_KINDS.length} != 8`);
  const c = WORLD_TRAFFIC_COVERAGE_179;
  if (c.wired + c.catalog + c.faded + c.gap !== c.total) p.push('179 parts do not sum');
  if (c.wholeWorldDone) p.push('whole-world claimed done with 129 gaps');
  return p;
}
export const WORLD_CAMERA_NETWORK_RULES = [
  'PUBLIC AUTHORIZED ONLY: private CCTV, residential, enforcement, credential-gated and unknown-access records are REFUSED — never catalogued, never faded-in.',
  'CREDENTIAL URLS REFUSED: userinfo, secret query params and rtsp/player schemes never enter a record; keys live in Netlify only.',
  'Hierarchy on every camera: continent/country/state/city/neighborhood/street/building + coords (null = UNKNOWN, never invented, never 0,0).',
  'Status is derived (Lane B engine), never hand-claimed: still = NEAR-LIVE at best, LIVE only measured playing; licence UNKNOWN or evidence uncited = faded/inert.',
  'Whole-world NOT done: 179 = 12 wired + 28 catalog + 10 faded + 129 gap; region discovery lists are hunt targets, not coverage.',
  'Media library is separate from live: dated photograph, never LIVE; licence required or UNKNOWN = faded view-at-source; attribution + source + date on every item.',
  'USER_AUTHORIZED media needs recorded authorization (who + scope) or it is refused; owner cameras stay in camera-safety, never in the public network.',
] as const;
