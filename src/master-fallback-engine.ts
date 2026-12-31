/* MTI6 Master Fallback Engine + router seams (Lane J, 2026-12-30).
 *
 * REPO-FIRST AUDIT — already in, EXTENDED not replaced:
 *  - src/api-fallback-lanes/ (20 lanes): primary -> fallback ->
 *    labelled cache -> NO_DATA, 80% near-limit switch, 429 hard
 *    stop. Per-API chains; no cross-capability compatibility model.
 *  - src/api-rotation.ts: 3+ providers/function, headroom rotation,
 *    UNKNOWN cap never invented. Chooser, not a fallback gate.
 *  - src/quota-config.ts: ruled quotas, NEVER_AUTO_UPGRADE.
 *  - src/tool-router-*.ts: Capability/Tool Router — registry,
 *    decide/assign/scope/equip; grants DISABLED until owner tap
 *    (tool-router-grants.ts confirmStarGrants, owner-only).
 *  - src/universal-capability.ts: planEquipment PROPOSED_NO_GRANT.
 *  - src/provider-hookup-types.ts: hookup registry PRESENT /
 *    PARTIAL / MISSING_GATED with evidence files.
 *  - src/resource-registry-az.ts + knowledge-layer resourceEngine
 *    domain: Resource Engine surface, NOT_CONNECTED / NO_DATA.
 *  - src/world-camera-engine.ts: camera LIVE/NEAR_LIVE/STALE/
 *    OFFLINE derivation, last-good labelled STALE on transient
 *    failure. No location-substitution gate existed.
 *
 * THIS MODULE adds only the missing layer: a capability-compatible
 * -only fallback selection model (same capability + coverage +
 * licence class + freshness class, all hard gates), the camera
 * never-substitute-a-different-location rule, last-authorized-
 * snapshot labelled STALE with timestamp, 10-factor scoring among
 * compatible candidates only, API/File/Device router seams that
 * extend the Tool Router + Resource Engine, and an honest method
 * registry (recognize != implement).
 *
 * Pure model: fetches nothing, connects nothing, grants nothing.
 * Execution DISABLED. CAN_EXECUTE = false.
 */

export const MASTER_FALLBACK_CAN_EXECUTE = false as const;
export const MASTER_FALLBACK_VERSION = '2026-12-30-lane-j' as const;

/* ---------------- protected list (never touched by fallback) ---- */
export const PROTECTED_LIST = [
  'locked-foundations: Part 1 / Encyclopedia v1 / 28 Families / canonical 60 / Master Shell / STAR window-manager / navigation (locked Nov 9, 2026) — fallback never rebuilds or reroutes around them',
  'canonical-taxonomy: FAMILY -> MAJOR ACTIVITY -> TYPE -> STRATEGY/VARIANT -> ACTION -> SUB-ACTION stays the single taxonomy; fallback candidates name capabilities, never new taxonomy',
  'secret-wall: no seed phrases, private keys, wallet passwords, signing or provider secrets in frontend, GitHub, IndexedDB, localStorage, logs or memory; a fallback leg never receives a raw key — gateway holds keys, bots get data',
  'indexeddb-v3: IndexedDB stays v3; fallback state is in-memory/model-only, a new store needs a separate v4 proposal',
  'execution-disabled: CAN_EXECUTE = false; no live send/swap/bridge/stake/lend/borrow/farm/claim/allowance/contract-write/cash-out, signing, wallet creation or key placement via any fallback or router seam',
  'dex-and-cex-world-naming: the universe is "DEX and CEX World" (renamed Dec 26, 2026); fallback/router copy never reverts to the old name, and no-exchange-hooked-up = no asset works (faded, inert)',
  'tool-router-grants: grants stay DISABLED / owner-gated; this engine proposes selection only, Router ALLOWED + owner grant still required before any tool use',
  'honesty-labels: DISCOVERED != VERIFIED != SUPPORTED != TRANSACTIONALLY_AUTHORIZED; UNKNOWN never zero; no LIVE without dated evidence',
] as const;

/* ---------------- compatibility model --------------------------- */
export type FreshnessClass =
  | 'LIVE_STREAM' | 'NEAR_LIVE' | 'DATED_SNAPSHOT'
  | 'PERIODIC' | 'STATIC_REFERENCE';
