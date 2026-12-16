/* Wave 17 test/CI/a11y/perf depth (2026-12-16).
 *
 * Pure verdict logic, extending Wave 13 ci-gate-depth (shard
 * completeness, claim-evidence matching) with retry/flake,
 * quarantine, waiver, and sample-size honesty:
 *  - A pass after a retry is FLAKY_PASS, never a clean pass; the
 *    failed attempt stays counted. Retrying until green does not
 *    erase the red.
 *  - A quarantined/skipped suite is UNMEASURED, not fixed and not
 *    passed; quarantine without an expiry + owner is INVALID.
 *  - An a11y waiver covers only its named rule + surface and only
 *    until its expiry; an expired or over-broad waiver covers
 *    nothing. Static evidence still cannot prove rendered claims.
 *  - A perf number from too few samples is UNMEASURED for gating:
 *    one run is an anecdote, not a budget verdict. Bytes remain
 *    measured bytes, never runtime performance.
 *  - The CI workflow change stays PREP ONLY: proposeWave17WorkflowDiff
 *    returns data with applied:false and there is no apply path.
 *    .github/workflows/ is untouched by this lane; applying needs
 *    Daniel's specific yes (push/main/PR #1/production likewise).
 *
 * No fetch, no fs, no execution. Execution stays DISABLED.
 */

export interface AttemptReport {
  suite: string;
  attempts: Array<'PASS' | 'FAIL' | 'SKIPPED_UNMEASURED'>;
  quarantined?: boolean;
  quarantineOwner?: string;
  quarantineExpiresAtMs?: number;
}

export type SuiteVerdictState =
  | 'CLEAN_PASS' | 'FLAKY_PASS' | 'FAIL' | 'UNMEASURED' | 'INVALID';

export interface SuiteVerdict {
  suite: string;
  state: SuiteVerdictState;
  failedAttempts: number;
  label: string;
}

export function classifySuiteAttempts(r: AttemptReport, nowMs: number): SuiteVerdict {
  const failedAttempts = r.attempts.filter((a) => a === 'FAIL').length;
  if (r.quarantined) {
    if (!r.quarantineOwner || r.quarantineExpiresAtMs === undefined) {
      return { suite: r.suite, state: 'INVALID', failedAttempts,
        label: 'INVALID — quarantine without owner+expiry; suite is UNMEASURED, not fixed' };
    }
    if (r.quarantineExpiresAtMs <= nowMs) {
      return { suite: r.suite, state: 'INVALID', failedAttempts,
        label: 'INVALID — quarantine expired; suite must run again, still UNMEASURED until it does' };
    }
    return { suite: r.suite, state: 'UNMEASURED', failedAttempts,
      label: 'UNMEASURED — quarantined (owner+expiry recorded); not passed, not fixed' };
  }
  if (!r.attempts.length || r.attempts.every((a) => a === 'SKIPPED_UNMEASURED')) {
    return { suite: r.suite, state: 'UNMEASURED', failedAttempts,
      label: 'UNMEASURED — no measured attempt; skipped is never passed' };
  }
  const last = r.attempts[r.attempts.length - 1];
  if (last === 'FAIL') {
    return { suite: r.suite, state: 'FAIL', failedAttempts,
      label: `FAIL — final attempt failed (${failedAttempts} failed attempt(s) counted)` };
  }
  if (last === 'SKIPPED_UNMEASURED') {
    return { suite: r.suite, state: 'UNMEASURED', failedAttempts,
      label: 'UNMEASURED — final attempt skipped; earlier result does not carry forward' };
  }
  if (failedAttempts > 0) {
    return { suite: r.suite, state: 'FLAKY_PASS', failedAttempts,
      label: `FLAKY_PASS — passed after ${failedAttempts} failed attempt(s); not a clean pass, flake stays on record` };
  }
  return { suite: r.suite, state: 'CLEAN_PASS', failedAttempts: 0,
    label: 'CLEAN_PASS — passed with no failed attempt' };
}

export interface SweepHonesty {
  state: 'ALL_CLEAN_PASS' | 'PASS_WITH_FLAKES' | 'FAIL' | 'INCOMPLETE_UNMEASURED' | 'INVALID';
  cleanPass: number; flakyPass: number; failed: number; unmeasured: number; invalid: number;
  label: string;
}

