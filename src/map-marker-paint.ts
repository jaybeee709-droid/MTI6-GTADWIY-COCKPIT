/* Map-marker paint layer (Lane B, 2027-01-01, base aa50353).
 *
 * The owed step after RendererPaintPanel: transport markers +
 * popup actually painted on a map surface, wired LAZY.
 * RendererPaintPanel today calls buildRendererPaintPlan({mode})
 * with no thunks, so every section sits at LAZY_NOT_LOADED.
 * This module supplies the missing thunks and the projection
 * from paint-plan lat/lon to surface x/y:
 *   transport-paint-model   markers/routes/faded (pure)
 *   transport-popup-model   tap popup rows (pure, NO_DATA shown)
 *   transport-live-layers   layer plan / feed truth (pure)
 * All three load ONLY through dynamic import inside a session
 * load() the owner taps for — importing this module loads none
 * of them, and nothing here fetches. The panel owns the one
 * tap = one gateway query; records arrive as plain data.
 *
 * MODE LAW (defence in depth): Story never paints real observed
 * transport. The session refuses to even call its loader in a
 * mode where transport is inactive, and buildMapMarkerLayer
 * refuses to paint a plan handed to it in Story — markers are
 * dropped, counted, never carried across a mode switch.
 *
 * NO_DATA LAW: no plan yet = LAZY_NOT_LOADED; plan with zero
 * paintable markers = NO_DATA with refused/faded counts named
 * (never "no vehicles exist"); a marker outside the viewport
 * is clipped + counted, never clamped onto the edge pretending
 * that is its position; popup fields stay NO_DATA, never blank.
 * Projection is equirectangular over the stated viewport and
 * says so — this is a panel map layer, not the Cesium globe
 * (globe-engine marker paint remains integrator-owed).
 * CAN_EXECUTE=false. No keys, no trade, no polling. */
import {
  popupPaint, rendererModeDef,
  type PopupPaint, type RendererMode,
} from './renderer-paint-20270101';
import type {
  TransportMarker, TransportPaintPlan,
} from './transport-paint-model';
import type { TransportPopup } from './transport-popup-model';
import type { TransportLayerId } from './transport-live-layers';

export const MAP_MARKER_PAINT_CAN_EXECUTE = false as const;
export const MAP_MARKER_PAINT_DATE = '2027-01-01' as const;
export const MAP_MARKER_PAINT_BASE = 'aa50353' as const;
export const NO_DATA = 'NO_DATA' as const;

export type MapMarkerLayerState =
  | 'LAZY_NOT_LOADED' | 'INACTIVE_IN_MODE' | 'NO_DATA' | 'PAINT_READY';

/* ------------------------------------------------------------------ */
/* Viewport projection (equirectangular, lon-wrap aware).             */
/* ------------------------------------------------------------------ */

export interface MapViewport {
  centerLat: number; centerLon: number;
  /** Full height/width of the viewport in degrees. */
  latSpan: number; lonSpan: number;
}

export const viewportValid = (v: MapViewport | null | undefined): v is MapViewport =>
  !!v && [v.centerLat, v.centerLon, v.latSpan, v.lonSpan]
    .every((n) => typeof n === 'number' && Number.isFinite(n))
  && v.centerLat >= -90 && v.centerLat <= 90
  && v.latSpan > 0 && v.latSpan <= 180
  && v.lonSpan > 0 && v.lonSpan <= 360;

const wrapLonDelta = (d: number): number => ((d + 540) % 360) - 180;

export interface ProjectedPoint {
  xPct: number; yPct: number; inside: boolean;
}

/** Lat/lon -> surface %. Outside points keep their true %
 *  (beyond 0..100) with inside=false; the caller clips them.
 *  Never clamped: an edge-clamped marker would lie about where
 *  the vehicle is. */
