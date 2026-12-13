/* API Tier 7 (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero (Carbon actual null),
 * FEMA designated-area dedupe, privacy dropping (ClinicalTrials
 * contacts/locations/sponsor, Federal Register abstract/excerpts,
 * TfL reason text + numeric severity, Lido contract address),
 * documented exclusions (Census Missing Key, OpenAlex/GDELT 429
 * hard stop, timeouts, data.gov 404, WHO no CORS, SoilGrids null
 * mean, TzKT genesis-first), Tier 7 mounted in ApiTierPanel
 * (42 governed keyless providers across tiers 1-7), fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier7.ts', 'live-data-tier7');
const { check, report } = makeChecks('API Tier 7');

/* --- registry / cost-class honesty --- */
check('6 Tier 7 providers registered', T.TIER7_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER7_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 + CORS evidence',
  T.TIER7_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER7_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER7_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER7_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('no Tier 7 id duplicates a Tier 1-6 provider id', (() => {
  const prior = ['live-data-tier1.ts', 'live-data-tier2.ts', 'live-data-tier3.ts',
    'live-data-tier4.ts', 'live-data-tier5.ts', 'live-data-tier6.ts']
    .map((f) => readFileSync(`src/${f}`, 'utf8')).join('\n');
  return T.TIER7_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier7.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('exclusions documented (Census Missing Key, OpenAlex/GDELT 429, timeouts, data.gov 404, WHO no CORS, SoilGrids null, TzKT genesis-first)',
  src.includes('Missing Key') && src.includes('OpenAlex') && src.includes('GDELT')
  && src.includes('429') && src.includes('catalog.data.gov') && src.includes('WHO Global Health Observatory')
  && src.includes('SoilGrids') && src.includes('TzKT'));
check('probed-OK reserve documented, not claimed wired (CityBikes, NASA Images, npm, PubChem, NASA POWER, ROR, Aptos)',
  src.includes('CityBikes') && src.includes('NASA Image Library') && src.includes('PubChem')
  && src.includes('NASA POWER') && src.includes('ROR') && src.includes('Aptos'));
check('barrel re-exports Tier 7 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier7'"));

/* --- panel mount --- */
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 7 fetcher',
  ['fetchFemaDeclarations', 'fetchCarbonIntensity', 'fetchClinicalTrialsSearch',
   'fetchFederalRegisterSearch', 'fetchTflTubeStatus', 'fetchLidoStethApr']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1+2+3+4+5+6+7 providers (42 total)',
  panel.includes('TIER1_PROVIDERS.length + TIER2_PROVIDERS.length + TIER3_PROVIDERS.length + TIER4_PROVIDERS.length + TIER5_PROVIDERS.length + TIER6_PROVIDERS.length + TIER7_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- FEMA: designated-area dedupe --- */
const fema = T.parseFemaDeclarations({ DisasterDeclarationsSummaries: [
  { disasterNumber: 4967, declarationTitle: 'SEVERE STORMS', incidentType: 'Coastal Storm', state: 'NJ', declarationDate: '2026-12-02T00:00:00.000Z' },
  { disasterNumber: 4967, declarationTitle: 'SEVERE STORMS', incidentType: 'Coastal Storm', state: 'NJ', declarationDate: '2026-12-02T00:00:00.000Z' },
  { disasterNumber: 4960, declarationTitle: 'SEVERE STORM', incidentType: 'Severe Storm', state: 'SD', declarationDate: '2026-12-01T00:00:00.000Z' },
] });
check('fema dedupes designated-area rows, carries both counts',
  fema.reportedRows === 3 && fema.rows.length === 2 && fema.rows[0].disasterNumber === 4967);
check('fema answered-empty is a value', (() => {
  const e = T.parseFemaDeclarations({ DisasterDeclarationsSummaries: [] });
  return e !== null && e.reportedRows === 0 && e.rows.length === 0;
})());
check('fema missing fields null, never 0',
  T.parseFemaDeclarations({ DisasterDeclarationsSummaries: [{}] }).rows[0].disasterNumber === null);
check('fema malformed -> null', T.parseFemaDeclarations(null) === null && T.parseFemaDeclarations({}) === null);

/* --- Carbon Intensity: actual null = UNKNOWN --- */
const carbon = T.parseCarbonIntensity({ data: [{ from: '2026-12-13T18:00Z', to: '2026-12-13T18:30Z',
  intensity: { forecast: 168, actual: null, index: 'moderate' } }] });
check('carbon parses forecast + index, actual null never 0',
  carbon.forecastGco2PerKwh === 168 && carbon.actualGco2PerKwh === null && carbon.index === 'moderate');
check('carbon settled actual carried when reported',
  T.parseCarbonIntensity({ data: [{ intensity: { forecast: 100, actual: 95, index: 'low' } }] }).actualGco2PerKwh === 95);
check('carbon answered-empty is UNKNOWN value, malformed -> null',
  T.parseCarbonIntensity({ data: [] }).forecastGco2PerKwh === null
  && T.parseCarbonIntensity({}) === null && T.parseCarbonIntensity(null) === null);

/* --- ClinicalTrials: contacts/locations/sponsor dropped --- */
const trials = T.parseClinicalTrialsSearch('bitcoin', { totalCount: 1, studies: [
  { protocolSection: {
      identificationModule: { nctId: 'NCT06119074', briefTitle: 'A Study' },
      statusModule: { overallStatus: 'RECRUITING', startDateStruct: { date: '2024-01-15', type: 'ACTUAL' } },
      designModule: { phases: ['NA'] },
      conditionsModule: { conditions: ['Example Condition'] },
      contactsLocationsModule: { centralContacts: [{ name: 'some_contact', email: 'x@example.com' }],
        locations: [{ facility: 'some_facility', city: 'Exampletown' }] },
      sponsorCollaboratorsModule: { leadSponsor: { name: 'some_sponsor' } },
  } },
  { protocolSection: { identificationModule: {} } },
] });
check('clinicaltrials parses total + row', trials.reportedTotal === 1 && trials.rows[0].nctId === 'NCT06119074'
  && trials.rows[0].overallStatus === 'RECRUITING' && trials.rows[0].startDate === '2024-01-15');
check('clinicaltrials contacts/locations/sponsor not carried',
  !/some_contact|some_facility|some_sponsor|example\.com/.test(JSON.stringify(trials)));
check('clinicaltrials missing fields null/empty, never 0',
  trials.rows[1].nctId === null && trials.rows[1].phases.length === 0 && trials.rows[1].startDate === null);
check('clinicaltrials answered-empty is a value, malformed -> null',
  T.parseClinicalTrialsSearch('zzzz', { totalCount: 0, studies: [] }).reportedTotal === 0
  && T.parseClinicalTrialsSearch('x', {}) === null);

/* --- Federal Register: abstract/excerpts/urls dropped --- */
const fedreg = T.parseFederalRegisterSearch('bitcoin', { count: 746, results: [
  { title: 'A Rule', type: 'Rule', document_number: '2026-25049', publication_date: '2026-12-10',
    abstract: 'some_abstract', excerpts: 'some_excerpt', html_url: 'https://example.com/doc',
    agencies: [{ name: 'Labor Department', raw_name: 'DEPARTMENT OF LABOR', url: 'https://example.com/agency' }] },
  { title: 'A Notice' },
] });
check('federal register parses count + row + agency names',
  fedreg.reportedTotal === 746 && fedreg.rows[0].documentNumber === '2026-25049'
  && fedreg.rows[0].agencies[0] === 'Labor Department');
check('federal register abstract/excerpts/urls not carried',
  !/some_abstract|some_excerpt|example\.com/.test(JSON.stringify(fedreg)));
check('federal register missing fields null, never 0',
  fedreg.rows[1].documentNumber === null && fedreg.rows[1].agencies.length === 0);
check('federal register malformed -> null',
  T.parseFederalRegisterSearch('x', null) === null && T.parseFederalRegisterSearch('x', {}) === null);

/* --- TfL: reason text + numeric severity dropped --- */
const tfl = T.parseTflTubeStatus([
  { name: 'Bakerloo', modeName: 'tube', crowding: { passengerFlows: [] },
    lineStatuses: [
      { statusSeverity: 6, statusSeverityDescription: 'Severe Delays', reason: 'delays due to an earlier person ill on a train' },
      { statusSeverity: 6, statusSeverityDescription: 'Severe Delays', reason: 'duplicate reason' },
    ] },
  { name: 'Circle', modeName: 'tube',
    lineStatuses: [{ statusSeverity: 10, statusSeverityDescription: 'Good Service', reason: null }] },
  { name: 'District', modeName: 'tube', lineStatuses: [] },
]);
check('tfl parses lines, dedupes statuses, counts good service only when reported',
  tfl.linesReported === 3 && tfl.goodServiceLines === 1 && tfl.lines[0].statuses.length === 1);
check('tfl reason text / numeric severity / crowding not carried',
  !/person ill|statusSeverity|crowding/.test(JSON.stringify(tfl)));
check('tfl line with no reported status stays empty (UNKNOWN, never assumed good)',
  tfl.lines[2].statuses.length === 0);
check('tfl answered-empty is a value, malformed -> null',
  T.parseTflTubeStatus([]).linesReported === 0 && T.parseTflTubeStatus({}) === null);

/* --- Lido: address dropped, APR as reported --- */
const lido = T.parseLidoStethApr({
  data: { smaApr: 2.2831428571428574, aprs: [
    { timeUnix: 1797078119, apr: 2.301 }, { timeUnix: 1797164543, apr: 2.256 }] },
  meta: { symbol: 'stETH', address: '0xae7ab96520DE3A18E5e111B5EaA', chainId: 1 },
});
check('lido parses SMA + latest daily point by time',
  Math.abs(lido.smaAprPct - 2.2831428571428574) < 1e-12 && lido.latestAprPct === 2.256
  && lido.latestAtUnix === 1797164543 && lido.aprPoints === 2 && lido.symbol === 'stETH');
check('lido contract address not carried', !JSON.stringify(lido).includes('0xae7ab965'));
check('lido missing fields null, never 0', (() => {
  const e = T.parseLidoStethApr({ data: {} });
  return e.smaAprPct === null && e.latestAprPct === null && e.aprPoints === 0 && e.symbol === null;
})());
check('lido malformed -> null', T.parseLidoStethApr(null) === null && T.parseLidoStethApr({}) === null);
check('lido note law in source: variable, not guaranteed, observation only',
  src.includes('not a promised, guaranteed, or earned return') && src.includes('nothing is staked'));

report();
