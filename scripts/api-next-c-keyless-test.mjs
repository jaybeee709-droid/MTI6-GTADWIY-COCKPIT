/* API next lane C keyless knowledge/nature legs: fixture-only
 * (no network). Normalization, absent=null, privacy drops,
 * 429 hard stop (one call, no fallback hop), validation before
 * upstream, wiring pins, dated CONNECTION_TESTED / Semantic
 * Scholar RATE_LIMITED 429 honesty (2026-12-27 ~09:25 EST),
 * ReliefWeb skipped (pre-approved appname), execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { handleKeylessKnowledgeLeg, KEYLESS_KNOWLEDGE_ACTIONS, keylessKnowledgeCanExecute }
  from '../netlify/functions/mti6-proxy-keyless-knowledge.mjs';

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

/* EONET: polygon lat/lon null, magnitude absent null */
{
  const f = fixture(200, { events: [
    { id: 'E1', title: 'Fire', closed: null,
      categories: [{ title: 'Wildfires' }], sources: [{ id: 'IRWIN' }],
      geometry: [{ date: '2026-12-20T00:00:00Z', type: 'Point', coordinates: [-110, 40], magnitudeValue: 500, magnitudeUnit: 'acres' }] },
    { id: 'E2', title: 'Storm', categories: [], sources: [],
      geometry: [{ date: '2026-12-21T00:00:00Z', type: 'Polygon', coordinates: [[[0, 0]]] }] },
  ] });
  const r = await handleKeylessKnowledgeLeg('nasa.eonet', { limit: 5 }, f);
  const b = await body(r);
  check('eonet ok CONNECTION_TESTED dated, polygon lat/lon null, closed null',
    r.status === 200 && b.data.connection === 'CONNECTION_TESTED'
    && b.data.connectionTested === '2026-12-27'
    && b.data.execution === 'DISABLED' && b.data.events[0].lat === 40
    && b.data.events[1].lat === null && b.data.events[1].magnitudeValue === null
    && b.data.events[0].closed === null
    && f.calls[0].url.startsWith('https://eonet.gsfc.nasa.gov/api/v3/events?status=open'));
  const badF = fixture(200, {});
  const bad = await handleKeylessKnowledgeLeg('nasa.eonet', { status: 'live' }, badF);
  check('eonet bad status refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* GBIF / iNaturalist privacy drops */
{
  const f = fixture(200, { count: 42, results: [{ key: 1, scientificName: 'Quercus alba',
    eventDate: '2024-05-01', basisOfRecord: 'HUMAN_OBSERVATION', datasetKey: 'd1',
    license: 'CC BY 4.0', decimalLatitude: 40.1, recordedBy: 'SECRET-PERSON' }] });
  const b = await body(await handleKeylessKnowledgeLeg('gbif.occurrences', { lat: 40, lon: -74 }, f));
  check('gbif count+licence carried, coords/recorder dropped',
    b.data.reportedCount === 42 && b.data.rows[0].licence === 'CC BY 4.0'
    && b.data.licence === null && !JSON.stringify(b).includes('SECRET-PERSON')
    && !JSON.stringify(b).includes('40.1'));
  const g = fixture(200, { total_results: 7, results: [{ id: 9, observed_on: '2026-12-01',
    quality_grade: 'research', license_code: 'cc-by-nc',
    taxon: { name: 'Apis mellifera', preferred_common_name: 'Honey Bee' },
    user: { login: 'SECRET-USER' }, geojson: { coordinates: [-74, 40] } }] });
  const ib = await body(await handleKeylessKnowledgeLeg('inaturalist.observations',
    { lat: 40, lon: -74, qualityGrade: 'research' }, g));
  check('inat licence code carried, observer/coords dropped',
    ib.data.reportedTotal === 7 && ib.data.rows[0].licenceCode === 'cc-by-nc'
    && !JSON.stringify(ib).includes('SECRET-USER'));
  const badF = fixture(200, {});
  const bad = await handleKeylessKnowledgeLeg('gbif.occurrences', { lat: 999, lon: 0 }, badF);
  check('gbif bad point refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* Open Library / Archive */
{
  const f = fixture(200, { numFound: 3, docs: [{ key: '/works/OL1', title: 'T',
    author_name: ['A'], first_publish_year: null, edition_count: 2 }] });
  const b = await body(await handleKeylessKnowledgeLeg('openlibrary.search', { query: 'trees' }, f));
  check('openlibrary null year stays null', b.data.rows[0].firstPublishYear === null
    && b.data.reportedTotal === 3 && b.data.licence === null);
  const g = fixture(200, { response: { numFound: 5, docs: [{ identifier: 'item1',
    title: 'Old Book', mediatype: 'texts' }] } });
  const ab = await body(await handleKeylessKnowledgeLeg('archive.search',
    { query: 'trees', mediaType: 'texts' }, g));
  check('archive metadata only, licenceUrl/date null=UNKNOWN',
    ab.data.rows[0].licenceUrl === null && ab.data.rows[0].date === null
    && decodeURIComponent(g.calls[0].url).includes('mediatype:(texts)'));
}
/* Europe PMC / PubMed / Semantic Scholar */
{
  const f = fixture(200, { hitCount: 11, resultList: { result: [{ id: '123', source: 'MED',
    title: 'Paper', journalTitle: 'J', pubYear: '2025', citedByCount: null,
    isOpenAccess: 'Y', doi: '10.1/x', authorString: 'SECRET-AUTHOR' }] } });
  const b = await body(await handleKeylessKnowledgeLeg('europepmc.search', { query: 'trees' }, f));
  check('europepmc citedBy null, authors dropped',
    b.data.rows[0].citedByCount === null && !JSON.stringify(b).includes('SECRET-AUTHOR'));
  const g = fixture(200, { esearchresult: { count: '99', idlist: ['111', '222', 'bad'] } });
  const pb = await body(await handleKeylessKnowledgeLeg('pubmed.search', { query: 'trees' }, g));
  check('pubmed ids filtered, count numeric, tool sent no email',
    pb.data.reportedTotal === 99 && pb.data.ids.join() === '111,222'
    && g.calls[0].url.includes('tool=mti6-gtadwiy-cockpit')
    && !g.calls[0].url.includes('email='));
  const h = fixture(200, { total: 4, data: [{ paperId: 'p1', title: 'P', year: null,
    citationCount: 0, externalIds: { DOI: '10.2/y' }, venue: 'V', publicationTypes: ['JournalArticle'] }] });
  const sb = await body(await handleKeylessKnowledgeLeg('semanticscholar.search', { query: 'trees' }, h));
  check('semanticscholar year null, citedBy 0 is reported 0 (not absent); success stays RATE_LIMITED_DATED, never retro-tested',
    sb.data.rows[0].year === null && sb.data.rows[0].citedByCount === 0
    && sb.data.rows[0].doi === '10.2/y'
    && sb.data.connection === 'RATE_LIMITED_DATED'
    && sb.data.rateLimitedAt === '2026-12-27');
  const badF = fixture(200, {});
  const bad = await handleKeylessKnowledgeLeg('pubmed.search', { query: '  ' }, badF);
  check('empty query refused before upstream', bad.status === 400 && badF.calls.length === 0);
}
/* 429 hard stop + 500 */
{
  const f = fixture(429, {});
  const r = await handleKeylessKnowledgeLeg('semanticscholar.search', { query: 'trees' }, f);
  const b = await body(r);
  check('429 RATE_LIMITED, one upstream call only',
    r.status === 429 && b.error.code === 'RATE_LIMITED' && f.calls.length === 1);
  const f2 = fixture(500, {});
  const r2 = await handleKeylessKnowledgeLeg('nasa.eonet', {}, f2);
  check('upstream 500 -> UPSTREAM_ERROR NO_DATA', r2.status === 502 && f2.calls.length === 1);
}
/* Wiring pins + registry + ReliefWeb skip */
{
  const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
  const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
  check('all 8 actions dispatched + guard-tiered keyless + budgeted',
    KEYLESS_KNOWLEDGE_ACTIONS.length === 8
    && KEYLESS_KNOWLEDGE_ACTIONS.every((a) => proxy.includes(`"${a}"`)
      && guard.includes(`"${a}": "keyless"`))
    && ['nasaEonet', 'gbif', 'inaturalist', 'openLibrary', 'internetArchive', 'europePmc', 'pubmed', 'semanticScholar']
      .every((p) => guard.includes(`${p}:`)));
  const out = buildSync({ entryPoints: [`${root}src/api-next-c-keyless.ts`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
  check('registry clean, ReliefWeb skipped named, execution disabled',
    m.apiNextCProblems().length === 0 && m.API_NEXT_C_CAN_EXECUTE === false
    && keylessKnowledgeCanExecute() === false
    && m.API_NEXT_C_COUNTS.total === 8
    && m.API_NEXT_C_COUNTS.connectionTested === 7
    && m.API_NEXT_C_COUNTS.rateLimited === 1
    && m.API_NEXT_C_COUNTS.connectionTested + m.API_NEXT_C_COUNTS.rateLimited === 8
    && m.API_NEXT_C_TESTED_AT === '2026-12-27'
    && m.API_NEXT_C_LEGS.filter((l) => l.state === 'CONNECTION_TESTED').length === 7
    && m.API_NEXT_C_LEGS.find((l) => l.action === 'semanticscholar.search').state === 'RATE_LIMITED'
    && m.API_NEXT_C_SKIPPED[0].provider === 'ReliefWeb'
    && /appname/.test(m.API_NEXT_C_SKIPPED[0].reason));
}
console.log(`\n${pass}/${pass + fail} api-next-c-keyless checks passed`);
process.exit(fail ? 1 : 0);