export type LicenceClass =
  | 'PUBLIC_DOMAIN' | 'OPEN_ATTRIBUTION' | 'OPEN_SHAREALIKE'
  | 'PROPRIETARY_AUTHORIZED' | 'UNKNOWN';
export type CandidateStatus =
  | 'WIRED' | 'NOT_CONNECTED' | 'RECOGNIZED_ONLY' | 'DISABLED';

export interface FallbackRequest {
  capability: string;          // e.g. 'weather.current', 'camera.view'
  coverageKey: string;         // exact coverage identity, e.g. 'geo:US-OH'
  licenceClass: LicenceClass;  // required licence class
  freshnessClass: FreshnessClass;
  kind: 'data' | 'camera' | 'file' | 'device';
  locationId?: string;         // required when kind === 'camera'
}

export interface FallbackCandidate {
  id: string;
  capability: string;
  coverageKey: string;
  licenceClass: LicenceClass;
  freshnessClass: FreshnessClass;
  status: CandidateStatus;
  locationId?: string;         // camera candidates: exact location
  authReady: boolean;          // key stored != ready; false = not usable
  quotaExhausted: boolean;
  hardStopped429: boolean;     // 429 = hard stop, never retry this run
  /** 0..1 per factor, null = UNKNOWN (never treated as zero). */
  factors: Partial<Record<SelectionFactor, number | null>>;
}

export interface AuthorizedSnapshot {
  capability: string;
  coverageKey: string;
  locationId?: string;
  authorized: boolean;         // last AUTHORIZED snapshot only
  capturedAtIso: string;       // timestamp is part of the label
  sourceId: string;
}

/* 10 selection factors. The first four are ALSO hard gates: scoring
 * only ranks candidates that already match on capability, coverage,
 * licence class and freshness class — a high score can never buy
 * its way past an incompatible leg. */
export const SELECTION_FACTORS = [
  { id: 'capability', weight: 0.16, hardGate: true,
    plain: 'does exactly the requested capability, not a near cousin' },
  { id: 'coverage', weight: 0.14, hardGate: true,
    plain: 'same coverage identity (place/scope), not just nearby' },
  { id: 'licence', weight: 0.12, hardGate: true,
    plain: 'same licence class; UNKNOWN licence never substitutes' },
  { id: 'freshness', weight: 0.12, hardGate: true,
    plain: 'same freshness class; dated never poses as live' },
  { id: 'reliability', weight: 0.12, hardGate: false,
    plain: 'measured uptime / success, UNKNOWN until measured' },
  { id: 'latency', weight: 0.08, hardGate: false,
    plain: 'response speed where measured' },
  { id: 'costQuota', weight: 0.10, hardGate: false,
    plain: 'free first; quota headroom; never auto-upgrade, never a surprise bill' },
  { id: 'authReadiness', weight: 0.06, hardGate: false,
    plain: 'keyless or owner-connected and dated-tested; KEY_STORED is not ready' },
  { id: 'security', weight: 0.06, hardGate: false,
    plain: 'gateway-held keys, no secret in frontend, no route-around of 401/403' },
  { id: 'attribution', weight: 0.04, hardGate: false,
    plain: 'attribution/credit can be shown exactly as the licence requires' },
] as const;
export type SelectionFactor = typeof SELECTION_FACTORS[number]['id'];

export type RejectReason =
  | 'CAPABILITY_MISMATCH' | 'COVERAGE_MISMATCH' | 'LICENCE_MISMATCH'
  | 'LICENCE_UNKNOWN' | 'FRESHNESS_MISMATCH'
  | 'CAMERA_LOCATION_SUBSTITUTION_FORBIDDEN' | 'CAMERA_LOCATION_MISSING'
  | 'NOT_CONNECTED' | 'RECOGNIZED_ONLY' | 'DISABLED'
  | 'AUTH_NOT_READY' | 'QUOTA_EXHAUSTED' | 'HARD_STOP_429';

export interface ScoredCandidate {
  id: string;
  score: number;               // 0..1 over KNOWN factors only
  evidenceCoverage: number;    // share of total weight that is known
  unknownFactors: SelectionFactor[];
}
export interface RejectedCandidate { id: string; reasons: RejectReason[] }

