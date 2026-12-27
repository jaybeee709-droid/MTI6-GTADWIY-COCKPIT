// Lanes 1-4 (2026-12-27): dated probe plan classifier honesty,
// keyless consumer parsers (fixtures only, no network), counts sum.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish }
  from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('lanes1-4');
const plan = await loadBundled('src/lanes1-4-probe-plan.ts', 'lanes1-4-plan');
const cons = await loadBundled(
  'src/lanes1-4-keyless-consumers.ts', 'lanes1-4-consumers');
const planSrc = readFileSync(
  path.join(WORKTREE, 'src/lanes1-4-probe-plan.ts'), 'utf8');
const consSrc = readFileSync(
  path.join(WORKTREE, 'src/lanes1-4-keyless-consumers.ts'), 'utf8');
const doc = readFileSync(
  path.join(WORKTREE, 'docs/LANES1-4-PROBES-KEYLESS-2026-12-27.md'), 'utf8');

/* counts: 23 probes (6 lane1 + 17 lane2) + 7 consumers (4+3) = 30 */
const pc = plan.LANES1_4_PROBE_COUNTS;
const cc = cons.LANES1_4_CONSUMER_COUNTS;
check('probe counts sum: lane 6+17=23, category/state/access sum',
  pc.total === 23 && pc.byLane[1] === 6 && pc.byLane[2] === 17
  && Object.values(pc.byCategory).reduce((a, b) => a + b, 0) === 23
  && Object.values(pc.byState).reduce((a, b) => a + b, 0) === 23
  && Object.values(pc.byAccess).reduce((a, b) => a + b, 0) === 23
  && pc.withAction + pc.statusOnly === 23);
check('lane2 categories: news2 civic3 weather2 aircraft2 transit3 traffic5',
  pc.byCategory.news === 2 && pc.byCategory.civic === 3
  && pc.byCategory.weather === 2 && pc.byCategory.aircraft === 2
  && pc.byCategory.transit === 3 && pc.byCategory.traffic === 5
  && pc.byCategory['voice-avatar-catalog'] === 6);
check('consumer counts sum: lane3 4 + lane4 3 = 7; grand total 30',
  cc.total === 7 && cc.lane3 === 4 && cc.lane4 === 3
  && pc.total + cc.total === 30);
check('validators clean, execution disabled everywhere',
  plan.lanes14ProbeProblems().length === 0
  && cons.lanes14ConsumerProblems().length === 0
  && plan.lanes14CanExecute() === false
  && cons.lanes14ConsumersCanExecute() === false);
check('lane1: six KEY_STORED catalog-only, empty payload, env NAMEs only',
  plan.LANES1_4_PROBES.filter((p) => p.lane === 1).length === 6
  && plan.LANES1_4_PROBES.filter((p) => p.lane === 1).every((p) =>
    p.access === 'CATALOG_ONLY' && p.recordedState === 'KEY_STORED_NOT_CONNECTED'
    && JSON.stringify(p.payload) === '{}'
    && /^MTI6_[A-Z0-9_]+_API_KEY$/.test(p.envName)));
check('no network/secrets/deepseek in plan module; no key in consumers',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(planSrc)
  && !plan.LANES1_4_PROBES.some((p) => /deepseek/i.test(p.id + p.provider))
  && !cons.LANES1_4_CONSUMERS.some((r) => /deepseek/i.test(r.id + r.provider))
  && !/(sk-[A-Za-z0-9]{8,}|api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{12,})/i
    .test(planSrc + consSrc));
check('TfNSW cameras.nsw wired KEY_STORED; TomTom leg wired, no key, not connected',
  (() => {
    const nsw = plan.lanes14ProbeById('transport-nsw');
    const tom = plan.lanes14ProbeById('tomtom-traffic');
    return nsw.action === 'cameras.nsw' && nsw.envName === 'MTI6_NSW_API_KEY'
      && nsw.recordedState === 'KEY_STORED_NOT_CONNECTED'
      && tom.action === 'tomtom.flow' && tom.envName === 'MTI6_TOMTOM_API_KEY'
      && tom.recordedState === 'NOT_CONNECTED_NO_KEY';
  })());

/* classifier */
const dated = '2026-12-27';
const okCatalog = { httpStatus: 200, measuredAt: dated, envelope: {
  ok: true, source: 'simli',
  data: { state: 'CATALOG', count: 2, items: [{ id: 'a' }, { id: 'b' }] } } };
check('dated catalog ok -> CONNECTION_TESTED, never LIVE',
  plan.classifyLanes14Probe('simli-faces', okCatalog).state
    === 'CONNECTION_TESTED'
  && plan.classifyLanes14Probe('simli-faces', okCatalog).live === false);
