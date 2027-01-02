// Renderer paint plan 2027-01-01: lazy sections, NO_DATA honesty,
// mode labels, Angel QA RQ5 gate, A-N wiring table pinned to live grep.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('renderer-paint-20270101');

const m = await loadBundled('src/renderer-paint-20270101.ts', 'renderer-paint-20270101');
const tp = await loadBundled('src/transport-paint-model.ts', 'rp-transport-paint');
const live = await loadBundled('src/transport-live-layers.ts', 'rp-transport-live');
const pop = await loadBundled('src/transport-popup-model.ts', 'rp-transport-popup');
const swim = await loadBundled('src/swim-scene-model.ts', 'rp-swim');
const intR = await loadBundled('src/interiors-render-model.ts', 'rp-interiors');
const pipe = await loadBundled('src/interiors-realism-pipeline.ts', 'rp-pipe');
const src = readFileSync(path.join(WORKTREE, 'src/renderer-paint-20270101.ts'), 'utf8');

const NOW = 1_000_000;
const planeRec = { layer: 'planes', feedId: 'adsb-lol', unitId: 'TEST123',
  operator: 'Test Air', route: 'JFK-LAX', vehicleType: 'B738', lat: 40.8,
  lon: -73.9, speed: 450, speedUnit: 'kn', headingDeg: 270,
  destination: 'LAX', observedAtMs: NOW, pilotName: 'SHOULD-STRIP' };
const paintPlan = tp.buildTransportPaint(
  live.planTransportLayers({ selected: ['planes'] }, [planeRec], NOW),
  { nowMs: NOW });
const markerId = paintPlan.markers[0]?.id;
const popupRaw = { mode: 'planes', unitId: 'TEST123', lat: 40.8, lon: -73.9,
  observedAtMs: NOW, pilotName: 'SHOULD-STRIP' };
const swimScene = swim.buildSwimScene({
  character: { context: 'FREE_ROAM', state: 'FREE_DIVE', depth: 10,
    oxygen: 80, stamina: 90, scubaGear: true, breathMeter: true, log: [] },
  waterKind: 'unknown' });
const interior = pipe.generateFromFootprint('house',
  { widthM: 11, depthM: 9, levels: 2, source: 'osm', attribution: 'test' });
const interiorModel = intR.buildInteriorsRenderModel(interior);

check('modes exactly LiveEarth/FreeRoam/Story/Drone; execution disabled',
  m.RENDERER_MODES.map((x) => x.mode).join('|') === 'LiveEarth|FreeRoam|Story|Drone'
  && m.RENDERER_PAINT_CAN_EXECUTE === false
  && m.rendererModeDef('Story').activeSections.join() === 'swim,interiors');
check('self validator clean (all modes, empty input)',
  m.rendererPaintViolations().length === 0,
  m.rendererPaintViolations().join('; '));

/* Laziness: inactive / unselected thunks must never run. */
let calls = { transport: 0, popup: 0, swim: 0, interiors: 0 };
const thunks = {
  transport: () => { calls.transport++; return paintPlan; },
  popup: () => { calls.popup++; return pop.buildTransportPopup(popupRaw, NOW); },
  swim: () => { calls.swim++; return swimScene; },
  interiors: () => { calls.interiors++; return interiorModel; },
};
const story = m.buildRendererPaintPlan({ mode: 'Story', ...thunks });
check('Story: transport INACTIVE_IN_MODE, thunk untouched; swim+interiors ready',
  story.transport.state === 'INACTIVE_IN_MODE' && calls.transport === 0
  && story.swim.state === 'PAINT_READY' && story.interiors.state === 'PAINT_READY'
  && calls.swim === 1 && calls.interiors === 1 && calls.popup === 0);
check('Story swim: unknown water clarity/visibility NO_DATA, actions sum',
  story.swim.data.clarityM === 'NO_DATA' && story.swim.data.visibilityM === 'NO_DATA'
  && story.swim.data.counts.enabled + story.swim.data.counts.faded
    === story.swim.data.counts.actions
  && story.swim.data.label.includes('SIMULATED'));
