// Lanes 9-12 (Dec 27): keyless cameras, Overture, Planetary STAC,
// Mobility triage. Pure plan+parse; nothing fetches, nothing live.
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const load = async (f) => import(`data:text/javascript,${encodeURIComponent(
  buildSync({ entryPoints: [`${root}src/${f}`], bundle: true, format: 'esm', write: false }).outputFiles[0].text)}`);
const cam = await load('lanes9-12-cameras.ts');
const ov = await load('lanes9-12-overture.ts');
const pc = await load('lanes9-12-planetary.ts');
const mob = await load('lanes9-12-mobility.ts');
const reg = readFileSync(`${root}src/world-camera-registry.ts`, 'utf8');
const disc = readFileSync(`${root}src/discovery-stac-registry.ts`, 'utf8');

/* Lane 9 */
check('9 sources, validator clean', cam.LANE9_SOURCES.length === 9 && cam.lane9Problems().length === 0, cam.lane9Problems().join(';'));
check('all keyless untested, execution off', cam.LANE9_SOURCES.every((s) => s.access === 'KEYLESS' && s.state === 'CONSUMER_READY_UNTESTED') && cam.LANE9_CAN_EXECUTE === false);
check('8 ids mirror registry candidates, ashcam is the new one',
  cam.LANE9_SOURCES.filter((s) => s.id !== 'usgs-ashcam').every((s) => reg.includes(`'${s.id}'`))
  && !reg.includes('usgs-ashcam'));
check('quebec+taiwan link-out, rest still', cam.LANE9_SOURCES.filter((s) => s.media === 'LINK_OUT').map((s) => s.id).join() === 'quebec511,taiwan-motc');
const fin = cam.parseLane9GeoJson('finland-digitraffic', { features: [
  { geometry: { coordinates: [24.9, 60.1] }, properties: { name: 'A', collectionStatus: 'GATHERING',
    presets: [{ id: 'C1', inCollection: true }, { id: 'C2', inCollection: false }] } },
  { geometry: { coordinates: [25, 61] }, properties: { name: 'B', collectionStatus: 'REMOVED_TEMPORARILY',
    presets: [{ id: 'C3', inCollection: true }] } }] });
check('finland: gathering+inCollection only, pinned still', fin.length === 1 && fin[0].imageUrl === 'https://weathercam.digitraffic.fi/C1.jpg' && /never live video/.test(fin[0].truth));
check('finland plan carries Digitraffic-User', cam.lane9Plan('finland-digitraffic').headers['Digitraffic-User'] === 'MTI6-GTADWIY-COCKPIT');
const qc = cam.parseLane9GeoJson('quebec511', { features: [
  { geometry: { coordinates: [-71.2, 46.8] }, properties: { id: 'Q1', name: 'Q', url: 'https://www.quebec511.info/x' } }] });
check('quebec metadata+link only, no image', qc.length === 1 && qc[0].imageUrl === null && qc[0].linkUrl.startsWith('https://'));
const kc = cam.parseLane9GeoJson('kingcounty-cams', { features: [
  { geometry: { coordinates: [-122.1, 47.4] }, properties: { OBJECTID: 7, name: 'K', imageurl: 'http://info.kingcounty.gov/cam.jpg' } },
  { geometry: { coordinates: [-122.2, 47.5] }, properties: { OBJECTID: 8, name: 'evil', imageurl: 'https://evil.example/cam.jpg' } }] });
check('king: https upgrade pinned host, off-host dropped to null', kc[0].imageUrl === 'https://info.kingcounty.gov/cam.jpg' && kc[1].imageUrl === null);
const dbc = cam.parseLane9Json('drivebc', [
  { id: 856, name: 'Ravine', location: { latitude: 48.4, longitude: -123.4 },
    links: { imageDisplay: '/images/856.jpg' }, last_update_attempt: '2026-12-26T16:14:03-07:00' },
  { id: 857, name: 'stream', location: { latitude: 48, longitude: -123 },
    links: { imageDisplay: '/x.m3u8' } }]);
check('drivebc still+age, stream refused', dbc.length === 1 && dbc[0].capturedAt.includes('2026-12-26'));
const ash = cam.parseLane9Json('usgs-ashcam', { webcams: [
  { webcamCode: 'kilauea-v3-cam', webcamName: 'Kilauea V3', latitude: 19.4, longitude: -155.28,
    hasImages: true, currentImageUrl: 'https://volcview.wr.usgs.gov/ashcam-api/images/webcams/kilauea-v3-cam/current.jpg',
    newestImage: { imageDate: '2026-12-27T00:00:00Z' } },
  { webcamCode: 'ext', latitude: 1, longitude: 1, hasImages: true,
    currentImageUrl: 'https://example.com/cam.jpg' }] });
