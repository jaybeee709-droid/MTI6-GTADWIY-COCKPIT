/* Wave 23 test runner / CI diff prep / a11y-perf / bundle /
 * PWA-offline honesty (2026-12-16).
 *
 * Pure verdict logic only: no fs, fetch, registration, storage,
 * or execution. Callers hand in measured facts; absent facts
 * classify UNMEASURED/UNKNOWN, never as success.
 *
 * Truth rules pinned here:
 * - A test sweep is complete only when passed+failed+skipped
 *   accounts for every discovered suite. Skipped suites are
 *   UNMEASURED, never passed; counts that do not sum, exceed the
 *   discovered total, or cover zero suites are INVALID.
 * - The CI workflow change is PREP ONLY: proposeCiWorkflowDiff23()
 *   returns the proposal as data with applied:false. There is no
 *   apply path; .github/workflows/ is not edited in this lane.
 *   Applying it (like push, main, PR #1, production) needs
 *   Daniel's specific yes.
 * - a11y/perf claims need the measurement that matches the claim:
 *   static source checks prove static properties only; rendered
 *   contrast/focus and LCP/INP/CLS stay UNMEASURED without a
 *   browser run; bundle bytes are measured bytes, not runtime
 *   performance.
 * - Bundle ceilings are the strictest on record and may not be
 *   raised to pass: a caller ceiling above the strictest is a
 *   named violation, a missing measurement is UNMEASURED (not
 *   within budget), and over-ceiling is FAIL with the metric named.
 * - PWA: manifest present / install prompt / registration are not
 *   offline-readiness and not "installed". Only a controlling
 *   worker with a measured precache may claim the shell opens
 *   offline; a waiting update means the OLD shell is running;
 *   cache freshness without an attestation time is UNKNOWN; there
 *   is no offline write queue, so "will sync later" is refused.
 * - Financial execution stays DISABLED; canExecute always false.
 */

export const WAVE23_EXECUTION = 'DISABLED' as const;

/* ---------------- Test-run evidence ---------------- */

export interface TestRunEvidence {
  discovered?: number | null;
  passed?: number | null;
  failed?: number | null;
  skippedUnmeasured?: number | null;
}

export interface TestRunVerdict {
  state: 'COMPLETE_PASS' | 'COMPLETE_FAIL' | 'INCOMPLETE_UNMEASURED' | 'INVALID';
  label: string;
  unaccounted: number | null;
  canExecute: false;
}

const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;

export function classifyTestRunEvidence(e: TestRunEvidence): TestRunVerdict {
  const { discovered, passed, failed, skippedUnmeasured } = e;
  if (!isCount(discovered) || !isCount(passed) || !isCount(failed) || !isCount(skippedUnmeasured)) {
    return { state: 'INVALID', unaccounted: null, canExecute: false,
      label: 'INVALID — counts missing or not whole numbers; sweep UNMEASURED, not passed' };
  }
  if (discovered === 0) {
    return { state: 'INVALID', unaccounted: null, canExecute: false,
      label: 'INVALID — zero suites discovered; an empty sweep measured nothing (UNMEASURED, not passed)' };
  }
  const accounted = passed + failed + skippedUnmeasured;
  if (accounted > discovered) {
    return { state: 'INVALID', unaccounted: null, canExecute: false,
      label: `INVALID — passed+failed+skipped (${accounted}) exceeds discovered (${discovered}); double-counted or stale evidence` };
  }
  if (accounted < discovered) {
    return { state: 'INCOMPLETE_UNMEASURED', unaccounted: discovered - accounted, canExecute: false,
      label: `INCOMPLETE — ${discovered - accounted} discovered suite(s) unaccounted; UNMEASURED, never passed by omission` };
  }
  if (failed > 0) {
    return { state: 'COMPLETE_FAIL', unaccounted: 0, canExecute: false,
      label: `COMPLETE_FAIL — ${failed} of ${discovered} suite(s) failed` };
  }
  if (skippedUnmeasured > 0) {
    return { state: 'INCOMPLETE_UNMEASURED', unaccounted: 0, canExecute: false,
      label: `INCOMPLETE — ${skippedUnmeasured} suite(s) SKIPPED-UNMEASURED; skipped is not passed` };
  }
  return { state: 'COMPLETE_PASS', unaccounted: 0, canExecute: false,
    label: `COMPLETE_PASS — all ${discovered} discovered suite(s) ran and passed` };
}

/* ---------------- CI workflow diff prep (NOT applied) ---------------- */

export interface CiWorkflowDiffProposal23 {
  status: 'PREP_ONLY_NOT_APPLIED';
  applied: false;
  requiresOwnerYes: true;
  target: '.github/workflows/ (new full-sweep workflow, development branch only)';
  steps: readonly string[];
  exclusions: readonly string[];
}

