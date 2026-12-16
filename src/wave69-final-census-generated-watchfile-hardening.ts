/* Wave69 final census / generated / watch-file hardening
 * (2026-12-16, base e95dee7). The closing census of Waves66-69:
 *  - Watch files (counts doc, START-HERE, bundle budget, generated
 *    registries) are named up front; a lane touching one without
 *    declaring it is a defect, and generated files are regenerated
 *    once at integration, never hand-merged per lane.
 *  - Generated drift: a generated file whose content hash differs
 *    from its generator output is DRIFT, named — never silently
 *    accepted, and an unrelated regenerated file is reverted, not
 *    shipped as an intended change.
 *  - Final census partitions: every lane is landed, parked, or
 *    blocked-named; parked/blocked lanes never count in landed
 *    totals, file counts, or test totals.
 * Pure classification of supplied evidence. Execution DISABLED. */
export const WAVE69_WATCH_FILES = [
  'docs/COUNTS-REFRESH-2026-12-15.md',
  'docs/START-HERE-2026-12-14.md',
  'scripts/bundle-budget.mjs',
  'package.json',
] as const;
export type LaneState = 'LANDED' | 'PARKED_NAMED' | 'BLOCKED_NAMED' | 'UNMEASURED';
export interface Wave69Evidence {
  lanes?: { lane: string; state: LaneState; filesChanged: number; suitesAdded: number; watchFilesTouched?: string[]; watchFilesDeclared?: string[] }[];
  generated?: { file: string; hashMatchesGenerator?: boolean; intended?: boolean }[];
  claimedLanded?: number;
}
export interface Wave69Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  lanes: Record<LaneState, number>;
  landedFiles: number;
  landedSuites: number;
  generatedDrift: string[];
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave69Census(evidence: Wave69Evidence = {}): Wave69Census {
  const defects: string[] = [];
  const hasInput = Boolean(evidence.lanes || evidence.generated);
  const lanes: Record<LaneState, number> = { LANDED: 0, PARKED_NAMED: 0, BLOCKED_NAMED: 0, UNMEASURED: 0 };
  let landedFiles = 0;
  let landedSuites = 0;
  for (const l of evidence.lanes ?? []) {
    lanes[l.state] += 1;
    if (l.state === 'LANDED') { landedFiles += l.filesChanged; landedSuites += l.suitesAdded; }
    const declared = new Set(l.watchFilesDeclared ?? []);
    for (const f of l.watchFilesTouched ?? []) {
      if ((WAVE69_WATCH_FILES as readonly string[]).includes(f) && !declared.has(f)) {
        defects.push(`lane ${l.lane} touched watch file ${f} undeclared — watch files are named up front, regenerated once at integration`);
      }
    }
  }
  if (evidence.claimedLanded !== undefined && evidence.claimedLanded !== lanes.LANDED) {
    defects.push(`claimed ${evidence.claimedLanded} landed vs ${lanes.LANDED} measured — parked/blocked lanes never count as landed`);
  }
  const generatedDrift: string[] = [];
  for (const g of evidence.generated ?? []) {
    if (g.hashMatchesGenerator === false) {
      generatedDrift.push(g.file);
      defects.push(`generated file ${g.file} drifted from generator output — regenerate at integration, never hand-merge`);
    }
    if (g.hashMatchesGenerator === true && g.intended === false) {
      defects.push(`generated file ${g.file} regenerated unrelated — revert it, do not ship as intended change`);
    }
    if (g.hashMatchesGenerator === undefined) {
      defects.push(`generated file ${g.file} hash UNMEASURED — drift unknown, never assumed clean`);
    }
  }
  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    lanes, landedFiles, landedSuites, generatedDrift, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Watch files declared up front; generated drift named, never hand-merged; '
      + 'parked/blocked never count as landed. Execution DISABLED.',
  };
}
export function wave69Violations(c: Wave69Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.lanes.LANDED === 0 && (c.landedFiles !== 0 || c.landedSuites !== 0)) v.push('non-landed-counted-in-totals');
  return v;
}
