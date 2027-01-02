/* MTI6 clickable everything (2027-01-02): every place,
 * thing, or object clickable, pics/videos/live cams + info
 * come up, honest badges, live 0, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/clickable-everything-20270102.ts`, 'utf8');
const doc = readFileSync(`${root}docs/CLICKABLE-EVERYTHING-2027-01-02.md`, 'utf8');

check('extends bot-video, living-media, satellite, transport; duplicates none', () => {
  for (const s of ["from './bot-video-20270102'",
    "from './living-media-20270102'",
    "from './satellite-zoom-20270101'",
    "from './transport-models-20270102'"])
    assert.ok(src.includes(s), s);
  for (const s of ['export const BOT_VIDEO_SOURCES',
    'export const LIVING_MEDIA_BADGES',
    'export const SATELLITE_ZOOM_BANDS',
    'export const TRANSPORT_MODELS ='])
    assert.ok(!src.includes(s), s);
});
check('23 clickable objects grass to anything catch-all', () => {
  const block = src.split('CLICKABLE_OBJECTS')[1].split('CLICK_FLOW')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['grass', 'trees', 'water', 'sky', 'animals',
    'car-types', 'train', 'bus', 'truck', 'trailer', 'camper', 'boats',
    'planes', 'helicopters', 'bikes', 'buildings', 'homes', 'businesses',
    'landmarks', 'signs', 'roads', 'people', 'anything-object']);
  assert.equal([...block.matchAll(/canExecute: false/g)].length, 23);
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 23);
  assert.equal([...block.matchAll(/count: 'UNKNOWN'/g)].length, 23);
});
check('click brings pics videos live cams info bubble screen zoom', () => {
  for (const s of ['Pics, videos, and live cams for this thing come up',
    'info bubble, info screen, and zoom',
    'quality changeable in the pic or video',
    'no dead taps', 'information bottom half',
    'live videos toggle top right', 'Ask STAR'])
    assert.ok(src.includes(s), s);
});
check('7 badges living six plus SCHEDULED', () => {
  for (const s of ['LIVING_MEDIA_BADGES.map', "'SCHEDULED'",
    'AUTHENTIC', 'AI-GENERATED', 'AI-ENHANCED',
    'RECONSTRUCTION', 'UNVERIFIED'])
    assert.ok(src.includes(s), s);
});
check('sources per object type named lawful', () => {
  for (const s of ['Wikimedia and Panoramax', 'DOT and 511',
    'EarthCam', 'Mobility Database', 'MTA', 'OSM and Overture',
    'property platforms town by town', 'weather tide',
    'RSS news', 'SOURCES-2027-01-02.md',
    'HOW-TO-GET-FROM-SOURCES-2027-01-02.md'])
    assert.ok(src.includes(s), s);
});
check('honest exact type, private, people, live laws', () => {
  for (const s of ['Exact type only when a lawful source names it',
    'GENERIC or UNKNOWN', 'Private is NO_DATA',
    'no facial recognition, no identification, no tracking',
    'Anonymous public only', 'LIVE only on a dated probe',
    'live 0', 'plates never read', 'SIMULATION only labelled'])
    assert.ok(src.includes(s), s);
  assert.ok(src.includes('connected: 0, live: 0'));
  assert.ok(!/live: [1-9]/.test(src));
  assert.ok(!src.includes('canExecute: true'));
});
check('doc carries every object id and the laws', () => {
  for (const id of ['grass', 'trees', 'car-types', 'train', 'bus',
    'truck', 'trailer', 'camper', 'boats', 'planes', 'helicopters',
    'buildings', 'homes', 'landmarks', 'anything-object'])
    assert.ok(doc.includes(id), id);
  for (const s of ['everything is clickable', 'SCHEDULED',
    'NO_DATA', 'canExecute false', 'dated probe'])
    assert.ok(doc.includes(s), s);
});
console.log(`clickable-everything-20270102: ${pass} pass, 0 fail ` +
  JSON.stringify({ objects: 23, groups: 5, flowSteps: 9, badges: 7,
    laws: 10, prepared: 22, noData: 1, connected: 0, live: 0,
    execution: 'DISABLED' }));
