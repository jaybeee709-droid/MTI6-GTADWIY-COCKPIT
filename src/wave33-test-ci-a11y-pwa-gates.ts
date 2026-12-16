/* Wave 33 test runner / CI diff prep / a11y-perf / PWA honesty
 * (2026-12-16).
 *
 * Pure verdict logic only: no fs, network, registration, storage,
 * or execution. Callers hand in measured facts; absent facts
 * classify UNMEASURED / UNKNOWN / UNVERIFIED, never as success.
 *
 * Depth beyond Wave 23 (sweep accounting, CI proposal shape,
 * claim-evidence matching, bundle ceilings, offline claims):
 * - A shard plan is valid only when the shards are disjoint and
 *   their union is exactly the discovered suite list. A suite in
 *   two shards is double-counted, a discovered suite in no shard
 *   is UNMEASURED (never passed by omission), an empty shard
 *   measured nothing, and a shard naming an undiscovered suite
 *   is INVALID evidence.
 * - The CI workflow change stays PREP ONLY: the proposal is data
 *   with applied:false and unified-diff-shaped lines for review;
 *   there is no apply path and .github/workflows/ is not edited
 *   in this lane. A "CI green" claim needs run evidence for the
 *   exact head it claims: no run id, or a head mismatch, is
 *   UNVERIFIED / STALE, never green-by-assertion.
 * - a11y findings: zero findings is a measured result only when
 *   the check actually ran; severity counts must sum to the
 *   reported total or the report is INVALID. Perf percentiles
 *   need enough samples: a p75 from too few samples (or one
 *   sample dressed as a percentile) is UNMEASURED, and samples
 *   must be finite non-negative numbers.
 * - PWA version skew: shell and precache versions that differ
 *   mean the OLD shell is what is running; an unknown version
 *   on either side is UNKNOWN, never "up to date". A waiting
 *   update plus a skip-waiting claim without a measured reload
 *   is not "updated". Storage persistence is MEASURED only from
 *   a persisted() result; a usage estimate alone proves nothing
 *   about eviction.
 * - Financial execution stays DISABLED; canExecute always false.
 */

export const WAVE33_EXECUTION = 'DISABLED' as const;

const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;

/* ---------------- Shard plan validation ---------------- */

export interface ShardPlanVerdict33 {
  state: 'COMPLETE_PLAN' | 'INCOMPLETE_UNMEASURED' | 'INVALID';
  label: string;
  violations: string[];
  /** Discovered suites in no shard: UNMEASURED, never passed. */
  unassigned: string[];
  canExecute: false;
}

export function validateShardPlan33(
  discovered: readonly string[] | null | undefined,
  shards: readonly (readonly string[])[] | null | undefined,
): ShardPlanVerdict33 {
  const base = { canExecute: false } as const;
  if (!discovered || !shards) {
    return {
      ...base, state: 'INVALID', unassigned: [],
      violations: ['shard-plan-not-handed-in: UNMEASURED, not a complete plan'],
      label: 'INVALID — discovered list or shards missing; sweep UNMEASURED, not passed',
    };
  }
  const violations: string[] = [];
  const discoveredSet = new Set(discovered);
  if (discovered.length === 0) violations.push('zero-suites-discovered (an empty sweep measured nothing)');
  if (discoveredSet.size !== discovered.length) violations.push('duplicate-discovered-suite');
  if (shards.length === 0) violations.push('zero-shards (nothing runs; UNMEASURED, not passed)');
  const assignment = new Map<string, number>();
  shards.forEach((shard, i) => {
    if (shard.length === 0) violations.push(`empty-shard:${i + 1} (measured nothing)`);
    for (const suite of shard) {
      if (!discoveredSet.has(suite)) {
        violations.push(`shard-names-undiscovered-suite:${suite}`);
      }
      assignment.set(suite, (assignment.get(suite) ?? 0) + 1);
    }
  });
  for (const [suite, n] of assignment) {
    if (n > 1) violations.push(`suite-in-multiple-shards:${suite}x${n} (double-counted)`);
  }
  const unassigned = discovered.filter((s) => !assignment.has(s));
  if (violations.length) {
    return {
      ...base, state: 'INVALID', violations, unassigned,
      label: 'INVALID — shard plan violations named; verdict not trusted',
    };
  }
  if (unassigned.length) {
    return {
      ...base, state: 'INCOMPLETE_UNMEASURED', violations, unassigned,
      label: `INCOMPLETE — ${unassigned.length} discovered suite(s) in no shard; UNMEASURED, never passed by omission`,
    };
  }
  return {
    ...base, state: 'COMPLETE_PLAN', violations, unassigned,
    label: `COMPLETE_PLAN — ${shards.length} disjoint shard(s), union = all ${discovered.length} discovered suite(s)`,
  };
}

