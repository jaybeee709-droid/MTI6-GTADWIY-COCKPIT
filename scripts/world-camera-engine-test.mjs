// World Camera Engine (Lane B 2026-12-30): 12 categories, info
// window, status derivation, broken links. Plain node, no install
// (Node >=22 type-stripping imports the .ts engine directly).
import { readFileSync } from 'node:fs';
import * as E from '../src/world-camera-engine.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const line = (p, n) => read(p).split('\n')[n - 1] ?? '';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

/* Already-in evidence lines really say what the audit cites. */
check('census:120 coverage 179=12+28+10+129 NOT done',
  line('src/gateway-action-census.ts', 120).includes('179 = wired 12 + catalog 28 + faded 10 + gap 129')
  && line('src/gateway-action-census.ts', 120).includes('whole-world NOT done'));
check('registry:73 DriveBC tested', line('src/world-camera-registry.ts', 73).includes('CONNECTION_TESTED_DATED'));
check('research30:15 DriveBC already-in', line('src/research30-cameras.ts', 15).includes('ALREADY_IN_CONNECTION_TESTED'));
check('registry:159 scopes are geographic not 12 categories',
  line('src/world-camera-registry.ts', 159).includes('CAMERA_SCOPES')
  && !line('src/world-camera-registry.ts', 159).includes('airport'));
check('fifty-b:19 freshness has no OFFLINE', line('src/fifty-b-cameras.ts', 19).includes('UNKNOWN_AGE')
  && !line('src/fifty-b-cameras.ts', 19).includes('OFFLINE'));
check('town:126 nearbyCameras exists', line('src/town-cameras.ts', 126).includes('nearbyCameras'));
check('camera-safety:65 still never live video', line('src/camera-safety.ts', 65).includes('NEAR-LIVE STILL'));
check('registry:71 NPS key stored', line('src/world-camera-registry.ts', 71).includes('KEY_STORED_NOT_TESTED'));
check('registry:74 Finland weather', line('src/world-camera-registry.ts', 74).includes('road weather'));
check('registry:89 explore wildlife link-out', line('src/world-camera-registry.ts', 89).includes('LINK_OUT'));
check('registry:98 ashcam tested', line('src/world-camera-registry.ts', 98).includes('CONNECTION_TESTED_DATED'));
check('registry:123 surfline beach link-out', line('src/world-camera-registry.ts', 123).includes('LINK_OUT'));

/* Category registry */
const want = ['highway-traffic','city','transit','airport','harbor-marina','beach',
  'mountain','national-park','weather','wildlife','construction','tourist'];
check('exactly the 12 categories in order',
  JSON.stringify(E.CAMERA_CATEGORIES.map((c) => c.id)) === JSON.stringify(want));
check('engine self-problems empty', E.worldCameraEngineProblems().length === 0);
check('179 parts sum, whole-world not done',
  12 + 28 + 10 + 129 === E.WORLD_TRAFFIC_COVERAGE_179.total
  && E.WORLD_TRAFFIC_COVERAGE_179.wholeWorldDone === false);
check('no category claims whole-world', E.CAMERA_CATEGORIES.every((c) => c.wholeWorldDone === false));
check('every category has evidence+note',
  E.CAMERA_CATEGORIES.every((c) => c.evidence.length > 0 && c.note.length > 0));
const cov = (id) => E.cameraCategory(id)?.coverage;
check('highway+city WIRED', cov('highway-traffic') === 'WIRED' && cov('city') === 'WIRED');
check('transit/airport/construction UNKNOWN_GAP',
  ['transit','airport','construction'].every((id) => cov(id) === 'UNKNOWN_GAP'));
check('harbor/beach/wildlife/tourist CATALOG_LINK_OUT',
  ['harbor-marina','beach','wildlife','tourist'].every((id) => cov(id) === 'CATALOG_LINK_OUT'));
check('mountain/weather WIRED_PARTIAL, park FADED_BLOCKED',
  cov('mountain') === 'WIRED_PARTIAL' && cov('weather') === 'WIRED_PARTIAL'
  && cov('national-park') === 'FADED_BLOCKED');