export type FallbackOutcome =
  | { kind: 'SELECTED'; selectedId: string; ranked: ScoredCandidate[];
      rejected: RejectedCandidate[]; label: string }
  | { kind: 'STALE_SNAPSHOT'; snapshot: AuthorizedSnapshot;
      ranked: ScoredCandidate[]; rejected: RejectedCandidate[];
      label: string }
  | { kind: 'NO_DATA'; ranked: ScoredCandidate[];
      rejected: RejectedCandidate[]; label: string };

/** Hard-gate compatibility. Returns [] when compatible. */
export function incompatibilityReasons(
  req: FallbackRequest, c: FallbackCandidate,
): RejectReason[] {
  const r: RejectReason[] = [];
  if (c.capability !== req.capability) r.push('CAPABILITY_MISMATCH');
  if (c.coverageKey !== req.coverageKey) r.push('COVERAGE_MISMATCH');
  if (c.licenceClass === 'UNKNOWN' || req.licenceClass === 'UNKNOWN')
    r.push('LICENCE_UNKNOWN');
  else if (c.licenceClass !== req.licenceClass) r.push('LICENCE_MISMATCH');
  if (c.freshnessClass !== req.freshnessClass) r.push('FRESHNESS_MISMATCH');
  /* Camera law: a different location is NEVER the selected camera,
   * however close, however good its score. Same city is not same
   * camera. Only the exact locationId may serve a camera request. */
  if (req.kind === 'camera') {
    if (!req.locationId || !c.locationId) r.push('CAMERA_LOCATION_MISSING');
    else if (c.locationId !== req.locationId)
      r.push('CAMERA_LOCATION_SUBSTITUTION_FORBIDDEN');
  }
  if (c.status === 'NOT_CONNECTED') r.push('NOT_CONNECTED');
  if (c.status === 'RECOGNIZED_ONLY') r.push('RECOGNIZED_ONLY');
  if (c.status === 'DISABLED') r.push('DISABLED');
  if (!c.authReady) r.push('AUTH_NOT_READY');
  if (c.quotaExhausted) r.push('QUOTA_EXHAUSTED');
  if (c.hardStopped429) r.push('HARD_STOP_429');
  return r;
}

/** Score over known factors only; UNKNOWN renormalizes out and is
 * reported, never silently zero. */
export function scoreCandidate(c: FallbackCandidate): ScoredCandidate {
  let num = 0, den = 0;
  const unknown: SelectionFactor[] = [];
  for (const f of SELECTION_FACTORS) {
    const v = c.factors[f.id];
    if (v === null || v === undefined) { unknown.push(f.id); continue; }
    const clamped = Math.max(0, Math.min(1, v));
    num += f.weight * clamped; den += f.weight;
  }
  return {
    id: c.id,
    score: den === 0 ? 0 : num / den,
    evidenceCoverage: den,
    unknownFactors: unknown,
  };
}

function snapshotUsable(
  req: FallbackRequest, s: AuthorizedSnapshot | undefined,
): s is AuthorizedSnapshot {
  if (!s || !s.authorized) return false;
  if (s.capability !== req.capability) return false;
  if (s.coverageKey !== req.coverageKey) return false;
  if (req.kind === 'camera' && s.locationId !== req.locationId) return false;
  return Number.isFinite(Date.parse(s.capturedAtIso));
}

export function staleSnapshotLabel(s: AuthorizedSnapshot): string {
  return `STALE — last authorized snapshot ${s.capturedAtIso} from ${s.sourceId}; not current conditions, never LIVE`;
}

/** Select a fallback: compatible candidates ranked by the 10
 * factors; if none is compatible, the last authorized snapshot
 * labelled STALE with its timestamp; else honest NO_DATA. */
export function selectFallback(
  req: FallbackRequest,
  candidates: FallbackCandidate[],
  snapshot?: AuthorizedSnapshot,
): FallbackOutcome {
  const rejected: RejectedCandidate[] = [];
  const compatible: FallbackCandidate[] = [];
  for (const c of candidates) {
    const reasons = incompatibilityReasons(req, c);
    if (reasons.length) rejected.push({ id: c.id, reasons });
    else compatible.push(c);
  }
  const ranked = compatible.map(scoreCandidate)
    .sort((a, b) => b.score - a.score
      || b.evidenceCoverage - a.evidenceCoverage
      || a.id.localeCompare(b.id));
  if (ranked.length) {
    return {
      kind: 'SELECTED', selectedId: ranked[0].id, ranked, rejected,
      label: `Fallback selected: ${ranked[0].id} (same capability + coverage + licence class + freshness class)`,
    };
  }
  if (snapshotUsable(req, snapshot)) {
    return {
      kind: 'STALE_SNAPSHOT', snapshot, ranked, rejected,
      label: staleSnapshotLabel(snapshot),
    };
  }
  return {
    kind: 'NO_DATA', ranked, rejected,
    label: 'NO_DATA — no capability-compatible fallback; nothing substituted, nothing invented',
  };
}

