// Lane B 2027-01-01: map-marker paint layer + interiors thunk.
// Lazy loaders counted, Story refuses real transport, NO_DATA
// honest, tier claimed only for stated surface capability.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('map-marker-paint-20270101');

const mm = await loadBundled('src/map-marker-paint.ts', 'laneB-map-marker');
const it = await loadBundled('src/interiors-thunk.ts', 'laneB-interiors-thunk');
const tp = await loadBundled('src/transport-paint-model.ts', 'laneB-tp');
const live = await loadBundled('src/transport-live-layers.ts', 'laneB-live');
const pop = await loadBundled('src/transport-popup-model.ts', 'laneB-pop');
const pipe = await loadBundled('src/interiors-realism-pipeline.ts', 'laneB-pipe');
const intR = await loadBundled('src/interiors-render-model.ts', 'laneB-intR');

const NOW = 1_700_000_000_000;
const VP = { centerLat: 40.8448, centerLon: -73.8648, latSpan: 0.9, lonSpan: 1.2 };
const planeRec = { layer: 'planes', feedId: 'adsb-lol', unitId: 'TEST123',
  operator: null, route: null, vehicleType: 'B738', lat: 40.85, lon: -73.87,
  speed: 250, speedUnit: 'kn', headingDeg: 270, observedAtMs: NOW - 10_000,
  source: 'adsb.lol via gateway flights.nearby', attribution: 'adsb.lol — ODbL 1.0' };
const staleRec = { ...planeRec, unitId: 'OLD999', lat: 40.9, lon: -73.8,
  headingDeg: null, observedAtMs: NOW - 3_600_000 };
const farRec = { ...planeRec, unitId: 'FAR111', lat: 51.5, lon: -0.12 };
const predictedRec = { layer: 'trains', feedId: 'mta-gtfs-rt', unitId: 'T1',
  lat: 40.85, lon: -73.87, observedAtMs: NOW };
const records = [planeRec, staleRec, farRec, predictedRec];
const ALL = ['trains', 'buses', 'planes', 'ships', 'taxis', 'ferry', 'company-vehicles'];

/* --- projection --- */
check('projection centre + lon wrap + outside unclamped',
  mm.projectToViewport(0, 0, { centerLat: 0, centerLon: 0, latSpan: 10, lonSpan: 10 }).xPct === 50
  && mm.projectToViewport(0, -179.5, { centerLat: 0, centerLon: 179.5, latSpan: 10, lonSpan: 4 }).xPct === 75
  && mm.projectToViewport(40, 0, { centerLat: 0, centerLon: 0, latSpan: 10, lonSpan: 10 }).inside === false);

/* --- gateway conversion honesty --- */
const gw = mm.gatewayAircraftToRecord(
  { hex: 'abc123', callsign: 'DAL456', lat: 40.85, lon: -73.87, alt: 10000,
    speed: 250, heading: 90, seenAgeSec: 30, type: 'B738' }, NOW);
check('gateway row: observed = fetched - seenAge, kn, alt ft->m, route null',
  gw.observedAtMs === NOW - 30_000 && gw.speedUnit === 'kn'
  && gw.altM === 3048 && gw.route === null && gw.unitId === 'DAL456');
const gwNoAge = mm.gatewayAircraftToRecord(
  { hex: 'abc123', callsign: 'UNKNOWN', lat: 1, lon: 2, seenAgeSec: null }, NOW);
check('gateway row: unknown age stays null (NO_DATA), unit falls back to hex',
  gwNoAge.observedAtMs === null && gwNoAge.unitId === 'abc123');
check('gateway row: no fix / no hex refused',
  mm.gatewayAircraftToRecord({ lat: 1 }, NOW) === null);

/* --- layer derivation --- */
const plan = tp.buildTransportPaint(
  live.planTransportLayers({ selected: ALL }, records, NOW), { nowMs: NOW, zoom: 11 });
const lazy = mm.buildMapMarkerLayer({ mode: 'LiveEarth', viewport: VP });
check('undefined plan = LAZY_NOT_LOADED, no markers',
  lazy.state === 'LAZY_NOT_LOADED' && lazy.markers.length === 0 && !!lazy.reason);
