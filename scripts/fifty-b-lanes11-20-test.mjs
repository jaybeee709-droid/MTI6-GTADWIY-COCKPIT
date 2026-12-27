// Fifty lanes 11-20 (Dec 27): depth consumers over lanes 5-10.
// Pure plan+parse; nothing fetches, nothing live, stills never video.
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (f) => import(`data:text/javascript,${encodeURIComponent(
  buildSync({ entryPoints: [`${root}src/${f}`], bundle: true, format: 'esm', write: false }).outputFiles[0].text)}`);
const ed = await load('fifty-b-lane11-edgar.ts');
const us = await load('fifty-b-lane12-usaspending.ts');
const sc = await load('fifty-b-lane13-scholarly.ts');
const nyc = await load('fifty-b-lane14-nyc-socrata.ts');
const mar = await load('fifty-b-lane15-digitraffic-marine.ts');
const cam = await load('fifty-b-cameras.ts');
const ov = await load('fifty-b-lane20-overture-themes.ts');
const idx = await load('fifty-b-index.ts');

/* 11 EDGAR */
check('11 ticker map + cik pad', ed.parseTickerMap({ 0: { cik_str: 320193, ticker: 'aapl', title: 'Apple Inc.' }, 1: { bad: 1 } })[0].cik === '0000320193');
check('11 concept url allowlist', ed.edgarConceptUrl(320193, 'us-gaap', 'Revenues').includes('/companyconcept/CIK0000320193/us-gaap/Revenues.json')
  && ed.edgarConceptUrl(1, '../etc', 'Revenues') === null && ed.edgarConceptUrl(1, 'us-gaap', 'a/b') === null);
const concept = ed.parseEdgarConcept({ entityName: 'X', concept: 'Revenues', units: { USD: [
  { end: '2025-09-27', val: 100, form: '10-K', filed: '2025-11-01', frame: 'CY2025', fy: 2025, fp: 'FY' },
  { end: 'bad', val: 5 }, { end: '2024-09-28', val: null }] } });
check('11 concept parse drops bad/null, never 0', concept.points.length === 1 && concept.points[0].value === 100);
check('11 frames + document urls pinned', ed.edgarFramesUrl('us-gaap', 'Assets', 'USD', 'CY2025Q3I').includes('/frames/us-gaap/Assets/USD/CY2025Q3I.json')
  && ed.edgarFramesUrl('us-gaap', 'Assets', 'USD', 'latest') === null
  && ed.edgarDocumentUrl(320193, '0000320193-25-000079', 'aapl-20250927.htm').startsWith('https://www.sec.gov/Archives/edgar/data/320193/000032019325000079/')
  && ed.edgarDocumentUrl(1, '0000320193-25-000079', '../secret') === null);
check('11 full-text link-out only, fair access, no exec', ed.edgarFullTextLink('climate risk').startsWith('https://www.sec.gov/edgar/search/')
  && ed.EDGAR_FAIR_ACCESS.maxRequestsPerSecond === 10 && ed.EDGAR_CAN_EXECUTE === false && ed.EDGAR_STATE === 'NOT_CONNECTED');

/* 12 USAspending */
check('12 federal FY Oct start', us.federalFiscalYear('2026-10-01') === 2027 && us.federalFiscalYear('2026-09-30') === 2026 && us.federalFiscalYear('x') === null);
const plan = us.awardSearchPlan({ group: 'grants', startDate: '2025-10-01', endDate: '2026-09-30', keyword: 'housing', limit: 999, page: 99 });
check('12 award plan capped+allowlisted', !plan.error && plan.body.limit === 100 && plan.body.page === 20
  && plan.body.filters.award_type_codes.join() === '02,03,04,05' && /not outlays/.test(plan.truth));
check('12 unbounded window refused', !!us.awardSearchPlan({ group: 'contracts', startDate: '2026-01-01', endDate: '2025-01-01' }).error);
const awards = us.parseUsaAwardsExtended({ results: [
  { 'Award ID': 'A1', 'Recipient Name': 'Org', 'Award Amount': 500, 'Awarding Agency': 'HUD' },
  { 'Award ID': 'A2', 'Award Amount': null }], page_metadata: { hasNext: true } });
check('12 awards extended, null stays NO_DATA', awards.awards.length === 2 && awards.awards[1].amount === null && awards.hasNext === true);
check('12 recipient plan + no exec', !us.recipientSearchPlan('Acme Corp').error && !!us.recipientSearchPlan('ab').error && us.USASPENDING_CAN_EXECUTE === false);

