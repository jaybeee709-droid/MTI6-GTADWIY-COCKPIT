// World Map / Globe data-state honesty (Wave7 lane C).
// Pure label checks + wiring asserts. No network: states are
// hand-built fixtures; UNMEASURED / NO_DATA / STATIC / SNAPSHOT
// must never be conflated and nothing unmeasured may read LIVE.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { makeChecks, installLocalStorageShim, finish, ESBUILD, WORKTREE } from './workforce-test-helpers.mjs';
import path from 'node:path';
const { check, report } = makeChecks('Globe data honesty');
installLocalStorageShim();
const bundle = (entry) => import(`data:text/javascript;base64,${Buffer.from(
  execFileSync(ESBUILD, [path.join(WORKTREE, entry), '--bundle', '--format=esm', '--platform=node'], { encoding: 'utf8' }),
).toString('base64')}`);
const h = await bundle('src/globe-data-honesty.ts');
const {
  globeQueryHeading, globeSnapshotNote, globeBaseLabel, globeStreamCatalogLine,
  globeTwitchStateLabel, globeCoverageLine, globeRowsLabel, GLOBE_DATA_LEGEND,
  globeHonestyViolations,
} = h;

// Query headings follow actual state; none claims LIVE.
check('heading: idle is UNMEASURED, error is NO_DATA, ok is SNAPSHOT',
  globeQueryHeading('PLACES', 'idle').includes('UNMEASURED')
  && globeQueryHeading('PLACES', 'error').includes('NO_DATA')
  && globeQueryHeading('PLACES', 'ok').includes('ONE-SHOT SNAPSHOT')
  && globeQueryHeading('PLACES', 'loading').includes('QUERYING'));
check('heading: no state reads LIVE',
  ['idle', 'loading', 'ok', 'error'].every((s) => !/\bLIVE\b/.test(globeQueryHeading('FLIGHTS', s))));
check('snapshot note: missing fetch time is UNKNOWN, never now',
  globeSnapshotNote(null).includes('UNKNOWN') && globeSnapshotNote(123).includes('NOT POLLED'));

// Base label from measured tiles, not menu selection.
check('base: floor is STATIC bundled',
  globeBaseLabel({ selected: 'floor', engineBase: 'FLOOR', tilesLoaded: 0, tilesFailed: 0 })
    .includes('STATIC'));
check('base: selected satellite with no tile evidence is UNMEASURED',
  globeBaseLabel({ selected: 'satellite', engineBase: 'FLOOR', tilesLoaded: 0, tilesFailed: 0 })
    .includes('UNMEASURED'));
check('base: all tiles failed says 0 loaded, floor showing',
  globeBaseLabel({ selected: 'streets', engineBase: 'FLOOR', tilesLoaded: 0, tilesFailed: 5 })
    .includes('0 TILES LOADED'));
check('base: loaded tiles carry counts + imagery date UNKNOWN, never LIVE',
  (() => {
    const label = globeBaseLabel({ selected: 'satellite', engineBase: 'RASTER', tilesLoaded: 9, tilesFailed: 2 });
    return label.includes('9 LOADED') && label.includes('2 FAILED')
      && label.includes('IMAGERY DATE UNKNOWN') && !/\bLIVE\b/.test(label);
  })());
check('base: engine unavailable claims no map',
  globeBaseLabel({ selected: 'streets', engineBase: 'ENGINE_UNAVAILABLE', tilesLoaded: 0, tilesFailed: 0 })
    .includes('NO MAP RENDERED'));

// Static catalogue + Twitch last-check labelling.
check('catalogue: count derived, static, current state not tracked',
  globeStreamCatalogLine(119, 'NOV 25, 2026').startsWith('119 ')
  && globeStreamCatalogLine(3, 'NOV 25, 2026').startsWith('3 ')
  && globeStreamCatalogLine(3, 'NOV 25, 2026').includes('STATIC'));
