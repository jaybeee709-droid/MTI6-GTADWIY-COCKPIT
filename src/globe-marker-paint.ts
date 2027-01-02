/* Globe-engine marker paint seam (Lane K, 2027-01-01, base c32cb4ef).
 *
 * The owed step named in src/map-marker-paint.ts: "globe-engine
 * marker paint remains integrator-owed". The panel layer paints
 * equirectangular viewport %; this module is the Cesium globe
 * counterpart — TransportPaintPlan in, globe entity specs out,
 * plus the painter that adds them to a Cesium viewer.
 *
 * SEAM, NOT A FORK: src/cesium-viewer.ts is untouched (disjoint
 * lane file). The integrator wires ONE GlobeHandle method:
 *   setTransportMarkers: (mode, plan) => {
 *     globeMarkers?.clear();
 *     globeMarkers = paintGlobeMarkers(C, viewer,
 *       buildGlobeMarkerPaint({ mode, plan }));
 *     return globeMarkers.label; }
 * and calls clear() in destroy(). Until then nothing here is
 * imported by a surface and no globe paint is claimed.
 *
 * MODE LAW: Story never paints real observed transport — the
 * builder refuses a supplied plan in Story (markers dropped,
 * counted), same defence-in-depth as the panel layer.
 * NO_DATA LAW: undefined plan = LAZY_NOT_LOADED; null/empty =
 * NO_DATA with refused/faded counts named, never "no vehicles
 * exist". Marker altitude is not carried by TransportMarker,
 * so every marker is surface-projected and says so
 * (altitudeTruth NO_DATA_SURFACE_PROJECTED) — a plane marker on
 * the globe surface is a projection, never a claim it landed.
 * Depth test stays ON: far-side markers are occluded by the
 * globe, not drawn through it. Stale stays faded + badged;
 * derived positions keep their dashed tether to the observed
 * anchor; footprint polygons only where the silhouette paint
 * already allows them (NEAR + reported heading).
 * CAN_EXECUTE=false. No fetch, no keys, no polling. */
import { rendererModeDef, type RendererMode }
  from './renderer-paint-20270101';
import type { TransportPaintPlan } from './transport-paint-model';

export const GLOBE_MARKER_PAINT_CAN_EXECUTE = false as const;
export const GLOBE_MARKER_PAINT_DATE = '2027-01-01' as const;
export const GLOBE_MARKER_PAINT_BASE = 'c32cb4ef' as const;
export const NO_DATA = 'NO_DATA' as const;

export type GlobeMarkerPaintState =
  | 'LAZY_NOT_LOADED' | 'INACTIVE_IN_MODE' | 'NO_DATA' | 'PAINT_READY';

export interface GlobeMarkerSpec {
  id: string; unitId: string;
  lat: number; lon: number;
  /** Always null today: TransportMarker carries no altitude. */
  altM: null;
  altitudeTruth: 'NO_DATA_SURFACE_PROJECTED';
  freshness: TransportPaintPlan['markers'][number]['freshness'];
  positionTruth: TransportPaintPlan['markers'][number]['positionTruth'];
  color: string; opacity: number; faded: boolean;
  ring: TransportPaintPlan['markers'][number]['style']['ring'];
  badge: string;
  pixelSize: number;
  /** null = heading NO_DATA: label unrotated, never north. */
  headingDeg: number | null;
  label: string; clickable: true;
  /** Depth test on: occluded on the far side, honestly. */
  depthTest: true;
}

export interface GlobePolylineSpec {
  id: string;
  kind: 'ROUTE' | 'TETHER';
  /** [lon, lat] pairs, surface-projected like the markers. */
  positions: [number, number][];
  color: string; opacity: number; widthPx: number;
  dash: number[] | null;
  label: string;
}

export interface GlobeFootprintSpec {
  id: string; markerId: string;
  /** Footprint corners [lon, lat], class dims at reported heading. */
  positions: [number, number][];
  color: string; opacity: number;
  label: string;
}

export interface GlobeClusterSpec {
  id: string; lat: number; lon: number; count: number;
  worstFreshness: TransportPaintPlan['clusters'][number]['worstFreshness'];
  label: string;
}

export interface GlobeMarkerPaint {
  state: GlobeMarkerPaintState;
  mode: RendererMode;
  lazy: true;
  markers: GlobeMarkerSpec[];
  polylines: GlobePolylineSpec[];
  footprints: GlobeFootprintSpec[];
  clusters: GlobeClusterSpec[];
  fadedLayers: TransportPaintPlan['fadedLayers'];
  counts: {
    planMarkers: number; painted: number;
    refusedNonPaintable: number; truncated: number; superseded: number;
    routeSegments: number; tethers: number; footprints: number;
    clusters: number; clusteredMarkers: number; fadedLayers: number;
    byFreshness: TransportPaintPlan['counts']['byFreshness'];
  };
  label: string;
  reason: string | null;
  projection: 'CESIUM_GLOBE_SURFACE_PROJECTED';
}

