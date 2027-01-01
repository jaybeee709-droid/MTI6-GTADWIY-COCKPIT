import { build } from 'esbuild';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const out = await build({ entryPoints: ['src/dated-probe-run-plan-20261231.ts'],
  bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' +
  Buffer.from(out.outputFiles[0].text).toString('base64'));
let pass = 0; const t = (n, fn) => { fn(); pass++; console.log('ok', n); };
const c = m.DATED_PROBE_RUN_PLAN;

t('coverage 158/158, 227 actions, remaining 0', () => {
  assert.equal(c.familiesTotal, 158); assert.equal(c.actionsTotal, 227);
  assert.equal(c.familiesCovered, 158); assert.equal(c.familiesRemaining, 0);
});
t('phases 103 ready / 38 key-presence / 5 gated / 12 existing reconcile', () => {
  assert.equal(c.readyForDatedProbe, 103); assert.equal(c.keyPresenceFirst, 38);
  assert.equal(c.gatedExcluded, 5); assert.equal(c.existingFamiliesCovered, 12);
  assert.equal(103 + 38 + 5 + 12, 158);
  assert.equal(m.DATED_PROBE_READY_FAMILIES.length, 103);
  assert.equal(m.DATED_PROBE_KEY_PRESENCE_FAMILIES.length, 38);
  assert.equal(m.DATED_PROBE_GATED_FAMILIES.length, 5);
});
t('validator clean, honest flags, fallback NO_DATA', () => {
  assert.deepEqual(m.datedProbeRunPlanProblems(), []);
  assert.equal(c.state, 'DEFINED_NOT_RUN'); assert.equal(c.liveClaim, false);
  assert.equal(c.canExecute, false); assert.equal(c.execution, 'DISABLED');
  assert.ok(c.fallback.endsWith('NO_DATA'));
  assert.equal(m.datedProbeRunPlanCanExecute(), false);
});
t('one call per family, sequential, 429/402 hard stop', () => {
  assert.equal(c.runner.oneCallPerFamily, true);
  assert.equal(c.runner.sequential, true);
  assert.ok(c.runner.hardStop.includes('429/402'));
});
t('auth env NAMES only, cron secret never reused', () => {
  assert.deepEqual([...c.runner.authEnvNamesOnly],
    ['MTI6_PROBE_EDGE_USER', 'MTI6_PROBE_EDGE_PASSWORD']);
  assert.ok(c.runner.neverUse.includes('MTI6_BOT_TICK_CRON_SECRET'));
});
t('promotion rules: CONNECTION_TESTED eligible, never LIVE', () => {
  assert.ok(c.promotionRules.some((r) => r.includes('CONNECTION_TESTED eligible, never LIVE')));
  assert.ok(c.promotionRules.some((r) => r.includes('keyProven false')));
});
t('runner dry-run default: zero network, queued 103', () => {
  const stdout = execFileSync('node', ['scripts/dated-probe-runner.mjs'],
    { encoding: 'utf8', env: { ...process.env, MTI6_PROBE_EDGE_USER: '', MTI6_PROBE_EDGE_PASSWORD: '' } });
  const r = JSON.parse(stdout);
  assert.equal(r.mode, 'DRY_RUN_ZERO_NETWORK');
  assert.equal(r.queuedThisRun, 103); assert.equal(r.gatedExcluded, 5);
  assert.equal(r.keyPresenceFirst, 38);
});
t('runner dry-run key-presence phase separate: queued 141', () => {
  const stdout = execFileSync('node',
    ['scripts/dated-probe-runner.mjs', '--include-key-presence'], { encoding: 'utf8' });
  assert.equal(JSON.parse(stdout).queuedThisRun, 141);
});
t('runner live without auth env stops before network', () => {
  let code = 0, stderr = '';
  try {
    execFileSync('node', ['scripts/dated-probe-runner.mjs', '--live',
      '--confirm-dated-probe-run'],
      { encoding: 'utf8', env: { ...process.env, MTI6_PROBE_EDGE_USER: '', MTI6_PROBE_EDGE_PASSWORD: '' } });
  } catch (e) { code = e.status; stderr = String(e.stderr); }
  assert.equal(code, 2); assert.ok(stderr.includes('not set'));
});
t('runner source: no secret printing, hard stop break', () => {
  const s = readFileSync('scripts/dated-probe-runner.mjs', 'utf8');
  assert.ok(!/console\.(log|error)\([^)]*password/.test(s));
  assert.ok(s.includes('HARD STOP 429/402'));
  assert.ok(s.includes("live: false"));
});
console.log(`dated-probe-run-plan: ${pass} pass, 0 fail`,
  JSON.stringify({ ready: 103, keyPresence: 38, gated: 5, covered: '158/158' }));