export function classifySweepHonesty(reports: AttemptReport[], nowMs: number): SweepHonesty {
  const v = reports.map((r) => classifySuiteAttempts(r, nowMs));
  const c = {
    cleanPass: v.filter((x) => x.state === 'CLEAN_PASS').length,
    flakyPass: v.filter((x) => x.state === 'FLAKY_PASS').length,
    failed: v.filter((x) => x.state === 'FAIL').length,
    unmeasured: v.filter((x) => x.state === 'UNMEASURED').length,
    invalid: v.filter((x) => x.state === 'INVALID').length,
  };
  if (!reports.length || c.invalid > 0) {
    return { ...c, state: 'INVALID', label: 'INVALID — empty sweep or invalid suite verdicts; no pass claim' };
  }
  if (c.failed > 0) return { ...c, state: 'FAIL', label: `FAIL — ${c.failed} suite(s) failed` };
  if (c.unmeasured > 0) {
    return { ...c, state: 'INCOMPLETE_UNMEASURED',
      label: `INCOMPLETE_UNMEASURED — ${c.unmeasured} suite(s) unmeasured/quarantined; sweep is not a full pass` };
  }
  if (c.flakyPass > 0) {
    return { ...c, state: 'PASS_WITH_FLAKES',
      label: `PASS_WITH_FLAKES — ${c.flakyPass} flaky pass(es) named; not ALL_CLEAN_PASS` };
  }
  return { ...c, state: 'ALL_CLEAN_PASS', label: 'ALL_CLEAN_PASS — every suite clean, none skipped or retried' };
}

export interface A11yWaiver {
  rule: string;
  surface: string;
  expiresAtMs: number;
  owner: string;
}

export function waiverCovers(
  w: A11yWaiver, rule: string, surface: string, nowMs: number,
): { covers: boolean; label: string } {
  if (!w.owner || !w.rule || !w.surface || w.rule === '*' || w.surface === '*') {
    return { covers: false, label: 'NOT COVERED — waiver must name owner, one rule, one surface (no wildcards)' };
  }
  if (w.expiresAtMs <= nowMs) {
    return { covers: false, label: 'NOT COVERED — waiver expired; finding stands until re-waived or fixed' };
  }
  if (w.rule !== rule || w.surface !== surface) {
    return { covers: false, label: 'NOT COVERED — waiver is scoped to its named rule+surface only' };
  }
  return { covers: true, label: 'COVERED — named rule+surface, unexpired, owned; waiver is not a fix' };
}

export const MIN_PERF_SAMPLES = 5;

export function classifyPerfSamples(samplesMs: number[]): {
  state: 'MEASURED' | 'UNMEASURED' | 'INVALID';
  medianMs: number | null;
  label: string;
} {
  if (samplesMs.some((s) => !Number.isFinite(s) || s < 0)) {
    return { state: 'INVALID', medianMs: null, label: 'INVALID — non-finite/negative sample; no perf claim' };
  }
  if (samplesMs.length < MIN_PERF_SAMPLES) {
    return { state: 'UNMEASURED', medianMs: null,
      label: `UNMEASURED — ${samplesMs.length}/${MIN_PERF_SAMPLES} samples; too few to gate a budget` };
  }
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianMs = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  return { state: 'MEASURED', medianMs,
    label: `MEASURED — median of ${sorted.length} samples; a sample statistic, not a runtime guarantee` };
}

/** PREP ONLY. Returns the proposed workflow diff as data. There is
 *  deliberately no function here that writes .github/workflows/. */
export function proposeWave17WorkflowDiff(): {
  applied: false;
  target: string;
  summary: string;
  requires: string;
} {
  return {
    applied: false,
    target: '.github/workflows/workforce-ci.yml',
    summary: 'PREP ONLY — add sharded run-all-tests (--shard k/n, --require-dist after build), '
      + 'bundle-budget gate, and flake/quarantine reporting (FLAKY_PASS named, quarantined = UNMEASURED). '
      + 'Diff text lives in docs/WAVE17-CI-WORKFLOW-DIFF-PREP-2026-12-16.md; NOT applied.',
    requires: "Daniel's specific yes to apply + push tap; main/PR #1/production untouched",
  };
}