const story = mm.buildMapMarkerLayer({ mode: 'Story', plan, viewport: VP });
check('Story refuses supplied real plan: INACTIVE, zero markers, dropped counted',
  story.state === 'INACTIVE_IN_MODE' && story.markers.length === 0
  && story.counts.planMarkers === plan.markers.length);
const layer = mm.buildMapMarkerLayer({ mode: 'LiveEarth', plan, viewport: VP });
check('painted: 2 in viewport, far clipped counted, predicted refused upstream',
  layer.state === 'PAINT_READY' && layer.counts.painted === 2
  && layer.counts.clippedOutsideViewport === 1
  && layer.counts.painted + layer.counts.clippedOutsideViewport === layer.counts.planMarkers);
check('freshness sums; stale faded + heading NO_DATA unrotated',
  layer.counts.byFreshness.LIVE === 1 && layer.counts.byFreshness.STALE === 1
  && layer.markers.find((m) => m.unitId === 'OLD999').style.faded === true
  && layer.markers.find((m) => m.unitId === 'OLD999').headingDeg === null);
check('faded layers inert with tap cards (only planes paintable)',
  layer.fadedLayers.length === 6
  && layer.fadedLayers.every((f) => f.state !== 'PAINTING'));
check('popup lazy before selection',
  layer.popup.state === 'LAZY_NOT_LOADED' && layer.popup.data === null);
const empty = mm.buildMapMarkerLayer({ mode: 'Drone', viewport: VP,
  plan: tp.buildTransportPaint(
    live.planTransportLayers({ selected: ALL }, [], NOW), { nowMs: NOW }) });
check('empty plan = NO_DATA, never "no vehicles exist"',
  empty.state === 'NO_DATA' && /never "no vehicles exist"/.test(empty.reason));
check('validator clean on painted + default layers',
  mm.mapMarkerPaintViolations(layer).length === 0
  && mm.mapMarkerPaintViolations().length === 0,
  mm.mapMarkerPaintViolations(layer).join('; '));

/* --- session laziness (counted loaders) --- */
function countedLoaders() {
  const calls = { tp: 0, live: 0, pop: 0, pipe: 0, intR: 0 };
  return { calls,
    map: { transportPaint: async () => { calls.tp++; return tp; },
      transportLive: async () => { calls.live++; return live; },
      transportPopup: async () => { calls.pop++; return pop; } },
    interiors: { pipeline: async () => { calls.pipe++; return pipe; },
      render: async () => { calls.intR++; return intR; } } };
}
{
  const L = countedLoaders();
  const s = mm.createMapMarkerSession({ mode: 'Story', selectedLayers: ALL,
    records, nowMs: NOW, viewport: VP, loaders: L.map });
  const out = await s.load();
  check('Story session: loader never called, INACTIVE, thunk null',
    out.state === 'INACTIVE_IN_MODE' && L.calls.tp === 0 && L.calls.live === 0
    && s.transportThunk() === null);
}
{
  const L = countedLoaders();
  const s = mm.createMapMarkerSession({ mode: 'LiveEarth', selectedLayers: ALL,
    records, nowMs: NOW, zoom: 11, viewport: VP, loaders: L.map });
  check('session starts LAZY_NOT_LOADED, loader untouched',
    s.layer.state === 'LAZY_NOT_LOADED' && L.calls.tp === 0);
  const out = await s.load();
  await s.load();
  check('load paints once, repeat load cached (loader x1)',
    out.state === 'PAINT_READY' && L.calls.tp === 1 && L.calls.live === 1
    && s.transportThunk()?.markers.length === plan.markers.length);
  const sel = await s.select(out.markers[0].id);
  check('select painted marker: popup loader x1, rows valued+NO_DATA sum',
    L.calls.pop === 1 && sel.popup.state === 'PAINT_READY'
    && sel.popup.data.counts.valued + sel.popup.data.counts.noData
      === sel.popup.data.counts.fields
    && sel.popup.data.counts.noData > 0);
  const bad = await s.select('planes:adsb-lol:NOPE');
  check('select unpainted: popup NO_DATA, loader not called again',
    bad.popup.state === 'NO_DATA' && L.calls.pop === 1);
}

