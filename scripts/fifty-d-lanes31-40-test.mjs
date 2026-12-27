// Fifty lanes 31-40 (2026-12-27): records honesty + pure parser
// fixtures only, no network.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('fifty-d-lanes31-40');
const m = await loadBundled('src/fifty-d-lanes31-40.ts', 'fifty-d');
const src = readFileSync(path.join(WORKTREE, 'src/fifty-d-lanes31-40.ts'), 'utf8');
const doc = readFileSync(
  path.join(WORKTREE, 'docs/FIFTY-LANES-31-40-2026-12-27.md'), 'utf8');

check('10 lanes 31-40, counts 9 untested + 1 not connected, validator clean',
  m.FIFTY_D_LANES.length === 10
  && m.FIFTY_D_LANES.map((r) => r.lane).join(',') === '31,32,33,34,35,36,37,38,39,40'
  && m.FIFTY_D_COUNTS.configuredUntested === 9
  && m.FIFTY_D_COUNTS.notConnected === 1
  && m.fiftyDLaneProblems().length === 0
  && m.fiftyDLanesCanExecute() === false
  && m.FIFTY_D_LANES.every((r) => r.execution === 'DISABLED' && r.liveClaim === false
    && r.access === 'KEYLESS' && r.probeOwed && r.buildsOn));
check('no fetch/secrets in module; lane40 NOT_CONNECTED, rest untested',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src)
  && !/(sk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{12,})/i.test(src)
  && m.FIFTY_D_LANES.find((r) => r.lane === 40).state === 'NOT_CONNECTED');

check('31 disambiguation kind + links ns0 only, capped dedupe',
  m.classifyWikipediaSummaryKind({ type: 'disambiguation', extract: 'x' }) === 'disambiguation'
  && m.classifyWikipediaSummaryKind({ extract: 'x' }) === 'standard'
  && m.classifyWikipediaSummaryKind({}) === 'no-extract'
  && JSON.stringify(m.parseWikipediaDisambiguationLinks({ query: { pages: { 1: {
    links: [{ ns: 0, title: 'Mercury (planet)' }, { ns: 0, title: 'Mercury (element)' },
      { ns: 14, title: 'Category:X' }, { ns: 0, title: 'Mercury (planet)' }] } } } }))
    === JSON.stringify(['Mercury (planet)', 'Mercury (element)'])
  && m.parseWikipediaDisambiguationLinks({}) === null);
check('31 wikidata claims: entity/quantity/time values, property filter',
  (() => {
    const raw = { entities: { Q1: { claims: {
      P31: [{ rank: 'normal', mainsnak: { datatype: 'wikibase-item',
        datavalue: { type: 'wikibase-entityid', value: { id: 'Q5' } } },
        qualifiers: { P585: [] } }],
      P1082: [{ rank: 'preferred', mainsnak: { datatype: 'quantity',
        datavalue: { type: 'quantity', value: { amount: '+340110988' } } } }],
      P571: [{ mainsnak: { datatype: 'time',
        datavalue: { type: 'time', value: { time: '+1776-07-04T00:00:00Z' } } } }],
    } } } };
    const all = m.parseWikidataClaims('Q1', raw);
    const one = m.parseWikidataClaims('Q1', raw, ['P31']);
    return all.length === 3 && all[0].value === 'Q5' && all[0].qualifierCount === 1
      && all[1].value === 340110988 && all[2].value.startsWith('+1776')
      && one.length === 1 && m.parseWikidataClaims('X1', raw) === null;
  })());

check('32 world bank series keeps null gaps sorted; plan caps; meta',
  (() => {
    const s = m.parseWorldBankSeries([{ lastupdated: '2026-07-01' }, [
      { date: '2025', value: null }, { date: '2023', value: 10 },
      { date: '2024', value: 12 }]]);
    return s.points.map((p) => p.year).join() === '2023,2024,2025'
      && s.points[2].value === null && s.reported === 2 && s.gaps === 1
      && m.worldBankSeriesPlan('usa', 'SP.POP.TOTL', 2000, 2025).includes('date=2000:2025')
      && m.worldBankSeriesPlan('US', 'SP.POP.TOTL', 2000, 2025) === null
      && m.worldBankSeriesPlan('USA', 'SP.POP.TOTL', 1900, 2025) === null
      && m.parseWorldBankIndicatorMeta([{}, [{ id: 'SP.POP.TOTL', name: 'Population' }]]).name
        === 'Population';
  })());