check('twitch: unchecked is UNMEASURED; checked is at-last-check, never NOW',
  globeTwitchStateLabel(null).includes('UNMEASURED')
  && globeTwitchStateLabel(undefined).includes('UNMEASURED')
  && globeTwitchStateLabel({ isLive: true }) === 'LIVE AT LAST CHECK'
  && globeTwitchStateLabel({ isLive: false }) === 'OFFLINE AT LAST CHECK');

// Coverage + rows keep buckets apart.
check('coverage: snapshot/unmeasured/no-data counted separately',
  (() => {
    const line = globeCoverageLine(['ok', 'ok', 'idle', 'error', 'idle']);
    return line.includes('2 SNAPSHOTS') && line.includes('2 UNMEASURED')
      && line.includes('1 NO_DATA') && line.includes('OF 5');
  })());
check('rows: idle UNMEASURED, failed NO_DATA, empty measured, held snapshot',
  globeRowsLabel('idle', 0, 'ROWS').includes('UNMEASURED')
  && globeRowsLabel('error', 0, 'ROWS').includes('NO_DATA')
  && globeRowsLabel('ok', 0, 'ROWS').includes('MEASURED EMPTY')
  && globeRowsLabel('ok', 4, 'ROWS').includes('4 ROWS'));
check('legend: four states defined', GLOBE_DATA_LEGEND.length === 4
  && GLOBE_DATA_LEGEND.join(' ').includes('UNMEASURED')
  && GLOBE_DATA_LEGEND.join(' ').includes('NO_DATA'));
check('model violations: none', globeHonestyViolations().length === 0);

// Wiring: panels/core use the helpers; old overclaims are gone.
const read = (f) => readFileSync(f, 'utf8');
const panels1 = read('src/worlds/GlobeLayerPanels-1.tsx');
const panels2 = read('src/worlds/GlobeLayerPanels-2.tsx');
const core = read('src/worlds/WorldGlobe-core.tsx');
const header = read('src/worlds/GlobeHeader.tsx');
const placeIntel = read('src/worlds/GlobePlaceIntel.tsx');
const data = read('src/worlds/WorldGlobe-data.ts');
check('wired: query panels use state headings, no LIVE QUERY left',
  panels1.includes('globeQueryHeading') && panels2.includes('globeQueryHeading')
  && !panels1.includes('LIVE QUERY') && !panels2.includes('LIVE QUERY'));
check('wired: stream count derived from catalogue, no hardcoded 119',
  panels2.includes('globeStreamCatalogLine(LIVE_STREAMS.length') && !panels2.includes('119 PUBLIC'));
check('wired: twitch/stream headers never unconditional LIVE',
  !panels2.includes('TWITCH — LIVE') && !panels2.includes('LIVE NOW</span>')
  && !placeIntel.includes('STREAM — LIVE'));
check('wired: base label measured in core; header legend + honest chip',
  core.includes('globeBaseLabel({') && header.includes('GLOBE_DATA_LEGEND')
  && !header.includes('READ-ONLY · NOT CONNECTED'));
check('wired: opportunities count derived, NO_DATA only on measured zero',
  data.includes("layer.id === 'opportunities'") && data.includes('returns zero records'));
check('hooks: success messages are SNAPSHOT (flights: directive truth labels), empties NO_DATA',
  read('src/worlds/useGlobeFlights.ts').includes('NOT_CONNECTED')
  && ['useGlobeQuakes', 'useGlobeCameras', 'useGlobePoi', 'useGlobeDisasters']
    .every((f) => read(`src/worlds/${f}.ts`).includes('SNAPSHOT'))
  && read('src/worlds/useGlobeWeather.ts').includes('SNAPSHOT — fetched once, not polled')
  && !read('src/worlds/useGlobeStreams.ts').includes('LIVE RIGHT NOW'));
check('no new provider/key/tile source introduced by this lane',
  !h.GLOBE_DATA_LEGEND.join(' ').includes('http')
  && !panels1.includes('tile.openstreetmap') && !panels2.includes('arcgisonline'));
finish(report());
