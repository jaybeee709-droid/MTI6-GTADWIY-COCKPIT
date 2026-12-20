/* Infrastructure candidates — CesiumJS / Temporal / Earth View /
 * Mappls EarthView / InterServer, placed smartly in the existing
 * architecture. Catalog + prototype seam only: nothing installed,
 * deployed, purchased or connected. Cesium (Apache-2.0 library) is
 * the proposed Ultra-HD globe renderer; imagery/ion is a separate
 * licensed service, NOT_CONNECTED until the owner connects it.
 * Temporal is evaluated locally first — never two workflow engines.
 * InterServer is paid (published $3/slice, no free trial, card
 * acceptance unverified) — owner tap only. CAN_EXECUTE=false. */
export const INFRA_CANDIDATES_CAN_EXECUTE = false as const;

export type CandidateStatus =
  | 'PROTOTYPE_SEAM' | 'EVALUATE_LOCAL' | 'REFERENCE_KEYLESS'
  | 'OPTIONAL_LOW' | 'OWNER_GATED_PAID';
export interface InfraCandidate {
  id: string; name: string; role: string; priority: string;
  status: CandidateStatus; access: string; budget: string;
  fallback: string; next: string;
}
/* Rows: id|name|role|priority|status|access|budget|fallback|next */
const ROWS = [
 'cesiumjs|🌐 CesiumJS|Proposed primary 3D Ultra-HD globe renderer, all map screens|HIGHEST|PROTOTYPE_SEAM|Library Apache-2.0 free; ion imagery separate, community=noncommercial only|Imagery tile requests + licensing quota|Existing globe + keyless Esri/OSM tiles, then NO_DATA|Prototype seam here; owner connects licensed imagery later',
 'temporal|⭐ Temporal|STAR mission scheduling, checkpoints, recovery|HIGH|EVALUATE_LOCAL|Local dev server free; cloud/self-host owner decision|Workflow operations + storage|Existing mission queue + failover sim, then NO_DATA|Test locally vs lightweight queue; one workflow engine only',
 'earth-view|🛰️ Earth View (NASA)|Satellite imagery + environmental reference|HIGH|REFERENCE_KEYLESS|NASA GIBS keyless, attribution required; Blue Marble static composite, never live|Imagery freshness + source timestamps|Existing keyless feeds (EONET/USGS/NOAA), then NO_DATA|Catalog layers/timelines; never replace cockpit architecture',
 'mappls-earthview|🗺️ Mappls EarthView|Optional embeddable geographic viewer|LOW|OPTIONAL_LOW|Invite-only beta, key after approval, pricing unpublished, logo attribution mandatory|Embed quota UNKNOWN|Cesium seam / existing globe, then NO_DATA|Reference only until terms verified',
 'interserver|🖥️ InterServer VPS|Future persistent STAR/bot compute|MEDIUM|OWNER_GATED_PAID|Paid, no free trial/money-back; Cash App card acceptance unverified|Fixed monthly hosting + extras|Railway/Render existing slots, then NO_DATA|1 slice probe, 2 workers, 4 Temporal core; owner buys after measuring, never auto',
];
export const INFRA_CANDIDATES: InfraCandidate[] = ROWS.map(r => {
  const [id, name, role, priority, status, access, budget, fallback, next] = r.split('|');
  return { id, name, role, priority, status: status as CandidateStatus, access, budget, fallback, next };
});
export const candidateById = (id: string): InfraCandidate | null =>
  INFRA_CANDIDATES.find(c => c.id === id) ?? null;
export const searchCandidates = (q: string): InfraCandidate[] => {
  const s = q.trim().toLowerCase();
  return s ? INFRA_CANDIDATES.filter(c =>
    `${c.name} ${c.role} ${c.status}`.toLowerCase().includes(s)) : INFRA_CANDIDATES;
};

/* Temporal workflow families (design only, none running). */
export const TEMPORAL_WORKFLOWS = [
  'STAR command missions', 'Tribe worker assignments', 'Geographic research',
  'Provider discovery', 'API quota monitoring', 'Failed-task recovery',
  'Worker reassignment', 'Data verification', 'Scheduled World Engine updates',
  'Infrastructure health checks',
] as const;

