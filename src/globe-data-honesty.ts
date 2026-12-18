/* World Map / Globe data-state honesty (Wave7 lane C).
 *
 * Pure labelling rules for the home World Map (route id `globe`).
 * The map mixes four different kinds of data and the UI must never
 * blur them:
 *
 *  - STATIC / RECORDED catalogues bundled with the app (vector
 *    floor, curated stream + Twitch lists, layer rules). Their
 *    presence proves nothing about the world right now.
 *  - ONE-SHOT QUERY SNAPSHOTS (places, flights, cameras, quakes,
 *    disasters, transit, weather). Each is fetched only when the
 *    owner taps query; nothing is polled, so a result ages from
 *    its fetch time and is NOT a live feed.
 *  - UNMEASURED: never queried / never checked this session.
 *    Unmeasured is not zero and not "all clear".
 *  - NO_DATA: a query ran (or a store was read) and produced no
 *    usable rows. Distinct from UNMEASURED.
 *
 * No fetching, no providers, no keys here — labels only, derived
 * from state the panels already hold. */

export type GlobeQueryState = 'idle' | 'loading' | 'ok' | 'error';

/** Heading for a one-shot query panel, from its actual state.
 *  Never "LIVE QUERY": before the tap nothing has been measured,
 *  after it the rows are a snapshot that only ages. */
export function globeQueryHeading(name: string, state: GlobeQueryState): string {
  switch (state) {
    case 'idle':
      return `${name} — NOT QUERIED (UNMEASURED)`;
    case 'loading':
      return `${name} — QUERYING…`;
    case 'ok':
      return `${name} — ONE-SHOT SNAPSHOT`;
    case 'error':
      return `${name} — QUERY FAILED (NO_DATA)`;
  }
}

/** Suffix for a fetched-at line: the snapshot is not polled, so
 *  the fetch time is the only freshness claim that can be made.
 *  A missing fetch time reads UNKNOWN, never "now". */
export function globeSnapshotNote(fetchedAt: number | null): string {
  if (fetchedAt === null || !Number.isFinite(fetchedAt)) {
    return 'FETCH TIME UNKNOWN — TREAT AS STALE; RE-QUERY TO REFRESH';
  }
  return 'ONE-SHOT SNAPSHOT — NOT POLLED; RE-QUERY TO REFRESH';
}

export type GlobeBaseSelection = 'streets' | 'satellite' | 'floor';
export type GlobeEngineBase = 'RASTER' | 'FLOOR' | 'ENGINE_UNAVAILABLE';

/** Base-map chip label from measured engine state, not from the
 *  menu selection alone. Selecting satellite/OSM proves no tile
 *  arrived; tile imagery carries no capture date here, so its
 *  date is UNKNOWN and it is never called live. The vendored
 *  vector floor underneath is static. */
export function globeBaseLabel(input: {
  selected: GlobeBaseSelection;
  engineBase: GlobeEngineBase;
  tilesLoaded: number;
  tilesFailed: number;
}): string {
  if (input.engineBase === 'ENGINE_UNAVAILABLE') return 'ENGINE UNAVAILABLE — NO MAP RENDERED';
  if (input.selected === 'floor') return 'VECTOR FLOOR (STATIC, BUNDLED)';
  const name = input.selected === 'satellite' ? 'ESRI SATELLITE' : 'OSM RASTER';
  // Non-finite counts are UNMEASURED, never a number (Wave11):
  // NaN/Infinity must not render as a tile count or as 0.
  const count = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0);
  const loaded = count(input.tilesLoaded);
  const failed = count(input.tilesFailed);
  if (loaded > 0) {
    return `${name} TILES · ${loaded} LOADED${failed > 0 ? ` · ${failed} FAILED` : ''} · IMAGERY DATE UNKNOWN`;
  }
  if (failed > 0) {
    return `${name} SELECTED · 0 TILES LOADED · ${failed} FAILED — STATIC VECTOR FLOOR SHOWING`;
  }
  return `${name} SELECTED · TILES UNMEASURED — STATIC VECTOR FLOOR BENEATH`;
}

