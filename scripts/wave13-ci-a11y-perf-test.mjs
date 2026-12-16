// Wave 13 test/CI/a11y/perf depth. Pins: sharded sweep completeness
// (missing shard = UNMEASURED, overlap named, skipped != passed),
// a11y/perf claim-evidence matching (static != rendered, bytes !=
// runtime), strictest bundle ceilings unchanged in bundle-budget,
// and the CI workflow diff is PREP ONLY — .github/workflows/ carries
// no Wave 13 change.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave13-ci-a11y-perf');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/ci-gate-depth.ts', 'ci-gate-depth');

const suites = ['a-test.mjs', 'b-test.mjs', 'c-test.mjs', 'd-test.mjs'];
const shard = (k, list, extra = {}) => ({ k, n: 2, suites: list, passed: list.length, failed: 0, skippedUnmeasured: 0, ...extra });
check('full disjoint shards, all pass -> COMPLETE_PASS',
  m.classifyShardedSweep(suites, [shard(1, suites.slice(0, 2)), shard(2, suites.slice(2))]).state === 'COMPLETE_PASS');
check('missing shard -> INCOMPLETE_UNMEASURED with suites named',
  (() => { const v = m.classifyShardedSweep(suites, [shard(1, suites.slice(0, 2))]);
    return v.state === 'INCOMPLETE_UNMEASURED' && v.missingSuites.length === 2; })());
check('overlapping shards -> duplicated named, not a pass',
  (() => { const v = m.classifyShardedSweep(suites, [shard(1, suites.slice(0, 3)), shard(2, suites.slice(2))]);
    return v.state === 'INCOMPLETE_UNMEASURED' && v.duplicatedSuites.includes('c-test.mjs'); })());
check('SKIPPED-UNMEASURED inside full coverage -> not COMPLETE_PASS',
  m.classifyShardedSweep(suites, [shard(1, suites.slice(0, 2), { passed: 1, skippedUnmeasured: 1 }), shard(2, suites.slice(2))]).state === 'INCOMPLETE_UNMEASURED');
check('failure inside full coverage -> COMPLETE_FAIL',
  m.classifyShardedSweep(suites, [shard(1, suites.slice(0, 2), { passed: 1, failed: 1 }), shard(2, suites.slice(2))]).state === 'COMPLETE_FAIL');
check('undiscovered suite in shard -> INVALID/UNMEASURED',
  m.classifyShardedSweep(suites, [shard(1, ['zzz-test.mjs']), shard(2, suites.slice(2))]).state === 'INVALID');
check('empty evidence -> INVALID, never passed',
  m.classifyShardedSweep([], []).state === 'INVALID' && m.classifyShardedSweep(suites, []).state === 'INVALID');

check('LCP/INP/CLS without browser run -> UNMEASURED even with bundle+static',
  ['LCP', 'INP', 'CLS'].every((k) => m.classifyPerfA11yClaim(k, { staticSourceChecked: true, bundleMeasured: true }).state === 'UNMEASURED'));
check('rendered contrast/focus without browser -> UNMEASURED; with browser -> MEASURED',
  m.classifyPerfA11yClaim('RENDERED_CONTRAST', { staticSourceChecked: true }).state === 'UNMEASURED'
  && m.classifyPerfA11yClaim('RENDERED_FOCUS_ORDER', { browserRunMeasured: true }).state === 'MEASURED');
check('bundle bytes measured != runtime perf claim',
  /not runtime perf/.test(m.classifyPerfA11yClaim('BUNDLE_BYTES', { bundleMeasured: true }).label));
check('static a11y unrun -> UNMEASURED (check did not run != zero findings)',
  m.classifyPerfA11yClaim('STATIC_A11Y_SOURCE', {}).state === 'UNMEASURED');

const budget = read('scripts/bundle-budget.mjs');
check('strictest ceilings pinned in bundle-budget (680/160/76, entry 665)',
  budget.includes("budget('MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB', 680)")
  && budget.includes("budget('MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB', 160)")
  && budget.includes("budget('MTI6_BUDGET_WORLD_CHUNK_COUNT', 76)")
  && m.BUNDLE_CEILINGS_GZIP_KB.precacheJsCss === 680
  && m.BUNDLE_CEILINGS_GZIP_KB.largestWorldChunk === 160
  && m.BUNDLE_CEILINGS_GZIP_KB.worldChunkCount === 76);

const proposal = m.proposeCiWorkflowDiff();
check('CI diff proposal: PREP_ONLY_NOT_APPLIED, owner yes required',
  proposal.applied === false && proposal.status === 'PREP_ONLY_NOT_APPLIED' && proposal.requiresOwnerYes === true);
const wfDir = path.join(WORKTREE, '.github/workflows');
const workflows = readdirSync(wfDir).map((f) => readFileSync(path.join(wfDir, f), 'utf8')).join('\n');
check('.github/workflows carries no Wave 13 change (diff not applied)',
  !/wave13|ci-gate-depth|--shard/.test(workflows));
const doc = read('docs/WAVE13-CI-WORKFLOW-DIFF-PREP-2026-12-15.md');
check('diff-prep doc: NOT APPLIED banner + shard/require-dist/bundle steps',
  doc.includes('NOT APPLIED') && doc.includes('--shard') && doc.includes('--require-dist') && doc.includes('bundle-budget'));
check('no fetch during suite', fetchCalls === 0);
finish(report());