/* 13 Scholarly */
const cr = sc.crossrefRecord({ message: { DOI: 'https://doi.org/10.1000/XYZ', title: ['T'], type: 'journal-article',
  published: { 'date-parts': [[2025, 1, 2]] }, author: [{ given: 'Ada', family: 'L' }],
  'container-title': ['J'], 'is-referenced-by-count': 7,
  'update-to': [{ type: 'retraction', DOI: '10.1000/r' }] } });
check('13 crossref record + retraction flag', cr.doi === '10.1000/xyz' && cr.retracted === true && cr.authors[0] === 'Ada L' && cr.year === 2025);
const crClean = sc.crossrefRecord({ message: { DOI: '10.1000/a', title: ['T'] } });
check('13 no update-to = retracted UNKNOWN not clean', crClean.retracted === null);
const oa = sc.openAlexRecord({ doi: 'https://doi.org/10.1000/xyz', title: 'T', publication_year: 2025,
  cited_by_count: 9, type: 'article', is_retracted: false,
  authorships: [{ author: { display_name: 'Ada L' } }],
  primary_location: { source: { display_name: 'J' } }, ids: { arxiv: 'https://arxiv.org/abs/2501.00001' } });
check('13 openalex record', oa.doi === '10.1000/xyz' && oa.arxivId === '2501.00001' && oa.venue === 'J');
const ax = sc.arxivRecords('<feed><entry><id>http://arxiv.org/abs/2501.00001v2</id><title>Pre</title><published>2025-01-01T00:00:00Z</published><author><name>Ada L</name></author><category term="cs.AI"/></entry></feed>');
check('13 arxiv preprint labelled', ax.length === 1 && ax[0].preprint === true && ax[0].arxivId === '2501.00001' && /not peer-reviewed/.test(ax[0].truth));
const dd = sc.dedupeScholarly([cr, oa, ax[0], crClean]);
check('13 dedupe by doi then arxiv, first wins whole', dd.kept.length === 2 && dd.duplicatesDropped === 2 && dd.kept[0].source === 'crossref');
check('13 chain order + no exec', sc.SCHOLARLY_CHAIN.join() === 'crossref,arxiv,openalex' && sc.SCHOLARLY_CAN_EXECUTE === false);

/* 14 NYC Socrata */
check('14 where builder escapes + allowlists', nyc.buildWhere([{ field: 'borough', op: '=', value: "O'Brien" }]) === "borough = 'O''Brien'"
  && nyc.buildWhere([{ field: 'x;DROP', op: '=', value: 1 }]) === null
  && nyc.buildWhere([{ field: 'crash_date', op: '>=', value: '2026-01-01' }]).includes(">= '2026-01-01'"));
const soda = nyc.nycSodaQueryUrl('h9gi-nx95', { limit: 9999, offset: 99999, where: [{ field: 'borough', op: '=', value: 'QUEENS' }] });
check('14 soda url capped', soda.includes('%24limit=100') && soda.includes('%24offset=1000') && nyc.nycSodaQueryUrl('bad', {}) === null);
check('14 metadata licence gate', nyc.parseNycMetadata({ id: 'h9gi-nx95', name: 'Crashes', rowsUpdatedAt: 1767225600 }).reuse === 'HOLD_LICENCE_UNSTATED'
  && nyc.parseNycMetadata({ id: 'x', license: 'CC BY' }).reuse === 'LICENCE_STATED');
const col = nyc.summarizeCollisions([
  { borough: 'QUEENS', number_of_persons_injured: '2' },
  { borough: 'QUEENS' }, { borough: 'BRONX', number_of_persons_injured: '0' }]);
check('14 collisions null injuries UNKNOWN not 0', col.rows === 3 && col.withInjuries === 1 && col.injuriesUnknown === 1 && col.boroughs.QUEENS === 2);

/* 15 Digitraffic Marine */
check('15 endpoint plans keyless+attribution+header', mar.MARINE_ENDPOINTS.length === 4
  && mar.marinePlan('ais-locations').headers['Digitraffic-User'] === 'MTI6-GTADWIY-COCKPIT'
  && /CC BY 4.0/.test(mar.marinePlan('sea-state').attribution));
check('15 bbox baltic only', mar.marineBboxProblem([19, 59, 26, 61]) === null && /no global/.test(mar.marineBboxProblem([-180, -90, 180, 90])));
const now = Date.parse('2026-12-27T12:00:00Z');
const fq = mar.marineFixQuality({ features: [
  { properties: { timestampExternal: now - 60_000, heading: 90, sog: 10, mmsi: 123 } },
  { properties: { timestampExternal: now - 3_600_000, heading: 511, sog: 99 } },
  { properties: {} }] }, now);
check('15 fix quality stale/heading/sog, no ids carried', fq.total === 3 && fq.stale === 1 && fq.freshUnknown === 1
  && fq.headingUnknown === 2 && fq.sogImplausible === 1 && !JSON.stringify(fq).includes('123'));
