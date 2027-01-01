// Transport paint model: observed positions -> markers /
// silhouettes / routes, honest stale, no invented heading/freshness.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('transport-paint-model');
const m = await loadBundled('src/transport-paint-model.ts', 'transport-paint-model');
const live = await loadBundled('src/transport-live-layers.ts', 'transport-live-layers-paint');
const src = readFileSync(path.join(WORKTREE, 'src/transport-paint-model.ts'), 'utf8');

const NOW = 1_000_000;
const plane = (over = {}) => ({ layer: 'planes', feedId: 'adsb-lol',
  unitId: 'TEST123', operator: 'Test Air', route: 'JFK-LAX',
  vehicleType: 'B738', lat: 40.8, lon: -73.9, speed: 450, speedUnit: 'kn',
  headingDeg: 270, destination: 'LAX', observedAtMs: NOW, ...over });
const veh = (over) => live.normalizeVehicle(plane(over));
const planOf = (records, sel = ['planes']) =>
  live.planTransportLayers({ selected: sel }, records, NOW);

check('execution disabled; stale grey/faded/dashed/badged, never red/bright',
  m.TRANSPORT_PAINT_CAN_EXECUTE === false
  && (() => { const s = m.paintStyleFor('STALE', 'OBSERVED');
    const l = m.paintStyleFor('LIVE', 'OBSERVED');
    const d = m.paintStyleFor('DELAYED', 'OBSERVED');
    const n = m.paintStyleFor('NO_DATA', 'OBSERVED');
    return s.faded && s.opacity < d.opacity && d.opacity < l.opacity
      && s.ring === 'DASHED' && s.badge === 'STALE'
      && !['#ef4444', '#dc2626', '#ff0000'].includes(s.color)
      && n.ring === 'HOLLOW' && n.badge === 'NO_DATA' && l.badge === ''; })());
check('derived position style: dashed + badged even when LIVE',
  (() => { const e = m.paintStyleFor('LIVE', 'ESTIMATED');
    const i = m.paintStyleFor('DELAYED', 'INTERPOLATED');
    return e.ring === 'DASHED' && e.badge === 'ESTIMATED' && e.opacity <= 0.8
      && i.badge === 'DELAYED · INTERPOLATED'; })());
check('zoom LOD: near/mid/far bands, unknown zoom MID never NEAR',
  m.paintLodForZoom(15) === 'NEAR' && m.paintLodForZoom(12) === 'MID'
  && m.paintLodForZoom(5) === 'FAR' && m.paintLodForZoom(null) === 'MID'
  && m.paintLodForZoom(undefined) === 'MID' && m.paintLodForZoom(NaN) === 'MID');

check('fresh marker: LIVE observed, silhouette type class, detail popup, label',
  (() => { const mk = m.markerForVehicle(veh(), NOW, { zoom: 15 });
    return mk.id === 'planes:adsb-lol:TEST123' && mk.freshness === 'LIVE'
      && mk.positionTruth === 'OBSERVED' && mk.tether === null
      && mk.lat === 40.8 && mk.observedLat === 40.8 && mk.clickable === true
      && mk.silhouettePaint.silhouette.exactness === 'TYPE_CLASS'
      && mk.silhouettePaint.showFootprint === true
      && mk.silhouettePaint.footprint.length === 4
      && mk.detail.rows.some(r => r.label === 'Freshness' && r.value.includes('LIVE'))
      && mk.label.includes('TEST123') && mk.label.includes('LIVE'); })());
check('stale marker: sits on observed point, STALE badge, age in label, no sailing onward',
  (() => { const mk = m.markerForVehicle(veh(), NOW + 3_600_000);
    return mk.freshness === 'STALE' && mk.positionTruth === 'OBSERVED'
      && mk.lat === 40.8 && mk.lon === -73.9 && mk.tether === null
      && mk.style.faded && mk.style.badge === 'STALE'
      && mk.ageSec === 3600 && mk.label.includes('1.0h ago'); })());
check('delayed within estimate cap: ESTIMATED, tether to observed anchor, dashed',
  (() => { const mk = m.markerForVehicle(veh(), NOW + 60_000);
    return mk.positionTruth === 'ESTIMATED' && mk.tether !== null
      && mk.tether.from.lat === 40.8 && mk.tether.to.lat === mk.lat
      && mk.lon < -73.9 /* heading 270 = west */
      && mk.style.ring === 'DASHED' && mk.tether.label.includes('ESTIMATED'); })());
check('undated fix: NO_DATA freshness, observed point, age null never 0/LIVE',
  (() => { const mk = m.markerForVehicle(veh({ observedAtMs: undefined }), NOW);
    return mk.freshness === 'NO_DATA' && mk.ageSec === null
      && mk.observedAtIso === 'NO_DATA' && mk.positionTruth === 'OBSERVED'
      && mk.label.includes('age NO_DATA') && mk.style.badge === 'NO_DATA'; })());
