/* World Engine Blueprint V1 seed test — plain node, no deps.
 * Run: node scripts/world-engine-blueprint-test.mjs
 * Imports the TS seeds directly (Node >= 22.18 type stripping;
 * repo CI runs Node 24). Erasable syntax only in the seeds. */
import assert from 'node:assert/strict';
import * as B from '../src/world-engine-blueprint.ts';
import * as L from '../src/world-landmarks-feeds.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };

/* STAR invariant + Tribe registry mirror */
check('session always starts as STAR, requested bot ignored', () => {
  assert.equal(B.blueprintStartingCharacterId(), 'star');
  assert.equal(B.blueprintStartingCharacterId('tribe-judah'), 'star');
  assert.equal(B.BLUEPRINT_MAIN_BOT.displayName, 'STAR');
});
check('12 Tribe principals, registry ids/order, MANASSEH seated, no DAN', () => {
  assert.equal(B.TRIBE_PRINCIPAL_AVATARS.length, 12);
  assert.deepEqual(B.TRIBE_PRINCIPAL_AVATARS.map((p) => p.displayName),
    ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
     'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN']);
  assert.deepEqual(B.TRIBE_PRINCIPAL_AVATARS.map((p) => p.id),
    B.TRIBE_PRINCIPAL_AVATARS.map((p) => `tribe-${p.displayName.toLowerCase()}`));
  assert.deepEqual(B.TRIBE_PRINCIPAL_AVATARS.map((p) => p.order),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.ok(!B.TRIBE_PRINCIPAL_AVATARS.some((p) => p.displayName === 'DAN'));
  assert.equal(new Set(B.TRIBE_PRINCIPAL_AVATARS.map((p) => p.id)).size, 12);
});
check('task-worker slot: approved names only, else NAME_PENDING', () => {
  assert.equal(B.makeTaskWorkerSlot('w1', 'Solomon').nameState, 'APPROVED_NAME');
  assert.equal(B.makeTaskWorkerSlot('w2', 'Invented').nameState, 'NAME_PENDING');
  assert.equal(B.makeTaskWorkerSlot('w2', 'Invented').approvedName, null);
  assert.equal(B.makeTaskWorkerSlot('w3').nameState, 'NAME_PENDING');
});
check('default team is STAR + 5 following', () => {
  assert.equal(B.DEFAULT_TEAM.leaderId, 'star');
  assert.equal(B.DEFAULT_TEAM.followerIds.length, 5);
  assert.equal(B.DEFAULT_TEAM.size, 6);
  assert.equal(B.DEFAULT_TEAM.formation, 'FOLLOW_ME');
  for (const id of B.DEFAULT_TEAM.followerIds) {
    assert.ok(B.TRIBE_PRINCIPAL_AVATARS.some((p) => p.id === id), id);
  }
});

/* Spawn controls + availability truth */
check('all 10 Spawn Team controls present, STAR protected, none LIVE', () => {
  assert.deepEqual([...B.SPAWN_TEAM_CONTROL_IDS],
    ['SPAWN_BOT', 'SPAWN_TRIBE', 'SPAWN_TEAM', 'FOLLOW_ME', 'EXPLORE_AREA',
     'HOLD_POSITION', 'RETURN', 'DESPAWN', 'SWITCH_CHARACTER', 'TEAM_CAMERA']);
  assert.equal(B.SPAWN_TEAM_CONTROLS.length, 10);
  for (const c of B.SPAWN_TEAM_CONTROLS) {
    assert.equal(c.starProtected, true, c.id);
    assert.ok(['SEED_ONLY', 'NOT_CONNECTED'].includes(c.state), c.id);
  }
});
check('spawning never claims the AI worker is operational', () => {
  const t = B.unmeasuredSpawnTruth('tribe-levi');
  assert.equal(t.characterSpawned, true);
  assert.equal(t.aiWorkerOperational, 'UNMEASURED');
  assert.equal(t.toolsAvailable, 'UNMEASURED');
  assert.equal(t.permissions, 'UNMEASURED');
  assert.equal(t.currentActivity, 'UNMEASURED');
});