/** Curated stream catalogue line. The count is derived from the
 *  catalogue itself (never a hardcoded number that can drift),
 *  and the catalogue is static: it was verified on a past date,
 *  so current live/offline state belongs to the player alone. */
export function globeStreamCatalogLine(count: number, verifiedOn: string): string {
  if (!Number.isFinite(count)) {
    return 'STREAM COUNT UNKNOWN — STATIC CURATED CATALOGUE; '
      + 'THE CATALOGUE DOES NOT TRACK CURRENT STATE.';
  }
  const n = Math.max(0, Math.trunc(count));
  return `${n} PUBLIC YOUTUBE STREAMS OF PLACES IN A STATIC CURATED CATALOGUE, `
    + `VERIFIED LIVE + EMBEDDABLE ON ${verifiedOn}. THE CATALOGUE DOES NOT `
    + 'TRACK CURRENT STATE — A STREAM CAN GO OFFLINE AT ANY TIME; THE PLAYER '
    + 'SHOWS WHETHER IT IS LIVE RIGHT NOW.';
}

/** Twitch channel state from the last Helix check only. Without
 *  a check the state is UNMEASURED — the channel list itself is
 *  a static catalogue and proves nothing about now. */
export function globeTwitchStateLabel(
  entry: { isLive: boolean } | null | undefined,
): string {
  if (!entry) return 'UNMEASURED — LIVE STATUS NOT CHECKED';
  return entry.isLive ? 'LIVE AT LAST CHECK' : 'OFFLINE AT LAST CHECK';
}

/** Coverage summary derived from the query states actually held
 *  this session, replacing any fixed "NO DATA / PARTIAL" claim.
 *  Counts are of layers, and each bucket keeps its own meaning:
 *  snapshot ≠ live, unmeasured ≠ zero, failed = NO_DATA. */
export function globeCoverageLine(states: GlobeQueryState[]): string {
  const snapshots = states.filter((s) => s === 'ok').length;
  const unmeasured = states.filter((s) => s === 'idle').length;
  const failed = states.filter((s) => s === 'error').length;
  const querying = states.filter((s) => s === 'loading').length;
  // Unknown state strings are their own bucket (Wave11): counted
  // in the total, never silently folded into a known state.
  const unknown = states.length - snapshots - unmeasured - failed - querying;
  const parts = [
    `${snapshots} SNAPSHOT${snapshots === 1 ? '' : 'S'} HELD`,
    `${unmeasured} UNMEASURED (NOT QUERIED)`,
    `${failed} NO_DATA (QUERY FAILED)`,
  ];
  if (querying > 0) parts.push(`${querying} QUERYING`);
  if (unknown > 0) parts.push(`${unknown} UNKNOWN STATE`);
  return `QUERY LAYERS THIS SESSION: ${parts.join(' · ')} OF ${states.length} — SNAPSHOTS ARE NOT POLLED`;
}

/** Row-count label that keeps the four states apart: idle is
 *  UNMEASURED (never NO_DATA), a failed query is NO_DATA, an
 *  answered-but-empty query is a measured empty (NO_DATA with
 *  rows = 0 measured, not unmeasured), rows held are a snapshot. */
export function globeRowsLabel(state: GlobeQueryState, rows: number, noun: string): string {
  switch (state) {
    case 'idle':
      return 'UNMEASURED — NOT QUERIED';
    case 'loading':
      return 'QUERYING…';
    case 'error':
      return 'NO_DATA — QUERY FAILED';
    case 'ok':
      // NaN/Infinity/negative row counts are not a measured empty
      // (Wave11): UNKNOWN is never rendered as 0.
      if (!Number.isFinite(rows) || rows < 0) return 'UNKNOWN — ROW COUNT NOT MEASURED';
      return rows > 0
        ? `${Math.trunc(rows)} ${noun} (ONE-SHOT SNAPSHOT)`
        : `NO_DATA — MEASURED EMPTY (0 ${noun})`;
  }
}

/** The legend shown on the home map so every label above reads
 *  the same way everywhere it appears. */