/* ---------------- CI diff prep (NOT applied) + green claims ---------------- */

export interface CiDiffProposal33 {
  status: 'PREP_ONLY_NOT_APPLIED';
  applied: false;
  requiresOwnerYes: true;
  target: '.github/workflows/full-sweep.yml (new file, development branch only)';
  /** Unified-diff-shaped lines for owner review; data only. */
  diffLines: readonly string[];
  exclusions: readonly string[];
}

export function proposeCiDiff33(): CiDiffProposal33 {
  return {
    status: 'PREP_ONLY_NOT_APPLIED',
    applied: false,
    requiresOwnerYes: true,
    target: '.github/workflows/full-sweep.yml (new file, development branch only)',
    diffLines: [
      '+++ b/.github/workflows/full-sweep.yml',
      '+name: Full sweep (development)',
      '+on: { push: { branches: [development] } }',
      '+jobs: { sweep: { runs-on: ubuntu-latest, strategy: { matrix: { shard: [1, 2, 3, 4] } }, steps: [',
      '+  actions/checkout, setup-node 24, npm install --no-audit --no-fund,',
      '+  npx tsc --noEmit, npm run build,',
      '+  node scripts/run-all-tests.mjs --require-dist --shard ${{ matrix.shard }}/4,',
      '+  node scripts/bundle-budget.mjs ] } }',
    ],
    exclusions: [
      'no deploy step, no main trigger, no PR #1 merge, no production',
      'no secrets, no account creation, no money movement',
      'no auto-merge; a red or unrun check is not reviewable as green',
    ],
  };
}

export interface CiGreenClaim33 {
  claimedGreen?: boolean | null;
  runId?: string | null;
  runHeadSha?: string | null;
  claimedHeadSha?: string | null;
  conclusion?: string | null;
}

export function classifyCiGreenClaim33(c: CiGreenClaim33): {
  state: 'MEASURED_GREEN' | 'MEASURED_NOT_GREEN' | 'UNVERIFIED' | 'STALE_HEAD' | 'NO_CLAIM';
  label: string;
  canExecute: false;
} {
  const base = { canExecute: false } as const;
  if (c.claimedGreen !== true) {
    return { ...base, state: 'NO_CLAIM', label: 'NO_CLAIM — no CI-green claim handed in; CI state UNMEASURED here' };
  }
  if (!c.runId || !c.runId.trim() || !c.runHeadSha || !c.claimedHeadSha) {
    return { ...base, state: 'UNVERIFIED', label: 'UNVERIFIED — green claimed without run evidence for an exact head; assertion is not a run' };
  }
  if (c.runHeadSha !== c.claimedHeadSha) {
    return { ...base, state: 'STALE_HEAD', label: 'STALE_HEAD — run evidence is for a different head; green does not transfer across commits' };
  }
  if (c.conclusion !== 'success') {
    return { ...base, state: 'MEASURED_NOT_GREEN', label: `MEASURED_NOT_GREEN — run conclusion ${String(c.conclusion ?? 'unknown')} is not success` };
  }
  return { ...base, state: 'MEASURED_GREEN', label: 'MEASURED_GREEN — run evidence matches the claimed head and concluded success' };
}

/* ---------------- a11y findings + perf percentile honesty ---------------- */

export interface A11yFindings33 {
  checkRan?: boolean | null;
  total?: number | null;
  bySeverity?: Readonly<Record<string, number | null>> | null;
}

export function classifyA11yFindings33(f: A11yFindings33): {
  state: 'MEASURED_ZERO' | 'MEASURED_FINDINGS' | 'UNMEASURED' | 'INVALID';
  label: string;
} {
  if (f.checkRan !== true) {
    return { state: 'UNMEASURED', label: 'UNMEASURED — a11y check did not run; zero findings is not claimed' };
  }
  if (!isCount(f.total) || !f.bySeverity) {
    return { state: 'INVALID', label: 'INVALID — check ran but counts missing/malformed; report not trusted' };
  }
  const severities = Object.values(f.bySeverity);
  if (severities.some((v) => !isCount(v))) {
    return { state: 'INVALID', label: 'INVALID — severity counts must be whole numbers' };
  }
  const sum = severities.reduce<number>((a, v) => a + (v as number), 0);
  if (sum !== f.total) {
    return { state: 'INVALID', label: `INVALID — severity counts sum ${sum} != reported total ${f.total}` };
  }
  return f.total === 0
    ? { state: 'MEASURED_ZERO', label: 'MEASURED_ZERO — check ran, zero findings (static scope only; rendered claims need a browser run)' }
    : { state: 'MEASURED_FINDINGS', label: `MEASURED_FINDINGS — ${f.total} finding(s) by severity; not zero, not hidden` };
}

/** Minimum samples before a p75 claim is measured, not dressed-up. */
export const PERF_P75_MIN_SAMPLES33 = 20;