export function projectToViewport(
  lat: number, lon: number, vp: MapViewport,
): ProjectedPoint {
  const xPct = 50 + (wrapLonDelta(lon - vp.centerLon) / vp.lonSpan) * 100;
  const yPct = 50 - ((lat - vp.centerLat) / vp.latSpan) * 100;
  return {
    xPct: Math.round(xPct * 100) / 100,
    yPct: Math.round(yPct * 100) / 100,
    inside: xPct >= 0 && xPct <= 100 && yPct >= 0 && yPct <= 100,
  };
}

/* ------------------------------------------------------------------ */
/* Painted layer derivation (pure; plan in, surface paint out).       */
/* ------------------------------------------------------------------ */

export interface PaintedMapMarker {
  id: string; layer: TransportLayerId; unitId: string;
  lat: number; lon: number; xPct: number; yPct: number;
  freshness: TransportMarker['freshness'];
  positionTruth: TransportMarker['positionTruth'];
  style: TransportMarker['style'];
  /** null = heading NO_DATA: icon stays unrotated, never north. */
  headingDeg: number | null;
  markerSizePx: number; lod: TransportMarker['silhouettePaint']['lod'];
  showFootprint: boolean;
  footprintLabel: string;
  /** Tether anchor -> paint point in surface %, derived pos only. */
  tether: { fromXPct: number; fromYPct: number; label: string } | null;
  label: string; clickable: true; selected: boolean;
}

export interface PaintedMapRoute {
  id: string; kind: TransportPaintPlan['routes'][number]['kind'];
  style: TransportPaintPlan['routes'][number]['style'];
  /** Segments fully inside the viewport, as surface % polylines.
   *  A segment touching outside is dropped whole (counted),
   *  never redrawn along a guessed path. */
  segmentsPct: { xPct: number; yPct: number }[][];
  label: string;
}

export interface MapMarkerPopup {
  state: 'LAZY_NOT_LOADED' | 'NO_DATA' | 'PAINT_READY';
  markerId: string | null;
  data: PopupPaint | null;
  reason: string | null;
}

export interface MapMarkerLayer {
  state: MapMarkerLayerState;
  mode: RendererMode;
  lazy: true;
  markers: PaintedMapMarker[];
  routes: PaintedMapRoute[];
  fadedLayers: TransportPaintPlan['fadedLayers'];
  popup: MapMarkerPopup;
  counts: {
    planMarkers: number; painted: number; clippedOutsideViewport: number;
    refusedNonPaintable: number; truncated: number; superseded: number;
    routesPainted: number; routeSegmentsDropped: number;
    fadedLayers: number;
    byFreshness: TransportPaintPlan['counts']['byFreshness'];
  };
  label: string;
  reason: string | null;
  projection: 'EQUIRECTANGULAR_VIEWPORT';
}

const zeroFreshness = () => ({ LIVE: 0, DELAYED: 0, STALE: 0, NO_DATA: 0 });

function emptyLayer(mode: RendererMode, state: MapMarkerLayerState,
  label: string, reason: string,
  plan?: TransportPaintPlan | null): MapMarkerLayer {
  return {
    state, mode, lazy: true, markers: [], routes: [],
    fadedLayers: plan?.fadedLayers ?? [],
    popup: { state: 'LAZY_NOT_LOADED', markerId: null, data: null,
      reason: 'popup loads only when a painted marker is tapped' },
    counts: {
      planMarkers: plan?.markers.length ?? 0, painted: 0,
      clippedOutsideViewport: 0,
      refusedNonPaintable: plan?.counts.refusedNonPaintable ?? 0,
      truncated: plan?.counts.truncated ?? 0,
      superseded: plan?.counts.superseded ?? 0,
      routesPainted: 0, routeSegmentsDropped: 0,
      fadedLayers: plan?.fadedLayers.length ?? 0,
      byFreshness: zeroFreshness(),
    },
    label, reason, projection: 'EQUIRECTANGULAR_VIEWPORT',
  };
}

