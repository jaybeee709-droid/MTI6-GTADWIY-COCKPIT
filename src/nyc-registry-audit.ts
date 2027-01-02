/* Lane C audit (2027-01-02): GI Bronx pilot + NYC registry drift.
 * Read-only cross-check of global-intelligence, live-local-dashboard,
 * guardian-approvals, earth-provider-registry, connection-control-
 * center and the gateway census. No fetch, no ingest, no shared
 * edits: this module only names the truth label each NYC surface
 * may carry and where registries disagree. Cameras are BLOCKED
 * (NYCDOT agreement unsigned; 511NY application submitted, do not
 * re-apply) and must never render LIVE/CONNECTED. Execution
 * DISABLED. */
import { BRONX, CAMERA_REGISTRY, cameraUrl, endpointMap } from './live-local-dashboard';
import { COVERAGE, PILOT, TRUTH, coverage, dashboard, scan } from './global-intelligence';
import { CAMERA_TRAFFIC_APPROVALS } from './guardian-approvals';
import { EARTH_PROVIDERS } from './earth-provider-registry';
import { CONNECTION_SEED } from './connection-control-center';
import { GATEWAY_ACTION_CENSUS } from './gateway-action-census';

export const NYC_AUDIT_CAN_EXECUTE = false as const;
export const NYC_AUDIT_DATE = '2027-01-02' as const;

/* The only labels an NYC camera/traffic surface may carry here.
 * LIVE and CONNECTED are deliberately absent for cameras. */
export type NycTruthLabel =
  | 'BLOCKED_AGREEMENT_UNSIGNED'
  | 'BLOCKED_APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
  | 'CONNECTION_TESTED_DATED_NOT_LIVE'
  | 'KEYLESS_URL_CONFIGURED_UNTESTED'
  | 'NOT_CONNECTED'
  | 'ABSENT_FROM_REGISTRY';

export interface NycTruthRow {
  id: string;
  surface: string;
  /** What the audited code currently claims, verbatim where short. */
  claimed: string;
  truth: NycTruthLabel;
  canIngest: boolean;
  doNotReapply: boolean;
  evidence: string;
  nextStep: string;
}

const approval = (id: string) => CAMERA_TRAFFIC_APPROVALS.find((r) => r.id === id);
const earth = (name: string) => EARTH_PROVIDERS.find((p) => p.provider === name);
const ccc = (id: string) => CONNECTION_SEED.find((r) => r.id === id);
const bronxDash = dashboard(BRONX);
const dashRow = (id: string) => bronxDash.find((r) => r.id === id);
const bronxLayers = endpointMap(BRONX);
const layerRow = (id: string) => bronxLayers.find((r) => r.layer === id);
const nycCensus = GATEWAY_ACTION_CENSUS.find((f) => f.family === 'nyc');
const nycdotApproval = approval('nycdot-cameras');
const ny511Approval = approval('511ny');
const nycOpenApproval = approval('nyc-open-data');
const ny511Earth = earth('511NY');
const nycOpenEarth = earth('NYC Open Data (Socrata)');
const nycdotCcc = ccc('nycdot-cameras');

