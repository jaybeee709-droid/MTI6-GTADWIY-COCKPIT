// Free-Roam + Drone realism providers: elements, transports, honesty.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('freeroam-drone-realism');
const m = await loadBundled('src/freeroam-drone-realism.ts', 'freeroam-drone-realism');
const viewer = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
const gtadwiy = readFileSync(path.join(WORKTREE, 'src/worlds/GtadwiyWorld.tsx'), 'utf8');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/RealismProvidersPanel.tsx'), 'utf8');
check('every element Daniel named present: water buildings people animals sky',
  ['WATER','BUILDINGS','PEOPLE','ANIMALS','SKY_SUN','WEATHER_CLOUDS','VEHICLES','TREES_NATURE']
    .every(e => m.realismByElement(e).length > 0));
check('transports named plain: https tiles/api, local, sim, socket, wireless, rpc',
  ['HTTPS_TILES_API','HTTPS_API','LOCAL_CESIUMJS','LOCAL_SIM','WEBSOCKET_LIVE','DEVICE_WIRELESS','RPC_NOT_FOR_MAPS']
    .every(t => m.REALISM_PROVIDERS.some(p => p.transport === t)));
check('rpc never scenery, socket candidate not live, AISStream dead noted',
  m.realismProvider('rpc-not-scenery').state === 'NOT_USED_FOR_SCENERY'
  && m.realismProvider('live-moving-sockets').state === 'CANDIDATE_NOT_CONNECTED'
  && m.realismProvider('live-moving-sockets').truth.includes('DEAD'));
check('people/animals/vehicles SIM labelled, never real life',
  ['npc-people-sim','animals-sim','vehicles-sim'].every(id => {
    const p = m.realismProvider(id);
    return p.simulated && p.state === 'WIRED_LOCAL_SIM' && p.truth.includes('SIM'); }));
check('google buildings key stored preview only tap only; windy not connected',
  m.realismProvider('google-photoreal-buildings').state === 'KEY_STORED_PREVIEW_ONLY'
  && m.realismProvider('google-photoreal-buildings').tapOnly
  && m.realismProvider('windy-weather').truth.includes('not connected'));
check('sky/water local wired, openweather painted on tap only, violations empty',
  m.realismProvider('cesium-sky-sun-moon').state === 'WIRED_LOCAL'
  && m.realismProvider('cesium-water-effect').state === 'WIRED_LOCAL'
  && m.realismProvider('openweather-sky-data').state === 'RECORDED_LIVE_PAINTED_ON_TAP'
  && m.realismProvider('openweather-sky-data').tapOnly === true
  && m.realismViolations().length === 0 && m.REALISM_CAN_EXECUTE === false);
check('drone + free-roam photoreal decision, sim life, no transport lie',
  ['DRONE','FREE_ROAM'].every(mode => {
    const d = m.decideRealism({mode, ultraTap:true, hasToken:true, googleLoaded:true, webgl:true, online:true, altitudeM:300});
    return d.tier === 'GOOGLE_PHOTOREAL' && d.peopleSimulated && d.animalsSimulated
      && !d.rpcForScenery && !d.socketLiveClaimed
      && d.elements.WATER === 'cesium-water-effect'
      && d.elements.SKY_SUN === 'cesium-sky-sun-moon'; }));
check('no token = free aerial honest, no webgl = built-in 2d',
  m.decideRealism({mode:'FREE_ROAM',ultraTap:true,hasToken:false,googleLoaded:false,webgl:true,online:true,altitudeM:50}).tier === 'FREE_AERIAL'
  && m.decideRealism({mode:'DRONE',ultraTap:true,hasToken:true,googleLoaded:true,webgl:false,online:true,altitudeM:300}).tier === 'BUILT_IN_2D');
check('viewer wired: real-clock sky, water effect, SIM birds/critters/vehicles',
  viewer.includes('JulianDate.now') && viewer.includes('showWaterEffect=true')
  && viewer.includes('🐦 SIM') && viewer.includes('🦌 SIM') && viewer.includes('🚗 SIM')
  && viewer.includes('ANIMAL_COUNT=20') && viewer.includes('VEHICLE_COUNT=8'));
check('free-roam screen mounts Cesium Earth + realism panel, lazy, autoOpen free',
  gtadwiy.includes('FREE-ROAM + DRONE — EARTH') && gtadwiy.includes('autoOpen')
  && gtadwiy.includes('RealismProvidersPanel') && panel.includes('RPC')
  && panel.includes('never real life'));
check('no secret hardcoded', !/eyJ[A-Za-z0-9_-]{20,}/.test(viewer + panel));
finish(report);
