/* Lane G inventory fill + provider seed gap (2027-01-01, base
 * c32cb4ef). Owner: "do all non stop till all in".
 *
 * RECOUNT FIRST: the quoted pin 2,100 = 88 wired + 775 catalog +
 * 131 faded + 1,101 gap + 5 avoid is SUPERSEDED at this base.
 * Derived by import below, the seed is 1,014 unique and the
 * parts are 89 + 789 (after D2 un-shadow) + 131 + 1,086 gap + 5 = 2,100. Counts in
 * this module are derived, never re-typed; the stale pin is
 * recorded only so nobody quotes it as current.
 *
 * FILL, from existing registries / research queue only — no new
 * names invented, no signup, no key, no probe, no fetch:
 * provider sweeps 1-12 (1,430 rows) + the 42 keyless candidates
 * in inventory-fill-providers are deduped by the registry's own
 * normalized id against the seed and each other (6 candidates
 * already sit in the sweeps). The surviving pool fills the
 * 1,086 gap keyless-first (auth A, then F repository, G manual,
 * B free-key owner tap, C OAuth owner tap last); the rest is
 * named surplus beyond the 2,100 target, never double-counted.
 * Every fill row is DISCOVERED only: faded/inert, connected 0,
 * live 0, execution DISABLED. DISCOVERED is not verified, not
 * free-claimed, not connected; B/C rows still need the owner's
 * tap one by one, A rows a dated probe, licence UNKNOWN stays
 * a gap. Integrator note: merging these rows into
 * provider-registry-2100's seed is a shared-file edit, owed
 * separately; this disjoint module is the seed-ready fill.
 *
 * INVENTORIES: all 30 platform lists get a row derived from
 * platform-inventory-completeness (parts sum per list, thin[]
 * copied verbatim, denominators never summed across lists).
 * Where a later in-repo registry already fills a thin spot
 * (connector profiles, dated-probe plan, camera gap hunts,
 * keyless-420 dedupe) the fill count is derived from that
 * registry and its denominator named; where none exists the
 * fill count is null = UNKNOWN, never zero, and the hunt owed
 * stands. Owner-gated lists stay owner-gated. */
import {
  PLATFORM_INVENTORY_LISTS, platformInventoryProblems,
} from './platform-inventory-completeness.ts';
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_TARGET, providerRegistryCounts,
} from './provider-registry-2100.ts';
import { INVENTORY_FILL_CANDIDATES } from './inventory-fill-providers.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231.ts';
import { PROVIDER_SWEEP6_20261231 } from './provider-sweep6-20261231.ts';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231.ts';
import { PROVIDER_SWEEP8_20261231 } from './provider-sweep8-20261231.ts';
import { PROVIDER_SWEEP9_20261231 } from './provider-sweep9-20261231.ts';
import { PROVIDER_SWEEP10_20261231 } from './provider-sweep10-20261231.ts';
import { PROVIDER_SWEEP11_20270101 } from './provider-sweep11-20270101.ts';
import { PROVIDER_SWEEP12_20270101 } from './provider-sweep12-20270101.ts';
import { connectorProfilesBatch15Counts } from './connector-profiles-batch15.ts';
import { cameraGap4Counts } from './camera-gap4-20261231.ts';
import { DATED_PROBE_RUN_PLAN } from './dated-probe-run-plan-20261231.ts';
import { keyless420Counts } from './keyless-420-registry.ts';

export const SEED_FILL_DATE = '2027-01-01' as const;
export const SEED_FILL_EXECUTION = 'DISABLED' as const;
export function seedFillCanExecute(): false { return false; }

/** Quoted pin at task time; superseded by the derived recount. */
export const SEED_FILL_STALE_PIN = {
  parts: { wired: 88, catalog: 775, faded: 131, gap: 1101, avoid: 5 },
  verdict: 'historical snapshot, internally sums to 2100; '
    + 'NEVER quote as current — seed grew 999 -> 1014 in-repo',
} as const;

/* Same normalization as provider-registry-2100's dedupe key. */
export const seedFillNorm = (s: string): string =>
  s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

export type SeedFillAuth = 'A' | 'B' | 'C' | 'F' | 'G';
/** Keyless first, catalog/manual next, owner-tap last. */
const AUTH_RANK: Record<SeedFillAuth, number> =
  { A: 0, F: 1, G: 2, B: 3, C: 4 };
