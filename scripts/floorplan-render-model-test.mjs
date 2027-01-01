// Floor-plan render model: BOT_BUILT rooms -> walls/doors/labels/
// confidence draw list. Simulated doors flagged, assumed rooms
// faded+dashed, disclaimer always attached, never real.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('floorplan-render-model');
const m = await loadBundled('src/floorplan-render-model.ts', 'floorplan-render-model');
const bb = await loadBundled('src/botbuilt-floorplan.ts', 'botbuilt-floorplan-for-render');

const fp = { widthM: 11, depthM: 9, levels: 2, source: 'osm', attribution: '© OpenStreetMap contributors' };
const full = bb.buildBotBuiltFloorplan({
  type: 'house', footprint: fp, sqft: 2100, beds: 4, baths: 2.5,
  inputsProvenance: 'aggregate-stats',
});
const model = m.buildFloorplanRenderModel(full.plan);

check('model carries BOT_BUILT honesty: not real, labelled, inputs shown',
  model.status === 'BOT_BUILT' && model.showAsReal === false && model.reconstruction === true
  && model.label.includes('BOT_BUILT') && model.label.includes('NOT the real floor plan')
  && model.inputsShown.includes('Bedrooms: 4')
  && m.FLOORPLAN_RENDER_CAN_EXECUTE === false);
check('one render level per plate level, viewBox in meters = plate',
  model.levels.length === 2 && model.counts.levels === 2
  && model.levels.every(l => l.viewBox.wM === 11 && l.viewBox.dM === 9
    && l.plate.source === 'footprint')
  && model.levels[0].name === 'Ground' && model.levels[1].name === 'Level 2');
check('every plan room rendered once, rects preserved',
  model.counts.rooms === full.plan.rooms.length
  && model.levels.flatMap(l => l.rooms).every(r => {
    const src = full.plan.rooms.find(x => x.id === r.id);
    return src && r.rect.xM === src.xM && r.rect.wM === src.wM && r.areaM2 === src.areaM2;
  }));

const ground = model.levels[0];
check('walls: 4 exterior (thick) + interior shared edges, no duplicates',
  ground.walls.filter(w => w.kind === 'exterior').length === 4
  && ground.walls.filter(w => w.kind === 'exterior').every(w => w.thicknessM > 0.2)
  && ground.walls.filter(w => w.kind === 'interior').length >= ground.rooms.length - 1
  && new Set(ground.walls.map(w => w.id)).size === ground.walls.length
  && ground.walls.filter(w => w.kind === 'interior').every(w => w.roomIds.length === 2));
check('doors: spanning tree (rooms-1 interior) + 1 entry, all SIMULATED-flagged',
  model.levels.every(l =>
    l.doors.filter(d => d.kind === 'interior').length === l.rooms.length - 1)
  && ground.doors.filter(d => d.kind === 'entry').length === 1
  && ground.doors.find(d => d.kind === 'entry').connects[1] === 'OUTSIDE'
  && model.levels.flatMap(l => l.doors).every(d =>
    d.simulated === true && d.note.includes('SIMULATED') && d.widthM >= 0.5 && d.widthM <= 0.8));
check('door gaps cut walls: drawn pieces + gaps = wall length, gaps inside walls',
  model.levels.flatMap(l => l.walls).every(w => {
    const drawn = w.drawSegments.reduce((a, s) =>
      a + Math.hypot(s.to.xM - s.from.xM, s.to.yM - s.from.yM), 0);
    const gapped = w.gaps.reduce((a, g) => a + (g.endM - g.startM), 0);
    return Math.abs(drawn + gapped - w.lengthM) <= 0.05
      && w.gaps.every(g => g.startM >= 0 && g.endM <= w.lengthM + 0.001);
  })
  && ground.walls.some(w => w.gaps.length > 0 && w.drawSegments.length >= 2));
check('access: ground entry on exterior wall, upper stair marker UNKNOWN, no stair drawn',
  ground.access.kind === 'entry' && ground.access.note.includes('UNKNOWN')
  && model.levels[1].access.kind === 'stair-arrival'
  && model.levels[1].access.note.includes('stair position UNKNOWN')
  && model.levels[1].doors.every(d => d.kind === 'interior'));

check('labels: centered in rooms, name + area + basis, font fit in meters',
  model.levels.every(l => l.labels.length === l.rooms.length
    && l.labels.every(lab => {
      const r = l.rooms.find(x => x.id === lab.roomId);
      return lab.center.xM >= r.rect.xM && lab.center.xM <= r.rect.xM + r.rect.wM
        && lab.lines[0] === r.label && lab.lines[1].includes('m²')
        && lab.fontSizeM >= 0.22 && lab.fontSizeM <= 0.55 && lab.anchor === 'middle';
    }))
  && model.counts.labelsShown > 0);
