// World Camera Network + Media Library (Lane G 2026-12-30).
// Plain node, no install (Node >=22 type-stripping).
import { readFileSync } from 'node:fs';
import * as N from '../src/world-camera-network.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const line = (p, n) => read(p).split('\n')[n - 1] ?? '';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

/* Already-in evidence lines say what the audit cites. */
check('census:120 179=12+28+10+129 NOT done',
  line('src/gateway-action-census.ts', 120).includes('179 = wired 12 + catalog 28 + faded 10 + gap 129')
  && line('src/gateway-action-census.ts', 120).includes('whole-world NOT done'));
check('registry:18 source-level WorldCameraSource',
  line('src/world-camera-registry.ts', 18).includes('WorldCameraSource'));
check('registry rules prose public only',
  read('src/world-camera-registry.ts').includes('NO PRIVATE CAMERAS'));
check('engine categories exist', read('src/world-camera-engine.ts').includes('CAMERA_CATEGORIES'));
check('geo camera point kind', read('src/world-geo-entity.ts').includes("'camera'"));
check('real-photo-pack RealPhoto', line('src/real-photo-pack.ts', 27).includes('RealPhoto'));
check('town-media templates', read('src/town-media.ts').includes('wikimedia-commons'));
check('camera-safety owner separate', read('src/camera-safety.ts').includes('OwnerCamera'));

/* Self / counts */
check('self problems empty', N.worldCameraNetworkProblems().length === 0);
const counts = N.worldCameraNetworkCounts();
check('7 continents + 7 discovery lists', counts.continents === 7 && counts.discoveryLists === 7);
check('8 media kinds', counts.mediaKinds === 8
  && JSON.stringify(N.MEDIA_KINDS) === JSON.stringify(
    ['SATELLITE','STREET_LEVEL','HISTORICAL','LANDMARK','WEBCAM_STILL','TERRAIN','USER_AUTHORIZED','PANORAMA_360']));
check('zero invented rows', counts.newCameraRowsCatalogued === 0 && counts.newMediaRowsCatalogued === 0);
check('179 sums, not done', 12 + 28 + 10 + 129 === counts.coverage179.total
  && counts.coverage179.wholeWorldDone === false);
check('every continent hunt list excludes private CCTV',
  N.REGION_DISCOVERY.every((d) => /private CCTV/i.test(d.exclusions) && d.huntAuthorityTypes.length >= 2));
check('AN hunt is station-only (no traffic authority)',
  !N.regionDiscovery('AN').huntAuthorityTypes.some((t) => /highway|511/i.test(t)));
check('AF note names largest gap, no coverage claim',
  /gap/i.test(N.regionDiscovery('AF').huntOrderNote));

/* Camera record fixtures (synthetic, example.invalid) */
const NOW = Date.parse('2026-12-30T12:00:00Z');
const baseCam = () => ({
  id: 'example-cam-1', name: 'Example Junction', category: 'city',
  location: { continent: 'NA', country: 'Exampleland', state: 'Ex State',
    city: 'Ex City', neighborhood: 'Old Town', street: 'Main St',
    building: null, coords: { lat: 40.1, lon: -73.9 } },
  provider: 'Example City Open Data',
  feed: { type: 'STILL_PHOTO', url: 'https://example.invalid/cam1.jpg',
    sourceUrl: 'https://example.invalid/cameras' },
  access: 'PUBLIC_AUTHORIZED', scope: 'PUBLIC_SPACE',
  authorization: { basis: 'OPEN_DATA_LICENCE',
    evidenceUrl: 'https://example.invalid/licence' },
  licence: 'CC BY 4.0', attribution: 'Example City',
  refresh: { cadenceMin: 5 },
  freshness: { lastUpdateMs: NOW - 2 * 60_000 },
  status: 'NEAR_LIVE', observedPlaying: null, reachable: true,
});
check('valid public still = ACCEPTED_BRIGHT',
  N.validateWorldCameraRecord(baseCam(), NOW).verdict === 'ACCEPTED_BRIGHT');
for (const access of ['PRIVATE_CCTV','PRIVATE_RESIDENTIAL','ENFORCEMENT','CREDENTIAL_GATED','UNKNOWN_ACCESS']) {
  const r = baseCam(); r.access = access;
  const v = N.validateWorldCameraRecord(r, NOW);
  check(`access ${access} REFUSED`, v.verdict === 'REFUSED' && v.refusals.length > 0);
}
for (const scope of ['PRIVATE_PREMISES','RESIDENTIAL_INTERIOR','ENFORCEMENT','UNKNOWN_SCOPE']) {
  const r = baseCam(); r.scope = scope;
  check(`scope ${scope} REFUSED`, N.validateWorldCameraRecord(r, NOW).verdict === 'REFUSED');
}
{ const r = baseCam(); r.authorization.basis = 'UNKNOWN_BASIS';
  check('unknown authorization REFUSED', N.validateWorldCameraRecord(r, NOW).verdict === 'REFUSED'); }
