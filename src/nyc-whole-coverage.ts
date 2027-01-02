/* Lane E whole-NYC coverage (2027-01-02). One catalog node per
 * borough + Harlem (Manhattan neighbourhood, not a sixth borough),
 * every count DERIVED from repo sources joined below — nothing
 * invented, no shared-file edits, nothing fetched or wired:
 *  - REAL_PHOTO_PACK (src/real-photo-pack.ts) by area prefix;
 *  - LIVE_STREAMS (src/worlds/WorldGlobe-streams-data.ts) place
 *    'New York, USA', assigned to nearest node centroid;
 *  - town rows: src/town-end-to-end-bronx.ts (Bronx),
 *    src/town-batch-ny-metro.ts (Queens/Brooklyn/Manhattan/Harlem),
 *    src/town-batch2-20261231.ts (Staten Island);
 *  - places: NYC_PINS (src/world-engine-free-roam.ts) by borough;
 *  - cameras: CAMERA_TRAFFIC_APPROVALS (src/guardian-approvals.ts)
 *    NYCDOT + 511NY — BLOCKED, never LIVE, ingest 0;
 *  - transit: src/mta-arrivals.ts feed ids + bus tap-queue row —
 *    PREDICTED only, never positions, never LIVE;
 *  - radio: DISPATCHER_RADIO (src/dispatcher-radio.ts) NYC rows,
 *    citywide catalog, per-borough split UNKNOWN.
 * Centroid = mean of the node's catalogued REAL_PHOTO_PACK
 * coordinates, labelled catalog-derived with its sample size; it
 * is NOT an official borough centroid. Harlem has no pack photo
 * area, so its centroid is UNKNOWN (gap), never guessed.
 * Catalog counts are counts of repo rows, never real-world totals;
 * unmeasured real-world counts stay UNKNOWN, never zero.
 * Execution DISABLED. */
import { REAL_PHOTO_PACK } from './real-photo-pack.ts';
import { LIVE_STREAMS } from './worlds/WorldGlobe-streams-data.ts';
import { TOWN_BATCH_DEFS, TOWN_BATCH_NY_METRO } from './town-batch-ny-metro.ts';
import {
  TOWN_BRONX_ENTERABLE, TOWN_BRONX_EXTERIOR, TOWN_BRONX_PLATFORMS,
} from './town-end-to-end-bronx.ts';
import { TOWN_BATCH2, TOWN_BATCH2_DEFS } from './town-batch2-20261231.ts';
import { NYC_PINS } from './world-engine-free-roam.ts';
import { CAMERA_TRAFFIC_APPROVALS } from './guardian-approvals.ts';
/* src/mta-arrivals.ts is NOT runtime-imported: it uses TS
 * parameter properties node type-stripping cannot parse and this
 * worktree has no node_modules/esbuild (Lane B bundles its test).
 * The three values below mirror it verbatim and the test
 * cross-checks them against that file's text, so drift fails. */
const MTA_GTFS_RT_FEED_IDS = [
  'subway-1234567', 'subway-ace', 'subway-bdfm', 'subway-g',
  'subway-jz', 'subway-nqrw', 'subway-l', 'subway-si',
  'lirr', 'metro-north',
] as const;
const MTA_ARRIVALS_TEMPORAL = 'PREDICTED' as const;
const MTA_BUS_TAP_QUEUE_ROW = { state: 'FADED', wired: false } as const;
import { DISPATCHER_RADIO } from './dispatcher-radio.ts';

export const NYC_WHOLE_COVERAGE_EXECUTION = 'DISABLED' as const;
export const nycWholeCoverageCanExecute = (): false => false;
export const NYC_WHOLE_COVERAGE_DATE = '2027-01-02' as const;

export type NycNodeId =
  | 'bronx' | 'queens' | 'brooklyn' | 'manhattan' | 'harlem'
  | 'staten-island';
