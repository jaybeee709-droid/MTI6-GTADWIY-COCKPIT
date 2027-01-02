/* C/E/J/L runtime consumers (Jan 1, 2027): real calls into
 * world-geo-entity / global-source-registry /
 * master-fallback-engine / method-fetchers via lazy dynamic
 * import. Fetch tripwire: no network, no grants, no keys. */
import { readFileSync } from 'node:fs';
import * as r from '../src/an-ceejl-runtime-consumers.ts';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`);
  ok ? pass++ : fail++;
};
let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const NOW = 1_800_000_000_000;

/* unified check: real honesty validators, data stays NO_DATA */
const all = await r.runCeejlRuntimeCheck();
check('all four lanes present C/E/J/L, validators clean, NO_DATA',
  all.lanes.map((x) => x.lane).join('') === 'CEJL' && all.clean
  && all.lanes.every((x) => x.dataState === 'NO_DATA'
    && x.honestyViolations.length === 0));
check('execution disabled', r.CEEJL_RUNTIME_CAN_EXECUTE === false
  && all.canExecute === false);

/* C: empty = NO_DATA; real entity without stages = CATALOG_ONLY;
 * with all PASS stages + fresh = GLOBE_CURRENT; aggregator capped */
check('C empty entity = NO_DATA, not plotted',
  (await r.evaluateGeoEntity(null, undefined, NOW)).state === 'NO_DATA');
const cam = {
  id: 'camera:test-1', kind: 'camera', name: 'Test camera',
  coords: { lat: 40, lon: -74, precision: 'EXACT' },
  source: { sourceId: 'test-dot', provider: 'Test DOT',
    sourceKind: 'PRIMARY_OFFICIAL' },
  verification: 'VERIFIED', observedAtMs: NOW, fetchedAtMs: NOW,
  upstreamStatus: 'OK', simulated: false, staleFlag: false,
};
const noStages = await r.evaluateGeoEntity(cam, undefined, NOW);
check('C no stage records: CATALOG_ONLY + stage-missing named',
  noStages.presentation === 'CATALOG_ONLY' && !noStages.globeEligible
  && noStages.violations.some((v) => v.startsWith('stage-missing:')));
const stages = ['SOURCE', 'VERIFICATION', 'TIMESTAMP',
  'NORMALIZATION', 'WORLD_ENGINE', 'GLOBE']
  .map((stage) => ({ stage, state: 'PASS', atMs: NOW }));
const gated = await r.evaluateGeoEntity(cam, stages, NOW);
check('C all-pass fresh primary entity = GLOBE_CURRENT',
  gated.presentation === 'GLOBE_CURRENT' && gated.globeEligible
  && gated.freshness === 'FRESH');
const agg = await r.evaluateGeoEntity({ ...cam,
  source: { sourceId: 'pocketworld.earth', provider: 'PocketWorld',
    sourceKind: 'AGGREGATOR_SUPPLEMENTARY' },
  verification: 'RECORDED' }, stages, NOW);
check('C aggregator-only capped CATALOG_ONLY',
  agg.presentation === 'CATALOG_ONLY' && !agg.globeEligible);
const batch = await r.evaluateGeoEntities([cam], { 'camera:test-1': stages }, NOW);
check('C batch counts by presentation; empty batch NO_DATA',
  batch.byPresentation.GLOBE_CURRENT === 1
  && (await r.evaluateGeoEntities([], undefined, NOW)).state === 'NO_DATA');

/* E: zero seeded rows = NO_DATA; supplied record validated +
 * derived never LIVE; discovery + hierarchy real calls */
const emptyE = await r.evaluateSourceRecords([], NOW);
check('E empty records = NO_DATA with zero counts',
  emptyE.state === 'NO_DATA' && emptyE.counts.total === 0
  && emptyE.counts.liveClaims === 0);
const record = {
  schemaVersion: 1, id: 'hookup:test.geo',
  provider: { name: 'Test Geo', owner: 'UNKNOWN', sourceKind: 'UNKNOWN' },
  url: { homepage: 'https://example.org', docs: null, apiBase: null },
  coverage: { levels: ['country'], countryCodes: ['UNKNOWN'] },
  apiAvailability: 'API_DOCUMENTED', access: 'UNVERIFIED',
  licence: { name: 'UNKNOWN', url: null, attributionRequired: 'UNKNOWN' },
  freshness: { class: 'NOT_CONNECTED', expectedCadenceMs: null, ttlMs: null },
  priority: { tier: 'P2', rank: 1, fallbackGroup: null, basis: 'test' },
  verification: { state: 'RECORDED', verifiedAtMs: null, evidence: ['test'] },
  state: 'NOT_CONNECTED', stateBasis: 'test record, not connected',
  existingRefs: { hookupRowId: 'test.geo' },
  recordedAtMs: NOW, reviewDueMs: null, execution: 'DISABLED',
};
const evE = await r.evaluateSourceRecords([record], NOW);
check('E record validated, derived NOT_CONNECTED, never LIVE',
  evE.state === 'EVALUATED' && evE.counts.total === 1
  && evE.derived[0].state === 'NOT_CONNECTED'
  && evE.derived[0].mayClaimLive === false);
check('E empty discovery = NO_DATA; blocked candidate named',
  (await r.evaluateDiscoveryCandidates([])).state === 'NO_DATA'
  && (await r.evaluateDiscoveryCandidates([{
    id: 'discovery:x', providerName: 'X', completedSteps: [],
    access: 'KEYLESS', licenceName: 'UNKNOWN', costKnown: true,
    needsSignup: false, needsKey: false, paid: false,
    requiresId: false, requiresCaptchaWall: false, approval: null,
    autoSignup: false, autoKey: false, autoPay: false,
  }])).verdicts[0].state === 'BLOCKED_NAMED_GAP');
check('E hierarchy: empty path NO_DATA, descending path clean',
  (await r.checkHierarchyPath([])).state === 'NO_DATA'
  && (await r.checkHierarchyPath([
    { level: 'country', id: 'country:us' },
    { level: 'city', id: 'city:us-ny-new-york-city' },
  ])).problems.length === 0);

/* J: no request / no candidates = NO_DATA; compatible candidate
 * selected as proposal only; camera substitution refused */
check('J no request = NO_DATA, grants owner-gated',
  (await r.runFallbackSelection(null, [])).state === 'NO_DATA');
const req = { capability: 'weather.current', coverageKey: 'geo:US-OH',
  licenceClass: 'OPEN_ATTRIBUTION', freshnessClass: 'NEAR_LIVE',
  kind: 'data' };
const noCand = await r.runFallbackSelection(req, []);
check('J no candidates = engine NO_DATA, grants DISABLED_OWNER_GATED',
  noCand.state === 'NO_DATA' && noCand.grants === 'DISABLED_OWNER_GATED'
  && noCand.canExecute === false && noCand.problems.length === 0);
const cand = { id: 'leg-a', capability: 'weather.current',
  coverageKey: 'geo:US-OH', licenceClass: 'OPEN_ATTRIBUTION',
  freshnessClass: 'NEAR_LIVE', status: 'WIRED', authReady: true,
  quotaExhausted: false, hardStopped429: false,
  factors: { reliability: 0.9 } };
const sel = await r.runFallbackSelection(req, [cand]);
check('J compatible candidate SELECTED (proposal), validator clean',
  sel.state === 'SELECTED' && sel.outcome.selectedId === 'leg-a'
  && sel.problems.length === 0);
const camReq = { ...req, capability: 'camera.view', kind: 'camera',
  locationId: 'cam-1' };
const camSel = await r.runFallbackSelection(camReq,
  [{ ...cand, capability: 'camera.view', locationId: 'cam-2' }]);
check('J different camera never substituted = NO_DATA',
  camSel.state === 'NO_DATA'
  && camSel.outcome.rejected[0].reasons
    .includes('CAMERA_LOCATION_SUBSTITUTION_FORBIDDEN'));
check('J router seam lookup real; unknown method NO_DATA',
  (await r.routerSeamForMethod('rss')).seam?.id === 'API_ROUTER'
  && (await r.routerSeamForMethod('nope')).state === 'NO_DATA');

/* L: empty = NO_DATA; real parsers; licence gate; 429 hard stop */
check('L empty payload = NO_DATA',
  (await r.parseRuntimePayload('csv', '', { nowMs: NOW })).state === 'NO_DATA');
const rss = await r.parseRuntimePayload('rss-atom',
  '<rss><channel><title>T</title><item><title>A</title>'
  + '<link>https://example.org/a</link></item></channel></rss>',
  { nowMs: NOW });
check('L RSS parsed, display blocked without licence declaration',
  rss.state === 'PARSED' && rss.summary.items === 1
  && rss.displayBlocked === true);
const csv = await r.parseRuntimePayload('csv', 'a,b\n1,2\n3,4\n', {
  source: { licence: 'OPEN_ATTRIBUTION', attribution: 'Test source' },
  dataAtMs: NOW, nowMs: NOW });
check('L CSV parsed, declared licence unblocks display',
  csv.state === 'PARSED' && csv.summary.rows === 2
  && csv.displayBlocked === false);
const geo = await r.parseRuntimePayload('geojson',
  { type: 'FeatureCollection', features: [] }, { nowMs: NOW });
check('L GeoJSON parsed (0 features is a count, not NO_DATA)',
  geo.state === 'PARSED' && geo.summary.features === 0);
check('L fetcher lookup real; unknown NO_DATA',
  (await r.methodFetcherFor('rss')).row?.status === 'SEAM_PARSER_BUILT'
  && (await r.methodFetcherFor('nope')).state === 'NO_DATA');
check('L no injected fetch = NO_DATA, never implicit network',
  (await r.fetchAndParseKeyless('https://example.org/feed', 'rss-atom',
    null, { nowMs: NOW })).state === 'NO_DATA');
let calls = 0;
const fake429 = async () => { calls++;
  return { status: 429, headers: { get: () => null },
    text: async () => '' }; };
const stopped = await r.fetchAndParseKeyless(
  'https://example.org/feed', 'rss-atom', fake429, { nowMs: NOW });
check('L 429 = HARD_STOP_429, exactly one call, no retry',
  stopped.state === 'HARD_STOP_429' && calls === 1);
const fakeOk = async () => ({ status: 200,
  headers: { get: () => 'text/csv' }, text: async () => 'a\n1\n' });
const fetched = await r.fetchAndParseKeyless(
  'https://example.org/data.csv', 'csv', fakeOk, { nowMs: NOW });
check('L injected keyless fetch + parse works',
  fetched.state === 'PARSED' && fetched.verdict.summary.rows === 1);

/* lazy wiring: consumer dynamic-imports, panel dynamic-imports
 * consumer, no static lane-module import in either new file */
const consumer = readFileSync('src/an-ceejl-runtime-consumers.ts', 'utf8');
const panel = readFileSync(
  'src/components/settings/CeejlRuntimePanel.tsx', 'utf8');
check('consumer lazy dynamic-imports all four lane modules',
  ['world-geo-entity', 'global-source-registry',
    'master-fallback-engine', 'method-fetchers']
    .every((m) => consumer.includes(`import('./${m}.ts')`)));
check('panel lazy-loads consumer on tap, no static consumer import',
  panel.includes("import('../../an-ceejl-runtime-consumers')")
  && !/^import .*an-ceejl-runtime-consumers/m.test(panel));
check('no network touched', fetches === 0);

console.log(`an-ceejl-runtime-consumers: ${pass} pass, ${fail} fail`);
if (fail) process.exit(1);