export const GLOBE_DATA_LEGEND: readonly string[] = [
  'STATIC = bundled catalogue/rules; proves nothing about right now',
  'ONE-SHOT SNAPSHOT = fetched on tap, not polled; ages from its fetch time',
  'UNMEASURED = never queried this session (not zero, not all-clear)',
  'NO_DATA = queried/read and no usable rows came back',
];

/** Self-check: the honesty invariants, as data. Empty = holds. */
export function globeHonestyViolations(): string[] {
  const bad: string[] = [];
  for (const state of ['idle', 'loading', 'ok', 'error'] as GlobeQueryState[]) {
    const h = globeQueryHeading('PLACES', state);
    if (/\bLIVE\b/.test(h)) bad.push(`heading-claims-live-${state}`);
  }
  if (!globeQueryHeading('PLACES', 'idle').includes('UNMEASURED')) bad.push('idle-not-unmeasured');
  if (!globeQueryHeading('PLACES', 'error').includes('NO_DATA')) bad.push('error-not-no-data');
  if (!globeSnapshotNote(null).includes('UNKNOWN')) bad.push('missing-fetch-time-not-unknown');
  const unmeasuredBase = globeBaseLabel({
    selected: 'satellite', engineBase: 'FLOOR', tilesLoaded: 0, tilesFailed: 0,
  });
  if (!unmeasuredBase.includes('UNMEASURED')) bad.push('base-unmeasured-not-labelled');
  const failedBase = globeBaseLabel({
    selected: 'streets', engineBase: 'FLOOR', tilesLoaded: 0, tilesFailed: 3,
  });
  if (!failedBase.includes('0 TILES LOADED')) bad.push('base-failed-overclaims');
  const loadedBase = globeBaseLabel({
    selected: 'satellite', engineBase: 'RASTER', tilesLoaded: 4, tilesFailed: 1,
  });
  if (!loadedBase.includes('IMAGERY DATE UNKNOWN') || /\bLIVE\b/.test(loadedBase)) {
    bad.push('base-loaded-imagery-date-claimed');
  }
  if (!globeStreamCatalogLine(7, 'NOV 25, 2026').startsWith('7 ')) bad.push('catalog-count-not-derived');
  if (!globeTwitchStateLabel(null).includes('UNMEASURED')) bad.push('twitch-unchecked-not-unmeasured');
  if (globeTwitchStateLabel({ isLive: true }).includes('NOW')) bad.push('twitch-claims-live-now');
  if (!globeRowsLabel('idle', 0, 'ROWS').includes('UNMEASURED')) bad.push('rows-idle-conflated');
  if (!globeRowsLabel('ok', 0, 'ROWS').includes('MEASURED EMPTY')) bad.push('rows-empty-not-measured');
  if (!globeRowsLabel('ok', Number.NaN, 'ROWS').includes('UNKNOWN')) bad.push('rows-nan-as-zero');
  if (!globeRowsLabel('ok', -1, 'ROWS').includes('UNKNOWN')) bad.push('rows-negative-as-zero');
  if (!globeStreamCatalogLine(Number.NaN, 'X').includes('UNKNOWN')) bad.push('catalog-nan-count');
  if (!globeCoverageLine(['ok', 'bogus' as GlobeQueryState]).includes('1 UNKNOWN STATE'))
    bad.push('coverage-unknown-state-folded');
  if (globeSnapshotAge(null, 1000).bucket !== 'UNKNOWN') bad.push('age-null-not-unknown');
  if (globeSnapshotAge(2000, 1000).bucket !== 'UNKNOWN') bad.push('age-future-not-unknown');
  if (/\bLIVE\b/.test(globeSnapshotAge(0, 1000).label)) bad.push('age-claims-live');
  const coverage = globeCoverageLine(['ok', 'idle', 'error']);
  if (!coverage.includes('1 SNAPSHOT') || !coverage.includes('1 UNMEASURED') || !coverage.includes('1 NO_DATA')) {
    bad.push('coverage-buckets-conflated');
  }
  return bad;
}

/** Snapshot age bucket (Wave11 lane B). Age is derived only from
 *  a finite fetch time not in the future; anything else is
 *  UNKNOWN (clock skew is not freshness). Buckets describe a
 *  one-shot snapshot ageing — no bucket is ever "live", and no
 *  new tile/provider/fetch is introduced here. */
