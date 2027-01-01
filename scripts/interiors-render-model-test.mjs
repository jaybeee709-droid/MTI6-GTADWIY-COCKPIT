// Interiors render model: BOT_BUILT generated interior -> 3D draw
// list (walls/openings/materials/lighting/camera/furniture).
// Simulated items flagged, tier capped TIER_3, never real.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('interiors-render-model');
const m = await loadBundled('src/interiors-render-model.ts', 'interiors-render-model');
const pipe = await loadBundled('src/interiors-realism-pipeline.ts', 'interiors-pipeline-for-render');

const fp = { widthM: 11, depthM: 9, levels: 2, source: 'osm', attribution: '© OpenStreetMap contributors' };
const interior = pipe.generateFromFootprint('house', fp);
const model = m.buildInteriorsRenderModel(interior);

check('model carries BOT_BUILT honesty: not real, labelled, note passthrough',
  model.status === 'BOT_BUILT' && model.showAsReal === false && model.reconstruction === true
  && model.label.includes('BOT_BUILT') && model.label.includes('Not the real inside')
  && model.note.includes('Layout inside is simulated')
  && m.INTERIORS_RENDER_CAN_EXECUTE === false);
check('every generated room rendered once, rects/areas preserved, levels counted',
  model.counts.rooms === interior.rooms.length && model.counts.levels === 2
  && model.rooms.every(r => {
    const src = interior.rooms.find(x => x.id === r.id);
    return src && r.rect.xM === src.xM && r.rect.wM === src.wM && r.areaM2 === src.areaM2;
  }));
check('enclosed rooms: 4 walls + ceiling at ceiling height, floor z rises per level',
  model.rooms.every(r => r.walls.length === 4 && r.ceiling !== null && !r.openAir
    && Math.abs(r.ceiling.zM - r.floorZM - model.ceilingHeightM) < 0.001
    && r.walls.every(w => w.heightM === model.ceilingHeightM))
  && model.rooms.filter(r => r.level === 1).every(r =>
    Math.abs(r.floorZM - (model.ceilingHeightM + m.SLAB_M)) < 0.001));
check('materials resolved to pipeline PBR sets with CC0 texture sources, no flat colour',
  model.rooms.every(r => r.floor.material.set !== null
    && r.floor.material.set.roughness > 0 && r.floor.material.set.metalness === 0
    && ['ambientcg', 'poly-haven'].includes(r.floor.material.set.textureSource)
    && r.walls.every(w => w.material.set !== null)));
check('openings: door chain between strip rooms + 1 ground entry, all SIMULATED',
  (() => {
    const openings = model.rooms.flatMap(r => r.walls.flatMap(w => w.openings));
    const doors = openings.filter(o => o.kind === 'door');
    const entry = openings.filter(o => o.kind === 'entry-door');
    const perLevel = interior.rooms.length / 2;
    return doors.length === (perLevel - 1) * 2 && entry.length === 1
      && entry[0].connectsTo === 'OUTSIDE'
      && openings.every(o => o.simulated === true && o.note.includes('SIMULATED'))
      && model.counts.doors === doors.length + 1;
  })());
check('windows on exterior E/W walls only, sill/head inside wall height',
  model.rooms.every(r => r.walls.every(w =>
    w.openings.filter(o => o.kind === 'window')
      .every(o => (w.side === 'E' || w.side === 'W') && w.exterior
        && o.sillM === 0.9 && o.headM <= w.heightM && o.connectsTo === 'OUTSIDE')))
  && model.counts.windows > 0
  && model.counts.doors + model.counts.windows === model.counts.openings);
check('furniture: generic simulated placeholders inside their rooms, labelled not-real',
  model.counts.furniture > 0
  && model.rooms.every(r => r.furniture.every(f =>
    f.simulated === true && f.note.includes('NOT the real contents')
    && f.label.includes('(generic)')
    && f.rect.xM >= r.rect.xM && f.rect.xM + f.rect.wM <= r.rect.xM + r.rect.wM + 0.001
    && f.rect.yM + f.rect.dM <= r.rect.yM + r.rect.dM + 0.001)));
check('viewpoints + spawn: eye inside room at eye level, spawn in circulation',
  model.rooms.every(r => r.viewpoint.eye.zM > r.floorZM
    && r.viewpoint.eye.zM < r.floorZM + r.ceilingHeightM
    && r.viewpoint.fovDeg === 70)
  && model.spawn.roomId.includes('circulation')
  && model.spawn.note.includes('SIMULATED'));
