/* Lane L method fetchers tests (2026-12-30). Pure parsers,
 * fetch injected + tripwire: no network, no execution. */
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

let fetches = 0;
globalThis.fetch = () => { fetches++; throw new Error('TRIPWIRE'); };
const { check, report } = makeChecks('method-fetchers');
const worktree = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let m;
if (existsSync(path.join(worktree, 'node_modules', '.bin', 'esbuild'))) {
  m = await loadBundled('src/method-fetchers.ts', 'method-fetchers');
} else {
  m = await import(pathToFileURL(
    path.join(worktree, 'src/method-fetchers.ts')).href);
}

/* registry counts */
const c = m.methodFetcherCounts();
check('validator clean', m.methodFetcherProblems().length === 0,
  m.methodFetcherProblems().join(';'));
check('19 methods: 1 wired/14 parser-seam/2 existing-seam/1 recognized/1 not-connected',
  c.methods === 19 && c.wiredEvidenced === 1 && c.seamParserBuilt === 14
  && c.seamPartialExisting === 2 && c.recognizedOnly === 1
  && c.notConnected === 1, JSON.stringify(c));
check('execution disabled', m.METHOD_FETCHERS_EXECUTION === 'DISABLED');

/* guards */
check('unknown licence blocks display',
  m.sourceProblems({ licence: 'UNKNOWN', attribution: 'x' })
    .includes('licence-unknown-display-blocked'));
check('attribution required',
  m.sourceProblems({ licence: 'OPEN_ATTRIBUTION', attribution: '' })
    .includes('attribution-missing'));
const fresh = m.freshnessLabel(1_000_000, 60_000, 1_030_000);
check('freshness never LIVE', !/LIVE/.test(fresh.label)
  && fresh.label === 'WITHIN_DECLARED_WINDOW');
check('stale past window', m.freshnessLabel(0, 1000, 5000).label === 'STALE');
check('unknown age honest', m.freshnessLabel(null, 1000, 5).label
  === 'UNKNOWN_AGE');

/* injected fetch */
const okFetch = async () => ({ status: 200,
  headers: { get: () => 'text/plain' }, text: async () => 'hi' });
check('injected fetch OK', (await m.fetchKeylessText(
  'https://example.org/x', okFetch)).state === 'OK');
check('http refused', (await m.fetchKeylessText(
  'http://example.org/x', okFetch)).state === 'REFUSED');
check('key param refused', (await m.fetchKeylessText(
  'https://example.org/x?api_key=abc', okFetch)).state === 'REFUSED');
check('credentials-in-url refused', (await m.fetchKeylessText(
  'https://u:p@example.org/x', okFetch)).state === 'REFUSED');
const f429 = async () => ({ status: 429,
  headers: { get: () => null }, text: async () => '' });
check('429 hard stop', (await m.fetchKeylessText(
  'https://example.org/x', f429)).state === 'HARD_STOP_429');

/* RSS / Atom */
const rss = m.parseRssAtom(`<?xml version="1.0"?><rss version="2.0">
<channel><title>News &amp; More</title>
<item><title><![CDATA[Big <story>]]></title><link>https://e.org/1</link>
<guid>g1</guid><pubDate>Wed, 30 Dec 2026 12:00:00 GMT</pubDate>
<description>d</description></item></channel></rss>`);
check('rss parsed', rss.kind === 'RSS' && rss.items.length === 1
  && rss.items[0].title === 'Big <story>' && rss.items[0].publishedAtMs > 0,
  JSON.stringify(rss));
const atom = m.parseRssAtom(`<feed xmlns="http://www.w3.org/2005/Atom">
<title>Feed</title><entry><title>E1</title>
<link href="https://e.org/a"/><id>urn:1</id>
<updated>2026-12-30T12:00:00Z</updated></entry></feed>`);
check('atom parsed', atom.kind === 'ATOM' && atom.items[0].link
  === 'https://e.org/a' && atom.items[0].publishedAtMs > 0);
check('xxe entity refused', m.parseRssAtom(
  '<!DOCTYPE x [<!ENTITY e "v">]><rss></rss>').problems.length > 0);
check('garbage feed honest', m.parseRssAtom('<html/>').kind === 'UNKNOWN');

