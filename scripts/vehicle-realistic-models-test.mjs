// Realistic vehicle/aircraft/boat models: parts, LOD, live truth.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('vehicle-realistic-models');
const m = await loadBundled('src/vehicle-realistic-models.ts', 'vehicle-realistic-models');
const src = readFileSync(path.join(WORKTREE, 'src/vehicle-realistic-models.ts'), 'utf8');
const viewer = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
const globe = readFileSync(path.join(WORKTREE, 'src/worlds/CesiumGlobe.tsx'), 'utf8');

check('9 model kinds across road/air/water with true-metre dims + parts',
  m.VEHICLE_MODELS.length === 9
  && ['car','truck','bus','train','motorcycle','plane','helicopter','boat','ship']
    .every(k => { const v = m.vehicleModel(k);
      return v.parts.length >= 5 && v.dimsM.length > 0 && v.dimsM.width > 0; })
  && m.vehicleModel('plane').dimsM.width >= 30
  && m.vehicleModel('ship').dimsM.length >= 150
  && m.vehicleModel('car').dimsM.length < 5);
check('plane has fuselage/wings/fin/engines, boat hull/cabin, car wheels/cabin',
  ['fuselage','wing','fin','engine-l','engine-r']
    .every(n => m.vehicleModel('plane').parts.some(p => p.name === n))
  && ['hull','bow','cabin'].every(n =>
    m.vehicleModel('boat').parts.some(p => p.name === n))
  && m.vehicleModel('car').parts.filter(p => p.name === 'wheel').length === 4);
check('LOD: NEAR full parts, MID silhouette only, FAR none; LOW never NEAR',
  m.partsForLod('plane', 'NEAR').length > m.partsForLod('plane', 'MID').length
  && m.partsForLod('plane', 'FAR').length === 0
  && m.vehicleLod(300, 'HIGH') === 'NEAR'
  && m.vehicleLod(300, 'LOW') === 'MID'
  && m.vehicleLod(20000, 'ULTRA') === 'FAR');
check('truth bands from measured age only; unknown age NO_DATA never LIVE',
  m.classifyVehicleTruth(0) === 'LIVE' && m.classifyVehicleTruth(60) === 'LIVE'
  && m.classifyVehicleTruth(61) === 'DELAYED'
  && m.classifyVehicleTruth(300) === 'DELAYED'
  && m.classifyVehicleTruth(301) === 'STALE'
  && m.classifyVehicleTruth(null) === 'NO_DATA'
  && m.classifyVehicleTruth(undefined) === 'NO_DATA');
check('dead-reckoning labelled ESTIMATED, capped, no move without data',
  (() => { const e = m.estimatePosition(40.7, -74, 90, 400, 60);
    const capped = m.estimatePosition(40.7, -74, 90, 400, 100000);
    const none = m.estimatePosition(40.7, -74, null, 400, 60);
    return e.estimated && e.lng > -74 && capped.lng < -73.0 && capped.lng > -73.4
      && !none.estimated && none.lat === 40.7; })());
const rec = (hex, age) => ({ hex, callsign: 'TST' + hex.slice(0, 3),
  lat: 40.8, lon: -73.9, altFt: 10000, speedKt: 300, headingDeg: 90,
  seenAgeSec: age, type: 'B738', reg: 'N123' });
check('live aircraft plan: truth counts, caps, ESTIMATED pos, honest label',
  (() => { const p = m.planLiveAircraft(
      [rec('aaaaaa', 10), rec('bbbbbb', 120), rec('cccccc', 900), rec('dddddd', null)],
      { tier: 'HIGH', cameraAltM: 3000 });
    return p.instances.length === 4 && p.counts.LIVE === 1
      && p.counts.DELAYED === 1 && p.counts.STALE === 1 && p.counts.NO_DATA === 1
      && p.instances[0].positionTruth === 'ESTIMATED'
      && p.instances[0].label.includes('ESTIMATED')
      && p.label.includes('adsb.lol') && p.label.includes('no polling')
      && m.planLiveAircraft(Array(50).fill(rec('eeeeee', 5)),
        { tier: 'LOW', cameraAltM: 3000 }).instances.length === 8; })());
check('live ships: zero records = zero boats + NOT_CONNECTED, AISStream DEAD',
  (() => { const p = m.planLiveShips([], { tier: 'HIGH', cameraAltM: 300 });
    return p.instances.length === 0 && p.label.includes('NOT_CONNECTED')
      && p.label.includes('DEAD') && m.SHIP_LIVE_STATE === 'NOT_CONNECTED'
      && m.vehicleModel('ship').liveState === 'NOT_CONNECTED'
      && m.vehicleModel('car').liveState === 'SIMULATED_ONLY'; })());
