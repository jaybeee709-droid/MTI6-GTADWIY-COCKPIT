/* MoneyRadar / Opportunities observation cross-check (Wave21).
 * Second pass over a scanner board + lending rows passed IN:
 * pipeline cap PREPARED (never EXECUTED), no return/APY/score
 * figure on any entry, duplicate ids, future observations,
 * NOT_CONNECTED lending rows carry no figure. Observation
 * only — nothing here executes, earns, or promises a return. */
import {
  OBSERVATION_FUTURE_SKEW_MS, scannerObservationViolations,
  type scannerBoard,
} from './opportunity-scanner';
import type { YieldRateRow } from './lending-yield-honesty';

type Board = ReturnType<typeof scannerBoard>;
const FIGURE_FIELDS = [
  'apy', 'apyPct', 'return', 'returnPct', 'expectedReturn',
  'earnings', 'score', 'confidence',
] as const;

export interface MoneyRadarCrosscheck {
  entries: number; quarantinedCount: number;
  byStage: Record<string, number>; byKind: Record<string, number>;
  laneSum: number; execution: 'DISABLED'; pipelineCap: 'PREPARED';
}

export function crosscheckScannerBoard(board: Board): MoneyRadarCrosscheck {
  const byStage: Record<string, number> = {};
  const byKind: Record<string, number> = {};
  for (const e of board.entries) {
    byStage[e.pipelineStage] = (byStage[e.pipelineStage] ?? 0) + 1;
    byKind[e.kind] = (byKind[e.kind] ?? 0) + 1;
  }
  return {
    entries: board.entries.length,
    quarantinedCount: board.quarantinedCount,
    byStage, byKind,
    laneSum: Object.values(board.laneCounts).reduce((n, x) => n + x, 0),
    execution: 'DISABLED', pipelineCap: 'PREPARED',
  };
}

export function moneyRadarCrosscheckViolations(
  board: Board,
  lendingRows: readonly YieldRateRow[] = [],
  now = Date.now(),
): string[] {
  const c = crosscheckScannerBoard(board);
  const bad: string[] = [];
  if (Object.values(c.byStage).reduce((n, x) => n + x, 0) !== c.entries) bad.push('stage-partition');
  if (Object.values(c.byKind).reduce((n, x) => n + x, 0) !== c.entries) bad.push('kind-partition');
  if (c.laneSum !== c.entries) bad.push('lane-partition');
  if (!Number.isInteger(c.quarantinedCount) || c.quarantinedCount < 0) bad.push('quarantine-count');
  const seen = new Set<string>();
  for (const e of board.entries) {
    if (seen.has(e.id)) bad.push(`duplicate-entry:${e.id}`);
    seen.add(e.id);
    if (e.pipelineStage === 'EXECUTED') bad.push(`executed-stage:${e.id}`);
    const rec = e as unknown as Record<string, unknown>;
    for (const f of FIGURE_FIELDS)
      if (rec[f] !== undefined && rec[f] !== null && rec[f] !== false)
        bad.push(`figure-field:${e.id}:${f}`);
    if (e.observedAt > now + OBSERVATION_FUTURE_SKEW_MS) bad.push(`future-observation:${e.id}`);
  }
  for (const r of lendingRows) {
    if (r.state === 'NOT_CONNECTED' && (r.apyPct !== null || r.earnings !== null))
      bad.push(`not-connected-figure:${r.id}`);
    if (r.canExecute !== false) bad.push(`lending-execute:${r.id}`);
    if (r.observationOnly !== true) bad.push(`lending-not-observation:${r.id}`);
  }
  bad.push(...scannerObservationViolations(board).map((v) => `scanner:${v}`));
  return bad;
}
