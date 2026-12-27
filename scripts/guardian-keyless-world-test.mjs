/* Guardian keyless world runtime test (Lane A, 2026-12-26).
 * Pure parsers/plans/decisions only — no network, so nothing here
 * claims a provider is live. Run: node scripts/guardian-keyless-world-test.mjs */
import {
  GUARDIAN_WORLD_CAN_EXECUTE, GUARDIAN_PROVIDERS, GUARDIAN_FALLBACK,
  nwsPointsPlan, nwsForecastPlan, parseNwsForecast,
  openMeteoPlan, parseOpenMeteoCurrent,
  MTA_GTFS_RT_FEEDS, mtaGtfsRtPlan, inspectGtfsRt,
  gibsDatedPlan, openSkyPlan, parseOpenSkyStates,
  usgsQuakesPlan, parseUsgsQuakes, defillamaChainsPlan, parseDefillamaChains,
  osmTilePlan, guardianDecide, fetchGuardian,
  guardianWorldProblems, guardianWorldSummary,
} from '../src/guardian-keyless-world.ts';

let pass = 0, fail = 0;
const c = (n, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}`); ok ? pass++ : fail++; };

c('execution disabled', GUARDIAN_WORLD_CAN_EXECUTE === false);
c('8 guardian providers', GUARDIAN_PROVIDERS.length === 8);
c('all new legs not tested live',
  GUARDIAN_PROVIDERS.every(p => p.newLegState.includes('NOT_TESTED_LIVE')));
c('self-audit clean', guardianWorldProblems().length === 0);
c('summary honest', (() => { const s = guardianWorldSummary();
  return s.providers === 8 && s.canExecute === false && s.notTestedLive + s.planOnly === 8; })());
c('every fallback non-empty, ends at NO_DATA floor by decision',
  Object.values(GUARDIAN_FALLBACK).every(o => o.length > 0));

/* NWS forecast leg */
c('nws points plan', nwsPointsPlan(40.85, -73.87)?.url
  === 'https://api.weather.gov/points/40.8500,-73.8700');
c('nws points rejects bad lat', nwsPointsPlan(999, 0) === null);
c('nws forecast plan host-locked ok',
  nwsForecastPlan({ properties: { forecast: 'https://api.weather.gov/gridpoints/OKX/33,37/forecast' } })?.temporal === 'PREDICTED');
c('nws forecast plan rejects foreign host',
  nwsForecastPlan({ properties: { forecast: 'https://evil.example/forecast' } }) === null);
c('nws forecast plan rejects missing', nwsForecastPlan({}) === null);
const fc = parseNwsForecast({ properties: { generatedAt: '2026-12-26T00:00:00Z',
  periods: [{ name: 'Tonight', temperature: 31, temperatureUnit: 'F', shortForecast: 'Clear' }] } });
c('nws forecast parsed as PREDICTED, not live',
  fc.state === 'PARSED' && fc.temporal === 'PREDICTED' && fc.fetchedAt === null
  && fc.value.includes('predicted'));
c('nws forecast empty is NO_DATA', parseNwsForecast({ properties: { periods: [] } }).state === 'NO_DATA');

/* Open-Meteo fallback */
c('open-meteo plan parameterized', openMeteoPlan(40.85, -73.87)?.url.includes('latitude=40.85'));
c('open-meteo parse', parseOpenMeteoCurrent({ current: { temperature_2m: 40, wind_speed_10m: 5, time: 't' } }).state === 'PARSED');
c('open-meteo empty NO_DATA', parseOpenMeteoCurrent({}).state === 'NO_DATA');

/* MTA GTFS-RT leg */
c('mta 10 keyless feeds', Object.keys(MTA_GTFS_RT_FEEDS).length === 10);
c('mta plan url + predicted + cors unverified note', (() => {
  const p = mtaGtfsRtPlan('subway-ace');
  return p.url === 'https://api-endpoint.mta.info/Dataservice/mtagtfsfeeds/nyct%2Fgtfs-ace'
    && p.temporal === 'PREDICTED' && p.note.includes('CORS unverified'); })());
c('mta unknown feed null (bus not invented)', mtaGtfsRtPlan('bus') === null);
/* Synthetic FeedMessage: header{version:"2.0", ts:1700000000} + 2 entities */
const enc = (arr) => new Uint8Array(arr);
const header = [0x0a, 3, 0x32, 0x2e, 0x30, 0x18, 0x80, 0xe2, 0xcf, 0xaa, 0x06];
const feed = enc([0x0a, header.length, ...header, 0x12, 2, 0x0a, 0x00, 0x12, 2, 0x0a, 0x00]);
const insp = inspectGtfsRt(feed);
c('gtfs-rt inspection counts entities + header ts',
  insp.state === 'PARSED' && insp.entityCount === 2 && insp.headerTimestamp === 1700000000);
c('gtfs-rt detail says predicted not live', insp.detail.includes('predicted, not live'));
c('gtfs-rt empty NO_DATA', inspectGtfsRt(enc([])).state === 'NO_DATA');
c('gtfs-rt garbage NO_DATA', inspectGtfsRt(enc([0xff, 0xff, 0xff])).state === 'NO_DATA');
c('gtfs-rt truncated NO_DATA', inspectGtfsRt(enc([0x0a, 9, 0x01])).state === 'NO_DATA');
c('gtfs-rt no header NO_DATA', inspectGtfsRt(enc([0x12, 2, 0x0a, 0x00])).state === 'NO_DATA');

/* GIBS dated consumer */
const daily = { id: 'viirs-true', label: 'VIIRS', layer: 'VIIRS_NOAA20_CorrectedReflectance_TrueColor', dateMode: 'daily', truth: 'KEYLESS' };
const gp = gibsDatedPlan(daily, '2026-12-24', 3, 2, 1, '2026-12-26');
c('gibs dated plan + age', gp.url?.includes('/default/2026-12-24/') && gp.temporal === 'DATED' && gp.ageDays === 2);
c('gibs future date refused', gibsDatedPlan(daily, '2026-12-27', 3, 2, 1, '2026-12-26').state === 'NO_DATA');
c('gibs slot layer NO_DATA, id not invented',
  gibsDatedPlan({ id: 'hls', label: 'HLS', layer: '', dateMode: 'slot', truth: 'SLOT_ONLY' },
    '2026-12-24', 3, 2, 1, '2026-12-26').state === 'NO_DATA');
c('gibs near-real-time is NEAR_LIVE_DATED never LIVE',
  gibsDatedPlan({ ...daily, dateMode: 'near-real-time' }, '2026-12-26', 3, 2, 1, '2026-12-26').temporal === 'NEAR_LIVE_DATED');
c('gibs bad zoom NO_DATA', gibsDatedPlan(daily, '2026-12-24', 99, 2, 1, '2026-12-26').state === 'NO_DATA');

/* OpenSky leg */
c('opensky bbox plan', openSkyPlan({ lamin: 40, lomin: -74, lamax: 41, lomax: -73 })?.url.includes('states/all?lamin=40'));
c('opensky inverted bbox null', openSkyPlan({ lamin: 41, lomin: -74, lamax: 40, lomax: -73 }) === null);
c('opensky parse states', parseOpenSkyStates({ time: 1, states: [['abc', 'UAL123 ', 'US']] }).value.includes('1 aircraft'));
c('opensky null states NO_DATA not zero', parseOpenSkyStates({ time: 1, states: null }).state === 'NO_DATA');
c('opensky empty array recorded empty', parseOpenSkyStates({ time: 1, states: [] }).value.includes('recorded empty'));

/* USGS / DefiLlama / OSM */
c('usgs plan+parse', usgsQuakesPlan().url.includes('earthquake.usgs.gov')
  && parseUsgsQuakes({ features: [{ properties: { mag: 3.1, place: 'X' } }] }).state === 'PARSED');
c('usgs empty recorded', parseUsgsQuakes({ features: [] }).value.includes('recorded empty'));
c('defillama plan+parse, observation only', defillamaChainsPlan().note.includes('never authorizes')
  && parseDefillamaChains([{ name: 'Ethereum', tvl: 5e10 }]).value.includes('Ethereum'));
c('defillama empty NO_DATA never $0', parseDefillamaChains([]).state === 'NO_DATA');
c('osm tile plan attribution+policy', osmTilePlan(10, 301, 385)?.attribution.includes('OpenStreetMap')
  && osmTilePlan(10, 301, 385).note.includes('no bulk'));
c('osm tile out of grid null', osmTilePlan(2, 99, 0) === null);

/* Guardian decision: 429 hard stop + NO_DATA floor */
c('decide use on OK', guardianDecide('weather', [{ provider: 'noaa-nws', outcome: 'OK' }]).action === 'USE');
const d429 = guardianDecide('weather', [{ provider: 'noaa-nws', outcome: 429 }]);
c('429 hard stop falls to open-meteo, no retry of stopped',
  d429.action === 'TRY_NEXT' && d429.provider === 'open-meteo'
  && d429.stoppedProviders.includes('noaa-nws'));
c('all stopped = NO_DATA floor',
  guardianDecide('weather', [{ provider: 'noaa-nws', outcome: 429 },
    { provider: 'open-meteo', outcome: 429 }]).action === 'STOP_NO_DATA');
c('single-leg capability exhausted = NO_DATA floor',
  guardianDecide('transit', [{ provider: 'mta-gtfs-rt', outcome: 'NETWORK_ERROR' }]).action === 'STOP_NO_DATA');

/* fetchGuardian with fake fetch: 429 stops, no second call */
let calls = 0;
const fake429 = async () => { calls++; return { status: 429, ok: false, json: async () => ({}) }; };
const r429 = await fetchGuardian(openMeteoPlan(40.85, -73.87), parseOpenMeteoCurrent, fake429);
c('fetch 429 = RATE_LIMITED_STOP, exactly one call, no retry',
  r429.state === 'RATE_LIMITED_STOP' && calls === 1 && r429.value === null);
const fakeOk = async () => ({ status: 200, ok: true,
  json: async () => ({ current: { temperature_2m: 40, wind_speed_10m: 5, time: 't' } }) });
const rOk = await fetchGuardian(openMeteoPlan(40.85, -73.87), parseOpenMeteoCurrent, fakeOk);
c('fetch ok parses and stamps fetchedAt', rOk.state === 'PARSED' && typeof rOk.fetchedAt === 'string');
const fakeDown = async () => { throw new Error('down'); };
const rDown = await fetchGuardian(usgsQuakesPlan(), parseUsgsQuakes, fakeDown);
c('fetch failure ERROR, no value, no fetchedAt',
  rDown.state === 'ERROR' && rDown.value === null && rDown.fetchedAt === null);

console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
