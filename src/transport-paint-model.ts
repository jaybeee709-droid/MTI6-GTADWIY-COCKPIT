/* Transport paint model (Bot 11/30, 2026-12-30).
 * Observed positions -> renderer-agnostic map paint primitives:
 * markers, silhouettes (oriented ground footprints), route lines,
 * and estimate tethers — with honest stale styling throughout.
 * Integrator paints these on Cesium / Leaflet / canvas; this
 * module draws nothing and fetches nothing.
 *
 * REPO-FIRST (reused, not rebuilt):
 * - src/transport-live-layers.ts owns selectable layers, agency
 *   feed truth (only KEYLESS_WIRED + OBSERVED_POSITION paints),
 *   silhouette type classes, normalizeVehicle (plate/driver/person
 *   stripped on ingest), vehicleFreshness bands, displayPosition
 *   (ESTIMATED dead-reckon capped per layer), interpolateVehicle,
 *   scheduledRouteLine / observedTrackLine, vehicleDetail popup,
 *   and planTransportLayers. This module consumes a TransportPlan
 *   and turns it into paint specs; it re-derives no feed truth.
 * - src/vehicle-realistic-models.ts owns the 9 procedural models
 *   behind each silhouette's partNames / baseKind.
 *
 * HONEST-STALE LAW:
 * - Freshness comes only from the source observation time:
 *   LIVE <=60s, DELAYED <=300s, STALE after, NO_DATA when the
 *   time is missing. A future-dated fix (beyond clock skew) is
 *   NO_DATA, never LIVE. Stale is grey + faded + dashed ring —
 *   never red (red is confirmed alerts only), never bright.
 * - ESTIMATED / INTERPOLATED positions are hollow/dashed and
 *   carry a tether back to the last OBSERVED anchor, so derived
 *   movement is visible as derived. Past the estimate cap the
 *   marker sits on the observed point and just ages.
 * - No heading reported => rotationDeg null, footprint null:
 *   an unrotated icon, never an invented north-facing vehicle.
 * - Unknown vehicle type => generic silhouette, model NO_DATA
 *   (from silhouetteFor); footprint dims are class dims, labelled.
 * - Scheduled shape (dashed) and observed track (solid) are
 *   different truths with different paint; <2 points = no line,
 *   counted NO_DATA, never a drawn guess. Track gaps stay gaps.
 * - Dedupe keeps the newest fix per public unit; truncation by
 *   marker cap is counted, never silent. Counts parts = sum.
 * - Public unit ids only. CAN_EXECUTE=false. */
import {
  agencyFeed, displayPosition, feedCanPaint, interpolateVehicle,
  NO_DATA, observedTrackLine, scheduledRouteLine, silhouetteFor,
  transportLayer, vehicleDetail, vehicleFreshness,
  type LayerPlan, type RouteLine, type RoutePoint, type Silhouette,
  type TransportLayerId, type TransportPlan, type TransportVehicle,
  type VehicleDetail,
} from './transport-live-layers';
import type { VehicleTruth } from './vehicle-realistic-models';

export const TRANSPORT_PAINT_CAN_EXECUTE = false as const;
export const TRANSPORT_PAINT_DATE = '2026-12-30' as const;
/** Fixes dated further than this into the future are clock-skew
 *  NO_DATA, not LIVE. Small skew is tolerated as age 0. */
export const TRANSPORT_PAINT_CLOCK_SKEW_MS = 60_000;
export const TRANSPORT_PAINT_DEFAULT_MAX_MARKERS = 500;

/* ------------------------------------------------------------------ */
/* Paint style per freshness. Bright = wired/fresh; faded readable =  */
/* waiting/stale. Estimated/interpolated adds hollow + dashed.        */
/* ------------------------------------------------------------------ */

export type PaintFreshness = Exclude<VehicleTruth, 'SIMULATED'>;
export type PaintPositionTruth = 'OBSERVED' | 'ESTIMATED' | 'INTERPOLATED';
export type PaintLod = 'NEAR' | 'MID' | 'FAR';