export const NYC_TRUTH_ROWS: NycTruthRow[] = [
  { id: 'nycdot-cameras', surface: 'NYCDOT cameras (all registries)',
    claimed: `guardian ${nycdotApproval?.approval}; CCC ${nycdotCcc?.status}`,
    truth: 'BLOCKED_AGREEMENT_UNSIGNED', canIngest: false, doNotReapply: false,
    evidence: 'src/guardian-approvals.ts CAMERA_TRAFFIC_APPROVALS[nycdot-cameras] datedAt 2026-12-18 canIngest false, cameras.nyc BLOCKED_AGREEMENT 403; src/connection-control-center.ts CONNECTION_SEED[nycdot-cameras] DISCONNECTED',
    nextStep: 'Wait for signed data-sharing agreement; reachability (2026-12-18) is not rights, never label LIVE.' },
  { id: '511ny-cameras', surface: '511NY cameras + traffic (all registries)',
    claimed: `guardian ${ny511Approval?.approval}; earth ${ny511Earth?.status}; GI coverage KEY_REQUIRED`,
    truth: 'BLOCKED_APPLICATION_SUBMITTED_DO_NOT_REAPPLY', canIngest: false, doNotReapply: true,
    evidence: 'src/guardian-approvals.ts CAMERA_TRAFFIC_APPROVALS[511ny] doNotReapply true canIngest false; src/earth-provider-registry.ts EARTH_PROVIDERS[511NY] APPROVAL_REQUIRED "application submitted — do not re-apply"; src/global-intelligence.ts COVERAGE[0] "511NY KEY_REQUIRED"',
    nextStep: 'DO NOT re-apply. Wait for approval email; key then to proxy/secure store only, never chat/frontend.' },
  { id: 'bronx-gi-cameras', surface: 'GI Bronx dashboard traffic/cameras/livecams categories',
    claimed: `traffic=${dashRow('traffic')?.status} cameras=${dashRow('cameras')?.status} livecams=${dashRow('livecams')?.status}`,
    truth: 'BLOCKED_APPLICATION_SUBMITTED_DO_NOT_REAPPLY', canIngest: false, doNotReapply: true,
    evidence: 'src/global-intelligence.ts dashboard() maps traffic/cameras/livecams all to live-local "cameras" layer; src/live-local-dashboard.ts endpointMap() marks any non-null cameraUrl CONNECTED (auth REGISTRY never downgrades)',
    nextStep: 'Owner/integrator fix in shared files (not this lane): gate NY camera layer on guardian approval; render BLOCKED, never CONNECTED/LIVE.' },
  { id: 'bronx-lld-camera-url', surface: 'Live-local NY camera registry URL',
    claimed: `cameraUrl(BRONX)=${cameraUrl(BRONX)} status=${layerRow('cameras')?.status}`,
    truth: 'BLOCKED_APPLICATION_SUBMITTED_DO_NOT_REAPPLY', canIngest: false, doNotReapply: true,
    evidence: 'src/live-local-dashboard.ts CAMERA_REGISTRY NY->IBI511 https://511ny.org, cameraUrl() builds /map/mapIcons/Cameras unconditionally, no approval check',
    nextStep: 'Do not fetch/display that URL as a feed until 511NY approval lands; URL existence is not a connection.' },
  { id: 'nyc-socrata-gateway', surface: 'NYC Open Data via gateway nyc.socrata',
    claimed: `census actions=${nycCensus?.actions.join(',')} handler=${nycCensus?.handler}`,
    truth: 'CONNECTION_TESTED_DATED_NOT_LIVE', canIngest: false, doNotReapply: false,
    evidence: 'src/gateway-action-census.ts GATEWAY_ACTION_CENSUS[nyc] extraSteps CONNECTION_TESTED 2026-12-27 ~08:35 EST Deploy Preview, not LIVE/STAR-authorized, licence per dataset unstated=hold; src/api-full-hookup-matrix.ts nyc row same dated basis',
    nextStep: 'Recheck dated before relying; per-dataset licence gate still applies. Dated tested is never LIVE.' },
  { id: 'bronx-civic311', surface: 'GI/LLD Bronx 311 (civic311 layer)',
    claimed: `status=${layerRow('civic311')?.status} url=${layerRow('civic311')?.url}`,
    truth: 'KEYLESS_URL_CONFIGURED_UNTESTED', canIngest: false, doNotReapply: false,
    evidence: 'src/live-local-dashboard.ts CIVIC_REGISTRY NY names -> data.cityofnewyork.us/resource/erm2-nwe9.json direct, endpointMap CONNECTED with no dated probe in-module and no nyc.socrata gateway/licence gate',
    nextStep: 'Route through nyc.socrata gateway seam or record a dated probe + dataset licence before claiming CONNECTED.' },
  { id: 'nyc-open-data-registries', surface: 'NYC Open Data in guardian + earth registries',
    claimed: `guardian ${nycOpenApproval?.approval}; earth ${nycOpenEarth?.status}`,
    truth: 'CONNECTION_TESTED_DATED_NOT_LIVE', canIngest: false, doNotReapply: false,
    evidence: 'src/guardian-approvals.ts CAMERA_TRAFFIC_APPROVALS[nyc-open-data] NOT_CONNECTED "no dataset wired or measured yet"; src/earth-provider-registry.ts EARTH_PROVIDERS[NYC Open Data (Socrata)] NOT_CONNECTED layers traffic,cameras — both stale vs census nyc.socrata CONNECTION_TESTED 2026-12-27',
    nextStep: 'Integrator: update both rows to dated CONNECTION_TESTED (not LIVE); drop/qualify earth "cameras" layer so it cannot imply camera access.' },
  { id: '511ny-ccc', surface: '511NY in connection control center',
    claimed: ccc('511ny') ? `status=${ccc('511ny')?.status}` : 'no row',
    truth: 'ABSENT_FROM_REGISTRY', canIngest: false, doNotReapply: true,
    evidence: 'src/connection-control-center.ts CONNECTION_SEED has nycdot-cameras only; no 511ny and no nyc-open-data row (grep nyc = line 112 only)',
    nextStep: 'Integrator: add 511NY BLOCKED/do-not-reapply row (reason text, status NOT_CONNECTED per CCC vocabulary) and NYC Open Data dated row.' },
  { id: 'nycdot-earth-gi', surface: 'NYCDOT in earth registry + GI/LLD',
    claimed: earth('NYCDOT cameras') ? 'earth row present' : 'no earth row; LLD NY cameras route to 511NY only',
    truth: 'ABSENT_FROM_REGISTRY', canIngest: false, doNotReapply: false,
    evidence: 'src/earth-provider-registry.ts EARTH_PROVIDERS has 511NY + NYC Open Data, no NYCDOT; src/live-local-dashboard.ts CAMERA_REGISTRY single NY row (511NY), no NYCDOT adapter',
    nextStep: 'Integrator: add NYCDOT BLOCKED_AGREEMENT row to earth registry so the blocked agreement is visible on the globe surface too.' },
];