const NEXT_STEP: Record<SeedFillAuth, string> = {
  A: 'Wire keyless, then dated probe; 429 = hard stop, quota steps down never charges',
  F: 'Repository/catalog discovery only, never bright as live data',
  G: 'Manual import / official link-out only; freshness is the import date',
  B: 'Owner tap only: free signup one by one, secure paste to Netlify env NAME only, dated TEST LIVE; skip on hard captcha/charge/ID',
  C: 'Owner tap only: OAuth authorize on the provider screen, dated read probe; stored is not connected',
};

export interface SeedFillRow {
  id: string; name: string; section: string;
  hookupMethod: string; authClass: SeedFillAuth; costClass: string;
  sourceUrl: string;
  /** Owning in-repo registry file this row was taken from. */
  sourceFile: string;
  origin: 'provider-sweep' | 'inventory-fill-candidates';
  disposition: 'FILLED_GAP' | 'SURPLUS_BEYOND_TARGET';
  state: 'DISCOVERED';
  nextStep: string;
  faded: true; inert: true; canExecute: false;
}

interface SweepLike {
  name: string; section: string; hookupMethod: string;
  authClass: string; costClass: string; sourceUrl: string;
}
const SWEEPS: Array<[string, readonly SweepLike[]]> = [
  ['src/provider-sweep-20261231.ts', PROVIDER_SWEEP_20261231],
  ['src/provider-sweep2-20261231.ts', PROVIDER_SWEEP2_20261231],
  ['src/provider-sweep3-thin-20261231.ts', PROVIDER_SWEEP3_THIN_20261231],
  ['src/provider-sweep4-20261231.ts', PROVIDER_SWEEP4_20261231],
  ['src/provider-sweep5-20261231.ts', PROVIDER_SWEEP5_20261231],
  ['src/provider-sweep6-20261231.ts', PROVIDER_SWEEP6_20261231],
  ['src/provider-sweep7-20261231.ts', PROVIDER_SWEEP7_20261231],
  ['src/provider-sweep8-20261231.ts', PROVIDER_SWEEP8_20261231],
  ['src/provider-sweep9-20261231.ts', PROVIDER_SWEEP9_20261231],
  ['src/provider-sweep10-20261231.ts', PROVIDER_SWEEP10_20261231],
  ['src/provider-sweep11-20270101.ts', PROVIDER_SWEEP11_20270101],
  ['src/provider-sweep12-20270101.ts', PROVIDER_SWEEP12_20270101],
];

const seedIds = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id));
const seedCounts = providerRegistryCounts();

type PoolRow = Omit<SeedFillRow, 'disposition'> & { order: number };
const pool: PoolRow[] = [];
const seen = new Set<string>(seedIds);
let grossPool = 0;
let duplicatesDropped = 0;
let order = 0;
function offer(row: Omit<PoolRow, 'order'>): void {
  grossPool += 1;
  if (seen.has(row.id) || /deepseek/.test(row.id)) {
    duplicatesDropped += 1;
    return;
  }
  seen.add(row.id);
  pool.push({ ...row, order: order++ });
}
for (const [sourceFile, rows] of SWEEPS) {
  for (const r of rows) {
    offer({
      id: seedFillNorm(r.name), name: r.name, section: r.section,
      hookupMethod: r.hookupMethod,
      authClass: r.authClass as SeedFillAuth, costClass: r.costClass,
      sourceUrl: r.sourceUrl, sourceFile, origin: 'provider-sweep',
      state: 'DISCOVERED',
      nextStep: NEXT_STEP[r.authClass as SeedFillAuth] ?? NEXT_STEP.G,
      faded: true, inert: true, canExecute: false,
    });
  }
}
for (const c of INVENTORY_FILL_CANDIDATES) {
  offer({
    id: c.id, name: c.name, section: c.lane,
    hookupMethod: c.connectionMethod, authClass: 'A',
    costClass: 'FREE_KEYLESS_CANDIDATE_UNTESTED',
    sourceUrl: c.evidence,
    sourceFile: 'src/inventory-fill-providers.ts',
    origin: 'inventory-fill-candidates', state: 'DISCOVERED',
    nextStep: NEXT_STEP.A, faded: true, inert: true, canExecute: false,
  });
}

/* Keyless-first fill; stable within an auth class by registry
 * order, so the selection is reproducible and auditable. */
const ranked = [...pool].sort((a, b) =>
  AUTH_RANK[a.authClass] - AUTH_RANK[b.authClass] || a.order - b.order);
const fillCount = Math.min(seedCounts.shortfall, ranked.length);
export const SEED_FILL_POOL: SeedFillRow[] = ranked.map((r, i) => {
  const { order: _order, ...row } = r;
  return {
    ...row,
    disposition: i < fillCount ? 'FILLED_GAP' : 'SURPLUS_BEYOND_TARGET',
  };
});
export const SEED_FILL_ROWS: SeedFillRow[] =
  SEED_FILL_POOL.filter((r) => r.disposition === 'FILLED_GAP');