export interface PaintStyle {
  /** Marker/silhouette fill colour (hex). */
  color: string;
  opacity: number;
  /** Ring around the marker; dashed = derived or stale position. */
  ring: 'SOLID' | 'DASHED' | 'HOLLOW';
  /** Short badge painted beside the marker ('' = none, LIVE only). */
  badge: string;
  /** Higher paints on top: fresh over stale. */
  zIndex: number;
  faded: boolean;
}

const BASE_STYLE: Record<PaintFreshness, PaintStyle> = {
  LIVE: { color: '#22c55e', opacity: 1, ring: 'SOLID', badge: '', zIndex: 40, faded: false },
  DELAYED: { color: '#f59e0b', opacity: 0.85, ring: 'SOLID', badge: 'DELAYED', zIndex: 30, faded: false },
  STALE: { color: '#94a3b8', opacity: 0.45, ring: 'DASHED', badge: 'STALE', zIndex: 20, faded: true },
  NO_DATA: { color: '#64748b', opacity: 0.5, ring: 'HOLLOW', badge: NO_DATA, zIndex: 10, faded: true },
};

export function paintStyleFor(freshness: PaintFreshness,
  positionTruth: PaintPositionTruth): PaintStyle {
  const base = { ...BASE_STYLE[freshness] };
  if (positionTruth !== 'OBSERVED') {
    /* Derived movement must look derived even when fresh. */
    base.ring = 'DASHED';
    base.opacity = Math.min(base.opacity, 0.8);
    base.badge = base.badge ? `${base.badge} · ${positionTruth}` : positionTruth;
    base.zIndex -= 5;
  }
  return base;
}

/** Zoom -> level of detail. Unknown zoom paints MID (icon+label),
 *  never a near footprint pretending the scale is known. */
export function paintLodForZoom(zoom: number | null | undefined): PaintLod {
  if (typeof zoom !== 'number' || !Number.isFinite(zoom)) return 'MID';
  return zoom >= 14 ? 'NEAR' : zoom >= 10 ? 'MID' : 'FAR';
}

const MARKER_PX: Record<PaintLod, number> = { NEAR: 40, MID: 28, FAR: 10 };

/* ------------------------------------------------------------------ */
/* Silhouette paint: type-class model + oriented ground footprint.    */
/* Footprint corners are true class metres around the paint point,    */
/* rotated by the REPORTED heading. No heading => no footprint.       */
/* ------------------------------------------------------------------ */

export interface SilhouettePaint {
  silhouette: Silhouette;
  /** Footprint corners [front-left, front-right, rear-right,
   *  rear-left] in lat/lon, or null when heading is NO_DATA. */
  footprint: RoutePoint[] | null;
  footprintLabel: string;
  /** Icon rotation; null = do not rotate (heading not reported). */
  rotationDeg: number | null;
  markerSizePx: number;
  lod: PaintLod;
  /** NEAR shows the footprint; MID/FAR the icon/dot. Integrator
   *  must not draw the footprint at FAR as if to scale. */
  showFootprint: boolean;
}

const M_PER_DEG_LAT = 111_320;

export function footprintCorners(lat: number, lon: number,
  dimsM: Silhouette['dimsM'], headingDeg: number): RoutePoint[] {
  const hl = dimsM.length / 2; const hw = dimsM.width / 2;
  const th = headingDeg * Math.PI / 180;
  /* Local frame: x = starboard (right of heading), y = forward. */
  const fwd = { e: Math.sin(th), n: Math.cos(th) };
  const right = { e: Math.cos(th), n: -Math.sin(th) };
  const mPerDegLon = Math.max(1, M_PER_DEG_LAT
    * Math.cos(lat * Math.PI / 180));
  const corner = (along: number, across: number): RoutePoint => {
    const e = fwd.e * along + right.e * across;
    const n = fwd.n * along + right.n * across;
    const rawLon = lon + e / mPerDegLon;
    return { lat: Math.max(-90, Math.min(90, lat + n / M_PER_DEG_LAT)),
      lon: ((rawLon + 540) % 360) - 180 };
  };
  return [corner(hl, -hw), corner(hl, hw), corner(-hl, hw), corner(-hl, -hw)];
}

