/* Wave 23 test/CI/a11y/perf depth (2026-12-16).
 *
 * Pure verdict logic extending Wave 13 ci-gate-depth (shard
 * completeness, claim/evidence matching) with provenance,
 * coverage-denominator, and comparability honesty:
 *  - Evidence is bound to the exact commit it measured. A green
 *    sweep on another SHA, on a dirty tree, or from before the
 *    freshness window is not a pass for this head: it is
 *    WRONG_COMMIT / DIRTY_TREE / STALE_EVIDENCE, named. Missing
 *    provenance fields are UNMEASURED, never assumed clean.
 *  - a11y coverage is a denominator: surfaces x evidence kinds.
 *    An untested surface or kind (keyboard, screen reader, zoom,
 *    reduced motion) is UNMEASURED in the count, and automated
 *    checks never stand in for manual kinds. "0 violations" on
 *    3 of 25 surfaces is 3/25 measured, not "accessible".
 *  - A perf delta is comparable only under matched conditions
 *    (same device class, profile, network throttle, build type).
 *    Mismatched conditions are INCOMPARABLE, a missing baseline
 *    is UNMEASURED, and a delta inside the noise band is
 *    NO_MEASURED_CHANGE — never "faster" or "regressed".
 *  - The CI workflow change stays PREP ONLY:
 *    proposeWave23WorkflowDiff returns data with applied:false
 *    and there is no apply path. .github/workflows/ is untouched
 *    by this lane; applying needs Daniel's specific yes.
 *
 * No fetch, no fs, no execution. Execution stays DISABLED.
 */

export interface EvidenceProvenance {
  commitSha?: string;
  /** Measured clean/dirty state of the tree that was tested. */
  worktreeClean?: boolean | null;
  runner?: string;
  measuredAtMs?: number | null;
  verdict?: 'PASS' | 'FAIL' | 'SKIPPED_UNMEASURED';
}

export type ProvenanceState =
  | 'CURRENT_PASS' | 'CURRENT_FAIL' | 'WRONG_COMMIT' | 'DIRTY_TREE'
  | 'STALE_EVIDENCE' | 'UNMEASURED' | 'INVALID';

export function classifyEvidenceProvenance(
  ev: EvidenceProvenance,
  headSha: string,
  nowMs: number,
  maxAgeMs: number,
): { state: ProvenanceState; mayClaimHeadPassed: boolean; ageMs: number | null; label: string } {
  const no = (state: ProvenanceState, ageMs: number | null, label: string) =>
    ({ state, mayClaimHeadPassed: false, ageMs, label });
  if (!headSha || !Number.isFinite(nowMs) || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
    return no('INVALID', null, 'INVALID — head SHA, clock, and freshness window must be named');
  }
  if (ev.measuredAtMs !== undefined && ev.measuredAtMs !== null
    && (!Number.isFinite(ev.measuredAtMs) || ev.measuredAtMs > nowMs)) {
    return no('INVALID', null, 'INVALID — evidence timestamp non-finite or in the future; no pass claim');
  }
  if (!ev.commitSha || ev.worktreeClean === undefined || ev.worktreeClean === null
    || !ev.runner || ev.measuredAtMs === undefined || ev.measuredAtMs === null
    || !ev.verdict) {
    return no('UNMEASURED', null,
      'UNMEASURED — provenance incomplete (commit/clean/runner/time/verdict); a bare green tick proves nothing about this head');
  }
  const ageMs = nowMs - ev.measuredAtMs;
  if (ev.commitSha !== headSha) {
    return no('WRONG_COMMIT', ageMs,
      `WRONG_COMMIT — evidence measured ${ev.commitSha}, not head ${headSha}; passes do not transfer across commits`);
  }
  if (ev.worktreeClean !== true) {
    return no('DIRTY_TREE', ageMs,
      'DIRTY_TREE — tested tree had uncommitted changes; evidence does not describe the committed head');
  }
  if (ageMs > maxAgeMs) {
    return no('STALE_EVIDENCE', ageMs,
      `STALE_EVIDENCE — measured ${ageMs}ms ago, past the ${maxAgeMs}ms window; re-run before claiming this head passes`);
  }
  if (ev.verdict === 'FAIL') {
    return no('CURRENT_FAIL', ageMs, 'CURRENT_FAIL — fresh evidence on this exact clean head failed');
  }
  if (ev.verdict === 'SKIPPED_UNMEASURED') {
    return no('UNMEASURED', ageMs, 'UNMEASURED — fresh evidence on this head was skipped; skipped is never passed');
  }
  return {
    state: 'CURRENT_PASS', mayClaimHeadPassed: true, ageMs,
    label: `CURRENT_PASS — fresh PASS on clean head ${headSha} via ${ev.runner}`,
  };
}

export type A11yEvidenceKind =
  | 'AUTOMATED_STATIC' | 'KEYBOARD' | 'SCREEN_READER' | 'ZOOM_200' | 'REDUCED_MOTION';

export interface A11yCoverage {
  state: 'FULLY_MEASURED' | 'PARTIAL_UNMEASURED' | 'INVALID';
  measuredCells: number;
  totalCells: number;
  unmeasuredCells: string[];
  label: string;
}

/** measured: surface -> kinds actually measured on that surface.
 *  Every other (surface, kind) cell is UNMEASURED and stays in
 *  the denominator. Automated evidence fills only its own cell. */
