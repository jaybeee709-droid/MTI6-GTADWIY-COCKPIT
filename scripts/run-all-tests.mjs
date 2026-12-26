/* Lane 09 (2026-12-15) unified test runner.
 * Discovers every scripts/*-test.mjs / *-tests.mjs harness (191 at
 * base 4e16124; 232 at Wave4 base 9693a2b; this runner excludes itself) and runs each in its own Node process, sorted, so
 * one suite cannot mask or pollute another. CI previously ran only
 * 7 workforce suites + route-smoke + f4; the rest were UNMEASURED
 * in CI, not passed.
 *
 * A suite FAILS if: exit code != 0, it times out, its output
 * contains a FAIL/FAILED/ERROR line / "N FAILED" summary, an
 * "x/y passed" summary with x < y, a "0/0 passed" summary, or
 * no pass evidence at all (silent suite = UNMEASURED, Wave9).
 * Printed failures never ride an exit 0.
 * route-smoke needs dist/: without a build it is reported
 * SKIPPED-UNMEASURED (never counted as passed); --require-dist
 * turns that skip into a failure (use in CI after build).
 *
 * Wave9 depth: unknown flags are a usage error (a typo'd
 * --require-distt used to silently drop the dist gate);
 * --shard k/n deterministically partitions the sorted suite list
 * for parallel CI jobs (shards are disjoint, union = full list);
 * --scripts-dir <dir> points discovery at a fixture dir so the
 * runner's own verdict logic is testable; summary + JSON carry
 * total wall-clock and the slowest suites.
 *
 * Lane 8 test-hardening (2026-12-16): each suite runs with its
 * OWN TMPDIR (mkdtemp under the caller's TMPDIR, removed after),
 * so parallel shards cannot collide on fixed temp filenames or
 * leak state into each other; duplicate flags are usage errors
 * (first-wins silently dropped the second gate); --json parent
 * dir is validated BEFORE any suite runs (a bad path used to
 * crash after the whole sweep); --shard partitions the FULL
 * discovered list first and --only then filters inside the
 * shard (shard membership never depends on the filter); empty
 * shard / empty --only are named UNMEASURED usage errors;
 * signal-killed / spawn-error suites report the signal/code,
 * never a bare "exit null".
 * Sharded full sweep (parallel shells, own TMPDIR each):
 *   TMPDIR=<tmp-a> node scripts/run-all-tests.mjs --shard 1/4 --require-dist
 *   TMPDIR=<tmp-b> node scripts/run-all-tests.mjs --shard 2/4 --require-dist
 *   ... shards are disjoint, union = discovered; every shard
 *   must exit 0 and report its discovered count — a shard that
 *   did not run is UNMEASURED, never passed by omission.
 * Stale pins: adding/removing a suite changes the discovered
 * count; exact-count pins (e.g. gap-audit-completion) and count
 * docs must be bumped in the same commit, citing the commit.
 *
 * Usage: node scripts/run-all-tests.mjs [--list] [--only <substr>]
 *        [--timeout <sec>] [--require-dist] [--json <path>]
 *        [--shard <k>/<n>] [--scripts-dir <dir>]
 * Exit: 0 all run suites passed, 1 any failure, 2 usage/no suites.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const VALUE_FLAGS = ['--only', '--timeout', '--json', '--shard', '--scripts-dir'];
const BOOL_FLAGS = ['--list', '--require-dist'];
const seenFlags = new Set();
for (let i = 0; i < args.length; i++) {
  if (VALUE_FLAGS.includes(args[i]) || BOOL_FLAGS.includes(args[i])) {
    if (seenFlags.has(args[i])) {
      console.error(`run-all-tests: duplicate flag "${args[i]}" — refusing first-wins (the second value would be silently dropped)`);
      process.exit(2);
    }
    seenFlags.add(args[i]);
  }
  if (VALUE_FLAGS.includes(args[i])) {
    if (args[i + 1] === undefined || args[i + 1].startsWith('--')) {
      console.error(`run-all-tests: ${args[i]} needs a value`);
      process.exit(2);
    }
    i++;
  } else if (!BOOL_FLAGS.includes(args[i])) {
    console.error(`run-all-tests: unknown argument "${args[i]}" — refusing to guess (a typo must not silently drop a gate)`);
    process.exit(2);
  }
}
const opt = (name, fallback = null) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const only = opt('--only');
const timeoutSec = Number(opt('--timeout', '180'));
const requireDist = args.includes('--require-dist');
const jsonPath = opt('--json');
const scriptsDir = opt('--scripts-dir')
  ? path.resolve(ROOT, opt('--scripts-dir'))
  : path.join(ROOT, 'scripts');
if (!Number.isFinite(timeoutSec) || timeoutSec <= 0) {
  console.error('run-all-tests: --timeout must be a positive number of seconds');
  process.exit(2);
}
let shard = null;
if (opt('--shard')) {
  const m = /^(\d+)\/(\d+)$/.exec(opt('--shard'));
  if (!m || Number(m[2]) < 1 || Number(m[1]) < 1 || Number(m[1]) > Number(m[2])) {
    console.error('run-all-tests: --shard must be <k>/<n> with 1 <= k <= n');
    process.exit(2);
  }
  shard = { k: Number(m[1]), n: Number(m[2]) };
}
if (!existsSync(scriptsDir)) {
  console.error(`run-all-tests: scripts dir not found: ${scriptsDir} — UNMEASURED, not passed`);
  process.exit(2);
}
if (jsonPath) {
  const jsonDir = path.dirname(path.resolve(jsonPath));
  if (!existsSync(jsonDir) || !statSync(jsonDir).isDirectory()) {
    console.error(`run-all-tests: --json parent dir not found: ${jsonDir} — refusing to run suites whose report cannot be written`);
    process.exit(2);
  }
}

let suites = readdirSync(scriptsDir)
  .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs')
  .sort();
const discoveredTotal = suites.length;
/* Shard partitions the FULL discovered list first; --only then
 * filters inside the shard, so shard membership is stable
 * regardless of the filter. */