export function silhouettePaintFor(v: TransportVehicle,
  lat: number, lon: number, headingDeg: number | null,
  zoom: number | null | undefined): SilhouettePaint {
  const silhouette = silhouetteFor(v.layer, v.vehicleType);
  const lod = paintLodForZoom(zoom);
  const footprint = headingDeg === null ? null
    : footprintCorners(lat, lon, silhouette.dimsM, headingDeg);
  return {
    silhouette, footprint, rotationDeg: headingDeg,
    markerSizePx: MARKER_PX[lod], lod,
    showFootprint: lod === 'NEAR' && footprint !== null,
    footprintLabel: footprint === null
      ? `${silhouette.modelLabel}; heading ${NO_DATA} — unrotated icon, no footprint drawn`
      : `${silhouette.modelLabel}; footprint ${silhouette.dimsM.length}×`
        + `${silhouette.dimsM.width} m class dims at heading `
        + `${Math.round(headingDeg as number)}°`,
  };
}

/* ------------------------------------------------------------------ */
/* Markers. One per public unit, newest fix wins. A marker exists     */
/* only for a paintable feed's observed position — predicted,          */
/* catalog, faded and DO_NOT_GET records get null, counted upstream.   */
/* ------------------------------------------------------------------ */

export interface TransportMarker {
  /** Stable paint id: layer:feed:public-unit. */
  id: string;
  layer: TransportLayerId; feedId: string; unitId: string;
  /** Paint point (observed, or derived + tethered). */
  lat: number; lon: number;
  /** Last OBSERVED anchor; equals lat/lon when OBSERVED. */
  observedLat: number; observedLon: number;
  positionTruth: PaintPositionTruth;
  freshness: PaintFreshness;
  ageSec: number | null;
  observedAtIso: string;
  headingDeg: number | null;
  speedKmh: number | null;
  style: PaintStyle;
  silhouettePaint: SilhouettePaint;
  /** Tether observed-anchor -> paint point; null when OBSERVED. */
  tether: { from: RoutePoint; to: RoutePoint; label: string } | null;
  label: string;
  detail: VehicleDetail;
  clickable: true;
}

const markerId = (v: TransportVehicle): string =>
  `${v.layer}:${v.feedId}:${v.unitId}`;

const ageText = (ageSec: number | null): string =>
  ageSec === null ? `age ${NO_DATA}`
    : ageSec < 90 ? `${Math.round(ageSec)}s ago`
    : ageSec < 3600 ? `${Math.round(ageSec / 60)}m ago`
    : `${(ageSec / 3600).toFixed(1)}h ago`;

/** Freshness with future-fix guard (vehicleFreshness clamps age
 *  at 0, which would paint a clock-skewed fix LIVE). */
export function paintFreshness(v: TransportVehicle, nowMs: number)
  : { freshness: PaintFreshness; ageSec: number | null;
      observedAtIso: string; futureDated: boolean } {
  if (v.observedAtMs !== null && Number.isFinite(nowMs)
    && v.observedAtMs - nowMs > TRANSPORT_PAINT_CLOCK_SKEW_MS) {
    return { freshness: 'NO_DATA', ageSec: null,
      observedAtIso: new Date(v.observedAtMs).toISOString(),
      futureDated: true };
  }
  const f = vehicleFreshness(v, nowMs);
  return { freshness: f.truth === 'SIMULATED' ? 'NO_DATA' : f.truth,
    ageSec: f.ageSec, observedAtIso: f.observedAtIso, futureDated: false };
}

/** Marker for one vehicle, or null when its feed may not paint.
 *  `history` (same unit, any order) enables an INTERPOLATED paint
 *  point when two observations bracket nowMs within the layer cap;
 *  otherwise displayPosition rules (ESTIMATED within cap, else the
 *  observed point aging honestly). */