export function classifyPerfPercentile33(
  samplesMs: readonly number[] | null | undefined,
  claimedPercentile?: number | null,
): {
  state: 'MEASURED' | 'UNMEASURED' | 'INVALID';
  label: string;
  p75Ms: number | null;
  sampleCount: number;
} {
  if (!samplesMs || samplesMs.length === 0) {
    return { state: 'UNMEASURED', p75Ms: null, sampleCount: 0, label: 'UNMEASURED — no perf samples; runtime perf unknown, not zero' };
  }
  if (samplesMs.some((v) => !(typeof v === 'number' && Number.isFinite(v) && v >= 0))) {
    return { state: 'INVALID', p75Ms: null, sampleCount: samplesMs.length, label: 'INVALID — samples must be finite non-negative numbers' };
  }
  if (claimedPercentile != null && claimedPercentile !== 75) {
    return { state: 'INVALID', p75Ms: null, sampleCount: samplesMs.length, label: `INVALID — only p75 is classified here; p${String(claimedPercentile)} claim not measured by this gate` };
  }
  if (samplesMs.length < PERF_P75_MIN_SAMPLES33) {
    return {
      state: 'UNMEASURED', p75Ms: null, sampleCount: samplesMs.length,
      label: `UNMEASURED — ${samplesMs.length} sample(s) is not a p75 (needs >= ${PERF_P75_MIN_SAMPLES33}); a single sample is not a percentile`,
    };
  }
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const p75 = sorted[Math.min(sorted.length - 1, Math.ceil(0.75 * sorted.length) - 1)];
  return {
    state: 'MEASURED', p75Ms: p75, sampleCount: samplesMs.length,
    label: `MEASURED p75 ${p75}ms from ${samplesMs.length} samples (runtime samples only; bundle bytes are not runtime perf)`,
  };
}

/* ---------------- PWA version skew / update / persistence ---------------- */

export interface PwaSkewFacts33 {
  shellVersion?: string | null;
  precacheVersion?: string | null;
  updateWaiting?: boolean | null;
  skipWaitingClaimed?: boolean | null;
  reloadMeasured?: boolean | null;
  /** navigator.storage.persisted() result, actually measured. */
  persistedMeasured?: boolean | null;
  /** storage.estimate() usage bytes; proves nothing alone. */
  usageEstimateBytes?: number | null;
}

export interface PwaSkewVerdict33 {
  versionState: 'MATCHED_MEASURED' | 'SKEW_OLD_SHELL' | 'UNKNOWN';
  updateState: 'UPDATED_MEASURED' | 'WAITING_OLD_SHELL' | 'UNMEASURED';
  persistenceClaim: 'MEASURED_PERSISTED' | 'MEASURED_NOT_PERSISTED' | 'UNMEASURED';
  label: string;
  canExecute: false;
}

export function classifyPwaSkew33(f: PwaSkewFacts33): PwaSkewVerdict33 {
  const shell = f.shellVersion && f.shellVersion.trim() ? f.shellVersion.trim() : null;
  const precache = f.precacheVersion && f.precacheVersion.trim() ? f.precacheVersion.trim() : null;
  const versionState = shell && precache
    ? (shell === precache ? 'MATCHED_MEASURED' as const : 'SKEW_OLD_SHELL' as const)
    : 'UNKNOWN' as const;
  const updateState = f.updateWaiting === true
    ? (f.skipWaitingClaimed === true && f.reloadMeasured === true
        ? 'UPDATED_MEASURED' as const
        : 'WAITING_OLD_SHELL' as const)
    : 'UNMEASURED' as const;
  const persistenceClaim = f.persistedMeasured === true
    ? 'MEASURED_PERSISTED' as const
    : f.persistedMeasured === false
      ? 'MEASURED_NOT_PERSISTED' as const
      : 'UNMEASURED' as const;
  const parts = [
    versionState === 'MATCHED_MEASURED'
      ? `shell/precache versions matched (${shell})`
      : versionState === 'SKEW_OLD_SHELL'
        ? 'version SKEW — old shell is what is running, not "up to date"'
        : 'version UNKNOWN — unknown version is never "up to date"',
    updateState === 'UPDATED_MEASURED'
      ? 'update MEASURED (waiting + skip-waiting + measured reload)'
      : updateState === 'WAITING_OLD_SHELL'
        ? 'update WAITING — skip-waiting claimed without measured reload is not "updated"'
        : 'update state UNMEASURED',
    persistenceClaim === 'UNMEASURED'
      ? 'storage persistence UNMEASURED (a usage estimate proves nothing about eviction)'
      : `storage persistence ${persistenceClaim}`,
  ];
  return { versionState, updateState, persistenceClaim, label: parts.join('; '), canExecute: false };
}