/** Validator for a produced outcome against its request/candidates. */
export function validateSelection(
  req: FallbackRequest,
  candidates: FallbackCandidate[],
  outcome: FallbackOutcome,
  snapshot?: AuthorizedSnapshot,
): string[] {
  const problems: string[] = [];
  const byId = new Map(candidates.map((c) => [c.id, c]));
  if (outcome.kind === 'SELECTED') {
    const sel = byId.get(outcome.selectedId);
    if (!sel) problems.push(`selected-unknown:${outcome.selectedId}`);
    else {
      const reasons = incompatibilityReasons(req, sel);
      if (reasons.length)
        problems.push(`selected-incompatible:${sel.id}:${reasons.join(',')}`);
    }
    if (!outcome.ranked.length || outcome.ranked[0].id !== outcome.selectedId)
      problems.push('selected-not-ranked-first');
    for (const r of outcome.ranked) {
      const c = byId.get(r.id);
      if (c && incompatibilityReasons(req, c).length)
        problems.push(`ranked-incompatible:${r.id}`);
    }
  }
  if (outcome.kind === 'STALE_SNAPSHOT') {
    if (!snapshotUsable(req, outcome.snapshot))
      problems.push('stale-snapshot-not-authorized-or-mismatched');
    if (!outcome.label.startsWith('STALE')) problems.push('stale-label-missing');
    if (!outcome.label.includes(outcome.snapshot.capturedAtIso))
      problems.push('stale-label-missing-timestamp');
    if (/\bLIVE\b/.test(outcome.label.replace('never LIVE', '')))
      problems.push('stale-labelled-live');
    if (snapshot && outcome.snapshot !== snapshot)
      problems.push('stale-snapshot-not-the-authorized-one');
  }
  if (outcome.kind === 'NO_DATA' && outcome.ranked.length)
    problems.push('no-data-with-ranked-candidates');
  return problems;
}

/* ---------------- router seams (extend, never replace) ---------- */
export type RouterSeamId = 'API_ROUTER' | 'FILE_ROUTER' | 'DEVICE_ROUTER';
export interface RouterSeam {
  id: RouterSeamId;
  plain: string;
  status: 'SEAM_ONLY_NOT_CONNECTED';
  extendsToolRouter: true;       // src/tool-router-*.ts stays authority
  extendsResourceEngine: true;   // resource registry / knowledge domain
  grants: 'DISABLED_OWNER_GATED';
  canExecute: false;
  routesMethods: string[];       // method ids from METHOD_REGISTRY
  gate: string;                  // what turns a leg on
}
export const ROUTER_SEAMS: RouterSeam[] = [
  { id: 'API_ROUTER',
    plain: 'routes a capability request to a compatible API leg (existing fallback lanes + rotation + quota governor stay in charge of their legs)',
    status: 'SEAM_ONLY_NOT_CONNECTED', extendsToolRouter: true,
    extendsResourceEngine: true, grants: 'DISABLED_OWNER_GATED',
    canExecute: false,
    routesMethods: ['rss', 'atom', 'geojson', 'stac', 'ogc-wfs', 'ogc-wms',
      'dash', 'mjpeg', 's3', 'kafka', 'nats', 'amqp'],
    gate: 'per-leg: keyless measured, or owner tap sign-up + secure key paste + dated TEST LIVE; Tool Router grant still owner-gated' },
  { id: 'FILE_ROUTER',
    plain: 'routes to file-shaped sources (tiles, rasters, columnar, spatial DB files, git trees) with licence + freshness gates before any read',
    status: 'SEAM_ONLY_NOT_CONNECTED', extendsToolRouter: true,
    extendsResourceEngine: true, grants: 'DISABLED_OWNER_GATED',
    canExecute: false,
    routesMethods: ['geotiff', 'mbtiles', 'pmtiles', 'vector-tiles',
      'parquet', 'arrow', 'spatialite', 'postgis', 'git', 'github-actions', 'ssh'],
    gate: 'per-format reader seam + measured source + licence check; server-side for heavy files; no secret in frontend' },
  { id: 'DEVICE_ROUTER',
    plain: 'routes to owner devices/sensors only; chooser + owner tap per session, connect/open/write refused until owner rules',
    status: 'SEAM_ONLY_NOT_CONNECTED', extendsToolRouter: true,
    extendsResourceEngine: true, grants: 'DISABLED_OWNER_GATED',
    canExecute: false,
    routesMethods: ['rtsp', 'usb-serial', 'modbus', 'opc-ua', 'zigbee', 'matter'],
    gate: 'owner hardware + explicit owner ruling per device class; gateway transcode for RTSP; never tracking people' },
];