export type CoverageState = 'CATALOG' | 'FADED' | 'GAP' | 'BLOCKED';
export type CoverageDomain =
  | 'places' | 'enterable' | 'exterior' | 'property' | 'radio'
  | 'weather' | 'cameras' | 'transit';

const NODE_DEFS: {
  id: NycNodeId; name: string;
  kind: 'borough' | 'neighbourhood'; parent: NycNodeId | null;
  townSource: string;
}[] = [
  { id: 'bronx', name: 'Bronx', kind: 'borough', parent: null, townSource: 'src/town-end-to-end-bronx.ts' },
  { id: 'queens', name: 'Queens', kind: 'borough', parent: null, townSource: 'src/town-batch-ny-metro.ts' },
  { id: 'brooklyn', name: 'Brooklyn', kind: 'borough', parent: null, townSource: 'src/town-batch-ny-metro.ts' },
  { id: 'manhattan', name: 'Manhattan', kind: 'borough', parent: null, townSource: 'src/town-batch-ny-metro.ts' },
  { id: 'harlem', name: 'Harlem', kind: 'neighbourhood', parent: 'manhattan', townSource: 'src/town-batch-ny-metro.ts' },
  { id: 'staten-island', name: 'Staten Island', kind: 'borough', parent: null, townSource: 'src/town-batch2-20261231.ts' },
];

/* Town-pattern rows per node, from whichever batch defines it. */
function townRows(id: NycNodeId) {
  if (id === 'bronx') return {
    enterable: TOWN_BRONX_ENTERABLE.length,
    exterior: TOWN_BRONX_EXTERIOR.length,
    platforms: TOWN_BRONX_PLATFORMS.length,
    verified: TOWN_BRONX_ENTERABLE
      .filter((r) => r.patternLabel === 'VERIFIED').length,
  };
  const t = id === 'staten-island'
    ? TOWN_BATCH2.find((x) => x.id === id)
    : TOWN_BATCH_NY_METRO.find((x) => x.id === id);
  if (!t) return null;
  return {
    enterable: t.enterable.length, exterior: t.exterior.length,
    platforms: t.platforms.length,
    verified: t.enterable.filter((r) => r.patternLabel === 'VERIFIED').length,
  };
}

const photosOf = (name: string) => REAL_PHOTO_PACK
  .filter((p) => p.area.split(' — ')[0] === name);
const pinsOf = (name: string) => NYC_PINS.filter((p) => p.borough === name);
const radioNyc = DISPATCHER_RADIO.flatMap((c) => c.rows)
  .filter((r) => /New York|NYC/.test(r.place));
const nycdot = CAMERA_TRAFFIC_APPROVALS.find((r) => r.id === 'nycdot-cameras');
const ny511 = CAMERA_TRAFFIC_APPROVALS.find((r) => r.id === '511ny');
const nycStreams = LIVE_STREAMS.filter((s) => s.place === 'New York, USA');

const haversineKm = (aLat: number, aLon: number, bLat: number, bLon: number) => {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad, dLon = (bLon - aLon) * rad;
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};

export interface NycNode {
  id: NycNodeId; name: string;
  kind: 'borough' | 'neighbourhood'; parent: NycNodeId | null;
  /** From the town-batch def; Bronx file names no county. */
  county: string; state: 'New York'; country: 'USA';
  pickerPath: string[];
  centroid: {
    lat: number; lon: number; assignedBy: 'catalog';
    method: string; sampleSize: number;
  } | null;
  centroidState: 'CATALOG_DERIVED' | 'UNKNOWN_GAP';
  counts: {
    photosCatalog: number; photosWithCoords: number;
    photoCoordGaps: number; pinsCatalog: number;
    streamsNear: { id: string; title: string; kmFromCentroid: number }[];
    enterableCategories: number; exteriorCategories: number;
    propertyPlatforms: number; enterableVerified: number;
    townRealWorldCounts: 'UNKNOWN';
  };
  townSource: string;
  canExecute: false;
}

