/* Jan 2 2027 scale-up Lane E: seed triage plan for the folded
 * 2,100-provider seed. Base: cycle8 integrate (read-only).
 * Integrator: copy to src/seed-triage-20270102.ts and the test
 * to scripts/seed-triage-20270102-test.mjs; no registry edits.
 *
 * Workers: this lane ran at depth 2/2 (no spawning), so the
 * work was done as four recorded sequential slices:
 *   slice 1 buckets   — recount derived from the folded seed
 *   slice 2 probes    — A371 keyless probe queue, sequenced
 *   slice 3 catalog   — F119 + G278 catalog/manual queue
 *   slice 4 taps      — B316 in-seed + surplus B237/C145 tap
 *                       queue, owner-only, sequenced last
 *
 * TRUTH (derived below, never re-typed into logic):
 *   seed 2,100 = base 1,016 + DISCOVERED 1,084
 *   base 1,016 = wired 89 + catalog 791 + faded 131 + avoid 5
 *   DISCOVERED 1,084 = A371 (keyless, dated probe owed)
 *     + F119 (repository/catalog) + G278 (manual/link-out)
 *     + B316 (free-key, owner tap owed); no C inside target
 *   surplus 382 = B237 + C145 sits BEYOND the 2,100 and is
 *     never summed into it
 *   owner taps owed 698 = 316 in-seed B + 237 surplus B
 *     + 145 surplus C, one by one, in that order
 *
 * This module is a PLAN and queues only. It performs no
 * signup, no key fetch, no OAuth, no probe, no fetch at all.
 * Every DISCOVERED row stays faded/inert until its own dated
 * probe (A) or the owner's own tap (B/C) lands; DISCOVERED
 * is not verified, not free-claimed, not connected, never
 * LIVE. Connected 0, live 0, execution DISABLED. Main
 * FROZEN, PR #1 HOLD. */
import {
  cycle4SeedMergeCounts, OWNER_TAP_QUEUE_SEQUENCED,
} from './cycle4-seed-merge-20270102.ts';
import {
  SEED_FILL_ROWS, SEED_FILL_SURPLUS, seedFillCounts,
  type SeedFillRow,
} from './inventory-seed-fill-20270101.ts';

export const SEED_TRIAGE_DATE = '2027-01-02' as const;
export const SEED_TRIAGE_EXECUTION = 'DISABLED' as const;
export function seedTriageCanExecute(): false { return false; }

/* ---- Slice 1: buckets -------------------------------------- */

export type SeedTriageBucketId =
  | 'BASE_SEED' | 'A_KEYLESS_PROBE' | 'F_CATALOG'
  | 'G_MANUAL' | 'B_OWNER_TAP_IN_SEED'
  | 'SURPLUS_B_OWNER_TAP' | 'SURPLUS_C_OWNER_TAP';

export interface SeedTriageBucket {
  id: SeedTriageBucketId;
  /** Derived count; buckets with inSeed=true sum to 2,100. */
  count: number;
  inSeed: boolean;
  authClass: 'A' | 'B' | 'C' | 'F' | 'G' | null;
  ownerAction: 'NONE' | 'TAP_ONE_BY_ONE';
  nextStep: string;
  /** What a row may claim before its step lands: nothing. */
  claimBeforeStep: 'UNCHANGED_BASE_TRUTH' | 'DISCOVERED_FADED_INERT';
}

const merge = cycle4SeedMergeCounts();
const fill = seedFillCounts();
const filledByAuth = fill.byAuthFilled;
const surplusByAuth = fill.byAuthSurplus;