for (const url of ['https://user:pass@example.invalid/cam.jpg',
  'https://example.invalid/cam.jpg?api_key=abc123',
  'https://example.invalid/cam.jpg?token=abc',
  'rtsp://example.invalid/stream']) {
  const r = baseCam(); r.feed.url = url;
  check(`credential URL refused: ${url.split('?')[0]}…`,
    N.validateWorldCameraRecord(r, NOW).verdict === 'REFUSED'
    && N.credentialUrlReason(url) !== null);
}
check('clean URL no credential reason',
  N.credentialUrlReason('https://example.invalid/cam.jpg?id=42') === null);
{ const r = baseCam(); r.licence = 'UNKNOWN';
  const v = N.validateWorldCameraRecord(r, NOW);
  check('licence UNKNOWN faded not bright', v.verdict === 'ACCEPTED_FADED'); }
{ const r = baseCam(); r.location.coords = null;
  check('coords UNKNOWN faded', N.validateWorldCameraRecord(r, NOW).verdict === 'ACCEPTED_FADED'); }
{ const r = baseCam(); r.location.coords = { lat: 0, lon: 0 };
  check('0,0 INVALID', N.validateWorldCameraRecord(r, NOW).verdict === 'INVALID'); }
{ const r = baseCam(); r.location.city = null; // neighborhood/street now orphaned
  check('hierarchy break INVALID', N.validateWorldCameraRecord(r, NOW).verdict === 'INVALID'); }
{ const r = baseCam(); r.status = 'LIVE'; // still claimed live
  check('still claimed LIVE INVALID (derived mismatch)',
    N.validateWorldCameraRecord(r, NOW).verdict === 'INVALID'); }
{ const r = baseCam(); r.freshness.lastUpdateMs = NOW - 60 * 60_000; r.status = 'STALE';
  check('stale still accepted faded',
    N.validateWorldCameraRecord(r, NOW).verdict === 'ACCEPTED_FADED'); }
{ const r = baseCam(); r.feed.type = 'LINK_OUT'; r.status = 'UNKNOWN';
  check('link-out faded', N.validateWorldCameraRecord(r, NOW).verdict === 'ACCEPTED_FADED'); }
{ const r = baseCam(); r.provider = 'UNKNOWN';
  check('unknown provider INVALID', N.validateWorldCameraRecord(r, NOW).verdict === 'INVALID'); }

/* Media library fixtures */
const baseMedia = () => ({
  id: 'example-media-1', title: 'Example Landmark', kind: 'LANDMARK',
  location: { continent: 'EU', country: 'Exampleland', state: null,
    city: 'Ex City', neighborhood: null, street: null, building: null,
    coords: { lat: 48.1, lon: 2.3 } },
  capturedAt: '2024-05-01',
  source: { provider: 'Wikimedia Commons',
    sourceUrl: 'https://example.invalid/file', mediaUrl: 'https://example.invalid/img.jpg' },
  attribution: 'Photo by Example, CC BY 4.0', licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0',
  userAuthorization: null, isLive: false,
});
check('valid dated landmark = ACCEPTED_BRIGHT',
  N.validateMediaRecord(baseMedia()).verdict === 'ACCEPTED_BRIGHT');
check('date label dated never live',
  /Dated 2024-05-01/.test(N.mediaDateLabel(baseMedia()))
  && /not live/.test(N.mediaDateLabel(baseMedia())));
{ const r = baseMedia(); r.claimedLive = true;
  check('claimed LIVE INVALID', N.validateMediaRecord(r).verdict === 'INVALID'); }
{ const r = baseMedia(); r.licence = 'UNKNOWN';
  check('licence UNKNOWN faded', N.validateMediaRecord(r).verdict === 'ACCEPTED_FADED'); }
{ const r = baseMedia(); r.capturedAt = null; r.kind = 'SATELLITE';
  const v = N.validateMediaRecord(r);
  check('undated satellite faded + UNKNOWN label',
    v.verdict === 'ACCEPTED_FADED' && /Date UNKNOWN/.test(v.dateLabel)); }
{ const r = baseMedia(); r.kind = 'WEBCAM_STILL'; r.capturedAt = null;
  check('undated webcam-still faded', N.validateMediaRecord(r).verdict === 'ACCEPTED_FADED'); }
{ const r = baseMedia(); r.kind = 'USER_AUTHORIZED'; r.userAuthorization = null;
  check('user media without authorization REFUSED',
    N.validateMediaRecord(r).verdict === 'REFUSED'); }
{ const r = baseMedia(); r.kind = 'USER_AUTHORIZED';
  r.userAuthorization = 'Owner authorized 2026-12-30, public display scope';
  check('user media with authorization accepted',
    N.validateMediaRecord(r).verdict === 'ACCEPTED_BRIGHT'); }
{ const r = baseMedia(); r.source.mediaUrl = 'https://example.invalid/i.jpg?password=x';
  check('media credential URL REFUSED', N.validateMediaRecord(r).verdict === 'REFUSED'); }
{ const r = baseMedia(); r.licence = '';
  check('blank licence INVALID (UNKNOWN is the faded value)',
    N.validateMediaRecord(r).verdict === 'INVALID'); }
for (const kind of N.MEDIA_KINDS) {
  const r = baseMedia(); r.kind = kind;
  if (kind === 'USER_AUTHORIZED') r.userAuthorization = 'Owner authorized, public scope';
  check(`kind ${kind} validates bright`, N.validateMediaRecord(r).verdict === 'ACCEPTED_BRIGHT');
}
check('rules name refusals + never live',
  N.WORLD_CAMERA_NETWORK_RULES.some((r) => /REFUSED/.test(r))
  && N.WORLD_CAMERA_NETWORK_RULES.some((r) => /never LIVE/.test(r)));
check('execution disabled', N.WORLD_CAMERA_NETWORK_CAN_EXECUTE === false);

console.log(`world-camera-network: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
