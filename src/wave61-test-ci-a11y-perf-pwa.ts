/* Wave 61 test / CI-prep / a11y / perf / PWA depth
 * (2026-12-16, base e95dee7).
 *
 * Claim-vs-evidence cross-check composing the Wave47 census
 * with the Wave54 suite/CI/PWA census: sweep counts must agree
 * with the per-suite partition (two denominators for one sweep
 * is a defect, never averaged), an all-passed / CI-green /
 * a11y-zero / PWA-current / within-budget claim is partitioned
 * CONSISTENT_MEASURED / REFUSED_CONTRADICTS_EVIDENCE /
 * UNMEASURED_CLAIM. Skipped suites are UNMEASURED, a dirty or
 * unmeasured secret scan blocks a green claim, CI diff stays
 * PREP_ONLY (applied:false, owner yes required, no workflow
 * edited), bundle budget is measured only from handed-in
 * bytes+budget. Execution DISABLED, canExecute false. Pure:
 * no fs, network, registration, storage, or execution. */
import {
  WAVE47_EXECUTION, censusWave47, wave47Violations,
  type Wave47Census, type Wave47Input,
} from './wave47-test-ci-a11y-pwa';
import { wave54Census, type Wave54Census, type Wave54Evidence } from './wave54-test-ci-pwa-security-provider-depth';

export const WAVE61_EXECUTION = 'DISABLED' as const;

export type ClaimVerdict61 =
  | 'CONSISTENT_MEASURED' | 'REFUSED_CONTRADICTS_EVIDENCE' | 'UNMEASURED_CLAIM';

export interface Wave61Claims {
  allPassedClaimed?: boolean | null;
  ciGreenClaimed?: boolean | null;
  a11yZeroClaimed?: boolean | null;
  pwaCurrentClaimed?: boolean | null;
  bundleWithinBudgetClaimed?: boolean | null;
}

export interface Wave61Input extends Wave47Input {
  evidence54?: Pick<Wave54Evidence, 'suites' | 'ci' | 'pwa'>;
  claims?: Wave61Claims;
  bundleBytes?: number | null;
  bundleBudgetBytes?: number | null;
}

export interface Wave61Census {
  wave47: Wave47Census;
  wave54: Wave54Census;
  bundle: { state: 'MEASURED_WITHIN_BUDGET' | 'MEASURED_OVER_BUDGET' | 'UNMEASURED'; bytes: number | null; budgetBytes: number | null };
  claimVerdicts: { claim: string; verdict: ClaimVerdict61; detail: string }[];
  claimPartition: Record<ClaimVerdict61, number>;
  defects: string[];
  execution: 'DISABLED';
  canExecute: false;
  label: string;
}

const isBytes = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0;

