/* Infrastructure candidates — CesiumJS (+ satellite intelligence
 * features) / InterServer, placed smartly in the existing
 * architecture. Owner ruling Dec 20: no extra workflow-engine or
 * satellite-app candidate — CesiumJS only, satellite features kept
 * in-app. Catalog + prototype seam only: nothing installed,
 * deployed, purchased or connected. Cesium (Apache-2.0 library) is
 * the proposed Ultra-HD globe renderer; imagery/ion is a separate
 * licensed service, NOT_CONNECTED until the owner connects it.
 * InterServer is paid (published $3/slice, no free trial, card
 * acceptance unverified) — owner tap only. CAN_EXECUTE=false. */
export const INFRA_CANDIDATES_CAN_EXECUTE = false as const;

export type CandidateStatus =
  | 'PROTOTYPE_SEAM' | 'OWNER_GATED_PAID';
export interface InfraCandidate {
  id: string; name: string; role: string; priority: string;
  status: CandidateStatus; access: string; budget: string;
  fallback: string; next: string;
}
/* Rows: id|name|role|priority|status|access|budget|fallback|next */
const ROWS = [
 'cesiumjs|🌐 CesiumJS|Primary 3D Ultra-HD globe, all screens|HIGHEST|PROTOTYPE_SEAM|Apache-2.0 library; ion imagery separate, noncommercial|Tile/licensing quota|Globe + keyless tiles, then NO_DATA|Seam here; owner connects imagery later',
 'interserver|🖥️ InterServer VPS|Persistent STAR/bot compute|MEDIUM|OWNER_GATED_PAID|Paid, no free trial; card unverified|Monthly hosting|Existing slots, then NO_DATA|1 probe, 2 workers, 4 core; owner buys, never auto',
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

/* Cesium globe modes over the one shared Ultra-HD Earth. */
export const CESIUM_GLOBE_MODES = [
  'Orbital Earth', 'Satellite', 'Terrain', 'City', 'Drone',
  'Intelligence', 'Crypto', 'Earnings', 'Free Roam',
] as const;

/* Satellite intelligence features (catalogued from satellite apps,
 * kept in-app — no satellite-app candidate). Rows:
 * id|label|placement|truth. Placement = where it sits in MTI6;
 * truth = honest backing today, never claimed live/connected. */
const SAT_ROWS = [
 'nasa-gibs|🛰️ NASA GIBS imagery|Earth imagery|KEYLESS_REFERENCE',
 'modis|🌍 MODIS daily imagery|Earth satellite card|KEYLESS_REFERENCE',
 'viirs|🌃 VIIRS day/night lights|Night mode + card|KEYLESS_REFERENCE',
 'blue-marble|🔵 Blue Marble base|Orbital backdrop|STATIC_COMPOSITE',
 'timelines|🕰️ Image timelines + date picker|Card date control|NOT_CONNECTED',
 'historical|↔️ Historical before/after compare|Card compare slider|NOT_CONNECTED',
 'environment|🌫️ Environmental overlays|Weather/alerts|EXISTING_FEEDS',
 'earthquakes|🌐 Earthquake overlays|Alerts + USGS feed|EXISTING_FEEDS',
 'regional|🔎 Regional satellite analysis|Inspection window|NOT_CONNECTED',
 'freshness|🏷️ Source timestamps + freshness|Imagery labels|LOCAL_RULE',
 'opacity|🎚️ Layer opacity + attribution|Layers strip|LOCAL_RULE',
 'sentinel-landsat|🛰️ Sentinel / Landsat / NOAA GOES|Card provider list|NOT_CONNECTED',
];
export interface SatelliteFeature { id: string; label: string; placement: string; truth: string }
export const SATELLITE_INTELLIGENCE_FEATURES: SatelliteFeature[] =
  SAT_ROWS.map(r => { const [id, label, placement, truth] = r.split('|');
    return { id, label, placement, truth }; });

/* InterServer published slices (base price, checkout total unverified)
 * and proposed VPS roles — roles, not purchases. */
export const INTERSERVER_SLICES = [
  { slices: 1, ramGb: 2, ssdGb: 40, usdMonth: 3 },
  { slices: 2, ramGb: 4, ssdGb: 80, usdMonth: 6 },
  { slices: 4, ramGb: 8, ssdGb: 160, usdMonth: 12 },
  { slices: 8, ramGb: 16, ssdGb: 320, usdMonth: 24 },
] as const;
export const VPS_ASSIGNMENTS = [
  'VPS 1 — STAR gateway', 'VPS 2 — DB + World Engine',
  'VPS 3 — Workers + missions', 'Backup VPS — emergency',
] as const;

/* Roadmap order: seam first, purchases last, owner tap each gate. */
export const INFRA_ROADMAP = [
  '1 CesiumJS prototype seam',
  '2 Geo provider + quota registry',
  '3 STAR mission persistence + failover',
  '4 Provider failover + recovery',
  '5 VPS evaluation after measuring',
  '6 Free Roam on geo foundation',
] as const;

export const INFRA_CANDIDATE_RULES = [
  '',
  'Cesium library ≠ ion imagery quota',
  'Imagery dated, never live footage',
  'Satellite features stay in-app',
  'Extra account ≠ disaster recovery',
  '',
  'Paid/keyed = owner tap; CAN_EXECUTE=false',
 '',
] as const;

/* Cesium prototype seam. The library is NOT a dependency: loading is
 * attempted only when the owner enables it AND a build actually
 * bundles it. Any failure is honest NOT_CONNECTED, never a fake
 * globe. Specifier is indirect so the bundler never resolves it. */
export interface CesiumSeamResult { status: 'NOT_CONNECTED' | 'LOADED'; detail: string }
export async function loadCesiumPrototype(ownerEnabled: boolean): Promise<CesiumSeamResult> {
  if (!ownerEnabled)
    return { status: 'NOT_CONNECTED', detail: 'Not enabled; globe stays primary' };
  try {
    const specifier = 'cesium';
    const mod = await import(/* @vite-ignore */ specifier) as Record<string, unknown>;
    return typeof mod.Viewer === 'function'
      ? { status: 'LOADED', detail: 'Module present; imagery needs provider' }
      : { status: 'NOT_CONNECTED', detail: 'No Viewer — NO_DATA' };
  } catch {
    return { status: 'NOT_CONNECTED', detail: 'Not bundled — seam only, NO_DATA' };
  }
}

export const infraCandidateCounts = () => ({
  candidates: INFRA_CANDIDATES.length,
  connected: 0,
  globeModes: CESIUM_GLOBE_MODES.length,
  satelliteFeatures: SATELLITE_INTELLIGENCE_FEATURES.length,
  vpsRoles: VPS_ASSIGNMENTS.length,
  roadmapSteps: INFRA_ROADMAP.length,
});
