// Lane 8 TEST-HARDENING (2026-12-16), base 6e1688a.
// Fixture-tests the sweep runner's reliability contract so the
// full sweep can run sharded in parallel without flakes:
//  - per-suite TMPDIR isolation (distinct dirs under the
//    caller's TMPDIR, removed after; fixed temp filenames
//    inside suites cannot collide across shards)
//  - duplicate flags are usage errors (no silent first-wins)
//  - --json bad parent dir fails BEFORE any suite runs
//  - signal-killed suite FAILS naming the signal (not exit null)
//  - --shard partitions the full list first, --only filters
//    inside the shard; empty shard is named UNMEASURED
//  - no suite writes a fixed shared temp/dist path (census:
//    route-smoke re-bundle and api-counts parse output were
//    the two fixed-path collisions; both now mkdtemp)
//  - honesty-gate suites stay discovered (colour law,
//    execution disabled, secret wall, NO_DATA truth states,
//    DeepSeek absent) — renaming/deleting one fails here
//  - stale-pin detector: gap-audit's exact sweep pin must
//    equal the live discovered count, so adding a suite
//    without bumping the pin fails with the numbers named.
import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdtempSync, readFileSync, readdirSync, rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeChecks, finish } from './workforce-test-helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { check, report } = makeChecks('test-hardening-adopt');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const run = (args, env = {}) => spawnSync(
  process.execPath, [path.join(ROOT, 'scripts/run-all-tests.mjs'), ...args],
  { cwd: ROOT, encoding: 'utf8', timeout: 120000, env: { ...process.env, ...env } });

const fix = mkdtempSync(path.join(tmpdir(), 'lane8-runner-'));
const parentTmp = mkdtempSync(path.join(tmpdir(), 'lane8-parent-tmp-'));
try {
  const marker = path.join(fix, 'marker.txt');
  const probe = (name) => writeFileSync(path.join(fix, name), `
    import { appendFileSync, writeFileSync } from 'node:fs';
    import path from 'node:path';
    writeFileSync(path.join(process.env.TMPDIR, 'fixed-name.txt'), '${name}');
    appendFileSync(process.env.LANE8_MARKER, process.env.TMPDIR + '\\n');
    console.log('${name}: 1/1 passed');`);
  probe('aa-probe-test.mjs');
  probe('bb-probe-test.mjs');
  probe('cc-probe-test.mjs');
  probe('dd-probe-test.mjs');
  const env = { TMPDIR: parentTmp, LANE8_MARKER: marker };

  const sweep = run(['--scripts-dir', fix], env);
  const dirs = existsSync(marker)
    ? readFileSync(marker, 'utf8').trim().split('\n') : [];
  check('runner: fixture sweep passes 4/4', sweep.status === 0
    && sweep.stdout.includes('4 passed'), sweep.stdout.slice(-300));
  check('TMPDIR isolation: each suite got a distinct dir under caller TMPDIR',
    dirs.length === 4 && new Set(dirs).size === 4
    && dirs.every((d) => d.startsWith(parentTmp)), dirs.join(' | '));
  check('TMPDIR isolation: per-suite dirs removed after run',
    dirs.every((d) => !existsSync(d)));

  check('duplicate flag is usage error (no silent first-wins)',
    run(['--only', 'aa', '--only', 'bb', '--list']).status === 2
    && run(['--list', '--list']).status === 2);

  rmSync(marker, { force: true });
  const badJson = run(['--scripts-dir', fix, '--json',
    path.join(fix, 'no-such-dir', 'out.json')], env);
  check('--json bad parent dir: exit 2 BEFORE any suite runs',
    badJson.status === 2 && !existsSync(marker)
    && badJson.stderr.includes('--json parent dir'));

  writeFileSync(path.join(fix, 'ee-signal-test.mjs'),
    "process.kill(process.pid, 'SIGKILL');");
  const sig = run(['--scripts-dir', fix, '--only', 'ee-signal'], env);
  check('signal-killed suite FAILS naming the signal',
    sig.status === 1 && sig.stdout.includes('killed by signal SIGKILL'),
    sig.stdout.slice(-300));
  rmSync(path.join(fix, 'ee-signal-test.mjs'));

  /* Shard first, then --only inside the shard: bb is shard 2/2
   * of [aa,bb,cc,dd]; asking shard 1/2 for bb is empty. */
  const wrongShard = run(['--scripts-dir', fix, '--shard', '1/2',
    '--only', 'bb-probe'], env);
  check('--shard partitions full list before --only (bb not in shard 1/2)',
    wrongShard.status === 2 && wrongShard.stderr.includes('matched no suites'));
  check('--only inside its own shard runs',
    run(['--scripts-dir', fix, '--shard', '2/2', '--only', 'bb-probe'], env).status === 0);
  const emptyShard = run(['--scripts-dir', fix, '--shard', '5/9', '--list'], env);
  check('empty shard named UNMEASURED, exit 2',
    emptyShard.status === 2 && emptyShard.stderr.includes('shard 5/9 is empty'));
} finally {
  rmSync(fix, { recursive: true, force: true });
  rmSync(parentTmp, { recursive: true, force: true });
}