check('33 overpass bbox caps + query allowlist + remark partial + private dropped',
  (() => {
    const ok = { south: 40.70, west: -74.02, north: 40.75, east: -73.97 };
    const q = m.overpassBboxQuery(ok, ['amenity', 'residential']);
    const d = m.parseOverpassDepth({ remark: 'runtime error: Query timed out',
      elements: [
        { type: 'node', id: 1, lat: 40.71, lon: -74.0, tags: { name: 'Cafe', amenity: 'cafe' } },
        { type: 'node', id: 2, lat: 40.71, lon: -74.0,
          tags: { name: 'Secret', amenity: 'bar', access: 'private' } }] });
    return m.validateOverpassBbox(ok) === null
      && m.validateOverpassBbox({ ...ok, north: 41.5 }) !== null
      && m.validateOverpassBbox({ south: 1, west: 179, north: 2, east: -179 }) !== null
      && q.includes('[amenity]') && !q.includes('residential') && q.includes('out center 100')
      && m.overpassBboxQuery(ok, ['residential']) === null
      && d.partial === true && d.pois.length === 1 && d.byKind.cafe === 1;
  })());

check('34 usgs water series: sentinel null, provisional flag; plan caps',
  (() => {
    const v = m.parseUsgsWaterSeries({ value: { timeSeries: [{
      sourceInfo: { siteCode: [{ value: '01646500' }] },
      variable: { variableCode: [{ value: '00060' }], unit: { unitCode: 'ft3/s' } },
      values: [{ value: [
        { value: '100', dateTime: 't1', qualifiers: ['P'] },
        { value: '-999999', dateTime: 't2', qualifiers: [] }] }] }] } });
    return v[0].points.length === 2 && v[0].points[0].provisional === true
      && v[0].points[1].value === null && v[0].unit === 'ft3/s'
      && m.usgsWaterPlan(['01646500'], ['00060', '99999']).includes('parameterCd=00060')
      && m.usgsWaterPlan(['a', 'b', 'c', 'd', 'e', 'f']) === null;
  })());

check('35 ndbc history MM null; co-ops predicted vs observed labels',
  (() => {
    const text = ['#YY MM DD hh mm WDIR WSPD GST WVHT DPD PRES',
      '#yr mo dy hr mn degT m/s m/s m sec hPa',
      '2026 12 27 03 50 180 5.0 7.0 1.2 8 1015.0',
      '2026 12 27 02 50 170 MM MM MM MM MM'].join('\n');
    const h = m.parseNdbcHistory('41001', text);
    const pred = m.parseCoOpsPredictions({ data: [{ t: '2026-12-27 06:00', v: '4.2', type: 'H' },
      { t: '2026-12-27 12:00', v: '', type: 'L' }] });
    const obs = m.parseCoOpsObserved({ data: [{ t: '2026-12-27 05:00', v: '3.9' }] });
    return h.length === 2 && h[0].windSpeedMs === 5 && h[1].windSpeedMs === null
      && pred[0].kind === 'PREDICTED' && pred[0].hilo === 'H' && pred[1].valueFt === null
      && obs[0].kind === 'OBSERVED'
      && m.coOpsPredictionsPlan('8518750', '20261227').includes('product=predictions')
      && m.coOpsPredictionsPlan('851875', '20261227') === null;
  })());

check('36 nws periods predicted + precip null; alerts severity sort + expiry; points host-lock',
  (() => {
    const periods = m.parseNwsPeriods({ properties: { periods: [
      { name: 'Tonight', temperature: 40, temperatureUnit: 'F', shortForecast: 'Clear',
        probabilityOfPrecipitation: { value: null } }] } });
    const alerts = m.parseNwsAlertsDepth({ features: [
      { properties: { event: 'Advisory', severity: 'Minor', expires: '2026-12-28T00:00:00Z' } },
      { properties: { event: 'Warning', severity: 'Severe', expires: '2026-12-26T00:00:00Z' } },
    ] }, '2026-12-27T00:00:00Z');
    const meta = m.parseNwsPointsMeta({ properties: { gridId: 'OKX', gridX: 33, gridY: 35,
      forecastHourly: 'https://evil.example/x' } });
    return periods[0].temporal === 'PREDICTED' && periods[0].precipChancePct === null
      && alerts[0].event === 'Warning' && alerts[0].expired === true
      && alerts[1].expired === false && meta.gridId === 'OKX'
      && meta.forecastHourlyUrl === null;
  })());