export function markerForVehicle(v: TransportVehicle, nowMs: number,
  opts: { zoom?: number | null; history?: TransportVehicle[] } = {})
  : TransportMarker | null {
  const feed = agencyFeed(v.feedId);
  if (!feed || !feedCanPaint(feed)) return null;
  const fresh = paintFreshness(v, nowMs);
  let lat = v.lat; let lon = v.lon;
  let headingDeg = v.headingDeg;
  let positionTruth: PaintPositionTruth = 'OBSERVED';
  let derivedLabel: string | null = null;

  const hist = (Array.isArray(opts.history) ? opts.history : [])
    .filter(h => h.layer === v.layer && h.unitId === v.unitId
      && h.observedAtMs !== null)
    .sort((a, b) => (a.observedAtMs ?? 0) - (b.observedAtMs ?? 0));
  const prev = [...hist].reverse()
    .find(h => (h.observedAtMs ?? 0) <= nowMs);
  const next = hist.find(h => (h.observedAtMs ?? 0) >= nowMs);
  const interp = !fresh.futureDated && prev && next && prev !== next
    ? interpolateVehicle(prev, next, nowMs) : null;
  if (interp) {
    lat = interp.lat; lon = interp.lon;
    headingDeg = interp.headingDeg ?? headingDeg;
    positionTruth = 'INTERPOLATED'; derivedLabel = interp.label;
  } else if (!fresh.futureDated) {
    const disp = displayPosition(v, nowMs);
    lat = disp.lat; lon = disp.lon;
    positionTruth = disp.positionTruth;
    if (positionTruth !== 'OBSERVED') derivedLabel = disp.label;
  }
  const style = paintStyleFor(fresh.freshness, positionTruth);
  const layer = transportLayer(v.layer);
  const label = `${layer.emoji} ${v.unitId}`
    + `${v.route ? ` · ${v.route}` : ''} · ${fresh.freshness}`
    + ` · observed ${fresh.observedAtIso} (${ageText(fresh.ageSec)})`
    + (positionTruth !== 'OBSERVED' ? ` · pos ${positionTruth}` : '')
    + (fresh.futureDated ? ' · future-dated fix, clock skew — not live' : '');
  return {
    id: markerId(v), layer: v.layer, feedId: v.feedId, unitId: v.unitId,
    lat, lon, observedLat: v.lat, observedLon: v.lon,
    positionTruth, freshness: fresh.freshness, ageSec: fresh.ageSec,
    observedAtIso: fresh.observedAtIso, headingDeg,
    speedKmh: v.speedKmh, style,
    silhouettePaint: silhouettePaintFor(v, lat, lon, headingDeg, opts.zoom),
    tether: positionTruth === 'OBSERVED' ? null : {
      from: { lat: v.lat, lon: v.lon }, to: { lat, lon },
      label: derivedLabel
        ?? `${positionTruth} from observed fix ${fresh.observedAtIso}`,
    },
    label, detail: vehicleDetail(v, nowMs), clickable: true,
  };
}

/* ------------------------------------------------------------------ */
/* Route paint. Scheduled = dashed schedule geometry; observed =      */
/* solid breadcrumb, faded/dashed as its newest fix ages. Segments    */
/* come from transport-live-layers (gaps break, never bridged).       */
/* ------------------------------------------------------------------ */

export interface RoutePaint {
  id: string; layer: TransportLayerId; routeId: string;
  kind: RouteLine['kind'];
  segments: RoutePoint[][];
  pointCount: number; lengthKm: number | null;
  style: { color: string; opacity: number; widthPx: number;
    dash: number[] | null };
  /** Freshness of the newest observed fix; null for scheduled. */
  freshness: PaintFreshness | null;
  label: string;
}

const ROUTE_COLOR: Record<TransportLayerId, string> = {
  trains: '#38bdf8', buses: '#22d3ee', planes: '#818cf8',
  ships: '#2dd4bf', taxis: '#facc15', ferry: '#34d399',
  'company-vehicles': '#fb923c',
};

