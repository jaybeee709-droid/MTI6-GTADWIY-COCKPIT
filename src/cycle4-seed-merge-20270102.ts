/* Jan2 2027 cycle4 Lane A: seed DISCOVERED merge.
 *
 * Performs the merge cycle3 audited as owed, as a pure derived
 * module: PROVIDER_REGISTRY_SEED (1,016 unique) + SEED_FILL_ROWS
 * (1,084 DISCOVERED) = 2,100 merged, parts 89 wired + 791
 * catalog + 131 faded + 1,084 discovered + 5 avoid, gap 0.
 * Surplus 382 (B237 + C145) stays BEYOND the 2,100, sequenced
 * into the owner-tap queue after the 316 filled B rows:
 * 316 + 237 + 145 = 698 taps owed, series never summed into
 * the target. Every merged DISCOVERED row stays faded/inert,
 * connected 0, live 0, execution DISABLED; no signup, key,
 * wallet or trade is performed or implied by listing a row.
 *
 * NO shared registry/pin edits here: provider-registry-2100,
 * platform-inventory-completeness and inventory-seed-fill are
 * read-only inputs. PIN_DELTAS_FOR_INTEGRATOR names the exact
 * shared-file changes that fold this merge into the seed. */
import {
  PROVIDER_REGISTRY_SEED, PROVIDER_TARGET, providerRegistryCounts,
} from './provider-registry-2100.ts';
import {
  SEED_FILL_ROWS, SEED_FILL_SURPLUS, seedFillCounts, seedFillNorm,
  type SeedFillRow,
} from './inventory-seed-fill-20270101.ts';

export const CYCLE4_SEED_MERGE_DATE = '2027-01-02' as const;
export const CYCLE4_SEED_MERGE_EXECUTION = 'DISABLED' as const;
export function cycle4SeedMergeCanExecute(): false { return false; }

/* Dedupe rules, in application order. The merge below is the
 * executable form of this list; the validator re-checks each. */
export const SEED_MERGE_DEDUPE_RULES = [
  'R1 identity is the registry normalized id: lowercase, parenthetical stripped, non-alphanumeric collapsed (seedFillNorm, same key provider-registry-2100 dedupes on); a fill row whose id != norm(name) is refused, never re-keyed silently',
  'R2 seed wins: existing seed rows are admitted first and verbatim; a DISCOVERED row colliding with a seed id is dropped and recorded, never overwriting seed truth (freeAccess/lane/relation)',
  'R3 first wins inside the fill: fill rows are admitted in their keyless-first ranked order (A, F, G, B, C; stable by source order); a later same-id row is dropped and recorded',
  'R4 excluded names never merge: empty id and /deepseek/ ids are refused outright, matching provider-registry-2100',
  'R5 surplus never merges: SURPLUS_BEYOND_TARGET rows are disjoint from the merged 2,100 by construction and are only sequenced into the owner-tap queue',
  'R6 DISCOVERED stays DISCOVERED: merging changes membership, not state — faded/inert, no wired/catalog inflation, A rows still owe a dated probe, B/C rows still owe the owner tap one by one',
] as const;

export interface MergedSeedRow {
  id: string;
  name: string;
  origin: 'SEED' | 'DISCOVERED_FILL';
  /** Seed rows keep their own freeAccess truth; fill rows are
   *  DISCOVERED only, never upgraded by the merge. */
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

const merged = new Map<string, MergedSeedRow>();
const collisions: MergeCollision[] = [];

for (const p of PROVIDER_REGISTRY_SEED) {
  merged.set(p.id, {
    id: p.id, name: p.name, origin: 'SEED', state: p.freeAccess,
    authClass: null, section: p.lane,
    connectionMethod: p.connectionMethod, sourceUrl: null,
    sourceFile: 'src/provider-registry-2100.ts',
    nextStep: 'Existing seed row; state unchanged by merge',
    faded: false, inert: false, canExecute: false,
    execution: 'DISABLED',
  });
}
for (const r of SEED_FILL_ROWS) {
  if (!r.id || /deepseek/.test(r.id)) {
    collisions.push({ id: r.id, name: r.name, reason: 'EXCLUDED' });
    continue;
  }
  if (r.id !== seedFillNorm(r.name)) {
    collisions.push({ id: r.id, name: r.name, reason: 'ID_NAME_MISMATCH' });
    continue;
  }
  const existing = merged.get(r.id);
  if (existing) {
    collisions.push({
      id: r.id, name: r.name,
      reason: existing.origin === 'SEED' ? 'SEED_WINS' : 'FILL_DUPLICATE',
    });
    continue;
  }
  merged.set(r.id, {
    id: r.id, name: r.name, origin: 'DISCOVERED_FILL',
    state: 'DISCOVERED', authClass: r.authClass, section: r.section,
    connectionMethod: r.hookupMethod, sourceUrl: r.sourceUrl,
    sourceFile: r.sourceFile, nextStep: r.nextStep,
    faded: true, inert: true, canExecute: false,
    execution: 'DISABLED',
  });
}

/** The merged 2,100: seed order first, then fill ranked order. */
export const MERGED_SEED_2100: MergedSeedRow[] = [...merged.values()];
export const SEED_MERGE_COLLISIONS: MergeCollision[] = collisions;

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
  return {
    target: PROVIDER_TARGET,
    seedUnique: seed.seedUnique, // 1016
    shortfallBefore: seed.shortfall, // 1084
    filledDiscovered: fill.filled, // 1084 = A371+F119+G278+B316
    mergedTotal: MERGED_SEED_2100.length, // 2100
    mergedUniqueIds: new Set(MERGED_SEED_2100.map((r) => r.id)).size,
    byOrigin, discoveredByAuth,
    collisions: SEED_MERGE_COLLISIONS.length,
    partsAfterMerge: fill.partsAfter, // 89+791+131+1084disc+0gap+5
    partsAfterSum: Object.values(fill.partsAfter).reduce((s, n) => s + n, 0),
    surplus: fill.surplus, // 382 = B237+C145, beyond target
    surplusByAuth: fill.byAuthSurplus,
    surplusInMerged: SEED_FILL_SURPLUS
      .filter((r) => merged.has(r.id)).length,
    tapQueueTotal: OWNER_TAP_QUEUE_SEQUENCED.length, // 698
    tapQueueByRank: queueByRank, // [316, 237, 145]
    connected: 0, live: 0,
    execution: CYCLE4_SEED_MERGE_EXECUTION,
    canExecute: false as const,
  };
}

