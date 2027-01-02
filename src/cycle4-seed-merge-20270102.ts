/* Jan2 2027 cycle4 Lane A seed merge, folded cycle8 Lane A.
 *
 * Cycle4 performed the merge as a pure derived module and named
 * PIN_DELTAS_FOR_INTEGRATOR; cycle8 implemented those deltas:
 * provider-registry-2100 now folds the ranked DISCOVERED pool
 * (base 1,016 + discovered 1,084 = 2,100, shortfall 0) under a
 * DISCOVERED freeAccess class, so wired/catalog never inflate.
 * This module now VERIFIES the fold in the registry itself and
 * checks the frozen sweep snapshot against the live sweeps.
 * Surplus 382 (B237 + C145) stays BEYOND the 2,100, sequenced
 * into the owner-tap queue after the 316 filled B rows:
 * 316 + 237 + 145 = 698 taps owed, series never summed into
 * the target. Every DISCOVERED row stays faded/inert,
 * connected 0, live 0, execution DISABLED; no signup, key,
 * wallet or trade is performed or implied by listing a row. */
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_TARGET, providerRegistryCounts,
} from './provider-registry-2100.ts';
import {
  SEED_FILL_ROWS, SEED_FILL_SURPLUS, seedFillCounts, seedFillNorm,
  type SeedFillRow,
} from './inventory-seed-fill-20270101.ts';
import {
  DISCOVERED_POOL_RANKED, INVENTORY_FILL_CANDIDATES, AUTH_RANK,
  type SeedFillAuth,
} from './provider-discovered-pool-20270102.ts';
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

export const CYCLE4_SEED_MERGE_DATE = '2027-01-02' as const;
export const CYCLE4_SEED_MERGE_EXECUTION = 'DISABLED' as const;
export function cycle4SeedMergeCanExecute(): false { return false; }

/* Dedupe rules, in application order. The fold in
 * provider-registry-2100 is the executable form; the validator
 * below re-checks each against the folded seed. */
export const SEED_MERGE_DEDUPE_RULES = [
  'R1 identity is the registry normalized id: lowercase, parenthetical stripped, non-alphanumeric collapsed (seedFillNorm, same key provider-registry-2100 dedupes on); a pool row whose id != norm(name) is refused, never re-keyed silently',
  'R2 base seed wins: base rows are admitted first and verbatim; a DISCOVERED pool row colliding with a base id is skipped, never overwriting base truth (freeAccess/lane/relation)',
  'R3 first wins inside the pool: pool rows are ranked keyless-first (A, F, G, B, C; stable by source order); a later same-id row is dropped and recorded',
  'R4 excluded names never merge: empty id and /deepseek/ ids are refused outright, matching provider-registry-2100',
  'R5 surplus never merges: SURPLUS_BEYOND_TARGET rows are disjoint from the folded 2,100 and are only sequenced into the owner-tap queue',
  'R6 DISCOVERED stays DISCOVERED: folding changes membership, not state — faded/inert, own freeAccess class, no wired/catalog inflation, A rows still owe a dated probe, B/C rows still owe the owner tap one by one',
] as const;

export interface MergedSeedRow {
  id: string;
  name: string;
  origin: 'SEED' | 'DISCOVERED_FILL';
  /** Base rows keep their own freeAccess truth; folded rows
   *  are DISCOVERED only, never upgraded by the fold. */
  state: string;
  authClass: SeedFillRow['authClass'] | null;
  section: string;
  connectionMethod: string;
  sourceUrl: string | null;
  sourceFile: string;
  nextStep: string;
  faded: boolean;
  inert: boolean;
  canExecute: false;
  execution: 'DISABLED';
}

export interface MergeCollision {
  id: string; name: string;
  reason: 'SEED_WINS' | 'FILL_DUPLICATE' | 'EXCLUDED' | 'ID_NAME_MISMATCH';
}

const poolById = new Map(DISCOVERED_POOL_RANKED.map((r) => [r.id, r]));

/** The folded 2,100 as it sits in the registry seed. */
export const MERGED_SEED_2100: MergedSeedRow[] = PROVIDER_REGISTRY_SEED.map((p) => {
  const pool = p.freeAccess === 'DISCOVERED' ? poolById.get(p.id) : undefined;
  return {
    id: p.id, name: p.name,
    origin: p.freeAccess === 'DISCOVERED' ? 'DISCOVERED_FILL' as const : 'SEED' as const,
    state: p.freeAccess,
    authClass: pool?.authClass ?? null,
    section: p.lane,
    connectionMethod: p.connectionMethod,
    sourceUrl: pool?.sourceUrl ?? null,
    sourceFile: pool?.sourceFile ?? 'src/provider-registry-2100.ts',
    nextStep: pool?.nextStep ?? 'Existing base seed row; state unchanged by fold',
    faded: p.freeAccess === 'DISCOVERED',
    inert: p.freeAccess === 'DISCOVERED',
    canExecute: false as const,
    execution: 'DISABLED' as const,
  };
});