check('undated ok -> UNDATED_OK (KEY_STORED never self-promotes)',
  plan.classifyLanes14Probe('simli-faces',
    { ...okCatalog, measuredAt: null }).state === 'UNDATED_OK'
  && plan.classifyLanes14Probe('simli-faces',
    { ...okCatalog, measuredAt: '2026-02-30' }).state === 'UNDATED_OK');
check('empty catalog -> MEASURED_NO_DATA distinct state',
  plan.classifyLanes14Probe('deepgram-projects', { httpStatus: 200,
    measuredAt: dated, envelope: { ok: true, source: 'deepgram',
      data: { state: 'CATALOG', count: 0, items: [] } } }).state
    === 'MEASURED_NO_DATA');
check('429 hard stop even on ok envelope; batch stops, rest NOT_RUN',
  (() => {
    const b = plan.classifyLanes14Batch([
      { id: 'gnews-headlines', result: { httpStatus: 429, measuredAt: dated,
        envelope: { ok: false, source: 'gnews',
          error: { code: 'RATE_LIMITED' } } } },
      { id: 'guardian-search', result: { httpStatus: 200,
        measuredAt: dated, envelope: { ok: true, source: 'guardian',
          data: { results: [{ title: 'x' }] } } } },
    ]);
    return b.hardStopped && b.hardStopId === 'gnews-headlines'
      && b.classifications[0].retry === 'NEVER_AUTO'
      && b.classifications[1].state === 'NOT_RUN_HARD_STOP'
      && b.liveClaims === 0;
  })());
check('402 quota also hard stop',
  plan.classifyLanes14Probe('elevenlabs-voices',
    { httpStatus: 402, measuredAt: dated, envelope: { ok: false,
      error: { code: 'QUOTA' } } }).state === 'RATE_LIMITED_HARD_STOP');
check('NOT_CONFIGURED / AUTH_REJECTED / source+shape mismatch / status-only',
  plan.classifyLanes14Probe('gnews-headlines', { httpStatus: 503,
    measuredAt: dated, envelope: { ok: false,
      error: { code: 'NOT_CONFIGURED' } } }).state === 'NOT_CONFIGURED'
  && plan.classifyLanes14Probe('gnews-headlines', { httpStatus: 502,
    measuredAt: dated, envelope: { ok: false,
      error: { code: 'AUTH_REJECTED' } } }).state === 'AUTH_REJECTED'
  && plan.classifyLanes14Probe('gnews-headlines', { httpStatus: 200,
    measuredAt: dated, envelope: { ok: true, source: 'guardian',
      data: { results: [] } } }).state === 'SOURCE_MISMATCH'
  && plan.classifyLanes14Probe('gnews-headlines', { httpStatus: 200,
    measuredAt: dated, envelope: { ok: true, source: 'gnews',
      data: { nope: 1 } } }).state === 'SHAPE_MISMATCH'
  && plan.classifyLanes14Probe('tomtom-traffic', { httpStatus: 503,
    measuredAt: dated, envelope: { ok: false,
      error: { code: 'NOT_CONFIGURED' } } }).state === 'NOT_CONFIGURED'
  && plan.classifyLanes14Probe('tomtom-traffic', okCatalog).state
    === 'SOURCE_MISMATCH'
  && plan.classifyLanes14Probe('nope', okCatalog).state === 'UNKNOWN_ID');

/* lane 3 parsers (fixtures) */
check('wikipedia summary parse + disambiguation/off-host rejected',
  (() => {
    const v = cons.parseWikipediaSummary({ title: 'Bitcoin',
      description: 'Cryptocurrency', extract: 'Bitcoin is...',
      timestamp: '2026-12-01T00:00:00Z',
      content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Bitcoin' } },
      thumbnail: { source: 'https://upload.wikimedia.org/x.png' } });
    return v.title === 'Bitcoin' && v.pageUrl.includes('/wiki/Bitcoin')
      && cons.parseWikipediaSummary({ type: 'disambiguation',
        extract: 'x' }) === null
      && cons.parseWikipediaSummary({ extract: 'x', content_urls:
        { desktop: { page: 'https://evil.example/x' } } }).pageUrl === null;
  })());
check('wikidata entity parse: label/sitelinks, bad QID null',
  (() => {
    const v = cons.parseWikidataEntity('Q131723', { entities: { Q131723: {
      labels: { en: { value: 'Bitcoin' } },
      descriptions: { en: { value: 'cryptocurrency' } },
      sitelinks: { enwiki: { title: 'Bitcoin' }, dewiki: { title: 'Bitcoin' } },
    } } });
    return v.label === 'Bitcoin' && v.sitelinkCount === 2
      && v.enwikiTitle === 'Bitcoin'
      && cons.parseWikidataEntity('X1', {}) === null;
  })());