export function proposeCiWorkflowDiff23(): CiWorkflowDiffProposal23 {
  return {
    status: 'PREP_ONLY_NOT_APPLIED',
    applied: false,
    requiresOwnerYes: true,
    target: '.github/workflows/ (new full-sweep workflow, development branch only)',
    steps: [
      'actions/checkout + setup-node 24 + npm install --no-audit --no-fund',
      'npx tsc --noEmit',
      'npm run build',
      'node scripts/run-all-tests.mjs --require-dist --shard <k>/<n> (matrix, shards disjoint, union = full discovered list)',
      'node scripts/bundle-budget.mjs (strictest ceilings, never raised to pass)',
      'npm run test:a11y (static source checks only; rendered claims stay UNMEASURED without a browser run)',
    ],
    exclusions: [
      'no deploy step, no main, no PR #1 merge, no production',
      'no secrets, no account creation, no money movement',
      'no auto-merge; red checks are not reviewable',
    ],
  };
}

/* ---------------- a11y / perf claim-evidence matching ---------------- */

export type A11yPerfClaim =
  | 'STATIC_A11Y_SOURCE' | 'RENDERED_CONTRAST' | 'RENDERED_FOCUS_ORDER'
  | 'LCP' | 'INP' | 'CLS' | 'BUNDLE_BYTES';

export interface A11yPerfEvidence {
  staticSourceChecked?: boolean | null;
  browserRunMeasured?: boolean | null;
  bundleMeasured?: boolean | null;
}

export function classifyA11yPerfClaim23(
  claim: A11yPerfClaim,
  evidence: A11yPerfEvidence,
): { state: 'MEASURED' | 'UNMEASURED'; label: string } {
  switch (claim) {
    case 'STATIC_A11Y_SOURCE':
      return evidence.staticSourceChecked === true
        ? { state: 'MEASURED', label: 'MEASURED (static source properties only — not rendered contrast or focus order)' }
        : { state: 'UNMEASURED', label: 'UNMEASURED — static check did not run; zero findings is not claimed' };
    case 'RENDERED_CONTRAST':
    case 'RENDERED_FOCUS_ORDER':
      return evidence.browserRunMeasured === true
        ? { state: 'MEASURED', label: `MEASURED in a browser run (${claim})` }
        : { state: 'UNMEASURED', label: `UNMEASURED — ${claim} needs a rendered browser run; static checks do not prove it` };
    case 'LCP':
    case 'INP':
    case 'CLS':
      return evidence.browserRunMeasured === true
        ? { state: 'MEASURED', label: `MEASURED in a browser run (${claim})` }
        : { state: 'UNMEASURED', label: `UNMEASURED — ${claim} is runtime performance; bundle bytes and static checks are not runtime perf` };
    case 'BUNDLE_BYTES':
      return evidence.bundleMeasured === true
        ? { state: 'MEASURED', label: 'MEASURED bundle bytes — measured bytes only, not runtime perf' }
        : { state: 'UNMEASURED', label: 'UNMEASURED — no dist measured; bundle size unknown, not zero' };
  }
}

/* ---------------- Bundle ceilings (strictest, never raised) ---------------- */

/** Strictest ceilings on record (gzip KB / count). Mirrors
 *  scripts/bundle-budget.mjs defaults; harness pins both. */
export const BUNDLE_CEILINGS_STRICTEST = {
  entryGzipKb: 665,
  precacheJsCssGzipKb: 680,
  largestWorldChunkGzipKb: 160,
  worldChunkCount: 76,
} as const;
export type BundleMetric = keyof typeof BUNDLE_CEILINGS_STRICTEST;

export interface BundleVerdict {
  state: 'WITHIN_BUDGET' | 'OVER_BUDGET' | 'UNMEASURED' | 'INVALID';
  label: string;
  violations: string[];
}