check('confidence: plan score/ceiling/band passthrough, encoding + legend explain it',
  model.confidence.score === full.plan.confidence.score
  && model.confidence.ceiling === bb.RECONSTRUCTION_CEILING
  && model.confidence.band === 'HIGH'
  && model.confidence.meaning.includes('NOT a claim')
  && model.confidence.encoding.includes('ASSUMED')
  && model.legend.some(x => x.text.includes('Simulated door')));
check('known-count rooms solid; type-program rooms slightly faded, none over ceiling',
  model.levels.flatMap(l => l.rooms).every(r =>
    r.confidence.score <= bb.RECONSTRUCTION_CEILING
    && (r.basis !== 'KNOWN_COUNT' || (r.fillOpacity === 1 && r.strokeDasharray === null))
    && (r.basis !== 'TYPE_PROGRAM' || r.confidence.score === model.confidence.score - 10)));
check('violations guard clean on full-input model (incl. reachability)',
  m.floorplanRenderViolations(model).length === 0,
  m.floorplanRenderViolations(model).join(','));

const bare = bb.buildBotBuiltFloorplan({ type: 'house' });
const bareModel = m.buildFloorplanRenderModel(bare.plan);
check('assumed rooms encoded faded + dashed, label says ASSUMED, confidence docked',
  bareModel.levels.flatMap(l => l.rooms)
    .filter(r => r.basis === 'ASSUMED_COUNT')
    .every(r => r.fillOpacity < 1 && r.strokeDasharray
      && r.confidence.score <= Math.max(5, bareModel.confidence.score - 20))
  && bareModel.levels.flatMap(l => l.labels)
    .filter(l => l.basis === 'ASSUMED_COUNT')
    .every(l => l.lines.join(' ').includes('ASSUMED'))
  && bareModel.confidence.band === 'LOW'
  && bareModel.legend.some(x => x.text.includes('Exterior wall shape ASSUMED'))
  && bareModel.assumptions.length >= 4
  && m.floorplanRenderViolations(bareModel).length === 0);

const noDoors = m.buildFloorplanRenderModel(full.plan, { includeDoors: false });
check('includeDoors=false: no doors, walls uncut, entry position UNKNOWN marker',
  noDoors.counts.doors === 0
  && noDoors.levels.flatMap(l => l.walls).every(w => w.gaps.length === 0 && w.drawSegments.length === 1)
  && noDoors.levels[0].access.note.includes('UNKNOWN')
  && m.floorplanRenderViolations(noDoors).length === 0);
const wide = m.buildFloorplanRenderModel(full.plan, { doorWidthM: 5 });
check('door width clamped to 1.2m max (and fits its wall)',
  wide.levels.flatMap(l => l.doors).every(d => d.widthM <= 1.2)
  && m.floorplanRenderViolations(wide).length === 0);

const biz = bb.buildBotBuiltFloorplan({ type: 'business', footprint: { ...fp, levels: 1 } });
const bizModel = m.buildFloorplanRenderModel(biz.plan);
check('non-residential program renders: rooms/walls/doors/labels, guard clean',
  bizModel.levels.length === 1 && bizModel.counts.rooms === biz.plan.rooms.length
  && bizModel.counts.doors === biz.plan.rooms.length
  && m.floorplanRenderViolations(bizModel).length === 0);

check('refused reconstruction stays refused via renderModelFromResult',
  (() => {
    const refused = bb.buildBotBuiltFloorplan({
      type: 'building',
      plan: { sourceId: 'osm-indoor', fetchedAt: '2026-12-30', attribution: '© OpenStreetMap contributors (ODbL)', roomCount: 9 },
    });
    const r = m.renderModelFromResult(refused);
    const ok = m.renderModelFromResult(full);
    return r.rendered === false && r.reason.includes('show the real plan')
      && ok.rendered === true && ok.model.counts.rooms === model.counts.rooms;
  })());
check('throws on a plan claiming to be real (cannot dress reconstruction as fact)',
  (() => {
    try {
      m.buildFloorplanRenderModel({ ...full.plan, showAsReal: true });
      return false;
    } catch (e) { return String(e.message).includes('BOT_BUILT'); }
  })());
check('deterministic: same plan, identical model',
  JSON.stringify(m.buildFloorplanRenderModel(full.plan)) === JSON.stringify(model));
check('guard catches tampering: unflagged door + assumed room made solid',
  (() => {
    const t = JSON.parse(JSON.stringify(bareModel));
    t.levels[0].doors[0].note = 'door';
    const assumed = t.levels.flatMap(l => l.rooms).find(r => r.basis === 'ASSUMED_COUNT');
    assumed.fillOpacity = 1; assumed.strokeDasharray = null;
    const v = m.floorplanRenderViolations(t);
    return v.some(x => x.includes('door-not-flagged'))
      && v.some(x => x.includes('assumed-not-encoded'));
  })());
finish(report);
