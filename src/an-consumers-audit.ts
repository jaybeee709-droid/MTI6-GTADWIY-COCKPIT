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
  | 'WIRED' // lazy surface panel imports it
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

export const AN_CONSUMERS_AUDIT_DATE = '2027-01-02';
export const AN_CONSUMERS_AUDIT_HEAD = 'c6a8123';
export const AN_CONSUMERS_CAN_EXECUTE = false;

export const AN_MODULE_CONSUMERS: readonly AnModuleConsumer[] = [
  { lane: 'A', module: 'world-engine-modes', commit: '0bd7fc8', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx'],
    chain: 'mentioned as text in miss-nothing-checklist, vertical-world-layers, world-reality-buildings; imported by none',
    owed: 'globe mode picker / VerticalWorldPanel import of WORLD_ENGINE_MODES + census' },
  { lane: 'B', module: 'world-camera-engine', commit: 'dc5070d', status: 'PANEL_CHAIN',
    importers: ['src/camera-gap-hunts.ts', 'src/cameras-pics-livefeeds.ts', 'src/cameras-place-picker.ts', 'src/components/settings/AnSurfacePanel.tsx', 'src/world-camera-network.ts'],
    chain: 'cameras-pics-livefeeds -> CamerasPicsLiveFeedsPanel (SettingsBoxes lazy); cameras-place-picker -> CamerasPlacePicker (lazy in that panel)',
    owed: '' },
  { lane: 'C', module: 'world-geo-entity', commit: 'ba96c48', status: 'PANEL_CHAIN',
    importers: ['src/an-ceejl-runtime-consumers.ts', 'src/components/settings/AnSurfacePanel.tsx', 'src/global-source-registry.ts'],
    chain: 'AnSurfacePanel -> CeejlRuntimePanel (lazy) -> an-ceejl-runtime-consumers evaluateGeoEntity/Entities dynamic-imports validateGeoPipeline/deriveGeoFreshness; NO_DATA until entities supplied',
    owed: 'globe render feed of real entities + stage records (panel gate caps at CATALOG_ONLY without them)' },
  { lane: 'D', module: 'dex-cex-operational-areas', commit: 'ca2c870', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx', 'src/global-news-dexdb.ts', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); global-news-dexdb importer is itself UNIMPORTED, so that leg reaches nothing',
    owed: 'DEX/CEX World surface import of the 35 areas (today only a summary count is shown)' },
  { lane: 'E', module: 'global-source-registry', commit: '362c6d6', status: 'PANEL_CHAIN',
    importers: ['src/an-ceejl-runtime-consumers.ts', 'src/components/settings/AnSurfacePanel.tsx'],
    chain: 'AnSurfacePanel -> CeejlRuntimePanel (lazy) -> an-ceejl-runtime-consumers evaluateSourceRecords/DiscoveryCandidates/checkHierarchyPath dynamic-imports validator+deriveGlobalSourceState; registry seeds zero rows = NO_DATA',
    owed: 'gateway census feed of real source records into evaluateSourceRecords' },
  { lane: 'F', module: 'global-database-categories', commit: 'fadbc1a', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx', 'src/global-databases.ts', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only globalDbCounts() is consumed',
    owed: 'database-categories browser surface (86 rows never rendered)' },
  { lane: 'G', module: 'world-camera-network', commit: '4e4e012', status: 'PANEL_CHAIN',
    importers: ['src/camera-gap-hunts.ts', 'src/cameras-pics-livefeeds.ts', 'src/components/settings/AnSurfacePanel.tsx'],
    chain: 'cameras-pics-livefeeds -> CamerasPicsLiveFeedsPanel (SettingsBoxes lazy); only MEDIA_KINDS/MediaKind consumed',
    owed: 'per-camera hierarchy + media-library records still unrendered' },
  { lane: 'H', module: 'global-news-dexdb', commit: '5d9a10e', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx'],
    chain: 'mentioned as text in miss-nothing-checklist only; its own import of Lane D reaches no surface',
    owed: 'news panel + DEX/CEX database surface import' },
  { lane: 'I', module: 'universal-connector-registry', commit: '50343a1', status: 'PANEL_CHAIN',
    importers: ['src/components/settings/AnSurfacePanel.tsx', 'src/connector-consumers.ts', 'src/connector-everything-matrix.ts', 'src/connector-matrix-recount-20261231.ts', 'src/connector-matrix-recount2-20261231.ts', 'src/connector-profiles-batch1.ts', 'src/connector-profiles-batch10.ts', 'src/connector-profiles-batch11.ts', 'src/connector-profiles-batch12.ts', 'src/connector-profiles-batch13.ts', 'src/connector-profiles-batch14.ts', 'src/connector-profiles-batch15.ts', 'src/connector-profiles-batch16.ts', 'src/connector-profiles-batch17.ts', 'src/connector-profiles-batch18.ts', 'src/connector-profiles-batch19.ts', 'src/connector-profiles-batch2.ts', 'src/connector-profiles-batch20.ts', 'src/connector-profiles-batch21.ts', 'src/connector-profiles-batch22.ts', 'src/connector-profiles-batch23.ts', 'src/connector-profiles-batch24.ts', 'src/connector-profiles-batch25.ts', 'src/connector-profiles-batch26.ts', 'src/connector-profiles-batch27.ts', 'src/connector-profiles-batch28.ts', 'src/connector-profiles-batch29.ts', 'src/connector-profiles-batch3.ts', 'src/connector-profiles-batch30.ts', 'src/connector-profiles-batch31.ts', 'src/connector-profiles-batch32.ts', 'src/connector-profiles-batch33.ts', 'src/connector-profiles-batch34.ts', 'src/connector-profiles-batch4.ts', 'src/connector-profiles-batch5.ts', 'src/connector-profiles-batch6.ts', 'src/connector-profiles-batch7.ts', 'src/connector-profiles-batch8.ts', 'src/connector-profiles-batch9.ts', 'src/connector-profiles-seed-batch-20261231.ts', 'src/earning-apps-sweep-20261231.ts', 'src/earning-source-sweep-20261231.ts', 'src/earning-source-sweep2-20261231.ts', 'src/earning-websites-sweep-20261231.ts', 'src/fallback-feeds-20261231.ts', 'src/hookup-categories-runtime.ts', 'src/inventory-fill-batch2.ts', 'src/platform-inventory-completeness.ts', 'src/provider-sweep-20261231.ts', 'src/provider-sweep10-20261231.ts', 'src/provider-sweep11-20270101.ts', 'src/provider-sweep12-20270101.ts', 'src/provider-sweep13-20270101.ts', 'src/provider-sweep14-20270101.ts', 'src/provider-sweep15-20270101.ts', 'src/provider-sweep16-20270101.ts', 'src/provider-sweep17-20270101.ts', 'src/provider-sweep18-20270101.ts', 'src/provider-sweep19-20270101.ts', 'src/provider-sweep2-20261231.ts', 'src/provider-sweep20-20270101.ts', 'src/provider-sweep21-20270101.ts', 'src/provider-sweep22-20270101.ts', 'src/provider-sweep23-20270101.ts', 'src/provider-sweep24-20270101.ts', 'src/provider-sweep25-20270101.ts', 'src/provider-sweep26-20270102.ts', 'src/provider-sweep27-20270102.ts', 'src/provider-sweep28-20270102.ts', 'src/provider-sweep29-20270102.ts', 'src/provider-sweep3-thin-20261231.ts', 'src/provider-sweep30-20270102.ts', 'src/provider-sweep31-20270102.ts', 'src/provider-sweep4-20261231.ts', 'src/provider-sweep5-20261231.ts', 'src/provider-sweep6-20261231.ts', 'src/provider-sweep7-20261231.ts', 'src/provider-sweep8-20261231.ts', 'src/provider-sweep9-20261231.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); connector-consumers map (Bot28) derived; c27 hookup-categories-runtime + inventory-fill-batch2 also import (regenerated 2027-01-01 replay), profiles still unrendered',
    owed: 'connector registry surface (20 categories/profiles unrendered)' },
  { lane: 'J', module: 'master-fallback-engine', commit: '6a8edac', status: 'PANEL_CHAIN',
    importers: ['src/an-ceejl-runtime-consumers.ts', 'src/components/settings/AnSurfacePanel.tsx', 'src/platform-inventory-completeness.ts'],
    chain: 'AnSurfacePanel -> CeejlRuntimePanel (lazy) -> an-ceejl-runtime-consumers runFallbackSelection/routerSeamForMethod dynamic-imports selectFallback+validateSelection; proposal only, grants DISABLED_OWNER_GATED, NO_DATA with no candidates',
    owed: 'gateway/router candidate feed into runFallbackSelection (grants stay owner-gated)' },
  { lane: 'K', module: 'keyless-hookups-20261230', commit: 'b91f474', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only keylessHookupCounts() consumed',
    owed: 'census/matrix/panel rows the module exports are not yet consumed' },
  { lane: 'L', module: 'method-fetchers', commit: '796eeef', status: 'PANEL_CHAIN',
    importers: ['src/an-ceejl-runtime-consumers.ts', 'src/components/settings/AnSurfacePanel.tsx', 'src/platform-inventory-completeness.ts'],
    chain: 'AnSurfacePanel -> CeejlRuntimePanel (lazy) -> an-ceejl-runtime-consumers parseRuntimePayload/fetchAndParseKeyless dynamic-imports RSS/GeoJSON/OGC/CSV/JSON/GTFS-RT/STAC/HLS parsers; display blocked until licence+attribution declared, empty payload NO_DATA',
    owed: 'measured keyless legs feeding payloads into parseRuntimePayload with licence declarations' },
  { lane: 'M', module: 'global-databases', commit: '10ea3f8', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); only globalDatabaseCounts() consumed',
    owed: 'global-databases browser surface (105 rows unrendered)' },
  { lane: 'N', module: 'miss-nothing-checklist', commit: 'dc6758e', status: 'WIRED',
    importers: ['src/components/settings/AnSurfacePanel.tsx', 'src/platform-inventory-completeness.ts'],
    chain: 'platform-inventory-completeness -> VerticalWorldPanel (LiveFeedsPanel lazy); missNothingCensus + OWNER_TAP_QUEUE consumed',
    owed: 'full 589-row checklist surface (only census + tap queue shown)' },
];

export function anConsumersCensus() {
  const by = (s: AnConsumerStatus) => AN_MODULE_CONSUMERS.filter((x) => x.status === s).length;
  return {
    total: AN_MODULE_CONSUMERS.length,
    wired: by('WIRED'),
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
  if (c.wired + c.unimported + c.panelChain + c.inventoryOnly !== c.total) v.push('status parts do not sum to total');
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
