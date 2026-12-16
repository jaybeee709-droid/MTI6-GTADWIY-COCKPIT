/* Lane 09 (2026-12-15) unified test runner.
 * Discovers every scripts/*-test.mjs / *-tests.mjs harness (191 at
 * base 4e16124; 232 at Wave4 base 9693a2b; this runner excludes itself) and runs each in its own Node process, sorted, so
 * one suite cannot mask or pollute another. CI previously ran only
 * 7 workforce suites + route-smoke + f4; the rest were UNMEASURED
 * in CI, not passed.
 *
 * A suite FAILS if: exit code != 0, it times out, its output
 * contains a FAIL line / "N FAILED" summary, or an "x/y passed"
 * summary with x < y. Printed failures never ride an exit 0.
 * route-smoke needs dist/: without a build it is reported
 * SKIPPED-UNMEASURED (never counted as passed); --require-dist
 * turns that skip into a failure (use in CI after build).
 *
 * Usage: node scripts/run-all-tests.mjs [--list] [--only <substr>]
 *        [--timeout <sec>] [--require-dist] [--json <path>]
 * Exit: 0 all run suites passed, 1 any failure, 2 usage/no suites.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback = null) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const only = opt('--only');
const timeoutSec = Number(opt('--timeout', '180'));
const requireDist = args.includes('--require-dist');
const jsonPath = opt('--json');
if (!Number.isFinite(timeoutSec) || timeoutSec <= 0) {
  console.error('run-all-tests: --timeout must be a positive number of seconds');
  process.exit(2);
}

let suites = readdirSync(path.join(ROOT, 'scripts'))
  .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs')
  .sort();
if (only) suites = suites.filter((f) => f.includes(only));
if (args.includes('--list')) {
  console.log(suites.join('\n'));
  console.log(`\n${suites.length} suites discovered`);
  process.exit(suites.length ? 0 : 2);
}
if (!suites.length) {
  console.error('run-all-tests: no suites matched — UNMEASURED, not passed');
  process.exit(2);
}

const hasDist = existsSync(path.join(ROOT, 'dist', 'index.html'));
const results = [];
for (const suite of suites) {
  if (suite === 'route-smoke-test.mjs' && !hasDist) {
    const status = requireDist ? 'FAIL' : 'SKIPPED-UNMEASURED';
    console.log(`${status} ${suite} (no dist/ — run npm run build first)`);
    results.push({ suite, status, seconds: 0, detail: 'no dist/' });
    continue;
  }
  const started = Date.now();
  const run = spawnSync(process.execPath, [path.join('scripts', suite)], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: timeoutSec * 1000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, CI: process.env.CI ?? 'true' },
  });
  const seconds = Math.round((Date.now() - started) / 100) / 10;
  const out = `${run.stdout ?? ''}\n${run.stderr ?? ''}`;
  const failLines = out.split('\n').filter((l) => /^\s*(FAIL[:\s]|✗|not ok\b)/.test(l));
  const summary = [...out.matchAll(/(\d+)\/(\d+)(?:\s+checks)?\s+passed/g)]
    .filter((m) => Number(m[1]) < Number(m[2]));
  const timedOut = run.error?.code === 'ETIMEDOUT';
  const failed = timedOut || run.status !== 0 || failLines.length > 0 ||
    /—\s*\d+\s+FAILED/.test(out) || summary.length > 0;
  const detail = timedOut ? `timeout >${timeoutSec}s`
    : run.status !== 0 ? `exit ${run.status}`
    : failLines.length ? `printed FAIL despite exit 0: ${failLines[0].trim().slice(0, 160)}`
    : summary.length ? `summary ${summary[0][0]} despite exit 0` : '';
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
console.log(`\nrun-all-tests: ${passed} passed, ${failed.length} failed, ` +
  `${skipped.length} skipped-unmeasured, ${results.length} discovered`);
if (failed.length) console.log(`failed: ${failed.map((r) => r.suite).join(', ')}`);
if (skipped.length) console.log(`skipped (UNMEASURED, not passed): ${skipped.map((r) => r.suite).join(', ')}`);
if (jsonPath) writeFileSync(jsonPath, JSON.stringify({ results, passed, failed: failed.length, skipped: skipped.length }, null, 2));
process.exit(failed.length ? 1 : 0);