export function censusWave61(input: Wave61Input = {}): Wave61Census {
  const w47 = censusWave47(input);
  const w54 = wave54Census(input.evidence54 ?? {});
  const claims = input.claims ?? {};
  const verdicts: Wave61Census['claimVerdicts'] = [];
  const defects: string[] = [];
  const add = (claim: string, verdict: ClaimVerdict61, detail: string) =>
    verdicts.push({ claim, verdict, detail });

  /* Two denominators for one sweep must agree exactly. */
  const sweep = input.sweep;
  if (sweep && input.evidence54?.suites) {
    if (sweep.discovered != null && sweep.discovered !== w54.suiteTotal)
      defects.push(`sweep-denominator-mismatch: counts say ${sweep.discovered} discovered, per-suite census lists ${w54.suiteTotal}`);
    if (sweep.passed != null && sweep.passed !== w54.suites.PASSED_MEASURED)
      defects.push(`sweep-passed-mismatch: counts say ${sweep.passed} passed, per-suite census measures ${w54.suites.PASSED_MEASURED}`);
    if (sweep.skippedUnmeasured != null
      && sweep.skippedUnmeasured !== w54.suites.SKIPPED_UNMEASURED + w54.suites.UNMEASURED)
      defects.push('sweep-skipped-mismatch: skipped/unmeasured suites must be named, never folded into passes');
  }

  if (claims.allPassedClaimed != null) {
    if (!claims.allPassedClaimed) add('all-passed', 'CONSISTENT_MEASURED', 'no all-passed claim made');
    else if (w47.sweep.state === 'MEASURED_ALL_PASSED' && w54.allSuitesPassed)
      add('all-passed', 'CONSISTENT_MEASURED', 'sweep partition and per-suite census both measured all passed');
    else if (w47.sweep.state === 'UNMEASURED' && w54.suiteTotal === 0)
      add('all-passed', 'UNMEASURED_CLAIM', 'all-passed claimed with no sweep evidence handed in');
    else add('all-passed', 'REFUSED_CONTRADICTS_EVIDENCE',
      `sweep=${w47.sweep.state}, per-suite passed=${w54.suites.PASSED_MEASURED}/${w54.suiteTotal}; skipped is UNMEASURED, never passed`);
  }
  if (claims.ciGreenClaimed != null) {
    if (!claims.ciGreenClaimed) add('ci-green', 'CONSISTENT_MEASURED', 'no CI-green claim made; CI prep stays PREP_ONLY');
    else if (w54.ci.RED_MEASURED > 0 || w54.secretScanClean === false)
      add('ci-green', 'REFUSED_CONTRADICTS_EVIDENCE',
        `red workflows=${w54.ci.RED_MEASURED}, secretScanClean=${String(w54.secretScanClean)}; green refused`);
    else if (w47.ciClaim.state === 'MEASURED_GREEN' && w54.secretScanClean === true
      && w54.ci.UNMEASURED === 0)
      add('ci-green', 'CONSISTENT_MEASURED', 'exact-head run evidence + clean secret scan + no unmeasured workflow');
    else add('ci-green', 'UNMEASURED_CLAIM',
      `ciClaim=${w47.ciClaim.state}, secretScanClean=${String(w54.secretScanClean)}; green needs exact-head evidence`);
  }
  if (claims.a11yZeroClaimed != null) {
    if (!claims.a11yZeroClaimed) add('a11y-zero', 'CONSISTENT_MEASURED', 'no a11y-zero claim made');
    else if (w47.a11y.state === 'MEASURED_ZERO')
      add('a11y-zero', 'CONSISTENT_MEASURED', 'check ran and measured zero');
    else if (w47.a11y.state === 'UNMEASURED')
      add('a11y-zero', 'UNMEASURED_CLAIM', 'zero claimed but the check did not run — UNMEASURED is not zero');
    else add('a11y-zero', 'REFUSED_CONTRADICTS_EVIDENCE', `a11y state=${w47.a11y.state}`);
  }
  if (claims.pwaCurrentClaimed != null) {
    if (!claims.pwaCurrentClaimed) add('pwa-current', 'CONSISTENT_MEASURED', 'no PWA-current claim made');
    else if (w47.pwa.versionState === 'MATCHED_MEASURED' && w54.pwaState === 'CURRENT_MEASURED')
      add('pwa-current', 'CONSISTENT_MEASURED', 'shell/precache matched and measured current');
    else if (w47.pwa.versionState === 'UNKNOWN' && w54.pwaState === 'UNKNOWN')
      add('pwa-current', 'UNMEASURED_CLAIM', 'current claimed with version UNKNOWN — unknown is never up-to-date');
    else add('pwa-current', 'REFUSED_CONTRADICTS_EVIDENCE',
      `versionState=${w47.pwa.versionState}, pwaState=${w54.pwaState}; skew is named, never silently current`);
  }

  const bundle = isBytes(input.bundleBytes) && isBytes(input.bundleBudgetBytes)
    ? { state: (input.bundleBytes <= input.bundleBudgetBytes
        ? 'MEASURED_WITHIN_BUDGET' : 'MEASURED_OVER_BUDGET') as Wave61Census['bundle']['state'],
        bytes: input.bundleBytes, budgetBytes: input.bundleBudgetBytes }
    : { state: 'UNMEASURED' as const, bytes: null, budgetBytes: null };
  if (claims.bundleWithinBudgetClaimed != null) {
    if (!claims.bundleWithinBudgetClaimed)
      add('bundle-budget', 'CONSISTENT_MEASURED', 'no within-budget claim made');
    else if (bundle.state === 'MEASURED_WITHIN_BUDGET')
      add('bundle-budget', 'CONSISTENT_MEASURED', `${bundle.bytes} <= ${bundle.budgetBytes} bytes measured`);
    else if (bundle.state === 'UNMEASURED')
      add('bundle-budget', 'UNMEASURED_CLAIM', 'within-budget claimed with no bytes/budget handed in');
    else add('bundle-budget', 'REFUSED_CONTRADICTS_EVIDENCE',
      `${bundle.bytes} > ${bundle.budgetBytes} bytes measured over budget`);
  }

  const claimPartition: Record<ClaimVerdict61, number> = {
    CONSISTENT_MEASURED: 0, REFUSED_CONTRADICTS_EVIDENCE: 0, UNMEASURED_CLAIM: 0,
  };
  for (const v of verdicts) claimPartition[v.verdict] += 1;
  defects.push(...verdicts.filter((v) => v.verdict !== 'CONSISTENT_MEASURED')
    .map((v) => `${v.claim}:${v.verdict} (${v.detail})`));
  return {
    wave47: w47, wave54: w54, bundle, claimVerdicts: verdicts, claimPartition,
    defects, execution: 'DISABLED', canExecute: false,
    label: 'Wave61 census — claims checked against measured evidence; CI prep not '
      + 'applied, skipped/unknown never passed or current, execution DISABLED',
  };
}

export function wave61Violations(input: Wave61Input = {}): string[] {
  const c = censusWave61(input);
  const bad: string[] = [];
  if (WAVE47_EXECUTION !== 'DISABLED') bad.push('wave47-envelope-drift');
  bad.push(...wave47Violations(input).map((v) => `wave47:${v}`));
  const total = Object.values(c.claimPartition).reduce((n, x) => n + x, 0);
  if (total !== c.claimVerdicts.length) bad.push('claim-partition-broken');
  if (c.wave47.ciProposal.applied !== false
    || c.wave47.ciProposal.status !== 'PREP_ONLY_NOT_APPLIED'
    || c.wave47.ciProposal.requiresOwnerYes !== true)
    bad.push('ci-proposal-applied-or-ungated');
  if (c.execution !== 'DISABLED' || c.canExecute !== false)
    bad.push('envelope-drift');
  return bad;
}
