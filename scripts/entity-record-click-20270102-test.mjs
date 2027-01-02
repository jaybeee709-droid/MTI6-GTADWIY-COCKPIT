/* MTI6 entity record click (2027-01-02): every thing gets
 * an entity record, click pop-up tabs, Angel gate, area
 * streaming priority, honest labels, live 0, canExecute
 * false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/entity-record-click-20270102.ts`, 'utf8');
const doc = readFileSync(`${root}docs/ENTITY-RECORD-CLICK-2027-01-02.md`, 'utf8');

check('extends landed registries, duplicates none', () => {
  for (const s of ["from './bot-video-20270102'",
    "from './living-media-20270102'",
    "from './neighborhoods-20270102'",
    "from './angel-qa-streaming'"])
    assert.ok(src.includes(s), s);
  for (const s of ['export const BOT_VIDEO_SOURCES',
    'export const LIVING_MEDIA_BADGES',
    'export const NEIGHBORHOOD_AREAS',
    'export const STREAM_ZONES'])
    assert.ok(!src.includes(s), s);
});
check('8 entity fields type place source truth label', () => {
  const block = src.split('ENTITY_FIELDS')[1].split('ENTITY_TYPES')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['id', 'type', 'place', 'source',
    'truth-label', 'provenance', 'badge', 'count']);
});
check('23 entity types grass to anything catch-all', () => {
  const block = src.split('ENTITY_TYPES = [')[1].split('] as const')[0];
  const ids = [...block.matchAll(/'([^']+)'/g)].map((x) => x[1]);
  assert.equal(ids.length, 23);
  for (const s of ['grass', 'trees', 'car-types', 'train', 'bus',
    'truck', 'trailer', 'camper', 'boats', 'planes',
    'helicopters', 'people', 'anything-object'])
    assert.ok(ids.includes(s), s);
});
check('8 truth labels, still and live honest', () => {
  for (const s of ["'VERIFIED'", "'UNVERIFIED'",
    "'RECONSTRUCTION'", "'SIMULATION'", "'SCHEDULED'",
    "'STILL'", "'LIVE'", "'NO_DATA'",
    'stills labelled STILL', 'dated feed proof', 'live 0'])
    assert.ok(src.includes(s), s);
});
check('5 pop-up tabs info pics videos live cams zoom', () => {
  const block = src.split('POPUP_TABS')[1].split('FILL_ASSIGNMENTS')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['info', 'pics', 'videos', 'live-cams', 'zoom']);
  assert.ok(src.includes('quality changeable in the pic'));
  assert.ok(src.includes('quality changeable in the video'));
});
check('bots fill neighbourhood STAR plus Tribe assignments', () => {
  for (const s of ['STAR', 'JUDAH', 'BENJAMIN',
    'identity permanent', 'ghetto to suburbs'])
    assert.ok(src.includes(s), s);
});
check('Angel gate 4 approved only, fail not shown', () => {
  const block = src.split('ANGEL_GATES')[1].split('STREAM_PRIORITIES')[0];
  const angels = [...block.matchAll(/angel: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(angels, ['MICHAEL', 'GABRIEL', 'RAPHAEL', 'URIEL']);
  assert.ok(src.includes('not shown'));
  assert.ok(src.includes('no wings'));
});
check('area streaming current full neighbours behind', () => {
  for (const s of ["'CURRENT'", "'NEIGHBOR'", "'FAR'",
    "'UNLOADED'", 'current place full', 'neighbours behind',
    'NOT_CONNECTED', 'no fake streaming'])
    assert.ok(src.includes(s), s);
});
check('exact type, private, people laws', () => {
  for (const s of ['Exact type only when a source proves it',
    'GENERIC or UNKNOWN', 'Private is NO_DATA',
    'no facial recognition, no identification, no tracking',
    'discovery is not verification'])
    assert.ok(src.includes(s), s);
});
check('every row canExecute false fallback NO_DATA', () => {
  const rows = [...src.matchAll(/canExecute: false/g)].length;
  assert.ok(rows >= 30, `rows ${rows}`);
  assert.ok(!src.includes('canExecute: true'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(src.includes('connected: 0, live: 0, verified: 0'));
});
check('doc carries Daniel words and every tab and angel', () => {
  for (const s of ['every thing gets an entity record',
    'Angel checks before it shows', 'MICHAEL', 'URIEL',
    'Live cams', 'STILL', 'NOT_CONNECTED'])
    assert.ok(doc.includes(s), s);
});
console.log(`entity-record-click-20270102: ${pass} pass, 0 fail`,
  JSON.stringify({ fields: 8, types: 23, truthLabels: 8,
    popupTabs: 5, fillAssignments: 5, angelGates: 4,
    streamPriorities: 4, laws: 10, connected: 0, live: 0,
    verified: 0, execution: 'DISABLED' }));
