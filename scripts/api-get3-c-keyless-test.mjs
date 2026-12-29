/* Get3-C keyless legs (2026-12-29): fixture tests, NO network.
 * Handler shapes, validation, 429/402 hard stop with Retry-After
 * carried, 404, shape mismatch, absent=null, OpenF1 historical
 * cap, Open Targets caller-GraphQL rejection, JSONPlaceholder
 * TEST_ONLY, registry honesty, guard tiers/budgets/providers. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { handleKeylessGet3CLeg, KEYLESS_GET3_C_ACTIONS, keylessGet3CCanExecute }
  from '../netlify/functions/mti6-proxy-keyless-get3c.mjs';
import { ACTION_TIERS, ACTION_PROVIDER, PROVIDER_BUDGETS }
  from '../netlify/functions/mti6-proxy-guard.mjs';
import { parseRetryAfterMs } from '../netlify/functions/mti6-proxy-shared.mjs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const body = async (res) => ({ status: res.status, json: await res.json() });
const okFetch = (data, isText = false) => async () => ({
  ok: true, status: 200, headers: { get: () => null },
  json: async () => data, text: async () => (isText ? data : JSON.stringify(data)),
});
const errFetch = (status, retryAfter = null) => async () => ({
  ok: false, status, headers: { get: (h) => (h === 'retry-after' ? retryAfter : null) },
  json: async () => ({}), text: async () => '',
});

check('14 actions, execution disabled', KEYLESS_GET3_C_ACTIONS.length === 14
  && keylessGet3CCanExecute() === false);
check('guard: all 14 keyless tier + provider budget present',
  KEYLESS_GET3_C_ACTIONS.every((a) => ACTION_TIERS[a] === 'keyless'
    && ACTION_PROVIDER[a] && PROVIDER_BUDGETS[ACTION_PROVIDER[a]]?.perDay > 0));
check('launchlibrary budget tight (20/day), jsonplaceholder test budget 20/day',
  PROVIDER_BUDGETS.launchLibrary.perDay === 20
  && PROVIDER_BUDGETS.jsonPlaceholderTest.perDay === 20);
check('Retry-After HTTP-date parses (dispatcher circuit fix)',
  parseRetryAfterMs('Wed, 31 Dec 2026 00:00:00 GMT', Date.parse('2026-12-30T00:00:00Z')) === 86400000
  && parseRetryAfterMs('120') === 120000 && parseRetryAfterMs('junk') === null);

const cases = [
  ['ecb.fxRate', { currency: 'USD', startPeriod: '2026-12-22', endPeriod: '2026-12-29' },
    { structure: { dimensions: { observation: [{ id: 'TIME_PERIOD', values: [{ id: '2026-12-22' }, { id: '2026-12-23' }] }] } },
      dataSets: [{ series: { '0:0:0:0:0': { observations: { 0: [1.069], 1: [null] } } } }] },
    (d) => d.rows[0].rate === 1.069 && d.rows[1].rate === null && d.base === 'EUR'],
  ['boe.series', { seriesCode: 'XUDLUSS', from: '2026-12-22', to: '2026-12-29' },
    'DATE,XUDLUSS\n22 Dec 2026,1.2793\n23 Dec 2026,\n',
    (d) => d.rows[0].value === 1.2793 && d.rows[1].value === null, true],
  ['launchlibrary.upcoming', { limit: 1 },
    { count: 483, results: [{ id: 'x', name: 'Falcon 9', net: '2026-12-30T00:00:00Z',
      status: { name: 'Go' }, launch_service_provider: { name: 'SpaceX' },
      pad: { location: { name: 'Cape' } } }] },
    (d) => d.reportedTotal === 483 && d.rows[0].provider === 'SpaceX'],
  ['openf1.sessions', { year: 2024, sessionName: 'Race' },
    [{ session_key: 9472, meeting_key: 1, circuit_short_name: 'Sakhir',
      country_name: 'Bahrain', date_start: '2024-03-02T15:00:00', year: 2024 }],
    (d) => d.rows[0].sessionKey === 9472],
  ['jolpica.results', { season: 2024, round: 1, limit: 1 },
    { MRData: { RaceTable: { Races: [{ raceName: 'Bahrain GP',
      Circuit: { circuitName: 'Sakhir' }, Results: [{ position: '1',
        Driver: { givenName: 'Max', familyName: 'Verstappen' },
        Constructor: { name: 'Red Bull' }, status: 'Finished' }] }] } } },
    (d) => d.rows[0].driver === 'Max Verstappen' && d.rows[0].points === null],
  ['worms.taxon', { name: 'Abra alba' },
    [{ AphiaID: 141433, scientificname: 'Abra alba', authority: 'W. Wood',
      status: 'accepted', rank: 'Species', valid_name: 'Abra alba' }],
    (d) => d.rows[0].aphiaId === 141433],
  ['chembl.molecule', { chemblId: 'CHEMBL25' },
    { molecule_chembl_id: 'CHEMBL25', pref_name: 'ASPIRIN', max_phase: 4,
      first_approval: 1950, molecule_type: 'Small molecule', atc_classifications: ['B01AC06'] },
    (d) => d.prefName === 'ASPIRIN' && d.atc[0] === 'B01AC06'],
  ['rcsb.entry', { pdbId: '4hhb' },
    { struct: { title: 'Haemoglobin' }, exptl: [{ method: 'X-RAY DIFFRACTION' }],
      rcsb_entry_info: { resolution_combined: [1.74] },
      rcsb_accession_info: { deposit_date: '1984-03-07' },
      citation: [{ rcsb_authors: ['Fermi, G.', 'Perutz, M.F.'] }] },
    (d) => d.pdbId === '4HHB' && d.resolution === 1.74 && d.authors.length === 2],
  ['alphafold.prediction', { uniprotId: 'P69905' },
    [{ modelEntityId: 'AF-P69905-F1', globalMetricValue: 98.06,
      fractionPlddtVeryHigh: 0.9, modelCreatedDate: '2025-01-01',
      pdbUrl: 'https://alphafold.ebi.ac.uk/files/AF-P69905-F1-model_v4.pdb' }],
    (d) => d.globalMetric === 98.06 && /PREDICTED/.test(d.note)],
  ['opentargets.target', { ensemblId: 'ENSG00000157764' },
    { data: { target: { id: 'ENSG00000157764', approvedSymbol: 'BRAF',
      approvedName: 'B-Raf proto-oncogene', biotype: 'protein_coding' } } },
    (d) => d.approvedSymbol === 'BRAF'],
  ['checklistbank.datasets', { limit: 1 },
    { total: 65723, result: [{ key: 1, title: 'Catalogue', alias: 'COL',
      size: 100, modified: '2026-01-01' }] },
    (d) => d.reportedTotal === 65723 && d.rows[0].licence === null],
  ['librivox.audiobooks', { limit: 1 },
    { books: [{ id: 47, title: 'Pride and Prejudice',
      authors: [{ first_name: 'Jane', last_name: 'Austen' }],
      language: 'English', totaltime: '11:35:26',
      url_librivox: 'https://librivox.org/pride', description: '<p>Novel</p>' }] },
    (d) => d.rows[0].authors[0] === 'Jane Austen' && d.rows[0].description === 'Novel'],
  ['poetrydb.poem', { title: 'Ozymandias' },
    [{ title: 'Ozymandias', author: 'Percy Bysshe Shelley', linecount: '14',
      lines: ['I met a traveller'] }],
    (d) => d.rows[0].lineCount === 14 && d.licence === null],
];
for (const [action, payload, fixture, verify, isText] of cases) {
  const r = await body(await handleKeylessGet3CLeg(action, payload, okFetch(fixture, isText)));
  check(`${action} ok shape, CONFIGURED_UNTESTED, execution DISABLED`,
    r.status === 200 && r.json.ok === true
    && r.json.data.connection === 'CONFIGURED_UNTESTED'
    && r.json.data.execution === 'DISABLED' && verify(r.json.data),
    JSON.stringify(r.json).slice(0, 200));
}
const jp = await body(await handleKeylessGet3CLeg('jsonplaceholder.post', { id: 1 },
  okFetch({ id: 1, userId: 1, title: 'fake', body: 'fake body' })));
check('jsonplaceholder TEST_ONLY, testOnly flag, never promoted',
  jp.json.data.connection === 'TEST_ONLY' && jp.json.data.testOnly === true);

/* validation + hard stops */
const invalid = [
  ['ecb.fxRate', { currency: 'XXX', startPeriod: '2026-12-22', endPeriod: '2026-12-29' }],
  ['ecb.fxRate', { currency: 'USD', startPeriod: '2026-01-01', endPeriod: '2026-12-29' }],
  ['boe.series', { seriesCode: 'x!', from: '2026-12-22', to: '2026-12-29' }],
  ['launchlibrary.upcoming', { limit: 99 }],
  ['openf1.sessions', { year: 2026, sessionName: 'Race' }],
  ['openf1.sessions', { year: 2024, sessionName: 'Live' }],
  ['jolpica.results', { season: 2026, round: 1 }],
  ['worms.taxon', { name: 'x' }],
  ['chembl.molecule', { chemblId: 'ASPIRIN' }],
  ['rcsb.entry', { pdbId: 'TOOLONG' }],
  ['alphafold.prediction', { uniprotId: 'bad!' }],
  ['opentargets.target', { ensemblId: 'ENSG00000157764', query: '{target{id}}' }],
  ['checklistbank.datasets', { limit: 0 }],
  ['librivox.audiobooks', { limit: 1, offset: -1 }],
  ['poetrydb.poem', { title: 'x' }],
  ['jsonplaceholder.post', { id: 101 }],
  ['ecb.fxRate', { currency: 'USD', startPeriod: '2026-12-22', endPeriod: '2026-12-29', extra: 1 }],
];
for (const [action, payload] of invalid) {
  let called = false;
  const r = await body(await handleKeylessGet3CLeg(action, payload,
    async () => { called = true; throw new Error('must not fetch'); }));
  check(`${action} invalid rejected pre-fetch`, r.status === 400 && !called);
}
for (const [status, code] of [[429, 'RATE_LIMITED'], [402, 'QUOTA'], [404, 'NOT_FOUND'], [500, 'UPSTREAM_ERROR']]) {
  const r = await body(await handleKeylessGet3CLeg('worms.taxon', { name: 'Abra alba' },
    errFetch(status, status === 429 ? 'Wed, 31 Dec 2026 00:00:00 GMT' : null)));
  check(`upstream ${status} -> ${code}${status === 429 ? ' + Retry-After carried' : ''}`,
    r.status === (status === 500 ? 502 : status) && r.json.error.code === code
    && (status !== 429 || r.json.error.retryAfter === 'Wed, 31 Dec 2026 00:00:00 GMT'));
}
const shapeBad = await body(await handleKeylessGet3CLeg('chembl.molecule',
  { chemblId: 'CHEMBL25' }, okFetch({ nope: true })));
