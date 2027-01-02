/* Lane C photoreal-3D test — plain node, no deps, NO network.
 * Run: node scripts/all-lane-c-test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as P from '../src/all-lane-c-photoreal3d.ts';
import * as M from '../src/all-lane-c-asset-manifest.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const ready = {
  control: 'AUTO', deviceTier: 'ULTRA', caps: { saveData: false, reducedMotion: false, connection: '4g' },
  hasIonToken: true, explicitTap: true, online: true, quotaRatio: 0.1, manifestReady: true, distanceM: 100,
};

check('truth: styled depth is not photoreal, no live feed, no canonical/execution', () => {
  assert.equal(P.PHOTOREAL3D_TRUTH.styledDepthIsPhotorealModel, false);
  assert.equal(P.PHOTOREAL3D_TRUTH.photorealCharacterModel, false);
  assert.equal(P.PHOTOREAL3D_TRUTH.liveFeed, 'NOT_CONNECTED');
  assert.equal(P.PHOTOREAL3D_TRUTH.affectsCanonical, false);
  assert.equal(P.PHOTOREAL3D_TRUTH.canExecute, false);
  assert.deepEqual(P.validatePhotoreal3d(), []);
  // Aligned with the existing seams it builds on.
  const appearance = readFileSync('src/appearance-modes.ts', 'utf8');
  const cesium = readFileSync('src/cesium-viewer.ts', 'utf8');
  assert.ok(appearance.includes('photoreal3dModel: false'));
  assert.ok(appearance.includes("GraphicsControl = 'AUTO' | 'MANUAL'"));
  assert.ok(cesium.includes('createGooglePhotorealistic3DTileset'));
  assert.ok(cesium.includes('cacheBytesMax:192*1024*1024')); // ULTRA cache cap mirrors this
});

check('budgets: monotonic per tier, preload off, chains end at ARROWS', () => {
  const tiers = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];
  for (let i = 1; i < 4; i++) {
    assert.ok(P.TIER_BUDGETS[tiers[i]].maxTexturePx > P.TIER_BUDGETS[tiers[i - 1]].maxTexturePx);
    assert.ok(P.TIER_BUDGETS[tiers[i]].textureBudgetMb > P.TIER_BUDGETS[tiers[i - 1]].textureBudgetMb);
  }
  for (const t of tiers) {
    assert.equal(P.TIER_BUDGETS[t].preloadAncestors, false);
    assert.equal(P.TIER_BUDGETS[t].preloadSiblings, false);
    assert.equal(P.fallbackChain(t).at(-1), 'ARROWS');
  }
  assert.deepEqual(P.fallbackChain('LOW'), ['ARROWS']);
  assert.deepEqual(P.fallbackChain('MEDIUM'), ['REALISTIC', 'ARROWS']);
  assert.deepEqual(P.fallbackChain(null), ['ARROWS']); // unknown device = safest
  assert.equal(P.budgetFor(undefined).tier, 'LOW');
});

check('LOD bands: photoreal bubble only near; unknown distance is safest, not near', () => {
  assert.deepEqual(P.pickLod(100), { lod: 'LOD0', known: true });
  assert.deepEqual(P.pickLod(2_000), { lod: 'LOD1', known: true });
  assert.deepEqual(P.pickLod(20_000), { lod: 'LOD2', known: true });
  assert.deepEqual(P.pickLod(500_000), { lod: 'LOD3', known: true });
  assert.deepEqual(P.pickLod(null), { lod: 'LOD3', known: false });
  assert.deepEqual(P.pickLod(-5), { lod: 'LOD3', known: false });
  assert.equal(P.lodPhotorealEligible('LOD1'), true);
  assert.equal(P.lodPhotorealEligible('LOD2'), false);
});

check('AUTO all gates pass -> READY_PHOTOREAL_TILES, dated label, still not live', () => {
  const d = P.decidePhotoreal3d(ready);
  assert.equal(d.state, 'READY_PHOTOREAL_TILES');
  assert.equal(d.path, 'PHOTOREAL_TILES');
  assert.deepEqual(d.blockedBy, []);
  assert.match(d.label, /dated imagery, not a live feed/);
  assert.equal(d.liveFeed, 'NOT_CONNECTED');
  assert.equal(d.affectsCanonical, false);
});

check('each missing gate blocks photoreal and steps down honestly', () => {
  const cases = [
    [{ hasIonToken: false }, 'ION_TOKEN_ABSENT'],
    [{ explicitTap: false }, 'OWNER_TAP_REQUIRED'],
    [{ online: false }, 'OFFLINE'],
    [{ quotaRatio: null }, 'QUOTA_UNKNOWN'],       // UNKNOWN quota is not headroom
    [{ quotaRatio: 0.7 }, 'QUOTA_STEP_DOWN'],       // cesium-yahawah warn threshold
    [{ manifestReady: false }, 'ASSET_MANIFEST_NOT_READY'],
    [{ distanceM: 20_000 }, 'OUTSIDE_PHOTOREAL_BUBBLE_LOD2'],
    [{ distanceM: null }, 'DISTANCE_UNKNOWN'],
    [{ deviceTier: null }, 'DEVICE_TIER_UNKNOWN'],
  ];
  for (const [patch, gate] of cases) {
    const d = P.decidePhotoreal3d({ ...ready, ...patch });
    assert.notEqual(d.state, 'READY_PHOTOREAL_TILES', gate);
    assert.ok(d.blockedBy.includes(gate), `${gate} in ${d.blockedBy}`);
  }
  // HIGH device blocked only by token keeps styled depth, labelled honestly.
  const styled = P.decidePhotoreal3d({ ...ready, deviceTier: 'HIGH', hasIonToken: false });
  assert.equal(styled.state, 'READY_STYLED_3D');
  assert.match(styled.label, /not a photoreal model/);
});

check('AUTO device fallbacks: MEDIUM realistic, LOW/data-saver/2g arrows', () => {
  assert.equal(P.decidePhotoreal3d({ ...ready, deviceTier: 'MEDIUM' }).state, 'FALLBACK_REALISTIC');
  assert.equal(P.decidePhotoreal3d({ ...ready, deviceTier: 'LOW' }).state, 'FALLBACK_ARROWS');
  const saver = P.decidePhotoreal3d({ ...ready, caps: { saveData: true, reducedMotion: false, connection: '4g' } });
  assert.equal(saver.state, 'FALLBACK_ARROWS');
  assert.ok(saver.blockedBy.includes('DATA_SAVER_ON'));
  const slow = P.decidePhotoreal3d({ ...ready, caps: { saveData: false, reducedMotion: true, connection: '2g' } });
  assert.equal(slow.state, 'FALLBACK_ARROWS');
  assert.equal(slow.animation, 'OFF'); // reduced motion honoured
});

check('MANUAL holds Daniel mode, never auto-upgrades, budget only clamps', () => {
  const arrows = P.decidePhotoreal3d({ ...ready, control: 'MANUAL', manualMode: 'ARROWS' });
  assert.equal(arrows.state, 'MANUAL_MODE_HELD');
  assert.equal(arrows.effectiveMode, 'ARROWS'); // even though photoreal gates pass
  const threeD = P.decidePhotoreal3d({ ...ready, control: 'MANUAL', manualMode: '3D', deviceTier: 'LOW' });
  assert.equal(threeD.effectiveMode, '3D');
  assert.equal(threeD.path, 'STYLED_3D'); // styled depth, not photoreal tiles
  assert.equal(threeD.budget.tier, 'LOW');
  assert.ok(threeD.blockedBy.includes('MANUAL_NEVER_AUTO_UPGRADES_TO_PHOTOREAL'));
  const realistic = P.decidePhotoreal3d({ ...ready, control: 'MANUAL', manualMode: 'REALISTIC' });
  assert.equal(realistic.path, 'REALISTIC');
});

check('default manifest: valid, all NOT_CONNECTED/SLOT_EMPTY, connected stays 0', () => {
  assert.deepEqual(M.validateManifest(M.DEFAULT_ASSET_MANIFEST), []);
  const s = M.summarizeManifest(M.DEFAULT_ASSET_MANIFEST);
  assert.equal(s.total, 7);
  assert.equal(s.connected, 0);
  assert.equal(s.readyDeclared, 0);
  assert.equal(s.knownSizeMb, 0);
  assert.ok(s.unknownSizeCount > 0); // UNKNOWN sizes visible, not folded to proven-0
  assert.equal(M.manifestReadyForPhotoreal(M.DEFAULT_ASSET_MANIFEST, 'ULTRA'), false);
  for (const e of M.DEFAULT_ASSET_MANIFEST) {
    assert.equal(e.liveFeed, false);
    assert.equal(e.photorealCharacter, false);
    assert.ok(e.variants.every((v) => v.uri === null)); // no invented URLs
  }
});

const filledTiles = (patch = {}) => ({
  id: 'google-photoreal-tiles', kind: 'PHOTOREAL_TILES', format: '3d-tiles',
  status: 'READY_DECLARED', license: 'PROVIDER_TERMS', attribution: 'Google via Cesium ion',
  liveFeed: false, photorealCharacter: false,
  variants: [
    { lod: 'LOD0', uri: 'https://example.invalid/tiles/lod0.json', texturePx: 4096, sizeMb: 80, triangles: 4_000_000 },
    { lod: 'LOD1', uri: 'https://example.invalid/tiles/lod1.json', texturePx: 1024, sizeMb: 20, triangles: 500_000 },
  ],
  ...patch,
});

check('variant selection: fits, LOD downgrade under budget, fallback chain when none fits', () => {
  const ultra = M.selectVariant(filledTiles(), 'ULTRA', 'LOD0');
  assert.equal(ultra.servedLod, 'LOD0');
  assert.equal(ultra.downgraded, false);
  const high = M.selectVariant(filledTiles(), 'HIGH', 'LOD0'); // LOD0 over HIGH budget
  assert.equal(high.servedLod, 'LOD1');
  assert.equal(high.downgraded, true);
  const low = M.selectVariant(filledTiles(), 'LOW', 'LOD0');
  assert.equal(low.variant, null);
  assert.deepEqual(low.fallback, ['ARROWS']);
  const medium = M.selectVariant(filledTiles(), 'MEDIUM', 'LOD0');
  assert.equal(medium.servedLod, 'LOD1'); // 1024px/20MB fits MEDIUM
});

check('unknown measures never prove fit; unknown/blocked licence blocked', () => {
  const unmeasured = filledTiles({ variants: [
    { lod: 'LOD1', uri: 'https://example.invalid/t.json', texturePx: null, sizeMb: null, triangles: null }] });
  assert.equal(M.variantFits(unmeasured.variants[0], 'ULTRA'), false);
  assert.equal(M.selectVariant(unmeasured, 'ULTRA', 'LOD1').variant, null);
  assert.equal(M.selectVariant(filledTiles({ license: 'UNKNOWN' }), 'ULTRA', 'LOD0').variant, null);
  assert.equal(M.selectVariant(filledTiles({ license: 'BLOCKED' }), 'ULTRA', 'LOD0').variant, null);
});

check('manifest validation catches dishonest/unsafe entries', () => {
  assert.ok(M.validateManifest([filledTiles(), filledTiles()]).some((x) => x.startsWith('dup-id')));
  assert.ok(M.validateManifest([filledTiles({ attribution: null })]).some((x) => x.startsWith('missing-attribution')));
  assert.ok(M.validateManifest([filledTiles({ license: 'UNKNOWN' })]).some((x) => x.startsWith('ready-with-unverified-license')));
  const cred = filledTiles({ variants: [
    { lod: 'LOD1', uri: 'https://example.invalid/t.json?token=SHOULD_NOT_BE_HERE', texturePx: 512, sizeMb: 1, triangles: 1 }] });
  assert.ok(M.validateManifest([cred]).some((x) => x.startsWith('credential-in-uri')));
  const live = filledTiles({ liveFeed: true });
  assert.ok(M.validateManifest([live]).some((x) => x.startsWith('live-feed-claimed')));
});

check('manifestReady gate: declared+fitting only, and still needs token/tap/quota', () => {
  assert.equal(M.manifestReadyForPhotoreal([filledTiles()], 'ULTRA', 'LOD0'), true);
  assert.equal(M.manifestReadyForPhotoreal([filledTiles()], 'LOW', 'LOD0'), false);
  assert.equal(M.manifestReadyForPhotoreal([filledTiles({ status: 'NOT_CONNECTED' })], 'ULTRA'), false);
  // Even a ready manifest cannot make photoreal READY on its own.
  const d = P.decidePhotoreal3d({ ...ready, manifestReady: true, explicitTap: false });
  assert.notEqual(d.state, 'READY_PHOTOREAL_TILES');
});

check('seam purity: no fetch, no token value, no Cesium load in new files', () => {
  for (const f of ['src/all-lane-c-photoreal3d.ts', 'src/all-lane-c-asset-manifest.ts']) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/\bfetch\(|XMLHttpRequest|loadCesium|mountCesium/.test(src), f);
    assert.ok(!/process\.env|localStorage/.test(src), f);
  }
});

console.log(`all-lane-c photoreal3d ${n}/${n}`);
