import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('fifty-lanes1-10');
const m = await loadBundled('src/fifty-lanes1-10.ts', 'fifty-lanes1-10');
const root = new URL('../', import.meta.url).pathname;
const uni = await import(`${root}netlify/functions/mti6-proxy-universal.mjs`);
const src = readFileSync(`${root}src/fifty-lanes1-10.ts`, 'utf8');

check('10 lanes in order, validator clean, 0 live, execution disabled',
  m.FIFTY_LANES_1_10.length === 10
  && m.FIFTY_LANES_1_10_COUNTS.lanes.join(',') === '1,2,3,4,5,6,7,8,9,10'
  && m.fiftyLanes110Problems().length === 0
  && m.FIFTY_LANES_1_10_COUNTS.liveClaims === 0
  && m.fiftyLanes110CanExecute() === false);
const byLane = (n) => m.FIFTY_LANES_1_10.find((r) => r.lane === n);
check('lane1 Anam AUTH_REJECTED recheck by NAME, no secret value',
  byLane(1).state === 'AUTH_REJECTED' && byLane(1).envName === 'MTI6_ANAM_API_KEY'
  && /never chat/.test(byLane(1).next)
  && !/(sk-[A-Za-z0-9]{8,}|Bearer [A-Za-z0-9]{8,})/.test(src));
check('lane2 Mapbox measured presence false supersedes stored claim',
  byLane(2).state === 'NOT_CONFIGURED'
  && m.classifyPresence(false, true) === 'NOT_CONFIGURED'
  && m.classifyPresence(true, false) === 'PRESENT_UNTESTED'
  && m.classifyPresence(undefined, true) === 'UNKNOWN');
check('lane3 OpenSky retry: wait <6h, once after, 429 never auto',
  byLane(3).state === 'UPSTREAM_ERROR'
  && m.openskyRetryDecision('UPSTREAM_ERROR', 2).decision === 'WAIT'
  && m.openskyRetryDecision('UPSTREAM_ERROR', null).decision === 'WAIT'
  && m.openskyRetryDecision('UPSTREAM_ERROR', 24).decision === 'RECHECK_ONCE'
  && m.openskyRetryDecision('RATE_LIMITED', 999).decision === 'NEVER_AUTO'
  && m.openskyRetryDecision('CONNECTION_TESTED', 1).decision === 'DONE');
check('lane5 Simli empty is MEASURED_NO_DATA, classifier agrees',
  byLane(5).state === 'MEASURED_NO_DATA'
  && m.classifyCatalogEnvelope('simli',
    { source: 'simli', data: { state: 'CATALOG', count: 0, items: [] } })
    === 'MEASURED_NO_DATA'
  && m.classifyCatalogEnvelope('anam',
    { source: 'anam', data: { state: 'CATALOG', count: 3, items: [{}, {}, {}] } })
    === 'CONNECTION_TESTED'
  && m.classifyCatalogEnvelope('anam', { error: { code: 'AUTH_REJECTED' } })
    === 'AUTH_REJECTED'
  && m.classifyCatalogEnvelope('anam', { error: { code: 'RATE_LIMITED' } })
    === 'RATE_LIMITED_HARD_STOP'
  && m.classifyCatalogEnvelope('anam',
    { source: 'simli', data: { state: 'CATALOG', count: 1, items: [{}] } })
    === 'SHAPE_MISMATCH');
check('lanes6-9 keyless probe plan covers 7 consumers, untested',
  m.KEYLESS_PROBE_PLAN.length === 7
  && ['wikipedia-summary', 'wikidata-entity', 'worldbank-population',
    'worldbank-country', 'overpass-poi', 'usgs-water-iv', 'noaa-ndbc-buoy']
    .every((id) => m.KEYLESS_PROBE_PLAN.some((k) => k.consumerId === id))
  && m.KEYLESS_PROBE_PLAN.every((k) => k.state === 'CONFIGURED_UNTESTED'
    && k.liveClaim === false && k.hardStop.length > 0));
check('lane10 FRED CSV bound: dot is null, latest reported wins',
  (() => {
    const v = m.boundFredCsv('GDP',
      'DATE,GDP\n2026-01-01,10.5\n2026-04-01,.\n2026-07-01,11.25\n');
    const empty = m.boundFredCsv('GDP', 'DATE,GDP\n2026-01-01,.\n');
    return v.latest.value === 11.25 && v.reportedCount === 2
      && v.points[1].value === null
      && empty.latest === null && empty.reportedCount === 0
      && m.boundFredCsv('GDP', 'nope') === null
      && byLane(10).state === 'NOT_CONNECTED';
  })());
check('lane4 TomTom parser: speeds parsed, missing null, no-speed null',
  (() => {
    const f = m.parseTomTomFlow({ flowSegmentData: { frc: 'FRC2',
      currentSpeed: 42, freeFlowSpeed: 60, currentTravelTime: 120,
      freeFlowTravelTime: 84, confidence: 0.9, roadClosure: false } });
    return f.currentSpeedKmh === 42 && f.roadClosure === false
      && m.parseTomTomFlow({ flowSegmentData: {} }) === null
      && m.parseTomTomFlow(null) === null
      && byLane(4).state === 'NOT_CONNECTED_NO_KEY';
  })());
const noKey = await uni.handleTomTomFlow({ lat: 40.71, lon: -74.01 }, null);
check('tomtom.flow without key is NOT_CONFIGURED 503, not connected',
  noKey.status === 503
  && JSON.stringify(await noKey.clone().json()).includes('NOT_CONFIGURED'));
const bad = await uni.handleTomTomFlow({ lat: 999, lon: 0 }, 'TESTKEY');
check('tomtom.flow validates coordinates before any upstream call',
  bad.status === 400);
const fakeFetch = async (url) => {
  if (!String(url).includes('api.tomtom.com')) throw new Error('wrong host');
  return { ok: true, status: 200, json: async () => ({ flowSegmentData: {
    frc: 'FRC1', currentSpeed: 30, freeFlowSpeed: 55,
    currentTravelTime: 200, freeFlowTravelTime: 110,
    confidence: 1, roadClosure: false } }) };
};
const ok = await (await uni.handleTomTomFlow(
  { lat: 40.71, lon: -74.01 }, 'TESTKEY', fakeFetch)).json();
check('tomtom.flow fixture ok, key never echoed, execution disabled',
  ok.ok && ok.data.currentSpeedKmh === 30
  && ok.data.execution === 'DISABLED'
  && !JSON.stringify(ok).includes('TESTKEY'));
const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
check('tomtom wired: dispatch, presence, action list, guard tier/budget',
  proxy.includes('case "tomtom.flow"')
  && proxy.includes('tomtom: readUniversalKeys().tomtom !== null')
  && proxy.includes('"tomtom.flow",') /* list continues: API lane B actions follow */
  && guard.includes('"tomtom.flow": "keyed"')
  && guard.includes('"tomtom.flow": "tomtom"')
  && uni.UNIVERSAL_ACTION_MAP['traffic:TomTom Traffic'][0] === 'tomtom.flow');
report();