export interface MapMarkerLayerInput {
  mode?: string;
  /** undefined = lazy loader not resolved yet; null = resolved,
   *  model returned nothing. The two states never blur. */
  plan?: TransportPaintPlan | null;
  viewport: MapViewport;
  selectedMarkerId?: string | null;
  /** undefined = popup thunk not run; null = ran, no popup. */
  popup?: TransportPopup | null;
}

export function buildMapMarkerLayer(
  input: MapMarkerLayerInput,
): MapMarkerLayer {
  const modeDef = rendererModeDef(
    (input.mode ?? 'LiveEarth') as RendererMode);
  const mode = modeDef.mode;
  if (!modeDef.activeSections.includes('transport')) {
    return emptyLayer(mode, 'INACTIVE_IN_MODE',
      `Transport markers: inactive in ${modeDef.label}, stays lazy`,
      `real observed transport never paints in ${modeDef.label}; `
      + 'any supplied plan is refused, markers dropped',
      input.plan ?? null);
  }
  if (input.plan === undefined) {
    return emptyLayer(mode, 'LAZY_NOT_LOADED',
      `Transport markers: ${NO_DATA} — lazy loader not resolved`,
      'tap load: transport paint model loads on demand, not before');
  }
  if (!viewportValid(input.viewport)) {
    return emptyLayer(mode, 'NO_DATA',
      `Transport markers: ${NO_DATA} — viewport invalid`,
      'viewport centre/span missing or out of range; nothing projected',
      input.plan);
  }
  const plan = input.plan;
  if (!plan || plan.markers.length === 0) {
    return emptyLayer(mode, 'NO_DATA',
      `Transport markers: ${NO_DATA} — no paintable observed vehicles`,
      plan
        ? `0 markers painted (${plan.counts.refusedNonPaintable} refused `
          + `non-paintable, ${plan.fadedLayers.length} faded layers inert) `
          + `— ${NO_DATA}, never "no vehicles exist"`
        : 'model returned null; nothing painted, nothing invented',
      plan);
  }
  const vp = input.viewport;
  const sel = input.selectedMarkerId ?? null;
  const markers: PaintedMapMarker[] = [];
  let clipped = 0;
  for (const mk of plan.markers) {
    const p = projectToViewport(mk.lat, mk.lon, vp);
    if (!p.inside) { clipped++; continue; }
    const tetherFrom = mk.tether
      ? projectToViewport(mk.tether.from.lat, mk.tether.from.lon, vp)
      : null;
    markers.push({
      id: mk.id, layer: mk.layer, unitId: mk.unitId,
      lat: mk.lat, lon: mk.lon, xPct: p.xPct, yPct: p.yPct,
      freshness: mk.freshness, positionTruth: mk.positionTruth,
      style: mk.style, headingDeg: mk.headingDeg,
      markerSizePx: mk.silhouettePaint.markerSizePx,
      lod: mk.silhouettePaint.lod,
      showFootprint: mk.silhouettePaint.showFootprint,
      footprintLabel: mk.silhouettePaint.footprintLabel,
      tether: mk.tether && tetherFrom
        ? { fromXPct: tetherFrom.xPct, fromYPct: tetherFrom.yPct,
            label: mk.tether.label }
        : null,
      label: mk.label, clickable: true, selected: mk.id === sel,
    });
  }
  let routeSegmentsDropped = 0;
  const routes: PaintedMapRoute[] = [];
  for (const r of plan.routes) {
    const segmentsPct: PaintedMapRoute['segmentsPct'] = [];
    for (const seg of r.segments) {
      const pts = seg.map((pt) => projectToViewport(pt.lat, pt.lon, vp));
      if (pts.length < 2 || pts.some((pt) => !pt.inside)) {
        routeSegmentsDropped++;
        continue;
      }
      segmentsPct.push(pts.map((pt) => ({ xPct: pt.xPct, yPct: pt.yPct })));
    }
    if (segmentsPct.length) {
      routes.push({ id: r.id, kind: r.kind, style: r.style,
        segmentsPct, label: r.label });
    }
  }
  let popup: MapMarkerPopup;
  if (!sel) {
    popup = { state: 'LAZY_NOT_LOADED', markerId: null, data: null,
      reason: 'tap a painted marker: popup model loads then, not before' };
  } else if (!markers.some((mk) => mk.id === sel)) {
    popup = { state: 'NO_DATA', markerId: sel, data: null,
      reason: `selected marker ${sel} is not painted here `
        + '(clipped or gone); popup thunk not run' };
  } else if (input.popup === undefined) {
    popup = { state: 'LAZY_NOT_LOADED', markerId: sel, data: null,
      reason: 'marker selected; popup model not loaded yet' };
  } else if (!input.popup) {
    popup = { state: 'NO_DATA', markerId: sel, data: null,
      reason: 'popup model returned null' };
  } else {
    popup = { state: 'PAINT_READY', markerId: sel,
      data: popupPaint(input.popup), reason: null };
  }
  const byFreshness = zeroFreshness();
  for (const mk of markers) byFreshness[mk.freshness]++;
  const state: MapMarkerLayerState = markers.length ? 'PAINT_READY' : 'NO_DATA';
  return {
    state, mode, lazy: true, markers, routes,
    fadedLayers: plan.fadedLayers, popup,
    counts: {
      planMarkers: plan.markers.length, painted: markers.length,
      clippedOutsideViewport: clipped,
      refusedNonPaintable: plan.counts.refusedNonPaintable,
      truncated: plan.counts.truncated,
      superseded: plan.counts.superseded,
      routesPainted: routes.length, routeSegmentsDropped,
      fadedLayers: plan.fadedLayers.length, byFreshness,
    },
    label: markers.length
      ? `Map markers (${modeDef.label}): ${markers.length} painted `
        + `(LIVE ${byFreshness.LIVE} · DELAYED ${byFreshness.DELAYED} · `
        + `STALE ${byFreshness.STALE} · ${NO_DATA} ${byFreshness.NO_DATA})`
        + (clipped ? ` · ${clipped} outside viewport, clipped` : '')
        + ' · equirectangular viewport, stale faded never live'
      : `Map markers: ${NO_DATA} — ${clipped} observed outside this viewport`,
    reason: markers.length ? null
      : 'every paintable marker fell outside the viewport; widen or move it',
    projection: 'EQUIRECTANGULAR_VIEWPORT',
  };
}

