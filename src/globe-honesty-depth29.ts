/* World Map / Globe honesty depth (Wave29, 2026-12-16):
 * joins the Wave15 per-layer freshness census with the Wave19
 * coordinate/truncation/mixed-source honesty rules into one
 * surface census, without changing either. Every supplied
 * row lands in exactly one coordinate bucket and every layer
 * in exactly one freshness bucket; partitions sum to their
 * totals, malformed input is UNKNOWN — never 0,0, never
 * clamped, never swapped, never live. Labels only: no tiles,
 * provider, fetch, or polling is added. Home is World Map
 * (route id `globe`, unchanged). */
import {
  globeCoordinateState, globeHonestyViolations19,
  type GlobeCoordinateState,
} from './globe-data-honesty';
import {
  globeHonestyDepth15Violations, globeLayerCensus,
  type GlobeLayerBucket, type GlobeLayerInput,
} from './globe-honesty-depth15';

export interface GlobeRowInput {
  lat: unknown;
  lon: unknown;
  /** Source class as recorded; anything else is UNKNOWN. */
  source: 'STATIC' | 'SNAPSHOT' | string;
}

export interface GlobeDepth29Census {
  layersTotal: number;
  layersByBucket: Record<GlobeLayerBucket, number>;
  rowsTotal: number;
  rowsByCoordinate: Record<GlobeCoordinateState, number>;
  rowsBySource: { STATIC: number; SNAPSHOT: number; UNKNOWN: number };
  /** Rows that may be plotted: PLOTTABLE only. Swap-suspect,
   *  out-of-range and unknown rows are flagged, never plotted. */
  plottable: number;
  notLive: number;
  note: string;
}

const COORD_STATES: GlobeCoordinateState[] = [
  'PLOTTABLE', 'UNKNOWN', 'OUT_OF_RANGE', 'SWAP_SUSPECT',
];

export function globeDepth29Census(
  layers: readonly GlobeLayerInput[],
  rows: readonly GlobeRowInput[],
  now: number,
): GlobeDepth29Census {
  const layerCensus = globeLayerCensus(layers, now);
  const rowsByCoordinate = Object.fromEntries(
    COORD_STATES.map((s) => [s, 0]),
  ) as Record<GlobeCoordinateState, number>;
  const rowsBySource = { STATIC: 0, SNAPSHOT: 0, UNKNOWN: 0 };
  for (const r of rows) {
    rowsByCoordinate[globeCoordinateState(r.lat, r.lon).state] += 1;
    if (r.source === 'STATIC') rowsBySource.STATIC += 1;
    else if (r.source === 'SNAPSHOT') rowsBySource.SNAPSHOT += 1;
    else rowsBySource.UNKNOWN += 1;
  }
  return {
    layersTotal: layerCensus.total,
    layersByBucket: layerCensus.byBucket,
    rowsTotal: rows.length,
    rowsByCoordinate,
    rowsBySource,
    plottable: rowsByCoordinate.PLOTTABLE,
    notLive: layers.length + rows.length,
    note: 'Every layer and row is static, a one-shot snapshot, UNMEASURED, NO_DATA, or UNKNOWN — none is a live feed; UNKNOWN coordinates are never 0,0, swap-suspect rows are flagged only (never swapped or plotted), and static rows prove nothing about now.',
  };
}

export function globeDepth29Line(c: GlobeDepth29Census): string {
  return `WORLD MAP W29: ${c.layersTotal} LAYERS · ${c.rowsTotal} ROWS `
    + `(${c.plottable} PLOTTABLE, ${c.rowsByCoordinate.SWAP_SUSPECT} SWAP-SUSPECT FLAGGED, `
    + `${c.rowsByCoordinate.UNKNOWN} COORDINATES UNKNOWN, `
    + `${c.rowsByCoordinate.OUT_OF_RANGE} OUT OF RANGE) · `
    + `${c.rowsBySource.STATIC} STATIC / ${c.rowsBySource.SNAPSHOT} ONE-SHOT SNAPSHOT / `
    + `${c.rowsBySource.UNKNOWN} UNKNOWN-SOURCE — SNAPSHOTS ARE NOT POLLED, NONE IS LIVE`;
}

export function globeHonestyDepth29Violations(): string[] {
  const bad: string[] = [
    ...globeHonestyViolations19().map((v) => `w19:${v}`),
    ...globeHonestyDepth15Violations().map((v) => `w15:${v}`),
  ];
  const now = 1_000_000_000;
  const layers: GlobeLayerInput[] = [
    { state: 'idle', rows: 99, fetchedAt: now },
    { state: 'ok', rows: 3, fetchedAt: now - 60_000 },
    { state: 'ok', rows: 0, fetchedAt: now },
    { state: 'error', rows: 5, fetchedAt: now },
    { state: 'bogus', rows: 3, fetchedAt: now },
  ];
  const rows: GlobeRowInput[] = [
    { lat: 40.7, lon: -74, source: 'SNAPSHOT' },
    { lat: 0, lon: 0, source: 'STATIC' },
    { lat: 120, lon: 40, source: 'SNAPSHOT' },
    { lat: 40, lon: 200, source: 'STATIC' },
    { lat: Number.NaN, lon: 0, source: 'SNAPSHOT' },
    { lat: null, lon: null, source: 'mystery' },
  ];
  const c = globeDepth29Census(layers, rows, now);
  if (Object.values(c.layersByBucket).reduce((n, x) => n + x, 0) !== layers.length)
    bad.push('layer-partition!=total');
  if (Object.values(c.rowsByCoordinate).reduce((n, x) => n + x, 0) !== rows.length)
    bad.push('coordinate-partition!=total');
  if (c.rowsBySource.STATIC + c.rowsBySource.SNAPSHOT + c.rowsBySource.UNKNOWN
    !== rows.length)
    bad.push('source-partition!=total');
  if (c.plottable !== 2) bad.push('plottable-miscounted');
  if (c.rowsByCoordinate.SWAP_SUSPECT !== 1) bad.push('swap-not-flagged');
  if (c.rowsByCoordinate.UNKNOWN !== 2) bad.push('unknown-coords-miscounted');
  if (c.rowsBySource.UNKNOWN !== 1) bad.push('unknown-source-folded');
  if (c.notLive !== layers.length + rows.length) bad.push('some-surface-claimed-live');
  const line = globeDepth29Line(c);
  if (!line.includes('NONE IS LIVE')) bad.push('line-claims-live');
  const empty = globeDepth29Census([], [], now);
  if (empty.layersTotal !== 0 || empty.rowsTotal !== 0 || empty.plottable !== 0)
    bad.push('empty-census-not-zero');
  if (!globeDepth29Line(empty).includes('0 LAYERS')) bad.push('empty-line-overclaims');
  return bad;
}