/* Exact shared-file deltas for the integrator fold. Derived
 * values, so they cannot drift from the merge above. */
const c0 = cycle4SeedMergeCounts();
export const PIN_DELTAS_FOR_INTEGRATOR = [
  {
    file: 'src/provider-registry-2100.ts',
    change: 'Fold MERGED_SEED_2100 DISCOVERED_FILL rows into the seed build (add() loop or import this module)',
    from: `seedUnique ${c0.seedUnique}, shortfall ${c0.shortfallBefore}`,
    to: `seedUnique ${c0.mergedTotal}, shortfall 0`,
    warning: 'Mapping DISCOVERED to UNKNOWN_TRIAGE inflates byFree.UNKNOWN_TRIAGE 270 -> 1354 and the catalog bucket; add a DISCOVERED freeAccess class instead so wired/catalog never inflate',
  },
  {
    file: 'src/platform-inventory-completeness.ts',
    change: 'providers-2100 parts gain a discovered bucket (parts shape P(...) has none today)',
    from: 'wired 89 + catalog 791 + faded 131 + gap 1084 + avoid 5 = 2100',
    to: 'wired 89 + catalog 791 + faded 131 + discovered 1084 + gap 0 + avoid 5 = 2100',
    warning: 'Denominator text "Seed 1016 unique + shortfall 1084" is derived and follows automatically once the seed folds',
  },
  {
    file: 'src/inventory-seed-fill-20270101.ts',
    change: 'After the fold its pool dedupes against the enlarged seed: the 1084 filled ids drop as duplicates',
    from: 'grossPool 1472, duplicatesDropped 6, poolUnique 1466, filled 1084, surplus 382',
    to: 'duplicatesDropped 1090, poolUnique 382, filled 0, surplus 382 (shortfall already 0)',
    warning: 'Retire or re-point the fill module at the surplus queue in the same integrator edit, or its counts read as a regression',
  },
  {
    file: 'src/cycle3-seed-gaps-20270102.ts',
    change: 'SEED_MERGE_AUDIT flips once folded; header comments still cite the stale 1014/1086/380 series',
    from: 'mergedIntoSeed 0, mergeRemainsRows 1084, consumerImports 0',
    to: 'mergedIntoSeed 1084, mergeRemainsRows 0, consumerImports >= 1',
    warning: 'cycle3Problems() asserts mergedIntoSeed === 0 and will fail by design after the fold; update it with the fold',
  },
  {
    file: 'scripts/*-test.mjs (stale pins, already failing at base c6a8123)',
    change: 'Tests pinning seedUnique 1014 / shortfall 1086 / filled 1086 / surplus 380 predate the seed growing to 1016',
    from: '1014 / 1086 / 380 in inventory-fill-providers, inventory-seed-fill-20270101 (15/25 at base), keys-queue-next-d, lanes21-30, provider-triage-get-c/get2-c/get3-c/lane-d tests',
    to: '1016 / 1084 / 382 now; 2100 / 0 after the fold',
    warning: 'Pre-existing at c6a8123, not caused by this lane; re-pin in the integrator pass, never by editing assertions to match a wrong count',
  },
] as const;

export function cycle4SeedMergeProblems(): string[] {
  const p: string[] = [];
  const c = cycle4SeedMergeCounts();
  if (c.seedUnique + c.filledDiscovered !== c.target)
    p.push('seed + filled != target');
  if (c.mergedTotal !== c.target || c.mergedUniqueIds !== c.target)
    p.push('merged total/unique != 2100');
  if (c.byOrigin.SEED !== c.seedUnique
    || c.byOrigin.DISCOVERED_FILL !== c.filledDiscovered)
    p.push('merged origin parts do not sum to seed/filled');
  if (c.partsAfterSum !== c.target || c.partsAfterMerge.gap !== 0
    || c.partsAfterMerge.discovered !== c.filledDiscovered)
    p.push('parts after merge do not sum / gap not closed by discovered');
  if (Object.values(c.discoveredByAuth).reduce((s, n) => s + n, 0)
    !== c.filledDiscovered) p.push('discovered by-auth does not sum');
  if (c.collisions !== 0)
    p.push(`merge collisions recorded: ${SEED_MERGE_COLLISIONS
      .map((x) => `${x.id}:${x.reason}`).join(', ')}`);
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
      && (r.state !== 'DISCOVERED' || !r.faded || !r.inert))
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
