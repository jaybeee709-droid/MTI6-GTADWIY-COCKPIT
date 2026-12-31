/* Inventory fill batch 2 (2026-12-30): full-up thin inventories
 * with real named items ALREADY in repo registries. Every count
 * derived by import; before = batch1 count, after = owning
 * registry length now (denominator change named where it differs,
 * never summed across lists). No item invented, no state upgraded:
 * catalogued/profiled is not connected/live. Still-thin lists keep
 * their hunt. Execution DISABLED, no network, no secrets. */
import { INVENTORY_FILL_ROWS } from './inventory-fill-batch1';
import { CONNECTOR_PROFILES } from './universal-connector-registry';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2';
import { HOOKUP_RUNTIME_ROWS, HOOKUP_CATEGORIES } from './hookup-categories-runtime';
import { CAMERA_GAP_HUNTS, cameraGapHuntsCounts } from './camera-gap-hunts';
import { TRANSPORT_LAYERS, AGENCY_FEEDS, transportCounts } from './transport-live-layers';
import { WORKING_VEHICLE_CATEGORIES, workingVehicleCounts } from './world-reality-vehicles';
import { ENTERABLE_PLACE_CATEGORIES, enterablePlacesCounts } from './enterable-places';
import { WORLD_REALITY_SUBSYSTEMS, WORLD_REALITY_ENGINES } from './world-reality-buildings';
import { ENCYCLOPEDIA_CENSUS } from './encyclopedia-adoption';
import { providerRegistryCounts } from './provider-registry-2100';

export const INVENTORY_FILL_BATCH2_EXECUTION = 'DISABLED' as const;
export const inventoryFillBatch2CanExecute = (): false => false;

export interface InventoryFill2Row {
  id: string; label: string;
  beforeCount: number | null; // batch1 count, null = UNKNOWN
  afterCount: number | null;  // derived now, null = still UNKNOWN
  filledWith: string[];       // real named items from registries
  fillSource: string;
  stillThin: string[]; huntOwed: string;
  fallback: string;
}
const FALLBACK = 'primary -> fallback -> cached-labelled -> NO_DATA';
const names = <T,>(rows: T[], f: (r: T) => string) => rows.map(f);

const profiles: { id: string; name: string; category: string }[] = [
  ...CONNECTOR_PROFILES.map((p) => ({ id: p.id, name: p.provider, category: p.category })),
  ...CONNECTOR_PROFILES_BATCH1.map((p) => ({ id: p.id, name: p.name, category: p.category })),
  ...CONNECTOR_PROFILES_BATCH2.map((p) => ({ id: p.id, name: p.name, category: p.category })),
];
const prov = providerRegistryCounts();
const cam = cameraGapHuntsCounts();
const tr = transportCounts();
const veh = workingVehicleCounts();
const ent = enterablePlacesCounts();