const baseNodes = NODE_DEFS.map((d) => {
  const photos = photosOf(d.name);
  const coorded = photos.filter((p) => p.lat !== null && p.lng !== null);
  const centroid = coorded.length ? {
    lat: coorded.reduce((s, p) => s + (p.lat as number), 0) / coorded.length,
    lon: coorded.reduce((s, p) => s + (p.lng as number), 0) / coorded.length,
    assignedBy: 'catalog' as const,
    method: `Mean of ${coorded.length} catalogued REAL_PHOTO_PACK coordinates with area prefix '${d.name}' — catalog-derived pin, NOT an official borough centroid.`,
    sampleSize: coorded.length,
  } : null;
  const town = townRows(d.id);
  return { d, photos, coorded, centroid, town };
});

export const NYC_NODES: NycNode[] = baseNodes.map(
  ({ d, photos, coorded, centroid, town }) => ({
    id: d.id, name: d.name, kind: d.kind, parent: d.parent,
    county: TOWN_BATCH_DEFS.find((x) => x.id === d.id)?.county
      ?? TOWN_BATCH2_DEFS.find((x) => x.id === d.id)?.county
      ?? 'UNKNOWN',
    state: 'New York', country: 'USA',
    pickerPath: d.parent
      ? ['USA', 'New York', 'Manhattan', d.name]
      : ['USA', 'New York', d.name],
    centroid,
    centroidState: centroid ? 'CATALOG_DERIVED' : 'UNKNOWN_GAP',
    counts: {
      photosCatalog: photos.length,
      photosWithCoords: coorded.length,
      photoCoordGaps: photos.length - coorded.length,
      pinsCatalog: pinsOf(d.name).length,
      /* Nearest catalog centroid wins; a stream near a node is a
       * catalog assignment, never a borough-boundary claim. */
      streamsNear: centroid ? nycStreams
        .filter((s) => baseNodes.every((o) => !o.centroid
          || haversineKm(s.lat, s.lon, centroid.lat, centroid.lon)
            <= haversineKm(s.lat, s.lon, o.centroid.lat, o.centroid.lon)))
        .map((s) => ({
          id: s.id, title: s.title,
          kmFromCentroid: Math.round(
            haversineKm(s.lat, s.lon, centroid.lat, centroid.lon) * 10) / 10,
        })) : [],
      enterableCategories: town?.enterable ?? 0,
      exteriorCategories: town?.exterior ?? 0,
      propertyPlatforms: town?.platforms ?? 0,
      enterableVerified: town?.verified ?? 0,
      townRealWorldCounts: 'UNKNOWN',
    },
    townSource: d.townSource,
    canExecute: false,
  }),
);

export interface CoverageRow {
  nodeId: NycNodeId; domain: CoverageDomain; state: CoverageState;
  /** Catalog rows derived from repo sources; null = UNKNOWN. */
  catalogCount: number | null;
  realWorldCount: 'UNKNOWN';
  sharedCitywide: boolean;
  evidence: string; nextStep: string; canExecute: false;
}

const row = (
  nodeId: NycNodeId, domain: CoverageDomain, state: CoverageState,
  catalogCount: number | null, sharedCitywide: boolean,
  evidence: string, nextStep: string,
): CoverageRow => ({
  nodeId, domain, state, catalogCount, realWorldCount: 'UNKNOWN',
  sharedCitywide, evidence, nextStep, canExecute: false,
});

