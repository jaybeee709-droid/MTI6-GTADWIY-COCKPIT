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
  const loaded = Math.max(0, Math.trunc(input.tilesLoaded));
  const failed = Math.max(0, Math.trunc(input.tilesFailed));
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
  const parts = [
    `${snapshots} SNAPSHOT${snapshots === 1 ? '' : 'S'} HELD`,
    `${unmeasured} UNMEASURED (NOT QUERIED)`,
    `${failed} NO_DATA (QUERY FAILED)`,
  ];
  if (querying > 0) parts.push(`${querying} QUERYING`);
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
      return rows > 0
        ? `${rows} ${noun} (ONE-SHOT SNAPSHOT)`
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
  const coverage = globeCoverageLine(['ok', 'idle', 'error']);
  if (!coverage.includes('1 SNAPSHOT') || !coverage.includes('1 UNMEASURED') || !coverage.includes('1 NO_DATA')) {
    bad.push('coverage-buckets-conflated');
  }
  return bad;
}
