/* MTI6 live feeds everywhere (2027-01-02): satellite,
 * database, news, every source, no parts of the world
 * missed, honest NO_DATA, canExecute false. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let pass = 0;
const check = (name, fn) => { fn(); pass++; console.log(`PASS ${name}`); };
const root = new URL('../', import.meta.url).pathname;
const src = readFileSync(`${root}src/live-feeds-20270102.ts`, 'utf8');

check('extends neighborhoods, living media, movement, satellite, cameras; duplicates none', () => {
  for (const m of ['./neighborhoods-20270102', './living-media-20270102',
    './live-movement-20261231', './satellite-zoom-20270101',
    './cameras-pics-livefeeds'])
    assert.ok(src.includes(`from '${m}'`), m);
  for (const dup of ['export const NEIGHBORHOOD_AREAS',
    'export const LIVING_MEDIA_BADGES', 'export const MOVEMENT_LAYERS',
    'export const SATELLITE_TOGGLES',
    'export const CAMERAS_PICS_LIVEFEEDS_CATEGORIES'])
    assert.ok(!src.includes(dup), dup);
});
check('10 feed families satellite database news every source', () => {
  const block = src.split('LIVE_FEED_FAMILIES')[1]
    .split('export interface LiveFeedCoverage')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['public-cameras', 'satellite', 'databases',
    'news', 'weather-earth', 'transport', 'water-ports', 'sky-space',
    'town-life', 'every-source']);
  assert.equal([...block.matchAll(/canExecute: false/g)].length, 10);
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 10);
  assert.equal([...block.matchAll(/count: 'UNKNOWN'/g)].length, 10);
  assert.equal([...block.matchAll(/state: 'NO_DATA'/g)].length, 2);
  assert.equal([...block.matchAll(/state: 'PREPARED'/g)].length, 8);
  for (const s of ['Live moving pics everywhere',
    'Satellite is dated imagery, never claimed real-time',
    'Any database that helps', 'All the news we need from all the sites',
    'headline, link, and time only', 'labelled SCHEDULED',
    'ghettos, projects to penthouses',
    'never called connected before key or probe'])
    assert.ok(src.includes(s), s);
});
check('8 coverage levels no parts of the world missed', () => {
  const block = src.split('LIVE_FEED_COVERAGE')[1]
    .split('/* How the boys hunt')[0];
  const ids = [...block.matchAll(/\{ id: '([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(ids, ['world', 'continent', 'country',
    'state-region', 'town', 'neighborhood', 'street-place', 'subject']);
  assert.equal([...block.matchAll(/canExecute: false/g)].length, 8);
  assert.equal([...block.matchAll(/fallback: NO_DATA/g)].length, 8);
  for (const s of ['Gap countries named as gaps',
    'built 20 at a time', 'Ghetto to suburbs, projects to penthouses',
    'Exact only when VERIFIED, otherwise RECONSTRUCTION labelled',
    'never invented activity'])
    assert.ok(src.includes(s), s);
});
check('6 hunt steps boys on every source', () => {
  const block = src.split('LIVE_FEED_HUNT')[1].split('LIVE_FEED_LAWS')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 6);
  for (const s of ['Check the repo first so nothing duplicates',
    'Official source first', 'Keyless first, free first, exact cost',
    'Universal Connector', 'Check existing accounts before any signup',
    'API keys and wallets done together with Daniel',
    'Dated probe before LIVE or connected'])
    assert.ok(src.includes(s), s);
});
check('10 laws honest our rules unknown places', () => {
  const block = src.split('LIVE_FEED_LAWS')[1].split('LIVE_FEEDS_TRUTH')[0];
  assert.equal([...block.matchAll(/^  '/gm)].length, 10);
  for (const s of ['no parts of the world missed',
    'LIVE blue only playing or dated check',
    'red only confirmed active alerts', 'absence never green',
    'Badge every visual', 'people anonymous',
    'Recording only where authorized',
    'Tor, torrents, seeds name-only, never fetched',
    'no scams, no stealing, no hurting people',
    'settings never change the gates'])
    assert.ok(src.includes(s), s);
});
check('truth connected 0 live 0 unknown disabled', () => {
  for (const s of ['connected: 0', 'live: 0', "count: 'UNKNOWN'",
    "execution: 'DISABLED'", 'canExecute: false',
    'validateLiveFeeds', 'NEIGHBORHOOD_AREAS.length',
    'MOVEMENT_LAYERS.length', 'SATELLITE_TOGGLES.length',
    'CAMERAS_PICS_LIVEFEEDS_CATEGORIES.length'])
    assert.ok(src.includes(s), s);
});
check('no secret fields, network, or env in source', () => {
  for (const bad of ['apiKey', 'password', 'secret', 'fetch(',
    'process.env', 'import.meta.env', 'WebSocket'])
    assert.ok(!src.toLowerCase().includes(bad.toLowerCase()), bad);
});

console.log(`live-feeds-20270102: ${pass} pass, 0 fail; families=10 coverage=8 hunt=6 laws=10 live=0`);