/* GeoJSON */
const gj = m.parseGeoJson({ type: 'FeatureCollection', features: [
  { type: 'Feature', geometry: { type: 'Point', coordinates: [-73.9, 40.8] },
    properties: {} },
  { type: 'Feature', geometry: null, properties: {} }] });
check('geojson ok + bbox', gj.featureCount === 2 && gj.problems.length === 0
  && gj.bbox[0] === -73.9, JSON.stringify(gj));
check('geojson out-of-range flagged', m.parseGeoJson({ type: 'Feature',
  geometry: { type: 'Point', coordinates: [999, 0] } }).problems
  .includes('coordinate-out-of-range'));

/* OGC */
const wms = m.parseOgcCapabilities(`<WMS_Capabilities version="1.3.0">
<Service><Title>Maps</Title></Service><Capability><Layer>
<Name>root</Name><Layer><Name>roads</Name></Layer></Layer>
<Request><GetMap><Format>image/png</Format></GetMap></Request>
</Capability></WMS_Capabilities>`);
check('wms caps', wms.service === 'WMS' && wms.version === '1.3.0'
  && wms.layers.includes('roads') && wms.formats.includes('image/png'),
  JSON.stringify(wms));
const wfs = m.parseOgcCapabilities(`<WFS_Capabilities version="2.0.0">
<FeatureTypeList><FeatureType><Name>ns:parcels</Name></FeatureType>
</FeatureTypeList></WFS_Capabilities>`);
check('wfs caps', wfs.service === 'WFS'
  && wfs.featureTypes[0] === 'ns:parcels');
const wmts = m.parseOgcCapabilities(`<Capabilities version="1.0.0"
xmlns="http://www.opengis.net/wmts/1.0"><Contents>
<Layer><ows:Identifier>BlueMarble</ows:Identifier></Layer>
<TileMatrixSet><ows:Identifier>GoogleMapsCompatible</ows:Identifier>
</TileMatrixSet></Contents></Capabilities>`);
check('wmts caps', wmts.service === 'WMTS'
  && wmts.tileMatrixSets.includes('GoogleMapsCompatible'),
  JSON.stringify(wmts));
check('ogc exception not caps', m.parseOgcCapabilities(
  '<ExceptionReport><Exception><ExceptionText>bad</ExceptionText>'
  + '</Exception></ExceptionReport>').problems
  .includes('ogc-exception-report-not-capabilities'));
check('ogc url built', (m.ogcRequestUrl('https://e.org/wms',
  { service: 'WMS', request: 'GetMap', layers: 'roads',
    bbox: [-74, 40, -73, 41] }).url ?? '').includes('layers=roads'));
check('ogc inverted bbox refused', m.ogcRequestUrl('https://e.org/wms',
  { service: 'WMS', request: 'GetMap', bbox: [1, 1, 0, 0] }).url === null);

/* CSV / JSON */
const csv = m.parseCsv('a,b\r\n"1, one","say ""hi"""\r\n2,plain\r\n');
check('csv rfc4180', csv.rows.length === 2
  && csv.rows[0].a === '1, one' && csv.rows[0].b === 'say "hi"');
check('csv ragged flagged', m.parseCsv('a,b\n1\n').problems
  .includes('csv-ragged-row'));
const jd = m.parseJsonDataset('{"data":[{"x":1},{"x":2,"y":3}]}');
check('json dataset', jd.rows.length === 2 && jd.columns.join() === 'x,y');

/* GTFS */
const gtfs = m.validateGtfsStatic({
  'agency.txt': 'agency_name\nMTA\n',
  'routes.txt': 'route_id\nR1\n',
  'stops.txt': 'stop_id,stop_lat,stop_lon\nS1,40.8,-73.9\n',
  'trips.txt': 'trip_id,route_id\nT1,R1\n',
  'stop_times.txt': 'trip_id,stop_id\nT1,S1\n',
  'calendar.txt': 'service_id\nWKD\n',
});
check('gtfs static valid + scheduled label', gtfs.problems.length === 0
  && /SCHEDULED/.test(gtfs.label), JSON.stringify(gtfs));
check('gtfs missing file flagged', m.validateGtfsStatic({})
  .problems.includes('gtfs-missing-agency.txt'));
