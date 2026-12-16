/* Wave 42 (2026-12-16, base 3f35e5f): earning-next audit,
 * API Tier 24 seam verdict, DEX depth-13 packet.
 *
 * Earning: the catalogue-depth queue was derived when
 * walkthroughs #1-#9 were built and Fetch was parked #10.
 * Since then #10-#14 landed (Fetch, InboxDollars, Pawns,
 * FireFaucet, Microsoft Rewards), so the raw queue can name
 * already-built members as "next". This audit filters the
 * queue against the built set and names the first genuinely
 * unbuilt member as next-prep candidate — preparation order
 * only, profitability UNKNOWN, no earnings figure, owner
 * joins alone outside MTI6, live seam NOT_CONNECTED.
 * Taxonomy: non-crypto money = Earnings; crypto earning
 * rates stay NOT_CONNECTED with no APY derived.
 *
 * API Tier 24: candidates/seams are NOT_CONNECTED catalog
 * only (packages/knowledge-data), outside the 84+7 panel;
 * KEY STORED is not connected, health UNMEASURED.
 *
 * DEX depth-13: depth-12 packet carried whole, plus the
 * depth-11 packet (present in base 3f35e5f, correcting
 * depth-12's not-in-base note) carried for agreement, and
 * partition/proof re-checks. Parked flips flagged only,
 * flipsApplied 0, rulings owed to Daniel. Observation only:
 * execution DISABLED, canExecute false, signing/broadcast
 * DISABLED, no numeric returns, no recommendation.
 * Pure: fetches nothing, connects nothing, spawns no worker. */
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  TIER24_CANDIDATES,
} from '../packages/knowledge-data/src/api-tier24-candidates';
import {
  TIER24_COUNT_PREVIEW, TIER24_SEAMS, validateTier24Seams,
} from '../packages/knowledge-data/src/api-tier24-seam';
import {
  dexIntelDepth12Packet, dexIntelDepth12Violations,
  type DexIntelDepth12Input, type DexIntelDepth12Packet,
} from './dex-intel-depth12';
import {
  dexIntelDepth11Packet, dexIntelDepth11Violations,
  type DexIntelDepth11Packet,
} from './dex-intel-depth11';

export const WAVE42_EXECUTION = 'DISABLED' as const;

/* Walkthrough subjects built through #19 (Gener8 #15
 * gap filled Wave70, TopCashback #19 Wave71; Honeygain #1 has
 * no *-walkthrough.ts file; others do). Surveys #4 covers
 * its seven panels. Derived in the suite from the files. */
export const BUILT_WALKTHROUGH_SUBJECTS: readonly string[] = [
  'honeygain', 'swagbucks', 'brave-rewards', 'surveys',
  'cointiply', 'kryptex', 'freecash', 'kashkick', 'mistplay',
  'fetch', 'inboxdollars', 'pawns', 'firefaucet',
  'microsoft-rewards', 'gener8', 'faucetcrypto', 'dutchycorp',
  'coingecko-candy', 'topcashback',
];

export interface EarningNextAudit {
  catalogueTotal: number;
  queueEligible: number;
  rawQueueIds: string[];
  alreadyBuiltInRawQueue: string[];
  nextPrepCandidate: {
    id: string; name: string; prepOrderAfterFilter: number;
    profitability: 'UNKNOWN'; liveSeam: 'NOT_CONNECTED';
    canExecute: false; blockersBeforeWalkthrough: string[];
  } | null;
  nextState: 'NEXT_PREP_CANDIDATE_NAMED' | 'QUEUE_EXHAUSTED_UNMEASURED';
  staleCatalogueDisplay: boolean;
  violations: string[];
}

export function earningNextAudit(queueLimit = 24): EarningNextAudit {
  const depth = earningCatalogueDepth(queueLimit);
  const built = new Set(BUILT_WALKTHROUGH_SUBJECTS);
  const rawQueueIds = depth.queue.map((q) => q.id);
  const alreadyBuiltInRawQueue = rawQueueIds.filter((id) => built.has(id));
  const remaining = depth.queue.filter((q) => !built.has(q.id));
  const next = remaining[0] ?? null;
  const violations: string[] = [];
  if (depth.canExecute !== false) violations.push('catalogue-can-execute');
  if (depth.liveSeam !== 'NOT_CONNECTED') violations.push('catalogue-live-seam');
  for (const q of depth.queue) {
    if (q.profitability !== 'UNKNOWN') violations.push(`profitability-claimed:${q.id}`);
    if (q.canExecute !== false) violations.push(`queue-can-execute:${q.id}`);
    if (q.liveSeam !== 'NOT_CONNECTED') violations.push(`queue-live-seam:${q.id}`);
  }
  const deferredSum = Object.values(depth.deferredByReason)
    .reduce((a, b) => a + b, 0);
  if (deferredSum + depth.queueEligible !== depth.total)
    violations.push('catalogue-partition');
  return {
    catalogueTotal: depth.total,
    queueEligible: depth.queueEligible,
    rawQueueIds,
    alreadyBuiltInRawQueue,
    nextPrepCandidate: next ? {
      id: next.id, name: next.name, prepOrderAfterFilter: 1,
      profitability: 'UNKNOWN', liveSeam: 'NOT_CONNECTED',
      canExecute: false,
      blockersBeforeWalkthrough: [...next.blockersBeforeWalkthrough],
    } : null,
    nextState: next ? 'NEXT_PREP_CANDIDATE_NAMED' : 'QUEUE_EXHAUSTED_UNMEASURED',
    /* The catalogue display still says #1-#9/Fetch parked;
     * that staleness is named, never silently repeated. */
    staleCatalogueDisplay: depth.display.includes('#1-#9'),
    violations,
  };
}

