/* World Engine free-roam NYC test — plain node, no deps.
 * Run: node scripts/world-engine-free-roam-test.mjs
 * Imports the TS seed + photo pack directly (Node >= 22.18 type
 * stripping; repo CI runs Node 24). Erasable syntax only. */
import assert from 'node:assert/strict';
import * as M from '../src/world-engine-free-roam.ts';
import { REAL_PHOTO_PACK } from '../src/real-photo-pack.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };

/* Daniel defaults */
check('defaults: Explorer, satellite far/streets close, grouped, big labels, voice, location OFF', () => {
  const d = M.FREE_ROAM_DEFAULTS;
  assert.equal(d.preset, 'EXPLORER');
  assert.equal(d.baseMap, 'SATELLITE_FAR_STREETS_CLOSE');
  assert.equal(d.photoPins, 'GROUPED');
  assert.equal(d.bridgesWaterHighlighted, true);
  assert.equal(d.bigLabels, true);
  assert.equal(d.voiceTalk, true);
  assert.equal(d.readToMe, true);
  assert.equal(d.location, 'OFF');
  assert.equal(d.teamFormation, 'FOLLOW');
  assert.equal(M.baseMapForBand('world'), 'SATELLITE');
  assert.equal(M.baseMapForBand('country'), 'SATELLITE');
  assert.equal(M.baseMapForBand('city'), 'STREETS');
  assert.equal(M.baseMapForBand('street'), 'STREETS');
});

/* main-bot start + main+5 following */
check('session starts as main bot STAR with main+5 following', () => {
  const s = M.createFreeRoamState();
  assert.equal(s.activeBotId, 'star');
  assert.equal(s.spawnedBotIds.length, 6);
  assert.equal(s.spawnedBotIds[0], 'star');
  assert.equal(new Set(s.spawnedBotIds).size, 6);
  assert.equal(s.teamFormation, 'FOLLOW');
  assert.equal(s.location, 'OFF');
  assert.equal(s.bigLabels, true);
  assert.equal(s.readToMe, true);
});
check('requested start bot ignored; roster without main throws; small roster never invents bots', () => {
  assert.equal(M.createFreeRoamState(M.SEED_ROSTER, { requestedActiveBotId: 'tribe-judah' }).activeBotId, 'star');
  assert.throws(() => M.createFreeRoamState([{ id: 'x', displayName: 'X', kind: 'WORKER' }]));
  const small = M.createFreeRoamState(M.SEED_ROSTER.slice(0, 3));
  assert.equal(small.spawnedBotIds.length, 3);
});
check('seed roster is STAR + 12 Tribe, unique ids', () => {
  assert.equal(M.SEED_ROSTER.length, 13);
  assert.equal(new Set(M.SEED_ROSTER.map((b) => b.id)).size, 13);
});
check('spawn/switch/despawn keep main-bot invariants', () => {
  let s = M.createFreeRoamState();
  s = M.spawnTeam(s, M.SEED_ROSTER, ['tribe-benjamin', 'nope', 'star']);
  assert.ok(s.spawnedBotIds.includes('tribe-benjamin'));
  assert.equal(s.spawnedBotIds.filter((id) => id === 'star').length, 1);
  assert.equal(M.switchActiveBot(s, 'ghost').activeBotId, 'star');
  s = M.switchActiveBot(s, 'tribe-benjamin');
  assert.equal(s.activeBotId, 'tribe-benjamin');
  assert.deepEqual(M.despawnBot(s, 'star').spawnedBotIds, s.spawnedBotIds);
  assert.equal(M.despawnBot(s, 'tribe-benjamin').activeBotId, 'star');
  assert.equal(M.setTeamFormation(s, 'SPREAD').teamFormation, 'SPREAD');
});
check('validateFreeRoamState catches broken state incl. location on', () => {
  assert.deepEqual(M.validateFreeRoamState(M.createFreeRoamState()), []);
  const bad = { ...M.createFreeRoamState(), activeBotId: 'ghost', location: 'ON' };
  const issues = M.validateFreeRoamState(bad);
  assert.ok(issues.some((i) => i.includes('active bot')));
  assert.ok(issues.some((i) => i.includes('location')));
});