export const SEED_TRIAGE_BUCKETS: SeedTriageBucket[] = [
  {
    id: 'BASE_SEED', count: merge.baseSeedUnique, inSeed: true,
    authClass: null, ownerAction: 'NONE',
    nextStep: 'No triage owed by this plan: base rows keep their own wired/catalog/faded/avoid truth (89+791+131+5); never re-counted as DISCOVERED',
    claimBeforeStep: 'UNCHANGED_BASE_TRUTH',
  },
  {
    id: 'A_KEYLESS_PROBE', count: filledByAuth.A ?? 0, inSeed: true,
    authClass: 'A', ownerAction: 'NONE',
    nextStep: 'Dated keyless probe in KEYLESS_PROBE_QUEUE order; pass = CONNECTION_TESTED with date, never LIVE; fail/blocked stays DISCOVERED faded/inert',
    claimBeforeStep: 'DISCOVERED_FADED_INERT',
  },
  {
    id: 'F_CATALOG', count: filledByAuth.F ?? 0, inSeed: true,
    authClass: 'F', ownerAction: 'NONE',
    nextStep: 'Repository/catalog licence + freshness check in CATALOG_MANUAL_QUEUE order; catalog discovery only, never bright as live data',
    claimBeforeStep: 'DISCOVERED_FADED_INERT',
  },
  {
    id: 'G_MANUAL', count: filledByAuth.G ?? 0, inSeed: true,
    authClass: 'G', ownerAction: 'NONE',
    nextStep: 'Manual import / official link-out only, licence recorded per source; freshness is the import date, never LIVE',
    claimBeforeStep: 'DISCOVERED_FADED_INERT',
  },
  {
    id: 'B_OWNER_TAP_IN_SEED', count: filledByAuth.B ?? 0,
    inSeed: true, authClass: 'B', ownerAction: 'TAP_ONE_BY_ONE',
    nextStep: 'Owner tap only, one by one (tap queue seq 1-316): free signup on the provider screen, secure paste to Netlify env NAME only, dated TEST LIVE; skip on hard captcha/charge/ID',
    claimBeforeStep: 'DISCOVERED_FADED_INERT',
  },
  {
    id: 'SURPLUS_B_OWNER_TAP', count: surplusByAuth.B ?? 0,
    inSeed: false, authClass: 'B', ownerAction: 'TAP_ONE_BY_ONE',
    nextStep: 'Beyond the 2,100: owner tap only after in-seed B (tap queue seq 317-553); a landed tap joins as catalog, it never inflates the 2,100 seed count',
    claimBeforeStep: 'DISCOVERED_FADED_INERT',
  },
  {
    id: 'SURPLUS_C_OWNER_TAP', count: surplusByAuth.C ?? 0,
    inSeed: false, authClass: 'C', ownerAction: 'TAP_ONE_BY_ONE',
    nextStep: 'Beyond the 2,100, last: owner OAuth authorize on the provider screen (tap queue seq 554-698), dated read probe after; stored is not connected',
    claimBeforeStep: 'DISCOVERED_FADED_INERT',
  },
];

/* ---- Slice 2: A371 keyless probe queue, sequenced ---------- */

/** Probes run in bounded waves; a wave never starts until the
 *  previous wave's outcomes are recorded. */
export const KEYLESS_PROBE_WAVE_SIZE = 25;

export const KEYLESS_PROBE_RULES = [
  'P1 docs first: confirm the keyless endpoint in the official docs at sourceUrl; if a key/account/captcha is actually required, stop and reclassify the row to the owner-tap queue — never sign up, never fetch a key',
  'P2 one bounded read per row: single GET, small page/limit, descriptive User-Agent, no pagination crawl, no bulk download',
  'P3 429/402 = hard stop: wave stops immediately, no retry, no rotation, no second account; row stays DISCOVERED with the dated RATE_LIMITED_HARD_STOP outcome',
  'P4 record per row: date, endpoint, status, rate-limit headers, licence/attribution fields; licence UNKNOWN stays a named gap, never assumed free',
  'P5 pass promotes only to dated CONNECTION_TESTED, never LIVE and never wired-bright without a gateway leg; fail/blocked stays DISCOVERED faded/inert',
  'P6 quota steps down, never charges: keyless public instances are fair-use; volume use needs self-host or the owner tap, not harder probing',
] as const;

export interface KeylessProbeRow {
  seq: number;
  wave: number;
  id: string; name: string; section: string;
  hookupMethod: string;
  /** Official docs/source URL; the probe endpoint is read
   *  from here at probe time (rule P1), never guessed. */
  sourceUrl: string;
  sourceFile: string;
  authClass: 'A';
  state: 'DISCOVERED';
  probeOwed: true;
  signupPerformed: false;
  keyFetched: false;
  faded: true; inert: true; canExecute: false;
}