export function routePaintFor(line: RouteLine,
  freshness: PaintFreshness | null): RoutePaint | null {
  if (!line.segments.length || line.lengthKm === null) return null;
  const scheduled = line.kind === 'SCHEDULED_SHAPE';
  const stale = freshness === 'STALE' || freshness === 'NO_DATA';
  return {
    id: `${line.layer}:${line.kind}:${line.routeId}`,
    layer: line.layer, routeId: line.routeId, kind: line.kind,
    segments: line.segments, pointCount: line.pointCount,
    lengthKm: line.lengthKm,
    style: {
      color: stale && !scheduled ? '#94a3b8' : ROUTE_COLOR[line.layer],
      opacity: scheduled ? 0.55 : stale ? 0.4 : freshness === 'DELAYED' ? 0.7 : 0.9,
      widthPx: scheduled ? 2 : 3,
      dash: scheduled ? [6, 6] : stale ? [2, 6] : null,
    },
    freshness: scheduled ? null : freshness,
    label: line.label + (scheduled
      ? ' · dashed = scheduled shape'
      : ` · newest fix ${freshness ?? NO_DATA}`),
  };
}

/* ------------------------------------------------------------------ */
/* Clusters (optional, low zoom). A cluster is a count at a centroid  */
/* of OBSERVED points — labelled as a cluster, never a vehicle, and   */
/* its freshness is the WORST member's, never the best.               */
/* ------------------------------------------------------------------ */

export interface MarkerCluster {
  id: string; lat: number; lon: number; count: number;
  memberIds: string[]; layers: TransportLayerId[];
  worstFreshness: PaintFreshness; label: string;
}

const FRESH_RANK: Record<PaintFreshness, number> =
  { LIVE: 0, DELAYED: 1, STALE: 2, NO_DATA: 3 };

export function clusterMarkers(markers: TransportMarker[],
  cellDeg: number): MarkerCluster[] {
  if (!Number.isFinite(cellDeg) || cellDeg <= 0) return [];
  const cells = new Map<string, TransportMarker[]>();
  for (const mk of markers) {
    const key = `${Math.floor(mk.observedLat / cellDeg)}:`
      + `${Math.floor(mk.observedLon / cellDeg)}`;
    cells.set(key, [...(cells.get(key) ?? []), mk]);
  }
  return [...cells.entries()]
    .filter(([, ms]) => ms.length >= 2)
    .map(([key, ms]) => {
      const worst = ms.reduce((w, mk) =>
        FRESH_RANK[mk.freshness] > FRESH_RANK[w] ? mk.freshness : w,
        'LIVE' as PaintFreshness);
      const layers = [...new Set(ms.map(mk => mk.layer))];
      return {
        id: `cluster:${key}`,
        lat: ms.reduce((n, mk) => n + mk.observedLat, 0) / ms.length,
        lon: ms.reduce((n, mk) => n + mk.observedLon, 0) / ms.length,
        count: ms.length, memberIds: ms.map(mk => mk.id), layers,
        worstFreshness: worst,
        label: `${ms.length} vehicles clustered (centroid of observed `
          + `points, not a vehicle) · worst freshness ${worst} · `
          + layers.join(', '),
      };
    })
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
}

/* ------------------------------------------------------------------ */
/* Whole paint plan from a TransportPlan.                             */
/* ------------------------------------------------------------------ */

export interface ScheduledRouteInput {
  routeId: string; layer: TransportLayerId; points: RoutePoint[];
}

export interface TransportPaintOptions {
  nowMs: number;
  zoom?: number | null;
  /** Per-unit observation history, keyed `${layer}:${unitId}`. */
  histories?: Record<string, TransportVehicle[]>;
  scheduledRoutes?: ScheduledRouteInput[];
  maxMarkers?: number;
  /** Grid cell in degrees; null/omitted = no clustering. */
  clusterCellDeg?: number | null;
}

export interface TransportPaintPlan {
  markers: TransportMarker[];
  routes: RoutePaint[];
  clusters: MarkerCluster[];
  /** Selected-but-faded/catalog layers, passed through inert. */
  fadedLayers: { layer: TransportLayerId; state: LayerPlan['state'];
    tapCard: string | null; label: string }[];
  counts: {
    inputVehicles: number; markers: number; superseded: number;
    truncated: number; refusedNonPaintable: number;
    byFreshness: Record<PaintFreshness, number>;
    byPositionTruth: Record<PaintPositionTruth, number>;
    routesPainted: number; routesNoData: number;
    routesExcludedUnselected: number; clusteredMarkers: number;
  };
  label: string;
}