export const NYC_COVERAGE_ROWS: CoverageRow[] = NYC_NODES.flatMap((n) => [
  row(n.id, 'places', n.counts.pinsCatalog > 0 ? 'CATALOG' : 'GAP',
    n.counts.pinsCatalog, false,
    `src/world-engine-free-roam.ts NYC_PINS borough='${n.name}': ${n.counts.pinsCatalog} pins; REAL_PHOTO_PACK area prefix '${n.name}': ${n.counts.photosCatalog} photos (${n.counts.photosWithCoords} with coords, ${n.counts.photoCoordGaps} coord gaps UNKNOWN).`,
    n.counts.pinsCatalog > 0
      ? 'Grow only from verified Commons/official sources with recorded coords; null coords stay UNKNOWN.'
      : 'No pin/photo catalogued for this node yet (Harlem gap pin gap-manhattan-harlem-125th in world-engine-free-roam); hunt a verified Commons photo with coords, never invent a pin.'),
  row(n.id, 'enterable', 'CATALOG', n.counts.enterableCategories, false,
    `${n.townSource}: ${n.counts.enterableCategories} enterable categories, town counts UNKNOWN, VERIFIED honestly ${n.counts.enterableVerified}.`,
    'Lawful public source hunt per category before any exact/VERIFIED claim; private/restricted stays NO_DATA.'),
  row(n.id, 'exterior', 'CATALOG', n.counts.exteriorCategories, false,
    `${n.townSource}: ${n.counts.exteriorCategories} exterior hunt categories, building counts UNKNOWN, floor plans RECONSTRUCTION-labelled when bot-built.`,
    'Official-link/lawful-facts hunt per category; no copied listing photos/plans.'),
  row(n.id, 'property', 'CATALOG', n.counts.propertyPlatforms, false,
    `${n.townSource}: ${n.counts.propertyPlatforms} US property platforms OFFICIAL_LINK_ONLY for ${n.name}; listings/prices UNKNOWN, nothing copied into MTI6.`,
    'Search happens on the official site after owner tap; prepare-only, no purchase/lease execution.'),
  row(n.id, 'radio', 'CATALOG', radioNyc.length, true,
    `src/dispatcher-radio.ts: ${radioNyc.length} NYC-place rows citywide (transit/fire-EMS/police/aviation/marine), shared by all nodes — NOT summed per borough; per-borough split UNKNOWN. Play on provider page only, never embedded, catalogued != LIVE.`,
    'Verify feed up/down + terms at tap time; encrypted/tactical rows stay BLOCKED_NEVER.'),
  row(n.id, 'weather', 'FADED', null, true,
    'No per-borough weather row in the joined sources; gateway weather leg is city-level catalog in src/api-full-hookup-matrix.ts (openweather row), no dated per-borough probe on record here — count UNKNOWN, weather never invented.',
    'Owner-tap/keyed or keyless leg plus a dated probe per node before any weather row brightens.'),
  row(n.id, 'cameras', 'BLOCKED', 0, true,
    `src/guardian-approvals.ts: NYCDOT ${nycdot?.approval} canIngest=${nycdot?.canIngest}; 511NY ${ny511?.approval} canIngest=${ny511?.canIngest} doNotReapply=${ny511?.doNotReapply}. Ingest 0, never LIVE/CONNECTED.`,
    'Wait for NYCDOT signed agreement / 511NY approval email; do NOT re-apply to 511NY; link-out only until rights recorded.'),
  row(n.id, 'transit', 'CATALOG', MTA_GTFS_RT_FEED_IDS.length, true,
    `src/mta-arrivals.ts: ${MTA_GTFS_RT_FEED_IDS.length} MTA GTFS-RT feed ids citywide, temporal ${MTA_ARRIVALS_TEMPORAL} only (arrivals predicted, vehicle positions dropped unread, never LIVE); per-borough arrival count UNKNOWN. MTA Bus ${MTA_BUS_TAP_QUEUE_ROW.state} tap-queue, inert.`,
    'Integrator surfaces gateway mta.gtfsRt bytes + dated probe before any board brightens; bus unlock is owner tap.'),
]);