export interface NycDrift {
  id: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  drift: string;
  evidence: string;
}

export const NYC_REGISTRY_DRIFT: NycDrift[] = [
  { id: 'gi-cameras-connected', severity: 'HIGH',
    drift: 'Bronx GI dashboard claims traffic/cameras/livecams CONNECTED (3 categories, one layer) while guardian says both camera sources BLOCKED canIngest=false; scan() connected count is inflated by all three.',
    evidence: `src/global-intelligence.ts dashboard()/scan() + src/live-local-dashboard.ts endpointMap(); computed scan(BRONX)=${JSON.stringify(scan(BRONX))}` },
  { id: 'lld-camera-url-ungated', severity: 'HIGH',
    drift: 'cameraUrl() hands out a 511NY mapIcons URL for every NY place with no approval gate; endpointMap treats URL presence as CONNECTED. REGISTRY auth never downgrades (only KEY_REQUIRED does).',
    evidence: 'src/live-local-dashboard.ts CAMERA_REGISTRY/cameraUrl/endpointMap; CAMERA_REGISTRY refreshSec=60 also unused (cameras pollSec 0 -> null)' },
  { id: '511ny-label-spread', severity: 'MEDIUM',
    drift: 'Same 511NY block, four labels: guardian APPLICATION_SUBMITTED_DO_NOT_REAPPLY, earth APPROVAL_REQUIRED, GI coverage KEY_REQUIRED (understates: a key alone is not enough, approval is pending), CCC absent.',
    evidence: 'src/guardian-approvals.ts[511ny]; src/earth-provider-registry.ts[511NY]; src/global-intelligence.ts COVERAGE[0]; src/connection-control-center.ts (no row)' },
  { id: 'nycdot-label-spread', severity: 'MEDIUM',
    drift: 'NYCDOT: guardian BLOCKED_AGREEMENT_UNSIGNED/NOT_CONNECTED vs CCC DISCONNECTED (CCC vocabulary has no BLOCKED status, detail in reason) vs earth/GI/LLD absent. CCC row also defaults enabled=true and lastVerifiedAt=null, dropping the 2026-12-18 dated reachability.',
    evidence: 'src/guardian-approvals.ts[nycdot-cameras]; src/connection-control-center.ts CONNECTION_SEED[nycdot-cameras] + R() defaults enabled:true' },
  { id: 'nyc-open-data-stale', severity: 'MEDIUM',
    drift: 'Earth + guardian still say NYC Open Data NOT_CONNECTED / "no dataset wired or measured yet" although gateway nyc.socrata is wired and CONNECTION_TESTED 2026-12-27 (dated, not LIVE). Earth layers traffic,cameras additionally imply camera datasets.',
    evidence: 'src/earth-provider-registry.ts[NYC Open Data (Socrata)]; src/guardian-approvals.ts[nyc-open-data]; src/gateway-action-census.ts[nyc]; src/api-lane-b-keyless-db.ts nyc.socrata curl HTTP 200 2026-12-27' },
  { id: 'civic311-direct-bypass', severity: 'MEDIUM',
    drift: 'Bronx 311 is CONNECTED via a direct data.cityofnewyork.us erm2-nwe9 URL, bypassing the nyc.socrata gateway seam, its per-dataset licence gate, and any dated probe record in live-local-dashboard. civicUrl() fallback also returns a Socrata catalog URL for any unmatched town, so 311 is CONNECTED everywhere by construction.',
    evidence: 'src/live-local-dashboard.ts CIVIC_REGISTRY/civicUrl/endpointMap' },
  { id: 'gi-truth-vocabulary', severity: 'LOW',
    drift: `GI TRUTH=[${TRUTH.join(',')}] contains neither CONNECTED (which dashboard() actually emits) nor BLOCKED (which cameras need); category status is an untyped string.`,
    evidence: 'src/global-intelligence.ts TRUTH + Category.status:string + dashboard()' },
  { id: 'truncated-strings', severity: 'LOW',
    drift: 'Literal ellipsis-truncated copy ships in source: GI COVERAGE/PILOT notes end "O…"/"quake…", CCC nycdot needsTap "NYC DOT data agreement before any" and reason "BLOCKED_AGREEMENT: gateway" are cut off mid-thought.',
    evidence: `src/global-intelligence.ts COVERAGE[0].sources="${COVERAGE[0].sources}" PILOT.note="${PILOT.note}"; src/connection-control-center.ts[nycdot-cameras]` },
];