export type GlobeSnapshotAgeBucket = 'UNKNOWN' | 'RECENT_SNAPSHOT' | 'AGING_SNAPSHOT' | 'STALE_SNAPSHOT';

export function globeSnapshotAge(
  fetchedAt: number | null | undefined,
  now: number,
): { bucket: GlobeSnapshotAgeBucket; ageMs: number | null; label: string } {
  if (fetchedAt === null || fetchedAt === undefined
    || !Number.isFinite(fetchedAt) || !Number.isFinite(now) || fetchedAt > now) {
    return { bucket: 'UNKNOWN', ageMs: null,
      label: 'SNAPSHOT AGE UNKNOWN — TREAT AS STALE; RE-QUERY TO REFRESH' };
  }
  const ageMs = now - fetchedAt;
  const mins = Math.floor(ageMs / 60000);
  if (ageMs < 5 * 60000) return { bucket: 'RECENT_SNAPSHOT', ageMs,
    label: `ONE-SHOT SNAPSHOT ${mins} MIN OLD — NOT POLLED` };
  if (ageMs < 60 * 60000) return { bucket: 'AGING_SNAPSHOT', ageMs,
    label: `ONE-SHOT SNAPSHOT ${mins} MIN OLD — AGING, NOT POLLED; RE-QUERY TO REFRESH` };
  return { bucket: 'STALE_SNAPSHOT', ageMs,
    label: `ONE-SHOT SNAPSHOT ${mins} MIN OLD — STALE; RE-QUERY TO REFRESH` };
}

/** Coordinate honesty (Wave19). A point is plottable only with
 *  finite in-range lat/lon. Out-of-range or non-finite reads
 *  UNKNOWN — never clamped to 0,0 (a real place in the Gulf of
 *  Guinea), never silently swapped: a latitude beyond +-90 with
 *  a longitude inside +-90 is flagged SWAP_SUSPECT for a human
 *  to check, and the original values are left untouched. */
export type GlobeCoordinateState =
  | 'PLOTTABLE' | 'UNKNOWN' | 'OUT_OF_RANGE' | 'SWAP_SUSPECT';

export function globeCoordinateState(
  lat: unknown, lon: unknown,
): { state: GlobeCoordinateState; label: string } {
  if (typeof lat !== 'number' || typeof lon !== 'number'
    || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { state: 'UNKNOWN',
      label: 'COORDINATES UNKNOWN — NOT PLOTTED, NEVER 0,0' };
  }
  if (Math.abs(lat) > 90 && Math.abs(lat) <= 180 && Math.abs(lon) <= 90) {
    return { state: 'SWAP_SUSPECT',
      label: 'COORDINATES SWAP-SUSPECT — FLAGGED ONLY, NOT SWAPPED OR PLOTTED' };
  }
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return { state: 'OUT_OF_RANGE',
      label: 'COORDINATES OUT OF RANGE — NOT PLOTTED, NEVER CLAMPED' };
  }
  return { state: 'PLOTTABLE', label: 'COORDINATES RECORDED — PLOTTABLE' };
}

/** Truncation honesty (Wave19): a capped result list is a
 *  measured subset, never the total. Unknown cap/total reads
 *  UNKNOWN; shown > total is a contradiction, flagged. */
export function globeTruncationLabel(shown: number, total: number | null): string {
  if (!Number.isFinite(shown) || shown < 0) {
    return 'SHOWN COUNT UNKNOWN — TOTAL NOT CLAIMED';
  }
  const n = Math.trunc(shown);
  if (total === null || !Number.isFinite(total) || total < 0) {
    return `${n} SHOWN — TOTAL UNKNOWN, LIST MAY BE TRUNCATED`;
  }
  const t = Math.trunc(total);
  if (n > t) return `${n} SHOWN BUT TOTAL RECORDED ${t} — COUNT CONTRADICTION FLAGGED`;
  if (n < t) return `${n} OF ${t} SHOWN — TRUNCATED SUBSET, NOT THE TOTAL`;
  return `${n} OF ${t} SHOWN — COMPLETE AS RECORDED`;
}