check('Story interiors: BOT_BUILT tier render, never real, openings sum',
  story.interiors.data.showAsReal === false
  && ['MATERIAL_3D', 'LIT_PHOTO_TEXTURE_3D'].includes(story.interiors.data.renderKind)
  && story.interiors.data.counts.doors + story.interiors.data.counts.windows
    === story.interiors.data.counts.openings
  && story.interiors.data.label.includes('BOT_BUILT'));

calls = { transport: 0, popup: 0, swim: 0, interiors: 0 };
const earth = m.buildRendererPaintPlan({ mode: 'LiveEarth', ...thunks });
check('LiveEarth: transport ready, swim/interiors inactive+uncalled, popup lazy unselected',
  earth.transport.state === 'PAINT_READY' && calls.transport === 1
  && earth.swim.state === 'INACTIVE_IN_MODE' && calls.swim === 0
  && earth.interiors.state === 'INACTIVE_IN_MODE' && calls.interiors === 0
  && earth.transport.data.popup.state === 'LAZY_NOT_LOADED' && calls.popup === 0);
check('marker paint: LIVE observed, clickable, freshness counts sum',
  earth.transport.data.markers.length === 1
  && earth.transport.data.markers[0].freshness === 'LIVE'
  && earth.transport.data.markers[0].clickable === true
  && earth.transport.data.counts.byFreshness.LIVE === 1);

const tapped = m.buildRendererPaintPlan({ mode: 'Drone', ...thunks,
  selectedMarkerId: markerId });
check('Drone + marker tap: popup runs once, fields sum, private stripped by name only',
  tapped.transport.data.popup.state === 'PAINT_READY' && calls.popup === 1
  && tapped.transport.data.popup.data.counts.valued
    + tapped.transport.data.popup.data.counts.noData
    === tapped.transport.data.popup.data.counts.fields
  && tapped.transport.data.popup.data.counts.noData > 0
  && !JSON.stringify(tapped.transport.data.popup.data).includes('SHOULD-STRIP'));
const badSel = m.buildRendererPaintPlan({ mode: 'LiveEarth', ...thunks,
  selectedMarkerId: 'nope:missing' });
check('selected marker not painted: popup NO_DATA, thunk not called again',
  badSel.transport.data.popup.state === 'NO_DATA' && calls.popup === 1);

/* NO_DATA honesty: empty/null models, no thunks, junk mode. */
const empty = m.buildRendererPaintPlan({ mode: 'FreeRoam',
  transport: () => tp.buildTransportPaint(
    live.planTransportLayers({ selected: ['planes'] }, [], NOW), { nowMs: NOW }),
  swim: () => null, interiors: () => null });
check('empty transport + null swim/interiors = NO_DATA with reasons, counts sum to 4',
  empty.transport.state === 'NO_DATA' && empty.swim.state === 'NO_DATA'
  && empty.interiors.state === 'NO_DATA'
  && empty.transport.reason.includes('never "no vehicles exist"')
  && empty.counts.noData === 3 && empty.counts.rq5Gated === 1
  && empty.counts.paintReady + empty.counts.noData + empty.counts.lazyNotLoaded
    + empty.counts.inactiveInMode + empty.counts.rq5Gated === 4);
const bare = m.buildRendererPaintPlan({ mode: 'FreeRoam' });
check('no thunks: active sections LAZY_NOT_LOADED, data null',
  [bare.transport, bare.swim, bare.interiors]
    .every((s) => s.state === 'LAZY_NOT_LOADED' && s.data === null && s.lazy));
const junk = m.buildRendererPaintPlan({ mode: 'Moon' });
check('junk mode -> LiveEarth with named correction',
  junk.mode === 'LiveEarth' && junk.corrections.length === 1);
check('tier mapping: TIER_0 NO_DATA, TIER_1 plan, TIER_4 refused for BOT_BUILT',
  m.interiorRenderKind('TIER_0_NO_DATA') === 'NO_DATA'
  && m.interiorRenderKind('TIER_1_LABELLED_PLAN') === 'LABELLED_PLAN_2D'
  && m.interiorRenderKind('TIER_4_REAL_PHOTO_360') === 'REFUSED_TIER4_FOR_BOT_BUILT');