export function classifyA11yCoverage(
  surfaces: string[],
  requiredKinds: A11yEvidenceKind[],
  measured: Record<string, A11yEvidenceKind[]>,
): A11yCoverage {
  if (!surfaces.length || !requiredKinds.length
    || new Set(surfaces).size !== surfaces.length
    || new Set(requiredKinds).size !== requiredKinds.length) {
    return {
      state: 'INVALID', measuredCells: 0, totalCells: 0, unmeasuredCells: [],
      label: 'INVALID — coverage needs a non-empty, duplicate-free surface x kind denominator',
    };
  }
  const unmeasuredCells: string[] = [];
  let measuredCells = 0;
  for (const surface of surfaces) {
    const kinds = new Set(measured[surface] ?? []);
    for (const kind of requiredKinds) {
      if (kinds.has(kind)) measuredCells += 1;
      else unmeasuredCells.push(`${surface}:${kind}`);
    }
  }
  const totalCells = surfaces.length * requiredKinds.length;
  if (unmeasuredCells.length) {
    return {
      state: 'PARTIAL_UNMEASURED', measuredCells, totalCells, unmeasuredCells,
      label: `PARTIAL_UNMEASURED — ${measuredCells}/${totalCells} surface x kind cells measured; `
        + `${unmeasuredCells.length} UNMEASURED (not passed, not zero violations); may not claim accessible`,
    };
  }
  return {
    state: 'FULLY_MEASURED', measuredCells, totalCells, unmeasuredCells,
    label: `FULLY_MEASURED — ${measuredCells}/${totalCells} cells measured; findings still decide pass/fail per cell`,
  };
}

export interface PerfConditions {
  deviceClass?: string;
  profile?: string;
  networkThrottle?: string;
  buildType?: 'PRODUCTION' | 'DEVELOPMENT';
}

export interface PerfRun {
  medianMs?: number | null;
  conditions?: PerfConditions;
}

export function classifyPerfRegression(
  baseline: PerfRun,
  candidate: PerfRun,
  noiseBandPct: number,
): {
  state: 'REGRESSION_MEASURED' | 'IMPROVEMENT_MEASURED' | 'NO_MEASURED_CHANGE'
    | 'INCOMPARABLE' | 'UNMEASURED' | 'INVALID';
  deltaPct: number | null;
  label: string;
} {
  const bad = (v: number | null | undefined) =>
    v !== undefined && v !== null && (!Number.isFinite(v) || v <= 0);
  if (bad(baseline.medianMs) || bad(candidate.medianMs)
    || !Number.isFinite(noiseBandPct) || noiseBandPct < 0) {
    return { state: 'INVALID', deltaPct: null, label: 'INVALID — non-finite/non-positive median or noise band; no perf claim' };
  }
  if (baseline.medianMs === undefined || baseline.medianMs === null
    || candidate.medianMs === undefined || candidate.medianMs === null) {
    return { state: 'UNMEASURED', deltaPct: null, label: 'UNMEASURED — baseline or candidate median missing; a single number is not a regression verdict' };
  }
  const keys: Array<keyof PerfConditions> = ['deviceClass', 'profile', 'networkThrottle', 'buildType'];
  const mismatched = keys.filter((k) =>
    !baseline.conditions?.[k] || !candidate.conditions?.[k]
    || baseline.conditions[k] !== candidate.conditions[k]);
  if (mismatched.length) {
    return {
      state: 'INCOMPARABLE', deltaPct: null,
      label: `INCOMPARABLE — conditions unmatched/unrecorded (${mismatched.join(', ')}); delta would measure the setup, not the code`,
    };
  }
  const deltaPct = ((candidate.medianMs - baseline.medianMs) / baseline.medianMs) * 100;
  if (Math.abs(deltaPct) <= noiseBandPct) {
    return {
      state: 'NO_MEASURED_CHANGE', deltaPct,
      label: `NO_MEASURED_CHANGE — delta ${deltaPct.toFixed(1)}% inside the ${noiseBandPct}% noise band; neither faster nor regressed`,
    };
  }
  return deltaPct > 0
    ? { state: 'REGRESSION_MEASURED', deltaPct, label: `REGRESSION_MEASURED — +${deltaPct.toFixed(1)}% under matched conditions, past the noise band` }
    : { state: 'IMPROVEMENT_MEASURED', deltaPct, label: `IMPROVEMENT_MEASURED — ${deltaPct.toFixed(1)}% under matched conditions, past the noise band` };
}

/** PREP ONLY. Returns the proposed workflow diff as data. There is
 *  deliberately no function here that writes .github/workflows/. */
export function proposeWave23WorkflowDiff(): {
  applied: false;
  status: 'PREP_ONLY_NOT_APPLIED';
  targetPath: string;
  requiresOwnerYes: true;
  summary: string[];
  forbidden: string[];
} {
  return {
    applied: false,
    status: 'PREP_ONLY_NOT_APPLIED',
    targetPath: '.github/workflows/workforce-ci.yml',
    requiresOwnerYes: true,
    summary: [
      'Add least-privilege permissions: contents: read (no write token for a test-only gate).',
      'Add job timeout-minutes so a hung suite fails named instead of running to the platform limit.',
      'Emit evidence provenance with the sweep JSON (commit SHA, clean-tree flag, runner, timestamp) so a green result is bound to the exact head it measured; stale/wrong-commit evidence never counts.',
      'Keep Wave 13 prep items: sharded run-all-tests --require-dist, bundle-budget gate at strictest ceilings, static a11y step labelled static-only.',
      'Development branch only; no deploy step, no auto-merge, no secrets.',
    ],
    forbidden: [
      'push', 'main', 'PR #1 merge', 'production deploy', 'secrets',
      'write permissions for a test gate', 'raising bundle ceilings to pass',
      'counting stale, dirty-tree, or wrong-commit evidence as a head pass',
      'claiming rendered a11y or runtime perf from static/byte evidence',
    ],
  };
}