/* Fill map: batch1 list id -> derived fill from owning registry. */
const FILLS: Record<string, { after: number; items: string[]; source: string; still: string[] }> = {
  'uc-profiles': {
    after: profiles.length,
    items: names(profiles, (p) => `${p.name} (${p.id})`),
    source: 'universal-connector-registry (14 seed) + connector-profiles-batch1 (93) + batch2 (119)',
    still: [`${prov.seedUnique - profiles.length} seed providers still without a profile (seed ${prov.seedUnique} unique)`],
  },
  'method-fetchers': {
    after: HOOKUP_RUNTIME_ROWS.length,
    items: names(HOOKUP_RUNTIME_ROWS, (r) => `${r.name} [${r.categoryLabel}]`),
    source: `hookup-categories-runtime: 113 methods in ${HOOKUP_CATEGORIES.length} categories (denominator widens 19 fetchers -> 113 methods)`,
    still: ['parser/seam is not a consumer; wired-evidenced subset unchanged until dated probes'],
  },
  'fallback-methods': {
    after: HOOKUP_RUNTIME_ROWS.length,
    items: names(HOOKUP_CATEGORIES, (c) => c.label),
    source: 'hookup-categories-runtime categories (denominator widens 29 fallback methods -> 113 hookup methods)',
    still: ['fallback routing consumer wiring owed; floor stays NO_DATA'],
  },
  'connector-catalog': {
    after: profiles.length,
    items: names(profiles, (p) => `${p.name} (${p.id})`),
    source: 'connector profiles 226 (denominator widens 47 connectors -> 226 profiles; overlap not summed)',
    still: ['profiled is not connected; each needs its auth-class path + dated probe'],
  },
  'providers-2100': {
    after: prov.seedUnique,
    items: names(profiles, (p) => `${p.name} (${p.id})`),
    source: `provider-registry-2100 seed ${prov.seedUnique} unique; ${profiles.length} now profiled by name above`,
    still: [`shortfall ${prov.shortfall} to 2,100 target`, `${prov.seedUnique - profiles.length} seed providers unprofiled`],
  },
  'cameras-countries': {
    after: cam.coverage179.total,
    items: names(CAMERA_GAP_HUNTS, (h) => h.id),
    source: `camera-gap-hunts: ${cam.hunts} hunt categories for ${cam.gapCountries} gap countries`,
    still: [`${cam.gapCountries} countries NO_DATA_GAP`, 'whole-world NOT done while gap > 0'],
  },
  'camera-sources': {
    after: CAMERA_GAP_HUNTS.length,
    items: names(CAMERA_GAP_HUNTS, (h) => h.id),
    source: 'camera-gap-hunts categories (hunts, not new feeds; newFeedsCatalogued 0)',
    still: ['South America/Africa source thinness unchanged until lawful sources land'],
  },
  'encyclopedia': {
    after: ENCYCLOPEDIA_CENSUS.total,
    items: Object.entries(ENCYCLOPEDIA_CENSUS.byLevel).map(([k, v]) => `${k}: ${v}`),
    source: 'encyclopedia-adoption census by level, all UNVERIFIED',
    still: ['0 verified; promotion needs owner per-record-class ruling'],
  },
  'databases-rows': {
    after: profiles.length,
    items: names(profiles.filter((p) => /data|database/i.test(p.category)), (p) => `${p.name} (${p.id})`),
    source: 'connector profiles in data/database categories (named subset; 105-row denominator unchanged)',
    still: ['zero-wired categories keep their hunt; profiled is not wired'],
  },
  'global-db-sources': {
    after: profiles.length,
    items: names(profiles.filter((p) => /data|database/i.test(p.category)), (p) => `${p.name} (${p.id})`),
    source: 'connector profiles data/database subset (86 vs 105 reconciliation still owed, not summed)',
    still: ['reconcile 86 vs 105 into one derived home'],
  },
};

/* New full-up lists batch1 had no row for (transport/vehicles/buildings). */
const EXTRA: InventoryFill2Row[] = [
  { id: 'transport-layers-feeds', label: 'Transport layers + agency feeds',
    beforeCount: null, afterCount: AGENCY_FEEDS.length,
    filledWith: [...names(TRANSPORT_LAYERS, (l) => `layer:${l.id}`), ...names(AGENCY_FEEDS, (f) => f.id)],
    fillSource: `transport-live-layers: ${tr.layers} layers, ${tr.feeds} feeds, ${tr.paintableFeeds} paintable`,
    stillThin: [`${tr.fadedLayers} faded layers`, 'agency coverage town-by-town UNKNOWN'],
    huntOwed: 'Every transit authority like MTA worldwide: official GTFS/GTFS-RT hunt per country, lawful only.',
    fallback: FALLBACK },
  { id: 'working-vehicles', label: 'Working vehicle categories',
    beforeCount: null, afterCount: WORKING_VEHICLE_CATEGORIES.length,
    filledWith: names(WORKING_VEHICLE_CATEGORIES, (c) => c.id),
    fillSource: `world-reality-vehicles: ${veh.categories} categories, ${veh.withTransportLayer} with transport layer`,
    stillThin: [`${veh.withoutTransportLayer} categories without transport layer`],
    huntOwed: 'Live truth per category only from dated feeds; simulated never shown as real.',
    fallback: FALLBACK },
  { id: 'enterable-buildings', label: 'Enterable place categories + building subsystems',
    beforeCount: null, afterCount: ENTERABLE_PLACE_CATEGORIES.length,
    filledWith: [...names(ENTERABLE_PLACE_CATEGORIES, (c) => c.id),
      ...names(WORLD_REALITY_SUBSYSTEMS, (s) => `subsystem:${s.id}`),
      ...names(WORLD_REALITY_ENGINES, (e) => `engine:${e.id}`)],
    fillSource: `enterable-places ${ent.categories} categories + world-reality-buildings subsystems/engines`,
    stillThin: ['verifiedToday 0: exact interiors need verified source; else RECONSTRUCTION labelled'],
    huntOwed: 'Town-by-town exterior/floor-plan lawful fill; private/restricted NO_DATA.',
    fallback: FALLBACK },
];