check('gtfs dangling trip flagged', m.validateGtfsStatic({
  'agency.txt': 'agency_name\nA\n', 'routes.txt': 'route_id\nR\n',
  'stops.txt': 'stop_id\nS\n', 'trips.txt': 'trip_id\nT\n',
  'stop_times.txt': 'trip_id,stop_id\nNOPE,S\n',
  'calendar.txt': 'service_id\nW\n' }).problems
  .includes('gtfs-stop-time-unknown-trip'));
const rt = m.parseGtfsRtJson({ header: { gtfsRealtimeVersion: '2.0',
  timestamp: 1798675200 }, entity: [{ id: '1', tripUpdate: {} },
  { id: '2', vehicle: {} }, { id: '3', alert: {} }] });
check('gtfs-rt json', rt.entities === 3 && rt.tripUpdates === 1
  && rt.headerTimestampMs === 1798675200000 && /PREDICTED/.test(rt.label));

/* STAC */
const stac = m.parseStac({ type: 'Feature', id: 'scene-1',
  license: 'CC0-1.0', assets: { visual: {} }, links: [{ rel: 'self' }],
  properties: { datetime: '2026-12-29T00:00:00Z' } });
check('stac item', stac.kind === 'Feature' && stac.licence === 'CC0-1.0'
  && stac.assetKeys[0] === 'visual' && stac.datetimeMs > 0);
check('stac licence missing blocks', m.parseStac(
  { type: 'Collection', id: 'c', links: [{ rel: 'items' }] }).problems
  .includes('stac-licence-missing-display-blocked'));

/* HLS / MJPEG */
const master = m.parseHlsPlaylist('#EXTM3U\n#EXT-X-STREAM-INF:'
  + 'BANDWIDTH=800000,RESOLUTION=640x360\nlow.m3u8\n');
check('hls master, never live claim', master.kind === 'MASTER'
  && master.variants[0].bandwidth === 800000
  && /never|CANDIDATE/.test(master.label));
const vod = m.parseHlsPlaylist('#EXTM3U\n#EXT-X-TARGETDURATION:6\n'
  + '#EXTINF:6,\nseg1.ts\n#EXT-X-ENDLIST\n');
check('hls vod labelled recorded', vod.hasEndList && /not live/.test(vod.label));
check('mjpeg boundary', m.mjpegBoundary(
  'multipart/x-mixed-replace; boundary=--frame') === '--frame');
check('jpeg frame is a still', /STILL/.test(m.sniffJpegFrame(
  new Uint8Array([0xff, 0xd8, 1, 2, 0xff, 0xd9])).label));

/* GitHub metadata */
const gh = m.parseGithubRepoMetadata({ full_name: 'o/r',
  stargazers_count: 5, license: { spdx_id: 'MIT' }, archived: false,
  pushed_at: '2026-12-30T00:00:00Z', default_branch: 'main' });
check('github metadata + not-live label', gh.fullName === 'o/r'
  && gh.licenceSpdx === 'MIT' && /not live/.test(gh.label));

/* manual import / local / device seam */
check('manual csv classified', m.classifyManualImport(
  { name: 'data.csv', sizeBytes: 10, headText: 'a,b' }).kind === 'CSV');
check('manual zip recognized only', m.classifyManualImport(
  { name: 'gtfs.zip', sizeBytes: 10 }).kind === 'GTFS_ZIP_RECOGNIZED');
check('manual mismatch flagged', m.classifyManualImport(
  { name: 'data.json', sizeBytes: 10, headText: 'nope' }).problems
  .includes('extension-content-mismatch-json'));
check('local seam v3, no bump', m.LOCAL_STORE_SEAM.indexedDbVersion === 3
  && /FORBIDDEN/.test(m.LOCAL_STORE_SEAM.versionBump));
check('local record envelope guards', m.localRecordProblems(
  { id: '', savedAtMs: NaN, payloadKind: '',
    source: { licence: 'UNKNOWN', attribution: '' } }).length >= 4);
check('rtsp seam not connected, always refused',
  m.OWNER_DEVICE_SEAM.status === 'NOT_CONNECTED'
  && m.ownerDeviceRequestProblems({ method: 'rtsp', ownerOwned: true,
    ownerRuled: true }).includes('not-connected-no-connect-function-exists'));
check('third-party device refused', m.ownerDeviceRequestProblems(
  { method: 'rtsp', ownerOwned: false, ownerRuled: false })
  .includes('not-owner-owned-device-refused'));

check('no network touched', fetches === 0, String(fetches));
finish(report);
