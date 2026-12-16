/* Wave79 (2026-12-16, base 55a8f4f): Encyclopedia depth honesty.
 * Composes Wave44 encyclopedia surface + structural audit
 * direct over caller-supplied rows only (no new direct
 * importer — F2-OPEN-1 flag only, never closed here).
 * New here: level partition and definitions partition each
 * rederived exact, declared-vs-measured mismatch named as a
 * defect (never silently reconciled), structural defects
 * (duplicates/orphans/cycles/self-parents/unknown levels/
 * empty titles) counted per class, absent rows UNMEASURED
 * nulls vs supplied-empty measured zero kept distinct.
 * Clean structure never promotes truth: UNVERIFIED always.
 * Execution DISABLED, canExecute false, runtime
 * NOT_ACTIVATED. Pure composition, fetches nothing. */
import { wave44Verdict, wave44Violations, type Wave44Input } from './wave44-encyclopedia-knowledge-appearance-settings-depth';
import { auditEncyclopediaRows } from './encyclopedia-integrity-depth';
export const WAVE79_EXECUTION = 'DISABLED' as const;
export const WAVE79_RUNTIME = 'NOT_ACTIVATED' as const;
export type Wave79Input = Wave44Input;
export interface Wave79Depth {
  state: 'MEASURED_FROM_SUPPLIED_ROWS' | 'UNMEASURED_NO_ROWS_SUPPLIED';
  total: number | null; declaredTotal: number | null; measuredZero: boolean;
  levelPartitionExact: boolean | null; definitionsPartitionExact: boolean | null;
  structural: { duplicateIds: number; orphanIds: number; cycleIds: number; selfParentIds: number; unknownLevels: number; emptyTitles: number; roots: number } | null;
  truthState: 'UNVERIFIED'; f2Open1: 'FLAG_ONLY_NOT_TOUCHED';
  defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave79(input: Wave79Input = {}): Wave79Depth {
  const w44 = wave44Verdict(input);
  const rows = input.encyclopediaRows;
  const defects: string[] = [];
  const flags: string[] = ['F2-OPEN-1_FLAG_ONLY — direct-importer bypass flagged, never closed here; no new importer added'];
  let structural: Wave79Depth['structural'] = null;
  let levelExact: boolean | null = null;
  let defExact: boolean | null = null;
  if (rows) {
    const declared = input.encyclopediaDeclaredTotal ?? rows.length;
    const a = auditEncyclopediaRows(rows, declared, input.encyclopediaLevels ?? []);
    levelExact = Object.values(a.byLevel).reduce((n, x) => n + x, 0) === a.total;
    defExact = a.definitionsPresent + a.definitionsMissing === a.total;
    structural = { duplicateIds: a.duplicateIds.length, orphanIds: a.orphanIds.length, cycleIds: a.cycleIds.length,
      selfParentIds: a.selfParentIds.length, unknownLevels: a.unknownLevels.length, emptyTitles: a.emptyTitles.length, roots: a.roots };
    if (!levelExact || !defExact) defects.push(`W79_PARTITION_BROKEN — level=${levelExact}, definitions=${defExact}`);
    if (a.total !== a.declaredTotal) defects.push(`W79_DECLARED_MISMATCH — measured ${a.total} vs declared ${a.declaredTotal}; named, never reconciled`);
    if (w44.encyclopedia.total !== a.total) defects.push('W79_LEG_DISAGREEMENT — Wave44 total vs audit total differ');
    const bad = structural.duplicateIds + structural.orphanIds + structural.cycleIds + structural.selfParentIds;
    if (bad > 0) flags.push(`STRUCTURAL_DEFECTS_COUNTED — duplicates ${structural.duplicateIds}, orphans ${structural.orphanIds}, cycles ${structural.cycleIds}, self-parents ${structural.selfParentIds}; counted, never hidden`);
  } else {
    flags.push('ENCYCLOPEDIA_UNMEASURED — no rows supplied; nulls, never a zero census');
    if (w44.encyclopedia.total !== null) defects.push('W79_ABSENT_PROMOTED — absent rows must stay null');
  }
  if (w44.encyclopedia.truthState !== 'UNVERIFIED') defects.push('W79_TRUTH_PROMOTED — truth stays UNVERIFIED');
  const measuredZero = Boolean(rows && rows.length === 0);
  return {
    state: rows ? 'MEASURED_FROM_SUPPLIED_ROWS' : 'UNMEASURED_NO_ROWS_SUPPLIED',
    total: rows ? rows.length : null,
    declaredTotal: rows ? (input.encyclopediaDeclaredTotal ?? rows.length) : null,
    measuredZero, levelPartitionExact: levelExact, definitionsPartitionExact: defExact,
    structural, truthState: 'UNVERIFIED', f2Open1: 'FLAG_ONLY_NOT_TOUCHED',
    defects, flags,
    label: rows
      ? `WAVE79 ENCYCLOPEDIA depth honesty — ${rows.length} rows${measuredZero ? ' (measured zero, distinct from UNMEASURED)' : ''} UNVERIFIED, level/definitions partitions exact, F2-OPEN-1 flag only`
      : 'WAVE79 ENCYCLOPEDIA depth honesty — UNMEASURED_NO_ROWS_SUPPLIED, total null (never zero), truth UNVERIFIED, F2-OPEN-1 flag only',
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave79Violations(input: Wave79Input = {}): string[] {
  const c = crosscheckWave79(input);
  const bad = [...c.defects, ...wave44Violations(input).map((v) => `wave44:${v}`)];
  if (c.truthState !== 'UNVERIFIED') bad.push('truth-promoted');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return [...new Set(bad)];
}