/* Source order is the ranked pool order (keyless-first fold),
 * so the queue is reproducible and auditable row by row. */
export const KEYLESS_PROBE_QUEUE: KeylessProbeRow[] =
  SEED_FILL_ROWS.filter((r) => r.authClass === 'A')
    .map((r, i) => ({
      seq: i + 1,
      wave: Math.floor(i / KEYLESS_PROBE_WAVE_SIZE) + 1,
      id: r.id, name: r.name, section: r.section,
      hookupMethod: r.hookupMethod,
      sourceUrl: r.sourceUrl, sourceFile: r.sourceFile,
      authClass: 'A' as const, state: 'DISCOVERED' as const,
      probeOwed: true as const,
      signupPerformed: false as const, keyFetched: false as const,
      faded: true as const, inert: true as const,
      canExecute: false as const,
    }));

/* ---- Slice 3: F119 + G278 catalog/manual queue ------------- */

export interface CatalogManualRow {
  seq: number;
  id: string; name: string; section: string;
  hookupMethod: string;
  sourceUrl: string; sourceFile: string;
  authClass: 'F' | 'G';
  state: 'DISCOVERED';
  nextStep: string;
  signupPerformed: false;
  keyFetched: false;
  faded: true; inert: true; canExecute: false;
}

/* F (repository/catalog) before G (manual/link-out): the same
 * keyless-first rank the fold used. Neither class can ever be
 * bright as live data, whatever the licence check finds. */
export const CATALOG_MANUAL_QUEUE: CatalogManualRow[] =
  (['F', 'G'] as const)
    .flatMap((auth) => SEED_FILL_ROWS.filter((r) => r.authClass === auth))
    .map((r, i) => ({
      seq: i + 1,
      id: r.id, name: r.name, section: r.section,
      hookupMethod: r.hookupMethod,
      sourceUrl: r.sourceUrl, sourceFile: r.sourceFile,
      authClass: r.authClass as 'F' | 'G',
      state: 'DISCOVERED' as const,
      nextStep: r.nextStep,
      signupPerformed: false as const, keyFetched: false as const,
      faded: true as const, inert: true as const,
      canExecute: false as const,
    }));

/* ---- Slice 4: owner-tap queue (698), owner-only ------------ */

export interface SeedTriageTapRow {
  seq: number;
  rank: 1 | 2 | 3;
  series: 'FILLED_GAP' | 'SURPLUS_BEYOND_TARGET';
  id: string; name: string;
  authClass: 'B' | 'C';
  sourceUrl: string;
  nextStep: string;
  ownerTapOnly: true;
  /** Hard rules restated per row so no consumer can batch,
   *  pre-sign-up, or fetch a key on the owner's behalf. */
  oneByOne: true;
  signupPerformed: false;
  keyFetched: false;
  skipOn: 'HARD_CAPTCHA_OR_CHARGE_OR_ID';
  canExecute: false;
}

/* Sequencing is cycle4's, unchanged: in-seed B (316), then
 * surplus B (237), then surplus C (145). Re-exported here with
 * the no-signup/no-key-fetch guards made explicit per row. */
export const SEED_TRIAGE_TAP_QUEUE: SeedTriageTapRow[] =
  OWNER_TAP_QUEUE_SEQUENCED.map((q) => ({
    seq: q.seq, rank: q.rank, series: q.series,
    id: q.id, name: q.name, authClass: q.authClass,
    sourceUrl: q.sourceUrl, nextStep: q.nextStep,
    ownerTapOnly: true as const, oneByOne: true as const,
    signupPerformed: false as const, keyFetched: false as const,
    skipOn: 'HARD_CAPTCHA_OR_CHARGE_OR_ID' as const,
    canExecute: false as const,
  }));

/* ---- Triage plan: phases in order, gates named ------------- */

