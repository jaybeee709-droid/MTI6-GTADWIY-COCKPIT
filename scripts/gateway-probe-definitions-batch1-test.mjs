import { build } from 'esbuild';
import assert from 'node:assert';
const out = await build({ entryPoints: ['src/gateway-probe-definitions-batch1.ts'], bundle: true, write: false, format: 'esm', platform: 'node', logLevel: 'silent' });
const m = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
let pass = 0; const t = (name, fn) => { fn(); pass++; console.log('ok', name); };
const c = m.GATEWAY_PROBE_BATCH1_COUNTS;
const defs = m.GATEWAY_PROBE_DEFINITIONS_BATCH1;

t('census totals derived 207/140', () => {
  assert.equal(c.actionsTotal, 207); assert.equal(c.familiesTotal, 140);
});
t('existing coverage 14 definitions / 12 families', () => {
  assert.equal(c.existingDefinitions, 14); assert.equal(c.existingFamiliesCovered, 12);
});
t('batch1 defines all 128 uncovered, none remaining', () => {
  assert.equal(c.batch1Defined, 128); assert.equal(defs.length, 128);
  assert.equal(c.familiesCoveredAfterBatch1, 140); assert.equal(c.familiesRemaining, 0);
});
t('no overlap with existing 12, no duplicates', () => {
  const fams = defs.map(d => d.family);
  assert.equal(new Set(fams).size, 128);
  for (const f of ['crypto','cmc','lifi','openaq','nasa','groq','openweather','dexpaprika','alphavantage','finnhub','serpapi','coinbase'])
    assert.ok(!fams.includes(f), f);
});
t('every row DEFINED_NOT_RUN, never tested/live', () => {
  assert.ok(defs.every(d => d.state === 'DEFINED_NOT_RUN' && d.liveClaim === false &&
    d.remeasured === false && d.canExecute === false && d.execution === 'DISABLED'));
});
t('method/auth/shape/guard/hard-stop/fallback on every row', () => {
  assert.ok(defs.every(d => d.method.startsWith('POST_GATEWAY') && d.gatewayAuth &&
    d.expectedShape.length > 40 && d.guardNote.length > 40 &&
    d.hardStop.includes('429/402') && d.fallback.endsWith('NO_DATA')));
});
t('safe actions only: no verify/token/tick/save/clear probes', () => {
  assert.ok(defs.every(d => !/\.(verify|token|save|clear)$/.test(d.action) && d.action !== 'bots.tick'));
  const by = Object.fromEntries(defs.map(d => [d.family, d.action]));
  assert.equal(by.appLock, 'appLock.status'); assert.equal(by.cesium, 'cesium.status');
  assert.equal(by.bots, 'bots.serverStatus'); assert.equal(by.star, 'star.providers');
  assert.equal(by.paper, 'paper.arenaStatus'); assert.equal(by.memory, 'memory.status');
});
t('run gates honest: refused/job/inference/fixture gated, counts reconcile', () => {
  const by = Object.fromEntries(defs.map(d => [d.family, d.runGate]));
  assert.equal(by.browser, 'OWNER_RULING_REQUIRED_DO_NOT_RUN');
  assert.equal(by.assemblyai, 'GENUINE_CALL_AUTHORIZATION_REQUIRED');
  assert.equal(by.nvidia, 'INFERENCE_AUTHORIZATION_REQUIRED');
  assert.equal(by.session, 'FIXTURE_ONLY'); assert.equal(by.oracle, 'FIXTURE_ONLY');
  assert.equal(c.readyForDatedProbe + c.keyPresenceFirst + c.gatedNotRunnable, 128);
  assert.ok(c.readyForDatedProbe > 0 && c.keyPresenceFirst > 0 && c.gatedNotRunnable >= 5);
});
t('cost/auth derived: keyed UNKNOWN+KEY_REQUIRED, keyless named classes', () => {
  assert.ok(defs.filter(d => d.keyEnvNames.length).every(d =>
    d.providerAuth === 'KEY_REQUIRED' && d.costClass === 'UNKNOWN'));
  assert.ok(defs.filter(d => !d.keyEnvNames.length).every(d =>
    d.providerAuth === 'KEYLESS_OR_INTERNAL' &&
    ['FREE_KEYLESS','INTERNAL_NO_PROVIDER_COST'].includes(d.costClass)));
});
t('validator clean', () => assert.deepEqual(m.gatewayProbeDefinitionsBatch1Problems(), []));
t('validator catches overlap/unsafe duplicates', () => {
  const bad = [...defs, { ...defs[0], family: 'crypto', action: 'crypto.simplePrice' },
    { ...defs[1], id: 'x', action: 'appLock.verify' }];
  assert.ok(m.gatewayProbeDefinitionsBatch1Problems(bad).length >= 2);
});
t('execution disabled', () => {
  assert.equal(m.GATEWAY_PROBE_BATCH1_EXECUTION, 'DISABLED');
  assert.equal(m.gatewayProbeDefinitionsBatch1CanExecute(), false);
});
console.log(`gateway-probe-definitions-batch1: ${pass} pass, 0 fail`, JSON.stringify(c));