/* ---------------- method registry: recognize != implement ------- */
export type MethodStatus =
  | 'WIRED_EVIDENCED' | 'SEAM_PARTIAL' | 'RECOGNIZED_ONLY' | 'NOT_CONNECTED';
export type PriorityTier = 'P1' | 'P2' | 'P3' | 'P4';
export interface MethodRecord {
  id: string; name: string; router: RouterSeamId;
  status: MethodStatus; tier: PriorityTier;
  evidence: string[];   // repo files; required unless NOT_CONNECTED
  gate: string;         // what would turn it on
  note: string;
}
const M = (m: MethodRecord): MethodRecord => m;

export const PRIORITY_TIERS: Record<PriorityTier, string> = {
  P1: 'already wired or one measured leg from use; keep honest labels, fill gaps first',
  P2: 'seam partial or high-value file/API format; build reader/leg behind existing gates',
  P3: 'recognized, needs a new seam or owner hardware/account step; queue behind P1/P2',
  P4: 'server/hardware/industrial gated; owner ruling + backend first, never browser-direct',
};

export const METHOD_REGISTRY: MethodRecord[] = [
  M({ id: 'rss', name: 'RSS', router: 'API_ROUTER', status: 'WIRED_EVIDENCED', tier: 'P1',
    evidence: ['src/provider-hookup-types.ts RSS_ATOM PRESENT', 'src/local-news.ts'],
    gate: 'official feeds only; per-feed licence/ToS check',
    note: 'headline/event lists; dated items never posed as live' }),
  M({ id: 'atom', name: 'Atom', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P1',
    evidence: ['src/provider-hookup-types.ts RSS_ATOM PRESENT (shared feed seam)'],
    gate: 'measure an Atom leg on the shared feed seam',
    note: 'same seam family as RSS; no Atom leg separately measured' }),
  M({ id: 'geojson', name: 'GeoJSON', router: 'API_ROUTER', status: 'WIRED_EVIDENCED', tier: 'P1',
    evidence: ['src/live-feeds-keyless.ts (USGS .geojson feed)'],
    gate: 'per-source licence + freshness class declared',
    note: 'feature data; coverage key must match exactly for fallback' }),
  M({ id: 'geotiff', name: 'GeoTIFF (incl. COG)', router: 'FILE_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookup-types.ts COG_RANGE PARTIAL'],
    gate: 'server raster step; browser-direct too heavy',
    note: 'range reads of cloud-optimized scenes; dated imagery' }),
  M({ id: 'stac', name: 'STAC', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookup-types.ts STAC PARTIAL', 'src/discovery-stac-registry.ts'],
    gate: 'measured catalog search leg (CDSE / Planetary Computer / Earth Search)',
    note: 'scene search by place+date; planner wired, search unmeasured' }),
  M({ id: 'ogc-wfs', name: 'OGC WFS', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookup-types.ts OGC_WFS_WCS PARTIAL'],
    gate: 'gateway leg + measured provider; heavy files server-side',
    note: 'feature data, not pictures' }),
  M({ id: 'ogc-wms', name: 'OGC WMS', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookup-types.ts OGC_WMS PARTIAL'],
    gate: 'measured leg in viewer; licence by product age',
    note: 'map picture of a box + time; near-live stills, not video' }),
  M({ id: 'mbtiles', name: 'MBTiles', router: 'FILE_ROUTER', status: 'NOT_CONNECTED', tier: 'P2',
    evidence: [],
    gate: 'SQLite tile reader seam + licensed tile pack; IndexedDB stays v3',
    note: 'no repo evidence at base e97ab0f; recognized here only' }),
  M({ id: 'pmtiles', name: 'PMTiles', router: 'FILE_ROUTER', status: 'NOT_CONNECTED', tier: 'P2',
    evidence: [],
    gate: 'range-request tile reader seam + licensed archive',
    note: 'no repo evidence at base e97ab0f; recognized here only' }),
  M({ id: 'vector-tiles', name: 'Vector tiles (MVT)', router: 'FILE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P2',
    evidence: ['src/world-engine-free-roam.ts (mention only)'],
    gate: 'tile source with licence + renderer leg measured',
    note: 'mentioned, not implemented; XYZ/WMTS raster tiles are the wired path' }),
  M({ id: 'dash', name: 'DASH', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookup-types.ts HLS_DASH PARTIAL'],
    gate: 'official stream + licence allows embedding; measured leg',
    note: 'chunked live video; HLS is the measured sibling, DASH unmeasured' }),
  M({ id: 'rtsp', name: 'RTSP', router: 'DEVICE_ROUTER', status: 'NOT_CONNECTED', tier: 'P4',
    evidence: ['src/provider-hookup-types.ts RTSP_RTP MISSING_GATED'],
    gate: 'gateway transcode to HLS + owner ruling; browsers cannot play RTSP',
    note: 'camera protocol; never route around a gated camera' }),
  M({ id: 'mjpeg', name: 'MJPEG', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookups.ts (Caltrans HLS/MP4/MJPEG, gateway wired)'],
    gate: 'per-camera licence + freshness; stills labelled stills',
    note: 'format listed on a wired gateway leg; no MJPEG-specific measurement' }),
  M({ id: 'git', name: 'Git', router: 'FILE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P3',
    evidence: [],
    gate: 'read-only tree/blob seam; no credentials in frontend; owner ruling for private repos',
    note: 'the cockpit lives in git, but no in-app git router exists' }),
  M({ id: 'github-actions', name: 'GitHub Actions', router: 'FILE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P3',
    evidence: ['src/all-lane-b-ci-verify.ts (CI verification records)'],
    gate: 'read-only run-status leg; triggering workflows is owner-gated, never automatic',
    note: 'CI evidence is read for verification; MTI6 does not dispatch workflows' }),
  M({ id: 'ssh', name: 'SSH / SFTP', router: 'FILE_ROUTER', status: 'NOT_CONNECTED', tier: 'P4',
    evidence: ['src/provider-hookup-types.ts FTP_SFTP MISSING_GATED (SSH_KEY auth)'],
    gate: 'server job only; keys in Netlify/Secure Vault, never chat/frontend',
    note: 'archive pickup pattern; no leg connected' }),
  M({ id: 's3', name: 'S3 / object storage', router: 'API_ROUTER', status: 'SEAM_PARTIAL', tier: 'P2',
    evidence: ['src/provider-hookup-types.ts S3_HTTPS PARTIAL'],
    gate: 'public buckets only; refuse requester-pays; signed URLs server-side',
    note: 'list + download over HTTPS; NetCDF-class payloads need server read' }),
  M({ id: 'postgis', name: 'PostGIS', router: 'FILE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P3',
    evidence: ['src/keyless-420-registry.ts (registry row only)'],
    gate: 'server-side spatial queries; no DB credentials in frontend',
    note: 'catalogued as a provider shape; no database connected' }),
  M({ id: 'spatialite', name: 'SpatiaLite', router: 'FILE_ROUTER', status: 'NOT_CONNECTED', tier: 'P3',
    evidence: [],
    gate: 'SQLite spatial reader seam; IndexedDB stays v3',
    note: 'no repo evidence at base e97ab0f; recognized here only' }),
  M({ id: 'parquet', name: 'Parquet / GeoParquet', router: 'FILE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P2',
    evidence: ['src/discovery-stac-registry.ts (GeoParquet catalog rows)'],
    gate: 'columnar reader seam (server or WASM) + measured dataset',
    note: 'catalogued via STAC/Overture rows; no reader wired' }),
  M({ id: 'arrow', name: 'Apache Arrow', router: 'FILE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P3',
    evidence: [],
    gate: 'Arrow IPC reader seam behind a measured dataset',
    note: 'recognized here only; no Arrow data leg in repo' }),
  M({ id: 'kafka', name: 'Kafka', router: 'API_ROUTER', status: 'NOT_CONNECTED', tier: 'P4',
    evidence: ['src/provider-hookup-types.ts AMQP_KAFKA MISSING_GATED'],
    gate: 'server consumer + backend ruling; never browser-direct',
    note: 'agency firehose shape; no consumer exists' }),
  M({ id: 'nats', name: 'NATS', router: 'API_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P4',
    evidence: ['src/keyless-420-registry.ts (registry row)', 'src/universal-connection-encyclopedia.ts'],
    gate: 'server consumer + backend ruling',
    note: 'catalogued; no subscription wired' }),
  M({ id: 'amqp', name: 'AMQP', router: 'API_ROUTER', status: 'NOT_CONNECTED', tier: 'P4',
    evidence: ['src/provider-hookup-types.ts AMQP_KAFKA MISSING_GATED'],
    gate: 'server consumer + backend ruling; never browser-direct',
    note: 'queue shape recognized; nothing connected' }),
  M({ id: 'usb-serial', name: 'USB-serial', router: 'DEVICE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P3',
    evidence: ['src/provider-hookup-types.ts WIRELESS_DEVICE PRESENT (chooser only; connect/open/write refused)'],
    gate: 'owner device + per-session owner tap + ruling to open a port',
    note: 'device chooser seam exists; serial I/O refused by design today' }),
  M({ id: 'modbus', name: 'Modbus', router: 'DEVICE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P4',
    evidence: ['src/master-network-registry.ts robotics.ros2-industrial PLANNED'],
    gate: 'owner industrial hardware + gateway + explicit ruling',
    note: 'planned registry row only; no device, no leg' }),
  M({ id: 'opc-ua', name: 'OPC-UA', router: 'DEVICE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P4',
    evidence: ['src/master-network-registry.ts robotics.ros2-industrial PLANNED'],
    gate: 'owner industrial hardware + gateway + explicit ruling',
    note: 'planned registry row only; no device, no leg' }),
  M({ id: 'zigbee', name: 'Zigbee', router: 'DEVICE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P4',
    evidence: ['src/universal-network-expansion.ts wireless.zigbee-zwave OWNER_ONLY_EXPLICIT'],
    gate: 'compatible hub/devices (none recorded) + owner ruling; no purchase authorized',
    note: 'hardware-gated IoT tier; nothing connected' }),
  M({ id: 'matter', name: 'Matter', router: 'DEVICE_ROUTER', status: 'RECOGNIZED_ONLY', tier: 'P4',
    evidence: ['src/universal-network-expansion.ts wireless.matter-thread OWNER_ONLY_EXPLICIT'],
    gate: 'compatible hub/devices (none recorded) + owner ruling; no purchase authorized',
    note: 'smart-home tier; nothing connected' }),
];

