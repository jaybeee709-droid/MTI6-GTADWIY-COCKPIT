// Lane E world traffic cameras (owner Dec 29): registry
// counts/labels/no-duplicate + mock-fetch gateway legs.
import { readFileSync } from 'node:fs';
import {
  handleResearch2928WorldcamsLeg, RESEARCH2928_WORLDCAMS_ACTIONS,
  research2928WorldcamsCanExecute,
} from '../netlify/functions/mti6-proxy-research2928-worldcams.mjs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

/* Registry: spine names must equal geo spine exactly. */
const reg = read('src/research2928-worldcams.ts');
const spineEnc = [...reg.matchAll(/'((?:[A-Za-zÀ-ÿ.'|; -]|\\')+)' \+/g)].map((m) => m[1]).join('').replace(/\\'/g, "'")
  + (reg.match(/'([A-Za-zÀ-ÿ.'|; -]+)';\n\/\* Overrides/)?.[1] ?? '');
const spineRows = spineEnc.split(';').filter(Boolean)
  .map((e) => e.split('|'));
check('spine 177 rows', spineRows.length === 177);
check('spine regions valid', spineRows.every(([, r]) =>
  ['NA', 'SA', 'EU', 'AF', 'AS', 'OC', 'AN'].includes(r)));
check('spine unique', new Set(spineRows.map(([c]) => c)).size === 177);
const geoSrc = read('js/data/world-map.js');
globalThis.self = globalThis;
eval(geoSrc);
const geoNames = globalThis.WorldMapData.countries.map((c) => c.n).sort();
check('spine == geo countries exactly',
  JSON.stringify(spineRows.map(([c]) => c).sort()) === JSON.stringify(geoNames));
const regionTotals = {};
for (const [, r] of spineRows) regionTotals[r] = (regionTotals[r] ?? 0) + 1;
check('region parts sum 177',
  Object.values(regionTotals).reduce((a, b) => a + b, 0) === 177);
console.log('spine regions', regionTotals);

/* Overrides: class counts derived from encoded rows. */
const ov = [...reg.matchAll(/\['([^']+)', '([WCKG])',/g)];
const ovByClass = {};
for (const [, , k] of ov) ovByClass[k] = (ovByClass[k] ?? 0) + 1;
const wired = (ovByClass.W ?? 0) + 2; // + HK/SG supplemental
const catalog = ovByClass.C ?? 0;
const faded = ovByClass.K ?? 0;
const gap = 177 - ov.length + (ovByClass.G ?? 0);
console.log('classes wired/catalog/faded/gap', wired, catalog, faded, gap,
  'total', wired + catalog + faded + gap);
check('class parts sum 179 (177 spine + 2 supplemental)',
  wired + catalog + faded + gap === 179);
check('overrides all in spine', ov.every(([, c]) =>
  spineRows.some(([s]) => s === c)));
check('supplemental HK+SG wired', reg.includes("country: 'Hong Kong'")
  && reg.includes("country: 'Singapore'") && reg.includes('supplemental: true'));
for (const s of ['WIRED_KEYLESS', 'CATALOG_OFFICIAL_LINK',
  'KEYED_OR_AGREEMENT_FADED', 'NO_DATA_GAP', 'NEAR-LIVE_STILL',
  'worldCamProblems', 'worldCamCounts', 'worldCamPin', 'worldCamPickerId'])
  check(`registry has ${s}`, reg.includes(s));
check('honest not-done + reachable!=licensed',
  reg.includes('Whole-world is NOT done') && reg.includes('Reachable is not licensed'));
check('no execute', reg.includes('WORLDCAMS_CAN_EXECUTE = false')
  && research2928WorldcamsCanExecute() === false);

/* No duplicate vs existing actions (census + Lane B). */
const census = read('src/gateway-action-census.ts');
const existing = ['cameras.nyc', 'cameras.california', 'cameras.maryland',
  'cameras.louisiana', 'cameras.utah', 'cameras.windy', 'cameras.nsw',
  'cameras.seattle', 'cameras.kingcounty', 'cameras.finland',
  'cameras.hongkong', 'cameras.spain', 'cameras.drivebc', 'cameras.ashcam',
  'austin.cameras', 'iceland.webcams'];
check('existing 14 in census', existing.slice(0, 14)
  .every((a) => census.includes(`'${a}'`)));
check('new actions disjoint', RESEARCH2928_WORLDCAMS_ACTIONS
  .every((a) => !existing.includes(a)));
check('new actions 5', RESEARCH2928_WORLDCAMS_ACTIONS.length === 5);
check('registry actions match gateway', RESEARCH2928_WORLDCAMS_ACTIONS
  .every((a) => reg.includes(`'${a}'`)));

/* Mock-fetch gateway legs. */
const mock = (status, body) => async (url) => {
  mock.lastUrl = url;
  return { status, ok: status >= 200 && status < 300,
    json: async () => body, text: async () => body };
};
const leg = async (a, p, f) => {
  const r = await handleResearch2928WorldcamsLeg(a, p, f);
  return r === null ? null : { status: r.status, ...(await r.json()) };
};
let r = await leg('cameras.singapore', { limit: 2 },
  mock(200, { items: [{ timestamp: '2026-12-29T00:00:00+08:00', cameras: [
    { camera_id: '2701', image: 'https://images.data.gov.sg/api/traffic-images/2026/12/x.jpg',
      location: { latitude: 1.29, longitude: 103.85 }, timestamp: '2026-12-29T00:00:00+08:00' },
    { camera_id: 'bad', image: 'https://evil.example/x.jpg',
      location: { latitude: 1.3, longitude: 103.8 } },
    { camera_id: '2702', image: 'https://images.data.gov.sg/y.jpg',
      location: { latitude: 1.35, longitude: 103.9 } },
  ] }] }));
check('singapore ok+label', r.ok && r.data.label === 'NEAR-LIVE_STILL'
  && r.data.connection === 'CONFIGURED_UNTESTED' && r.data.execution === 'DISABLED');
check('singapore host pinned, bad dropped', r.data.count === 2
  && r.data.reportedTotal === 3);
check('singapore licence carried', /Singapore Open Data Licence/.test(r.data.licence));

r = await leg('cameras.calgary', {},
  mock(200, [
    { description: 'Deerfoot Tr and Memorial Dr', quadrant: 'NE',
      camera_url: { url: 'https://trafficcam.calgary.ca/loc1.jpg' },
      point: { coordinates: [-114.02, 51.05] } },
    { description: 'bad host', camera_url: { url: 'https://evil.example/x.jpg' },
      point: { coordinates: [-114.0, 51.0] } },
  ]));
check('calgary ok host pinned', r.ok && r.data.count === 1
  && r.data.results[0].media === 'NEAR-LIVE_STILL');

r = await leg('cameras.livetrafficcam',
  { state: 'wa', limit: 5 },
  mock(200, { cams: [
    { id: 1, name: 'I-90 Snoqualmie', slug: 'i90', lat: 47.4, lng: -121.4,
      route: 'I-90', state: 'WA', live_status: 'live',
      last_live_at: '2026-12-29T00:00:00Z',
      official_url: 'https://wsdot.wa.gov/cam', attribution: 'Camera: WSDOT' },
    { id: 2, name: 'no coords', lat: null, lng: null },
  ] }));
check('livetrafficcam metadata only', r.ok && r.data.count === 1
  && r.data.results[0].imageUrl === null
  && r.data.results[0].media === 'LOCATION_ONLY'
  && r.data.results[0].attribution === 'Camera: WSDOT');
check('livetrafficcam bad state rejected',
  !(await leg('cameras.livetrafficcam',
    { state: 'WAS' }, mock(200, {}))).ok);

r = await leg('cameras.quebec', {},
  mock(200, { features: [
    { properties: { nom: 'A-40 Montréal' },
      geometry: { coordinates: [-73.6, 45.5] } },
    { properties: {}, geometry: { coordinates: [0, 0] } },
  ] }));
check('quebec metadata link-out', r.ok && r.data.count === 1
  && r.data.results[0].imageUrl === null && r.data.label === 'LOCATION_ONLY');

r = await leg('cameras.taiwan', {},
  mock(200, '<CCTVList><CCTV><CCTVID>fb-1</CCTVID><PositionLat>25.0</PositionLat>'
    + '<PositionLon>121.5</PositionLon>'
    + '<VideoStreamURL>https://tisvcloud.freeway.gov.tw/x.mjpg</VideoStreamURL></CCTV>'
    + '<CCTV><CCTVID>bad</CCTVID><PositionLat>0</PositionLat><PositionLon>0</PositionLon></CCTV>'
    + '</CCTVList>'));
check('taiwan link-out gov.tw only', r.ok && r.data.count === 1
  && r.data.results[0].media === 'LINK_OUT' && r.data.results[0].imageUrl === null
  && /freeway\.gov\.tw/.test(r.data.results[0].officialUrl));

/* Hard stops + unknown + validation. */
r = await leg('cameras.singapore', {}, mock(429, {}));
check('429 hard stop', !r.ok && r.status === 429);
r = await leg('cameras.calgary', {}, mock(402, {}));
check('402 hard stop', !r.ok && r.status === 402);
check('unknown action null',
  (await leg('cameras.nope', {}, mock(200, {}))) === null);
check('unknown key rejected',
  !(await leg('cameras.singapore',
    { url: 'https://evil.example' }, mock(200, {}))).ok);
check('limit bounded',
  !(await leg('cameras.singapore',
    { limit: 999 }, mock(200, {}))).ok);
r = await leg('cameras.singapore', {},
  mock(200, { items: [{ cameras: [] }] }));
check('empty = NO_DATA not zero-claim', r.ok && r.data.state === 'NO_DATA'
  && r.data.count === 0);

console.log(`research2928-worldcams: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