export function nycRegistryAuditCounts() {
  const byTruth = (t: NycTruthLabel) => NYC_TRUTH_ROWS.filter((r) => r.truth === t).length;
  return {
    truthRows: NYC_TRUTH_ROWS.length,
    blockedAgreement: byTruth('BLOCKED_AGREEMENT_UNSIGNED'),
    blockedSubmittedDoNotReapply: byTruth('BLOCKED_APPLICATION_SUBMITTED_DO_NOT_REAPPLY'),
    connectionTestedDatedNotLive: byTruth('CONNECTION_TESTED_DATED_NOT_LIVE'),
    keylessConfiguredUntested: byTruth('KEYLESS_URL_CONFIGURED_UNTESTED'),
    absentFromRegistry: byTruth('ABSENT_FROM_REGISTRY'),
    canIngest: NYC_TRUTH_ROWS.filter((r) => r.canIngest).length,
    doNotReapply: NYC_TRUTH_ROWS.filter((r) => r.doNotReapply).length,
    drift: NYC_REGISTRY_DRIFT.length,
    driftHigh: NYC_REGISTRY_DRIFT.filter((d) => d.severity === 'HIGH').length,
    driftMedium: NYC_REGISTRY_DRIFT.filter((d) => d.severity === 'MEDIUM').length,
    driftLow: NYC_REGISTRY_DRIFT.filter((d) => d.severity === 'LOW').length,
    bronxDashboardCategories: bronxDash.length,
    bronxCameraCategoriesConnected: bronxDash
      .filter((r) => r.layer === 'cameras' && r.status === 'CONNECTED').length,
    bronxScanConnected: scan(BRONX).connected,
    cameraRegistryRows: CAMERA_REGISTRY.length,
    coverageBronx: coverage(BRONX),
    canExecute: NYC_AUDIT_CAN_EXECUTE,
  };
}