/* Cesium globe modes over the one shared Ultra-HD Earth. */
export const CESIUM_GLOBE_MODES = [
  'Orbital Earth', 'Satellite', 'Terrain', 'City', 'Drone',
  'Intelligence', 'Crypto', 'Earnings', 'Free Roam',
] as const;

/* Earth View satellite-intelligence catalog entries. */
export const EARTH_VIEW_LAYERS = [
  'NASA imagery', 'MODIS', 'VIIRS', 'Image timelines', 'Historical comparison',
  'Environmental overlays', 'Earthquake overlays', 'Source timestamps',
] as const;

/* InterServer published slices (base price, checkout total unverified)
 * and proposed VPS roles — roles, not purchases. */
export const INTERSERVER_SLICES = [
  { slices: 1, ramGb: 2, ssdGb: 40, usdMonth: 3 },
  { slices: 2, ramGb: 4, ssdGb: 80, usdMonth: 6 },
  { slices: 4, ramGb: 8, ssdGb: 160, usdMonth: 12 },
  { slices: 8, ramGb: 16, ssdGb: 320, usdMonth: 24 },
] as const;
export const VPS_ASSIGNMENTS = [
  'VPS 1 — STAR command gateway', 'VPS 2 — Database + World Engine',
  'VPS 3 — Bot workers + mission scheduling', 'Backup VPS — independent emergency processing',
] as const;

/* Roadmap order: seam first, purchases last, owner tap each gate. */
export const INFRA_ROADMAP = [
  '1 CesiumJS prototype seam (existing Globe untouched)',
  '2 Geographic provider + quota registry (NASA/Overture/OSM/licensed)',
  '3 STAR mission persistence (Temporal local vs lightweight queue)',
  '4 Provider failover + recovery (missions survive interruptions)',
  '5 Independent VPS evaluation (InterServer only after measuring)',
  '6 GTADWIY Free Roam on the geographic foundation',
] as const;

export const INFRA_CANDIDATE_RULES = [
  'Catalog/seam only — nothing installed, deployed, purchased or connected',
  'Cesium library ≠ Cesium ion imagery: separate license and quota',
  'Satellite imagery is dated, never live footage; freshness labelled',
  'Temporal needs durable storage + workers; one workflow engine only',
  'Another account on one provider is not disaster recovery',
  'Quota Governor conserves before limits; exhausted = degraded, honest',
  'Paid/keyed steps are owner tap only; CAN_EXECUTE=false',
 'Documented fallback is not wired fallback; usage UNKNOWN until metered',
] as const;

/* Cesium prototype seam. The library is NOT a dependency: loading is
 * attempted only when the owner enables it AND a build actually
 * bundles it. Any failure is honest NOT_CONNECTED, never a fake
 * globe. Specifier is indirect so the bundler never resolves it. */
export interface CesiumSeamResult { status: 'NOT_CONNECTED' | 'LOADED'; detail: string }
export async function loadCesiumPrototype(ownerEnabled: boolean): Promise<CesiumSeamResult> {
  if (!ownerEnabled)
    return { status: 'NOT_CONNECTED', detail: 'Owner has not enabled the Cesium prototype; existing globe stays primary' };
  try {
    const specifier = 'cesium';
    const mod = await import(/* @vite-ignore */ specifier) as Record<string, unknown>;
    return typeof mod.Viewer === 'function'
      ? { status: 'LOADED', detail: 'Cesium module present; imagery still needs licensed provider' }
      : { status: 'NOT_CONNECTED', detail: 'Cesium module present without Viewer — NO_DATA' };
  } catch {
    return { status: 'NOT_CONNECTED', detail: 'Cesium not bundled in this build — prototype seam only, NO_DATA' };
  }
}

export const infraCandidateCounts = () => ({
  candidates: INFRA_CANDIDATES.length,
  connected: 0,
  workflows: TEMPORAL_WORKFLOWS.length,
  globeModes: CESIUM_GLOBE_MODES.length,
  earthLayers: EARTH_VIEW_LAYERS.length,
  vpsRoles: VPS_ASSIGNMENTS.length,
  roadmapSteps: INFRA_ROADMAP.length,
});
