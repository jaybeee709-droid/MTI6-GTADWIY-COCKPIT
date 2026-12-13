/* API Tier 4 (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero, pageview window
 * summing only reported days, iNaturalist observer/coordinate
 * dropping, Open Food Facts grade non-carriage + answered-not-found,
 * documented exclusions, and that Tier 4 is mounted in ApiTierPanel
 * (24 governed keyless providers total across tiers 1-4). */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier4.ts', 'live-data-tier4');
const { check, report } = makeChecks('API Tier 4');

/* --- registry / cost-class honesty --- */
check('6 Tier 4 providers registered', T.TIER4_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER4_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 evidence',
  T.TIER4_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200')));
check('no credential required anywhere',
  T.TIER4_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER4_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER4_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
const src = readFileSync('src/live-data-tier4.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('exclusions documented (OpenAlex budget, USGS Water timeout, Europe PMC flaky)',
  src.includes('OpenAlex') && src.includes('USGS Water') && src.includes('Europe PMC'));
check('barrel re-exports Tier 4 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier4'"));

/* --- panel mount --- */
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 4 fetcher',
  ['fetchCrossrefWorks', 'fetchWikipediaPageviews', 'fetchINaturalistNear',
   'fetchOpenFoodFactsProduct', 'fetchInternetArchiveSearch', 'fetchOpenLibrarySearch']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1+2+3+4 providers',
  panel.includes('TIER1_PROVIDERS.length + TIER2_PROVIDERS.length + TIER3_PROVIDERS.length + TIER4_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- Crossref --- */
const cr = T.parseCrossrefWorks('bitcoin', { status: 'ok', message: {
  'total-results': 10581,
  items: [
    { DOI: '10.3998/mpub.14417819.cmp.87', title: ['Bitcoin'] },
    { DOI: '10.1007/x', title: ['A paper'], published: { 'date-parts': [[2025, 3]] },
      'container-title': ['Journal of Examples'] },
  ],
} });
check('crossref parses total + rows', cr.reportedTotal === 10581 && cr.rows[0].doi === '10.3998/mpub.14417819.cmp.87');
check('crossref missing year null, never 0; reported year kept',
  cr.rows[0].year === null && cr.rows[1].year === 2025 && cr.rows[1].containerTitle === 'Journal of Examples');
check('crossref answered-empty is a value', (() => {
  const empty = T.parseCrossrefWorks('zzzz', { message: { 'total-results': 0, items: [] } });
  return empty !== null && empty.reportedTotal === 0 && empty.rows.length === 0;
})());
check('crossref malformed -> null', T.parseCrossrefWorks('x', null) === null && T.parseCrossrefWorks('x', {}) === null);

/* --- Wikimedia pageviews: only reported days summed --- */
const pv = T.parsePageviews('Bitcoin', { items: [
  { project: 'en.wikipedia', article: 'Bitcoin', timestamp: '2026120100', views: 104421 },
  { project: 'en.wikipedia', article: 'Bitcoin', timestamp: '2026120200', views: 71826 },
  { project: 'en.wikipedia', article: 'Bitcoin', timestamp: '2026120300' },
] });
check('pageviews sums reported days only, unreported day not zero-counted',
  pv.daysReported === 2 && pv.windowViews === 104421 + 71826);
check('pageviews latest reported day + views', pv.latestDay === '2026120200' && pv.latestDayViews === 71826);
check('pageviews true 0 views kept as reported day', (() => {
  const z = T.parsePageviews('X', { items: [{ timestamp: '2026120100', views: 0 }] });
  return z !== null && z.daysReported === 1 && z.windowViews === 0;
})());
check('pageviews no reported days / malformed -> null',
  T.parsePageviews('X', { items: [] }) === null && T.parsePageviews('X', null) === null);

/* --- iNaturalist: observer + coordinates dropped --- */
const inat = T.parseINaturalistNear({ total_results: 265382, results: [
  { id: 419903599, observed_on: '2026-12-12', quality_grade: 'casual',
    taxon: { name: 'Mimus polyglottos', preferred_common_name: 'Northern Mockingbird' },
    user: { login: 'some_observer' }, geojson: { coordinates: [-74.006, 40.7128] },
    location: '40.7128,-74.006' },
] });
check('inat parses total + taxon + date + grade',
  inat.reportedTotal === 265382 && inat.rows[0].taxonName === 'Mimus polyglottos'
  && inat.rows[0].observedOn === '2026-12-12' && inat.rows[0].qualityGrade === 'casual');
check('inat observer identity + coordinates not carried',
  !JSON.stringify(inat).includes('some_observer') && !JSON.stringify(inat).includes('40.7128'));
check('inat answered-empty is a value', (() => {
  const empty = T.parseINaturalistNear({ total_results: 0, results: [] });
  return empty !== null && empty.reportedTotal === 0 && empty.rows.length === 0;
})());
check('inat malformed -> null', T.parseINaturalistNear(null) === null && T.parseINaturalistNear({}) === null);

/* --- Open Food Facts: no grades, answered-not-found is a value --- */
const food = T.parseFoodProduct('3017620422003', { code: '3017620422003', status: 1,
  product: { product_name: 'Nutella', brands: 'Ferrero, Nutella', quantity: '400 g e',
    nutriscore_grade: 'e', nova_group: 4 } });
check('off parses name/brands/quantity', food.found === true && food.productName === 'Nutella' && food.quantity === '400 g e');
check('off source grades not carried',
  !('nutriscoreGrade' in food) && !('novaGroup' in food) && !JSON.stringify(food).includes('nutriscore'));
check('off answered-not-found is a value with nulls', (() => {
  const nf = T.parseFoodProduct('00000000', { status: 0, status_verbose: 'product not found' });
  return nf !== null && nf.found === false && nf.productName === null;
})());
check('off malformed -> null', T.parseFoodProduct('x', null) === null && T.parseFoodProduct('x', {}) === null);

/* --- Internet Archive + Open Library --- */
const ia = T.parseArchiveSearch('bitcoin', { response: { numFound: 56598, docs: [
  { identifier: 'fastmoney010219', title: "CNBC's Fast Money January 2019" },
] } });
check('archive parses total + rows', ia.reportedTotal === 56598 && ia.rows[0].identifier === 'fastmoney010219');
check('archive malformed -> null', T.parseArchiveSearch('x', {}) === null);
const ol = T.parseOpenLibrarySearch('bitcoin', { numFound: 3203, docs: [
  { title: 'The Bitcoin Standard', author_name: ['Saifedean Ammous'], first_publish_year: 2018 },
  { title: 'Anonymous work' },
] });
check('openlibrary parses total + rows', ol.reportedTotal === 3203 && ol.rows[0].firstAuthor === 'Saifedean Ammous' && ol.rows[0].firstPublishYear === 2018);
check('openlibrary missing author/year null, never 0',
  ol.rows[1].firstAuthor === null && ol.rows[1].firstPublishYear === null);
check('openlibrary malformed -> null', T.parseOpenLibrarySearch('x', null) === null);

process.exit(report() ? 0 : 1);