check('future-dated fix: clock-skew NO_DATA, not LIVE, not estimated',
  (() => { const mk = m.markerForVehicle(veh({ observedAtMs: NOW + 3_600_000 }), NOW);
    const skew = m.markerForVehicle(veh({ observedAtMs: NOW + 30_000 }), NOW);
    return mk.freshness === 'NO_DATA' && mk.positionTruth === 'OBSERVED'
      && mk.label.includes('future-dated') && skew.freshness === 'LIVE'; })());
check('no heading: rotation null, footprint null, generic type model NO_DATA',
  (() => { const mk = m.markerForVehicle(
      veh({ headingDeg: undefined, vehicleType: undefined }), NOW, { zoom: 15 });
    return mk.headingDeg === null && mk.silhouettePaint.rotationDeg === null
      && mk.silhouettePaint.footprint === null
      && mk.silhouettePaint.showFootprint === false
      && mk.silhouettePaint.footprintLabel.includes('heading NO_DATA')
      && mk.silhouettePaint.silhouette.exactness === 'GENERIC'
      && mk.silhouettePaint.silhouette.modelLabel.includes('NO_DATA'); })());
check('footprint geometry: north heading front north, east heading front east, antimeridian wraps',
  (() => { const dims = { length: 38, width: 36, height: 12 };
    const n = m.footprintCorners(40.8, -73.9, dims, 0);
    const e = m.footprintCorners(40.8, -73.9, dims, 90);
    const w = m.footprintCorners(0, 179.9999, { length: 300_000, width: 1000, height: 1 }, 90);
    return n[0].lat > 40.8 && n[2].lat < 40.8 && Math.abs(n[0].lon - n[1].lon) > 0
      && e[0].lon > -73.9 && e[2].lon < -73.9
      && w.every(p => p.lon >= -180 && p.lon <= 180); })());
check('non-paintable feeds get no marker (MTA predicted, taxi faded, catalog)',
  m.markerForVehicle({ ...veh(), layer: 'trains', feedId: 'mta-gtfs-rt' }, NOW) === null
  && m.markerForVehicle({ ...veh(), layer: 'taxis', feedId: 'taxi-agency-feed' }, NOW) === null
  && m.markerForVehicle({ ...veh(), feedId: 'no-such-feed' }, NOW) === null);
check('interpolated marker: bracketing history, midpoint, tether + label, heading wrap',
  (() => { const hist = [veh({ observedAtMs: NOW - 60_000, lat: 40.8, headingDeg: 350 }),
        veh({ observedAtMs: NOW + 60_000, lat: 40.9, headingDeg: 10 })];
    const mk = m.markerForVehicle(hist[0], NOW, { history: hist });
    return mk.positionTruth === 'INTERPOLATED' && Math.abs(mk.lat - 40.85) < 1e-9
      && Math.abs(mk.headingDeg - 0) < 1e-9 && mk.tether !== null
      && mk.tether.label.includes('INTERPOLATED')
      && mk.style.badge.includes('INTERPOLATED'); })());
check('interpolation refused across huge gap: falls back honest, no invented midpoint',
  (() => { const hist = [veh({ observedAtMs: NOW - 3_600_000 }),
        veh({ observedAtMs: NOW + 3_600_000, lat: 41.8 })];
    const mk = m.markerForVehicle(hist[0], NOW, { history: hist });
    return mk.positionTruth !== 'INTERPOLATED' && mk.lat === 40.8
      && mk.freshness === 'STALE'; })());

check('dedupe: newest dated wins, undated never beats dated, superseded counted',
  (() => { const { kept, superseded } = m.dedupeVehicles([
      veh({ lat: 40.8 }), veh({ lat: 41, observedAtMs: NOW + 1000 }),
      veh({ lat: 42, observedAtMs: undefined }), veh({ unitId: 'OTHER' })]);
    return kept.length === 2 && superseded === 2
      && kept.find(v => v.unitId === 'TEST123').lat === 41; })());
check('build: counts parts sum (input = markers+superseded+truncated+refused), truth sums',
  (() => { const paint = m.buildTransportPaint(planOf([
      plane(), plane({ lat: 41, observedAtMs: NOW + 1000 }),
      plane({ unitId: 'OLD1', observedAtMs: NOW - 3_600_000 }),
      plane({ unitId: 'NODATE', observedAtMs: undefined })]), { nowMs: NOW });
    const c = paint.counts;
    return c.inputVehicles === 4 && c.markers === 3 && c.superseded === 1
      && c.inputVehicles === c.markers + c.superseded + c.truncated + c.refusedNonPaintable
      && Object.values(c.byFreshness).reduce((a, b) => a + b, 0) === c.markers
      && Object.values(c.byPositionTruth).reduce((a, b) => a + b, 0) === c.markers
      && c.byFreshness.STALE === 1 && c.byFreshness.NO_DATA === 1
      && paint.label.includes('stale faded, never live'); })());
check('build cap: freshest kept, truncated counted never silent, z-order stale under live',
  (() => { const paint = m.buildTransportPaint(planOf([
      plane({ unitId: 'STALE1', observedAtMs: NOW - 3_600_000 }),
      plane({ unitId: 'LIVE1' }), plane({ unitId: 'LIVE2' })]),
      { nowMs: NOW, maxMarkers: 2 });
    return paint.counts.markers === 2 && paint.counts.truncated === 1
      && paint.markers.every(mk => mk.freshness === 'LIVE')
      && paint.markers[0].style.zIndex <= paint.markers[1].style.zIndex; })());