check('tier: full capability = TIER_3 ceiling (never TIER_4), lighting rig matches',
  model.tier === 'TIER_3_LIT_PHOTO_TEXTURE'
  && model.tierReason.includes('still labelled SIMULATED')
  && model.lighting.sun.shadows === true && model.lighting.ambientOcclusion === true
  && model.lighting.ambient.textureSource === 'poly-haven'
  && model.lighting.practicalLamps === model.counts.lamps
  && model.counts.lamps === model.counts.rooms);
check('violations guard clean on house model',
  m.interiorsRenderViolations(model).length === 0,
  m.interiorsRenderViolations(model).join(','));

const planOnly = m.buildInteriorsRenderModel(interior,
  { pbrMaterials: false, photoTextures: false, litWithShadows: false });
check('honest capability flags downgrade tier + lighting claims together',
  planOnly.tier === 'TIER_1_LABELLED_PLAN'
  && planOnly.lighting.sun.shadows === false
  && planOnly.lighting.ambientOcclusion === false
  && m.interiorsRenderViolations(planOnly).length === 0);
const noFurniture = m.buildInteriorsRenderModel(interior, { includeFurniture: false });
check('includeFurniture=false: no placeholders, guard still clean',
  noFurniture.counts.furniture === 0
  && m.interiorsRenderViolations(noFurniture).length === 0);
const evening = m.buildInteriorsRenderModel(interior, { timeOfDayHour: 99 });
check('time of day clamped, sun angle follows it deterministically',
  evening.lighting.sun.note.includes('20:00')
  && evening.lighting.sun.azimuthDeg > model.lighting.sun.azimuthDeg
  && evening.lighting.sun.elevationDeg >= 8);

const biz = m.buildInteriorsRenderModel(pipe.generateFromFootprint('business',
  { widthM: 16, depthM: 12, levels: 1, source: 'overture', attribution: 'Overture Maps' }));
check('business interior renders: sales/counter/stock rooms, guard clean',
  biz.rooms.some(r => r.kind === 'sales') && biz.counts.levels === 1
  && biz.spawn.roomId.length > 0
  && m.interiorsRenderViolations(biz).length === 0,
  m.interiorsRenderViolations(biz).join(','));
const camp = m.buildInteriorsRenderModel(pipe.generateFromFootprint('campground',
  { widthM: 60, depthM: 40, levels: 1, source: 'osm', attribution: '© OpenStreetMap contributors' }));
check('campground: outdoor rooms get ground only — no invented walls/ceiling/lamp',
  camp.rooms.filter(r => r.openAir).length === 2
  && camp.rooms.filter(r => r.openAir).every(r =>
    r.walls.length === 0 && r.ceiling === null && r.lamp === null && r.floor.material.set !== null)
  && camp.rooms.filter(r => !r.openAir).every(r => r.walls.length === 4)
  && m.interiorsRenderViolations(camp).length === 0,
  m.interiorsRenderViolations(camp).join(','));

check('throws on anything not BOT_BUILT (cannot dress simulation as real)',
  (() => {
    for (const bad of [{ ...interior, state: 'REAL_PUBLIC' }, null,
      { ...interior, rooms: [] }]) {
      try { m.buildInteriorsRenderModel(bad); return false; }
      catch (e) { if (!String(e.message).includes('BOT_BUILT')) return false; }
    }
    return true;
  })());
check('deterministic: same interior, identical model',
  JSON.stringify(m.buildInteriorsRenderModel(interior)) === JSON.stringify(model));
check('guard catches tampering: TIER_4 claim + unflagged opening + furniture outside',
  (() => {
    const t = JSON.parse(JSON.stringify(model));
    t.tier = 'TIER_4_REAL_PHOTO_360';
    const opening = t.rooms.flatMap(r => r.walls.flatMap(w => w.openings))[0];
    opening.note = 'door';
    const room = t.rooms.find(r => r.furniture.length > 0);
    room.furniture[0].rect.xM = 999;
    const v = m.interiorsRenderViolations(t);
    return v.includes('botbuilt-tier-out-of-range')
      && v.some(x => x.includes('opening-not-flagged'))
      && v.some(x => x.includes('furniture-outside-room'));
  })());
finish(report);