/* Validator: audit-internal consistency + re-derivation from the
 * live registries. If a shared file is fixed, the matching check
 * fails here on purpose so the audit is updated, not silently stale. */
export function nycRegistryAuditProblems(): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const r of NYC_TRUTH_ROWS) {
    if (ids.has(r.id)) p.push(`duplicate truth row ${r.id}`);
    ids.add(r.id);
    if (!r.evidence.trim() || !r.nextStep.trim()) p.push(`${r.id}: missing evidence/nextStep`);
    if (/camera/i.test(r.surface) && (r.truth as string) === 'LIVE')
      p.push(`${r.id}: camera truth must never be LIVE`);
    if (r.canIngest) p.push(`${r.id}: no NYC row in this audit may ingest yet`);
  }
  const driftIds = new Set<string>();
  for (const d of NYC_REGISTRY_DRIFT) {
    if (driftIds.has(d.id)) p.push(`duplicate drift ${d.id}`);
    driftIds.add(d.id);
    if (!d.evidence.trim()) p.push(`${d.id}: drift missing file evidence`);
  }
  if (nycdotApproval?.approval !== 'BLOCKED_AGREEMENT_UNSIGNED' || nycdotApproval.canIngest)
    p.push('stale: guardian NYCDOT no longer BLOCKED_AGREEMENT_UNSIGNED/canIngest=false');
  if (ny511Approval?.approval !== 'APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
    || !ny511Approval.doNotReapply || ny511Approval.canIngest)
    p.push('stale: guardian 511NY no longer submitted/do-not-reapply/canIngest=false');
  if (ny511Earth?.status !== 'APPROVAL_REQUIRED')
    p.push('stale: earth 511NY no longer APPROVAL_REQUIRED');
  if (nycOpenEarth?.status !== 'NOT_CONNECTED' || nycOpenApproval?.approval !== 'NOT_CONNECTED')
    p.push('stale: NYC Open Data registry rows changed; re-audit drift nyc-open-data-stale');
  if (!nycCensus?.actions.includes('nyc.socrata')
    || !nycCensus.extraSteps.some((s) => /CONNECTION_TESTED 2026-12-27/.test(s)))
    p.push('stale: census nyc.socrata dated CONNECTION_TESTED record changed');
  if (dashRow('cameras')?.status !== 'CONNECTED')
    p.push('stale: GI Bronx cameras no longer CONNECTED; re-audit drift gi-cameras-connected');
  if (layerRow('cameras')?.status !== 'CONNECTED' || !cameraUrl(BRONX)?.includes('511ny.org'))
    p.push('stale: live-local NY camera URL/status changed; re-audit drift lld-camera-url-ungated');
  if (nycdotCcc?.status !== 'DISCONNECTED')
    p.push('stale: CCC nycdot row changed; re-audit drift nycdot-label-spread');
  if (ccc('511ny') || ccc('nyc-open-data'))
    p.push('stale: CCC gained 511NY/NYC Open Data row; re-audit truth row 511ny-ccc');
  if (!/511NY KEY_REQUIRED/.test(coverage(BRONX)))
    p.push('stale: GI Bronx coverage no longer says 511NY KEY_REQUIRED');
  if (PILOT.place !== BRONX) p.push('stale: GI PILOT place is no longer BRONX');
  return p;
}

export function nycRegistryAuditCanExecute(): false { return false; }