check('build empty/unselected: zero markers, no fake live, faded layer tap card passthrough',
  (() => { const none = m.buildTransportPaint(
        live.planTransportLayers(live.emptySelection(), [plane()], NOW), { nowMs: NOW });
      const faded = m.buildTransportPaint(planOf([], ['taxis', 'ferry']), { nowMs: NOW });
      return none.counts.markers === 0 && none.routes.length === 0
        && faded.counts.markers === 0 && faded.fadedLayers.length === 2
        && faded.fadedLayers.every(f => f.tapCard && f.state === 'FADED_TAP'); })());
check('routes: observed solid vs scheduled dashed, stale track grey/dashed, labels differ',
  (() => { const hist = { 'planes:TEST123': [
        veh({ observedAtMs: NOW - 120_000, lat: 40.7 }),
        veh({ observedAtMs: NOW - 60_000, lat: 40.75 }), veh()] };
      const paint = m.buildTransportPaint(planOf([plane()]), { nowMs: NOW,
        histories: hist,
        scheduledRoutes: [{ routeId: 'JFK-LAX', layer: 'planes',
          points: [{ lat: 40.6, lon: -73.8 }, { lat: 33.9, lon: -118.4 }] }] });
      const obs = paint.routes.find(r => r.kind === 'OBSERVED_TRACK');
      const sch = paint.routes.find(r => r.kind === 'SCHEDULED_SHAPE');
      const stalePaint = m.buildTransportPaint(
        planOf([plane({ observedAtMs: NOW - 3_600_000 })]),
        { nowMs: NOW, histories: { 'planes:TEST123': hist['planes:TEST123']
            .map(v => ({ ...v, observedAtMs: v.observedAtMs - 3_600_000 })) } });
      const staleRoute = stalePaint.routes[0];
      return obs && obs.style.dash === null && obs.freshness === 'LIVE'
        && sch && sch.style.dash !== null && sch.freshness === null
        && sch.label.includes('dashed = scheduled')
        && staleRoute && staleRoute.style.color === '#94a3b8'
        && staleRoute.style.dash !== null && staleRoute.freshness === 'STALE'; })());
check('routes NO_DATA/excluded counted: 1-point shape no line, unselected layer excluded',
  (() => { const paint = m.buildTransportPaint(planOf([plane()]), { nowMs: NOW,
      scheduledRoutes: [
        { routeId: 'ONE', layer: 'planes', points: [{ lat: 40.7, lon: -74 }] },
        { routeId: 'BUS1', layer: 'buses',
          points: [{ lat: 40.7, lon: -74 }, { lat: 40.8, lon: -73.9 }] }] });
    return paint.routes.length === 0 && paint.counts.routesNoData === 1
      && paint.counts.routesExcludedUnselected === 1; })());
check('observed track gap breaks segments in paint (never bridged)',
  (() => { const hist = { 'planes:TEST123': [
        veh({ observedAtMs: NOW - 3_660_000, lat: 40.7 }),
        veh({ observedAtMs: NOW - 3_600_000, lat: 40.71 }),
        veh({ observedAtMs: NOW - 60_000, lat: 40.79 }), veh()] };
      const paint = m.buildTransportPaint(planOf([plane()]),
        { nowMs: NOW, histories: hist });
      return paint.routes.length === 1
        && paint.routes[0].segments.length === 2
        && paint.routes[0].label.includes('gaps are gaps'); })());
check('clusters: centroid labelled not-a-vehicle, worst freshness wins, off by default',
  (() => { const records = [plane({ unitId: 'A1', lat: 40.82 }),
        plane({ unitId: 'A2', lat: 40.83, observedAtMs: NOW - 3_600_000 }),
        plane({ unitId: 'FAR1', lat: 35, lon: -100 })];
      const off = m.buildTransportPaint(planOf(records), { nowMs: NOW });
      const on = m.buildTransportPaint(planOf(records),
        { nowMs: NOW, clusterCellDeg: 0.1 });
      return off.clusters.length === 0 && on.clusters.length === 1
        && on.clusters[0].count === 2 && on.counts.clusteredMarkers === 2
        && on.clusters[0].worstFreshness === 'STALE'
        && on.clusters[0].label.includes('not a vehicle')
        && on.clusters[0].memberIds.length === 2; })());
check('privacy: plate/driver in raw record never reach marker/label/detail',
  (() => { const paint = m.buildTransportPaint(planOf([
      plane({ plate: 'ABC123', driverName: 'Some One' })]), { nowMs: NOW });
    const text = JSON.stringify(paint);
    return paint.counts.markers === 1 && !text.includes('ABC123')
      && !text.includes('Some One'); })());
check('violations empty; source composes live-layers, no execution/fetch surface',
  m.transportPaintViolations().length === 0
  && src.includes("from './transport-live-layers'")
  && !/CAN_EXECUTE\s*=\s*true/.test(src)
  && !/\bfetch\s*\(/.test(src));
finish(report);