const pc = mar.summarizePortCalls({ portCalls: [{ portToVisit: 'FIHEL', eta: '2026-12-28' }, { portToVisit: 'FIHEL' }] });
check('15 port calls counts only', pc.total === 2 && pc.byPort.FIHEL === 2 && pc.etaUnknown === 1);

/* 16-19 cameras */
const mkCam = (over) => ({ sourceId: 'seattle-sdot', id: '1', name: 'Aurora Ave Camera', lat: 47.6, lon: -122.34,
  media: 'STILL', imageUrl: 'https://example.invalid/x.jpg', linkUrl: null,
  capturedAt: new Date(now - 60_000).toISOString(), attribution: 'a', licence: 'l', truth: 't', ...over });
check('16 freshness fresh/stale/unknown/linkout', cam.cameraFreshness(mkCam({}), now) === 'FRESH'
  && cam.cameraFreshness(mkCam({ capturedAt: new Date(now - 3_600_000).toISOString() }), now) === 'STALE'
  && cam.cameraFreshness(mkCam({ capturedAt: null }), now) === 'UNKNOWN_AGE'
  && cam.cameraFreshness(mkCam({ media: 'LINK_OUT' }), now) === 'LINK_OUT');
check('16 labels never live video', /never live video/.test(cam.cameraLabel(mkCam({ capturedAt: null }), now))
  && /STALE/.test(cam.cameraLabel(mkCam({ capturedAt: new Date(now - 3_600_000).toISOString() }), now)));
const dup = cam.dedupeCameras([mkCam({ capturedAt: null }),
  mkCam({ sourceId: 'kingcounty-cams', id: 'k1', name: 'Aurora Ave' }),
  mkCam({ sourceId: 'kingcounty-cams', id: 'k2', name: 'Aurora Ave', lat: 47.7 })], now);
check('16 dedupe same place+name across sources, fresher kept', dup.kept.length === 2 && dup.duplicatesDropped === 1
  && dup.kept[0].sourceId === 'kingcounty-cams');
check('17-19 grouping', cam.cameraGroup(mkCam({ sourceId: 'drivebc', name: 'Hwy 1 - Hope' })) === 'BC Highway 1'
  && cam.cameraGroup(mkCam({ sourceId: 'usgs-ashcam', id: 'kilauea-v3-cam' })) === 'kilauea'
  && /Catalonia/.test(cam.cameraGroup(mkCam({ sourceId: 'spain-dgt' })))
  && cam.groupCameras([mkCam({}), mkCam({ id: '2', imageUrl: null })])[0].withImage === 1);
check('19 ashcam disclaimer not safety source', /not a safety source/.test(cam.ASHCAM_DISCLAIMER) && cam.FIFTY_CAMERA_CAN_EXECUTE === false);

/* 20 Overture themes */
check('20 validator + every theme has consumer', ov.overtureThemesProblems().length === 0 && ov.THEME_CONSUMERS.length === 6);
check('20 row gate required fields', ov.overtureRowGate('buildings', { id: '1', geometry: {}, sources: [] }).ok
  && !ov.overtureRowGate('buildings', { id: '1' }).ok);
check('20 places confidence gate', !ov.overtureRowGate('places', { id: '1', geometry: {}, names: {}, sources: [], confidence: 0.3 }).ok
  && !ov.overtureRowGate('places', { id: '1', geometry: {}, names: {}, sources: [] }).ok
  && ov.overtureRowGate('places', { id: '1', geometry: {}, names: {}, sources: [], confidence: 0.9 }).ok);
check('20 release age labels', ov.overtureReleaseAge('2026-12-17.0', now).label === 'CURRENT_SNAPSHOT'
  && ov.overtureReleaseAge('2026-09-01.0', now).label === 'STALE_SNAPSHOT'
  && ov.overtureReleaseAge('latest', now).label === 'UNKNOWN_RELEASE');

/* index + wiring */
check('index 11-20 complete, validator clean, no exec', idx.FIFTY_B_LANES.length === 10
  && idx.fiftyBProblems().length === 0 && idx.FIFTY_B_CAN_EXECUTE === false
  && idx.FIFTY_B_LANES.every((l) => l.state !== 'LIVE' && l.probeOwed));
const panel = readFileSync(`${root}src/components/settings/FiftyBLanesPanel.tsx`, 'utf8');
const hooks = readFileSync(`${root}src/components/settings/FunctionHooksPanel.tsx`, 'utf8');
check('panel wired, honest copy', hooks.includes('<FiftyBLanesPanel />') && /never live video/.test(panel) && /NOT_CONNECTED/.test(panel));
console.log(`fifty-b-lanes11-20: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
