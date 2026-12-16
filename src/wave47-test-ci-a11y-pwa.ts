/* Wave 47 test / CI / a11y / PWA depth (2026-12-16, base
 * 3f35e5f).
 *
 * Sweep accounting over handed-in counts plus the Wave33 pure
 * gates: passed + failed + skipped-unmeasured must partition
 * the discovered suites exactly, a skipped suite is UNMEASURED
 * (never passed by omission), 0/0 measured nothing, and a
 * green claim that omits failures/skips is INVALID. CI diff
 * stays PREP ONLY (applied:false, owner yes required, no
 * workflow file edited here); CI green needs run evidence for
 * the exact head. a11y zero is measured only when the check
 * ran; perf p75 needs enough samples; PWA skew/persistence
 * claims need measured facts, unknown is never up-to-date.
 * Execution DISABLED, canExecute false. Pure: no fs, network,
 * registration, storage, or execution. */
import {
  WAVE33_EXECUTION, classifyA11yFindings33, classifyCiGreenClaim33,
  classifyPerfPercentile33, classifyPwaSkew33, proposeCiDiff33,
  validateShardPlan33, type A11yFindings33, type CiGreenClaim33,
  type PwaSkewFacts33,
} from './wave33-test-ci-a11y-pwa-gates';

export const WAVE47_EXECUTION = 'DISABLED' as const;

const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;

/* ---- Sweep accounting ---- */

export interface SweepCounts47 {
  discovered?: number | null;
  passed?: number | null;
  failed?: number | null;
  /** Suites skipped / not run: UNMEASURED, never passed. */
  skippedUnmeasured?: number | null;
  claimedAllPassed?: boolean | null;
}

export interface SweepVerdict47 {
  state: 'MEASURED_ALL_PASSED' | 'MEASURED_WITH_FAILURES'
    | 'INCOMPLETE_UNMEASURED' | 'INVALID' | 'UNMEASURED';
  label: string;
  violations: string[];
  canExecute: false;
}

export function classifySweep47(c: SweepCounts47): SweepVerdict47 {
  const base = { canExecute: false } as const;
  const { discovered, passed, failed, skippedUnmeasured } = c;
  if (!isCount(discovered) && !isCount(passed)
    && !isCount(failed) && !isCount(skippedUnmeasured)) {
    return { ...base, state: 'UNMEASURED', violations: [],
      label: 'UNMEASURED — no sweep counts handed in; nothing claimed passed' };
  }
  const violations: string[] = [];
  if (!isCount(discovered) || !isCount(passed)
    || !isCount(failed) || !isCount(skippedUnmeasured)) {
    violations.push('sweep-counts-malformed (whole numbers only; missing is UNMEASURED, not zero)');
    return { ...base, state: 'INVALID', violations,
      label: 'INVALID — sweep counts missing/malformed; verdict not trusted' };
  }
  if (discovered === 0) violations.push('zero-suites-discovered (0/0 measured nothing, never a pass)');
  if (passed + failed + skippedUnmeasured !== discovered)
    violations.push(`sweep-partition:${passed}+${failed}+${skippedUnmeasured}!=${discovered}`);
  if (c.claimedAllPassed === true && (failed > 0 || skippedUnmeasured > 0))
    violations.push('all-passed-claim-omits-failures-or-skips (skipped is UNMEASURED, never passed)');
  if (violations.length)
    return { ...base, state: 'INVALID', violations,
      label: 'INVALID — sweep accounting violations named; green not claimed' };
  if (failed > 0)
    return { ...base, state: 'MEASURED_WITH_FAILURES', violations,
      label: `MEASURED_WITH_FAILURES — ${failed} failed of ${discovered}; not green` };
  if (skippedUnmeasured > 0)
    return { ...base, state: 'INCOMPLETE_UNMEASURED', violations,
      label: `INCOMPLETE — ${skippedUnmeasured} suite(s) skipped/UNMEASURED; passed-by-omission is forbidden` };
  return { ...base, state: 'MEASURED_ALL_PASSED', violations,
    label: `MEASURED_ALL_PASSED — ${passed}/${discovered} passed, zero failed, zero skipped` };
}

/* ---- Composed census ---- */

export interface Wave47Input {
  sweep?: SweepCounts47;
  discoveredSuites?: readonly string[] | null;
  shards?: readonly (readonly string[])[] | null;
  ciClaim?: CiGreenClaim33;
  a11y?: A11yFindings33;
  perfSamplesMs?: readonly number[] | null;
  pwa?: PwaSkewFacts33;
}

export interface Wave47Census {
  sweep: SweepVerdict47;
  shardPlan: ReturnType<typeof validateShardPlan33> | null;
  ciProposal: ReturnType<typeof proposeCiDiff33>;
  ciClaim: ReturnType<typeof classifyCiGreenClaim33>;
  a11y: ReturnType<typeof classifyA11yFindings33>;
  perf: ReturnType<typeof classifyPerfPercentile33>;
  pwa: ReturnType<typeof classifyPwaSkew33>;
  execution: 'DISABLED';
  canExecute: false;
  label: string;
}

export function censusWave47(input: Wave47Input = {}): Wave47Census {
  return {
    sweep: classifySweep47(input.sweep ?? {}),
    shardPlan: input.discoveredSuites || input.shards
      ? validateShardPlan33(input.discoveredSuites, input.shards)
      : null,
    ciProposal: proposeCiDiff33(),
    ciClaim: classifyCiGreenClaim33(input.ciClaim ?? {}),
    a11y: classifyA11yFindings33(input.a11y ?? {}),
    perf: classifyPerfPercentile33(input.perfSamplesMs),
    pwa: classifyPwaSkew33(input.pwa ?? {}),
    execution: 'DISABLED', canExecute: false,
    label: 'Wave47 census — measured facts only; CI prep not applied, '
      + 'skipped/unknown never passed or up-to-date, execution DISABLED',
  };
}

export function wave47Violations(input: Wave47Input = {}): string[] {
  const c = censusWave47(input);
  const bad: string[] = [];
  if (WAVE33_EXECUTION !== 'DISABLED') bad.push('wave33-envelope-drift');
  bad.push(...c.sweep.violations.map((v) => `sweep:${v}`));
  if (c.shardPlan && c.shardPlan.state === 'INVALID')
    bad.push(...c.shardPlan.violations.map((v) => `shard:${v}`));
  if (c.ciProposal.applied !== false
    || c.ciProposal.status !== 'PREP_ONLY_NOT_APPLIED'
    || c.ciProposal.requiresOwnerYes !== true)
    bad.push('ci-proposal-applied-or-ungated');
  if (c.a11y.state === 'INVALID') bad.push(`a11y:${c.a11y.label}`);
  if (c.perf.state === 'INVALID') bad.push(`perf:${c.perf.label}`);
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('envelope-drift');
  return bad;
}