const zeroFreshness = () => ({ LIVE: 0, DELAYED: 0, STALE: 0, NO_DATA: 0 });

function emptyPaint(mode: RendererMode, state: GlobeMarkerPaintState,
  label: string, reason: string,
  plan?: TransportPaintPlan | null): GlobeMarkerPaint {
  return {
    state, mode, lazy: true, markers: [], polylines: [],
    footprints: [], clusters: [],
    fadedLayers: plan?.fadedLayers ?? [],
    counts: {
      planMarkers: plan?.markers.length ?? 0, painted: 0,
      refusedNonPaintable: plan?.counts.refusedNonPaintable ?? 0,
      truncated: plan?.counts.truncated ?? 0,
      superseded: plan?.counts.superseded ?? 0,
      routeSegments: 0, tethers: 0, footprints: 0,
      clusters: 0, clusteredMarkers: 0,
      fadedLayers: plan?.fadedLayers.length ?? 0,
      byFreshness: zeroFreshness(),
    },
    label, reason, projection: 'CESIUM_GLOBE_SURFACE_PROJECTED',
  };
}

export interface GlobeMarkerPaintInput {
  mode?: string;
  /** undefined = lazy loader not resolved; null = resolved, empty. */
  plan?: TransportPaintPlan | null;
}

export function buildGlobeMarkerPaint(
  input: GlobeMarkerPaintInput,
): GlobeMarkerPaint {
  const modeDef = rendererModeDef(
    (input.mode ?? 'LiveEarth') as RendererMode);
  const mode = modeDef.mode;
  if (!modeDef.activeSections.includes('transport')) {
    return emptyPaint(mode, 'INACTIVE_IN_MODE',
      `Globe markers: inactive in ${modeDef.label}, stays lazy`,
      `real observed transport never paints in ${modeDef.label}; `
      + 'any supplied plan is refused, markers dropped',
      input.plan ?? null);
  }
  if (input.plan === undefined) {
    return emptyPaint(mode, 'LAZY_NOT_LOADED',
      `Globe markers: ${NO_DATA} — lazy loader not resolved`,
      'transport paint model loads on demand, not before');
  }
  const plan = input.plan;
  if (!plan || plan.markers.length === 0) {
    return emptyPaint(mode, 'NO_DATA',
      `Globe markers: ${NO_DATA} — no paintable observed vehicles`,
      plan
        ? `0 markers painted (${plan.counts.refusedNonPaintable} refused `
          + `non-paintable, ${plan.fadedLayers.length} faded layers inert) `
          + `— ${NO_DATA}, never "no vehicles exist"`
        : 'model returned null; nothing painted, nothing invented',
      plan);
  }
  const markers: GlobeMarkerSpec[] = plan.markers.map((mk) => ({
    id: mk.id, unitId: mk.unitId, lat: mk.lat, lon: mk.lon,
    altM: null, altitudeTruth: 'NO_DATA_SURFACE_PROJECTED',
    freshness: mk.freshness, positionTruth: mk.positionTruth,
    color: mk.style.color, opacity: mk.style.opacity,
    faded: mk.style.faded, ring: mk.style.ring, badge: mk.style.badge,
    pixelSize: mk.silhouettePaint.markerSizePx,
    headingDeg: mk.headingDeg,
    label: mk.label + ' · altitude NO_DATA, surface-projected',
    clickable: true, depthTest: true,
  }));
  const polylines: GlobePolylineSpec[] = [];
  let routeSegments = 0;
  for (const r of plan.routes) {
    r.segments.forEach((seg, i) => {
      if (seg.length < 2) return;
      routeSegments++;
      polylines.push({
        id: `${r.id}:seg${i}`, kind: 'ROUTE',
        positions: seg.map((p) => [p.lon, p.lat] as [number, number]),
        color: r.style.color, opacity: r.style.opacity,
        widthPx: r.style.widthPx, dash: r.style.dash, label: r.label,
      });
    });
  }
  let tethers = 0;
  for (const mk of plan.markers) {
    if (!mk.tether) continue;
    tethers++;
    polylines.push({
      id: `${mk.id}:tether`, kind: 'TETHER',
      positions: [[mk.tether.from.lon, mk.tether.from.lat],
        [mk.tether.to.lon, mk.tether.to.lat]],
      color: mk.style.color, opacity: Math.min(mk.style.opacity, 0.8),
      widthPx: 2, dash: [4, 6], label: mk.tether.label,
    });
  }
  const footprints: GlobeFootprintSpec[] = [];
  for (const mk of plan.markers) {
    const fp = mk.silhouettePaint;
    if (!fp.showFootprint || !fp.footprint) continue;
    footprints.push({
      id: `${mk.id}:footprint`, markerId: mk.id,
      positions: fp.footprint.map(
        (p) => [p.lon, p.lat] as [number, number]),
      color: mk.style.color, opacity: mk.style.opacity * 0.35,
      label: fp.footprintLabel,
    });
  }
  const clusters: GlobeClusterSpec[] = plan.clusters.map((c) => ({
    id: c.id, lat: c.lat, lon: c.lon, count: c.count,
    worstFreshness: c.worstFreshness, label: c.label,
  }));
  const byFreshness = zeroFreshness();
  for (const mk of markers) byFreshness[mk.freshness]++;
  return {
    state: 'PAINT_READY', mode, lazy: true,
    markers, polylines, footprints, clusters,
    fadedLayers: plan.fadedLayers,
    counts: {
      planMarkers: plan.markers.length, painted: markers.length,
      refusedNonPaintable: plan.counts.refusedNonPaintable,
      truncated: plan.counts.truncated,
      superseded: plan.counts.superseded,
      routeSegments, tethers, footprints: footprints.length,
      clusters: clusters.length,
      clusteredMarkers: plan.counts.clusteredMarkers,
      fadedLayers: plan.fadedLayers.length, byFreshness,
    },
    label: `Globe markers (${modeDef.label}): ${markers.length} painted `
      + `(LIVE ${byFreshness.LIVE} · DELAYED ${byFreshness.DELAYED} · `
      + `STALE ${byFreshness.STALE} · ${NO_DATA} ${byFreshness.NO_DATA})`
      + ` · ${routeSegments} route segments · ${tethers} tethers`
      + ' · surface-projected, altitude NO_DATA, stale faded never live',
    reason: null,
    projection: 'CESIUM_GLOBE_SURFACE_PROJECTED',
  };
}