check('future AIS records classify by age, cargo becomes ship model',
  (() => { const p = m.planLiveShips([{ mmsi: '123456789', name: 'MV TEST',
      lat: 60.1, lon: 24.9, sogKt: 10, cogDeg: 45, ageSec: 30,
      shipType: 'Cargo' }], { tier: 'HIGH', cameraAltM: 300 });
    return p.instances.length === 1 && p.instances[0].kind === 'ship'
      && p.instances[0].truth === 'LIVE'; })());
check('SIM showcase: road 8 air 3 water 5, every instance SIM labelled',
  (() => { const p = m.planSimVehicles(
      { lat: 40.7, lng: -74, tier: 'HIGH', cameraAltM: 300 });
    return p.counts.ROAD === 8 && p.counts.AIR === 3 && p.counts.WATER === 5
      && p.instances.every(x => x.truth === 'SIMULATED'
        && x.label.includes('SIM') && x.positionTruth === 'SIMULATED')
      && p.label.includes('never real') && p.label.includes('NOT_CONNECTED'); })());
check('part offsets rotate by heading (nose points where heading says)',
  (() => { const inst = { id: 'x', kind: 'car', lat: 40.7, lng: -74,
      altM: 0, headingDeg: 90, scale: 1, truth: 'SIMULATED', label: 'SIM',
      lod: 'NEAR', positionTruth: 'SIMULATED', bodyColor: '#fff' };
    const nose = m.partLatLng(inst,
      m.vehicleModel('car').parts.find(p => p.name === 'headlights'));
    const north = m.partLatLng({ ...inst, headingDeg: 0 },
      m.vehicleModel('car').parts.find(p => p.name === 'headlights'));
    return nose.lng > -74 && Math.abs(nose.lat - 40.7) < 0.0001
      && north.lat > 40.7; })());
check('violations empty, execution disabled, no fetch/key in module',
  m.vehicleModelViolations().length === 0
  && m.VEHICLE_MODELS_CAN_EXECUTE === false
  && !/fetch\(|api[_-]?key/i.test(src));
// Fake Cesium adapter: composite parts + labels, update, clear.
function fakeCesium() {
  const added = []; let removed = 0;
  const C = { Cartesian3: class { constructor(x, y, z) { this.x = x; this.y = y; this.z = z; }
      static fromDegrees(lng, lat, alt) { return { lng, lat, alt }; } },
    Cartesian2: class { constructor(x, y) { this.x = x; this.y = y; } },
    Color: { WHITE: {}, BLACK: {}, fromCssColorString: h => ({ h }) },
    LabelStyle: { FILL_AND_OUTLINE: 1 },
    HeadingPitchRoll: class { constructor(h, p, r) { this.h = h; } },
    Quaternion: class { static fromAxisAngle(a, r) { return { a, r }; }
      static multiply(a, b, out) { return { a, b }; } },
    Transforms: { headingPitchRollQuaternion: (pos, hpr) => ({ pos, hpr }) } };
  C.Cartesian3.UNIT_X = { x: 1 }; C.Cartesian3.UNIT_Y = { y: 1 };
  const viewerStub = { entities: { add: e => { added.push(e); return e; },
    remove: () => { removed++; } } };
  return { C, viewerStub, added, removed: () => removed };
}
const f = fakeCesium();
const sim = m.planSimVehicles({ lat: 40.7, lng: -74, tier: 'HIGH', cameraAltM: 300 });
const h = m.paintVehicleModels(f.C, f.viewerStub, sim.instances, sim.label);
check('adapter: composite part entities + one SIM label per instance',
  h.total === 16 && h.partCount > 80
  && f.added.filter(e => e.label && e.label.text.includes('SIM')).length === 16
  && f.added.some(e => e.box) && f.added.some(e => e.cylinder)
  && f.added.some(e => e.ellipsoid) && h.applied[0].includes('vehicle models'));
h.updateInstance(sim.instances[0].id, 40.71, -73.99, 5, 45);
h.setShow(false); h.clear(); h.clear();
check('adapter: update/setShow safe, clear removes every entity once',
  f.removed() === f.added.length);
const f2 = fakeCesium();
const far = m.planLiveAircraft([rec('aaaaaa', 10)],
  { tier: 'HIGH', cameraAltM: 900000 });
const h2 = m.paintVehicleModels(f2.C, f2.viewerStub, far.instances, far.label);
check('adapter FAR: point+label only, truth in label, no parts paid',
  h2.partCount === 0 && f2.added.length === 1 && !!f2.added[0].point
  && f2.added[0].label.text.includes('LIVE'));
check('viewer + panel wired: SIM models, live planes tap, boats honest',
  viewer.includes('planSimVehicles') && viewer.includes('setLiveAircraft')
  && viewer.includes('setLiveShips') && viewer.includes('🚗 SIM')
  && viewer.includes('VEHICLE_COUNT=8')
  && globe.includes('LIVE PLANES') && globe.includes('flights.nearby')
  && globe.includes('SHIP_LIVE_LABEL') && globe.includes('RATE_LIMITED'));
finish(report);
