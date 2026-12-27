/* API Lane C cameras (2026-12-27): keyless gateway legs parsers +
 * handler mapping (mock fetch, nothing live), probe records,
 * dispatch/guard/census wiring pinned to source. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const loadTs = async (f) => import(`data:text/javascript,${encodeURIComponent(
  buildSync({ entryPoints: [`${root}src/${f}`], bundle: true, format: 'esm', write: false }).outputFiles[0].text)}`);
const gw = await import(`${root}netlify/functions/mti6-proxy-cameras-keyless.mjs`);
const rec = await loadTs('api-lane-c-cameras.ts');
const lane9 = await loadTs('lanes9-12-cameras.ts');

check('7 keyless legs, records clean, execution off',
  gw.KEYLESS_CAMERA_ACTIONS.length === 7 && rec.laneCProblems().length === 0
  && rec.LANE_C_CAN_EXECUTE === false && rec.LANE_C_COUNTS.liveClaims === 0);
check('preview probes: california/louisiana/utah/maryland/nsw tested, nyc blocked',
  rec.LANE_C_PREVIEW_PROBES.filter((r) => r.state === 'CONNECTION_TESTED').length === 6
  && rec.LANE_C_PREVIEW_PROBES.find((r) => r.id === 'nyc').state === 'BLOCKED_AGREEMENT');
check('next steps honest: tomtom/mapbox not configured, anam rejected, simli no-data, opensky upstream',
  rec.LANE_C_NEXT_STEP_RECORDS.map((r) => r.state).join()
    === 'NOT_CONFIGURED,AUTH_REJECTED,NOT_CONFIGURED,MEASURED_NO_DATA,UPSTREAM_ERROR');

const feat = (props, coords = [-122.3, 47.6]) =>
  ({ properties: props, geometry: { coordinates: coords } });
const sea = gw.parseSeattle({ features: [feat({ OBJECTID: 1, LOCATION: '1st Ave', UNITID: 'U1', SERVSTAT: 'IN SERVICE', OWNERSHIP: 'SDOT', Creator: 'staff-name' })] });
check('seattle LOCATION_ONLY, no image, staff field dropped',
  sea.results[0].media === 'LOCATION_ONLY' && sea.results[0].imageUrl === null
  && !JSON.stringify(sea).includes('staff-name'));
const king = gw.parseKingCounty({ features: [
  feat({ OBJECTID: 2, Location: 'K', ImageURL: 'http://info.kingcounty.gov/c.jpg', CurrentStatus: 'OK' }),
  feat({ OBJECTID: 3, Location: 'evil', ImageURL: 'https://evil.example/c.jpg' })] });
check('king pinned https still, off-host dropped',
  king.results.length === 1 && king.results[0].imageUrl === 'https://info.kingcounty.gov/c.jpg');
const fin = gw.parseFinland({ features: [
  feat({ id: 'C1', name: 'kt51', collectionStatus: 'GATHERING', dataUpdatedTime: '2026-12-27T03:25:37Z',
    presets: [{ id: 'C101', inCollection: true }, { id: 'C102', inCollection: false }] }, [24.9, 60.1]),
  feat({ id: 'C2', collectionStatus: 'REMOVED', presets: [{ id: 'C201', inCollection: true }] }, [25, 61])] });
check('finland gathering+inCollection preset still, capturedAt null',
  fin.results.length === 1 && fin.results[0].imageUrl === 'https://weathercam.digitraffic.fi/C101.jpg'
  && fin.results[0].capturedAt === null);
const hk = gw.parseHongKong('<image-list><image><key>H429F</key><district>Southern</district><description>Aberdeen</description><latitude>22.24845</latitude><longitude>114.1505</longitude><url>https://tdcctv.data.one.gov.hk/H429F.JPG</url></image></image-list>');
check('hongkong pinned JPG', hk.count === 1 && hk.results[0].imageUrl.endsWith('/H429F.JPG'));
const es = gw.parseSpain('<d2:payload><ns2:device id="176130"><ns2:typeOfDevice>camera</ns2:typeOfDevice><ns2:lastUpdateOfDeviceInformation>2025-10-28T14:19:42+01:00</ns2:lastUpdateOfDeviceInformation><loc:roadName>A-62</loc:roadName><loc:latitude>42.2624</loc:latitude><loc:longitude>-3.9403</loc:longitude><lse:province>BURGOS</lse:province><fse:deviceUrl>https://etraffic.dgt.es/camarasEtraffic/176130.jpg</fse:deviceUrl></ns2:device></d2:payload>');
check('spain device block still, capturedAt null (device time separate)',
  es.results.length === 1 && es.results[0].title === 'A-62 BURGOS'
  && es.results[0].capturedAt === null && !!es.results[0].deviceInfoUpdatedAt);
const dbc = gw.parseDriveBc([{ id: 753, name: 'Ravine', highway: '1',
  location: { type: 'Point', coordinates: [-124.85, 49.52] },
  links: { imageDisplay: '/images/753.jpg?t=123' },
  last_update_attempt: '2026-12-27T06:00:00-07:00', marked_stale: true, is_on: true }]);
check('drivebc coordinates point, cachebuster stripped, stale labelled',
  dbc.results[0].lat === 49.52 && dbc.results[0].imageUrl === 'https://www.drivebc.ca/images/753.jpg'
  && dbc.results[0].stale === true && dbc.results[0].capturedAt.includes('2026-12-27'));
const ash = gw.parseAshcam({ webcams: [
  { webcamCode: 'kilauea-v3-cam', webcamName: 'Kilauea', latitude: 19.4, longitude: -155.28,
    hasImages: true, currentImageUrl: 'https://volcview.wr.usgs.gov/ashcam-api/images/webcams/kilauea-v3-cam/current.jpg',
    newestImage: { imageDate: '2026-12-27T00:00:00Z' } },
  { webcamCode: 'ext', latitude: 1, longitude: 1, hasImages: true, currentImageUrl: 'https://example.com/c.jpg' }] });
check('ashcam USGS-host still only', ash.results.length === 1);

/* handler mapping with mock fetch */
const mock = (status, body) => async () => ({ status, ok: status >= 200 && status < 300,
  text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
let r = await gw.handleKeylessCameras('cameras.drivebc', { limit: 1 },
  mock(200, [{ id: 1, name: 'A', location: { coordinates: [-123, 49] },
    links: { imageDisplay: '/images/1.jpg' }, last_update_attempt: '2026-12-27T00:00:00Z' }]));
let body = await r.json();
check('handler drivebc RESULTS + attribution + execution disabled',
  r.status === 200 && body.data.state === 'RESULTS' && /Open Government Licence/.test(body.data.attribution)
  && body.data.execution === 'DISABLED' && /never.*live/i.test(body.data.note));
r = await gw.handleKeylessCameras('cameras.ashcam', {}, mock(403, 'blocked'));
body = await r.json();
check('handler ashcam 403 -> UPSTREAM_BLOCKED, no evasion claim',
  r.status === 502 && body.error.code === 'UPSTREAM_BLOCKED');
r = await gw.handleKeylessCameras('cameras.finland', {}, mock(429, ''));
body = await r.json();
check('handler 429 hard stop mapping', r.status === 429 && body.error.code === 'RATE_LIMITED');
r = await gw.handleKeylessCameras('cameras.spain', { limit: 99 }, mock(200, '<x/>'));
check('handler limit guard before fetch', r.status === 400);
r = await gw.handleKeylessCameras('cameras.quebec', {}, mock(200, {}));
check('quebec has no gateway still leg (link-out)', r.status === 400);

/* client parsers fixed to measured shapes */
const dbc2 = lane9.parseLane9Json('drivebc', [{ id: 753, name: 'R',
  location: { type: 'Point', coordinates: [-124.85, 49.52] },
  links: { imageDisplay: '/images/753.jpg?t=1' }, last_update_attempt: '2026-12-27T06:00:00-07:00' }]);
check('lane9 drivebc coordinates fixed', dbc2.length === 1 && dbc2[0].lat === 49.52);
const es2 = lane9.parseLane9Xml('spain-dgt',
  '<x><ns2:device id="9"><ns2:typeOfDevice>camera</ns2:typeOfDevice><loc:roadName>A-1</loc:roadName><loc:latitude>40.4</loc:latitude><loc:longitude>-3.7</loc:longitude><fse:deviceUrl>https://etraffic.dgt.es/9.jpg</fse:deviceUrl></ns2:device></x>');
check('lane9 spain device fixed', es2.length === 1 && es2[0].imageUrl.includes('etraffic.dgt.es'));
const king2 = lane9.parseLane9GeoJson('kingcounty-cams', { features: [
  feat({ OBJECTID: 7, Location: 'K', ImageURL: 'https://info.kingcounty.gov/c.jpg' })] });
check('lane9 king ImageURL/Location fixed', king2[0].imageUrl.includes('info.kingcounty.gov') && king2[0].name === 'K');

/* wiring pinned to source */
const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
const census = readFileSync(`${root}src/gateway-action-census.ts`, 'utf8');
check('dispatch+status+guard+census carry all 7 legs',
  gw.KEYLESS_CAMERA_ACTIONS.every((a) => proxy.includes(`"${a}"`)
    && guard.includes(`"${a}": "keyless"`) && census.includes(`'${a}'`)));
check('no private/enforcement camera source, no stream-as-still',
  !/private|enforcement|speed.?camera/i.test(JSON.stringify(gw.KEYLESS_CAMERA_LEGS).replace(/excluded/g, ''))
  && gw.parseDriveBc([{ id: 1, location: { coordinates: [-123, 49] },
    links: { imageDisplay: '/x.m3u8' } }]).results.length === 0);
console.log(`api-lane-c-cameras: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