if (shard) suites = suites.filter((_, i) => i % shard.n === shard.k - 1);
const shardTotal = suites.length;
if (only) suites = suites.filter((f) => f.includes(only));
if (args.includes('--list')) {
  console.log(suites.join('\n'));
  console.log(`\n${suites.length} suites discovered` +
    (shard ? ` (shard ${shard.k}/${shard.n} of ${discoveredTotal})` : ''));
  if (!suites.length) {
    console.error(emptyReason());
    process.exit(2);
  }
  process.exit(0);
}
function emptyReason() {
  if (shard && shardTotal === 0) {
    return `run-all-tests: shard ${shard.k}/${shard.n} is empty (${discoveredTotal} discovered) — UNMEASURED, not passed`;
  }
  if (only) {
    return `run-all-tests: --only "${only}" matched no suites${shard ? ` in shard ${shard.k}/${shard.n}` : ''} — UNMEASURED, not passed`;
  }
  return 'run-all-tests: no suites matched — UNMEASURED, not passed';
}
if (!suites.length) {
  console.error(emptyReason());
  process.exit(2);
}

const hasDist = existsSync(path.join(ROOT, 'dist', 'index.html'));
const results = [];
const sweepStarted = Date.now();
for (const suite of suites) {
  if (suite === 'route-smoke-test.mjs' && !hasDist && !opt('--scripts-dir')) {
    const status = requireDist ? 'FAIL' : 'SKIPPED-UNMEASURED';
    console.log(`${status} ${suite} (no dist/ — run npm run build first)`);
    results.push({ suite, status, seconds: 0, detail: 'no dist/' });
    continue;
  }
  const started = Date.now();
  /* Per-suite TMPDIR isolation: fixed temp filenames inside a
   * suite can no longer collide across parallel shards, and
   * leftovers are removed with the dir. Honours caller TMPDIR
   * as the parent (os.tmpdir()). */
  const suiteTmp = mkdtempSync(path.join(tmpdir(), `mti6-suite-${suite.replace(/[^a-z0-9]+/gi, '-')}-`));
  let run;
  try {
    run = spawnSync(process.execPath, [path.join(scriptsDir, suite)], {
      cwd: ROOT,
      encoding: 'utf8',
      timeout: timeoutSec * 1000,
      maxBuffer: 64 * 1024 * 1024,
      env: {
        ...process.env, CI: process.env.CI ?? 'true',
        TMPDIR: suiteTmp, TMP: suiteTmp, TEMP: suiteTmp,
      },
    });
  } finally {
    rmSync(suiteTmp, { recursive: true, force: true });
  }
  const seconds = Math.round((Date.now() - started) / 100) / 10;
  const out = `${run.stdout ?? ''}\n${run.stderr ?? ''}`;
  const failLines = out.split('\n')
    .filter((l) => /^\s*(FAIL|FAILED|ERROR)[:\s]|^\s*(✗|✘|not ok\b)/.test(l));
  const summaries = [...out.matchAll(/(\d+)\/(\d+)(?:\s+checks)?\s+passed/g)];
  /* Only the LAST summary is the suite's own verdict; earlier ones
   * may be fixture/probe output quoted by meta-tests. */
  const lastSummary = summaries[summaries.length - 1];
  const summary = lastSummary && Number(lastSummary[1]) < Number(lastSummary[2]) ? [lastSummary] : [];
  const zeroChecks = !!lastSummary && Number(lastSummary[2]) === 0;
  /* Pass evidence: a PASS line, an x/y passed summary, an
   * *_TEST_PASS banner, or TAP-style "ok -". A suite that exits
   * 0 printing none of these measured nothing. */
  const hasEvidence = /\bPASS\b|_PASS\b|\d+\/\d+(?:\s+checks)?\s+passed|^\s*ok\b|✔|ℹ\s+pass\s+\d+|\b\d+\/\d+\b[^\n]*\bpass|\b\d+\s+checks passed\b|\b\d+\s+pass,\s*0\s+fail\b/im.test(out);
  const timedOut = run.error?.code === 'ETIMEDOUT';
  const tailLines = out.trim().split('\n').slice(-5).join('\n');
  const failed = timedOut || run.status !== 0 || failLines.length > 0 ||
    /—\s*\d+\s+FAILED/.test(tailLines) || summary.length > 0 ||
    zeroChecks || !hasEvidence;
  const detail = timedOut ? `timeout >${timeoutSec}s`
    : run.signal ? `killed by signal ${run.signal}`
    : run.error ? `spawn error ${run.error.code ?? run.error.message}`
    : run.status !== 0 ? `exit ${run.status}`
    : failLines.length ? `printed FAIL despite exit 0: ${failLines[0].trim().slice(0, 160)}`
    : summary.length ? `summary ${summary[0][0]} despite exit 0`
    : zeroChecks ? 'summary 0/0 passed — no checks ran (UNMEASURED, not passed)'
    : !hasEvidence ? 'silent suite: exit 0 with no pass evidence (UNMEASURED, not passed)' : '';
  console.log(`${failed ? 'FAIL' : 'PASS'} ${suite} (${seconds}s)${detail ? ` — ${detail}` : ''}`);
  if (failed) {
    const tail = out.trim().split('\n').slice(-25).join('\n');
    console.log(tail.split('\n').map((l) => `    ${l}`).join('\n'));
  }
  results.push({ suite, status: failed ? 'FAIL' : 'PASS', seconds, detail });
}