/* ------------------------------------------------------------------ */
/* Gateway aircraft -> transport record (pure conversion).            */
/* flights.nearby rows: hex/callsign/lat/lon/alt(ft|'ground')/        */
/* speed(gs, knots)/heading(track)/seenAgeSec/type/reg. Observed      */
/* time = fetchedAt - seenAge; age unknown stays null (NO_DATA),      */
/* never the fetch time dressed as an observation. Route is not in    */
/* ADS-B and is never invented.                                       */
/* ------------------------------------------------------------------ */

export interface GatewayAircraftRow {
  hex?: unknown; callsign?: unknown; lat?: unknown; lon?: unknown;
  alt?: unknown; speed?: unknown; heading?: unknown;
  seenAgeSec?: unknown; type?: unknown; reg?: unknown;
}

const numOrNull = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;
const strOrNull = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim() : null;

export function gatewayAircraftToRecord(
  row: GatewayAircraftRow, fetchedAtMs: number,
): Record<string, unknown> | null {
  const lat = numOrNull(row.lat); const lon = numOrNull(row.lon);
  const hex = strOrNull(row.hex);
  if (lat === null || lon === null || !hex) return null;
  const callsign = strOrNull(row.callsign);
  const seenAgeSec = numOrNull(row.seenAgeSec);
  const altFt = numOrNull(row.alt);
  return {
    layer: 'planes', feedId: 'adsb-lol',
    unitId: callsign && callsign !== 'UNKNOWN' ? callsign : hex,
    operator: null, route: null,
    vehicleType: strOrNull(row.type),
    lat, lon,
    altM: altFt === null ? null : Math.round(altFt * 0.3048),
    speed: numOrNull(row.speed), speedUnit: 'kn',
    headingDeg: numOrNull(row.heading),
    nextStop: null, destination: null,
    status: row.alt === 'ground' ? 'ground' : null,
    observedAtMs: seenAgeSec !== null && seenAgeSec >= 0
      && Number.isFinite(fetchedAtMs)
      ? fetchedAtMs - seenAgeSec * 1000 : null,
    source: 'adsb.lol via gateway flights.nearby',
    attribution: 'adsb.lol — ODbL 1.0',
  };
}