export const SEED_FILL_SURPLUS: SeedFillRow[] =
  SEED_FILL_POOL.filter((r) => r.disposition === 'SURPLUS_BEYOND_TARGET');

/* Parts before/after, derived from the platform inventory's
 * providers-2100 list so the two modules cannot drift apart.
 * DISCOVERED is its own bucket: it never inflates wired/catalog. */
const provList = PLATFORM_INVENTORY_LISTS
  .find((l) => l.id === 'providers-2100');
export const SEED_FILL_PARTS_BEFORE = { ...provList!.parts };
export const SEED_FILL_PARTS_AFTER = {
  wired: SEED_FILL_PARTS_BEFORE.wired,
  catalog: SEED_FILL_PARTS_BEFORE.catalog,
  faded: SEED_FILL_PARTS_BEFORE.faded,
  discovered: SEED_FILL_ROWS.length,
  gap: Math.max(0, SEED_FILL_PARTS_BEFORE.gap - SEED_FILL_ROWS.length),
  avoid: SEED_FILL_PARTS_BEFORE.avoid,
};

const countBy = (rows: SeedFillRow[], k: (r: SeedFillRow) => string) =>
  rows.reduce<Record<string, number>>((m, r) => {
    m[k(r)] = (m[k(r)] ?? 0) + 1; return m;
  }, {});

export function seedFillCounts() {
  const byAuthFilled = countBy(SEED_FILL_ROWS, (r) => r.authClass);
  return {
    target: PROVIDER_TARGET,
    seedUnique: seedCounts.seedUnique,
    shortfallBefore: seedCounts.shortfall,
    grossPool, duplicatesDropped, poolUnique: SEED_FILL_POOL.length,
    filled: SEED_FILL_ROWS.length, surplus: SEED_FILL_SURPLUS.length,
    shortfallAfter: Math.max(0, seedCounts.shortfall - SEED_FILL_ROWS.length),
    totalAfter: seedCounts.seedUnique + SEED_FILL_ROWS.length,
    byAuthFilled,
    byAuthSurplus: countBy(SEED_FILL_SURPLUS, (r) => r.authClass),
    byOriginFilled: countBy(SEED_FILL_ROWS, (r) => r.origin),
    keylessFilled: byAuthFilled.A ?? 0,
    catalogManualFilled: (byAuthFilled.F ?? 0) + (byAuthFilled.G ?? 0),
    ownerTapOwedFilled: (byAuthFilled.B ?? 0) + (byAuthFilled.C ?? 0),
    partsBefore: SEED_FILL_PARTS_BEFORE,
    partsAfter: SEED_FILL_PARTS_AFTER,
    connected: 0, live: 0,
    canExecute: false as const,
  };
}

/* ---- Inventories: all 30 lists, thin named, fills derived --- */
export type InventorySeedFillDisposition =
  | 'FILLED_FROM_EXISTING' | 'ACCOUNTED_THIN_NAMED'
  | 'ACCOUNTED_NO_GAP' | 'OWNER_GATED' | 'NO_FILL_IN_REPO';

export interface InventorySeedFillRow {
  listId: string; label: string; source: string; total: number;
  parts: { wired: number; catalog: number; faded: number; gap: number; avoid: number };
  thin: string[]; huntOwed: string;
  disposition: InventorySeedFillDisposition;
  /** Registry that already fills (part of) this list, if any. */
  fillRegistry: string | null;
  /** Derived fill count; null = UNKNOWN, never reported as zero. */
  fillCount: number | null;
  fillTruth: string;
  faded: true; inert: true; canExecute: false;
}

const profiles = connectorProfilesBatch15Counts();
const camGap = cameraGap4Counts();
const k420 = keyless420Counts();
const fill = seedFillCounts();

/* [disposition, fillRegistry, fillCount, fillTruth] — only where
 * a later in-repo registry verifiably covers the thin spot. */