/* ---------------- audit + counts + validator -------------------- */
export const ALREADY_IN = [
  { module: 'src/api-fallback-lanes/', role: '20 per-API fallback chains, 80% switch, 429 hard stop', relation: 'legs this engine may rank; not replaced' },
  { module: 'src/api-rotation.ts', role: '3+ providers/function headroom rotation', relation: 'costQuota factor input; not replaced' },
  { module: 'src/quota-config.ts', role: 'ruled quotas, never auto-upgrade', relation: 'quota gate source; not replaced' },
  { module: 'src/tool-router-*.ts', role: 'Capability/Tool Router, grants disabled owner-gated', relation: 'extended by router seams; authority unchanged' },
  { module: 'src/universal-capability.ts', role: 'equipment planning PROPOSED_NO_GRANT', relation: 'capability naming peer; not replaced' },
  { module: 'src/provider-hookup-types.ts', role: 'hookup registry PRESENT/PARTIAL/MISSING_GATED', relation: 'method evidence source; not replaced' },
  { module: 'src/resource-registry-az.ts', role: 'Resource Engine categories + fallback order', relation: 'extended; not replaced' },
  { module: 'src/world-camera-engine.ts', role: 'camera freshness derivation, last-good STALE', relation: 'snapshot labelling peer; location gate added here' },
] as const;