/* ------------------------------------------------------------------ */
/* Lazy session: loader runs only on explicit load(), only in a       */
/* mode where transport is active; popup loader only on select+load.  */
/* Loaders are injectable so tests count calls without a browser.     */
/* ------------------------------------------------------------------ */

export interface MapMarkerLoaders {
  transportPaint: () => Promise<typeof import('./transport-paint-model')>;
  transportLive: () => Promise<typeof import('./transport-live-layers')>;
  transportPopup: () => Promise<typeof import('./transport-popup-model')>;
}

export const DEFAULT_MAP_MARKER_LOADERS: MapMarkerLoaders = {
  transportPaint: () => import('./transport-paint-model'),
  transportLive: () => import('./transport-live-layers'),
  transportPopup: () => import('./transport-popup-model'),
};

export interface MapMarkerSessionInput {
  mode: RendererMode;
  selectedLayers: TransportLayerId[];
  /** Raw feed records (already fetched by the caller on tap). */
  records: unknown[];
  nowMs: number;
  zoom?: number | null;
  viewport: MapViewport;
  loaders?: MapMarkerLoaders;
}

export interface MapMarkerSession {
  readonly layer: MapMarkerLayer;
  readonly loaderCalls: { transport: number; popup: number };
  /** Resolve paint models + build the layer. Inactive mode:
   *  loader never called. Repeat load() reuses the plan. */
  load: () => Promise<MapMarkerLayer>;
  /** Select a painted marker and load its popup (lazy, once
   *  per marker). Unpainted selection never calls the loader. */
  select: (markerId: string) => Promise<MapMarkerLayer>;
  /** Sync thunk for buildRendererPaintPlan once loaded;
   *  null before load / in inactive mode. */
  transportThunk: () => TransportPaintPlan | null;
}

export function createMapMarkerSession(
  input: MapMarkerSessionInput,
): MapMarkerSession {
  const loaders = input.loaders ?? DEFAULT_MAP_MARKER_LOADERS;
  const modeDef = rendererModeDef(input.mode);
  const active = modeDef.activeSections.includes('transport');
  const loaderCalls = { transport: 0, popup: 0 };
  let plan: TransportPaintPlan | null | undefined;
  let selectedMarkerId: string | null = null;
  let popup: TransportPopup | null | undefined;
  let layer = buildMapMarkerLayer({
    mode: input.mode, viewport: input.viewport,
    ...(active ? {} : { plan: null }),
  });
  const rebuild = (): MapMarkerLayer => {
    layer = buildMapMarkerLayer({
      mode: input.mode, plan, viewport: input.viewport,
      selectedMarkerId, popup,
    });
    return layer;
  };
  return {
    get layer() { return layer; },
    loaderCalls,
    async load() {
      if (!active) return rebuild();
      if (plan === undefined) {
        loaderCalls.transport++;
        const [paint, live] = await Promise.all([
          loaders.transportPaint(), loaders.transportLive(),
        ]);
        plan = paint.buildTransportPaint(
          live.planTransportLayers(
            { selected: input.selectedLayers }, input.records, input.nowMs),
          { nowMs: input.nowMs, zoom: input.zoom ?? null });
      }
      return rebuild();
    },
    async select(markerId: string) {
      selectedMarkerId = markerId;
      popup = undefined;
      rebuild();
      if (layer.popup.state === 'LAZY_NOT_LOADED'
        && layer.markers.some((mk) => mk.id === markerId)) {
        loaderCalls.popup++;
        const pop = await loaders.transportPopup();
        const raw = input.records.find((r) => {
          const rec = r as Record<string, unknown> | null;
          return !!rec && `${rec.layer}:${rec.feedId}:${rec.unitId}` === markerId;
        });
        popup = raw
          ? pop.buildTransportPopup(
              { ...(raw as Record<string, unknown>),
                mode: (raw as Record<string, unknown>).layer },
              input.nowMs)
          : null;
      }
      return rebuild();
    },
    transportThunk: () => (active ? plan ?? null : null),
  };
}