export interface SeedTriagePhase {
  phase: number;
  id: string;
  bucket: SeedTriageBucketId | 'ALL';
  rows: number;
  ownerAction: 'NONE' | 'TAP_ONE_BY_ONE';
  work: string;
  exitGate: string;
}

const bucketCount = (id: SeedTriageBucketId): number =>
  SEED_TRIAGE_BUCKETS.find((b) => b.id === id)?.count ?? 0;

export const SEED_TRIAGE_PLAN: SeedTriagePhase[] = [
  {
    phase: 0, id: 'FREEZE_COUNTS', bucket: 'ALL',
    rows: merge.seedUnique, ownerAction: 'NONE',
    work: 'Hold the folded counts (base 1016 + DISCOVERED 1084 = 2100, surplus 382 beyond); any new provider joins surplus, never edits a bucket count by hand',
    exitGate: 'seedTriageProblems() clean against the live registry',
  },
  {
    phase: 1, id: 'A_KEYLESS_PROBES', bucket: 'A_KEYLESS_PROBE',
    rows: bucketCount('A_KEYLESS_PROBE'), ownerAction: 'NONE',
    work: `Probe KEYLESS_PROBE_QUEUE in waves of ${KEYLESS_PROBE_WAVE_SIZE} under rules P1-P6; outcomes dated per row`,
    exitGate: 'Every A row CONNECTION_TESTED (dated) or DISCOVERED with a dated fail/blocked reason; zero signups, zero keys fetched',
  },
  {
    phase: 2, id: 'F_CATALOG_LICENCE', bucket: 'F_CATALOG',
    rows: bucketCount('F_CATALOG'), ownerAction: 'NONE',
    work: 'Licence + freshness check per catalog/repository row; record attribution, never present as live data',
    exitGate: 'Licence recorded or UNKNOWN named per row; rows stay catalog/faded',
  },
  {
    phase: 3, id: 'G_MANUAL_LINKOUT', bucket: 'G_MANUAL',
    rows: bucketCount('G_MANUAL'), ownerAction: 'NONE',
    work: 'Official link-out / manual import only; import date is the freshness label',
    exitGate: 'Link-out or dated import recorded per row; nothing claimed live',
  },
  {
    phase: 4, id: 'B_TAPS_IN_SEED', bucket: 'B_OWNER_TAP_IN_SEED',
    rows: bucketCount('B_OWNER_TAP_IN_SEED'),
    ownerAction: 'TAP_ONE_BY_ONE',
    work: 'Owner taps seq 1-316 one by one when he chooses; Muse prepares the screen, owner Register/Copy/paste, then wire + dated TEST LIVE',
    exitGate: 'Per row: dated TEST LIVE after his tap, or skipped (hard captcha/charge/ID) and named; stored is not connected',
  },
  {
    phase: 5, id: 'SURPLUS_B_TAPS', bucket: 'SURPLUS_B_OWNER_TAP',
    rows: bucketCount('SURPLUS_B_OWNER_TAP'),
    ownerAction: 'TAP_ONE_BY_ONE',
    work: 'Owner taps seq 317-553 one by one; landed rows join as catalog beyond the 2,100, seed count unchanged',
    exitGate: 'Same per-row gate as phase 4',
  },
  {
    phase: 6, id: 'SURPLUS_C_TAPS', bucket: 'SURPLUS_C_OWNER_TAP',
    rows: bucketCount('SURPLUS_C_OWNER_TAP'),
    ownerAction: 'TAP_ONE_BY_ONE',
    work: 'Owner OAuth seq 554-698 last, on the provider screen; dated read probe after each grant',
    exitGate: 'Dated read probe per grant or named skip; stored is not connected',
  },
];

/* ---- Counts + validator ------------------------------------ */