check('world bank population: newest non-null year, null never 0',
  (() => {
    const v = cons.parseWorldBankIndicator('USA', 'SP.POP.TOTL', [
      { lastupdated: '2026-07-01' },
      [{ date: '2025', value: null }, { date: '2024', value: 340110988 },
       { date: '2023', value: 336806231 }]]);
    return v.year === '2024' && v.value === 340110988
      && cons.parseWorldBankIndicator('USA', 'SP.POP.TOTL',
        [{}, [{ date: '2025', value: null }]]) === null;
  })());
check('world bank country parse',
  (() => {
    const v = cons.parseWorldBankCountry('USA', [{}, [{
      name: 'United States', region: { value: 'North America' },
      incomeLevel: { value: 'High income' }, capitalCity: 'Washington D.C.',
      longitude: '-77.032', latitude: '38.8895' }]]);
    return v.name === 'United States' && v.region === 'North America'
      && Math.abs(v.latitude - 38.8895) < 1e-9;
  })());

/* lane 4 parsers (fixtures) */
check('overpass query bounded + poi parse drops private, empty is value',
  (() => {
    const q = cons.overpassPoiQuery(40.71, -74.01, 5000);
    const v = cons.parseOverpassPois({ elements: [
      { type: 'node', id: 1, lat: 40.71, lon: -74.01,
        tags: { name: 'Cafe', amenity: 'cafe' } },
      { type: 'way', id: 2, center: { lat: 40.72, lon: -74.0 },
        tags: { name: 'Secret', amenity: 'bar', access: 'private' } },
      { type: 'node', id: 3, lat: 40.7, lon: -74.0, tags: { amenity: 'cafe' } },
    ] });
    return q.includes('around:1000') && q.includes('out center 50')
      && cons.overpassPoiQuery(999, 0) === null
      && v.length === 1 && v[0].kind === 'cafe'
      && Array.isArray(cons.parseOverpassPois({ elements: [] }))
      && cons.parseOverpassPois({}) === null;
  })());
check('usgs water parse: latest value, -999999 sentinel -> null',
  (() => {
    const v = cons.parseUsgsWaterIv({ value: { timeSeries: [
      { sourceInfo: { siteName: 'POTOMAC RIVER', siteCode: [{ value: '01646500' }] },
        variable: { variableName: 'Streamflow', variableCode: [{ value: '00060' }],
          unit: { unitCode: 'ft3/s' } },
        values: [{ value: [
          { value: '100', dateTime: '2026-12-27T00:00:00.000-05:00', qualifiers: ['P'] },
          { value: '110', dateTime: '2026-12-27T00:15:00.000-05:00', qualifiers: ['P'] }] }] },
      { sourceInfo: { siteName: 'POTOMAC RIVER', siteCode: [{ value: '01646500' }] },
        variable: { variableName: 'Gage height', variableCode: [{ value: '00065' }],
          unit: { unitCode: 'ft' } },
        values: [{ value: [{ value: '-999999',
          dateTime: '2026-12-27T00:15:00.000-05:00', qualifiers: [] }] }] },
    ] } });
    return v.length === 2 && v[0].value === 110 && v[0].unit === 'ft3/s'
      && v[1].value === null && cons.parseUsgsWaterIv({}) === null;
  })());
check('ndbc buoy parse: header-driven columns, MM -> null, time carried',
  (() => {
    const text = [
      '#YY  MM DD hh mm WDIR WSPD GST  WVHT   DPD   APD MWD   PRES  ATMP  WTMP  DEWP  VIS PTDY  TIDE',
      '#yr  mo dy hr mn degT m/s  m/s     m   sec   sec degT   hPa  degC  degC  degC  nmi  hPa    ft',
      '2026 12 27 03 50  180  5.0  7.0   1.2     8   5.0 170 1015.0  20.0  24.0    MM   MM   MM    MM',
    ].join('\n');
    const v = cons.parseNdbcBuoy('41001', text);
    return v.observedAt === '2026-12-27T03:50:00Z'
      && v.windSpeedMs === 5.0 && v.waveHeightM === 1.2
      && v.pressureHpa === 1015.0 && v.waterTempC === 24.0
      && cons.parseNdbcBuoy('41001', 'nope') === null;
  })());
check('doc: counts, honest states, blocked legs, CI unmeasured',
  doc.includes('23 probes') && doc.includes('KEY_STORED != connected')
  && doc.includes('Transport for NSW')
  && doc.includes('Hosted CI: UNMEASURED')
  && doc.includes('429'));
finish(report);
