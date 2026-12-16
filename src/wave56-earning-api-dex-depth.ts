/* Wave56 (2026-12-16, base e95dee7): earning next after #17
 * (CoinGecko Candy #18, queue 8, Gener8 #15 gap flagged),
 * API Tier 26 NOT_CONNECTED catalog, DEX depth-15
 * observation packet. One verdict joining the three without
 * changing any: profitability UNKNOWN, points perks not
 * cash, KEY STORED != CONNECTED, health UNMEASURED,
 * DeepSeek excluded, parked DEX flips flagged only with
 * ruling owed to Daniel. Execution DISABLED, canExecute
 * false. Pure: fetches/connects/spawns nothing. */
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  COINGECKO_CANDY_GENER8_GAP, COINGECKO_CANDY_SOURCE,
  COINGECKO_CANDY_WALKTHROUGH_NUMBER, coinGeckoCandySummary,
} from './coingecko-candy-walkthrough';
import {
  TIER26_CANDIDATES,
} from '../packages/knowledge-data/src/api-tier26-candidates';
import {
  TIER26_COUNT_PREVIEW, TIER26_SEAMS, validateTier26Seams,
} from '../packages/knowledge-data/src/api-tier26-seam';
import {
  dexIntelDepth15Packet, dexIntelDepth15Violations,
  type DexIntelDepth15Input,
} from './dex-intel-depth15';

export const WAVE56_EXECUTION = 'DISABLED' as const;

export interface Wave56Verdict {
  execution: 'DISABLED';
  canExecute: false;
  earning: {
    subjectId: string; walkthroughNumber: number;
    queuePositionAfterFetch: number | null;
    nextAfterWalkthrough: 17;
    gener8Gap: typeof COINGECKO_CANDY_GENER8_GAP;
    truth: string; profitability: 'UNKNOWN';
    liveSeam: 'NOT_CONNECTED'; sourcesTotal: number;
  };
  tier26: {
    candidates: number; seams: number;
    allNotConnected: boolean; healthUnmeasured: boolean;
    preview: typeof TIER26_COUNT_PREVIEW;
  };
  dex15: {
    flipsApplied: 0; flagged: number; rulingOwed: string[];
    agreeOnFlips: boolean; canExecuteProofs: number;
  };
  violations: string[];
  note: string;
}

export function wave56Verdict(
  input: DexIntelDepth15Input = {},
): Wave56Verdict {
  const violations: string[] = [];
  const depth = earningCatalogueDepth(16);
  const queueIds = depth.queue.map((q) => q.id);
  if (queueIds[7] !== 'coingecko-candy')
    violations.push(`earning-queue-8:${queueIds[7] ?? 'MISSING'}`);
  if (queueIds[6] !== 'dutchycorp')
    violations.push(`earning-queue-7:${queueIds[6] ?? 'MISSING'}`);
  if (COINGECKO_CANDY_WALKTHROUGH_NUMBER !== 18)
    violations.push('earning-walkthrough-number');
  const summary = coinGeckoCandySummary([]);
  if (summary.canExecute !== false) violations.push('earning-can-execute');
  if (!summary.display.includes('Gener8 #15 gap flagged'))
    violations.push('gener8-gap-unflagged');

  violations.push(...validateTier26Seams().map((v) => `tier26:${v}`));
  for (const c of TIER26_CANDIDATES) {
    if (c.status !== 'NOT_CONNECTED') violations.push(`tier26:${c.id}:status`);
    if (c.verificationState !== 'UNVERIFIED') violations.push(`tier26:${c.id}:docs-claim`);
    if (c.id.toLowerCase().includes('deepseek')) violations.push('deepseek-present');
  }
  const dex = dexIntelDepth15Packet(input);
  violations.push(...dexIntelDepth15Violations(input).map((v) => `dex15:${v}`));

  return {
    execution: 'DISABLED', canExecute: false,
    earning: {
      subjectId: COINGECKO_CANDY_SOURCE.id,
      walkthroughNumber: COINGECKO_CANDY_WALKTHROUGH_NUMBER,
      queuePositionAfterFetch: COINGECKO_CANDY_SOURCE.queuePositionAfterFetch,
      nextAfterWalkthrough: 17,
      gener8Gap: COINGECKO_CANDY_GENER8_GAP,
      truth: COINGECKO_CANDY_SOURCE.truth,
      profitability: 'UNKNOWN',
      liveSeam: 'NOT_CONNECTED',
      sourcesTotal: depth.total,
    },
    tier26: {
      candidates: TIER26_CANDIDATES.length,
      seams: TIER26_SEAMS.length,
      allNotConnected: TIER26_SEAMS.every((s) => s.status === 'NOT_CONNECTED'
        && s.fetcher === null && s.panelLeg === null),
      healthUnmeasured: TIER26_SEAMS.every((s) => s.healthState === 'UNMEASURED'),
      preview: TIER26_COUNT_PREVIEW,
    },
    dex15: {
      flipsApplied: 0,
      flagged: dex.parkedFlipsFlagged.flagged,
      rulingOwed: [...dex.parkedFlipsFlagged.rulingOwed],
      agreeOnFlips: dex.depth13Depth14AgreeOnFlips,
      canExecuteProofs: dex.canExecuteProofs,
    },
    violations,
    note: 'Wave56 verdict only: CoinGecko Candy #18 is queue-derived next after DutchyCorp #17 with Gener8 #15 gap flagged not built, points perks not cash, profitability UNKNOWN; Tier 26 is a NOT_CONNECTED UNVERIFIED catalog (KEY STORED != CONNECTED, DeepSeek excluded); DEX depth-15 is observation only with flips flagged and ruling owed. Execution DISABLED.',
  };
}

export function wave56Violations(
  input: DexIntelDepth15Input = {},
): string[] {
  return wave56Verdict(input).violations;
}
