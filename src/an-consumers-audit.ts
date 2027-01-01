/* REPLAY 2027-01-01 onto c27e294: Snapshot at 4bac5fd; c27 added 220 files since 8759ebd — regenerate importer map before citing. */
/* A-N consumers audit (Bot15/30, Dec 30, 2026): which Lane A-N
 * modules (commits 0bd7fc8..dc6758e) are actually imported by
 * product code, and by whom. Repo-first grep of src/ (static +
 * dynamic import), snapshot at integrate head 4bac5fd.
 *
 * A string mention (e.g. miss-nothing-checklist citing a module
 * name, vertical-world-layers citing world-engine-modes) is NOT
 * a consumer. Own test + doc do not count as consumers.
 * Execution DISABLED; pure data, imports nothing. */

export type AnConsumerStatus =
  | 'UNIMPORTED' // no src/ importer at all: dead until wired
  | 'PANEL_CHAIN' // imported by a module a rendered panel imports
  | 'INVENTORY_ONLY'; // only platform-inventory-completeness imports it

export interface AnModuleConsumer {
  lane: string; // 'A'..'N'
  module: string; // src/<module>.ts
  commit: string;
  status: AnConsumerStatus;
  /** src/ files with a real import of this module (sorted). */
  importers: readonly string[];
  /** How it reaches (or fails to reach) a rendered surface. */
  chain: string;
  /** Next wiring step for the integrator; '' when already surfaced. */
  owed: string;
}

export const AN_CONSUMERS_AUDIT_DATE = '2026-12-30';
export const AN_CONSUMERS_AUDIT_HEAD = '4bac5fd';
export const AN_CONSUMERS_CAN_EXECUTE = false;