/* Collisions the fold had to refuse, re-derived: pool rows
 * whose id sits in the seed under a non-DISCOVERED class
 * (base wins), plus excluded/mismatched pool rows. */
export const SEED_MERGE_COLLISIONS: MergeCollision[] = DISCOVERED_POOL_RANKED
  .flatMap((r): MergeCollision[] => {
    if (!r.id || /deepseek/.test(r.id))
      return [{ id: r.id, name: r.name, reason: 'EXCLUDED' }];
    if (r.id !== seedFillNorm(r.name))
      return [{ id: r.id, name: r.name, reason: 'ID_NAME_MISMATCH' }];
    const inSeed = PROVIDER_REGISTRY_SEED.find((p) => p.id === r.id);
    if (inSeed && inSeed.freeAccess !== 'DISCOVERED')
      return [{ id: r.id, name: r.name, reason: 'SEED_WINS' }];
    return [];
  });

/* Snapshot drift check: re-derive the ranked pool from the
 * live sweeps 1-12 + candidates and compare id sequence and
 * row fields against the frozen snapshot pool the registry
 * folded. Any drift fails the validator; regenerating
 * provider-discovered-rows-20270102 is then owed. */
interface SweepLike {
  name: string; section: string; hookupMethod: string;
  authClass: string; costClass: string; sourceUrl: string;
}
const LIVE_SWEEPS: Array<[string, readonly SweepLike[]]> = [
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
function liveRankedPoolIds(): string[] {
  const seen = new Set<string>();
  const rows: Array<{ id: string; auth: SeedFillAuth; order: number }> = [];
  let order = 0;
  const offer = (id: string, auth: SeedFillAuth) => {
    if (seen.has(id) || /deepseek/.test(id)) return;
    seen.add(id);
    rows.push({ id, auth, order: order++ });
  };
  for (const [, sweep] of LIVE_SWEEPS)
    for (const r of sweep) offer(seedFillNorm(r.name), r.authClass as SeedFillAuth);
  for (const c of INVENTORY_FILL_CANDIDATES) offer(c.id, 'A');
  return rows
    .sort((a, b) => AUTH_RANK[a.auth] - AUTH_RANK[b.auth] || a.order - b.order)
    .map((r) => r.id);
}
export const SNAPSHOT_DRIFT_IDS: string[] = (() => {
  const live = liveRankedPoolIds();
  const snap = DISCOVERED_POOL_RANKED.map((r) => r.id);
  const drift: string[] = [];
  if (live.length !== snap.length) drift.push(`length:${live.length}!=${snap.length}`);
  for (let i = 0; i < Math.min(live.length, snap.length); i += 1)
    if (live[i] !== snap[i]) drift.push(`rank${i}:${live[i]}!=${snap[i]}`);
  return drift;
})();

/* Owner-tap queue, sequenced row by row: filled B inside the
 * target first, then surplus B, then surplus C last. Sequence
 * numbers are the one-by-one order; nothing is signed up,
 * fetched or stored by being queued. */
export interface TapQueueRow {
  seq: number;
  rank: 1 | 2 | 3;
  series: 'FILLED_GAP' | 'SURPLUS_BEYOND_TARGET';
  id: string; name: string;
  authClass: 'B' | 'C';
  sourceUrl: string;
  nextStep: string;
  ownerTapOnly: true;
  signupPerformed: false;
  canExecute: false;
}
const tapSource: Array<[1 | 2 | 3, TapQueueRow['series'], SeedFillRow[]]> = [
  [1, 'FILLED_GAP', SEED_FILL_ROWS.filter((r) => r.authClass === 'B')],
  [2, 'SURPLUS_BEYOND_TARGET', SEED_FILL_SURPLUS.filter((r) => r.authClass === 'B')],
  [3, 'SURPLUS_BEYOND_TARGET', SEED_FILL_SURPLUS.filter((r) => r.authClass === 'C')],
];
export const OWNER_TAP_QUEUE_SEQUENCED: TapQueueRow[] = tapSource
  .flatMap(([rank, series, rows]) => rows.map((r) => ({
    rank, series, id: r.id, name: r.name,
    authClass: r.authClass as 'B' | 'C',
    sourceUrl: r.sourceUrl, nextStep: r.nextStep,
    ownerTapOnly: true as const, signupPerformed: false as const,
    canExecute: false as const,
  })))
  .map((r, i) => ({ seq: i + 1, ...r }));

export function cycle4SeedMergeCounts() {
  const seed = providerRegistryCounts();
  const fill = seedFillCounts();
  const byOrigin = { SEED: 0, DISCOVERED_FILL: 0 };
  const discoveredByAuth: Record<string, number> = {};
  for (const r of MERGED_SEED_2100) {
    byOrigin[r.origin] += 1;
    if (r.origin === 'DISCOVERED_FILL' && r.authClass)
      discoveredByAuth[r.authClass] = (discoveredByAuth[r.authClass] ?? 0) + 1;
  }
  const queueByRank = [1, 2, 3].map(
    (rank) => OWNER_TAP_QUEUE_SEQUENCED.filter((q) => q.rank === rank).length);
  const seedIds = new Set(PROVIDER_REGISTRY_SEED.map((p) => p.id));
  return {
    target: PROVIDER_TARGET,
    baseSeedUnique: seed.baseSeedUnique, // 1016
    seedUnique: seed.seedUnique, // 2100 folded
    shortfallBefore: fill.shortfallBefore, // 1084 gap closed
    shortfallAfter: seed.shortfall, // 0
    filledDiscovered: fill.filled, // 1084 = A371+F119+G278+B316
    mergedTotal: MERGED_SEED_2100.length, // 2100
    mergedUniqueIds: new Set(MERGED_SEED_2100.map((r) => r.id)).size,
    byOrigin, discoveredByAuth,
    collisions: SEED_MERGE_COLLISIONS.length,
    snapshotDrift: SNAPSHOT_DRIFT_IDS.length,
    partsAfterMerge: fill.partsAfter, // 89+791+131+1084disc+0gap+5
    partsAfterSum: Object.values(fill.partsAfter).reduce((s, n) => s + n, 0),
    surplus: fill.surplus, // 382 = B237+C145, beyond target
    surplusByAuth: fill.byAuthSurplus,
    surplusInMerged: SEED_FILL_SURPLUS
      .filter((r) => seedIds.has(r.id)).length,
    tapQueueTotal: OWNER_TAP_QUEUE_SEQUENCED.length, // 698
    tapQueueByRank: queueByRank, // [316, 237, 145]
    connected: 0, live: 0,
    execution: CYCLE4_SEED_MERGE_EXECUTION,
    canExecute: false as const,
  };
}

/* PIN_DELTAS as implemented cycle8 Lane A (Jan2 2027). Items
 * 1-4 done in this lane; item 5 (downstream stale pins) is
 * the integrator's re-pin pass, never by editing assertions
 * to match a wrong count. */
const c0 = cycle4SeedMergeCounts();
export const PIN_DELTAS_FOR_INTEGRATOR = [
  {
    file: 'src/provider-registry-2100.ts',
    status: 'IMPLEMENTED_CYCLE8',
    change: 'DISCOVERED freeAccess class added; ranked pool folded in add() loop (pool extracted to provider-discovered-pool-20270102 + frozen sweep snapshot, sweeps import registry-dependent profile batches so direct import is circular)',
    from: `seedUnique ${c0.baseSeedUnique}, shortfall ${c0.shortfallBefore}`,
    to: `seedUnique ${c0.seedUnique} (base ${c0.baseSeedUnique} + discovered ${c0.filledDiscovered}), shortfall ${c0.shortfallAfter}`,
    warning: 'UNKNOWN_TRIAGE stays 270 and catalog stays 791; DISCOVERED is its own bucket, wired/catalog never inflate',
  },
  {
    file: 'src/platform-inventory-completeness.ts',
    status: 'IMPLEMENTED_CYCLE8',
    change: 'InventoryParts gains discovered bucket; providers-2100 parts derive it from byFree.DISCOVERED',
    from: 'wired 89 + catalog 791 + faded 131 + gap 1084 + avoid 5 = 2100',
    to: 'wired 89 + catalog 791 + faded 131 + discovered 1084 + gap 0 + avoid 5 = 2100',
    warning: 'Denominator derives from registry counts and follows automatically',
  },
  {
    file: 'src/inventory-seed-fill-20270101.ts',
    status: 'IMPLEMENTED_CYCLE8',
    change: 'Re-pointed at folded registry: filled = pool rows in seed as DISCOVERED, surplus = pool rows beyond target; pool construction extracted to provider-discovered-pool-20270102',
    from: 'grossPool 1472, duplicatesDropped 6, poolUnique 1466, filled 1084, surplus 382 (pre-fold, merge owed)',
    to: 'grossPool 1472, duplicatesDropped 6, poolUnique 1466, filled 1084 in-seed DISCOVERED, surplus 382 beyond target, shortfallAfter 0',
    warning: 'Counts read as folded truth; surplus queue is the owner-tap series, never summed into the 2,100',
  },
  {
    file: 'src/cycle3-seed-gaps-20270102.ts',
    status: 'IMPLEMENTED_CYCLE8',
    change: 'SEED_MERGE_AUDIT flipped to folded; stale 1014/1086/380 comments corrected to 1016/1084/382',
    from: 'mergedIntoSeed 0, mergeRemainsRows 1084, consumerImports 0',
    to: 'mergedIntoSeed 1084, mergeRemainsRows 0, consumerImports 2',
    warning: 'cycle3Problems() now asserts the fold; camera/property hunts unchanged',
  },
  {
    file: 'scripts/*-test.mjs + downstream seed-count pins',
    status: 'OWED_INTEGRATOR',
    change: 'Tests/modules pinning seedUnique 1016 / shortfall 1084 / hunt quotas = shortfall predate the fold; scoped tests for the four folded modules + inventory-fill-providers re-pinned cycle8',
    from: '1016 / 1084 in downstream pins (keys-queue-next-d, lanes21-30, provider-triage-get-c/get2-c/get3-c/lane-d, inventory-fill-batch2, awesome-selfhosted-triage projections)',
    to: '2100 seed (base 1016 + discovered 1084) / shortfall 0; projections that add candidates to the seed must not double-count DISCOVERED rows',
    warning: 'Re-pin in the integrator pass with full build/smoke + bundle check (registry lazy chunk now carries the 182KB sweep snapshot); never edit assertions to match a wrong count',
  },
] as const;

export function cycle4SeedMergeProblems(): string[] {
  const p: string[] = [];
  const c = cycle4SeedMergeCounts();
  if (c.baseSeedUnique + c.filledDiscovered !== c.target)
    p.push('base seed + filled != target');
  if (c.seedUnique !== c.target || c.shortfallAfter !== 0)
    p.push('folded seed != target or shortfall not 0');
  if (c.mergedTotal !== c.target || c.mergedUniqueIds !== c.target)
    p.push('merged total/unique != 2100');
  if (c.byOrigin.SEED !== c.baseSeedUnique
    || c.byOrigin.DISCOVERED_FILL !== c.filledDiscovered)
    p.push('merged origin parts do not sum to base/filled');
  if (c.partsAfterSum !== c.target || c.partsAfterMerge.gap !== 0
    || c.partsAfterMerge.discovered !== c.filledDiscovered)
    p.push('parts after merge do not sum / gap not closed by discovered');
  if (Object.values(c.discoveredByAuth).reduce((s, n) => s + n, 0)
    !== c.filledDiscovered) p.push('discovered by-auth does not sum');
  if (c.collisions !== 0)
    p.push(`merge collisions recorded: ${SEED_MERGE_COLLISIONS
      .map((x) => `${x.id}:${x.reason}`).join(', ')}`);
  if (c.snapshotDrift !== 0)
    p.push(`sweep snapshot drift vs live sweeps: ${SNAPSHOT_DRIFT_IDS.slice(0, 5).join(', ')}`);
  if (c.surplusInMerged !== 0) p.push('surplus leaked into merged target');
  if ((c.surplusByAuth.B ?? 0) + (c.surplusByAuth.C ?? 0) !== c.surplus)
    p.push('surplus parts do not sum');
  if (c.tapQueueByRank.reduce((s, n) => s + n, 0) !== c.tapQueueTotal)
    p.push('tap queue ranks do not sum');
  if (OWNER_TAP_QUEUE_SEQUENCED.some((q, i) => q.seq !== i + 1))
    p.push('tap queue sequence not contiguous from 1');
  if (new Set(OWNER_TAP_QUEUE_SEQUENCED.map((q) => q.id)).size
    !== c.tapQueueTotal) p.push('duplicate id in tap queue');
  const rankOrder = OWNER_TAP_QUEUE_SEQUENCED.map((q) => q.rank);
  if (rankOrder.some((r, i) => i > 0 && r < rankOrder[i - 1]))
    p.push('tap queue ranks out of order');
  for (const r of MERGED_SEED_2100) {
    if (r.canExecute || r.execution !== 'DISABLED')
      p.push(`${r.id} execution not disabled`);
    if (/deepseek/.test(r.id)) p.push('excluded provider merged');
    if (r.origin === 'DISCOVERED_FILL'
      && (r.state !== 'DISCOVERED' || !r.faded || !r.inert || !r.authClass))
      p.push(`${r.id} discovered row not faded/inert DISCOVERED`);
    if (r.sourceUrl && (!r.sourceUrl.startsWith('https://')
      || /[?&](api[_-]?key|token|secret|password)=/i.test(r.sourceUrl)))
      p.push(`${r.id} source url not clean https`);
  }
  for (const q of OWNER_TAP_QUEUE_SEQUENCED) {
    if (!q.ownerTapOnly || q.signupPerformed || q.canExecute)
      p.push(`${q.id} tap row not owner-tap-only/unsigned`);
    if (!/owner tap/i.test(q.nextStep))
      p.push(`${q.id} tap row next step does not name owner tap`);
  }
  return p;
}