export interface Tier24Verdict {
  candidates: number;
  seams: number;
  allNotConnected: boolean;
  healthUnmeasured: boolean;
  preview: typeof TIER24_COUNT_PREVIEW;
  violations: string[];
}

export function tier24Verdict(): Tier24Verdict {
  const violations = [...validateTier24Seams()];
  for (const c of TIER24_CANDIDATES) {
    if (c.status !== 'NOT_CONNECTED') violations.push(`${c.id}:status`);
    if (c.verificationState !== 'UNVERIFIED') violations.push(`${c.id}:docs-claim`);
    if (c.id.toLowerCase().includes('deepseek')) violations.push('deepseek-present');
  }
  return {
    candidates: TIER24_CANDIDATES.length,
    seams: TIER24_SEAMS.length,
    allNotConnected: TIER24_SEAMS.every((s) => s.status === 'NOT_CONNECTED'
      && s.fetcher === null && s.panelLeg === null),
    healthUnmeasured: TIER24_SEAMS.every((s) => s.healthState === 'UNMEASURED'),
    preview: TIER24_COUNT_PREVIEW,
    violations,
  };
}

export interface DexDepth13Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth11State: 'PRESENT_IN_BASE_3F35E5F_CARRIED_WHOLE';
  depth12: DexIntelDepth12Packet;
  depth11: DexIntelDepth11Packet;
  depth11Depth12AgreeOnFlips: boolean;
  parkedFlipsFlagged: { flipsApplied: 0; flagged: number; rulingOwed: string[] };
  canExecuteProofs: number;
  violations: string[];
  note: string;
}

export function dexIntelDepth13Packet(
  input: DexIntelDepth12Input = {},
): DexDepth13Packet {
  const depth12 = dexIntelDepth12Packet(input);
  const depth11 = dexIntelDepth11Packet(input);
  const violations: string[] = [
    ...dexIntelDepth12Violations(input, depth12).map((v) => `depth12:${v}`),
    ...dexIntelDepth11Violations(input, depth11).map((v) => `depth11:${v}`),
  ];
  const agree = depth11.parkedFlipsFlagged.flipsApplied === 0
    && depth12.parkedFlipsFlagged.flipsApplied === 0
    && depth11.parkedFlipsFlagged.flagged
      === depth12.parkedFlipsFlagged.flagged;
  if (!agree) violations.push('depth11-depth12-flip-disagreement');
  if (depth12.quote12) {
    const q = depth12.quote12;
    const lanes = q.lanesMeasuredAtEverySize.length
      + q.lanesMeasuredAtNoSize.length + q.lanesPartiallyMeasured.length;
    if (lanes === 0 && q.sizesTotal > 0) violations.push('depth13-quote-partition-empty');
    const dup = [...q.lanesMeasuredAtEverySize, ...q.lanesMeasuredAtNoSize,
      ...q.lanesPartiallyMeasured];
    if (new Set(dup).size !== dup.length) violations.push('depth13-quote-lane-duplicated');
  }
  if (depth12.liquidity12 && !depth12.liquidity12.partitionExact)
    violations.push('depth13-liquidity-partition');
  for (const p of depth12.canExecuteProofs)
    if (p.canExecute !== false || p.execution !== 'DISABLED')
      violations.push(`depth13-proof:${p.surface}`);
  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth11State: 'PRESENT_IN_BASE_3F35E5F_CARRIED_WHOLE',
    depth12, depth11,
    depth11Depth12AgreeOnFlips: agree,
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: depth12.parkedFlipsFlagged.flagged,
      rulingOwed: [...depth12.parkedFlipsFlagged.rulingOwed],
    },
    canExecuteProofs: depth12.canExecuteProofs.length,
    violations,
    note: 'Depth-13 evidence packet only: depth-12 and depth-11 packets carried whole and checked for flip agreement (DEX58 53+2+3+0=58 preserved inside them or drift flagged), parked seats flagged with rulings owed and zero flips applied, every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}

export function wave42Violations(
  input: DexIntelDepth12Input = {},
): string[] {
  return [
    ...earningNextAudit().violations.map((v) => `earning:${v}`),
    ...tier24Verdict().violations.map((v) => `tier24:${v}`),
    ...dexIntelDepth13Packet(input).violations.map((v) => `dex13:${v}`),
  ];
}