check('ashcam USGS-host still only', ash.length === 1 && ash[0].id === 'kilauea-v3-cam');
const hk = cam.parseLane9Xml('hongkong-td',
  '<images><image><key>BC101F</key><description>HK</description><latitude>22.3</latitude><longitude>114.16</longitude></image></images>');
check('hongkong xml -> pinned JPG', hk.length === 1 && hk[0].imageUrl === 'https://tdcctv.data.one.gov.hk/BC101F.JPG');
const tw = cam.parseLane9Xml('taiwan-motc',
  '<CCTVList><CCTV><CCTVID>N1</CCTVID><PositionLat>25</PositionLat><PositionLon>121.5</PositionLon><VideoStreamURL>https://cctvn.freeway.gov.tw/abs2mjpg/bmjpg?camera=1</VideoStreamURL></CCTV></CCTVList>');
check('taiwan MJPEG link-out, no derived still', tw.length === 1 && tw[0].imageUrl === null && tw[0].linkUrl.includes('bmjpg'));
const es = cam.parseLane9Xml('spain-dgt',
  '<x><ns2:device id="ES1"><ns2:typeOfDevice>camera</ns2:typeOfDevice><loc:roadName>A-1</loc:roadName><loc:latitude>40.4</loc:latitude><loc:longitude>-3.7</loc:longitude><fse:deviceUrl>https://etraffic.dgt.es/cam.jpg</fse:deviceUrl></ns2:device></x>');
check('spain DATEX still pinned', es.length === 1 && es[0].imageUrl.includes('etraffic.dgt.es'));
check('cap enforced', cam.parseLane9Json('drivebc', Array.from({ length: 100 }, (_, i) =>
  ({ id: i, location: { latitude: 49, longitude: -123 }, links: { imageDisplay: `/images/${i}.jpg` } })), 999).length === 40);

/* Lane 10 */
check('overture validator + registry row exists', ov.overtureProblems().length === 0 && disc.includes("'overture-maps'"));
const plan = ov.overturePlan('buildings', 'building', '2026-11-18.0', [-122.4, 47.5, -122.2, 47.7]);
check('overture buildings plan ODbL share-alike, bbox SQL', !plan.error && plan.shareAlike && plan.duckdbSql.includes('bbox.xmin') && plan.state === 'PLAN_ONLY_NOT_CONNECTED');
check('overture places permissive', ov.overturePlan('places', 'place', '2026-11-18.0', [0, 0, 0.1, 0.1]).shareAlike === false);
check('overture bulk bbox refused', !!ov.overturePlan('buildings', 'building', '2026-11-18.0', [-180, -90, 180, 90]).error);
check('overture unpinned release refused', !!ov.overturePlan('buildings', 'building', 'latest', [0, 0, 0.1, 0.1]).error);
check('overture wrong type refused', !!ov.overturePlan('places', 'building', '2026-11-18.0', [0, 0, 0.1, 0.1]).error);
const files = ov.selectOvertureFiles({ assets: {
  a: { href: 'https://x/theme=buildings/a.parquet', bbox: [-123, 47, -122, 48] },
  b: { href: 'https://x/theme=buildings/b.parquet', bbox: [0, 0, 1, 1] },
  c: { href: 'https://x/theme=buildings/c.parquet' } } }, [-122.4, 47.5, -122.2, 47.7]);
check('overture STAC select intersecting only, no-bbox refused', files.length === 1 && files[0].theme === 'buildings');
check('overture record licence gate', ov.overtureRecordLicence([{ license: 'ODbL-1.0' }]).shareAlike
  && ov.overtureRecordLicence([]).hold && !ov.overtureRecordLicence([{ license: 'CDLA-Permissive-2.0' }]).hold);

/* Lane 11 */
check('pc validator + registry row exists', pc.pcProblems().length === 0 && disc.includes("'planetary-computer'"));
const sp = pc.pcSearchPlan('sentinel-2-l2a', [-122.4, 47.5, -122.2, 47.7], '2026-12-01/2026-12-27', { limit: 999, maxCloud: 20 });
check('pc search plan capped+cloud+dated truth', !sp.error && sp.body.limit === 100
  && sp.body.query['eo:cloud_cover'].lt === 20 && /never live/.test(sp.truth)
  && sp.url === 'https://planetarycomputer.microsoft.com/api/stac/v1/search');