export const INVENTORY_FILL2_ROWS: InventoryFill2Row[] = [
  ...INVENTORY_FILL_ROWS.map((r): InventoryFill2Row => {
    const f = FILLS[r.id];
    return {
      id: r.id, label: r.label, beforeCount: r.count,
      afterCount: f ? f.after : r.count,
      filledWith: f ? f.items : [],
      fillSource: f ? f.source : r.source,
      stillThin: f ? f.still : r.thin,
      huntOwed: r.huntOwed, fallback: FALLBACK,
    };
  }),
  ...EXTRA,
];

export function inventoryFillBatch2Counts() {
  const filled = INVENTORY_FILL2_ROWS.filter((r) => r.filledWith.length > 0);
  return {
    lists: INVENTORY_FILL2_ROWS.length,
    batch1Lists: INVENTORY_FILL_ROWS.length,
    extraLists: EXTRA.length,
    listsFilled: filled.length,
    namedItems: filled.reduce((s, r) => s + r.filledWith.length, 0),
    profiles: profiles.length, hookups: HOOKUP_RUNTIME_ROWS.length,
    hookupCategories: HOOKUP_CATEGORIES.length,
    cameraGapCountries: cam.gapCountries, cameraHunts: cam.hunts,
    transportFeeds: tr.feeds, vehicleCategories: veh.categories,
    enterableCategories: ent.categories,
    encyclopedia: ENCYCLOPEDIA_CENSUS.total,
    providerSeed: prov.seedUnique, providerShortfall: prov.shortfall,
    stillThin: INVENTORY_FILL2_ROWS.filter((r) => r.stillThin.length > 0).length,
    canExecute: false as const,
  };
}

export function inventoryFillBatch2Problems(rows = INVENTORY_FILL2_ROWS): string[] {
  const bad: string[] = []; const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) bad.push(`dup:${r.id}`); ids.add(r.id);
    for (const k of ['beforeCount', 'afterCount'] as const)
      if (r[k] !== null && (!Number.isInteger(r[k]) || (r[k] as number) < 0)) bad.push(`${k}:${r.id}`);
    if (r.filledWith.length && !r.fillSource) bad.push(`source:${r.id}`);
    if (new Set(r.filledWith).size !== r.filledWith.length) bad.push(`dup-items:${r.id}`);
    // FILLED batch1 rows honestly have no thin spot; hunt still required below.
    if (r.huntOwed.length < 15) bad.push(`hunt:${r.id}`);
    if (!r.fallback.endsWith('NO_DATA')) bad.push(`fallback:${r.id}`);
    if (/\bsk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*\S+/i.test(JSON.stringify(r))) bad.push(`secret:${r.id}`);
  }
  for (const r of INVENTORY_FILL_ROWS)
    if (!rows.some((x) => x.id === r.id)) bad.push(`missing-batch1:${r.id}`);
  const uc = rows.find((r) => r.id === 'uc-profiles');
  if (!uc || uc.afterCount !== profiles.length || uc.filledWith.length !== profiles.length)
    bad.push('uc-profiles-not-226-derived');
  const mf = rows.find((r) => r.id === 'method-fetchers');
  if (!mf || mf.afterCount !== HOOKUP_RUNTIME_ROWS.length) bad.push('hookups-not-113-derived');
  return bad;
}
