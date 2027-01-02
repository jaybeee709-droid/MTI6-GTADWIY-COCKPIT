/* Globe transport-markers consumer (Lane B cycle3, 2027-01-02,
 * base b21f7fa). First real caller of the globe-marker-paint seam
 * (zero importers before this): CesiumGlobe's TRANSPORT MARKERS
 * tap dynamic-imports this module, which dynamic-imports the
 * transport paint/live models, builds ONE plan from the records
 * that tap fetched, and hands it to GlobeHandle.setTransportMarkers
 * (cesium-viewer dynamic-imports globe-marker-paint there).
 * Nothing loads or fetches on mount; one tap = one gateway query
 * owned by the panel, records arrive as plain data.
 *
 * DOUBLE-PAINT DECISION (documented, enforced in cesium-viewer):
 * EXCLUSIVE OWNER, LAST TAP WINS. The same observed aircraft must
 * never paint twice on the globe — once as a realistic 3D model
 * (setLiveAircraft/setLiveShips) and once as a marker point+label
 * (setTransportMarkers). Painting markers clears the live model
 * paint; painting live models clears the markers. SIM showcase
 * vehicles are untouched (labelled SIM, a different reality).
 * The equirectangular MapMarkerPaintPanel is a separate 2D
 * surface, not the globe, so it is not part of this decision.
 *
 * MODE LAW: Story never paints real observed transport. In Story
 * this consumer does not even build a plan; it calls
 * setTransportMarkers('Story', null) so any markers painted in a
 * previous mode are cleared and the INACTIVE label is returned.
 * buildGlobeMarkerPaint refuses again behind it (defence in depth).
 * NO_DATA LAW: no records / failed query = plan with zero
 * paintable markers or null plan -> NO_DATA label with refused/
 * faded counts, never "no vehicles exist", and stale markers
 * from an earlier tap are cleared rather than left claiming
 * freshness. Altitude stays NO_DATA surface-projected (seam).
 * CAN_EXECUTE=false. No keys, no polling, no trade. */
import type { RendererMode } from './renderer-paint-20270101';
import type { TransportPaintPlan } from './transport-paint-model';

export const GLOBE_TRANSPORT_CONSUMER_CAN_EXECUTE = false as const;
export const GLOBE_TRANSPORT_CONSUMER_DATE = '2027-01-02' as const;
export const DOUBLE_PAINT_DECISION =
  'EXCLUSIVE_OWNER_LAST_TAP_WINS' as const;
export const DOUBLE_PAINT_NOTE =
  'Markers and live 3D vehicle models never paint the same observed '
  + 'vehicle twice: painting one clears the other (last tap wins). '
  + 'SIM showcase vehicles are labelled SIM and untouched.';

/** The slice of GlobeHandle this consumer needs (structural, so
 *  tests inject a fake without a Cesium viewer). */
export interface TransportMarkerGlobe {
  setTransportMarkers: (
    mode: RendererMode, plan: TransportPaintPlan | null,
  ) => Promise<string>;
}

/** CesiumGlobe surface name -> renderer mode. Story surfaces get
 *  Story (transport refused); unknown surfaces are LiveEarth,
 *  the real-Earth default every current globe surface is. */
export function surfaceToRendererMode(surface: string): RendererMode {
  const s = (surface ?? '').toLowerCase();
  if (/story/.test(s)) return 'Story';
  if (/roam|gtadwiy/.test(s)) return 'FreeRoam';
  if (/drone/.test(s)) return 'Drone';
  return 'LiveEarth';
}

const ALL_LAYERS = ['trains', 'buses', 'planes', 'ships', 'taxis',
  'ferry', 'company-vehicles'] as const;

export interface GlobeTransportLoaders {
  transportPaint: () => Promise<typeof import('./transport-paint-model')>;
  transportLive: () => Promise<typeof import('./transport-live-layers')>;
  mapMarkerPaint: () => Promise<typeof import('./map-marker-paint')>;
}

export const DEFAULT_GLOBE_TRANSPORT_LOADERS: GlobeTransportLoaders = {
  transportPaint: () => import('./transport-paint-model'),
  transportLive: () => import('./transport-live-layers'),
  mapMarkerPaint: () => import('./map-marker-paint'),
};

/** Gateway flights.nearby rows -> transport records (conversion
 *  reused from map-marker-paint, loaded lazily with the models). */
export async function gatewayRowsToRecords(
  rows: unknown[], fetchedAtMs: number,
  loaders: GlobeTransportLoaders = DEFAULT_GLOBE_TRANSPORT_LOADERS,
): Promise<Record<string, unknown>[]> {
  const mm = await loaders.mapMarkerPaint();
  return rows
    .map((r) => (r && typeof r === 'object'
      ? mm.gatewayAircraftToRecord(
          r as Record<string, unknown>, fetchedAtMs)
      : null))
    .filter((r): r is Record<string, unknown> => r !== null);
}

export async function buildGlobeTransportPlan(
  records: unknown[], nowMs: number,
  loaders: GlobeTransportLoaders = DEFAULT_GLOBE_TRANSPORT_LOADERS,
): Promise<TransportPaintPlan> {
  const [paint, live] = await Promise.all([
    loaders.transportPaint(), loaders.transportLive(),
  ]);
  return paint.buildTransportPaint(
    live.planTransportLayers(
      { selected: [...ALL_LAYERS] }, records, nowMs),
    { nowMs, zoom: null });
}

export interface PaintGlobeTransportResult {
  mode: RendererMode;
  /** True only when a plan was built and handed to the globe. */
  planBuilt: boolean;
  label: string;
}

/** Paint (or, in Story / on failure, clear) globe transport
 *  markers. records=null means the tap's query failed: markers
 *  are cleared and NO_DATA is returned, never stale paint. */
export async function paintGlobeTransportMarkers(input: {
  globe: TransportMarkerGlobe;
  surface: string;
  records: unknown[] | null;
  nowMs: number;
  loaders?: GlobeTransportLoaders;
}): Promise<PaintGlobeTransportResult> {
  const mode = surfaceToRendererMode(input.surface);
  if (mode === 'Story') {
    const label = await input.globe.setTransportMarkers('Story', null);
    return { mode, planBuilt: false,
      label: `${label} · Story never paints real transport` };
  }
  if (input.records === null) {
    const label = await input.globe.setTransportMarkers(mode, null);
    return { mode, planBuilt: false,
      label: `${label} · query failed, markers cleared, NO_DATA` };
  }
  const plan = await buildGlobeTransportPlan(
    input.records, input.nowMs, input.loaders);
  const label = await input.globe.setTransportMarkers(mode, plan);
  return { mode, planBuilt: true, label };
}

export function globeTransportConsumerViolations(): string[] {
  const v: string[] = [];
  if (GLOBE_TRANSPORT_CONSUMER_CAN_EXECUTE !== false) {
    v.push('execution enabled');
  }
  if (surfaceToRendererMode('STORY WORLD') !== 'Story') {
    v.push('Story surface must map to Story mode');
  }
  if (surfaceToRendererMode('FREE-ROAM + DRONE — EARTH') !== 'FreeRoam') {
    v.push('FreeRoam surface mapping wrong');
  }
  if (surfaceToRendererMode('WORLD MAP — EARTH') !== 'LiveEarth') {
    v.push('default surface must be LiveEarth');
  }
  return v;
}