check('pc unknown collection held', !!pc.pcSearchPlan('mystery', [0, 0, 1, 1], '2026-12-01').error);
check('pc bulk bbox refused', !!pc.pcSearchPlan('naip', [-180, -90, 180, 90], '2026-12-01').error);
const items = pc.parsePcItems({ features: [
  { id: 'S2A_1', collection: 'sentinel-2-l2a', bbox: [-123, 47, -122, 48],
    properties: { datetime: '2026-12-20T00:00:00Z', 'eo:cloud_cover': 5 },
    assets: { visual: { href: 'https://acct.blob.core.windows.net/c/visual.tif', type: 'image/tiff' } } },
  { id: 'X', collection: 'mystery', properties: {}, assets: {} }] });
check('pc items dated, unknown collection licence held', items.length === 2
  && /Dated imagery 2026-12-20/.test(items[0].truth) && /UNVERIFIED/.test(items[1].licence)
  && /UNKNOWN datetime/.test(items[1].truth));
check('pc sign plan azure only, no re-sign', !pc.pcSignPlan('https://acct.blob.core.windows.net/c/v.tif').error
  && !!pc.pcSignPlan('https://example.com/v.tif').error
  && !!pc.pcSignPlan('https://acct.blob.core.windows.net/c/v.tif?sig=x').error);

/* Lane 12 */
check('mobility registry complement row exists', disc.includes("'mobility-database'") && disc.includes("relation: 'COMPLEMENT'"));
const csv = [
  'id,data_type,provider,name,location.country_code,status,is_official,urls.direct_download,urls.license,urls.authentication_type,entity_type,static_reference,redirect.id',
  'mdb-1,gtfs,"Agency, Inc",Bus,US,active,true,https://a.example/gtfs.zip,https://a.example/lic,0,,,',
  'mdb-2,gtfs_rt,Agency,RT,US,active,true,https://a.example/rt,https://a.example/lic,0,vp,mdb-1,',
  'mdb-3,gtfs,Keyed,K,US,active,true,https://k.example/gtfs.zip,https://k.example/lic,1,,,',
  'mdb-4,gbfs,NoLic,N,US,active,false,https://n.example/gbfs.json,,0,,,',
  'mdb-5,gtfs,Old,O,US,deprecated,true,https://o.example/gtfs.zip,https://o.example/lic,0,,,mdb-1',
  'mdb-1,gtfs,Dup,D,US,active,true,https://d.example/gtfs.zip,https://d.example/lic,0,,,',
  'mdb-6,gtfs,NoUrl,U,US,active,true,,https://u.example/lic,0,,,',
].join('\n');
const feeds = mob.triageMobilityCsv(csv);
const v = Object.fromEntries(feeds.map((f) => [`${f.id}:${f.provider}`, f.verdict]));
check('mobility verdicts per feed', v['mdb-1:Agency, Inc'] === 'READY_KEYLESS'
  && v['mdb-2:Agency'] === 'READY_KEYLESS' && v['mdb-3:Keyed'] === 'NEEDS_AGENCY_KEY'
  && v['mdb-4:NoLic'] === 'NEEDS_LICENCE_REVIEW' && v['mdb-5:Old'] === 'INACTIVE_OR_DEPRECATED'
  && v['mdb-1:Dup'] === 'DUPLICATE' && v['mdb-6:NoUrl'] === 'NO_PRODUCER_URL', JSON.stringify(v));
check('mobility counts sum', (() => { const c = mob.mobilityCounts(feeds);
  return c.total === 7 && Object.values(c.byVerdict).reduce((a, b) => a + b, 0) === 7 && c.ready === 2; })());
check('mobility rt truth predicted+static ref', /PREDICTED/.test(feeds[1].truth) && feeds[1].staticReference === 'mdb-1');
const ap = mob.mobilityApiPlan('gtfs', { country: 'US' });
check('mobility api plan env-name only', ap.url.includes('/v1/gtfs_feeds') && ap.auth.includes('MTI6_MOBILITY_DATABASE_REFRESH_TOKEN'));
check('no execution anywhere', cam.LANE9_CAN_EXECUTE === false && ov.OVERTURE_CAN_EXECUTE === false
  && pc.PC_CAN_EXECUTE === false && mob.MOBILITY_CAN_EXECUTE === false);
console.log(`lanes9-12: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