const FILL_MAP: Record<string,
  [InventorySeedFillDisposition, string | null, number | null, string]> = {
  'providers-2100': ['FILLED_FROM_EXISTING',
    'src/provider-sweep*-20261231/20270101.ts + src/inventory-fill-providers.ts',
    fill.filled,
    `Gap ${fill.shortfallBefore} filled DISCOVERED keyless-first from sweeps/candidates deduped vs seed; surplus ${fill.surplus} beyond target named, not counted; connected/live 0, integrator merge into seed owed`],
  'uc-profiles': ['FILLED_FROM_EXISTING',
    'src/connector-profiles-batch1..15.ts + seed batch',
    profiles.combinedProfiles,
    `Thin text cites 14 seed profiles vs 999 seed; profile batches now hold ${profiles.combinedProfiles} profiles (own denominator, catalog/not-connected, bright only with dated measured health)`],
  'gateway-families': ['FILLED_FROM_EXISTING',
    'src/dated-probe-run-plan-20261231.ts',
    DATED_PROBE_RUN_PLAN.familiesCovered,
    `Probe definitions cover ${DATED_PROBE_RUN_PLAN.familiesCovered}/${DATED_PROBE_RUN_PLAN.familiesTotal} families, state ${DATED_PROBE_RUN_PLAN.state}; running them needs owner go + preview auth, 429/402 hard stop`],
  'cameras-countries': ['FILLED_FROM_EXISTING',
    'src/camera-gap-*.ts (through camera-gap4-20261231.ts)',
    PLATFORM_INVENTORY_LISTS.find((l) => l.id === 'cameras-countries')!.parts.gap
      - camGap.gapRemainingAfter,
    `Platform gap is the older 179-country snapshot; camera gap hunts since then leave ${camGap.gapRemainingAfter} gap countries (catalog/link-out only, connected/live 0, licence unverified per source)`],
  'keyless-420': ['ACCOUNTED_THIN_NAMED',
    'src/keyless-420-registry.ts', k420.uniqueNames,
    `${k420.total} entries dedupe to ${k420.uniqueNames} unique names; the ${k420.duplicateEntries} duplicates are named and excluded from any provider count, candidates still need dated probes`],
  'encyclopedia': ['OWNER_GATED', null, null,
    'Promotion needs owner per-record-class ruling; never re-import blindly or regenerate IDs'],
  'bots-roster': ['OWNER_GATED', null, null,
    'Worker names only from the owner scriptural registry; rest NAME_PENDING, never guessed'],
  'tool-router-tools': ['OWNER_GATED', null, null,
    '0 available until owner confirms STAR grants scope-first; Angel RQ5 still owed'],
  'owner-tap-queue': ['OWNER_GATED', null, null,
    'One by one in sequence; secure paste to Netlify env NAME only, dated TEST LIVE each'],
};

export const INVENTORY_SEED_FILL_ROWS: InventorySeedFillRow[] =
  PLATFORM_INVENTORY_LISTS.map((l) => {
    const mapped = FILL_MAP[l.id];
    const [disposition, fillRegistry, fillCount, fillTruth] = mapped
      ?? (l.thin.length === 0 && l.parts.gap === 0
        ? ['ACCOUNTED_NO_GAP' as const, null, null,
          'No thin spot and no gap in the owning registry; faded rows turn on only via their named feed/tap']
        : ['NO_FILL_IN_REPO' as const, null, null,
          'No in-repo registry fills this yet; thin/gap named above, hunt owed stands, fill count UNKNOWN']);
    return {
      listId: l.id, label: l.label, source: l.source, total: l.total,
      parts: { ...l.parts }, thin: [...l.thin], huntOwed: l.huntOwed,
      disposition, fillRegistry, fillCount, fillTruth,
      faded: true, inert: true, canExecute: false,
    };
  });

export function inventorySeedFillCounts() {
  const by = (d: InventorySeedFillDisposition) =>
    INVENTORY_SEED_FILL_ROWS.filter((r) => r.disposition === d).length;
  return {
    lists: INVENTORY_SEED_FILL_ROWS.length,
    thinLists: INVENTORY_SEED_FILL_ROWS.filter((r) => r.thin.length > 0).length,
    gapLists: INVENTORY_SEED_FILL_ROWS.filter((r) => r.parts.gap > 0).length,
    filledFromExisting: by('FILLED_FROM_EXISTING'),
    accountedThinNamed: by('ACCOUNTED_THIN_NAMED'),
    accountedNoGap: by('ACCOUNTED_NO_GAP'),
    ownerGated: by('OWNER_GATED'),
    noFillInRepo: by('NO_FILL_IN_REPO'),
    canExecute: false as const,
  };
}

