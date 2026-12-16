/* Wave 13 test/CI/a11y/perf depth (2026-12-15).
 *
 * Pure verdict logic for CI evidence. Three honesty rules:
 *  - A sharded sweep is complete only when the shards are disjoint
 *    and their union is the full discovered suite list. A missing
 *    shard is UNMEASURED suites, never "passed by omission"; an
 *    overlapping shard double-counts and is named, not hidden.
 *  - a11y/perf claims need the measurement that matches the claim:
 *    static source checks prove static properties only; LCP/INP,
 *    contrast-in-render, and focus-order-in-render stay UNMEASURED
 *    without a browser run. Bundle bytes are measured bytes, not
 *    runtime performance.
 *  - The CI workflow change for this depth is PREP ONLY: a diff
 *    proposal in docs/WAVE13-CI-WORKFLOW-DIFF-PREP-2026-12-15.md,
 *    NOT applied to .github/workflows/. Applying it (like push,
 *    main, PR #1, production) needs Daniel's specific yes.
 *    proposeCiWorkflowDiff() returns the proposal as data with
 *    applied:false; there is no apply path in this module.
 *
 * No fetch, no fs, no execution. Execution stays DISABLED.
 */

export interface ShardReport {
  /** 1-based shard index k of n. */
  k: number;
  n: number;
  suites: string[];
  passed: number;
  failed: number;
  skippedUnmeasured: number;
}

export interface SweepVerdict {
  state: 'COMPLETE_PASS' | 'COMPLETE_FAIL' | 'INCOMPLETE_UNMEASURED' | 'INVALID';
  label: string;
  missingSuites: string[];
  duplicatedSuites: string[];
  totalPassed: number;
  totalFailed: number;
  totalSkippedUnmeasured: number;
}

export function classifyShardedSweep(
  discovered: string[],
  shards: ShardReport[],
): SweepVerdict {
  const base = {
    missingSuites: [] as string[],
    duplicatedSuites: [] as string[],
    totalPassed: shards.reduce((s, x) => s + x.passed, 0),
    totalFailed: shards.reduce((s, x) => s + x.failed, 0),
    totalSkippedUnmeasured: shards.reduce((s, x) => s + x.skippedUnmeasured, 0),
  };
  if (!discovered.length || !shards.length) {
    return { ...base, state: 'INVALID', label: 'INVALID — no discovered suites or no shard reports; UNMEASURED, not passed' };
  }
  const n = shards[0].n;
  if (shards.some((s) => s.n !== n || s.k < 1 || s.k > n)
    || new Set(shards.map((s) => s.k)).size !== shards.length) {
    return { ...base, state: 'INVALID', label: 'INVALID — shard indices inconsistent or repeated; sweep verdict UNMEASURED' };
  }
  const seen = new Map<string, number>();
  for (const s of shards) for (const suite of s.suites) seen.set(suite, (seen.get(suite) ?? 0) + 1);
  const duplicatedSuites = [...seen].filter(([, c]) => c > 1).map(([s]) => s).sort();
  const missingSuites = discovered.filter((s) => !seen.has(s)).sort();
  const unknownSuites = [...seen.keys()].filter((s) => !discovered.includes(s));
  if (unknownSuites.length) {
    return { ...base, missingSuites, duplicatedSuites, state: 'INVALID', label: `INVALID — shard reports name undiscovered suites (${unknownSuites.join(', ')}); verdict UNMEASURED` };
  }
  if (missingSuites.length || duplicatedSuites.length || shards.length !== n) {
    return {
      ...base, missingSuites, duplicatedSuites, state: 'INCOMPLETE_UNMEASURED',
      label: `INCOMPLETE — ${missingSuites.length} suite(s) UNMEASURED (missing shard/coverage), ${duplicatedSuites.length} duplicated; not a pass`,
    };
  }
  if (base.totalFailed > 0) {
    return { ...base, state: 'COMPLETE_FAIL', label: `COMPLETE_FAIL — full coverage, ${base.totalFailed} failing suite(s)` };
  }
  if (base.totalSkippedUnmeasured > 0) {
    return { ...base, state: 'INCOMPLETE_UNMEASURED', label: `INCOMPLETE — full coverage but ${base.totalSkippedUnmeasured} SKIPPED-UNMEASURED; skipped is not passed` };
  }
  return { ...base, state: 'COMPLETE_PASS', label: `COMPLETE_PASS — ${discovered.length}/${discovered.length} suites measured across ${n} disjoint shard(s)` };
}