const counts = E.cameraCategoryCounts();
check('category counts sum 12, 3 unknown gaps',
  counts.total === 12 && Object.values(counts.byCoverage).reduce((a, b) => a + b, 0) === 12
  && counts.unknownGap.length === 3);
check('unknown category lookup null', E.cameraCategory('space') === null);
check('canExecute false', E.WORLD_CAMERA_ENGINE_CAN_EXECUTE === false);

/* Status derivation */
const NOW = Date.parse('2026-12-30T19:00:00Z');
const min = 60_000;
const st = (o) => E.deriveCameraStatus({ nowMs: NOW, lastUpdateMs: NOW, ...o });
check('fresh still NEAR_LIVE never LIVE',
  st({ feedKind: 'STILL_PHOTO', cadenceMin: 2 }) === 'NEAR_LIVE');
check('still at 3x cadence NEAR_LIVE, beyond STALE',
  st({ feedKind: 'STILL_PHOTO', cadenceMin: 2, lastUpdateMs: NOW - 6 * min }) === 'NEAR_LIVE'
  && st({ feedKind: 'STILL_PHOTO', cadenceMin: 2, lastUpdateMs: NOW - 7 * min }) === 'STALE');
check('still >24h OFFLINE',
  st({ feedKind: 'STILL_PHOTO', lastUpdateMs: NOW - 25 * 3600_000 }) === 'OFFLINE');
check('still no timestamp UNKNOWN',
  st({ feedKind: 'STILL_PHOTO', lastUpdateMs: null }) === 'UNKNOWN');
check('future stamp UNKNOWN',
  st({ feedKind: 'STILL_PHOTO', lastUpdateMs: NOW + 60 * min }) === 'UNKNOWN');
check('stream playing LIVE', st({ feedKind: 'LIVE_VIDEO_STREAM', playing: true }) === 'LIVE');
check('stream unmeasured UNKNOWN not LIVE',
  st({ feedKind: 'LIVE_VIDEO_STREAM', playing: null, lastUpdateMs: null }) === 'UNKNOWN');
check('stream recent but not playing UNKNOWN',
  st({ feedKind: 'LIVE_VIDEO_STREAM', playing: false }) === 'UNKNOWN');
check('stream playing but stamp ancient STALE',
  st({ feedKind: 'LIVE_VIDEO_STREAM', playing: true, lastUpdateMs: NOW - 3 * 3600_000 }) === 'STALE');
check('link-out/location UNKNOWN, none OFFLINE, unreachable OFFLINE',
  st({ feedKind: 'LINK_OUT' }) === 'UNKNOWN'
  && st({ feedKind: 'LOCATION_ONLY' }) === 'UNKNOWN'
  && st({ feedKind: 'NONE' }) === 'OFFLINE'
  && st({ feedKind: 'STILL_PHOTO', reachable: false }) === 'OFFLINE');
check('labels honest',
  E.cameraStatusLabel('NEAR_LIVE', 'STILL_PHOTO').includes('not live video')
  && E.cameraStatusLabel('LIVE', 'LIVE_VIDEO_STREAM').includes('LIVE VIDEO'));

/* Broken links */
const bl = (p) => E.classifyBrokenLink(p);
check('404 permanent OFFLINE weekly recheck keep record',
  bl({ httpStatus: 404 }).state === 'BROKEN_PERMANENT'
  && bl({ httpStatus: 404 }).displayStatus === 'OFFLINE'
  && bl({ httpStatus: 404 }).retryAfterMin === 10080
  && bl({ httpStatus: 404 }).showSourceLinkOut === true);
check('403 gate BLOCKED not broken', bl({ httpStatus: 403 }).state === 'BLOCKED');
check('403 signed-url expiry re-query transient',
  bl({ httpStatus: 403, signedUrlMayHaveExpired: true }).state === 'BROKEN_TRANSIENT'
  && bl({ httpStatus: 403, signedUrlMayHaveExpired: true }).retryAfterMin === 5);
check('429/5xx/timeout transient backoff keep last-good stale',
  [bl({ httpStatus: 429 }), bl({ httpStatus: 503 }), bl({ error: 'TIMEOUT' })]
    .every((x) => x.state === 'BROKEN_TRANSIENT' && x.keepLastGoodLabelledStale && x.retryAfterMin > 0));
