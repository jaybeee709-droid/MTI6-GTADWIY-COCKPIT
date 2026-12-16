/* World Map / Globe honesty depth (Wave15 lane B, 2026-12-16).
 * Per-layer freshness census: every query layer lands in exactly
 * one honesty bucket, partitions sum to the layer count, and
 * malformed rows/fetch-times are UNKNOWN — never 0, never live.
 * Labels only: no tiles, provider, fetch, or polling is added.
 * Home is World Map (route id `globe`, unchanged). */
import {
  globeSnapshotAge, type GlobeQueryState,
} from './globe-data-honesty';

export interface GlobeLayerInput {
  state: GlobeQueryState | string;
  rows: number;
  fetchedAt: number | null | undefined;
}

export type GlobeLayerBucket =
  | 'UNMEASURED' | 'QUERYING' | 'NO_DATA_FAILED' | 'MEASURED_EMPTY'
  | 'SNAPSHOT_RECENT' | 'SNAPSHOT_AGING' | 'SNAPSHOT_STALE'
  | 'UNKNOWN_AGE' | 'UNKNOWN_ROWS' | 'UNKNOWN_STATE';

export function classifyGlobeLayer(input: GlobeLayerInput, now: number): GlobeLayerBucket {
  switch (input.state) {
    case 'idle': return 'UNMEASURED';
    case 'loading': return 'QUERYING';
    case 'error': return 'NO_DATA_FAILED';
    case 'ok': {
      if (!Number.isFinite(input.rows) || input.rows < 0) return 'UNKNOWN_ROWS';
      if (input.rows === 0) return 'MEASURED_EMPTY';
      const age = globeSnapshotAge(input.fetchedAt, now);
      if (age.bucket === 'UNKNOWN') return 'UNKNOWN_AGE';
      if (age.bucket === 'RECENT_SNAPSHOT') return 'SNAPSHOT_RECENT';
      if (age.bucket === 'AGING_SNAPSHOT') return 'SNAPSHOT_AGING';
      return 'SNAPSHOT_STALE';
    }
    default: return 'UNKNOWN_STATE';
  }
}

export interface GlobeLayerCensus {
  total: number;
  byBucket: Record<GlobeLayerBucket, number>;
  /** Buckets that must never be read as live/current data. */
  notLive: number;
  note: string;
}

const BUCKETS: GlobeLayerBucket[] = [
  'UNMEASURED', 'QUERYING', 'NO_DATA_FAILED', 'MEASURED_EMPTY',
  'SNAPSHOT_RECENT', 'SNAPSHOT_AGING', 'SNAPSHOT_STALE',
  'UNKNOWN_AGE', 'UNKNOWN_ROWS', 'UNKNOWN_STATE',
];

export function globeLayerCensus(
  layers: readonly GlobeLayerInput[], now: number,
): GlobeLayerCensus {
  const byBucket = Object.fromEntries(BUCKETS.map((b) => [b, 0])) as
    Record<GlobeLayerBucket, number>;
  for (const layer of layers) byBucket[classifyGlobeLayer(layer, now)] += 1;
  return {
    total: layers.length, byBucket, notLive: layers.length,
    note: 'Every layer is a static catalogue, a one-shot snapshot, UNMEASURED, NO_DATA, or UNKNOWN — none is a live feed; UNKNOWN is never zero and never all-clear.',
  };
}

export function globeLayerCensusLine(c: GlobeLayerCensus): string {
  const parts = BUCKETS.filter((b) => c.byBucket[b] > 0)
    .map((b) => `${c.byBucket[b]} ${b}`);
  return `WORLD MAP LAYERS: ${parts.length ? parts.join(' · ') : '0 LAYERS MEASURED'} OF ${c.total} — SNAPSHOTS ARE NOT POLLED, NONE IS LIVE`;
}

export function globeHonestyDepth15Violations(): string[] {
  const bad: string[] = [];
  const now = 1_000_000_000;
  const fixtures: GlobeLayerInput[] = [
    { state: 'idle', rows: 99, fetchedAt: now },
    { state: 'loading', rows: 0, fetchedAt: null },
    { state: 'error', rows: 5, fetchedAt: now },
    { state: 'ok', rows: 0, fetchedAt: now },
    { state: 'ok', rows: 3, fetchedAt: now - 60_000 },
    { state: 'ok', rows: 3, fetchedAt: now - 30 * 60_000 },
    { state: 'ok', rows: 3, fetchedAt: now - 5 * 60 * 60_000 },
    { state: 'ok', rows: 3, fetchedAt: null },
    { state: 'ok', rows: 3, fetchedAt: now + 60_000 },
    { state: 'ok', rows: Number.NaN, fetchedAt: now },
    { state: 'ok', rows: -1, fetchedAt: now },
    { state: 'bogus', rows: 3, fetchedAt: now },
  ];
  const c = globeLayerCensus(fixtures, now);
  if (Object.values(c.byBucket).reduce((n, x) => n + x, 0) !== fixtures.length)
    bad.push('bucket-partition!=total');
  if (c.byBucket.UNMEASURED !== 1) bad.push('idle-with-rows-not-unmeasured');
  if (c.byBucket.MEASURED_EMPTY !== 1) bad.push('measured-empty-miscounted');
  if (c.byBucket.UNKNOWN_ROWS !== 2) bad.push('malformed-rows-not-unknown');
  if (c.byBucket.UNKNOWN_AGE !== 2) bad.push('missing-or-future-fetch-not-unknown-age');
  if (c.byBucket.UNKNOWN_STATE !== 1) bad.push('bogus-state-folded');
  if (c.byBucket.SNAPSHOT_RECENT !== 1 || c.byBucket.SNAPSHOT_AGING !== 1
    || c.byBucket.SNAPSHOT_STALE !== 1) bad.push('snapshot-age-buckets-miscounted');
  if (c.notLive !== c.total) bad.push('some-layer-claimed-live');
  const line = globeLayerCensusLine(c);
  if (!line.includes('NONE IS LIVE') || /\bLIVE FEED\b/.test(line.replace('NONE IS LIVE', '')))
    bad.push('census-line-claims-live');
  const empty = globeLayerCensus([], now);
  if (empty.total !== 0 || Object.values(empty.byBucket).some((n) => n !== 0))
    bad.push('empty-census-not-zero-layers');
  if (!globeLayerCensusLine(empty).includes('0 LAYERS MEASURED'))
    bad.push('empty-census-line-overclaims');
  return bad;
}
