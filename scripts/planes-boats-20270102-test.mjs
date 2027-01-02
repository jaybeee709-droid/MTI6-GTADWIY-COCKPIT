/* MTI6 planes + boats (2027-01-02): icons move by scheduled
 * route playback labelled SCHEDULED, LIVE dated probe only,
 * live 0, counts UNKNOWN, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/planes-boats-20270102.ts`, 'utf8');
const move = readFileSync(`${root}src/live-movement-20261231.ts`, 'utf8');
const layerIds = [...move.matchAll(/L\('([^']+)'/g)].map((x) => x[1]);

check('extends live-movement, duplicates none', () => {
  assert.ok(src.includes("from './live-movement-20261231'"));
  assert.ok(src.includes('MOVEMENT_LAYERS'));
  assert.ok(!src.includes('export const MOVEMENT_LAYERS'));
});
check('2 kinds planes+boats refs resolve to layers', () => {
  const kinds = [...src.matchAll(/kind: '([^']+)', title:/g)].map((x) => x[1]);
  assert.deepEqual(kinds, ['planes', 'boats']);
  const refs = [...src.matchAll(/layerId: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(refs, ['planes', 'ships']);
  for (const id of refs) assert.ok(layerIds.includes(id), id);
});
check('both SCHEDULED playback, labelled, live 0', () => {
  assert.equal([...src.matchAll(/state: 'SCHEDULED', liveEvidence:/g)].length, 2);
  assert.equal([...src.matchAll(/labelShown: 'SCHEDULED — position estimated from timetable, not tracked'/g)].length, 2);
  assert.ok(!/state: 'LIVE'/.test(src));
  assert.ok(src.includes('dated probe owed for LIVE'));
});
check('5 playback steps load-wait-move-arrive-upgrade', () => {
  const block = src.split('SCHEDULED_PLAYBACK_STEPS')[1].split('PLANES_BOATS_TOGGLES')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['load-timetable', 'wait-departure', 'move-along-route', 'arrive', 'upgrade-to-live']);
});
check('4 toggles push anytime incl live-only honest empty', () => {
  const block = src.split('PLANES_BOATS_TOGGLES')[1].split('PLANES_BOATS_LAWS')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['planes', 'boats', 'scheduled-routes', 'live-only']);
  assert.equal([...block.matchAll(/pushAnytime: true/g)].length, 4);
  assert.ok(block.includes('LIVE 0 until a probe proves a feed'));
});
check('laws: scheduled never live, unknown delay, no invented route', () => {
  for (const s of ['never LIVE, never tracked', 'delay, cancellation and diversion stay UNKNOWN',
    'never an invented flight, sailing or route', 'no passengers, crew, cargo',
    'Maps and globe stay the same', 'canExecute false']) assert.ok(src.includes(s), s);
});
check('honest counts UNKNOWN, connected 0, execution DISABLED', () => {
  assert.ok(src.includes("count: 'UNKNOWN'"));
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(!/canExecute: true/.test(src));
});
check('no secrets, network or env in source', () => {
  assert.ok(!/process\.env|fetch\(|api[_-]?key|secret|password/i.test(src));
});
console.log(`planes-boats-20270102: ${pass} pass, 0 fail; kinds=2 scheduled=2 steps=5 toggles=4 live=0`);
