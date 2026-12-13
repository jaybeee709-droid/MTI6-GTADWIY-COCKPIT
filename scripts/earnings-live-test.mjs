// Track C (2026-12-13): Earnings World keyless fetchers.
// Fixtures mirror the live-probed payload shapes (2026-12-13);
// no network in this test. Run: node scripts/earnings-live-test.mjs
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const live = await loadBundled('src/earnings-live.ts', 'earnings-live');
const { check, report } = makeChecks('Track C Earnings keyless fetchers');

check('honesty guard clean', live.earningsLiveHonestyViolations().length === 0,
  live.earningsLiveHonestyViolations().join(','));
check('exactly 8 wired sources, all probed 2026-12-13',
  live.EARNINGS_LIVE_SOURCES.length === 8 &&
  live.EARNINGS_LIVE_SOURCES.every((s) => s.probedAt === '2026-12-13'));
check('gig + rental marketplaces NOT_CONNECTED, no scraping',
  live.EARNINGS_NOT_CONNECTED.some((x) => /TaskRabbit/.test(x.label) && /NOT_CONNECTED/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => /Airbnb/.test(x.label)));
check('Himalayas (no CORS) + The Muse (403) unwired with reasons',
  live.EARNINGS_NOT_CONNECTED.some((x) => x.label === 'Himalayas' && /CORS/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => x.label === 'The Muse' && /403/.test(x.reason)));
check('depth-wave exclusions honest (Working Nomads no CORS, SBIR 404/403, WB/Contracts Finder no CORS, USAspending/TED timeout)',
  live.EARNINGS_NOT_CONNECTED.some((x) => x.label === 'Working Nomads' && /CORS/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => /SBIR/.test(x.label) && /404/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => /World Bank procurement/.test(x.label) && /CORS/.test(x.reason)) &&
  live.EARNINGS_NOT_CONNECTED.some((x) => /USAspending/.test(x.label) && /timed out/.test(x.reason)));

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

const rj = live.parseRemoteJobs({ pagination: { total: 20085 }, data: [
  { id: 'a', title: 'Notary', url: 'https://remotejobs.org/remote-jobs/a', company: { name: 'Filevine' }, category: { name: 'General' }, type: 'Contract', location: null, applicant_location_requirements: null, salary_min: null, salary_max: null, salary_text: null, posted_at: '2026-12-13T08:00:51+00:00' },
  { id: 'b', title: 'GTM', url: 'https://remotejobs.org/remote-jobs/b', company: { name: 'SaidGig' }, category: { name: 'General' }, type: 'Contract', applicant_location_requirements: 'United States', salary_min: 100, salary_max: 300, salary_text: 'USD 100–300/hour' },
  { id: 'c', title: 'Zero pay', url: 'https://remotejobs.org/remote-jobs/c', company: { name: 'Z' }, salary_min: 0, salary_max: 0 },
]});
check('remotejobs: total reported, eligibility UNKNOWN when unstated, pay UNKNOWN when unstated',
  rj.reportedTotal === 20085 && rj.listings[0].eligibilityState === 'UNKNOWN' && rj.listings[0].payLabel === null);
check('remotejobs: stated eligibility + salary text kept source-stated, no pin',
  rj.listings[1].eligibilityLabel === 'United States' && /100/.test(rj.listings[1].payLabel) && rj.listings[1].pinEligible === false);
check('remotejobs: $0 salary = UNKNOWN not zero pay', rj.listings[2].payLabel === null);

const wwr = live.parseWeWorkRemotelyRss(`<?xml version="1.0"?><rss><channel>
<item><title>Formidable: General Counsel</title><region>Anywhere in the World</region><category>All Other Remote</category><type>Full-Time</type><link>https://weworkremotely.com/remote-jobs/formidable-general-counsel?utm_source=rss&amp;utm_medium=feed</link><guid>https://weworkremotely.com/remote-jobs/formidable-general-counsel</guid><pubDate>Wed, 09 Dec 2026 15:54:32 +0000</pubDate></item>
<item><title>No Colon Role</title><region></region><guid>https://weworkremotely.com/remote-jobs/x</guid></item>
</channel></rss>`);
check('wwr rss: company/role split, region eligibility, guid link, pay UNKNOWN, no pin',
  wwr.listings[0].organization === 'Formidable' && wwr.listings[0].title === 'General Counsel' &&
  wwr.listings[0].eligibilityLabel === 'Anywhere in the World' &&
  wwr.listings[0].url === 'https://weworkremotely.com/remote-jobs/formidable-general-counsel' &&
  wwr.listings[0].payLabel === null && wwr.listings[0].pinEligible === false && wwr.reportedTotal === 2);
