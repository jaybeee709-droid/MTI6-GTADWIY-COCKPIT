/* Lane A gateway probes 2027-01-01 ledger tests. Fixture-only,
 * zero network: pins counts summing, evidence rules, CMC carried
 * 429 with 0 calls, no LIVE, execution DISABLED. */
import assert from 'node:assert';
import * as m from '../src/gateway-probes-20270101.ts';
let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('ok', name); };

t('validator clean', () => assert.deepEqual(m.gatewayProbes20270101Problems(), []));
t('counts 15K + 5 carried = 20', () => {
  const c = m.gatewayProbes20270101Counts();
  assert.equal(c.keyless15k, 15); assert.equal(c.jan1Carried, 5);
  assert.equal(c.total, 20); assert.equal(c.keyless15k + c.jan1Carried, c.total);
});
t('verdicts 11 tested + 2 shape-gap + 4 fail + 2 blocked + 1 local = 20', () => {
  const c = m.gatewayProbes20270101Counts();
  assert.equal(c.connectionTestedDirect, 11);
  assert.equal(c.shapeGap, 2); assert.equal(c.fail, 4);
  assert.equal(c.blockedPrecondition, 2); assert.equal(c.localOnly, 1);
  assert.equal(c.connectionTestedDirect + c.shapeGap + c.fail
    + c.blockedPrecondition + c.localOnly, c.total);
});
t('recorded run 12 upstream calls, max 1 per leg, CMC 0', () => {
  const c = m.gatewayProbes20270101Counts();
  assert.equal(c.upstreamCallsRecordedRun, 12);
  assert.ok(m.GATEWAY_PROBES_20270101.every((e) => e.upstreamCalls <= 1));
  const cmc = m.GATEWAY_PROBES_20270101.find((e) => e.action === 'coinmarketcap.keyless');
  assert.equal(cmc.upstreamCalls, 0); assert.equal(cmc.upstreamStatus, 429);
});
t('15K tested legs all carry HTTP 200 evidence', () => {
  for (const e of m.GATEWAY_PROBES_20270101.filter(
    (x) => x.cohort === 'KEYLESS_15K' && x.verdict === 'CONNECTION_TESTED_DIRECT')) {
    assert.equal(e.upstreamStatus, 200, e.action);
    assert.ok(e.bytes > 0 && e.handlerCount > 0, e.action);
  }
});
t('fail/blocked/local honest, absent = null never 0', () => {
  const by = Object.fromEntries(m.GATEWAY_PROBES_20270101.map((e) => [e.action, e]));
  assert.equal(by['who.indicator'].upstreamStatus, 400);
  assert.equal(by['gdelt.articles'].upstreamStatus, null);
  assert.equal(by['copernicus.stac'].upstreamStatus, null);
  assert.equal(by['cdc.dataset'].upstreamCalls, 0);
  assert.equal(by['rss.feed'].handlerStatus, 403);
  assert.equal(by['rss.parse'].verdict, 'LOCAL_ONLY_NO_UPSTREAM');
});
t('no LIVE, gateway owed all 20, execution disabled', () => {
  const c = m.gatewayProbes20270101Counts();
  assert.equal(c.liveClaims, 0); assert.equal(c.gatewayProbeOwed, 20);
  assert.equal(c.canExecute, false);
  assert.ok(m.GATEWAY_PROBES_20270101.every((e) => e.live === false && e.canExecute === false));
});
console.log(`gateway-probes-20270101: ${pass} pass, 0 fail`);
