/* DEX and CEX World census depth (Wave29, 2026-12-16): joins the
 * Wave19 dataState x gap cross-tab with the Wave15 gap-pattern
 * census over the canonical 58 DEX and CEX World workspaces,
 * without changing either, and adds the category x dataState
 * matrix plus per-check-id state census. Pure and
 * record-derived: fetches nothing, prices nothing, scores
 * nothing. A gap stays NOT_RECORDED — never zero cost, never
 * "safe", never filled by invention. Execution DISABLED on
 * every workspace, canExecute false, no ladder top is
 * EXECUTE. Taxonomy law unchanged: crypto = DEX and CEX World;
 * non-crypto money-making = Earnings and never appears here. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  workspaceObservationBrief, type ObservationDataState,
} from './crypto-workspace-depth';
import { cryptoDepth19Census } from './crypto-world-depth19';
import { cryptoGapPatternCensus } from './crypto-world-depth15';

const DATA_STATES: ObservationDataState[] = [
  'OWNER_GATED', 'NOT_CONNECTED', 'RECORDED_ONLY', 'PANEL_OWNED',
];

export interface CryptoDepth29Census {
  total: number;
  /** Category (incl. uncategorised, named) x dataState matrix;
   *  rows sum to category totals, columns to Wave19 census. */
  byCategoryDataState: {
    id: string;
    total: number;
    byDataState: Record<ObservationDataState, number>;
  }[];
  /** Per observation-check id: state census across 58 briefs;
   *  each check row sums to 58, all rows to 348 cells. */
  byCheckId: { id: string; total: number; byState: Record<string, number> }[];
  /** Wave19 + Wave15 carried by reference for agreement proof. */
  wave19Total: number;
  wave15Total: number;
  complete: number;
  withGaps: number;
  executionDisabled: number;
  canExecute: false;
  note: string;
}

export function cryptoDepth29Census(): CryptoDepth29Census {
  const briefs = CRYPTO_WORKSPACES.map((w) => workspaceObservationBrief(w.id)!);
  const w19 = cryptoDepth19Census();
  const w15 = cryptoGapPatternCensus();
  const catMap = new Map<string, CryptoDepth29Census['byCategoryDataState'][number]>();
  const checkMap = new Map<string, CryptoDepth29Census['byCheckId'][number]>();
  for (const b of briefs) {
    const catId = b.categoryId ?? 'UNCATEGORISED_NOT_RECORDED';
    const row = catMap.get(catId) ?? {
      id: catId, total: 0,
      byDataState: Object.fromEntries(
        DATA_STATES.map((s) => [s, 0]),
      ) as Record<ObservationDataState, number>,
    };
    row.total += 1;
    row.byDataState[b.dataState] += 1;
    catMap.set(catId, row);
    for (const c of b.checks) {
      const crow = checkMap.get(c.id) ?? { id: c.id, total: 0, byState: {} };
      crow.total += 1;
      crow.byState[c.state] = (crow.byState[c.state] ?? 0) + 1;
      checkMap.set(c.id, crow);
    }
  }
  const complete = Object.values(w19.byDataStateAndGaps)
    .reduce((n, r) => n + r.complete, 0);
  const withGaps = Object.values(w19.byDataStateAndGaps)
    .reduce((n, r) => n + r.withGaps, 0);
  return {
    total: briefs.length,
    byCategoryDataState: [...catMap.values()]
      .sort((a, b) => a.id.localeCompare(b.id)),
    byCheckId: [...checkMap.values()].sort((a, b) => a.id.localeCompare(b.id)),
    wave19Total: w19.total,
    wave15Total: w15.total,
    complete,
    withGaps,
    executionDisabled: briefs.filter(
      (b) => b.execution === 'DISABLED' && b.canExecute === false).length,
    canExecute: false,
    note: 'Matrix of recorded states only: PANEL_OWNED is not a live claim, NOT_CONNECTED/OWNER_GATED/RECORDED_ONLY stay distinct, uncategorised stays NOT_RECORDED (never assigned by invention), a gap is NOT_RECORDED (cost UNKNOWN never zero, risk unprofiled never safe), and no workspace here can execute.',
  };
}

export function cryptoDepth29Violations(): string[] {
  const bad: string[] = [];
  const c = cryptoDepth29Census();
  const w19 = cryptoDepth19Census();
  const w15 = cryptoGapPatternCensus();
  if (c.total !== 58) bad.push(`total:${c.total}!=58`);
  if (c.wave19Total !== 58 || c.wave15Total !== 58)
    bad.push('carried-census-total!=58');
  if (c.byCategoryDataState.reduce((n, r) => n + r.total, 0) !== c.total)
    bad.push('category-matrix-total!=58');
  for (const row of c.byCategoryDataState) {
    const rowSum = DATA_STATES.reduce((n, s) => n + row.byDataState[s], 0);
    if (rowSum !== row.total) bad.push(`${row.id}-row-sum`);
  }
  for (const s of DATA_STATES) {
    const col = c.byCategoryDataState
      .reduce((n, r) => n + r.byDataState[s], 0);
    if (col !== w19.byDataStateAndGaps[s].total)
      bad.push(`${s}-column-vs-wave19`);
  }
  if (c.byCheckId.length !== 6) bad.push(`check-ids:${c.byCheckId.length}!=6`);
  for (const row of c.byCheckId) {
    if (row.total !== 58) bad.push(`${row.id}-check-total!=58`);
    if (Object.values(row.byState).reduce((n, x) => n + x, 0) !== row.total)
      bad.push(`${row.id}-check-state-sum`);
  }
  if (c.byCheckId.reduce((n, r) => n + r.total, 0) !== w19.checkCells.total)
    bad.push('check-cells-vs-wave19');
  if (c.complete + c.withGaps !== c.total) bad.push('gap-partition!=total');
  if (c.complete !== w15.byMissingCount['0'])
    bad.push('complete-vs-wave15-pattern');
  if (c.executionDisabled !== 58)
    bad.push(`execution-disabled:${c.executionDisabled}!=58`);
  if (c.canExecute !== false) bad.push('can-execute-not-false');
  const text = JSON.stringify(c);
  if (/\d+(\.\d+)?\s*%|guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i.test(text))
    bad.push('forbidden-claim');
  return bad;
}
