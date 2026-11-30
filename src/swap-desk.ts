/* MTI6 Swap Desk — barrel (Tier A split, 2026-11-30).
 *
 * swap-desk.ts was 25,403 bytes — too large for the other chat's tools
 * (reads truncated, saves never persisted). It is now three files:
 *   swap-desk-tokens.ts       catalogue, watch wallet
 *   swap-desk-candidates.ts   prepared swaps + radar-candidate prep
 *   swap-desk-handoff.ts      sign handoff + summaries
 * Existing importers keep importing from './swap-desk' — the public
 * API is EXACTLY unchanged; every original export is re-exported
 * below by name, and nothing new is added. USD_STABLES and
 * savePreparedSwaps are exported from their modules for cross-module
 * use only and are deliberately NOT re-exported here.
 */
export {
  SWAP_DESK_LAW,
  DESK_CAPITAL_BOUNDARY_USD,
  SWAPPABLE_TOKENS,
  swappableOn,
  swappableBySymbol,
  loadWatchWallet,
  saveWatchWallet,
  clearWatchWallet,
} from './swap-desk-tokens';
export type { DeskNetwork, SwappableToken, WatchWallet } from './swap-desk-tokens';
export {
  QUOTE_FRESH_MS,
  loadPreparedSwaps,
  prepareSwap,
  CANDIDATE_DEFAULT_AMOUNT_USD,
  CANDIDATE_FROM_SYMBOL,
  resolveCandidateAsset,
  prepareFromCandidate,
} from './swap-desk-candidates';
export type { PreparedSwap, RadarCandidateInput, PrepareFromCandidateOptions } from './swap-desk-candidates';
export {
  approvePreparedSwap,
  signLinkFor,
  handoffSwap,
  quoteFreshness,
  swapDeskSummary,
  swapDeskSummaryText,
} from './swap-desk-handoff';
