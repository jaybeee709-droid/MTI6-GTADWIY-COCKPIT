/* MTI6 neighborhoods (2027-01-02): ghetto to suburbs whole
 * community, nine area kinds, every neighborhood own media
 * collection, explore all areas toggle, respectful real,
 * honest NO_DATA. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/neighborhoods-20270102.ts`, 'utf8');
const idsOf = (start, end) => {
  const block = src.split(start)[1].split(end)[0];
  return [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
};

check('extends living-media; duplicates none', () => {
  assert.ok(src.includes("from './living-media-20270102'"));
  assert.ok(!src.includes('export const LIVING_MEDIA_BADGES'));
  assert.ok(!src.includes('export const LIVING_MEDIA_SECTIONS'));
  assert.ok(!src.includes('export const LIVING_MEDIA_SCENES'));
});
check('9 areas ghetto projects working downtown suburbs penthouses rural', () => {
  assert.deepEqual(idsOf('NEIGHBORHOOD_AREAS', 'export interface NeighborhoodShelf'),
    ['low-income', 'public-housing', 'working-class', 'downtown',
     'middle-class', 'suburbs', 'wealthy', 'industrial', 'rural']);
  for (const s of ['the ghetto honest', 'the projects', 'the penthouses',
    'never mocking, never poverty tourism, people anonymous',
    'main places they advertise', 'same respect'])
    assert.ok(src.includes(s), s);
  const block = src.split('NEIGHBORHOOD_AREAS')[1].split('export interface NeighborhoodShelf')[0];
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 9);
  assert.equal([...block.matchAll(/count: 'UNKNOWN'/g)].length, 9);
  assert.equal([...block.matchAll(/state: 'PREPARED'/g)].length, 9);
});
check('9 shelves every neighborhood own media collection', () => {
  assert.deepEqual(idsOf('NEIGHBORHOOD_SHELVES', 'export interface NeighborhoodExplorerPart'),
    ['real-photos', 'real-videos', 'live-cameras', 'bot-videos',
     'living-pics', 'history', 'businesses', 'economy', 'streets-landmarks']);
  for (const s of ['real live pics off live cameras',
    'real information movie', 'graph next to every number',
    'tap each for information'])
    assert.ok(src.includes(s), s);
  const block = src.split('NEIGHBORHOOD_SHELVES')[1].split('export interface NeighborhoodExplorerPart')[0];
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 9);
  assert.equal([...block.matchAll(/state: 'NO_DATA'/g)].length, 1);
});
check('6 explorer parts toggle switch star zoom compare ask', () => {
  assert.deepEqual(idsOf('NEIGHBORHOOD_EXPLORER', 'NEIGHBORHOOD_LAWS'),
    ['explore-toggle', 'switch-area', 'star-intro', 'zoom-tap',
     'compare-areas', 'ask-bots']);
  for (const s of ['none hidden, none left out', 'STAR he/him',
    'maps and globe stay the same', 'no single score',
    'voice on Daniel tap sign on Daniel tap'])
    assert.ok(src.includes(s), s);
});
check('10 laws truth live 0 no secrets network env', () => {
  const block = src.split('NEIGHBORHOOD_LAWS')[1].split('NEIGHBORHOODS_TRUTH')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 10);
  for (const s of ['Ghetto to suburbs whole community',
    'no facial recognition', 'Badge every visual',
    'red only confirmed active alerts', 'RECONSTRUCTION labelled',
    'authorized recording only', 'no scams, no stealing, no hurting people',
    'reserved gates and personal values never change by a setting'])
    assert.ok(src.includes(s), s);
  assert.ok(src.includes('connected: 0'));
  assert.ok(src.includes('live: 0'));
  assert.ok(src.includes("execution: 'DISABLED'"));
  assert.ok(src.includes('illustrative statistics'));
  assert.ok(!/fetch\(|process\.env|api[_-]?key|password\s*[:=]/i.test(src));
});
check('validator and counts wired to living-media', () => {
  assert.ok(src.includes('export function validateNeighborhoods()'));
  assert.ok(src.includes('badges: LIVING_MEDIA_BADGES.length'));
  assert.ok(src.includes('mediaSections: LIVING_MEDIA_SECTIONS.length'));
  assert.ok(src.includes('storyScenes: LIVING_MEDIA_SCENES.length'));
  assert.ok(src.includes('controls: LIVING_MEDIA_CONTROLS.length'));
});
console.log(`neighborhoods-20270102: ${pass} pass, 0 fail; areas=9 shelves=9 explorer=6 laws=10 live=0`);