export function masterFallbackCounts() {
  const byStatus = (s: MethodStatus) =>
    METHOD_REGISTRY.filter((m) => m.status === s).length;
  const byTier = (t: PriorityTier) =>
    METHOD_REGISTRY.filter((m) => m.tier === t).length;
  const byRouter = (r: RouterSeamId) =>
    METHOD_REGISTRY.filter((m) => m.router === r).length;
  return {
    factors: SELECTION_FACTORS.length,
    hardGateFactors: SELECTION_FACTORS.filter((f) => f.hardGate).length,
    weightSum: SELECTION_FACTORS.reduce((n, f) => n + f.weight, 0),
    methods: METHOD_REGISTRY.length,
    wiredEvidenced: byStatus('WIRED_EVIDENCED'),
    seamPartial: byStatus('SEAM_PARTIAL'),
    recognizedOnly: byStatus('RECOGNIZED_ONLY'),
    notConnected: byStatus('NOT_CONNECTED'),
    tiers: { P1: byTier('P1'), P2: byTier('P2'), P3: byTier('P3'), P4: byTier('P4') },
    routers: { API_ROUTER: byRouter('API_ROUTER'),
      FILE_ROUTER: byRouter('FILE_ROUTER'), DEVICE_ROUTER: byRouter('DEVICE_ROUTER') },
    routerSeams: ROUTER_SEAMS.length,
    protectedItems: PROTECTED_LIST.length,
    alreadyIn: ALREADY_IN.length,
  };
}