/* ---- fixed shared-path census ---- */
const scriptFiles = readdirSync(path.join(ROOT, 'scripts'))
  .filter((f) => f.endsWith('.mjs'));
const fixedTmp = [];
for (const f of scriptFiles) {
  read(`scripts/${f}`).split('\n').forEach((line, i) => {
    if (/path\.join\(tmpdir\(\),\s*'/.test(line) && !line.includes('mkdtemp')) {
      fixedTmp.push(`${f}:${i + 1}`);
    }
  });
}
check('no suite writes a fixed filename directly under tmpdir()',
  fixedTmp.length === 0, fixedTmp.join(' | '));
const smoke = read('scripts/route-smoke-test.mjs');
check('route-smoke: re-bundle to private mkdtemp, dist/ read-only, ephemeral port',
  smoke.includes("mkdtempSync(path.join(tmpdir(), 'mti6-route-smoke-'))")
  && !smoke.includes("path.join(DIST, 'assets', '__smoke-bundle.js')")
  && smoke.includes('server.listen(0,'));

/* ---- honesty gates stay discovered ---- */
const discovered = scriptFiles
  .filter((f) => /-tests?\.mjs$/.test(f) && f !== 'run-all-tests.mjs').sort();
const gates = [
  'honesty-colour-law-test.mjs', // colour law
  'dex-execution-disabled-test.mjs', // execution disabled + NO_DATA
  'honesty-gates-test.mjs', // CAN_EXECUTE false everywhere
  'honesty-secret-wall-test.mjs', // secret-shaped refusal/wall
  'honesty-truth-state-test.mjs', // NO_DATA truth states
  'earning-honesty-sweep-test.mjs',
  'gap-audit-completion-test.mjs', // DeepSeek absent (candidates)
  'account-scoped-seams-test.mjs', // DeepSeek absent (seams)
];
check('honesty-gate suites all discovered by the sweep',
  gates.every((g) => discovered.includes(g)),
  gates.filter((g) => !discovered.includes(g)).join(','));
check('gate content pins: NO_DATA, DISABLED, DeepSeek-absent checks present',
  read('scripts/dex-execution-disabled-test.mjs').includes('NO_DATA')
  && read('scripts/dex-execution-disabled-test.mjs').includes('DISABLED')
  && read('scripts/gap-audit-completion-test.mjs').includes("!id.includes('deepseek')")
  && read('scripts/honesty-secret-wall-test.mjs').includes('secret-pattern'));

/* ---- stale-pin detector ---- */
const pin = /sweep === (\d+)/.exec(read('scripts/gap-audit-completion-test.mjs'));
const srcPin = /sweepSuitesDiscovered !== (\d+)/.exec(read('src/gap-audit-completion.ts'));
check(`stale-pin: gap-audit pins test=${pin?.[1]} src=${srcPin?.[1]} == discovered (${discovered.length})`,
  pin !== null && srcPin !== null
  && Number(pin[1]) === discovered.length
  && Number(srcPin[1]) === discovered.length,
  'bump the pin + count docs in the same commit that adds/removes a suite');
check('runner header documents sharded recipe + stale-pin rule',
  read('scripts/run-all-tests.mjs').includes('Sharded full sweep')
  && read('scripts/run-all-tests.mjs').includes('Stale pins'));

finish(report());