check('wwr rss: no-colon title keeps role, company + eligibility UNKNOWN',
  wwr.listings[1].title === 'No Colon Role' && wwr.listings[1].organization === 'UNKNOWN' &&
  wwr.listings[1].eligibilityState === 'UNKNOWN');
check('wwr rss: non-string payload = no listings, nothing invented',
  live.parseWeWorkRemotelyRss({}).listings.length === 0);

const hn = live.parseHnHiring({ hits: [
  { objectID: '50716606', title: 'Ask HN: Who is hiring? (December 2026)', created_at: '2026-12-01T16:01:40Z', num_comments: 365 },
  { objectID: '50716605', title: 'Ask HN: Who wants to be hired? (December 2026)', created_at: '2026-12-01T16:01:40Z', num_comments: 862 },
]});
check('hn: hiring thread kept, wants-to-be-hired people thread excluded',
  hn.listings.length === 1 && hn.listings[0].url === 'https://news.ycombinator.com/item?id=50716606');
check('hn: eligibility + pay UNKNOWN, thread count is not a job total, no pin',
  hn.listings[0].eligibilityState === 'UNKNOWN' && hn.listings[0].payLabel === null &&
  hn.reportedTotal === null && hn.listings[0].pinEligible === false);

/* Fetch layer with stubbed fetch: success, HTTP error, throw. */
const okFetch = async (url, init) => ({
  ok: true, status: 200,
  text: async () => url.includes('weworkremotely')
    ? '<rss><channel><item><title>Acme: Dev</title><region>Anywhere in the World</region><guid>https://weworkremotely.com/remote-jobs/acme-dev</guid></item></channel></rss>'
    : '',
  json: async () => url.includes('grants.gov')
    ? (JSON.parse(init.body).oppStatuses === 'posted' && init.method === 'POST'
        ? { data: { hitCount: 1, oppHits: [{ id: '1', title: 'G', agency: 'A' }] } }
        : (() => { throw new Error('grants must POST posted-only'); })())
    : url.includes('remotive') ? { 'job-count': 1, jobs: [{ id: '1', title: 'T', company_name: 'C', url: 'https://remotive.com/x', candidate_required_location: 'Worldwide' }] }
    : url.includes('jobicy') ? { jobCount: 0, jobs: [] }
    : url.includes('arbeitnow') ? { data: [] }
    : url.includes('remotejobs.org') ? { pagination: { total: 1 }, data: [{ id: 'a', title: 'T', url: 'https://remotejobs.org/remote-jobs/a', company: { name: 'C' } }] }
    : url.includes('hn.algolia') ? { hits: [{ objectID: '1', title: 'Ask HN: Who is hiring? (December 2026)', num_comments: 10 }] }
    : [{ legal: 'terms' }],
});
const all = await live.fetchAllEarningsListings({ fetchImpl: okFetch, keyword: 'education' });
check('fetch-all: LIVE / NO_DATA states honest per source',
  all.find((r) => r.sourceId === 'remotive').state === 'LIVE' &&
  all.find((r) => r.sourceId === 'grants-gov').state === 'LIVE' &&
  all.find((r) => r.sourceId === 'jobicy').state === 'NO_DATA' &&
  all.find((r) => r.sourceId === 'remotejobs').state === 'LIVE' &&
  all.find((r) => r.sourceId === 'weworkremotely').state === 'LIVE' &&
  all.find((r) => r.sourceId === 'hn-hiring').state === 'LIVE' &&
  all.length === 8 &&
  all.every((r) => r.fetchedAt));
const errFetch = async () => ({ ok: false, status: 503, json: async () => ({}) });
const errs = await live.fetchAllEarningsListings({ fetchImpl: errFetch });
check('fetch-all: HTTP failure = ERROR with zero invented listings',
  errs.every((r) => r.state === 'ERROR' && r.listings.length === 0 && /503/.test(r.error)));

/* Surface wiring */
const world = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
const panel = readFileSync('src/worlds/EarningsLivePanel.tsx', 'utf8');
check('EarningsWorld mounts the live panel', world.includes('<EarningsLivePanel onRecordListing='));
check('panel: on-demand fetch only, NO PIN + NOT_CONNECTED copy',
  panel.includes('FETCH LIVE LISTINGS') && panel.includes('NO PIN') && panel.includes('NOT_CONNECTED'));
check('panel: no auto-fetch on mount', !/useEffect/.test(panel));
check('panel: source health measured counts, no score',
  panel.includes('SOURCE HEALTH (MEASURED COUNTS, NO SCORE)'));

finish(report);