export function masterFallbackProblems(): string[] {
  const p: string[] = [];
  const c = masterFallbackCounts();
  if (c.factors !== 10) p.push(`factors:${c.factors}`);
  if (Math.abs(c.weightSum - 1) > 1e-9) p.push(`weight-sum:${c.weightSum}`);
  if (c.hardGateFactors !== 4) p.push(`hard-gates:${c.hardGateFactors}`);
  if (MASTER_FALLBACK_CAN_EXECUTE !== false) p.push('can-execute');
  const ids = new Set<string>();
  for (const m of METHOD_REGISTRY) {
    if (ids.has(m.id)) p.push(`duplicate-method:${m.id}`);
    ids.add(m.id);
    if ((m.status === 'WIRED_EVIDENCED' || m.status === 'SEAM_PARTIAL')
      && m.evidence.length === 0) p.push(`wired-without-evidence:${m.id}`);
    if (!m.gate || !m.note) p.push(`thin-method:${m.id}`);
    const seam = ROUTER_SEAMS.find((s) => s.id === m.router);
    if (!seam) p.push(`method-router-missing:${m.id}`);
    else if (!seam.routesMethods.includes(m.id))
      p.push(`method-not-routed:${m.id}`);
  }
  for (const s of ROUTER_SEAMS) {
    if (s.grants !== 'DISABLED_OWNER_GATED') p.push(`grants:${s.id}`);
    if (s.canExecute !== false) p.push(`seam-can-execute:${s.id}`);
    if (!s.extendsToolRouter || !s.extendsResourceEngine)
      p.push(`seam-replaces:${s.id}`);
    for (const id of s.routesMethods)
      if (!ids.has(id)) p.push(`seam-routes-unknown:${s.id}:${id}`);
  }
  const routed = ROUTER_SEAMS.reduce((n, s) => n + s.routesMethods.length, 0);
  if (routed !== c.methods) p.push(`routed:${routed}!=methods:${c.methods}`);
  const statusSum = c.wiredEvidenced + c.seamPartial
    + c.recognizedOnly + c.notConnected;
  if (statusSum !== c.methods) p.push('status-counts-do-not-sum');
  const tierSum = c.tiers.P1 + c.tiers.P2 + c.tiers.P3 + c.tiers.P4;
  if (tierSum !== c.methods) p.push('tier-counts-do-not-sum');
  for (const needle of ['locked-foundations', 'canonical-taxonomy',
    'secret-wall', 'indexeddb-v3', 'execution-disabled',
    'dex-and-cex-world-naming'])
    if (!PROTECTED_LIST.some((x) => x.startsWith(needle)))
      p.push(`protected-missing:${needle}`);
  return p;
}