/* ------------------------------------------------------------------ */
/* Cesium painter. C/viewer injected (library lazy-loaded from CDN    */
/* by cesium-viewer on owner tap; never bundled here). Missing API    */
/* = honest empty applied, never a fake paint claim. Partial paint    */
/* failure removes what was added, like paintVehicleModels.           */
/* ------------------------------------------------------------------ */

export interface GlobeMarkerPaintHandle {
  applied: string[];
  label: string;
  entityCount: number;
  setShow: (on: boolean) => void;
  clear: () => void;
}

export function paintGlobeMarkers(
  C: any, viewer: any, paint: GlobeMarkerPaint,
): GlobeMarkerPaintHandle {
  const noop: GlobeMarkerPaintHandle = {
    applied: [], label: paint.label, entityCount: 0,
    setShow: () => {}, clear: () => {},
  };
  if (paint.state !== 'PAINT_READY' || !viewer?.entities?.add
    || !C?.Cartesian3?.fromDegrees) return noop;
  const color = (hex: string, alpha: number) => {
    try {
      const c = C.Color.fromCssColorString
        ? C.Color.fromCssColorString(hex) : C.Color.WHITE;
      return typeof c?.withAlpha === 'function' ? c.withAlpha(alpha) : c;
    } catch { return C.Color.WHITE; }
  };
  const entities: any[] = [];
  try {
    for (const mk of paint.markers) {
      entities.push(viewer.entities.add({
        id: `globe-marker:${mk.id}`, name: mk.label,
        position: C.Cartesian3.fromDegrees(mk.lon, mk.lat, 0),
        point: {
          pixelSize: Math.max(6, Math.round(mk.pixelSize / 2)),
          color: color(mk.color, mk.opacity),
          outlineColor: C.Color.WHITE, outlineWidth: 1,
          /* No disableDepthTestDistance: far side occluded. */
        },
        label: {
          text: mk.badge ? `${mk.unitId} · ${mk.badge}` : mk.unitId,
          font: 'bold 12px sans-serif',
          fillColor: C.Color.WHITE, outlineColor: C.Color.BLACK,
          outlineWidth: 3, style: C.LabelStyle?.FILL_AND_OUTLINE,
          pixelOffset: C.Cartesian2 ? new C.Cartesian2(0, -16) : undefined,
        },
      }));
    }
    for (const line of paint.polylines) {
      entities.push(viewer.entities.add({
        id: `globe-line:${line.id}`, name: line.label,
        polyline: {
          positions: line.positions.map(
            ([lon, lat]) => C.Cartesian3.fromDegrees(lon, lat, 0)),
          width: line.widthPx,
          material: line.dash && C.PolylineDashMaterialProperty
            ? new C.PolylineDashMaterialProperty({
                color: color(line.color, line.opacity),
                dashLength: 16 })
            : color(line.color, line.opacity),
          clampToGround: true,
        },
      }));
    }
    for (const fp of paint.footprints) {
      entities.push(viewer.entities.add({
        id: `globe-footprint:${fp.id}`, name: fp.label,
        polygon: {
          hierarchy: fp.positions.map(
            ([lon, lat]) => C.Cartesian3.fromDegrees(lon, lat, 0)),
          material: color(fp.color, fp.opacity),
        },
      }));
    }
    for (const cl of paint.clusters) {
      entities.push(viewer.entities.add({
        id: `globe-cluster:${cl.id}`, name: cl.label,
        position: C.Cartesian3.fromDegrees(cl.lon, cl.lat, 0),
        point: { pixelSize: 16, color: color('#38bdf8', 0.85),
          outlineColor: C.Color.WHITE, outlineWidth: 1 },
        label: {
          text: `${cl.count} clustered · worst ${cl.worstFreshness}`,
          font: 'bold 12px sans-serif', fillColor: C.Color.WHITE,
          outlineColor: C.Color.BLACK, outlineWidth: 3,
          style: C.LabelStyle?.FILL_AND_OUTLINE,
          pixelOffset: C.Cartesian2 ? new C.Cartesian2(0, -16) : undefined,
        },
      }));
    }
  } catch {
    entities.forEach((e) => {
      try { viewer.entities.remove(e); } catch { /* noop */ }
    });
    return { ...noop,
      label: `Globe markers unavailable — ${paint.label}` };
  }
  let cleared = false;
  return {
    applied: [`globe markers x${paint.counts.painted} `
      + `(${entities.length} entities)`],
    label: paint.label,
    entityCount: entities.length,
    setShow: (on) => { entities.forEach((e) => { e.show = on; }); },
    clear: () => {
      if (cleared) return; cleared = true;
      entities.forEach((e) => {
        try { viewer.entities.remove(e); } catch { /* noop */ }
      });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Validator.                                                          */
/* ------------------------------------------------------------------ */

export function globeMarkerPaintViolations(
  paint?: GlobeMarkerPaint,
): string[] {
  const v: string[] = [];
  if (GLOBE_MARKER_PAINT_CAN_EXECUTE !== false) v.push('execution enabled');
  if (rendererModeDef('Story').activeSections.includes('transport')) {
    v.push('Story must never paint real observed transport');
  }
  const paints = paint ? [paint] : [
    buildGlobeMarkerPaint({ mode: 'LiveEarth' }),
    buildGlobeMarkerPaint({ mode: 'Story', plan: null }),
  ];
  for (const p of paints) {
    if (p.mode === 'Story' && p.markers.length) {
      v.push('Story paint carries real markers');
    }
    if (p.state !== 'PAINT_READY' && p.markers.length) {
      v.push(`${p.state} paint carries markers`);
    }
    if (p.state !== 'PAINT_READY' && !p.reason) {
      v.push(`${p.state} paint with no reason`);
    }
    if (p.counts.painted !== p.markers.length) {
      v.push('painted count mismatch');
    }
    const f = p.counts.byFreshness;
    if (f.LIVE + f.DELAYED + f.STALE + f.NO_DATA !== p.markers.length) {
      v.push('freshness counts do not sum to painted');
    }
    if (p.counts.routeSegments + p.counts.tethers !== p.polylines.length) {
      v.push('polyline counts do not sum');
    }
    if (p.counts.footprints !== p.footprints.length
      || p.counts.clusters !== p.clusters.length) {
      v.push('footprint/cluster count mismatch');
    }
    for (const mk of p.markers) {
      if (mk.altM !== null
        || mk.altitudeTruth !== 'NO_DATA_SURFACE_PROJECTED') {
        v.push(`${mk.id}: altitude claimed without data`);
      }
      if (mk.depthTest !== true) v.push(`${mk.id}: depth test off`);
      if (mk.freshness === 'STALE' && !mk.faded) {
        v.push(`${mk.id}: stale marker not faded`);
      }
      if (mk.positionTruth !== 'OBSERVED'
        && !p.polylines.some((l) => l.kind === 'TETHER'
          && l.id === `${mk.id}:tether`)) {
        v.push(`${mk.id}: derived position without tether`);
      }
      if (!mk.label.includes('altitude NO_DATA')) {
        v.push(`${mk.id}: label hides surface projection`);
      }
    }
    for (const line of p.polylines) {
      if (line.positions.length < 2) v.push(`${line.id}: degenerate line`);
      if (line.kind === 'TETHER' && !line.dash) {
        v.push(`${line.id}: tether not dashed`);
      }
    }
  }
  return v;
}