const historyKey = (v: TransportVehicle): string => `${v.layer}:${v.unitId}`;

/** Newest fix per unit wins; a dated fix beats an undated one;
 *  exact ties keep the first seen (deterministic). */
export function dedupeVehicles(vehicles: TransportVehicle[])
  : { kept: TransportVehicle[]; superseded: number } {
  const byUnit = new Map<string, TransportVehicle>();
  let superseded = 0;
  for (const v of vehicles) {
    const key = `${v.layer}:${v.feedId}:${v.unitId}`;
    const cur = byUnit.get(key);
    if (!cur) { byUnit.set(key, v); continue; }
    superseded++;
    const t = v.observedAtMs ?? -Infinity;
    const ct = cur.observedAtMs ?? -Infinity;
    if (t > ct) byUnit.set(key, v);
  }
  return { kept: [...byUnit.values()], superseded };
}

export function buildTransportPaint(plan: TransportPlan,
  opts: TransportPaintOptions): TransportPaintPlan {
  const nowMs = opts.nowMs;
  const maxMarkers = Math.max(0, Math.floor(
    opts.maxMarkers ?? TRANSPORT_PAINT_DEFAULT_MAX_MARKERS));
  const selected = new Set(plan.layers.filter(l => l.selected)
    .map(l => l.layer));
  const input = plan.layers.flatMap(l => l.vehicles);
  const { kept, superseded } = dedupeVehicles(input);

  let refusedNonPaintable = 0;
  const all: TransportMarker[] = [];
  for (const v of kept) {
    const mk = markerForVehicle(v, nowMs,
      { zoom: opts.zoom, history: opts.histories?.[historyKey(v)] });
    if (mk) all.push(mk); else refusedNonPaintable++;
  }
  /* Cap keeps the freshest (then stable id order); the rest are
   * counted truncated, never silently dropped. */
  const ranked = [...all].sort((a, b) =>
    FRESH_RANK[a.freshness] - FRESH_RANK[b.freshness]
    || (a.ageSec ?? Infinity) - (b.ageSec ?? Infinity)
    || a.id.localeCompare(b.id));
  const markers = ranked.slice(0, maxMarkers)
    .sort((a, b) => a.style.zIndex - b.style.zIndex
      || a.id.localeCompare(b.id));
  const truncated = all.length - markers.length;

  /* Routes: observed tracks for painted markers with history;
   * scheduled shapes only for selected layers. */
  const routes: RoutePaint[] = [];
  let routesNoData = 0; let routesExcludedUnselected = 0;
  const vehicleById = new Map(kept.map(v => [markerId(v), v]));
  for (const mk of markers) {
    const history = opts.histories?.[`${mk.layer}:${mk.unitId}`];
    if (!history?.length) continue;
    const v = vehicleById.get(mk.id);
    if (!v) continue;
    const paint = routePaintFor(observedTrackLine(v, history),
      mk.freshness);
    if (paint) routes.push(paint); else routesNoData++;
  }
  for (const s of opts.scheduledRoutes ?? []) {
    if (!selected.has(s.layer)) { routesExcludedUnselected++; continue; }
    const paint = routePaintFor(
      scheduledRouteLine(s.routeId, s.layer, s.points), null);
    if (paint) routes.push(paint); else routesNoData++;
  }

  const clusters = opts.clusterCellDeg
    ? clusterMarkers(markers, opts.clusterCellDeg) : [];
  const byFreshness: Record<PaintFreshness, number> =
    { LIVE: 0, DELAYED: 0, STALE: 0, NO_DATA: 0 };
  const byPositionTruth: Record<PaintPositionTruth, number> =
    { OBSERVED: 0, ESTIMATED: 0, INTERPOLATED: 0 };
  for (const mk of markers) {
    byFreshness[mk.freshness]++; byPositionTruth[mk.positionTruth]++;
  }
  const fadedLayers = plan.layers
    .filter(l => l.selected && l.state !== 'PAINTING')
    .map(l => ({ layer: l.layer, state: l.state,
      tapCard: l.tapCard, label: l.label }));
  const counts = {
    inputVehicles: input.length, markers: markers.length,
    superseded, truncated, refusedNonPaintable, byFreshness,
    byPositionTruth, routesPainted: routes.length, routesNoData,
    routesExcludedUnselected,
    clusteredMarkers: clusters.reduce((n, c) => n + c.count, 0),
  };
  return {
    markers, routes, clusters, fadedLayers, counts,
    label: `Transport paint: ${markers.length} markers `
      + `(LIVE ${byFreshness.LIVE} · DELAYED ${byFreshness.DELAYED} · `
      + `STALE ${byFreshness.STALE} · ${NO_DATA} ${byFreshness.NO_DATA}) · `
      + `${routes.length} routes · ${superseded} superseded · `
      + `${truncated} truncated by cap · ${refusedNonPaintable} refused `
      + `(non-paintable feed) · stale faded, never live`,
  };
}

