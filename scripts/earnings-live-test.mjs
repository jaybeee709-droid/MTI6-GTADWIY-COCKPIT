// Track C (2026-12-13): Earnings World keyless fetchers.
// Fixtures mirror the live-probed payload shapes (2026-12-13);
// no network in this test. Run: node scripts/earnings-live-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const live = await loadBundled('src/earnings-live.ts', 'earnings-live');
const { check, report } = makeChecks('Track C Earnings keyless fetchers');

check('honesty guard clean', live.earningsLiveHonestyViolations().length === 0,
  live.earningsLiveHonestyViolations().join(','));
check('exactly 5 wired sources, all probed 2026-12-13',
  live.EARNINGS_LIVE_SOURCES.length === 5 &&
  live.EARNINGS_LIVE_SOURCES.every((s) => s.probedAt === '2026-12-13'));
check('gig + rental marketplaces NOT_CONNECTED, no scraping',
  live.EARNINGS_NOT_CONNECTED.some((x) => /TaskRabbit/.test(x.label) && /NOT_CONNECTED/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => /Airbnb/.test(x.label)));
check('Himalayas (no CORS) + The Muse (403) unwired with reasons',
  live.EARNINGS_NOT_CONNECTED.some((x) => x.label === 'Himalayas' && /CORS/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => x.label === 'The Muse' && /403/.test(x.reason)));

const rem = live.parseRemotive({ 'job-count': 12, jobs: [
  { id: '1', title: 'Remote Office Assistant', company_name: 'Coalition', url: 'https://remotive.com/x/1', candidate_required_location: 'Worldwide', salary: '$35k-$52k', publication_date: '2026-12-11T20:18:13', tags: ['excel'] },
  { id: '2', title: '', company_name: 'X', url: 'https://remotive.com/x/2' },
  { id: '3', title: 'No link', company_name: 'X', url: 'http://insecure.example/3' },
]});
check('remotive: valid kept, unnamed + non-https dropped, total reported',
  rem.listings.length === 1 && rem.reportedTotal === 12);
check('remotive: eligibility is a label, no pin, no coordinates',
  rem.listings[0].eligibilityLabel === 'Worldwide' && rem.listings[0].pinEligible === false &&
  !('lat' in rem.listings[0]) && !('lon' in rem.listings[0]));

const job = live.parseJobicy({ jobCount: 99, jobs: [
  { id: '9', jobTitle: 'Growth Manager', companyName: 'Eight Sleep', url: 'https://jobicy.com/jobs/9', jobGeo: 'USA', pubDate: '2026-12-13T03:35:52+00:00', jobIndustry: ['Marketing'] },
]});
check('jobicy: geo eligibility, pay UNKNOWN (no pay field)', job.listings[0].eligibilityLabel === 'USA' && job.listings[0].payLabel === null);

const arb = live.parseArbeitnow({ data: [
  { slug: 'a', title: 'CS Manager', company_name: 'Y', url: 'https://www.arbeitnow.com/jobs/a', remote: false, location: 'Besigheim', created_at: 1797157855, tags: [] },
  { slug: 'b', title: 'Remote Dev', company_name: 'Z', url: 'https://www.arbeitnow.com/jobs/b', remote: true, location: 'Berlin', created_at: 1797157855, tags: [] },
]});
check('arbeitnow: on-site place labelled eligibility, still no pin',
  /Besigheim/.test(arb.listings[0].eligibilityLabel) && arb.listings[0].pinEligible === false);
check('arbeitnow: remote labelled remote', /^Remote/.test(arb.listings[1].eligibilityLabel));

const rok = live.parseRemoteOk([
  { legal: 'API Terms: link back and mention Remote OK' },
  { id: '7', position: 'Sales Rep', company: 'Trackman', url: 'https://remoteOK.com/x/7', location: 'US Only', salary_min: 0, salary_max: 0, date: '2026-12-12T12:40:13+00:00', tags: ['marketing'] },
  { id: '8', position: 'Engineer', company: 'Acme', url: 'https://remoteOK.com/x/8', location: 'Worldwide', salary_min: 90000, salary_max: 120000 },
]);
check('remoteok: legal notice skipped, $0 salary = UNKNOWN not zero pay',
  rok.listings.length === 2 && rok.listings[0].payLabel === null);
check('remoteok: stated salary labelled source-stated', /source-stated/.test(rok.listings[1].payLabel));

const gr = live.parseGrantsGov({ data: { hitCount: 1343, oppHits: [
  { id: '355824', number: 'MP-CPI-25-001', title: 'Dementia Disparities', agency: 'OASH', openDate: '08/01/2024', closeDate: '', oppStatus: 'posted' },
]}});
check('grants: official detail URL, eligibility UNKNOWN, pay UNKNOWN, no pin',
  gr.listings[0].url === 'https://www.grants.gov/search-results-detail/355824' &&
  gr.listings[0].eligibilityState === 'UNKNOWN' && gr.listings[0].payLabel === null &&
  gr.listings[0].pinEligible === false && gr.reportedTotal === 1343);

/* Fetch layer with stubbed fetch: success, HTTP error, throw. */
const okFetch = async (url, init) => ({
  ok: true, status: 200,
  json: async () => url.includes('grants.gov')
    ? (JSON.parse(init.body).oppStatuses === 'posted' && init.method === 'POST'
        ? { data: { hitCount: 1, oppHits: [{ id: '1', title: 'G', agency: 'A' }] } }
        : (() => { throw new Error('grants must POST posted-only'); })())
    : url.includes('remotive') ? { 'job-count': 1, jobs: [{ id: '1', title: 'T', company_name: 'C', url: 'https://remotive.com/x', candidate_required_location: 'Worldwide' }] }
    : url.includes('jobicy') ? { jobCount: 0, jobs: [] }
    : url.includes('arbeitnow') ? { data: [] }
    : [{ legal: 'terms' }],
});
const all = await live.fetchAllEarningsListings({ fetchImpl: okFetch, keyword: 'education' });
check('fetch-all: LIVE / NO_DATA states honest per source',
  all.find((r) => r.sourceId === 'remotive').state === 'LIVE' &&
  all.find((r) => r.sourceId === 'grants-gov').state === 'LIVE' &&
  all.find((r) => r.sourceId === 'jobicy').state === 'NO_DATA' &&
  all.every((r) => r.fetchedAt));
const errFetch = async () => ({ ok: false, status: 503, json: async () => ({}) });
const errs = await live.fetchAllEarningsListings({ fetchImpl: errFetch });
check('fetch-all: HTTP failure = ERROR with zero invented listings',
  errs.every((r) => r.state === 'ERROR' && r.listings.length === 0 && /503/.test(r.error)));

/* Surface wiring */
const world = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const panel = readFileSync('src/worlds/EarningsLivePanel.tsx', 'utf8');
check('EarningsWorld mounts the live panel', world.includes('<EarningsLivePanel />'));
check('panel: on-demand fetch only, NO PIN + NOT_CONNECTED copy',
  panel.includes('FETCH LIVE LISTINGS') && panel.includes('NO PIN') && panel.includes('NOT_CONNECTED'));
check('panel: no auto-fetch on mount', !/useEffect/.test(panel));

finish(report);
