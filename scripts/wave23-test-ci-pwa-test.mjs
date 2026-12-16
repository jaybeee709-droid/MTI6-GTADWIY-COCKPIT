// Wave 23 test runner / CI diff prep / a11y-perf / bundle /
// PWA-offline honesty. Pins: sweep accounting (skipped != passed,
// unaccounted = UNMEASURED, zero/over-count INVALID), CI diff
// PREP ONLY with .github/workflows untouched, claim-evidence
// matching, strictest bundle ceilings never raised, and PWA
// claims measured-only (prompt != installed, no offline sync).
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave23-test-ci-pwa');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/test-ci-pwa-gates.ts', 'w23-gates');

check('full sweep all pass -> COMPLETE_PASS',
  m.classifyTestRunEvidence({ discovered: 291, passed: 291, failed: 0, skippedUnmeasured: 0 }).state === 'COMPLETE_PASS');
check('skipped inside full accounting -> INCOMPLETE_UNMEASURED, not pass',
  m.classifyTestRunEvidence({ discovered: 10, passed: 9, failed: 0, skippedUnmeasured: 1 }).state === 'INCOMPLETE_UNMEASURED');
check('unaccounted suites named UNMEASURED',
  (() => { const v = m.classifyTestRunEvidence({ discovered: 10, passed: 8, failed: 0, skippedUnmeasured: 0 });
    return v.state === 'INCOMPLETE_UNMEASURED' && v.unaccounted === 2; })());
check('failure -> COMPLETE_FAIL',
  m.classifyTestRunEvidence({ discovered: 10, passed: 9, failed: 1, skippedUnmeasured: 0 }).state === 'COMPLETE_FAIL');
check('zero discovered / over-count / missing counts -> INVALID',
  m.classifyTestRunEvidence({ discovered: 0, passed: 0, failed: 0, skippedUnmeasured: 0 }).state === 'INVALID'
  && m.classifyTestRunEvidence({ discovered: 10, passed: 11, failed: 0, skippedUnmeasured: 0 }).state === 'INVALID'
  && m.classifyTestRunEvidence({ discovered: 10 }).state === 'INVALID');

const proposal = m.proposeCiWorkflowDiff23();
check('CI diff PREP_ONLY_NOT_APPLIED, owner yes, exclusions named',
  proposal.applied === false && proposal.status === 'PREP_ONLY_NOT_APPLIED'
  && proposal.requiresOwnerYes === true
  && proposal.steps.some((s) => s.includes('--require-dist') && s.includes('--shard'))
  && proposal.exclusions.some((s) => /no deploy/.test(s)));
const wfDir = path.join(WORKTREE, '.github/workflows');
const workflows = readdirSync(wfDir).map((f) => readFileSync(path.join(wfDir, f), 'utf8')).join('\n');
check('.github/workflows carries no Wave 23 change (diff not applied)',
  !/wave23|test-ci-pwa-gates/.test(workflows));

check('LCP/INP/CLS without browser -> UNMEASURED even with bundle+static',
  ['LCP', 'INP', 'CLS'].every((k) => m.classifyA11yPerfClaim23(k, { staticSourceChecked: true, bundleMeasured: true }).state === 'UNMEASURED'));
check('rendered contrast/focus need browser; static alone UNMEASURED',
  m.classifyA11yPerfClaim23('RENDERED_CONTRAST', { staticSourceChecked: true }).state === 'UNMEASURED'
  && m.classifyA11yPerfClaim23('RENDERED_FOCUS_ORDER', { browserRunMeasured: true }).state === 'MEASURED');
check('bundle bytes measured != runtime perf; unmeasured != zero',
  /not runtime perf/.test(m.classifyA11yPerfClaim23('BUNDLE_BYTES', { bundleMeasured: true }).label)
  && m.classifyA11yPerfClaim23('BUNDLE_BYTES', {}).state === 'UNMEASURED'
  && m.classifyA11yPerfClaim23('STATIC_A11Y_SOURCE', {}).state === 'UNMEASURED');

const budget = read('scripts/bundle-budget.mjs');
check('strictest ceilings pinned in bundle-budget (665/680/160/76)',
  budget.includes("budget('MTI6_BUDGET_ENTRY_GZIP_KB', 665)")
  && budget.includes("budget('MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB', 680)")
  && budget.includes("budget('MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB', 160)")
  && budget.includes("budget('MTI6_BUDGET_WORLD_CHUNK_COUNT', 76)")
  && m.BUNDLE_CEILINGS_STRICTEST.entryGzipKb === 665
  && m.BUNDLE_CEILINGS_STRICTEST.precacheJsCssGzipKb === 680);
const within = { entryGzipKb: 601, precacheJsCssGzipKb: 616.7, largestWorldChunkGzipKb: 141.8, worldChunkCount: 70 };
check('measured within strictest -> WITHIN_BUDGET',
  m.classifyBundleEvidence(within).state === 'WITHIN_BUDGET');
check('missing measurement -> UNMEASURED, not within budget',
  m.classifyBundleEvidence({ entryGzipKb: 601 }).state === 'UNMEASURED'
  && m.classifyBundleEvidence({}).state === 'UNMEASURED');
check('over ceiling -> OVER_BUDGET named',
  m.classifyBundleEvidence({ ...within, entryGzipKb: 700 }).state === 'OVER_BUDGET');
check('raised ceiling -> INVALID (never raise to pass)',
  m.classifyBundleEvidence(within, { entryGzipKb: 900 }).state === 'INVALID');

check('manifest+prompt+registration != offline/installed',
  (() => { const v = m.classifyPwaOfflineClaim({ manifestPresent: true, installPromptSeen: true });
    return v.offlineShellClaim === 'UNMEASURED' && v.installedClaim === 'UNMEASURED'
      && v.cacheFreshness === 'UNKNOWN'; })());
check('controlling + measured precache -> MEASURED_PRESENT; waiting update named old shell',
  (() => { const v = m.classifyPwaOfflineClaim({ serviceWorkerControlling: true, precacheMeasured: true, updateWaiting: true, installedMeasured: true });
    return v.offlineShellClaim === 'MEASURED_PRESENT' && v.installedClaim === 'MEASURED_INSTALLED'
      && /old shell/.test(v.label); })());
check('no controlling worker -> NOT_AVAILABLE',
  m.classifyPwaOfflineClaim({ serviceWorkerControlling: false, precacheMeasured: true }).offlineShellClaim === 'NOT_AVAILABLE');
check('cache freshness: fresh/stale/future-invalid/no-attestation-unknown',
  m.classifyPwaOfflineClaim({ cacheAttestedAtMs: 1000, nowMs: 2000, cacheWindowMs: 5000 }).cacheFreshness === 'FRESH_MEASURED'
  && m.classifyPwaOfflineClaim({ cacheAttestedAtMs: 1000, nowMs: 99999, cacheWindowMs: 5000 }).cacheFreshness === 'STALE'
  && m.classifyPwaOfflineClaim({ cacheAttestedAtMs: 99999, nowMs: 2000, cacheWindowMs: 5000 }).cacheFreshness === 'INVALID'
  && m.classifyPwaOfflineClaim({ nowMs: 2000, cacheWindowMs: 5000 }).cacheFreshness === 'UNKNOWN');
check('offline sync claim refused NOT_QUEUED',
  m.classifyPwaOfflineClaim({ claimsOfflineSync: true }).offlineSyncClaim === 'NOT_QUEUED_REFUSED');
check('execution DISABLED constant', m.WAVE23_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());