export function nycWholeCoverageCounts() {
  const byState: Record<CoverageState, number> = {
    CATALOG: 0, FADED: 0, GAP: 0, BLOCKED: 0,
  };
  for (const r of NYC_COVERAGE_ROWS) byState[r.state]++;
  const sum = (f: (n: NycNode) => number) =>
    NYC_NODES.reduce((s, n) => s + f(n), 0);
  return {
    nodes: NYC_NODES.length,
    boroughs: NYC_NODES.filter((n) => n.kind === 'borough').length,
    neighbourhoods: NYC_NODES.filter((n) => n.kind === 'neighbourhood').length,
    centroidsCatalogDerived: NYC_NODES.filter((n) => n.centroid).length,
    centroidsUnknownGap: NYC_NODES
      .filter((n) => !n.centroid).map((n) => n.name),
    photosCatalog: sum((n) => n.counts.photosCatalog),
    photosWithCoords: sum((n) => n.counts.photosWithCoords),
    photoCoordGaps: sum((n) => n.counts.photoCoordGaps),
    pinsCatalog: sum((n) => n.counts.pinsCatalog),
    streamsNearAssigned: sum((n) => n.counts.streamsNear.length),
    coverageRows: NYC_COVERAGE_ROWS.length,
    rowsByState: byState,
    rowsByStateSum: Object.values(byState).reduce((s, v) => s + v, 0),
    radioCitywideRows: radioNyc.length,
    mtaFeedIds: MTA_GTFS_RT_FEED_IDS.length,
    cameraIngest: 0,
    execution: NYC_WHOLE_COVERAGE_EXECUTION,
  };
}

