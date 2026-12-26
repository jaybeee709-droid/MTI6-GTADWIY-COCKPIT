/* DEX and CEX World depth (Wave19, 2026-12-16): cross-tab census
 * over the canonical 58 DEX and CEX World workspaces, joining the
 * Wave7 observation briefs/checks with the Wave11 gap census
 * without changing either. Pure and record-derived: fetches
 * nothing, prices nothing, scores nothing. A gap stays
 * NOT_RECORDED — never zero cost, never "safe", never filled
 * by invention. Execution DISABLED on every workspace,
 * canExecute false, no ladder top is EXECUTE. Taxonomy law
 * unchanged: crypto = DEX and CEX World; non-crypto money-making
 * = Earnings and never appears here. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  relatedWorkspaces, workspaceDepthCensus, workspaceObservationBrief,
  type ObservationDataState,
} from './crypto-workspace-depth';
import { cryptoGapCensus } from './crypto-world-gaps';

export interface CryptoDepth19Census {
  total: number;
  /** dataState x gap-completeness cross-tab; rows sum to the
   *  dataState census, columns to complete/withGaps. */
  byDataStateAndGaps: Record<ObservationDataState,
    { complete: number; withGaps: number; total: number }>;
  /** Observation-check states across all briefs (6 checks x 58
   *  = 348 cells); every cell counted once, states unmerged. */
  checkCells: { total: number; byState: Record<string, number> };
  /** Ladder tops as recorded; EXECUTE must never appear. */
  byLadderTop: Record<string, number>;
  ladderTopExecute: number;
  gated: number;
  /** Workspaces with no recorded related workspace (record
   *  join empty) — named, registry order. Not a quality rank. */
  withoutRelated: string[];
  /** Per master category: complete vs with-gaps counts. */
  byCategoryGaps: { id: string; label: string; total: number;
    complete: number; withGaps: number }[];
  executionDisabled: number;
  canExecute: false;
  note: string;
}

export function cryptoDepth19Census(): CryptoDepth19Census {
  const briefs = CRYPTO_WORKSPACES.map((w) => workspaceObservationBrief(w.id)!);
  const gaps = cryptoGapCensus();
  const gapIds = new Set(gaps.withGaps.map((g) => g.workspaceId));
  const byDataStateAndGaps = {
    OWNER_GATED: { complete: 0, withGaps: 0, total: 0 },
    NOT_CONNECTED: { complete: 0, withGaps: 0, total: 0 },
    RECORDED_ONLY: { complete: 0, withGaps: 0, total: 0 },
    PANEL_OWNED: { complete: 0, withGaps: 0, total: 0 },
  } satisfies CryptoDepth19Census['byDataStateAndGaps'];
  const byState: Record<string, number> = {};
  let checkTotal = 0;
  for (const b of briefs) {
    const row = byDataStateAndGaps[b.dataState];
    row.total += 1;
    if (gapIds.has(b.workspaceId)) row.withGaps += 1;
    else row.complete += 1;
    for (const c of b.checks) {
      byState[c.state] = (byState[c.state] ?? 0) + 1;
      checkTotal += 1;
    }
  }
  const census = workspaceDepthCensus();
  return {
    total: briefs.length,
    byDataStateAndGaps,
    checkCells: { total: checkTotal, byState },
    byLadderTop: census.byLadderTop,
    ladderTopExecute: briefs.filter((b) => b.ladderTop === 'EXECUTE').length,
    gated: census.gated,
    withoutRelated: briefs
      .filter((b) => relatedWorkspaces(b.workspaceId).length === 0)
      .map((b) => b.workspaceId),
    byCategoryGaps: gaps.byCategory.map((c) => ({
      id: c.id, label: c.label, total: c.total,
      withGaps: c.withGaps, complete: c.total - c.withGaps,
    })),
    executionDisabled: briefs.filter(
      (b) => b.execution === 'DISABLED' && b.canExecute === false).length,
    canExecute: false,
    note: 'Cross-tab of recorded states only: PANEL_OWNED is not a live claim, NOT_CONNECTED/OWNER_GATED/RECORDED_ONLY stay distinct, a gap is NOT_RECORDED (cost UNKNOWN never zero, risk unprofiled never safe), and no workspace here can execute.',
  };
}

export function cryptoDepth19Violations(): string[] {
  const bad: string[] = [];
  const c = cryptoDepth19Census();
  const gaps = cryptoGapCensus();
  const census = workspaceDepthCensus();
  if (c.total !== 58) bad.push(`total:${c.total}!=58`);
  let complete = 0;
  let withGaps = 0;
  for (const state of Object.keys(c.byDataStateAndGaps) as ObservationDataState[]) {
    const row = c.byDataStateAndGaps[state];
    if (row.complete + row.withGaps !== row.total) bad.push(`${state}-row-sum`);
    if (row.total !== census.byDataState[state]) bad.push(`${state}-vs-census`);
    complete += row.complete;
    withGaps += row.withGaps;
  }
  if (complete !== gaps.complete.length) bad.push('complete-vs-gap-census');
  if (withGaps !== gaps.withGaps.length) bad.push('withGaps-vs-gap-census');
  if (complete + withGaps !== c.total) bad.push('gap-partition!=total');
  if (c.checkCells.total !== c.total * 6) bad.push('check-cells!=58x6');
  if (Object.values(c.checkCells.byState).reduce((n, x) => n + x, 0)
    !== c.checkCells.total) bad.push('check-state-sum');
  if (Object.values(c.byLadderTop).reduce((n, x) => n + x, 0) !== c.total)
    bad.push('ladder-sum!=total');
  if (c.ladderTopExecute !== 0) bad.push('ladder-top-execute-present');
  if (c.byCategoryGaps.reduce((n, x) => n + x.total, 0) !== c.total)
    bad.push('category-total!=58');
  for (const cat of c.byCategoryGaps) {
    if (cat.complete + cat.withGaps !== cat.total)
      bad.push(`${cat.id}-category-partition`);
  }
  if (new Set(c.withoutRelated).size !== c.withoutRelated.length)
    bad.push('duplicate-without-related');
  if (c.executionDisabled !== 58) bad.push(`execution-disabled:${c.executionDisabled}!=58`);
  if (c.canExecute !== false) bad.push('can-execute-not-false');
  const text = JSON.stringify(c);
  if (/\d+(\.\d+)?\s*%|guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i.test(text))
    bad.push('forbidden-claim');
  return bad;
}
