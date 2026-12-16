/* Wave68 docs/counts/census/preservation depth2 (2026-12-16, base e95dee7).
 * Wave55 derived counts at a head; Wave68 adds denominator honesty
 * and preservation-leg strictness:
 *  - Denominators never mix: panel, registry, wired, sweep, screens
 *    are separate universes; an arithmetic coincidence (84+7=91)
 *    is never a citable total, and summing across universes defects.
 *  - A count cited without its head is UNMEASURED; at a different
 *    head it is STALE_HEAD, named, never silently current.
 *  - Preservation: PREP_ONLY is never a backup; a leg claimed
 *    VERIFIED_PRESENT needs verification evidence supplied; blocked
 *    legs are named BLOCKED, never dropped from the census.
 * Pure classification: nothing archives, uploads, or touches
 * Drive/GitHub/main/PR #1. Execution DISABLED. */
export type LegState = 'VERIFIED_PRESENT' | 'PREP_ONLY_NOT_ARCHIVED' | 'BLOCKED_NAMED' | 'UNMEASURED';
export interface Wave68Evidence {
  counts?: { head: string; panelKeyless: number; keyedSeams: number; registryEntries: number; registryWired: number; sweepSuites: number; screens: number };
  claimedHead?: string;
  crossUniverseSumClaimed?: boolean;
  legs?: { leg: string; state: LegState; verificationSupplied?: boolean; backupCompleteClaimed?: boolean }[];
}
export interface Wave68Census {
  state: 'MEASURED_FROM_SUPPLIED_CENSUS' | 'NO_INPUT_SUPPLIED';
  countsState: 'DERIVED_AT_CLAIMED_HEAD' | 'STALE_HEAD' | 'UNMEASURED';
  legs: Record<LegState, number>;
  legTotal: number;
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave68Census(evidence: Wave68Evidence = {}): Wave68Census {
  const defects: string[] = [];
  const hasInput = Boolean(evidence.counts || evidence.legs);
  let countsState: Wave68Census['countsState'] = 'UNMEASURED';
  if (evidence.counts && evidence.claimedHead) {
    countsState = evidence.counts.head === evidence.claimedHead ? 'DERIVED_AT_CLAIMED_HEAD' : 'STALE_HEAD';
    if (countsState === 'STALE_HEAD') defects.push(`counts derived at ${evidence.counts.head} cited at ${evidence.claimedHead} — STALE_HEAD, re-derive before citing`);
    const c = evidence.counts;
    if (c.registryWired > c.registryEntries) defects.push('registry wired exceeds registry entries — partition broken');
    if (c.panelKeyless + c.keyedSeams === c.registryEntries) {
      // Coincidence guard: equal sums across universes prove nothing.
      if (evidence.crossUniverseSumClaimed) defects.push('panel+seams summed into registry total — separate universes, coincidence is never a citable total');
    } else if (evidence.crossUniverseSumClaimed) {
      defects.push('cross-universe sum claimed — panel, registry, wired, sweep, screens never mix denominators');
    }
  } else if (evidence.counts && !evidence.claimedHead) {
    defects.push('counts supplied without a claimed head — UNMEASURED until cited at a head');
  }
  const legs: Record<LegState, number> = { VERIFIED_PRESENT: 0, PREP_ONLY_NOT_ARCHIVED: 0, BLOCKED_NAMED: 0, UNMEASURED: 0 };
  for (const l of evidence.legs ?? []) {
    legs[l.state] += 1;
    if (l.state === 'VERIFIED_PRESENT' && !l.verificationSupplied) defects.push(`leg ${l.leg} VERIFIED_PRESENT without verification evidence — UNVERIFIED until measured`);
    if (l.state === 'PREP_ONLY_NOT_ARCHIVED' && l.backupCompleteClaimed) defects.push(`leg ${l.leg} prep packet claimed as completed backup — prep is never a backup`);
  }
  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_CENSUS' : 'NO_INPUT_SUPPLIED',
    countsState, legs, legTotal: (evidence.legs ?? []).length, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Denominators never mix; counts cite their head or are UNMEASURED; '
      + 'prep is never a backup. Execution DISABLED.',
  };
}
export function wave68Violations(c: Wave68Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  const sum = Object.values(c.legs).reduce((n, x) => n + x, 0);
  if (sum !== c.legTotal) v.push('leg-partition-broken');
  return v;
}
