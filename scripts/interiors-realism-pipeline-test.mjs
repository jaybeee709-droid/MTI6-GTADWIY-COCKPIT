// Interiors realism pipeline: REAL_PUBLIC vs BOT_BUILT vs NO_DATA,
// footprint-based generation, photo/360 licences, realism tiers,
// private homes excluded. Plain node via workforce helpers.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('interiors-realism-pipeline');
const m = await loadBundled('src/interiors-realism-pipeline.ts', 'interiors-realism-pipeline');

const osmPlan = {
  sourceId: 'osm-indoor', fetchedAt: '2026-12-30',
  attribution: '© OpenStreetMap contributors (ODbL)', roomCount: 14,
};
const fp = { widthM: 12, depthM: 10, levels: 2, source: 'osm', attribution: '© OpenStreetMap contributors (ODbL)' };

check('registries lawful: licences+credits, shares sum 1, materials resolve, BOT_BUILT never TIER_4',
  m.interiorsPipelineViolations().length === 0
  && m.INTERIORS_CAN_EXECUTE === false
  && m.PHOTO_360_SOURCES.length === 11
  && m.REALISM_TIERS.length === 5
  && m.INTERIORS_COVERAGE_NOTE.includes('NOT every interior is known'));

check('verified public plan -> REAL_PUBLIC, shown as real, labelled',
  (() => {
    const d = m.decideInterior({ type: 'building', plan: osmPlan, footprint: fp });
    return d.state === 'REAL_PUBLIC' && d.showAsReal && !d.ownerProvided
      && d.label.includes('REAL public interior');
  })());

check('no plan + real footprint -> BOT_BUILT, labelled SIMULATED, never real',
  (() => {
    const d = m.decideInterior({ type: 'business', footprint: fp });
    return d.state === 'BOT_BUILT' && !d.showAsReal
      && d.label.includes('BOT_BUILT') && d.label.includes('SIMULATED')
      && d.reason.includes('osm');
  })());

check('no plan + no footprint -> NO_DATA, nothing invented',
  (() => {
    const d = m.decideInterior({ type: 'building' });
    const bad = m.decideInterior({
      type: 'building',
      footprint: { widthM: 1, depthM: 1, levels: 1, source: 'unknown', attribution: '' },
    });
    return d.state === 'NO_DATA' && d.label.includes('NO_DATA')
      && bad.state === 'NO_DATA';
  })());

check('type template only on explicit opt-in, size UNKNOWN named',
  (() => {
    const d = m.decideInterior({ type: 'venue', allowTypeTemplate: true });
    return d.state === 'BOT_BUILT' && d.reason.includes('UNKNOWN');
  })());

check('PRIVACY: private home never REAL_PUBLIC from a public plan; generic BOT_BUILT or NO_DATA',
  (() => {
    const withFp = m.decideInterior({ type: 'house', plan: osmPlan, footprint: fp });
    const bare = m.decideInterior({ type: 'trailer', plan: osmPlan });
    return withFp.state === 'BOT_BUILT' && withFp.privacyExcluded
      && withFp.reason.includes('Private home')
      && bare.state === 'NO_DATA' && bare.privacyExcluded;
  })());

check('owner-provided own plan is the only private real path, provenance in label',
  (() => {
    const d = m.decideInterior({
      type: 'house',
      plan: { sourceId: 'private-home', fetchedAt: '2026-12-30', attribution: 'Owner', roomCount: 5, ownerProvided: true },
    });
    return d.state === 'REAL_PUBLIC' && d.ownerProvided
      && d.label.includes('OWNER-PROVIDED') && d.label.includes('Not fetched');
  })());

check('footprint generation: rooms scaled to footprint, per-floor areas parts=sum',
  (() => {
    const g = m.generateFromFootprint('house', fp);
    const floor0 = g.rooms.filter(r => r.level === 0);
    const sum = Math.round(floor0.reduce((a, r) => a + r.areaM2, 0) * 10) / 10;
    return g.state === 'BOT_BUILT' && g.floorAreaM2 === 120
      && g.totalAreaM2 === 240 && sum === 120
      && g.rooms.length === floor0.length * 2
      && floor0.every(r => r.wM === 12 && r.areaM2 > 0 && r.windows >= 1)
      && g.note.includes('real rooms are NOT known');
  })());

check('generation deterministic + bigger footprint = bigger rooms; unusable footprint -> null (NO_DATA)',
  (() => {
    const a = m.generateFromFootprint('business', fp);
    const b = m.generateFromFootprint('business', fp);
    const big = m.generateFromFootprint('business', { ...fp, widthM: 24, depthM: 20, levels: 1 });
    const none = m.generateFromFootprint('business', { ...fp, source: 'unknown', attribution: '' });
    return JSON.stringify(a.rooms) === JSON.stringify(b.rooms)
      && big.floorAreaM2 === 480 && big.rooms[0].areaM2 > a.rooms[0].areaM2
      && none === null;
  })());