check('200 HTML changed, never a frame', bl({ httpStatus: 200, contentType: 'text/html' }).state === 'CHANGED');
check('200 image OK but status not assumed', bl({ httpStatus: 200, contentType: 'image/jpeg' }).state === 'OK'
  && bl({ httpStatus: 200, contentType: 'image/jpeg' }).displayStatus === 'UNKNOWN');
check('no probe UNKNOWN', bl({}).state === 'UNKNOWN' && bl({}).displayStatus === 'UNKNOWN');
check('redirect loop permanent', bl({ error: 'REDIRECT_LOOP' }).state === 'BROKEN_PERMANENT');

/* Info window */
const base = {
  cameraId: 'drivebc:1', category: 'highway-traffic', lat: 49.2, lon: -123.1,
  locationLabel: 'Hwy 1 near Vancouver', country: 'Canada',
  stateProvince: 'British Columbia', city: 'Vancouver', name: 'Hwy 1 camera',
  feedKind: 'STILL_PHOTO', feedUrl: 'https://example.invalid/cam.jpg',
  sourceUrl: 'https://www.drivebc.ca/', provider: 'DriveBC',
  attribution: 'DriveBC', licence: 'Open Government Licence – British Columbia',
  lastUpdateMs: NOW - 2 * min, cadenceMin: 10, nearbyCameraIds: ['drivebc:2'],
};
const w = E.buildCameraInfoWindow(base, NOW);
check('window fields complete',
  w.location.label && w.country === 'Canada' && w.stateProvince && w.city && w.name
  && w.feed.kind === 'STILL_PHOTO' && w.source.provider && w.lastUpdateMs
  && w.status === 'NEAR_LIVE' && w.statusLabel.includes('not live video'));
check('window actions expand/zoom/fullscreen/nearby/return',
  w.actions.expand && w.actions.zoom && w.actions.fullscreen
  && w.actions.nearby && w.actions.returnToGlobe === true);
check('valid window no problems', E.validateCameraInfoWindow(w, NOW).length === 0);
const linkW = E.buildCameraInfoWindow({ ...base, category: 'beach', feedKind: 'LINK_OUT',
  feedUrl: null, lastUpdateMs: null }, NOW);
check('link-out window UNKNOWN, no inline expand/fullscreen, return stays',
  linkW.status === 'UNKNOWN' && !linkW.actions.expand && !linkW.actions.fullscreen
  && linkW.actions.returnToGlobe === true
  && E.validateCameraInfoWindow(linkW, NOW).length === 0);
const offW = E.buildCameraInfoWindow({ ...base, reachable: false,
  broken: bl({ httpStatus: 404 }) }, NOW);
check('offline broken window honest + valid',
  offW.status === 'OFFLINE' && !offW.actions.expand
  && E.validateCameraInfoWindow(offW, NOW).length === 0);
const bad = (mut) => E.validateCameraInfoWindow({ ...w, ...mut }, NOW);
check('validator rejects still labelled LIVE',
  bad({ status: 'LIVE', statusLabel: 'LIVE VIDEO — playing now' })
    .some((x) => x.includes('STILL_PHOTO labelled LIVE')));
check('validator rejects status/derived mismatch',
  bad({ status: 'STALE', statusLabel: E.cameraStatusLabel('STALE', 'STILL_PHOTO') }).length > 0);
check('validator rejects bad lat, empty provider, self-nearby, js url',
  bad({ location: { lat: 999, lon: 0, label: 'x' } }).length > 0
  && bad({ source: { provider: '', attribution: 'a', licence: 'l' } }).length > 0
  && bad({ nearbyCameraIds: ['drivebc:1'] }).length > 0
  && bad({ feed: { ...w.feed, url: 'javascript:alert(1)' } }).length > 0);
check('validator rejects empty-string city (null is UNKNOWN)',
  bad({ city: '' }).some((x) => x.includes('city')));
check('rules state still-never-live + 179 split',
  E.WORLD_CAMERA_ENGINE_RULES.some((r) => r.includes('NEVER LIVE VIDEO'))
  && E.WORLD_CAMERA_ENGINE_RULES.some((r) => r.includes('129 gap')));

console.log(`world-camera-engine: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
