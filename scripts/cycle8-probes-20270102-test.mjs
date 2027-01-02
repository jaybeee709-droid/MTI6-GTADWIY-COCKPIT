import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle8-probes-20270102');
const m = await loadBundled('src/cycle8-probes-20270102.ts', 'cycle8-probes');
const c = m.cycle8Counts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle8Problems().length === 0, m.cycle8Problems().join('; '));
check('probes 8 = gateway401Blocked2(BART,MBTA) + gdelt FAIL carried1 + cmc 429 carried1 + testedDirectCarriedNotDue4, 0 calls',
  c.probes.total === 8 && c.probes.gateway401Blocked === 2
  && c.probes.failCarried3rdDated === 1 && c.probes.failCarried429 === 1
  && c.probes.testedDirectCarriedNotDue === 4 && c.probes.upstreamCalls === 0
  && m.PROBE_LEDGER_CYCLE8_20270102.filter((e) => e.verdict === 'CONFIGURED_UNTESTED_GATEWAY_401_BLOCKED')
    .map((e) => e.action).join(',') === 'bart.gtfsRt,mbta.gtfsRt'
  && m.PROBE_LEDGER_CYCLE8_20270102.filter((e) => e.verdict === 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE')
    .map((e) => e.action).join(',') === 'who.indicator,unesco.indicator,wikivoyage.search,copernicus.stac');
check('gdelt 502 carried, cmc 429 carried 0 calls, tested-direct all handler 200',
  m.PROBE_LEDGER_CYCLE8_20270102.find((e) => e.action === 'gdelt.articles').handlerStatus === 502
  && m.PROBE_LEDGER_CYCLE8_20270102.find((e) => e.action === 'coinmarketcap.keyless').upstreamCalls === 0
  && m.PROBE_LEDGER_CYCLE8_20270102
    .filter((e) => e.verdict === 'CONNECTION_TESTED_DIRECT_CARRIED_NOT_DUE')
    .every((e) => e.handlerStatus === 200 && e.upstreamCalls === 0));
check('all 8 CONFIGURED_UNTESTED gateway + probe owed, preview 401 blocked, connected/live0 DISABLED',
  c.probes.configuredUntestedGateway === 8 && c.probes.gatewayProbeOwed === 8
  && c.previewGateway === 'BLOCKED_401_DEPLOY_WALL_NOT_ATTEMPTED'
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED');
finish(report());