export function seedTriageCounts() {
  const inSeed = SEED_TRIAGE_BUCKETS.filter((b) => b.inSeed);
  const surplus = SEED_TRIAGE_BUCKETS.filter((b) => !b.inSeed);
  const discoveredInSeed = inSeed
    .filter((b) => b.id !== 'BASE_SEED')
    .reduce((s, b) => s + b.count, 0);
  return {
    target: merge.target, // 2100
    seedUnique: merge.seedUnique, // 2100
    baseSeed: bucketCount('BASE_SEED'), // 1016
    baseParts: { // 89+791+131+5 = 1016
      wired: merge.partsAfterMerge.wired,
      catalog: merge.partsAfterMerge.catalog,
      faded: merge.partsAfterMerge.faded,
      avoid: merge.partsAfterMerge.avoid,
    },
    discovered: discoveredInSeed, // 1084
    discoveredByAuth: { // A371+F119+G278+B316 = 1084, no C
      A: bucketCount('A_KEYLESS_PROBE'),
      F: bucketCount('F_CATALOG'),
      G: bucketCount('G_MANUAL'),
      B: bucketCount('B_OWNER_TAP_IN_SEED'),
      C: filledByAuth.C ?? 0,
    },
    inSeedSum: inSeed.reduce((s, b) => s + b.count, 0), // 2100
    surplus: surplus.reduce((s, b) => s + b.count, 0), // 382
    surplusByAuth: { // B237+C145 = 382, beyond target
      B: bucketCount('SURPLUS_B_OWNER_TAP'),
      C: bucketCount('SURPLUS_C_OWNER_TAP'),
    },
    probeQueue: KEYLESS_PROBE_QUEUE.length, // 371
    probeWaves: KEYLESS_PROBE_QUEUE.length === 0 ? 0
      : KEYLESS_PROBE_QUEUE[KEYLESS_PROBE_QUEUE.length - 1].wave, // 15
    catalogManualQueue: CATALOG_MANUAL_QUEUE.length, // 397
    tapQueue: SEED_TRIAGE_TAP_QUEUE.length, // 698
    tapQueueByRank: [1, 2, 3].map((rank) =>
      SEED_TRIAGE_TAP_QUEUE.filter((q) => q.rank === rank).length),
    planPhases: SEED_TRIAGE_PLAN.length,
    connected: 0, live: 0,
    signupsPerformed: 0, keysFetched: 0,
    execution: SEED_TRIAGE_EXECUTION,
    canExecute: false as const,
  };
}

const cleanHttps = (u: string): boolean =>
  u.startsWith('https://')
  && !/[?&](api[_-]?key|token|secret|password)=/i.test(u);