export const AN_MODULE_CONSUMERS: readonly AnModuleConsumer[] = [
  { lane: 'A', module: 'world-engine-modes', commit: '0bd7fc8', status: 'UNIMPORTED',
    importers: [],
    chain: 'mentioned as text in miss-nothing-checklist, vertical-world-layers, world-reality-buildings; imported by none',
    owed: 'globe mode picker / VerticalWorldPanel import of WORLD_ENGINE_MODES + census' },
  { lane: 'B', module: 'world-camera-engine', commit: 'dc5070d', status: 'PANEL_CHAIN',
    importers: ['src/cameras-pics-livefeeds.ts', 'src/cameras-place-picker.ts'],
    chain: 'cameras-pics-livefeeds -> CamerasPicsLiveFeedsPanel (SettingsBoxes lazy); cameras-place-picker -> CamerasPlacePicker (lazy in that panel)',
    owed: '' },
  { lane: 'C', module: 'world-geo-entity', commit: 'ba96c48', status: 'UNIMPORTED',
    importers: [],
    chain: 'mentioned as text in global-source-registry, global-database-categories, world-camera-network, global-databases, miss-nothing-checklist; imported by none',
    owed: 'globe pipeline validator consumer (freshness gate before globe render)' },
  { lane: 'D', module: 'dex-cex-operational-areas', commit: 'ca2c870', status: 'INVENTORY_ONLY',
    importers: ['src/global-news-dexdb.ts', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); global-news-dexdb importer is itself UNIMPORTED, so that leg reaches nothing',
    owed: 'DEX/CEX World surface import of the 35 areas (today only a summary count is shown)' },
  { lane: 'E', module: 'global-source-registry', commit: '362c6d6', status: 'UNIMPORTED',
    importers: [],
    chain: 'mentioned as text in global-database-categories, miss-nothing-checklist; imported by none',
    owed: 'registry panel / gateway census consumer of the schema+validator' },
  { lane: 'F', module: 'global-database-categories', commit: 'fadbc1a', status: 'INVENTORY_ONLY',
    importers: ['src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only globalDbCounts() is consumed',
    owed: 'database-categories browser surface (86 rows never rendered)' },
  { lane: 'G', module: 'world-camera-network', commit: '4e4e012', status: 'PANEL_CHAIN',
    importers: ['src/cameras-pics-livefeeds.ts'],
    chain: 'cameras-pics-livefeeds -> CamerasPicsLiveFeedsPanel (SettingsBoxes lazy); only MEDIA_KINDS/MediaKind consumed',
    owed: 'per-camera hierarchy + media-library records still unrendered' },
  { lane: 'H', module: 'global-news-dexdb', commit: '5d9a10e', status: 'UNIMPORTED',
    importers: [],
    chain: 'mentioned as text in miss-nothing-checklist only; its own import of Lane D reaches no surface',
    owed: 'news panel + DEX/CEX database surface import' },
  { lane: 'I', module: 'universal-connector-registry', commit: '50343a1', status: 'INVENTORY_ONLY',
    importers: ['src/connector-consumers.ts', 'src/hookup-categories-runtime.ts', 'src/inventory-fill-batch2.ts', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); connector-consumers map (Bot28) derived; c27 hookup-categories-runtime + inventory-fill-batch2 also import (regenerated 2027-01-01 replay), profiles still unrendered',
    owed: 'connector registry surface (20 categories/profiles unrendered)' },
  { lane: 'J', module: 'master-fallback-engine', commit: '6a8edac', status: 'INVENTORY_ONLY',
    importers: ['src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only masterFallbackCounts() consumed; fallback/router logic called by nothing',
    owed: 'wire fallback selection into gateway/router path (grants stay owner-gated)' },
  { lane: 'K', module: 'keyless-hookups-20261230', commit: 'b91f474', status: 'INVENTORY_ONLY',
    importers: ['src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only keylessHookupCounts() consumed',
    owed: 'census/matrix/panel rows the module exports are not yet consumed' },
  { lane: 'L', module: 'method-fetchers', commit: '796eeef', status: 'INVENTORY_ONLY',
    importers: ['src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only methodFetcherCounts() consumed; no parser is called by product code',
    owed: 'call parsers from the fetch/import path (RSS/GeoJSON/GTFS/STAC/...)' },
  { lane: 'M', module: 'global-databases', commit: '10ea3f8', status: 'INVENTORY_ONLY',
    importers: ['src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only globalDatabaseCounts() consumed',
    owed: 'global-databases browser surface (105 rows unrendered)' },
  { lane: 'N', module: 'miss-nothing-checklist', commit: 'dc6758e', status: 'INVENTORY_ONLY',
    importers: ['src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); missNothingCensus + OWNER_TAP_QUEUE consumed',
    owed: 'full 589-row checklist surface (only census + tap queue shown)' },
];

export function anConsumersCensus() {
  const by = (s: AnConsumerStatus) => AN_MODULE_CONSUMERS.filter((x) => x.status === s).length;
  return {
    total: AN_MODULE_CONSUMERS.length,
    unimported: by('UNIMPORTED'),
    panelChain: by('PANEL_CHAIN'),
    inventoryOnly: by('INVENTORY_ONLY'),
  };
}

export const AN_UNIMPORTED_MODULES: readonly string[] =
  AN_MODULE_CONSUMERS.filter((x) => x.status === 'UNIMPORTED').map((x) => x.module);

export function anConsumersViolations(): string[] {
  const v: string[] = [];
  const c = anConsumersCensus();
  if (c.total !== 14) v.push(`total ${c.total} != 14 lanes A-N`);
  if (c.unimported + c.panelChain + c.inventoryOnly !== c.total) v.push('status parts do not sum to total');
  const lanes = AN_MODULE_CONSUMERS.map((x) => x.lane).join('');
  if (lanes !== 'ABCDEFGHIJKLMN') v.push(`lanes out of order/missing: ${lanes}`);
  for (const x of AN_MODULE_CONSUMERS) {
    if (x.status === 'UNIMPORTED' && x.importers.length !== 0) v.push(`${x.module}: UNIMPORTED but lists importers`);
    if (x.status !== 'UNIMPORTED' && x.importers.length === 0) v.push(`${x.module}: ${x.status} but no importers`);
    if (x.status === 'UNIMPORTED' && !x.owed) v.push(`${x.module}: UNIMPORTED with no wiring owed named`);
    for (const i of x.importers) if (!i.startsWith('src/')) v.push(`${x.module}: importer not in src/: ${i}`);
  }
  if (AN_CONSUMERS_CAN_EXECUTE !== false) v.push('canExecute must stay false');
  return v;
}