export function classifyBundleEvidence(
  measured: Partial<Record<BundleMetric, number | null>>,
  ceilings: Partial<Record<BundleMetric, number | null>> = {},
): BundleVerdict {
  const violations: string[] = [];
  const metrics = Object.keys(BUNDLE_CEILINGS_STRICTEST) as BundleMetric[];
  for (const metric of metrics) {
    const ceiling = ceilings[metric];
    if (ceiling !== undefined && ceiling !== null) {
      if (!isCount(ceiling) && !(typeof ceiling === 'number' && ceiling > 0)) {
        violations.push(`ceiling-not-a-positive-number:${metric}`);
      } else if (ceiling > BUNDLE_CEILINGS_STRICTEST[metric]) {
        violations.push(`ceiling-raised-above-strictest:${metric}:${ceiling}>${BUNDLE_CEILINGS_STRICTEST[metric]} (never raise to pass)`);
      }
    }
  }
  if (violations.length) {
    return { state: 'INVALID', label: 'INVALID — ceiling discipline violated; bundle verdict not trusted', violations };
  }
  const missing = metrics.filter((metric) => {
    const v = measured[metric];
    return !(typeof v === 'number' && Number.isFinite(v) && v >= 0);
  });
  if (missing.length) {
    return { state: 'UNMEASURED', violations,
      label: `UNMEASURED — no measurement for ${missing.join(', ')}; unmeasured is not within budget and not zero` };
  }
  const over = metrics.filter(
    (metric) => (measured[metric] as number) > (ceilings[metric] ?? BUNDLE_CEILINGS_STRICTEST[metric]),
  );
  if (over.length) {
    return { state: 'OVER_BUDGET', violations: over.map((metric) =>
      `over-ceiling:${metric}:${measured[metric]}>${ceilings[metric] ?? BUNDLE_CEILINGS_STRICTEST[metric]}`),
      label: `OVER_BUDGET — ${over.join(', ')} above ceiling; shrink the bundle, never raise the ceiling` };
  }
  return { state: 'WITHIN_BUDGET', violations,
    label: 'WITHIN_BUDGET — every metric measured at or under the strictest ceiling (bytes only, not runtime perf)' };
}

/* ---------------- PWA / offline honesty ---------------- */

export interface PwaOfflineFacts {
  manifestPresent?: boolean | null;
  installPromptSeen?: boolean | null;
  /** Installed state actually measured on-device. */
  installedMeasured?: boolean | null;
  serviceWorkerControlling?: boolean | null;
  precacheMeasured?: boolean | null;
  updateWaiting?: boolean | null;
  /** Cache attestation epoch ms; null = no attestation. */
  cacheAttestedAtMs?: number | null;
  cacheWindowMs?: number | null;
  nowMs?: number | null;
  /** Caller claims an offline action will sync later. */
  claimsOfflineSync?: boolean | null;
}

export interface PwaOfflineVerdict {
  offlineShellClaim: 'MEASURED_PRESENT' | 'UNMEASURED' | 'NOT_AVAILABLE';
  installedClaim: 'MEASURED_INSTALLED' | 'UNMEASURED';
  cacheFreshness: 'FRESH_MEASURED' | 'STALE' | 'UNKNOWN' | 'INVALID';
  offlineSyncClaim: 'NOT_QUEUED_REFUSED' | 'NO_CLAIM';
  label: string;
  canExecute: false;
}

export function classifyPwaOfflineClaim(f: PwaOfflineFacts): PwaOfflineVerdict {
  const offlineShellClaim = f.serviceWorkerControlling === true && f.precacheMeasured === true
    ? 'MEASURED_PRESENT' as const
    : f.serviceWorkerControlling === false
      ? 'NOT_AVAILABLE' as const
      : 'UNMEASURED' as const;
  const installedClaim = f.installedMeasured === true
    ? 'MEASURED_INSTALLED' as const
    : 'UNMEASURED' as const;
  let cacheFreshness: PwaOfflineVerdict['cacheFreshness'] = 'UNKNOWN';
  if (typeof f.cacheAttestedAtMs === 'number' && typeof f.nowMs === 'number'
      && typeof f.cacheWindowMs === 'number' && f.cacheWindowMs > 0) {
    if (f.cacheAttestedAtMs > f.nowMs) cacheFreshness = 'INVALID';
    else cacheFreshness = f.nowMs - f.cacheAttestedAtMs <= f.cacheWindowMs ? 'FRESH_MEASURED' : 'STALE';
  }
  const offlineSyncClaim = f.claimsOfflineSync === true
    ? 'NOT_QUEUED_REFUSED' as const
    : 'NO_CLAIM' as const;
  const parts = [
    offlineShellClaim === 'MEASURED_PRESENT'
      ? 'offline shell MEASURED_PRESENT (controlling worker + measured precache)'
      : offlineShellClaim === 'NOT_AVAILABLE'
        ? 'offline shell NOT_AVAILABLE (no controlling service worker measured)'
        : 'offline shell UNMEASURED (manifest/prompt/registration are not offline-readiness)',
    installedClaim === 'MEASURED_INSTALLED' ? 'installed MEASURED on-device' : 'installed UNMEASURED (an install prompt is not installed)',
    `cache freshness ${cacheFreshness}`,
  ];
  if (f.updateWaiting === true) parts.push('update WAITING — old shell still running, not "updated"');
  if (offlineSyncClaim === 'NOT_QUEUED_REFUSED')
    parts.push('offline sync REFUSED — no offline write queue exists; NOT_QUEUED, never "will sync when back online"');
  return {
    offlineShellClaim, installedClaim, cacheFreshness, offlineSyncClaim,
    label: parts.join('; '), canExecute: false,
  };
}
