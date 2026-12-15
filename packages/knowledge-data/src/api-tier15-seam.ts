// API Tier 15 NOT_CONNECTED seam prep (Wave 2 C1, 2026-12-15).
//
// SEAM PREP ONLY — nothing here is wired. This module records,
// per Tier 15 candidate, the exact seam a future authorized
// wiring wave would have to fill (fetcher, parser, panel leg,
// metadata move, count change) and pins every seam
// NOT_CONNECTED with fetcher/panelLeg null until that wave
// live-probes keyless and Daniel authorizes the wiring.
// No fetch, no signup, no key, no panel mount, no LIVE claim.
// Counts stay 84 keyless (Tiers 1-14) + 7 keyed seams; the 6
// candidates stay outside both (see api-tier15-candidates.ts).
//
// DUPLICATE WARNING (Blockstream): candidate
// 'blockstream-esplora-btc-tip' duplicates an already-wired
// capability — fetchBitcoinTip in src/live-data-prices.ts
// already calls https://blockstream.info/api/blocks/tip/height
// (Blockstream first, mempool.space fallback), the assigned-
// principal registry already carries id 'blockstream-esplora',
// and mining-sources / rpc-federation already record the same
// endpoint. Wiring it as a new Tier 15 provider would
// double-count one endpoint. A future wave must either drop /
// replace it with a non-duplicate reserve (then 84 -> 90) or
// reuse fetchBitcoinTip as a panel leg counting 0 new
// providers (then the other five give 84 -> 89). Never 90 by
// counting Blockstream twice.

import { TIER15_CANDIDATES } from './api-tier15-candidates';
import {
  API_TIER_KEYED_COUNT,
  API_TIER_KEYLESS_COUNT,
} from './api-tier-metadata';

export type Tier15SeamStatus = 'NOT_CONNECTED';

export interface Tier15Seam {
  candidateId: string;
  name: string;
  status: Tier15SeamStatus;
  /** Null until a future authorized wave writes the governed fetcher. */
  fetcher: null;
  /** Proposed future home — a name on paper, not a file that exists. */
  proposedFetcherHome: string;
  /** Null until a future authorized wave mounts a panel leg. */
  panelLeg: null;
  proposedPanelLeg: string;
  /** Candidate catalog only; metadata move is a future-wave step. */
  metadataHome: 'candidate-catalog-only';
  /** Existing wired capability this candidate duplicates, if any. */
  duplicateOf: string | null;
  /** Counts as a new provider only if not a duplicate. */
  countsAsNewProvider: boolean;
  /** Ordered gates a future wiring wave must clear, in order. */
  wiringGate: string[];
}

const WIRING_GATE = [
  'Daniel authorizes the Tier 15 wiring wave (this seam prep is not that authorization)',
  'Re-probe keyless with Origin header; 429 = hard stop, no retry, no signup, no key',
  'Write governed fetcher + parser (identity/score fields dropped, UNKNOWN never zero)',
  'Mount fetch-on-demand panel leg with ProvenanceChip; nothing fetches on mount',
  'Move metadata into api-tier-metadata.ts and update counts honestly in the same commit',
  'Tier test + panel-truth + health-honesty checkers green before any LIVE claim',
];

const DUPLICATE_OF: Record<string, string> = {
  'blockstream-esplora-btc-tip':
    'fetchBitcoinTip (src/live-data-prices.ts) already wired to ' +
    'https://blockstream.info/api/blocks/tip/height; registry id ' +
    "'blockstream-esplora' + mining-sources + rpc-federation " +
    "'bitcoin-esplora' record the same endpoint",
};

export const TIER15_SEAMS: Tier15Seam[] = TIER15_CANDIDATES.map((c) => ({
  candidateId: c.id,
  name: c.name,
  status: 'NOT_CONNECTED',
  fetcher: null,
  proposedFetcherHome: 'src/live-data-tier15.ts (proposed, does not exist)',
  panelLeg: null,
  proposedPanelLeg: 'ApiTierPanel Tier 15 leg (proposed, not mounted)',
  metadataHome: 'candidate-catalog-only',
  duplicateOf: DUPLICATE_OF[c.id] ?? null,
  countsAsNewProvider: !(c.id in DUPLICATE_OF),
  wiringGate: WIRING_GATE,
}));

/**
 * Honest count preview — arithmetic on paper, NOT a current
 * count claim. Current stays 84 + 7 until a wiring wave lands.
 * 90 is reachable only by replacing the Blockstream duplicate
 * with a non-duplicate sixth provider; wiring the catalog
 * as-is nets 5 new providers (84 -> 89).
 */
export const TIER15_COUNT_PREVIEW = {
  currentKeyless: API_TIER_KEYLESS_COUNT,
  currentKeyedSeams: API_TIER_KEYED_COUNT,
  candidates: TIER15_SEAMS.length,
  duplicateCandidates: TIER15_SEAMS.filter((s) => s.duplicateOf).length,
  netNewIfWiredAsIs: TIER15_SEAMS.filter((s) => s.countsAsNewProvider).length,
  keylessIfWiredAsIs:
    API_TIER_KEYLESS_COUNT +
    TIER15_SEAMS.filter((s) => s.countsAsNewProvider).length,
  keylessIfDuplicateReplaced: API_TIER_KEYLESS_COUNT + TIER15_SEAMS.length,
} as const;

/** Self-check: returns problems; empty means the seam prep is honest. */
export function validateTier15Seams(
  seams: Tier15Seam[] = TIER15_SEAMS,
): string[] {
  const bad: string[] = [];
  if (seams.length !== TIER15_CANDIDATES.length) bad.push('seam-count');
  const candidateIds = new Set(TIER15_CANDIDATES.map((c) => c.id));
  for (const s of seams) {
    if (!candidateIds.has(s.candidateId)) bad.push(`${s.candidateId}:unknown-candidate`);
    if (s.status !== 'NOT_CONNECTED') bad.push(`${s.candidateId}:status`);
    if (s.fetcher !== null) bad.push(`${s.candidateId}:fetcher-wired`);
    if (s.panelLeg !== null) bad.push(`${s.candidateId}:panel-mounted`);
    if (s.metadataHome !== 'candidate-catalog-only') bad.push(`${s.candidateId}:metadata-moved`);
    if (s.duplicateOf && s.countsAsNewProvider) bad.push(`${s.candidateId}:duplicate-counted`);
    if (!s.wiringGate.some((g) => g.includes('429'))) bad.push(`${s.candidateId}:gate-429`);
  }
  const dup = seams.filter((s) => s.duplicateOf);
  if (dup.length !== 1 || dup[0]?.candidateId !== 'blockstream-esplora-btc-tip') {
    bad.push('blockstream-duplicate-flag');
  }
  if (TIER15_COUNT_PREVIEW.currentKeyless !== 84) bad.push('current-keyless-not-84');
  if (TIER15_COUNT_PREVIEW.currentKeyedSeams !== 7) bad.push('current-keyed-not-7');
  if (TIER15_COUNT_PREVIEW.keylessIfWiredAsIs !== 89) bad.push('preview-as-is-not-89');
  if (TIER15_COUNT_PREVIEW.keylessIfDuplicateReplaced !== 90) bad.push('preview-replaced-not-90');
  return bad;
}
