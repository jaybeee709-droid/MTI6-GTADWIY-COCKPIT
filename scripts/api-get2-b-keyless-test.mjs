/* API get2 lane B keyless legs: fixture-only (no network).
 * Normalization, absent=null (reported 0 stays 0), licence/
 * attribution, 429/503 hard stop (one call, no fallback hop),
 * validation before upstream, wiring pins, CONNECTION_TESTED
 * 2026-12-27 ~17:22 EST honesty (dated only, never LIVE/STAR),
 * skipped named, execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { handleKeylessGet2BLeg, KEYLESS_GET2_B_ACTIONS, keylessGet2BCanExecute }
  from '../netlify/functions/mti6-proxy-keyless-get2b.mjs';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const resp = (status, body) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null }, json: async () => body,
});
function fixture(status, body) {
  const calls = [];
  const fn = async (url, init) => { calls.push({ url, init }); return resp(status, body); };
  fn.calls = calls; return fn;
}
const body = async (r) => r.json();

/* DBpedia / Wikidata */
{
  const f = fixture(200, { docs: [
    { resource: ['https://dbpedia.org/resource/Berlin'], label: ['Berlin'],
      comment: ['Capital of Germany'], categories: ['Cities'], typeName: ['Place'], refCount: 10 },
    { resource: [], label: ['Nowhere'] },
  ] });
  const b = await body(await handleKeylessGet2BLeg('dbpedia.lookup', { query: 'Berlin' }, f));
  check('dbpedia rows, absent comment/refCount null, CC BY-SA named',
    b.data.connection === 'CONNECTION_TESTED' && b.data.execution === 'DISABLED'
    && b.data.rows[0].label === 'Berlin' && b.data.rows[1].comment === null
    && b.data.rows[1].refCount === null && /CC BY-SA/.test(b.data.licence)
    && f.calls[0].url.includes('lookup.dbpedia.org/api/search'));
  const g = fixture(200, { searchinfo: { totalhits: 3 }, search: [
    { id: 'Q64', label: 'Berlin', description: 'capital of Germany',
      concepturi: 'https://www.wikidata.org/entity/Q64',
      match: { type: 'label', text: 'Berlin' } },
    { id: 'Q1', label: 'Universe' },
  ] });
  const wb = await body(await handleKeylessGet2BLeg('wikidata.search', { query: 'Berlin' }, g));
  check('wikidata CC0, absent description null, wbsearchentities URL',
    wb.data.reportedTotal === 3 && wb.data.rows[0].id === 'Q64'
    && wb.data.rows[1].description === null && /CC0/.test(wb.data.licence)
    && g.calls[0].url.includes('action=wbsearchentities'));
  const badF = fixture(200, {});
  const bad = await handleKeylessGet2BLeg('wikidata.search', { query: 'x', language: 'EN!' }, badF);
  check('wikidata bad language refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* MusicBrainz / TVmaze */
{
  const f = fixture(200, { count: 1, artists: [
    { id: 'mb1', name: 'Example Band', 'sort-name': 'Band, Example', type: 'Group',
      country: 'US', score: 100, 'life-span': { begin: '2000', ended: false } },
    { id: 'mb2', name: 'No Dates' },
  ] });
  const b = await body(await handleKeylessGet2BLeg('musicbrainz.artists', { query: 'Example Band' }, f));
  check('musicbrainz core fields, absent country/begin null, CC0 + 1/sec note',
    b.data.rows[0].score === 100 && b.data.rows[1].country === null
    && b.data.rows[1].begin === null && b.data.rows[1].ended === null
    && /CC0/.test(b.data.licence) && /1 call\/sec/.test(b.data.note)
    && f.calls[0].init.headers['User-Agent'].includes('MTI6'));
  const s = fixture(503, {});
  const sr = await handleKeylessGet2BLeg('musicbrainz.artists', { query: 'x' }, s);
  check('musicbrainz 503 = RATE_LIMITED hard stop, one call',
    sr.status === 429 && (await body(sr)).error.code === 'RATE_LIMITED' && s.calls.length === 1);
  const t = fixture(200, [
    { score: 0.9, show: { id: 1, name: 'Show', url: 'https://www.tvmaze.com/shows/1/show',
      genres: ['Drama'], status: 'Running', rating: { average: null },
      network: { name: 'Net', country: { code: 'US' } },
      summary: '<p>Hello <b>world</b></p>', externals: { imdb: 'tt1', thetvdb: 2 } } },
    { score: 0.5, show: { id: 2, name: 'Zero Rated', rating: { average: 0 } } },
  ]);
  const tb = await body(await handleKeylessGet2BLeg('tvmaze.shows', { query: 'Show' }, t));
  check('tvmaze url attribution carried, rating null vs reported 0, HTML stripped',
    tb.data.rows[0].url.includes('tvmaze.com') && tb.data.rows[0].ratingAverage === null
    && tb.data.rows[1].ratingAverage === 0 && tb.data.rows[0].summary === 'Hello world'
    && /CC BY-SA/.test(tb.data.licence));
}
/* Open Food Facts */
{
  const f = fixture(200, { status: 1, product: { code: '12345678', product_name: 'Soup',
    brands: 'Acme', nutriscore_grade: 'c', nova_group: 4,
    allergens_tags: ['en:milk'], nutriments: { 'energy-kcal_100g': 0, sugars_100g: 2.5 } } });
  const b = await body(await handleKeylessGet2BLeg('openfoodfacts.product', { barcode: '12345678' }, f));
  check('openfoodfacts ODbL, reported 0 kcal stays 0, absent salt null',
    b.data.product.energyKcal100g === 0 && b.data.product.salt100g === null
    && /ODbL/.test(b.data.licence) && f.calls[0].url.includes('fields='));
  const g = fixture(200, { status: 0, status_verbose: 'product not found' });
  const gb = await body(await handleKeylessGet2BLeg('openfoodfacts.product', { barcode: '87654321' }, g));
  check('openfoodfacts not-found = NO_DATA null product', gb.data.state === 'NO_DATA' && gb.data.product === null);
  const badF = fixture(200, {});
  const bad = await handleKeylessGet2BLeg('openfoodfacts.product', { barcode: 'abc' }, badF);
  check('openfoodfacts bad barcode refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* BLS / FCC / Census geocoder */
{
  const f = fixture(200, { status: 'REQUEST_SUCCEEDED', Results: { series: [
    { seriesID: 'LNS14000000', data: [
      { year: '2026', period: 'M11', periodName: 'November', value: '4.2', footnotes: [{}] },
      { year: '2026', period: 'M10', periodName: 'October', value: '-' },
      { year: '2026', period: 'M09', periodName: 'September', value: '0' },
    ] },
  ] } });
  const b = await body(await handleKeylessGet2BLeg('bls.series', { seriesId: 'lns14000000' }, f));
  check('bls v1 unregistered URL, suppressed null, reported 0 stays 0',
    f.calls[0].url.includes('publicAPI/v1/timeseries/data/LNS14000000')
    && b.data.rows[0].value === 4.2 && b.data.rows[1].value === null
    && b.data.rows[2].value === 0 && /25 queries\/day/.test(b.data.note));
  const q = fixture(200, { status: 'REQUEST_NOT_PROCESSED',
    message: ['Daily threshold exceeded'] });
  const qr = await handleKeylessGet2BLeg('bls.series', { seriesId: 'LNS14000000' }, q);
  check('bls daily-limit message = RATE_LIMITED hard stop',
    qr.status === 429 && (await body(qr)).error.code === 'RATE_LIMITED' && q.calls.length === 1);
  const g = fixture(200, { Block: { FIPS: '110010062021000' },
    County: { FIPS: '11001', name: 'District of Columbia' },
    State: { FIPS: '11', code: 'DC', name: 'District of Columbia' } });
  const gb = await body(await handleKeylessGet2BLeg('fcc.block', { lat: 38.9, lon: -77.03 }, g));
  check('fcc block/county/state FIPS, censusYear 2020 default',
    gb.data.blockFips === '110010062021000' && gb.data.stateCode === 'DC'
    && gb.data.censusYear === 2020 && g.calls[0].url.includes('geo.fcc.gov/api/census/block/find'));
  const o = fixture(200, { Block: {}, County: {}, State: {} });
  const ob = await body(await handleKeylessGet2BLeg('fcc.block', { lat: 0, lon: 0 }, o));
  check('fcc no match = NO_DATA nulls, never guessed',
    ob.data.state === 'NO_DATA' && ob.data.blockFips === null && ob.data.countyName === null);
  const c = fixture(200, { result: { addressMatches: [
    { matchedAddress: '4600 SILVER HILL RD, WASHINGTON, DC, 20233',
      coordinates: { x: -76.9, y: 38.8 },
      addressComponents: { city: 'WASHINGTON', state: 'DC', zip: '20233' },
      tigerLine: { tigerLineId: '123', side: 'L' } },
  ] } });
  const cb = await body(await handleKeylessGet2BLeg('census.geocode',
    { address: '4600 Silver Hill Rd, Washington, DC 20233' }, c));
  check('census geocode matched coords, benchmark pinned, TIGER note',
    cb.data.rows[0].lat === 38.8 && cb.data.rows[0].lon === -76.9
    && c.calls[0].url.includes('benchmark=Public_AR_Current')
    && /not a rooftop/.test(cb.data.note));
  const n = fixture(200, { result: { addressMatches: [] } });
  const nb = await body(await handleKeylessGet2BLeg('census.geocode', { address: 'Nowhere' }, n));
  check('census geocode empty = NO_MATCH measured', nb.data.state === 'NO_MATCH' && nb.data.count === 0);
}
/* 429 hard stop + validation */
{
  const f = fixture(429, {});
  const r = await handleKeylessGet2BLeg('tvmaze.shows', { query: 'x' }, f);
  check('429 RATE_LIMITED, one upstream call only',
    r.status === 429 && (await body(r)).error.code === 'RATE_LIMITED' && f.calls.length === 1);
  const badF = fixture(200, {});
  const bad = await handleKeylessGet2BLeg('fcc.block', { lat: 999, lon: 0 }, badF);
  check('fcc bad lat refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* Wiring pins + registry + skipped named */
{
  const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
  const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
  check('all 8 actions dispatched + guard-tiered keyless + budgeted',
    KEYLESS_GET2_B_ACTIONS.length === 8
    && KEYLESS_GET2_B_ACTIONS.every((a) => proxy.includes(`"${a}"`)
      && guard.includes(`"${a}": "keyless"`))
    && ['dbpedia', 'musicbrainz', 'openFoodFacts', 'blsPublic', 'fccGeo',
      'censusGeocoder', 'wikidata', 'tvmaze']
      .every((p) => guard.includes(`${p}:`)));
  const out = buildSync({ entryPoints: [`${root}src/api-get2-b-keyless.ts`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
  check('registry clean, skipped named, execution disabled',
    m.apiGet2BProblems().length === 0 && m.API_GET2_B_CAN_EXECUTE === false
    && keylessGet2BCanExecute() === false
    && m.API_GET2_B_LEGS.every((l) => l.state === 'CONNECTION_TESTED' && /2026-12-27/.test(l.probeOwed) && l.fallback)
    && m.API_GET2_B_COUNTS.connectionTested === 8 && m.API_GET2_B_COUNTS.total === 8
    && m.API_GET2_B_SKIPPED.map((s) => s.provider).join()
      === 'REST Countries,Nominatim / USGS water / NOAA / GBIF,BLS API v2 registered tier');
}
console.log(`\n${pass}/${pass + fail} api-get2-b-keyless checks passed`);
process.exit(fail ? 1 : 0);
