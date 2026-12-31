// World camera registry (owner Dec 26 21:03): free authorized
// world feeds, honest live/still/blocked, no scraping private.
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const reg = read('src/world-camera-registry.ts');
const data = read('src/worlds/WorldGlobe-camera-data.ts');
const src2 = read('src/worlds/WorldGlobe-camera-sources-2.ts');
const panel = read('src/components/settings/WorldCameraRegistryPanel.tsx');
const hooks = read('src/components/settings/FunctionHooksPanel.tsx');
const doc = read('docs/WORLD-CAMERA-REGISTRY-2026-12-26.md');

const ids = [...data.matchAll(/\{ id: '([a-z0-9]+)', label:/g)].map((m) => m[1]);
check('map legs >=28 incl toronto', ids.length >= 28 && ids.includes('toronto'));
check('every map leg has registry meta', ids.every((id) => reg.includes(`  ${id}: {`)));
check('toronto fetcher + dispatch', src2.includes('fetchToronto') && src2.includes("case 'toronto'"));
check('toronto official arcgis', src2.includes('gis.toronto.ca/arcgis/rest/services/cot_geospatial2/FeatureServer/3'));
for (const id of ['nps-webcams','511ny','drivebc','finland-digitraffic','norway-datex','spain-dgt','germany-autobahn','singapore-lta','hongkong-td','taiwan-motc','japan-jartic','nsw-livetraffic','queensland-qldtraffic','southafrica-sanral','kenya-ntsa','brazil-dnit','earthcam','skylinewebcams','explore-org','youtube-official'])
  check(`candidate ${id}`, reg.includes(`'${id}'`));
for (const s of ['WIRED_MAP','WIRED_GATEWAY','RECORDED_LIVE_DATED','KEY_STORED_NOT_TESTED','CANDIDATE_FREE','LINK_OUT','BLOCKED_AGREEMENT','BLOCKED_APPROVAL','BLOCKED_NO_OFFICIAL_API','EMPTY_UPSTREAM'])
  check(`state ${s}`, reg.includes(s));
check('nycdot blocked agreement', /nycdot:.*BLOCKED_AGREEMENT/s.test(reg));
check('511ny blocked approval do-not-reapply', reg.includes('do not re-apply'));
check('windy dated not live video', reg.includes('2026-12-18') && reg.includes('never live video'));
check('rules no private/scraping/face', reg.includes('NO PRIVATE CAMERAS') && reg.includes('NO SCRAPING') && reg.includes('NO FACE RECOGNITION'));
check('commercial last', reg.includes('Commercial cameras last'));
check('licence+attribution fields', reg.includes('licence:') && reg.includes('attribution:'));
check('counts+search+covering helpers', reg.includes('worldCameraCounts') && reg.includes('searchWorldCameras') && reg.includes('camerasCovering'));
check('panel mounted', hooks.includes('WorldCameraRegistryPanel') && panel.includes('World cameras'));
check('panel honest words', panel.includes('BLOCKED — GATE') && panel.includes('Still is still'));
check('doc honest', doc.includes('Blocked is a gate') && doc.includes('never labelled live video'));
check('no secret names', !/MTI6_[A-Z_]+_API_KEY/.test(reg));
for (const id of ['ohio-ohgo','nc-drivenc','az511','idaho511','alaska511','seattle-sdot','kingcounty-cams','nvroads','wi511','pa511','tn-smartway','sweden-trafikverket','austria-asfinag','korea-molit','quebec511','manitoba511','nasa-iss-youtube','usgs-volcano-youtube','feratel-partner','panomax-partner','surfline-cams'])
  check(`all-cameras ${id}`, reg.includes(`'${id}'`));
check('us coverage all states', reg.includes('US_CAMERA_COVERAGE') && reg.includes("WY:'NO_OFFICIAL_FREE_API'") && reg.includes("PR:'NO_OFFICIAL_FREE_API'"));
check('world coverage + youtube yes', reg.includes('WORLD_CAMERA_COVERAGE') && reg.includes('YouTube:') && panel.includes('official embeds only'));
check('private excluded', reg.includes('Private/enforcement') || doc.includes('Private/enforcement'));
console.log(`world-camera-registry: ${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
