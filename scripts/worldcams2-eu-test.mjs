// Lane D world cameras EU (owner Dec 29 2026): scope counts
// parts=sum, classifications, no duplicate action, Norway
// mock-fetch leg. TS module checked as source text (existing
// scoped-test convention); proxy imported and exercised.
import { readFileSync } from 'node:fs';
import {
  handleWorldcams2EuLeg, WORLDCAMS2_EU_ACTIONS, worldcams2EuCanExecute,
} from '../netlify/functions/mti6-proxy-worldcams2-eu.mjs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/worldcams2-eu.ts');
/* Rows: ['Country', 'EU', 'G|F|C', 'from', 'to', ...] */
const rows = [...src.matchAll(/\['([^']+)', '([A-Z]{2})', '([GFC])', '([WCKG])', '([WCKG])',/g)]
  .map((m) => ({ country: m[1], region: m[2], origin: m[3], from: m[4], to: m[5] }));
check('scope 43 rows', rows.length === 43);
check('unique countries', new Set(rows.map((r) => r.country)).size === 43);
const count = (fn) => rows.filter(fn).length;
check('gap origin 19', count((r) => r.origin === 'G') === 19);
check('faded origin 10', count((r) => r.origin === 'F') === 10);
check('catalog origin 14', count((r) => r.origin === 'C') === 14);
check('origin parts sum', 19 + 10 + 14 === rows.length);
const wired = count((r) => r.to === 'W'), catalog = count((r) => r.to === 'C');
const faded = count((r) => r.to === 'K'), gap = count((r) => r.to === 'G');
console.log('classes wired/catalog/faded/gap', wired, catalog, faded, gap, 'total', rows.length);
check('class counts 1/18/10/14', wired === 1 && catalog === 18 && faded === 10 && gap === 14);
check('class parts sum 43', wired + catalog + faded + gap === 43);
check('EU gaps 17 + AN gaps 2',
  count((r) => r.origin === 'G' && r.region === 'EU') === 17
  && count((r) => r.origin === 'G' && r.region === 'AN') === 2);
const promoted = rows.filter((r) => r.from !== r.to).map((r) => r.country).sort();
console.log('promoted/reclassified', promoted);
check('promotions exact', JSON.stringify(promoted) === JSON.stringify(
  ['Bosnia and Herz.', 'Croatia', 'Hungary', 'Moldova', 'Montenegro', 'Norway', 'Serbia']));
check('only Norway wired', rows.filter((r) => r.to === 'W')
  .every((r) => r.country === 'Norway'));
check('Croatia catalog->faded', rows.some((r) =>
  r.country === 'Croatia' && r.from === 'C' && r.to === 'K'));
for (const s of ['Reachable is not licensed', 'NEAR-LIVE_STILL',
  'WORLDCAMS2_EU_CAN_EXECUTE = false', 'worldcams2EuProblems',
  'worldcams2EuCounts', "evidenceDate: '2026-12-29'"])
  check(`module has ${s}`, src.includes(s));
check('no execute', worldcams2EuCanExecute() === false);

/* New action disjoint from existing + research2928 actions. */
const existing = ['cameras.nyc', 'cameras.california', 'cameras.maryland',
  'cameras.louisiana', 'cameras.utah', 'cameras.windy', 'cameras.nsw',
  'cameras.seattle', 'cameras.kingcounty', 'cameras.finland',
  'cameras.hongkong', 'cameras.spain', 'cameras.drivebc', 'cameras.ashcam',
  'austin.cameras', 'iceland.webcams', 'cameras.singapore', 'cameras.calgary',
  'cameras.livetrafficcam', 'cameras.quebec', 'cameras.taiwan'];
check('new action disjoint', WORLDCAMS2_EU_ACTIONS.every((a) => !existing.includes(a)));
check('new actions exact', JSON.stringify(WORLDCAMS2_EU_ACTIONS) === '["cameras.norway"]');

/* Mock-fetch Norway leg. */
const mock = (status, body) => async (url) => {
  mock.lastUrl = url;
  return { status, ok: status >= 200 && status < 300,
    json: async () => body, text: async () => body };
};
const leg = async (a, p, f) => {
  const r = await handleWorldcams2EuLeg(a, p, f);
  return r === null ? null : { status: r.status, ...(await r.json()) };
};
const feat = (props, coords) => ({ type: 'Feature', properties: props,
  geometry: { type: 'Point', coordinates: coords } });
let r = await leg('cameras.norway', { limit: 10 }, mock(200, { type: 'FeatureCollection', features: [
  feat({ CAMERA_ID: '1001', DESCRIPTION: 'E6 Oslo', ROAD_NUMBER: 'E6',
    STATUS_STILL_IMAGE_AVAILABILITY: 'stillImageAvailable',
    STILL_IMAGE_URL: 'https://kamera.atlas.vegvesen.no/api/images/1001',
    LAST_UPDATE_TIME: '2026-12-29T10:00:00Z' }, [10.75, 59.91]),
  feat({ CAMERA_ID: '1002', DESCRIPTION: 'faulty',
    STATUS_STILL_IMAGE_AVAILABILITY: 'videoOrImagesUnavailableDueToCameraFault',
    STILL_IMAGE_URL: 'https://kamera.atlas.vegvesen.no/api/images/1002' }, [10.8, 59.9]),
  feat({ CAMERA_ID: '1003', DESCRIPTION: 'bad host',
    STILL_IMAGE_URL: 'https://evil.example/x.jpg' }, [10.8, 59.9]),
  feat({ CAMERA_ID: '1004', DESCRIPTION: 'stream not still',
    STILL_IMAGE_URL: 'https://kamera.atlas.vegvesen.no/x.m3u8' }, [10.8, 59.9]),
  feat({ CAMERA_ID: '1005', DESCRIPTION: 'no coords',
    STILL_IMAGE_URL: 'https://kamera.atlas.vegvesen.no/api/images/1005' }, [0, 0]),
] }));
check('norway ok+label', r.ok && r.data.label === 'NEAR-LIVE_STILL'
  && r.data.connection === 'CONFIGURED_UNTESTED' && r.data.execution === 'DISABLED');
check('norway faulty/badhost/stream/nocoords dropped',
  r.data.count === 1 && r.data.reportedTotal === 5
  && r.data.results[0].id === '1001' && r.data.results[0].media === 'NEAR-LIVE_STILL');
check('norway licence+attribution', /NLOD 2\.0/.test(r.data.licence)
  && r.data.attribution === 'Statens vegvesen');
check('norway upstream pinned', mock.lastUrl.startsWith(
  'https://ogckart-sn1.atlas.vegvesen.no/ogc/features/v1/collections/datex_3_1:CctvSimple_v2/items'));
r = await leg('cameras.norway', {}, mock(200, { type: 'FeatureCollection', features: [] }));
check('empty = NO_DATA not zero-claim', r.ok && r.data.state === 'NO_DATA' && r.data.count === 0);
r = await leg('cameras.norway', {}, mock(429, {}));
check('429 hard stop', !r.ok && r.status === 429);
r = await leg('cameras.norway', {}, mock(402, {}));
check('402 hard stop', !r.ok && r.status === 402);
r = await leg('cameras.norway', {}, mock(403, {}));
check('403 = revert-to-faded signal', !r.ok && /revert Norway to faded/.test(r.error.message));
check('unknown action null', (await leg('cameras.nope', {}, mock(200, {}))) === null);
check('unknown key rejected', !(await leg('cameras.norway',
  { url: 'https://evil.example' }, mock(200, {}))).ok);
check('limit bounded', !(await leg('cameras.norway', { limit: 999 }, mock(200, {}))).ok);
check('shape mismatch NO_DATA', !(await leg('cameras.norway', {}, mock(200, {}))).ok);

/* Docs carry the 24-row probe table + integrator owed. */
const docs = read('docs/WORLDCAMS2-EU-2026-12-29.md');
for (const name of rows.filter((x) => x.origin !== 'G').map((x) => x.country))
  check(`docs probe row ${name}`, docs.includes(name));
for (const name of rows.filter((x) => x.origin === 'G').map((x) => x.country))
  check(`docs gap row ${name}`, docs.includes(name));
check('docs counts parts=sum', docs.includes('1 + 18 + 10 + 14 = 43'));

console.log(`worldcams2-eu: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
