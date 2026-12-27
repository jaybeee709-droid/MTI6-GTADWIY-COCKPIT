/* API lane B keyless DB legs: fixture-only (no network).
 * Normalization, absent=null, 429 hard stop (one call, no
 * fallback hop), validation before upstream, wiring pins,
 * CONNECTION_TESTED 2026-12-27 honesty, execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { handleKeylessDbLeg, KEYLESS_DB_ACTIONS, keylessDbCanExecute }
  from '../netlify/functions/mti6-proxy-keylessdb.mjs';

let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;

const resp = (status, body, isText = false) => ({
  ok: status >= 200 && status < 300, status,
  headers: { get: () => null },
  json: async () => body, text: async () => (isText ? body : JSON.stringify(body)),
});
function fixture(status, body, isText) {
  const calls = [];
  const fn = async (url, init) => { calls.push({ url, init }); return resp(status, body, isText); };
  fn.calls = calls; return fn;
}
const body = async (r) => r.json();

/* EDGAR */
{
  const f = fixture(200, { name: 'Apple Inc.', tickers: ['AAPL'], exchanges: ['Nasdaq'],
    sicDescription: 'Electronic Computers',
    filings: { recent: { accessionNumber: ['0001-26-000001'], form: ['10-K'],
      filingDate: ['2026-11-01'], reportDate: [''], primaryDocument: ['a.htm'] } } });
  const r = await handleKeylessDbLeg('edgar.submissions', { cik: 320193, limit: 5 }, f);
  const b = await body(r);
  check('edgar fixture ok, CONNECTION_TESTED dated, empty reportDate null',
    r.status === 200 && b.data.connection === 'CONNECTION_TESTED'
    && b.data.connectionTested === '2026-12-27'
    && b.data.execution === 'DISABLED' && b.data.filings[0].reportDate === null
    && b.data.cik === '0000320193'
    && f.calls[0].url === 'https://data.sec.gov/submissions/CIK0000320193.json'
    && /MTI6/.test(f.calls[0].init.headers['User-Agent']));
  const badF = fixture(200, {});
  const bad = await handleKeylessDbLeg('edgar.submissions', { cik: 'x' }, badF);
  check('edgar invalid cik refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* USAspending */
{
  const f = fixture(200, { results: [{ 'Award ID': 'A1', 'Recipient Name': 'Acme',
    'Award Amount': null, 'Awarding Agency': 'DOD', 'Start Date': '2026-10-01',
    'End Date': null, 'Award Type': 'DEFINITIVE CONTRACT', generated_internal_id: 'g1' }],
    page_metadata: { hasNext: false } });
  const r = await handleKeylessDbLeg('usaspending.awards',
    { group: 'contracts', startDate: '2026-10-01', endDate: '2026-12-01' }, f);
  const b = await body(r);
  check('usaspending null amount stays null (never $0), POST bounded',
    r.status === 200 && b.data.awards[0].amount === null && b.data.hasNext === false
    && f.calls[0].init.method === 'POST');
  const badF = fixture(200, {});
  const bad = await handleKeylessDbLeg('usaspending.awards', { group: 'contracts' }, badF);
  check('usaspending unbounded window refused', bad.status === 400 && badF.calls.length === 0);
}
/* NYC Socrata */
{
  const f = fixture(200, [{ crash_date: '2026-12-23', borough: 'QUEENS',
    number_of_persons_injured: '0', location: { latitude: '1' } }]);
  const r = await handleKeylessDbLeg('nyc.socrata',
    { dataset: 'h9gi-nx95', limit: 2, where: [{ field: 'borough', op: '=', value: "O'NEIL" }] }, f);
  const b = await body(r);
  check('nyc rows scalar-only, licence null=HOLD, where escaped',
    r.status === 200 && b.data.licence === null && b.data.rows[0].location === null
    && decodeURIComponent(f.calls[0].url).includes("borough+=+'O''NEIL'")
    && decodeURIComponent(f.calls[0].url).includes('$limit=2'));
  const badF = fixture(200, []);
  const bad = await handleKeylessDbLeg('nyc.socrata', { dataset: 'h9gi-nx95', where: 'raw soql' }, badF);
  check('nyc raw SoQL refused', bad.status === 400 && badF.calls.length === 0);
}
/* Digitraffic */
{
  const f = fixture(200, { portCalls: [
    { portToVisit: 'FIHEL', eta: '2026-12-28', vesselName: 'SECRET-NAME', mmsi: 123 },
    { portToVisit: 'FIHEL' }] });
  const r = await handleKeylessDbLeg('digitraffic.marine', { endpoint: 'port-calls' }, f);
  const b = await body(r);
  check('digitraffic aggregate only, identifiers dropped, gzip+user headers',
    r.status === 200 && b.data.summary.total === 2 && b.data.summary.byPort.FIHEL === 2
    && b.data.summary.etaUnknown === 1
    && !JSON.stringify(b).includes('SECRET-NAME')
    && f.calls[0].init.headers['Digitraffic-User'] === 'MTI6-GTADWIY-COCKPIT'
    && f.calls[0].init.headers['Accept-Encoding'] === 'gzip'
    && /CC BY 4.0/.test(b.data.attribution));
}
/* Scholarly */
{
  const f = fixture(200, { message: { DOI: '10.1038/NATURE12373', title: ['T'],
    type: 'journal-article', author: [{ given: 'G.', family: 'Kucsko' }],
    'container-title': ['Nature'], 'is-referenced-by-count': 1893,
    published: { 'date-parts': [[2013, 7, 31]] } } });
  const b = await body(await handleKeylessDbLeg('crossref.work', { doi: '10.1038/nature12373' }, f));
  check('crossref retracted null=UNKNOWN, cited-by provider-only',
    b.data.retracted === null && b.data.citedBy === 1893 && b.data.year === 2013);
  const ax = fixture(200, `<feed><entry><id>http://arxiv.org/abs/1706.03762v7</id>
    <title>Attention</title><published>2017-06-12T00:00:00Z</published>
    <author><name>A. Vaswani</name></author><category term="cs.CL"/></entry></feed>`, true);
  const ab = await body(await handleKeylessDbLeg('arxiv.search', { id: '1706.03762' }, ax));
  check('arxiv preprint labelled, citedBy null',
    ab.data.results[0].preprint === true && ab.data.results[0].citedBy === null
    && ab.data.results[0].arxivId === '1706.03762');
  const oa = fixture(200, { id: 'https://openalex.org/W1', doi: 'https://doi.org/10.1/x',
    title: 'T', publication_year: 2013, type: 'article', cited_by_count: 2267,
    is_retracted: false, authorships: [{ author: { display_name: 'G K' } }],
    primary_location: { source: { display_name: 'Nature' } }, ids: {} });
  const ob = await body(await handleKeylessDbLeg('openalex.work', { doi: '10.1038/nature12373' }, oa));
  check('openalex normalized, arxivId null when absent',
    ob.data.citedBy === 2267 && ob.data.arxivId === null && ob.data.retracted === false);
}
/* FRED CSV */
{
  const f = fixture(200, 'observation_date,GDP\n2024-01-01,100.5\n2024-04-01,.\n', true);
  const b = await body(await handleKeylessDbLeg('fred.csv', { seriesId: 'GDP' }, f));
  check('fred.csv "." -> null never zero, licence null',
    b.data.points[0].value === 100.5 && b.data.points[1].value === null
    && b.data.licence === null);
}
/* 429 hard stop: exactly one call, no fallback hop */
{
  const f = fixture(429, {});
  const r = await handleKeylessDbLeg('openalex.work', { doi: '10.1038/nature12373' }, f);
  const b = await body(r);
  check('429 RATE_LIMITED, one upstream call only',
    r.status === 429 && b.error.code === 'RATE_LIMITED' && f.calls.length === 1);
  const f2 = fixture(500, {});
  const r2 = await handleKeylessDbLeg('fred.csv', { seriesId: 'GDP' }, f2);
  check('upstream 500 -> UPSTREAM_ERROR NO_DATA', r2.status === 502 && f2.calls.length === 1);
}
/* Wiring pins */
{
  const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
  const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
  check('all 8 actions dispatched + guard-tiered keyless + budgeted',
    KEYLESS_DB_ACTIONS.length === 8
    && KEYLESS_DB_ACTIONS.every((a) => proxy.includes(`"${a}"`)
      && guard.includes(`"${a}": "keyless"`))
    && ['secEdgar', 'usaspending', 'nycSocrata', 'digitraffic', 'crossref', 'arxiv', 'openalex', 'fredCsv']
      .every((p) => guard.includes(`${p}:`)));
  const out = buildSync({ entryPoints: [`${root}src/api-lane-b-keyless-db.ts`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
  check('registry validator clean, execution disabled',
    m.apiLaneBProblems().length === 0 && m.API_LANE_B_CAN_EXECUTE === false
    && keylessDbCanExecute() === false
    && m.API_LANE_B_LEGS.every((l) => l.state === 'CONNECTION_TESTED')
    && m.API_LANE_B_TESTED_AT === '2026-12-27');
}
console.log(`\n${pass}/${pass + fail} api-lane-b-keyless-db checks passed`);
process.exit(fail ? 1 : 0);