/* Presets + Explorer defaults */
check('three presets, distinct defaults, one master Earth', () => {
  assert.deepEqual(B.WORLD_PRESETS.map((p) => p.id),
    ['REAL_WORLD', 'IMMERSIVE_WORLD', 'COMMAND_WORLD']);
  for (const p of B.WORLD_PRESETS) assert.equal(p.masterEarth, 'ONE_MASTER_EARTH');
  const sig = B.WORLD_PRESETS.map((p) => JSON.stringify(p.categoryDefaults));
  assert.equal(new Set(sig).size, 3, 'preset toggle defaults must differ');
  assert.equal(B.DEFAULT_WORLD_PRESET_ID, 'REAL_WORLD');
  assert.equal(B.worldPreset('REAL_WORLD').categoryDefaults.SIMULATION, false);
  assert.equal(B.worldPreset('IMMERSIVE_WORLD').categoryDefaults.SIMULATION, true);
  assert.equal(B.worldPreset('REAL_WORLD').categoryDefaults.REAL_PHOTOGRAPHY, true);
  assert.equal(B.worldPreset('IMMERSIVE_WORLD').categoryDefaults.REAL_PHOTOGRAPHY, false);
  assert.throws(() => B.worldPreset('NOPE'));
});
check('Explorer setup = Daniel default, location OFF in every preset', () => {
  const s = B.EXPLORER_DEFAULT_SETUP;
  assert.equal(s.view, 'EXPLORER');
  assert.equal(s.farView, 'SATELLITE');
  assert.equal(s.closeView, 'STREETS');
  assert.equal(s.photoPins, 'GROUPED');
  assert.equal(s.highlightBridgesAndWater, true);
  assert.equal(s.bigLabels, true);
  assert.equal(s.voiceReadToMe, true);
  assert.equal(s.locationEnabled, false);
  assert.equal(s.team, 'STAR_PLUS_5_FOLLOWING');
  for (const p of B.WORLD_PRESETS) assert.equal(p.setup.locationEnabled, false, p.id);
});
check('user toggles override preset defaults, categories complete', () => {
  const t = B.resolveCategoryToggles('REAL_WORLD', { BUILDINGS: true });
  assert.equal(t.BUILDINGS, true);
  assert.equal(t.WATER, true);
  assert.deepEqual(Object.keys(t).sort(), [...B.VISIBILITY_CATEGORY_IDS].sort());
  assert.equal(B.VISIBILITY_CATEGORIES.length, 8);
  const photo = B.VISIBILITY_CATEGORIES.find((c) => c.id === 'REAL_PHOTOGRAPHY');
  for (const f of ['source', 'capture-date', 'resolution', 'verified-location', 'licensing', 'coverage']) {
    assert.ok(photo.filters.includes(f), f);
  }
});

/* Camera modes, visual truth, coverage, object panel, HUD */
check('8 camera modes with visual-truth labels', () => {
  assert.deepEqual([...B.CAMERA_MODE_IDS],
    ['GLOBE', 'SATELLITE', 'CITY_3D', 'THIRD_PERSON', 'FIRST_PERSON',
     'REAL_STREET', 'FREE_CAMERA', 'CINEMATIC']);
  for (const m of B.CAMERA_MODES) assert.ok(B.VISUAL_TRUTH_LABELS.includes(m.visualTruth), m.id);
  assert.equal(B.CAMERA_MODES.find((m) => m.id === 'REAL_STREET').visualTruth, 'REAL_PHOTO');
  assert.equal(B.CAMERA_MODES.find((m) => m.id === 'CITY_3D').visualTruth, 'RECONSTRUCTION_3D');
});
check('visual-truth + coverage vocabularies complete', () => {
  assert.deepEqual([...B.VISUAL_TRUTH_LABELS],
    ['REAL_PHOTO', 'RECONSTRUCTION_3D', 'SIMULATION', 'HYBRID']);
  assert.deepEqual([...B.COVERAGE_INDICATORS],
    ['REAL_AND_3D', 'REAL_ONLY', 'RECONSTRUCTION_ONLY', 'PARTIAL', 'NONE']);
});
check('object panel schema covers identity..data-transparency', () => {
  assert.deepEqual(B.OBJECT_PANEL_SECTIONS.map((s) => s.id),
    ['IDENTITY', 'INFRASTRUCTURE', 'VISUALS', 'INTELLIGENCE', 'BOT_OPERATIONS', 'DATA_TRANSPARENCY']);
  for (const s of B.OBJECT_PANEL_SECTIONS) assert.ok(s.fields.length >= 3, s.id);
});
check('HUD zones + red is alerts only', () => {
  const pos = Object.fromEntries(B.HUD_ZONES.map((z) => [z.id, z.position]));
  assert.equal(pos.LOCATION_NAV, 'upper-left');
  assert.equal(pos.VISIBILITY, 'upper-right');
  assert.equal(pos.BOT_TEAM, 'right');
  assert.equal(pos.STAR_LAUNCHER, 'bottom-right');
  for (const tok of B.HUD_COLOR_TOKENS) {
    if (B.isRedDominant(tok.value)) assert.equal(tok.role, 'ALERT', tok.id);
    if (tok.role !== 'ALERT') assert.equal(B.isRedDominant(tok.value), false, tok.id);
  }
  assert.equal(B.HUD_COLOR_TOKENS.filter((t) => t.role === 'ALERT').length, 1);
  assert.ok(B.HUD_RULES.some((r) => /no flashing/i.test(r)));
});

