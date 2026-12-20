// Ultra-HD Everything: flagship default, 27 modes in 3 families,
// honest imagery truth, drone MOVE/LOOK, shared Earth, anchors.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('ultra-hd-earth');
const m = await loadBundled('src/ultra-hd-earth.ts', 'ultra-hd-earth');

check('flagship Ultra-HD Everything is default', m.defaultEarth().modeId === 'ultra-hd-everything'
  && m.FLAGSHIP_MODE_ID === 'ultra-hd-everything');
const fam = f => m.MAP_MODES.filter(x => x.family === f).length;
check('27 modes: 10 realistic + 9 futuristic + 8 artistic',
  m.MAP_MODES.length === 27 && fam('REALISTIC') === 10 && fam('FUTURISTIC') === 9 && fam('ARTISTIC') === 8);
check('photorealistic/street-reality NOT_CONNECTED, never claimed',
  m.mapModeById('photorealistic-city').truth === 'NOT_CONNECTED'
  && m.mapModeById('street-reality').truth === 'NOT_CONNECTED'
  && m.mapModeById('ultra-hd-everything').note.includes('NOT_CONNECTED'));
check('satellite keyless tiles labelled never-live',
  m.mapModeById('ultra-hd-satellite').truth === 'KEYLESS_TILES'
  && m.ULTRA_HD_RULES.some(r => r.includes('never live footage')));
check('layers 16 with honest truth, buildings NOT_CONNECTED',
  m.EARTH_LAYERS.length === 16
  && m.EARTH_LAYERS.find(l => l.id === 'buildings').truth === 'NOT_CONNECTED'
  && m.EARTH_LAYERS.find(l => l.id === 'imagery').defaultOn === true);
check('quality profiles smart/maximum/cinematic', m.QUALITY_PROFILES.length === 3);
check('altitude bands orbit->street', m.altitudeBand(12000) === 'ORBIT'
  && m.altitudeBand(500) === 'DESCENT' && m.altitudeBand(10) === 'CITY' && m.altitudeBand(0.2) === 'STREET');
check('starfield full at orbit, gone at street, fades between',
  m.starfieldOpacity(12000) > 0.9 && m.starfieldOpacity(0.2) === 0
  && m.starfieldOpacity(100) > 0 && m.starfieldOpacity(100) < 1);

const d = m.defaultEarth();
const moved = m.applyDrone(d, 'UP');
check('MOVE arrows fly (lat changes, heading kept)', moved.lat !== d.lat && moved.heading === d.heading);
const look = m.applyDrone(m.applyDrone(d, 'TOGGLE_CONTROL'), 'LEFT');
check('center toggle to LOOK: arrows turn viewpoint, place kept',
  look.droneControl === 'LOOK' && look.heading === 345 && look.lat === d.lat);
check('hover freezes movement', m.applyDrone({ ...d, hovering: true }, 'UP').lat === d.lat);
check('ascend/descend/zoom/compass', m.applyDrone(d, 'ASCEND').altKm > d.altKm
  && m.applyDrone(d, 'DESCEND').altKm < d.altKm
  && m.applyDrone({ ...d, heading: 90, pitch: 0 }, 'COMPASS').heading === 0);
const roam = m.applyDrone({ ...d, lat: 40.85, lng: -73.9 }, 'ENTER_FREEROAM');
check('drone -> Free Roam become STAR at same place, street altitude',
  roam.surface === 'FREEROAM' && roam.lat === 40.85 && roam.altKm <= 0.2);
check('shared Earth: surface switch keeps place/mode/layers',
  (() => { const s = m.switchSurface({ ...d, modeId: 'hd-cartoon-earth' }, 'EARNINGS');
    return s.surface === 'EARNINGS' && s.lat === d.lat && s.modeId === 'hd-cartoon-earth'; })());
check('crypto anchor fades behind globe, non-geo node always visible',
  m.anchorVisibility(m.CRYPTO_ANCHORS[0], 40.7128, -74.006) > 0.99
  && m.anchorVisibility(m.CRYPTO_ANCHORS[0], -40.7128, 105.994) === 0
  && m.anchorVisibility(m.CRYPTO_ANCHORS[2], 0, 0) === 1
  && m.CRYPTO_ANCHORS[2].lat === null);
check('earnings layers + 8 vehicle profiles',
  m.EARNINGS_EARTH_LAYERS.length === 12 && m.VEHICLE_PROFILES.length === 8);
check('normalize clamps corrupt state, unknown mode -> flagship',
  (() => { const n = m.normalizeEarth({ modeId: 'nope', lat: 999, altKm: -5, layers: { imagery: false, bogus: true } });
    return n.modeId === 'ultra-hd-everything' && n.lat === 85 && n.altKm === 0.05 && n.layers.imagery === false; })());
m.saveEarth({ ...d, modeId: 'night-earth' });
check('persist round-trip', m.loadEarth().modeId === 'night-earth');
localStorage.setItem(m.ULTRA_HD_KEY, '{broken');
check('corrupt storage -> flagship default, never crash', m.loadEarth().modeId === 'ultra-hd-everything');
check('self-check violations empty', m.ultraHdViolations().length === 0);
check('CAN_EXECUTE false', m.ULTRA_HD_CAN_EXECUTE === false);
check('public cameras + NPC life default on, honest truths', m.defaultEarth().layers['public-cameras']===true && m.defaultEarth().layers['simulated-life']===true && m.PUBLIC_CAMERA_SOURCES.length>=9 && m.PUBLIC_CAMERA_SOURCES.some(c=>c.truth==='AGREEMENT_REQUIRED'));
check('camera freshness LIVE/STALE/NO_DATA', m.cameraFreshness(Date.now(),Date.now(),5)==='LIVE' && m.cameraFreshness(Date.now()-86400000,Date.now(),5)==='STALE' && m.cameraFreshness(0,Date.now(),5)==='NO_DATA');
finish(report());