export function nycWholeCoverageProblems(): string[] {
  const out: string[] = [];
  const c = nycWholeCoverageCounts();
  if (c.nodes !== 6 || c.boroughs !== 5 || c.neighbourhoods !== 1)
    out.push('nodes must be 5 boroughs + Harlem neighbourhood');
  const harlem = NYC_NODES.find((n) => n.id === 'harlem');
  if (!harlem || harlem.kind !== 'neighbourhood' || harlem.parent !== 'manhattan')
    out.push('Harlem is a Manhattan neighbourhood row, not a borough');
  if (!harlem || harlem.centroid !== null
    || harlem.centroidState !== 'UNKNOWN_GAP')
    out.push('Harlem centroid must stay UNKNOWN/gap until a sourced coord lands');
  for (const n of NYC_NODES) {
    const photos = photosOf(n.name);
    const coorded = photos.filter((p) => p.lat !== null && p.lng !== null);
    if (n.counts.photosCatalog !== photos.length
      || n.counts.photosWithCoords !== coorded.length
      || n.counts.photoCoordGaps !== photos.length - coorded.length)
      out.push(`${n.id}: photo counts disagree with REAL_PHOTO_PACK`);
    if (n.counts.pinsCatalog !== pinsOf(n.name).length)
      out.push(`${n.id}: pin count disagrees with NYC_PINS`);
    if (coorded.length && !n.centroid)
      out.push(`${n.id}: catalogued coords exist, centroid must derive`);
    if (n.centroid) {
      const lat = coorded.reduce((s, p) => s + (p.lat as number), 0) / coorded.length;
      const lon = coorded.reduce((s, p) => s + (p.lng as number), 0) / coorded.length;
      if (Math.abs(n.centroid.lat - lat) > 1e-9
        || Math.abs(n.centroid.lon - lon) > 1e-9
        || n.centroid.sampleSize !== coorded.length
        || n.centroid.assignedBy !== 'catalog')
        out.push(`${n.id}: centroid must be the labelled catalog mean`);
    }
    const town = townRows(n.id);
    if (!town || n.counts.enterableCategories !== town.enterable
      || n.counts.exteriorCategories !== town.exterior
      || n.counts.propertyPlatforms !== town.platforms)
      out.push(`${n.id}: town rows disagree with ${n.townSource}`);
    if (n.counts.enterableVerified !== 0)
      out.push(`${n.id}: enterable VERIFIED must stay honestly 0 today`);
    if (n.counts.townRealWorldCounts !== 'UNKNOWN' || n.canExecute !== false)
      out.push(`${n.id}: real-world counts UNKNOWN, execution DISABLED`);
    const rows = NYC_COVERAGE_ROWS.filter((r) => r.nodeId === n.id);
    if (rows.length !== 8
      || new Set(rows.map((r) => r.domain)).size !== 8)
      out.push(`${n.id}: exactly 8 coverage domains required`);
  }
  /* Parts sum to wholes, against the sources themselves. */
  if (c.photosCatalog !== REAL_PHOTO_PACK.length)
    out.push('photo parts must sum to REAL_PHOTO_PACK total');
  if (c.photosWithCoords + c.photoCoordGaps !== c.photosCatalog)
    out.push('photo coord parts must sum to photo total');
  if (c.pinsCatalog !== NYC_PINS.length)
    out.push('pin parts must sum to NYC_PINS total');
  if (c.streamsNearAssigned !== nycStreams.length)
    out.push('every New York LIVE_STREAMS row assigned to exactly one nearest node');
  const streamIds = NYC_NODES.flatMap((n) => n.counts.streamsNear.map((s) => s.id));
  if (new Set(streamIds).size !== streamIds.length)
    out.push('stream assignment must not double-count');
  if (c.coverageRows !== 48 || c.rowsByStateSum !== c.coverageRows)
    out.push('coverage row state parts must sum to 48 (6 nodes x 8 domains)');
  for (const r of NYC_COVERAGE_ROWS) {
    if (r.realWorldCount !== 'UNKNOWN' || r.canExecute !== false
      || !r.evidence || !r.nextStep)
      out.push(`${r.nodeId}/${r.domain}: UNKNOWN real-world count + evidence required`);
    if (r.domain === 'cameras'
      && (r.state !== 'BLOCKED' || r.catalogCount !== 0))
      out.push(`${r.nodeId}: cameras BLOCKED NYCDOT/511, ingest 0, never LIVE`);
    if (r.domain === 'transit' && !r.evidence.includes('PREDICTED'))
      out.push(`${r.nodeId}: transit must stay PREDICTED-only`);
    if (r.sharedCitywide && r.domain === 'radio'
      && r.catalogCount !== radioNyc.length)
      out.push(`${r.nodeId}: radio count is the shared citywide catalog`);
  }
  if (nycdot?.approval !== 'BLOCKED_AGREEMENT_UNSIGNED' || nycdot.canIngest)
    out.push('stale: guardian NYCDOT no longer BLOCKED_AGREEMENT_UNSIGNED');
  if (ny511?.approval !== 'APPLICATION_SUBMITTED_DO_NOT_REAPPLY'
    || !ny511.doNotReapply || ny511.canIngest)
    out.push('stale: guardian 511NY no longer submitted/do-not-reapply');
  if (MTA_ARRIVALS_TEMPORAL !== 'PREDICTED'
    || MTA_BUS_TAP_QUEUE_ROW.state !== 'FADED'
    || MTA_BUS_TAP_QUEUE_ROW.wired !== false)
    out.push('stale: MTA predicted-only / bus faded tap-queue changed');
  if (nycWholeCoverageCanExecute() !== false)
    out.push('execution must stay DISABLED');
  return out;
}

export const NYC_WHOLE_COVERAGE_RULES = [
  'WHOLE NYC, HONEST PARTS: 5 boroughs + Harlem neighbourhood; every count derived from the joined repo sources, parts sum to source totals, catalog counts never real-world totals.',
  'CENTROIDS LABELLED CATALOG: mean of catalogued photo coords with sample size, not an official centroid; Harlem UNKNOWN/gap, never guessed.',
  'CAMERAS BLOCKED: NYCDOT agreement unsigned, 511NY application submitted do-not-reapply, ingest 0, never LIVE.',
  'TRANSIT PREDICTED ONLY: MTA GTFS-RT arrivals predicted, positions never, bus faded tap-queue inert.',
  'UNKNOWN NEVER ZERO: real-world town/place/listing/weather counts UNKNOWN until a lawful measured source lands; shared citywide rows (radio/transit/cameras/weather) never summed per borough.',
  'Execution DISABLED; no shared-file edits, nothing fetched or wired in this lane.',
] as const;