export function seedFillProblems(): string[] {
  const p: string[] = [...platformInventoryProblems()
    .map((x) => `platform-inventory: ${x}`)];
  const c = seedFillCounts();
  if (c.seedUnique + c.shortfallBefore !== c.target)
    p.push('seed + shortfall != target');
  if (c.filled + c.surplus !== c.poolUnique)
    p.push('filled + surplus != pool');
  if (c.poolUnique + c.duplicatesDropped !== c.grossPool)
    p.push('pool + duplicates != gross pool');
  if (c.filled !== Math.min(c.shortfallBefore, c.poolUnique))
    p.push('filled is not the whole fillable gap');
  if (c.totalAfter + c.shortfallAfter !== c.target)
    p.push('totalAfter + shortfallAfter != target');
  const sumBefore = Object.values(c.partsBefore).reduce((s, n) => s + n, 0);
  const sumAfter = Object.values(c.partsAfter).reduce((s, n) => s + n, 0);
  if (sumBefore !== c.target) p.push(`parts before sum ${sumBefore} != target`);
  if (sumAfter !== c.target) p.push(`parts after sum ${sumAfter} != target`);
  if (c.keylessFilled + c.catalogManualFilled + c.ownerTapOwedFilled !== c.filled)
    p.push('auth buckets do not sum to filled');
  const ids = new Set<string>();
  for (const r of SEED_FILL_POOL) {
    if (ids.has(r.id)) p.push(`duplicate pool row ${r.id}`);
    ids.add(r.id);
    if (seedIds.has(r.id)) p.push(`pool row already in seed: ${r.name}`);
    if (r.id !== seedFillNorm(r.name)) p.push(`${r.name} id not normalized`);
    if (/deepseek/i.test(r.name)) p.push('excluded provider present');
    if (!r.sourceUrl.startsWith('https://'))
      p.push(`${r.name} source not https`);
    if (/[?&](api[_-]?key|token|secret|password)=/i.test(r.sourceUrl))
      p.push(`${r.name} secret-shaped source url`);
    if (r.state !== 'DISCOVERED' || !r.faded || !r.inert
      || r.canExecute !== false) p.push(`${r.name} state promoted`);
    if (!r.nextStep) p.push(`${r.name} missing next step`);
  }
  /* Keyless-first: no surplus row may outrank a filled row. */
  const worstFilled = Math.max(...SEED_FILL_ROWS.map((r) => AUTH_RANK[r.authClass]));
  const bestSurplus = Math.min(...SEED_FILL_SURPLUS.map((r) => AUTH_RANK[r.authClass]));
  if (SEED_FILL_SURPLUS.length && worstFilled > bestSurplus)
    p.push('fill selection is not keyless-first');
  /* Inventories: exactly the 30 platform lists, parts sum, thin
   * copied, dispositions sum, UNKNOWN never zero. */
  const inv = inventorySeedFillCounts();
  if (inv.lists !== PLATFORM_INVENTORY_LISTS.length)
    p.push('inventory rows != platform lists');
  if (inv.filledFromExisting + inv.accountedThinNamed + inv.accountedNoGap
    + inv.ownerGated + inv.noFillInRepo !== inv.lists)
    p.push('inventory dispositions do not sum to lists');
  const listById = new Map(PLATFORM_INVENTORY_LISTS.map((l) => [l.id, l]));
  for (const r of INVENTORY_SEED_FILL_ROWS) {
    const l = listById.get(r.listId);
    if (!l) { p.push(`unknown list ${r.listId}`); continue; }
    const sum = r.parts.wired + r.parts.catalog + r.parts.faded
      + r.parts.gap + r.parts.avoid;
    if (sum !== r.total || r.total !== l.total)
      p.push(`${r.listId} parts do not sum to total`);
    if (r.thin.join('|') !== l.thin.join('|'))
      p.push(`${r.listId} thin not copied verbatim`);
    if ((r.parts.gap > 0 || r.thin.length > 0)
      && r.disposition === 'ACCOUNTED_NO_GAP')
      p.push(`${r.listId} thin/gap list claimed no-gap`);
    if (r.disposition === 'FILLED_FROM_EXISTING'
      && (r.fillCount === null || !r.fillRegistry))
      p.push(`${r.listId} filled claim without derived count/registry`);
    if (r.disposition !== 'FILLED_FROM_EXISTING'
      && r.disposition !== 'ACCOUNTED_THIN_NAMED' && r.fillCount !== null)
      p.push(`${r.listId} fill count must be UNKNOWN (null), never zero`);
    if (!r.faded || !r.inert || r.canExecute !== false)
      p.push(`${r.listId} must stay faded/inert, execution off`);
    if (/guaranteed|never losing|verified live|whole-world done/i
      .test(r.fillTruth)) p.push(`${r.listId} overclaim in fillTruth`);
  }
  if (seedFillCanExecute() !== false) p.push('CAN_EXECUTE promoted');
  return p;
}