check('every generated room material is a real PBR set (not flat cartoon colour)',
  (() => {
    const g = m.generateFromFootprint('venue', { ...fp, widthM: 30, depthM: 20, levels: 1 });
    return g.rooms.every(r => {
      const f = m.materialSet(r.floorMaterial);
      const w = m.materialSet(r.wallMaterial);
      return f && w && f.roughness >= 0 && f.roughness <= 1 && f.minTextureK >= 1;
    }) && m.CARTOON_DEFECTS.length >= 5;
  })());

check('photo/360: verified Commons public interior showable with credit+date',
  (() => {
    const r = m.photoShowableAsInterior({
      type: 'building', sourceId: 'wikimedia-commons',
      placeVerified: true, capturedAt: '2025-06-01',
    });
    return r.allowed && r.reason.includes('CC BY') && r.reason.includes('2025-06-01');
  })());

check('photo/360 refusals: private home, Matterport, stock-as-building, link-only, people, unverified',
  (() => {
    const base = { placeVerified: true, capturedAt: '2025-06-01' };
    return !m.photoShowableAsInterior({ type: 'house', sourceId: 'wikimedia-commons', ...base }).allowed
      && !m.photoShowableAsInterior({ type: 'building', sourceId: 'matterport', ...base }).allowed
      && !m.photoShowableAsInterior({ type: 'business', sourceId: 'unsplash-pexels', ...base }).allowed
      && !m.photoShowableAsInterior({ type: 'venue', sourceId: 'venue-virtual-tour', ...base }).allowed
      && !m.photoShowableAsInterior({ type: 'building', sourceId: 'wikimedia-commons', ...base, peopleIdentifiable: true }).allowed
      && !m.photoShowableAsInterior({ type: 'building', sourceId: 'wikimedia-commons', placeVerified: false }).allowed
      && !m.photoShowableAsInterior({ type: 'building', sourceId: 'nope', ...base }).allowed;
  })());

check('photo registry counts parts=sum by lawful use; texture sources never claim the building',
  (() => {
    const byUse = {};
    for (const s of m.PHOTO_360_SOURCES) byUse[s.lawfulUse] = (byUse[s.lawfulUse] ?? 0) + 1;
    const sum = Object.values(byUse).reduce((a, b) => a + b, 0);
    return sum === m.PHOTO_360_SOURCES.length
      && byUse.EMBED_WITH_ATTRIBUTION === 4 && byUse.TEXTURE_ONLY === 3
      && byUse.LINK_ONLY === 3 && byUse.REFUSED === 1
      && m.PHOTO_360_SOURCES.filter(s => s.lawfulUse === 'TEXTURE_ONLY')
        .every(s => !s.canShowAsThisBuilding);
  })());

check('tiers: NO_DATA=0, plan=1, footprint+PBR=2, +photo texture+light=3, real photo=4',
  m.assignTier({ state: 'NO_DATA' }).tier === 'TIER_0_NO_DATA'
  && m.assignTier({ state: 'BOT_BUILT' }).tier === 'TIER_1_LABELLED_PLAN'
  && m.assignTier({ state: 'BOT_BUILT', hasFootprintLayout: true, pbrMaterials: true }).tier === 'TIER_2_MATERIAL_3D'
  && m.assignTier({ state: 'BOT_BUILT', pbrMaterials: true, photoTextures: true, litWithShadows: true }).tier === 'TIER_3_LIT_PHOTO_TEXTURE'
  && m.assignTier({ state: 'REAL_PUBLIC', realPhotoShowable: true }).tier === 'TIER_4_REAL_PHOTO_360');

check('BOT_BUILT ceiling: even with a real photo flag it caps at TIER_3, label stays SIMULATED',
  (() => {
    const t = m.assignTier({
      state: 'BOT_BUILT', pbrMaterials: true, photoTextures: true,
      litWithShadows: true, realPhotoShowable: true,
    });
    return t.tier === 'TIER_3_LIT_PHOTO_TEXTURE' && t.reason.includes('SIMULATED');
  })());

check('counts parts=sum: states and tiers each sum to total, privacy counted separately',
  (() => {
    const rows = [
      { decision: m.decideInterior({ type: 'building', plan: osmPlan }), tier: 'TIER_4_REAL_PHOTO_360' },
      { decision: m.decideInterior({ type: 'business', footprint: fp }), tier: 'TIER_3_LIT_PHOTO_TEXTURE' },
      { decision: m.decideInterior({ type: 'house', footprint: fp }), tier: 'TIER_2_MATERIAL_3D' },
      { decision: m.decideInterior({ type: 'building' }), tier: 'TIER_0_NO_DATA' },
      { decision: m.decideInterior({ type: 'trailer' }), tier: 'TIER_0_NO_DATA' },
    ];
    const c = m.summarizeInteriors(rows);
    return c.total === 5 && c.realPublic === 1 && c.botBuilt === 2 && c.noData === 2
      && c.privacyExcluded === 2 && m.countsSumOk(c)
      && c.tiers.TIER_0_NO_DATA === 2;
  })());

finish(report);
