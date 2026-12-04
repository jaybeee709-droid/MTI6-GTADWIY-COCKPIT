/* Money Radar — barrel (v273 split).
 *
 * money-radar.ts was 50,607 bytes — too large for the other
 * chat's tools (reads truncated, saves never persisted). It is
 * now five files, each readable on its own:
 *   money-radar-types.ts       vocabulary, records, keys,
 *                              pure helpers
 *   money-radar-signals.ts     storage + role routing + the
 *                              eight per-source signal scans
 *   money-radar-scan.ts        runMoneyRadarScan
 *   money-radar-candidates.ts  board state, candidates,
 *                              summary + summary text
 * Existing importers keep importing from './money-radar' — the
 * public API is unchanged; everything is re-exported below.
 */
export {
  RADAR_TYPES,
  RADAR_BOARD_STATES,
  RADAR_CATEGORY_STATES,
} from './money-radar-types';
export type {
  RadarType,
  RadarBoardState,
  MoneySignal,
  RadarDispatch,
  RadarScanResult,
  RadarSummary,
  RadarCandidate,
  RadarScanHistoryEntry,
} from './money-radar-types';
export { loadSignals, loadBaseline, loadOpps, dismissSignal, loadScanHistory } from './money-radar-signals';
export { runMoneyRadarScan, rebaselineRadar } from './money-radar-scan';
export {
  boardStateAt,
  listRadarCandidates,
  moneyRadarSummary,
  moneyRadarSummaryText,
} from './money-radar-candidates';