/* photo pack reconciliation + attribution */
check('pack = 25 verified photos, unique ids, attribution+license+source on every one', () => {
  assert.equal(REAL_PHOTO_PACK.length, 25);
  assert.equal(new Set(REAL_PHOTO_PACK.map((p) => p.id)).size, 25);
  for (const p of REAL_PHOTO_PACK) {
    assert.ok(p.attribution.includes('via Wikimedia Commons'), p.id);
    assert.ok(p.license.length > 0, p.id);
    assert.ok(p.sourceUrl.startsWith('https://commons.wikimedia.org/wiki/File:'), p.id);
    assert.ok(p.imageUrl.startsWith('https://thumb.wikimedia.org/') || p.imageUrl.startsWith('https://upload.wikimedia.org/'), p.id);
    assert.ok(!/NC|ND/.test(p.license), `${p.id} license must be allowlisted: ${p.license}`);
    assert.equal(p.lat === null, p.lng === null, `${p.id} lat/lng both or neither`);
  }
});
check('every pin photoId exists in pack; every pack photo is pinned exactly into NYC', () => {
  const packIds = new Set(REAL_PHOTO_PACK.map((p) => p.id));
  const pinned = M.NYC_PINS.flatMap((p) => p.photoIds);
  for (const id of pinned) assert.ok(packIds.has(id), `pin photo missing from pack: ${id}`);
  assert.deepEqual(new Set(pinned), packIds);
});

/* NYC all-borough pins + grouping */
check('all five boroughs have pins; Staten Island has ferry + Verrazzano + Snug Harbor', () => {
  for (const b of M.BOROUGHS) assert.ok(M.pinsByBorough(b).length >= 2, b);
  assert.deepEqual(M.pinsByBorough('Staten Island').map((p) => p.id), [
    'staten-island-st-george-ferry',
    'staten-island-verrazzano-bridge',
    'staten-island-snug-harbor',
  ]);
  assert.equal(M.NYC_PINS.length, 21);
});
check('every pin: attribution required, recorded photo, honest coords', () => {
  for (const p of M.NYC_PINS) {
    assert.equal(p.attributionRequired, true, p.id);
    assert.equal(p.photoState, 'RECORDED', p.id);
    assert.ok(p.photoIds.length >= 1, p.id);
    if (p.coordState === 'RECORDED') assert.ok(Number.isFinite(p.lat) && Number.isFinite(p.lng), p.id);
    else assert.equal(p.lat, null, p.id);
  }
});
check('grouped pins below street band, ungrouped at street band', () => {
  const city = M.pinGroupsForBand('city');
  assert.ok(city.every((g) => g.grouped));
  assert.equal(city.length, 5);
  assert.equal(city.reduce((n, g) => n + g.pinIds.length, 0), M.pinsForBand('city').length);
  const street = M.pinGroupsForBand('street');
  assert.ok(street.every((g) => !g.grouped && g.pinIds.length === 1));
  assert.equal(street.length, M.NYC_PINS.length);
  assert.equal(M.pinsForBand('world').length, 0);
});
check('bridges+water highlighted set is bridge/water/ferry pins only', () => {
  const hi = M.NYC_PINS.filter((p) => p.highlighted);
  assert.ok(hi.length >= 7);
  for (const p of hi) assert.ok(['bridge', 'water', 'transit'].includes(p.kind), p.id);
  for (const id of ['brooklyn-bridge', 'staten-island-verrazzano-bridge', 'manhattan-hudson-river', 'bronx-harlem-river-lift-bridge']) {
    assert.ok(M.highlightedPinIds().includes(id), id);
  }
  const layer = M.VISIBILITY_LAYERS.find((l) => l.id === 'bridges-water-highlight');
  assert.equal(layer.defaultOn, true);
  assert.equal(layer.highlighted, true);
});
check('Bronx pilot route reconciled to real pack ids', () => {
  assert.deepEqual(M.BRONX_PILOT_ROUTE.pinIds, [
    'bronx-yankee-stadium',
    'bronx-kingsbridge-rd-concourse-bd',
    'bronx-kingsbridge-rd-jerome-4',
  ]);
  assert.ok(M.BRONX_PILOT_PINS[0].photoIds.includes('yankee-stadium-real'));
  assert.ok(M.BRONX_PILOT_PINS[1].photoIds.includes('kingsbridge-bd-entrance'));
  assert.ok(M.BRONX_PILOT_PINS[2].photoIds.includes('kingsbridge-road-real'));
});
check('focusPin accepts NYC pins, rejects unknown/GAP ids', () => {
  const s = M.createFreeRoamState();
  assert.equal(M.focusPin(s, 'staten-island-st-george-ferry').focusPinId, 'staten-island-st-george-ferry');
  assert.equal(M.focusPin(s, 'gap-queens-rockaway-beach').focusPinId, null);
  assert.equal(M.focusPin(s, 'atlantis').focusPinId, null);
});