const passed = results.filter((r) => r.status === 'PASS').length;
const failed = results.filter((r) => r.status === 'FAIL');
const skipped = results.filter((r) => r.status === 'SKIPPED-UNMEASURED');
const totalSeconds = Math.round((Date.now() - sweepStarted) / 100) / 10;
const slowest = [...results].sort((a, b) => b.seconds - a.seconds).slice(0, 5)
  .map((r) => ({ suite: r.suite, seconds: r.seconds }));
console.log(`\nrun-all-tests: ${passed} passed, ${failed.length} failed, ` +
  `${skipped.length} skipped-unmeasured, ${results.length} discovered` +
  (shard ? ` (shard ${shard.k}/${shard.n})` : '') + `, ${totalSeconds}s wall-clock`);
if (slowest.length) {
  console.log(`slowest: ${slowest.map((s) => `${s.suite} ${s.seconds}s`).join(', ')}`);
}
if (failed.length) console.log(`failed: ${failed.map((r) => r.suite).join(', ')}`);
if (skipped.length) console.log(`skipped (UNMEASURED, not passed): ${skipped.map((r) => r.suite).join(', ')}`);
if (jsonPath) {
  writeFileSync(jsonPath, JSON.stringify({
    results, passed, failed: failed.length, skipped: skipped.length,
    discovered: results.length, discoveredTotal,
    shard: shard ? `${shard.k}/${shard.n}` : null,
    totalSeconds, slowest,
  }, null, 2));
}
process.exit(failed.length ? 1 : 0);