/* --- interiors thunk --- */
const footprint = { widthM: 20, depthM: 14, levels: 2, source: 'osm',
  attribution: 'test footprint' };
{
  const L = countedLoaders();
  const t = it.createInteriorsThunk({ mode: 'LiveEarth', type: 'building',
    footprint, loaders: L.interiors });
  const out = await t.load();
  check('LiveEarth interiors INACTIVE, loader never called',
    out.state === 'INACTIVE_IN_MODE' && L.calls.pipe === 0
    && t.interiorsThunk() === null);
}
{
  const L = countedLoaders();
  const t = it.createInteriorsThunk({ mode: 'FreeRoam', type: 'building',
    footprint, loaders: L.interiors });
  check('interiors thunk starts LAZY_NOT_LOADED, loader untouched',
    t.result.state === 'LAZY_NOT_LOADED' && t.result.loaderCalls === 0);
  const out = await t.load();
  await t.load();
  check('labelled-plan surface (no capability flags) renders TIER_1, cached x1',
    out.state === 'PAINT_READY' && out.data.tier === 'TIER_1_LABELLED_PLAN'
    && out.data.renderKind === 'LABELLED_PLAN_2D'
    && out.data.showAsReal === false && L.calls.pipe === 1
    && t.interiorsThunk() !== null);
  check('tier paint: BOT_BUILT label, openings sum, rooms painted',
    out.data.label.includes('BOT_BUILT')
    && out.data.counts.doors + out.data.counts.windows === out.data.counts.openings
    && out.data.rooms.length > 0);
}
{
  const L = countedLoaders();
  const t = it.createInteriorsThunk({ mode: 'Story', type: 'building',
    footprint, loaders: L.interiors,
    surface: { pbrMaterials: true, photoTextures: true, litWithShadows: true } });
  const out = await t.load();
  check('full-capability surface caps at TIER_3, never TIER_4',
    out.state === 'PAINT_READY' && out.data.tier === 'TIER_3_LIT_PHOTO_TEXTURE');
}
{
  const L = countedLoaders();
  const t = it.createInteriorsThunk({ mode: 'FreeRoam', type: 'building',
    footprint: null, loaders: L.interiors });
  const out = await t.load();
  check('no footprint, no template opt-in = NO_DATA, nothing invented',
    out.state === 'NO_DATA' && out.data === null && !!out.reason
    && t.interiorsThunk() === null);
}
check('interiors validator clean',
  it.interiorsThunkViolations().length === 0,
  it.interiorsThunkViolations().join('; '));

/* --- wiring pins --- */
const panel = readFileSync(path.join(WORKTREE, 'src/MapMarkerPaintPanel.tsx'), 'utf8');
const paintPanel = readFileSync(path.join(WORKTREE, 'src/RendererPaintPanel.tsx'), 'utf8');
const liveFeeds = readFileSync(path.join(WORKTREE, 'src/LiveFeedsPanel.tsx'), 'utf8');
check('lazy chain LiveFeeds -> RendererPaintPanel -> MapMarkerPaintPanel',
  /lazy\(\(\) => import\('\.\/RendererPaintPanel'\)\)/.test(liveFeeds)
  && /lazy\(\(\) => import\('\.\/MapMarkerPaintPanel'\)\)/.test(paintPanel));
check('panel: fetch only flights.nearby, no polling, Story guard',
  panel.includes("action: 'flights.nearby'")
  && !/setInterval|setTimeout/.test(panel)
  && panel.includes("mode === 'Story'"));
check('panel claims no PBR/photo/lit capability (TIER_1 honesty)',
  panel.includes('pbrMaterials: false') && panel.includes('photoTextures: false'));
check('execution disabled everywhere',
  mm.MAP_MARKER_PAINT_CAN_EXECUTE === false
  && it.INTERIORS_THUNK_CAN_EXECUTE === false);

report();