/* GAP honesty */
check('GAP cards: no photo, plain message, exact photo needed, all boroughs represented in gaps or pins', () => {
  assert.ok(M.NYC_GAP_CARDS.length >= 5);
  for (const g of M.NYC_GAP_CARDS) {
    assert.equal(g.coverage, 'GAP');
    assert.equal(g.message, 'No real photo here yet');
    assert.deepEqual(g.photoIds, []);
    assert.ok(g.neededPhoto.length > 30, g.id);
    assert.ok(M.BOROUGHS.includes(g.borough), g.id);
  }
  const gapIds = new Set(M.NYC_GAP_CARDS.map((g) => g.id));
  for (const p of M.NYC_PINS) assert.ok(!gapIds.has(p.id));
});

/* layers + coverage */
check('layers respect bands; nothing claims WIRED; seams named', () => {
  const world = M.layersForBand('world').map((l) => l.id);
  assert.ok(world.includes('satellite-base') && !world.includes('real-photo-pins'));
  const street = M.layersForBand('street').map((l) => l.id);
  assert.ok(street.includes('streets-base') && street.includes('bridges-water-highlight'));
  assert.ok(!street.includes('satellite-base'));
  assert.ok(!street.includes('street-photo'), 'walk-through default off / not connected');
  assert.ok(M.VISIBILITY_LAYERS.every((l) => l.state !== 'WIRED' && l.seam.length > 10));
  assert.equal(M.zoomToBand(Number.NaN), 'world');
});
check('coverage summary derived and honest', () => {
  const c = M.freeRoamCoverage();
  assert.equal(c.coverageLabel, 'NYC_ALL_BOROUGHS_SEED');
  assert.equal(c.pins, M.NYC_PINS.length);
  assert.equal(c.photosReferenced, 25);
  assert.equal(c.pinsWithRecordedCoords + c.pinsCoordsUnknown, c.pins);
  assert.equal(Object.values(c.pinsByBorough).reduce((a, b) => a + b, 0), c.pins);
  assert.equal(c.gapCards, M.NYC_GAP_CARDS.length);
  assert.equal(c.layersWired, 0);
});
check('rules name real photos, main+5, location off, attribution, GAP honesty', () => {
  const text = M.FREE_ROAM_RULES.join(' ');
  assert.match(text, /REAL PHOTOS ONLY/);
  assert.match(text, /main \+ 5/);
  assert.match(text, /location is OFF/);
  assert.match(text, /ATTRIBUTION ON EVERY PHOTO CARD/);
  assert.match(text, /GAP cards/);
});

console.log(`\nworld-engine-free-roam (NYC): ${n}/${n} passed`);