check('37 open-meteo aligned arrays; misalignment NO_DATA; wmo labels; plan bounds',
  m.parseOpenMeteoHourly({ hourly: { time: ['t1', 't2'],
    temperature_2m: [40, null], weather_code: [0, 61] } }).series.temperature_2m[1] === null
  && m.parseOpenMeteoHourly({ hourly: { time: ['t1', 't2'], temperature_2m: [40] } }) === null
  && m.parseOpenMeteoDaily({ daily: { time: ['d1'], weather_code: [95] } })
    .series.weather_code[0] === 95
  && m.weatherCodeLabel(95) === 'thunderstorm' && m.weatherCodeLabel(1234) === null
  && m.weatherCodeLabel(null) === null
  && m.openMeteoDepthPlan(40.85, -73.87).includes('forecast_days=7')
  && m.openMeteoDepthPlan(999, 0) === null);

check('38 quake features mag null kept, depth/tsunami; eonet summary',
  (() => {
    const q = m.parseUsgsQuakeFeatures({ features: [
      { id: 'a', properties: { mag: 5.1, place: 'X', time: 1, tsunami: 1, alert: 'green' },
        geometry: { coordinates: [-70, -30, 25] } },
      { id: 'b', properties: { mag: null, place: 'Y', tsunami: 0 },
        geometry: { coordinates: [0, 0] } }] });
    const e = m.summarizeEonetEvents([
      { categories: ['Wildfires'], lat: 1, lon: 2 },
      { categories: ['Wildfires', 'Drought'], lat: null, lon: null }]);
    return q[0].depthKm === 25 && q[0].tsunami === true && q[1].mag === null
      && q[1].depthKm === null && e.total === 2 && e.byCategory.Wildfires === 2
      && e.withPoint === 1 && m.parseUsgsQuakeFeatures({}) === null;
  })());

check('39 defillama tvl history sorted, change observation-only, zero-base null',
  (() => {
    const h = m.parseDefiLlamaChainTvlHistory([
      { date: 2, tvl: 150 }, { date: 1, tvl: 100 }, { date: 3, tvl: null }]);
    const p = m.parseDefiLlamaProtocolChains({ name: 'X', tvl: 10,
      currentChainTvls: { Ethereum: 7, Base: 3, Bad: 'x' } });
    return h.points.length === 2 && Math.abs(h.changePctFirstToLast - 50) < 1e-9
      && h.observationOnly === true
      && m.parseDefiLlamaChainTvlHistory([{ date: 1, tvl: 0 }, { date: 2, tvl: 5 }])
        .changePctFirstToLast === null
      && p.chains[0].chain === 'Ethereum' && p.chains.length === 2;
  })());

check('40 mta predicted labels, freshness stale/future/unknown, entity kinds',
  m.mtaPredictedLabel('subway-ace').includes('predicted arrivals')
  && m.mtaPredictedLabel('nope') === null
  && Object.keys(m.MTA_GTFS_RT_FEEDS).length === 10
  && m.classifyGtfsRtFreshness(1000, 1100).stale === false
  && m.classifyGtfsRtFreshness(1000, 2000).stale === true
  && m.classifyGtfsRtFreshness(2000, 1000).future === true
  && m.classifyGtfsRtFreshness(null, 1000).stale === null
  && m.classifyGtfsRtFreshness(1000, 1100).label === 'PREDICTED'
  && (() => { const c = m.classifyGtfsRtEntities([
    { tripUpdate: {} }, { vehicle: {} }, { alert: {} }, {}]);
    return c.total === 4 && c.tripUpdates === 1 && c.vehiclePositions === 1
      && c.alerts === 1 && c.label === 'PREDICTED'; })());

check('doc: counts, honest states, predicted, CI unmeasured',
  doc.includes('9 CONFIGURED_UNTESTED + 1 NOT_CONNECTED')
  && doc.includes('KEY_STORED != connected') && doc.includes('PREDICTED')
  && doc.includes('Hosted CI: UNMEASURED'));
finish(report);
