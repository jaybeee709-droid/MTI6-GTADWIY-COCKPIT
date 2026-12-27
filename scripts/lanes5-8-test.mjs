/* Lanes 5-8 contract test — pure fixtures, no network. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';
const T = await loadBundled('src/lanes5-8-index.ts', 'lanes5-8');
const { check, report } = makeChecks('Lanes 5-8');

check('8 sources, unique ids, all NOT_CONNECTED until dated probe',
  T.LANES5_8_SOURCES.length === 8
  && new Set(T.LANES5_8_SOURCES.map((s) => s.id)).size === 8
  && T.LANES5_8_SOURCES.every((s) => s.status === 'NOT_CONNECTED' && s.probeOwed && s.fallback && s.licence));
check('no key material in endpoints', T.LANES5_8_SOURCES.every((s) => !/api[_-]?key|token=|secret/i.test(s.endpoint)));
const src = ['core','lane5','lane6','lane7','lane8'].map((f) => readFileSync(`src/lanes5-8-${f}.ts`, 'utf8')).join('');
check('no secret/execution surface', !/privateKey|seed phrase|sendTransaction|broadcast/i.test(src));

/* 429 hard stop: chain must not hop to fallback */
let hops = 0;
try {
  await T.tryChain([
    () => T.fetchTextOnce(async () => ({ status: 429, text: async () => '' }), 'https://x.test/'),
    async () => { hops += 1; return 'fallback'; },
  ]);
  check('429 throws', false);
} catch (e) { check('429 hard stop, fallback not tried', e instanceof T.RateLimitStop && hops === 0); }
check('non-200 -> null, chain falls through',
  (await T.tryChain([async () => null, async () => 'ok'])) === 'ok');

/* Lane 5 */
check('fred url + invalid series rejected',
  T.fredCsvUrl('UNRATE', '2020-01-01').includes('fredgraph.csv?id=UNRATE&cosd=2020-01-01')
  && T.fredCsvUrl('x;DROP') === null);
const fred = T.parseFredCsv('observation_date,UNRATE\n2026-10-01,4.1\n2026-11-01,.\n2026-12-01,4.3\n');
check('fred csv: dot = null never 0, latest reported kept',
  fred.series === 'UNRATE' && fred.points[1].value === null && fred.latest.value === 4.3);
check('fred malformed -> null', T.parseFredCsv('nope') === null);
check('sec cik padded + invalid rejected',
  T.secSubmissionsUrl(320193) === 'https://data.sec.gov/submissions/CIK0000320193.json'
  && T.secSubmissionsUrl('') === null);
const sec = T.parseSecSubmissions({ name: 'Example Inc', cik: 320193, filings: { recent: {
  form: ['10-K', '8-K'], filingDate: ['2026-11-01', '2026-12-01'],
  accessionNumber: ['a1', 'a2'], primaryDocument: ['x.htm', 'y.htm'] } } });
check('sec filings zipped', sec.filings.length === 2 && sec.filings[0].form === '10-K' && sec.name === 'Example Inc');
const ag = T.parseUsaSpendingAgencies({ results: [{ agency_name: 'Dept X', toptier_code: '001', budget_authority_amount: 5 }, { agency_name: 'Dept Y' }] });
check('usaspending agencies, missing amount null', ag[0].budgetAuthority === 5 && ag[1].budgetAuthority === null);
const aw = T.parseUsaSpendingAwards({ results: [{ 'Award ID': 'A1', 'Recipient Name': 'Co', 'Award Amount': '12.5' }] });
check('usaspending awards', aw[0].awardId === 'A1' && aw[0].amount === 12.5);

/* Lane 6 */
check('lane6 chain crossref->arxiv->openalex last', T.LANE6_CHAIN.join() === 'crossref-doi,arxiv,openalex');
check('crossref doi url, mailto only when supplied, bad doi rejected',
  T.crossrefDoiUrl('10.1000/xyz123') === 'https://api.crossref.org/works/10.1000%2Fxyz123'
  && !T.crossrefDoiUrl('10.1000/xyz123').includes('mailto')
  && T.crossrefDoiUrl('not-a-doi') === null);
check('crossref doi parse, missing year null',
  T.parseCrossrefDoi({ message: { DOI: '10.1/x', title: ['T'] } }).year === null);
const oa = T.parseOpenAlexWorks({ meta: { count: 3 }, results: [{ doi: 'https://doi.org/10.1/x', title: 'T', publication_year: 2025 }] });
check('openalex parse, citedBy unknown null', oa.reportedTotal === 3 && oa.rows[0].citedBy === null);
const ax = T.parseArxivAtom('<feed><entry><id>http://arxiv.org/abs/2401.1v1</id><title> Paper </title><published>2024-01-01T00:00:00Z</published></entry></feed>');
check('arxiv atom parse labelled preprint', ax.length === 1 && ax[0].preprint === true && ax[0].title === 'Paper');
check('arxiv non-feed -> null', T.parseArxivAtom('<html>') === null);

/* Lane 7 */
check('nyc soda url capped limit, bad dataset rejected',
  T.nycSodaUrl('h9gi-nx95', { limit: 9999 }).includes('%24limit=100')
  && T.nycSodaUrl('bad') === null && T.nycSodaUrl('h9gi-nx95', { orderField: 'x;DROP' }).includes('DROP') === false);
check('nyc datasets exclude already-wired 311/DOT speeds',
  !T.NYC_DATASETS.some((d) => ['erm2-nwe9', 'i4gi-tjb9'].includes(d.id)));
const rows = T.parseSocrataRows([{ crash_date: '2026-01-01', ':id': '9', nested: { a: 1 } }]);
check('socrata rows drop internal, nested null', rows[0].crash_date === '2026-01-01' && !(':id' in rows[0]) && rows[0].nested === null);
const cat = T.parseSocrataCatalog({ results: [{ resource: { id: 'h9gi-nx95', name: 'Crashes' }, metadata: {} }] });
check('catalog licence absent = null, never assumed', cat[0].licence === null);

/* Lane 8 */
const marine = T.parseMarineAggregate({ dataUpdatedTime: '2026-12-27T00:00:00Z', features: [
  { properties: { mmsi: 123, sog: 10, navStat: 0 }, geometry: { coordinates: [24, 60] } },
  { properties: { mmsi: 456, sog: 0, navStat: 5 }, geometry: { coordinates: [25, 60] } },
  { properties: {}, geometry: { coordinates: [0, 0] } },
] });
check('marine aggregate counts, out-of-area flagged',
  marine.vesselCount === 3 && marine.underway === 1 && marine.mooredOrAnchored === 1
  && marine.speedUnknown === 1 && marine.outOfArea === 1);
check('marine mmsi never carried', !JSON.stringify(marine).includes('123'));
check('attribution CC BY present', T.DIGITRAFFIC_ATTRIBUTION.includes('CC BY 4.0'));
report();
