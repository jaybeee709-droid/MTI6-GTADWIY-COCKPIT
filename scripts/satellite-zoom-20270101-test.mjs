/* MTI6 satellite zoom (2027-01-01): bigger satellite, moving
 * people/cars, normal globe same, Free Roam/Drone anytime,
 * LIVE dated only, live 0, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/satellite-zoom-20270101.ts`, 'utf8');
const move = readFileSync(`${root}src/live-movement-20261231.ts`, 'utf8');

const bandBlock = src.split('SATELLITE_ZOOM_BANDS')[1].split('SATELLITE_SURFACES')[0];
const bands = [...bandBlock.matchAll(/\{ id: '([^']+)', title: '[^']+', zoomMin: (\d+), zoomMax: (\d+)/g)];
const layerIds = [...move.matchAll(/L\('([^']+)'/g)].map((x) => x[1]);

check('6 zoom bands planet to doorstep z0-20 no gaps', () => {
  assert.deepEqual(bands.map((b) => b[1]),
    ['planet', 'continent', 'state-city', 'town', 'street', 'doorstep']);
  let prev = -1;
  for (const [, , min, max] of bands) {
    assert.equal(Number(min), prev + 1);
    assert.ok(Number(max) >= Number(min));
    prev = Number(max);
  }
  assert.equal(prev, 20);
});
check('moving layers refs resolve to live-movement 9', () => {
  assert.equal(layerIds.length, 9);
  const refs = [...bandBlock.matchAll(/movingLayerIds: \[([^\]]+)\]/g)]
    .flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
  assert.ok(refs.length >= 18);
  for (const id of refs) assert.ok(layerIds.includes(id), id);
  for (const id of ['people', 'cars']) assert.ok(refs.includes(id), id);
});
check('extends live-movement, duplicates none', () => {
  assert.ok(src.includes("from './live-movement-20261231'"));
  assert.ok(src.includes('MOVEMENT_LAYERS'));
  assert.ok(!src.includes('export const MOVEMENT_LAYERS'));
});
check('world map + crypto globe normal level same', () => {
  const surf = src.split('SATELLITE_SURFACES')[1].split('SATELLITE_TOGGLES')[0];
  assert.deepEqual([...surf.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]),
    ['world-map', 'crypto-globe']);
  assert.ok(src.includes('stay the same at normal level'));
  assert.ok(src.includes('crypto counts kept separate'));
});
check('4 toggles push anytime free roam drone', () => {
  const tog = src.split('SATELLITE_TOGGLES')[1].split('SATELLITE_LAWS')[0];
  assert.deepEqual([...tog.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]),
    ['satellite', 'free-roam', 'drone', 'moving-layers']);
  assert.equal([...tog.matchAll(/pushAnytime: true/g)].length, 4);
  assert.ok(src.includes('never a real drone'));
});
check('satellite dated never real-time', () => {
  assert.ok(src.includes('capture date shown'));
  assert.ok(src.includes('never claimed real-time'));
});
check('people anonymous public, no tracking', () => {
  assert.ok(src.includes('no facial recognition, identification, or tracking'));
  assert.ok(src.includes('private and enforcement cameras excluded'));
  assert.ok(src.includes('private interior NO_DATA'));
});
check('honest live 0, counts UNKNOWN, NO_DATA fallback', () => {
  assert.ok(src.includes('LIVE only with dated probe evidence'));
  assert.ok(src.includes("count: 'UNKNOWN'"));
  assert.ok(src.includes('Fallback ends NO_DATA'));
  assert.ok(!/state: 'LIVE'/.test(src));
});
check('canExecute false everywhere, no secrets/network', () => {
  assert.ok(!/canExecute: true/.test(src));
  assert.ok(src.includes('SATELLITE_ZOOM_CAN_EXECUTE = false'));
  assert.ok(!/fetch\(|process\.env|api[_-]?key|password/i.test(src));
});
check('validator + counts exported', () => {
  assert.ok(src.includes('validateSatelliteZoom'));
  assert.ok(src.includes('satelliteZoomCounts'));
  assert.ok(src.includes("execution: 'DISABLED'"));
});

console.log(`satellite-zoom-20270101: ${pass} pass, 0 fail; bands=6 surfaces=2 toggles=4 movingLayers=9 live=0`);