/* Angel QA RQ5 gate in every mode. */
check('Angel QA RQ5-gated, never activated, in all 4 modes',
  m.RENDERER_MODES.every(({ mode }) => {
    const p = m.buildRendererPaintPlan({ mode, ...thunks });
    return p.angelQa.state === 'RQ5_GATED'
      && p.angelQa.data.activated === false
      && p.angelQa.data.activationGate === 'OWNER_RULING_RQ5'
      && m.rendererPaintViolations(p).length === 0;
  }));

/* A-N wiring table pinned to live grep (excluding this module + audit). */
function srcFiles(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = path.join(dir, e);
    if (statSync(p).isDirectory()) srcFiles(p, out);
    else if (/\.(ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}
const texts = new Map(srcFiles(path.join(WORKTREE, 'src')).map((f) =>
  [path.relative(WORKTREE, f), readFileSync(f, 'utf8')]));
const liveImporters = (mod, exclude) => {
  const re = new RegExp(`(?:from\\s*|import\\s*\\(\\s*)['"][^'"]*/${mod}(?:\.ts)?['"]`);
  return [...texts.entries()]
    .filter(([rel, t]) => rel !== `src/${mod}.ts` && !exclude.includes(rel) && re.test(t))
    .map(([rel]) => rel).sort();
};
const an = m.anWiringCensus();
check('A-N census 14 = 7 wired + 7 panel-chain + 0 inventory-only + 0 unwired',
  an.total === 14 && an.wired === 7 && an.panelChain === 7
  && an.inventoryOnly === 0 && an.unwired === 0
  && an.wired + an.panelChain + an.inventoryOnly + an.unwired === an.total);
for (const row of m.AN_SURFACE_WIRING) {
  const liveImp = liveImporters(row.module,
    ['src/an-consumers-audit.ts', 'src/renderer-paint-20270101.ts']);
  check(`A-N ${row.lane} ${row.module} ${row.wiring}: importers match live grep`,
    JSON.stringify(liveImp) === JSON.stringify([...row.importers].sort()),
    `live=${liveImp} table=${row.importers}`);
}

/* Renderer-model audit pinned to live grep. Lane B (aa50353)
 * wired the owed paint: map-marker-paint lazy-imports transport
 * paint+popup, interiors-thunk lazy-imports interiors render.
 * Lane K (c32cb4ef): globe-marker-paint type-imports transport
 * paint (globe seam), swim-thunk lazy-imports swim scene.
 * Exact-match pin moves with the wiring, never loosened. */
const EXPECTED_IMPORTERS = {
  'transport-paint-model': ['src/cesium-viewer.ts', 'src/globe-marker-paint.ts', 'src/globe-transport-markers-consumer.ts', 'src/map-marker-paint.ts', 'src/renderer-paint-20270101.ts'], // LaneB cycle4 2027-01-02 c6a8123: cesium-viewer + globe-transport-markers-consumer wired since
  'transport-popup-model': ['src/map-marker-paint.ts', 'src/renderer-paint-20270101.ts'],
  'swim-scene-model': ['src/renderer-paint-20270101.ts', 'src/swim-thunk.ts'],
  'interiors-render-model': ['src/interiors-thunk.ts', 'src/renderer-paint-20270101.ts'],
  'floorplan-render-model': [],
  'angel-qa-streaming': ['src/VerticalWorldPanel.tsx', 'src/renderer-paint-20270101.ts', 'src/world-reality-buildings.ts'],
};
for (const row of m.RENDERER_MODEL_AUDIT) {
  const imp = liveImporters(row.module, []);
  const expected = EXPECTED_IMPORTERS[row.module] ?? ['src/renderer-paint-20270101.ts'];
  check(`audit ${row.module}: importers = ${expected.join(', ') || 'none'}`,
    JSON.stringify(imp) === JSON.stringify(expected.sort()),
    `live=${imp}`);
}
check('paint models referenced ONLY via dynamic import (lazy), audit static only',
  ['transport-paint-model', 'transport-popup-model', 'swim-scene-model',
   'interiors-render-model', 'angel-qa-streaming']
    .every((mod) => src.includes(`import('./${mod}')`)
      && !new RegExp(`from '\\./${mod}'`).test(
        src.replace(/import type[^;]*;/gs, '')))
  && existsSync(path.join(WORKTREE, 'src/renderer-paint-20270101.ts')));

report();