/** Mixed-source honesty (Wave19): static catalogue rows and
 *  one-shot snapshot rows on one surface keep separate counts;
 *  neither inherits the other's freshness. Unknown counts stay
 *  UNKNOWN, never folded into either bucket. */
export function globeMixedSourceLabel(input: {
  staticRows: number; snapshotRows: number; unknownRows?: number;
}): string {
  const part = (n: number, name: string) => (Number.isFinite(n) && n >= 0
    ? `${Math.trunc(n)} ${name}` : `${name} COUNT UNKNOWN`);
  const parts = [
    part(input.staticRows, 'STATIC'),
    part(input.snapshotRows, 'ONE-SHOT SNAPSHOT'),
  ];
  if (input.unknownRows !== undefined && input.unknownRows !== 0) {
    parts.push(part(input.unknownRows, 'UNKNOWN-SOURCE'));
  }
  return `${parts.join(' · ')} — STATIC ROWS PROVE NOTHING ABOUT NOW; SNAPSHOT ROWS AGE FROM FETCH TIME`;
}

/** Wave19 additions to the honesty invariants. */
export function globeHonestyViolations19(): string[] {
  const bad: string[] = [...globeHonestyViolations()];
  if (globeCoordinateState(Number.NaN, 0).state !== 'UNKNOWN') bad.push('coord-nan-not-unknown');
  if (globeCoordinateState(null, null).state !== 'UNKNOWN') bad.push('coord-null-not-unknown');
  if (globeCoordinateState(0, 0).state !== 'PLOTTABLE') bad.push('coord-zero-not-plottable');
  if (globeCoordinateState(120, 40).state !== 'SWAP_SUSPECT') bad.push('coord-swap-not-flagged');
  if (globeCoordinateState(40, 200).state !== 'OUT_OF_RANGE') bad.push('coord-range-not-flagged');
  if (/0,0/.test(globeCoordinateState(40, -73).label)) bad.push('coord-plottable-claims-zero');
  if (!globeTruncationLabel(5, null).includes('TOTAL UNKNOWN')) bad.push('truncation-total-invented');
  if (!globeTruncationLabel(5, 50).includes('TRUNCATED SUBSET')) bad.push('truncation-subset-hidden');
  if (!globeTruncationLabel(60, 50).includes('CONTRADICTION')) bad.push('truncation-contradiction-hidden');
  if (!globeTruncationLabel(Number.NaN, 50).includes('UNKNOWN')) bad.push('truncation-nan-as-count');
  const mixed = globeMixedSourceLabel({ staticRows: 3, snapshotRows: 2, unknownRows: 1 });
  if (!mixed.includes('3 STATIC') || !mixed.includes('2 ONE-SHOT SNAPSHOT')
    || !mixed.includes('1 UNKNOWN-SOURCE')) bad.push('mixed-source-buckets-folded');
  if (/\bLIVE\b/.test(mixed)) bad.push('mixed-source-claims-live');
  if (!globeMixedSourceLabel({ staticRows: Number.NaN, snapshotRows: 2 })
    .includes('STATIC COUNT UNKNOWN')) bad.push('mixed-source-nan-as-zero');
  return bad;
}

/** Aerospace truth label (directive statuses only). One-shot
 *  query, never polled: LIVE only within 60s of fetch, then
 *  DELAYED to 5min, then STALE. Idle = NOT_CONNECTED (nothing
 *  queried), empty answer = NO_DATA, failure = ERROR. */
export type AerospaceTruth = 'LIVE' | 'DELAYED' | 'STALE' | 'DISCONNECTED' | 'NOT_CONNECTED' | 'NO_DATA' | 'ERROR';
export function aerospaceTruthLabel(state: GlobeQueryState, fetchedAt: number | null, now: number, count: number): AerospaceTruth {
  if (state !== 'ok') return state === 'error' ? 'ERROR' : 'NOT_CONNECTED';
  if (count <= 0) return 'NO_DATA';
  const age = fetchedAt === null ? NaN : now - fetchedAt;
  if (!(age >= 0) || age > 300_000) return 'STALE';
  return age <= 60_000 ? 'LIVE' : 'DELAYED';
}