export type ClaimKind =
  | 'STATIC_A11Y_SOURCE' | 'RENDERED_CONTRAST' | 'RENDERED_FOCUS_ORDER'
  | 'BUNDLE_BYTES' | 'LCP' | 'INP' | 'CLS';

export interface ClaimEvidence {
  staticSourceChecked?: boolean | null;
  browserRunMeasured?: boolean | null;
  bundleMeasured?: boolean | null;
}

export function classifyPerfA11yClaim(kind: ClaimKind, ev: ClaimEvidence): {
  state: 'MEASURED' | 'UNMEASURED';
  label: string;
} {
  const browserKinds: ClaimKind[] = ['RENDERED_CONTRAST', 'RENDERED_FOCUS_ORDER', 'LCP', 'INP', 'CLS'];
  if (browserKinds.includes(kind)) {
    return ev.browserRunMeasured === true
      ? { state: 'MEASURED', label: `${kind} MEASURED in a browser run` }
      : { state: 'UNMEASURED', label: `${kind} UNMEASURED — static checks and bundle bytes do not measure rendered/runtime behaviour` };
  }
  if (kind === 'BUNDLE_BYTES') {
    return ev.bundleMeasured === true
      ? { state: 'MEASURED', label: 'BUNDLE_BYTES MEASURED from dist (bytes only, not runtime perf)' }
      : { state: 'UNMEASURED', label: 'BUNDLE_BYTES UNMEASURED — no dist measured' };
  }
  return ev.staticSourceChecked === true
    ? { state: 'MEASURED', label: 'STATIC_A11Y_SOURCE MEASURED (source properties only, not rendered a11y)' }
    : { state: 'UNMEASURED', label: 'STATIC_A11Y_SOURCE UNMEASURED — check did not run' };
}

/** The strictest bundle ceilings in force (Waves 6-9 integration).
 *  Wave 13 does not raise them to pass; a lane that grows the
 *  bundle shrinks it or stops. */
export const BUNDLE_CEILINGS_GZIP_KB = {
  entry: 665, totalJs: 1680, totalCss: 16, largestChunk: 665,
  walletconnect: 665, precacheJsCss: 680, largestWorldChunk: 160,
  worldChunkCount: 76,
} as const;

export interface CiWorkflowDiffProposal {
  applied: false;
  status: 'PREP_ONLY_NOT_APPLIED';
  targetPath: string;
  requiresOwnerYes: true;
  summary: string[];
  forbidden: string[];
}

export function proposeCiWorkflowDiff(): CiWorkflowDiffProposal {
  return {
    applied: false,
    status: 'PREP_ONLY_NOT_APPLIED',
    targetPath: '.github/workflows/workforce-ci.yml',
    requiresOwnerYes: true,
    summary: [
      'Add a 4-way sharded sweep job: node scripts/run-all-tests.mjs --require-dist --shard k/4 (k=1..4), fail if any shard fails or is missing.',
      'Add bundle-budget step after build with the strictest ceilings (precache 680, largest world chunk 160, world chunk count 76 gzip KB/count); no env override in CI.',
      'Add a11y step: npm run test:a11y (static source checks only; rendered a11y stays UNMEASURED without a browser job).',
      'Development branch only; no deploy step, no auto-merge.',
    ],
    forbidden: [
      'push', 'main', 'PR #1 merge', 'production deploy', 'secrets',
      'raising bundle ceilings to pass', 'counting SKIPPED-UNMEASURED as passed',
    ],
  };
}
