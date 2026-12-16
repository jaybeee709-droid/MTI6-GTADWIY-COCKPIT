/* Wave76 (2026-12-16, base 55a8f4f): Waves70-76 final
 * census. Composes whole: Gener8 #15 (gap filled) +
 * TopCashback #19 walkthrough summaries, Tier27 + Tier28
 * NOT_CONNECTED verdicts, DEX depth-16 (flipsApplied 0),
 * Wave75 mobile completion (structure 25/25, device
 * UNMEASURED), and the earning queue remainder after
 * #19. Built sequence is now #1-#19 with no numbering
 * gap; queue remainder is cashback-only (Ibotta, Upside,
 * Rakuten, PayPal Honey, BeFrugal, Capital One Shopping,
 * Lolli — preparation order, profitability UNKNOWN,
 * spend-already-planned only, NOT_CONNECTED). Totals per
 * surface, never summed. Execution DISABLED, canExecute
 * false. Pure: fetches/connects/spawns nothing. */
import { gener8Summary, GENER8_WALKTHROUGH_NUMBER } from './gener8-walkthrough';
import {
  topCashbackSummary, TOPCASHBACK_WALKTHROUGH_NUMBER,
} from './topcashback-walkthrough';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import { tier27Verdict } from './wave72-api-tier27-depth';
import { tier28Verdict } from './wave73-api-tier28-depth';
import { wave74Verdict } from './wave74-dex-depth16';
import { wave75MobileCompletion } from './wave75-mobile-completion-census';

export const WAVE76_EXECUTION = 'DISABLED' as const;

/** Walkthrough subjects built #1-#19, in number order. */
export const BUILT_WALKTHROUGHS_1_TO_19: readonly string[] = [
  'honeygain', 'swagbucks', 'brave-rewards', 'surveys',
  'cointiply', 'kryptex', 'freecash', 'kashkick', 'mistplay',
  'fetch', 'inboxdollars', 'pawns', 'firefaucet',
  'microsoft-rewards', 'gener8', 'faucetcrypto', 'dutchycorp',
  'coingecko-candy', 'topcashback',
];

export function wave76Census() {
  const depth = earningCatalogueDepth(16);
  const built = new Set(BUILT_WALKTHROUGHS_1_TO_19);
  const remaining = depth.queue.filter((q) => !built.has(q.id));
  const t27 = tier27Verdict();
  const t28 = tier28Verdict();
  const dex = wave74Verdict();
  const mobile = wave75MobileCompletion();
  const violations: string[] = [
    ...t27.violations.map((v) => `tier27:${v}`),
    ...t28.violations.map((v) => `tier28:${v}`),
    ...dex.violations.map((v) => `dex16:${v}`),
    ...mobile.violations.map((v) => `mobile:${v}`),
  ];
  if (GENER8_WALKTHROUGH_NUMBER !== 15) violations.push('gener8-number');
  if (TOPCASHBACK_WALKTHROUGH_NUMBER !== 19) violations.push('topcashback-number');
  if (BUILT_WALKTHROUGHS_1_TO_19.length !== 19
    || new Set(BUILT_WALKTHROUGHS_1_TO_19).size !== 19)
    violations.push('built-sequence-not-19-unique');
  if (gener8Summary([]).canExecute !== false
    || topCashbackSummary([]).canExecute !== false)
    violations.push('earning-can-execute');
  for (const q of remaining) {
    if (q.profitability !== 'UNKNOWN') violations.push(`profitability:${q.id}`);
    if (q.liveSeam !== 'NOT_CONNECTED') violations.push(`seam:${q.id}`);
    if (q.canExecute !== false) violations.push(`can-execute:${q.id}`);
  }
  if (dex.flipsApplied !== 0) violations.push('flips-applied-not-zero');
  if (mobile.device.proof !== 'UNMEASURED') violations.push('device-proof-promoted');
  const partition = Object.values(depth.deferredByReason)
    .reduce((a, b) => a + b, 0) + depth.queueEligible;
  if (partition !== depth.total) violations.push('catalogue-partition');
  return {
    execution: 'DISABLED' as const,
    canExecute: false as const,
    earning: {
      builtWalkthroughs: BUILT_WALKTHROUGHS_1_TO_19.length,
      sequence: '#1-#19' as const,
      numberingGap: null,
      catalogueTotal: depth.total,
      queueEligible: depth.queueEligible,
      queueRemaining: remaining.map((q) => ({
        id: q.id, name: q.name, category: q.category,
        profitability: q.profitability, liveSeam: q.liveSeam,
        spendRequiredRecorded: q.spendRequiredRecorded,
      })),
      gener8: gener8Summary([]).display,
      topCashback: topCashbackSummary([]).display,
    },
    api: {
      tier27Candidates: t27.candidates,
      tier28Candidates: t28.candidates,
      allNotConnected: t27.allNotConnected && t28.allNotConnected,
      panelKeyless: t27.preview.currentKeyless,
      panelKeyedSeams: t27.preview.currentKeyedSeams,
    },
    dex: {
      depth: 16 as const, flipsApplied: dex.flipsApplied,
      flagged: dex.flagged, rulingOwed: dex.rulingOwed,
    },
    mobile: {
      parity: mobile.structure.parity,
      deviceProof: mobile.device.proof,
      measuredLive: mobile.structure.measuredLive,
    },
    totalsBySurface: {
      earningBuilt: BUILT_WALKTHROUGHS_1_TO_19.length,
      apiTier27Plus28Candidates: t27.candidates + t28.candidates,
      dexFlagged: dex.flagged,
      mobileSections: mobile.structure.sectionsTotal,
    },
    violations,
    note: 'Waves70-76 final census only: earning #1-#19 complete sequence (Gener8 #15 gap filled, TopCashback #19), queue remainder cashback-only NOT_CONNECTED profitability UNKNOWN; Tier27+28 NOT_CONNECTED outside 84+7 panel; DEX depth-16 flipsApplied 0 ruling owed; mobile structure 25/25 device UNMEASURED. Totals per surface, never summed. Execution DISABLED.',
  };
}

export function wave76Violations(): string[] {
  return wave76Census().violations;
}
