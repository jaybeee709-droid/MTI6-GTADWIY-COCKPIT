/* Wave80 (2026-12-16, base 55a8f4f): Knowledge gate depth honesty.
 * Independent recount over caller-supplied gate cells (absent =
 * canonical gateMatrix measured here) joined with gate census
 * and Wave44 knowledge surface, none changed. New here:
 * actors x domains = cells rederived from the supplied cells
 * themselves, verdict partition sums to cells, every actor and
 * domain row/column complete, financialExecution/settings
 * ALLOWED recounted here (a forged ALLOWED is named by this
 * leg, not only by composed legs), duplicate actor-domain
 * pairs named. STAR classifies/places/proposes; only Daniel's
 * approval creates canonical truth. F2-OPEN-1 and
 * Manasseh/Dan flags only, no ruling. Execution DISABLED,
 * canExecute false, runtime NOT_ACTIVATED. Pure. */
import { gateMatrix, gateMatrixCensus, gateMatrixViolations, type GateMatrixCell } from './knowledge-gate-census';
import { wave44Verdict, wave44Violations } from './wave44-encyclopedia-knowledge-appearance-settings-depth';
export const WAVE80_EXECUTION = 'DISABLED' as const;
export const WAVE80_RUNTIME = 'NOT_ACTIVATED' as const;
export interface Wave80Input { gateCells?: readonly GateMatrixCell[]; }
export interface Wave80Depth {
  state: 'MEASURED_FROM_SUPPLIED_CELLS' | 'MEASURED_CANONICAL_MATRIX';
  cells: number; actors: number; domains: number;
  verdictPartitionExact: boolean; gridComplete: boolean; duplicatePairs: number;
  allowedFinancial: number; allowedSettings: number;
  financialDenied: number; settingsNotRegistered: number;
  canonicalTruthCreated: false; manassehDan: 'FLAG_ONLY_NO_RULING'; f2Open1: 'FLAG_ONLY_NOT_TOUCHED';
  defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave80(input: Wave80Input = {}): Wave80Depth {
  const cells = input.gateCells ?? gateMatrix();
  const census = gateMatrixCensus();
  const w44 = wave44Verdict();
  const actors = [...new Set(cells.map((c) => c.actor))];
  const domains = [...new Set(cells.map((c) => c.domain))];
  const pairs = new Set<string>(); let duplicatePairs = 0;
  const byVerdict: Record<string, number> = {};
  for (const c of cells) {
    const k = `${c.actor}|${c.domain}`;
    if (pairs.has(k)) duplicatePairs += 1; else pairs.add(k);
    byVerdict[c.verdict] = (byVerdict[c.verdict] ?? 0) + 1;
  }
  const allowedFinancial = cells.filter((c) => c.domain === 'financialExecution' && c.verdict === 'ALLOWED').length;
  const allowedSettings = cells.filter((c) => c.domain === 'settings' && c.verdict === 'ALLOWED').length;
  const financialDenied = cells.filter((c) => c.domain === 'financialExecution' && c.verdict === 'DENIED').length;
  const settingsNotRegistered = cells.filter((c) => c.domain === 'settings' && c.verdict === 'NOT_REGISTERED').length;
  const verdictPartitionExact = Object.values(byVerdict).reduce((n, x) => n + x, 0) === cells.length;
  const gridComplete = cells.length === actors.length * domains.length && duplicatePairs === 0
    && actors.every((a) => cells.filter((c) => c.actor === a).length === domains.length)
    && domains.every((d) => cells.filter((c) => c.domain === d).length === actors.length);
  const defects: string[] = [];
  if (!verdictPartitionExact) defects.push('W80_VERDICT_PARTITION_BROKEN');
  if (!gridComplete) defects.push(`W80_GRID_INCOMPLETE — cells ${cells.length} vs actors ${actors.length} x domains ${domains.length}, duplicatePairs ${duplicatePairs}`);
  if (allowedFinancial > 0) defects.push(`W80_FINANCIAL_ALLOWED — ${allowedFinancial} cell(s) ALLOWED financialExecution; never allowed`);
  if (allowedSettings > 0) defects.push(`W80_SETTINGS_ALLOWED — ${allowedSettings} cell(s) ALLOWED settings; never allowed`);
  if (!input.gateCells && (cells.length !== census.cells || w44.knowledge.gateCells !== census.cells))
    defects.push('W80_LEG_DISAGREEMENT — canonical cells vs census vs Wave44 differ');
  const flags = ['MANASSEH_DAN_FLAG_ONLY — no ruling taken here', 'F2-OPEN-1_FLAG_ONLY — flagged, never closed here'];
  return {
    state: input.gateCells ? 'MEASURED_FROM_SUPPLIED_CELLS' : 'MEASURED_CANONICAL_MATRIX',
    cells: cells.length, actors: actors.length, domains: domains.length,
    verdictPartitionExact, gridComplete, duplicatePairs,
    allowedFinancial, allowedSettings, financialDenied, settingsNotRegistered,
    canonicalTruthCreated: false, manassehDan: 'FLAG_ONLY_NO_RULING', f2Open1: 'FLAG_ONLY_NOT_TOUCHED',
    defects, flags,
    label: `WAVE80 KNOWLEDGE GATE depth honesty — ${actors.length} actors x ${domains.length} domains = ${cells.length} cells grid ${gridComplete ? 'complete' : 'INCOMPLETE'}, financial/settings ALLOWED ${allowedFinancial}/${allowedSettings} (never), financial DENIED ${financialDenied}, settings NOT_REGISTERED ${settingsNotRegistered}, no canonical truth created`
      + (defects.length ? `; ${defects.length} defect(s)` : ''),
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave80Violations(input: Wave80Input = {}): string[] {
  const c = crosscheckWave80(input);
  const bad = [...c.defects];
  if (!input.gateCells) bad.push(...gateMatrixViolations().map((v) => `gate:${v}`), ...wave44Violations().map((v) => `wave44:${v}`));
  if (c.allowedFinancial !== 0) bad.push('financial-allowed');
  if (c.allowedSettings !== 0) bad.push('settings-allowed');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return [...new Set(bad)];
}