/* Landmarks seed + GAP honesty */
check('NYC landmarks reference 25 pack photos, attribution required', () => {
  const refs = L.NYC_LANDMARKS.flatMap((x) => x.photoIds);
  assert.equal(refs.length, 25);
  assert.equal(new Set(refs).size, 25, 'photo refs unique');
  for (const x of L.NYC_LANDMARKS) {
    assert.equal(x.photoState, 'RECORDED_IN_PHOTO_PACK', x.id);
    assert.equal(x.visualTruth, 'REAL_PHOTO', x.id);
    assert.equal(x.attributionRequired, true, x.id);
    assert.ok(x.photoIds.length >= 1, x.id);
  }
});
check('world landmarks are honest GAPs: no photos, coverage NONE', () => {
  assert.deepEqual(L.WORLD_LANDMARK_GAPS.map((x) => x.label),
    ['Eiffel Tower', 'Big Ben / Elizabeth Tower', 'Taj Mahal',
     'Sydney Opera House', 'Great Wall of China', 'Pyramids of Giza']);
  for (const x of L.WORLD_LANDMARK_GAPS) {
    assert.equal(x.photoState, 'GAP_AWAITING_VERIFIED_PHOTO', x.id);
    assert.deepEqual(x.photoIds, [], x.id);
    assert.equal(x.coverage, 'NONE', x.id);
    assert.equal(x.visualTruth, 'NONE_GAP', x.id);
  }
  assert.equal(new Set(L.ALL_LANDMARKS.map((x) => x.id)).size, L.ALL_LANDMARKS.length);
});

/* Public feeds seed */
check('feeds: only verified gateway actions, public + timestamp-required', () => {
  assert.deepEqual(L.PUBLIC_FEED_ENTRIES.map((f) => f.gatewayAction).sort(),
    ['cameras.california', 'cameras.louisiana', 'cameras.maryland',
     'cameras.nyc', 'cameras.utah', 'cameras.windy']);
  for (const f of L.PUBLIC_FEED_ENTRIES) {
    assert.equal(f.publicAuthorized, true, f.id);
    assert.equal(f.timestampRequired, true, f.id);
    assert.equal(f.seedFreshness, 'UNMEASURED', f.id);
    assert.ok(f.source.length > 0 && f.termsNote.length > 0, f.id);
  }
  const windy = L.PUBLIC_FEED_ENTRIES.find((f) => f.gatewayAction === 'cameras.windy');
  assert.equal(windy.access, 'SERVER_KEY_REQUIRED');
});
check('freshness: no timestamp = UNMEASURED, old = STALE, video fresh = LIVE', () => {
  const now = 1_000_000_000;
  assert.equal(L.classifyFeedFreshness(null, now), 'UNMEASURED');
  assert.equal(L.classifyFeedFreshness(now + 5000, now), 'UNMEASURED');
  assert.equal(L.classifyFeedFreshness(now - 30_000, now, { kind: 'VIDEO_LINK' }), 'LIVE');
  assert.equal(L.classifyFeedFreshness(now - 30_000, now, { kind: 'SNAPSHOT_IMAGE' }), 'SNAPSHOT');
  assert.equal(L.classifyFeedFreshness(now - 60 * 60_000, now, { kind: 'VIDEO_LINK' }), 'STALE');
});
check('feed GAPs + hard rules named (no private cams / face rec / tracking)', () => {
  assert.ok(L.FEED_GAPS.length >= 6);
  const rules = L.LIVE_FEED_HARD_RULES.join(' ');
  assert.match(rules, /NO PRIVATE CAMERAS|No private cameras/i);
  assert.match(rules, /NO FACE RECOGNITION/i);
  assert.match(rules, /NO PEOPLE TRACKING/i);
  assert.match(rules, /NO SCRAPING/i);
  assert.match(rules, /GAP/);
});
check('coverage summaries derive from the data', () => {
  const c = L.landmarksFeedsCoverage();
  assert.equal(c.nycPhotoRefs, 25);
  assert.equal(c.worldLandmarkGaps, 6);
  assert.equal(c.publicFeeds, 6);
  const b = B.blueprintCoverage();
  assert.equal(b.tribePrincipals, 12);
  assert.equal(b.presets, 3);
  assert.equal(b.cameraModes, 8);
});

console.log(`\n${n}/${n} blueprint seed checks passed`);