export function seedTriageProblems(): string[] {
  const p: string[] = [];
  const c = seedTriageCounts();
  if (c.baseSeed + c.discovered !== c.target
    || c.inSeedSum !== c.target || c.seedUnique !== c.target)
    p.push('in-seed buckets do not sum to 2100');
  if (Object.values(c.baseParts).reduce((s, n) => s + n, 0)
    !== c.baseSeed) p.push('base parts do not sum to base seed');
  if (Object.values(c.discoveredByAuth).reduce((s, n) => s + n, 0)
    !== c.discovered) p.push('discovered by-auth does not sum');
  if (c.discoveredByAuth.C !== 0)
    p.push('C row inside target; C is surplus-only');
  if (c.surplusByAuth.B + c.surplusByAuth.C !== c.surplus)
    p.push('surplus parts do not sum');
  if (c.probeQueue !== c.discoveredByAuth.A)
    p.push('probe queue != A bucket');
  if (c.catalogManualQueue
    !== c.discoveredByAuth.F + c.discoveredByAuth.G)
    p.push('catalog/manual queue != F+G buckets');
  if (c.tapQueueByRank.reduce((s, n) => s + n, 0) !== c.tapQueue
    || c.tapQueue !== c.discoveredByAuth.B + c.surplus)
    p.push('tap queue != in-seed B + surplus');
  /* Disjointness: probe + catalog/manual + in-seed taps cover
   * the DISCOVERED 1,084 exactly once; surplus taps disjoint. */
  const inSeedIds = [
    ...KEYLESS_PROBE_QUEUE.map((r) => r.id),
    ...CATALOG_MANUAL_QUEUE.map((r) => r.id),
    ...SEED_TRIAGE_TAP_QUEUE.filter((q) => q.rank === 1)
      .map((q) => q.id),
  ];
  if (inSeedIds.length !== c.discovered
    || new Set(inSeedIds).size !== c.discovered)
    p.push('probe+catalog+in-seed taps do not cover DISCOVERED once');
  const surplusIds = SEED_TRIAGE_TAP_QUEUE
    .filter((q) => q.rank > 1).map((q) => q.id);
  if (surplusIds.length !== c.surplus
    || surplusIds.some((id) => inSeedIds.includes(id)))
    p.push('surplus taps overlap the seed or miscount');
  if (SEED_FILL_SURPLUS.length !== c.surplus)
    p.push('surplus queue drifted from seed-fill surplus');
  const seqOk = (rows: Array<{ seq: number }>) =>
    rows.every((r, i) => r.seq === i + 1);
  if (!seqOk(KEYLESS_PROBE_QUEUE)) p.push('probe seq not contiguous');
  if (!seqOk(CATALOG_MANUAL_QUEUE)) p.push('catalog seq not contiguous');
  if (!seqOk(SEED_TRIAGE_TAP_QUEUE)) p.push('tap seq not contiguous');
  if (KEYLESS_PROBE_QUEUE.some((r, i) =>
    r.wave !== Math.floor(i / KEYLESS_PROBE_WAVE_SIZE) + 1))
    p.push('probe waves misassigned');
  const fgOrder = CATALOG_MANUAL_QUEUE.map((r) => r.authClass);
  if (fgOrder.some((a, i) => i > 0 && a === 'F'
    && fgOrder[i - 1] === 'G')) p.push('catalog queue not F before G');
  const rankOrder = SEED_TRIAGE_TAP_QUEUE.map((q) => q.rank);
  if (rankOrder.some((r, i) => i > 0 && r < rankOrder[i - 1]))
    p.push('tap ranks out of order');
  for (const r of KEYLESS_PROBE_QUEUE) {
    if (r.authClass !== 'A' || !r.probeOwed || r.signupPerformed
      || r.keyFetched || !r.faded || !r.inert || r.canExecute
      || r.state !== 'DISCOVERED')
      p.push(`${r.id} probe row promoted or signed up`);
    if (!cleanHttps(r.sourceUrl)) p.push(`${r.id} source not clean https`);
    if (/deepseek/.test(r.id)) p.push('excluded provider in probe queue');
  }
  for (const r of CATALOG_MANUAL_QUEUE) {
    if (r.signupPerformed || r.keyFetched || !r.faded || !r.inert
      || r.canExecute || r.state !== 'DISCOVERED')
      p.push(`${r.id} catalog row promoted or signed up`);
    if (!cleanHttps(r.sourceUrl)) p.push(`${r.id} source not clean https`);
  }
  for (const q of SEED_TRIAGE_TAP_QUEUE) {
    if (!q.ownerTapOnly || !q.oneByOne || q.signupPerformed
      || q.keyFetched || q.canExecute)
      p.push(`${q.id} tap row not owner-only/unsigned`);
    if (!/owner tap/i.test(q.nextStep))
      p.push(`${q.id} tap next step does not name owner tap`);
    if (!cleanHttps(q.sourceUrl)) p.push(`${q.id} source not clean https`);
  }
  const planRows = SEED_TRIAGE_PLAN.slice(1)
    .reduce((s, ph) => s + ph.rows, 0);
  if (planRows !== c.discovered + c.surplus)
    p.push('plan phases do not cover discovered + surplus');
  if (SEED_TRIAGE_PLAN.some((ph, i) => ph.phase !== i))
    p.push('plan phases not sequenced from 0');
  return p;
}

/* Rows the plan still owes work on, for status surfaces:
 * everything DISCOVERED, nothing claimed done. */
export function seedTriageOwed() {
  const c = seedTriageCounts();
  return {
    probesOwed: c.probeQueue,
    catalogManualOwed: c.catalogManualQueue,
    tapsOwed: c.tapQueue,
    tapsOwedInSeed: c.tapQueueByRank[0],
    tapsOwedSurplus: c.tapQueueByRank[1] + c.tapQueueByRank[2],
    connected: 0, live: 0, canExecute: false as const,
  };
}

export type { SeedFillRow };