check('shape mismatch -> 502 UPSTREAM_ERROR', shapeBad.status === 502
  && shapeBad.json.error.code === 'UPSTREAM_ERROR');
const unsupported = await body(await handleKeylessGet3CLeg('nope.nope', {}, okFetch({})));
check('unsupported action refused', unsupported.status === 400);

/* registry honesty */
const out = buildSync({ entryPoints: [`${root}src/api-get3-c-keyless.ts`],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const reg = await import(`data:text/javascript,${encodeURIComponent(out)}`);
check('registry: 14 legs, validator clean, TEST_ONLY pinned',
  reg.API_GET3_C_LEGS.length === 14 && reg.apiGet3CProblems().length === 0
  && reg.API_GET3_C_CAN_EXECUTE === false
  && reg.API_GET3_C_LEGS.find((l) => l.action === 'jsonplaceholder.post').state === 'TEST_ONLY'
  && reg.API_GET3_C_LEGS.filter((l) => l.state === 'CONFIGURED_UNTESTED').length === 13);
const handlerSrc = readFileSync(`${root}netlify/functions/mti6-proxy-keyless-get3c.mjs`, 'utf8');
check('handler: no secrets/deepseek/execute words as capability',
  !/deepseek/i.test(handlerSrc) && !/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9])/.test(handlerSrc));

console.log(`\n${pass}/${pass + fail} api-get3-c-keyless checks passed`);
process.exit(fail ? 1 : 0);