/* ------------------------------------------------------------------ */
/* Validator.                                                          */
/* ------------------------------------------------------------------ */

export function mapMarkerPaintViolations(
  layer?: MapMarkerLayer,
): string[] {
  const v: string[] = [];
  if (MAP_MARKER_PAINT_CAN_EXECUTE !== false) v.push('execution enabled');
  if (rendererModeDef('Story').activeSections.includes('transport')) {
    v.push('Story must never paint real observed transport');
  }
  const c = projectToViewport(0, 0,
    { centerLat: 0, centerLon: 0, latSpan: 10, lonSpan: 10 });
  if (c.xPct !== 50 || c.yPct !== 50 || !c.inside) v.push('centre projection wrong');
  const wrap = projectToViewport(0, -179.5,
    { centerLat: 0, centerLon: 179.5, latSpan: 10, lonSpan: 4 });
  if (!wrap.inside || wrap.xPct !== 75) v.push('lon-wrap projection wrong');
  const out = projectToViewport(40, 0,
    { centerLat: 0, centerLon: 0, latSpan: 10, lonSpan: 10 });
  if (out.inside || out.yPct >= 0) v.push('outside point clamped or inside');
  const layers = layer ? [layer] : [
    buildMapMarkerLayer({ mode: 'LiveEarth',
      viewport: { centerLat: 0, centerLon: 0, latSpan: 10, lonSpan: 10 } }),
    buildMapMarkerLayer({ mode: 'Story', plan: null,
      viewport: { centerLat: 0, centerLon: 0, latSpan: 10, lonSpan: 10 } }),
  ];
  for (const l of layers) {
    if (l.mode === 'Story' && l.markers.length) {
      v.push('Story layer carries real markers');
    }
    if (l.state !== 'PAINT_READY' && l.markers.length) {
      v.push(`${l.state} layer carries markers`);
    }
    if (l.counts.painted !== l.markers.length) v.push('painted count mismatch');
    if (l.state === 'PAINT_READY'
      && l.counts.painted + l.counts.clippedOutsideViewport
        !== l.counts.planMarkers) {
      v.push('painted + clipped != plan markers');
    }
    const f = l.counts.byFreshness;
    if (f.LIVE + f.DELAYED + f.STALE + f.NO_DATA !== l.markers.length) {
      v.push('freshness counts do not sum to painted');
    }
    for (const mk of l.markers) {
      if (mk.xPct < 0 || mk.xPct > 100 || mk.yPct < 0 || mk.yPct > 100) {
        v.push(`${mk.id}: painted outside viewport`);
      }
      if (mk.freshness === 'STALE' && !mk.style.faded) {
        v.push(`${mk.id}: stale marker not faded`);
      }
      if (mk.positionTruth !== 'OBSERVED' && !mk.tether) {
        v.push(`${mk.id}: derived position without tether`);
      }
      if (!mk.clickable) v.push(`${mk.id}: marker not clickable`);
    }
    const pop = l.popup.data;
    if (pop && pop.counts.valued + pop.counts.noData !== pop.counts.fields) {
      v.push('popup field counts do not sum');
    }
    if (l.popup.state !== 'PAINT_READY' && pop) {
      v.push('popup data present before PAINT_READY');
    }
  }
  return v;
}