/* ------------------------------------------------------------------ */
/* Self-check.                                                         */
/* ------------------------------------------------------------------ */

export function transportPaintViolations(): string[] {
  const v: string[] = [];
  if (TRANSPORT_PAINT_CAN_EXECUTE !== false) v.push('execution enabled');
  const stale = paintStyleFor('STALE', 'OBSERVED');
  const live = paintStyleFor('LIVE', 'OBSERVED');
  if (!stale.faded || stale.opacity >= live.opacity
    || stale.color === '#ef4444' || stale.badge !== 'STALE') {
    v.push('stale style not faded/grey/badged');
  }
  const est = paintStyleFor('LIVE', 'ESTIMATED');
  if (est.ring !== 'DASHED' || !est.badge.includes('ESTIMATED')) {
    v.push('estimated style not dashed/badged');
  }
  if (paintLodForZoom(null) !== 'MID' || paintLodForZoom(15) !== 'NEAR'
    || paintLodForZoom(5) !== 'FAR') v.push('zoom LOD bands wrong');
  const fp = footprintCorners(40.8, -73.9,
    { length: 38, width: 36, height: 12 }, 0);
  if (fp.length !== 4 || !(fp[0].lat > 40.8) || !(fp[2].lat < 40.8)) {
    v.push('north footprint corners wrong');
  }
  /* Future-dated and undated fixes never paint LIVE. */
  const base: TransportVehicle = {
    layer: 'planes', feedId: 'adsb-lol', unitId: 'TEST1',
    operator: null, route: null, vehicleType: null, lat: 40.8,
    lon: -73.9, altM: null, speedKmh: null, headingDeg: null,
    nextStop: null, destination: null, observedAtMs: 1_000_000,
    positionTruth: 'OBSERVED', strippedFields: [],
  };
  const future = markerForVehicle(
    { ...base, observedAtMs: 1_000_000 + 3_600_000 }, 1_000_000);
  if (!future || future.freshness !== 'NO_DATA'
    || future.positionTruth !== 'OBSERVED') {
    v.push('future-dated fix painted live/estimated');
  }
  const undated = markerForVehicle(
    { ...base, observedAtMs: null }, 1_000_000);
  if (!undated || undated.freshness !== 'NO_DATA'
    || undated.silhouettePaint.footprint !== null
    || undated.silhouettePaint.rotationDeg !== null) {
    v.push('undated/no-heading marker invented freshness or heading');
  }
  /* Non-paintable feed (MTA predicted arrivals) gets no marker. */
  const predicted = markerForVehicle(
    { ...base, layer: 'trains', feedId: 'mta-gtfs-rt' }, 1_000_000);
  if (predicted !== null) v.push('predicted-arrival record painted');
  /* Dedupe: newest wins, parts sum. */
  const { kept, superseded } = dedupeVehicles([base,
    { ...base, lat: 41, observedAtMs: 2_000_000 },
    { ...base, lat: 42, observedAtMs: null }]);
  if (kept.length !== 1 || superseded !== 2 || kept[0].lat !== 41) {
    v.push('dedupe did not keep newest dated fix');
  }
  return v;
}
