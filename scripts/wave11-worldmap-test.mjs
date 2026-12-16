// Wave11 lane B — World Map/Globe honesty depth (2026-12-15).
// Malformed counts are UNKNOWN/UNMEASURED, never 0 or NaN text;
// snapshot age buckets never claim live. No new tiles/provider.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const G = await loadBundled('src/globe-data-honesty.ts', 'w11-globe-honesty');
const { check, report } = makeChecks('wave11-worldmap');

check('honesty violations empty', G.globeHonestyViolations().length === 0,
  G.globeHonestyViolations().join(','));
check('NaN rows UNKNOWN not measured-empty',
  G.globeRowsLabel('ok', NaN, 'ROWS').includes('UNKNOWN'));
check('Infinity rows UNKNOWN', G.globeRowsLabel('ok', Infinity, 'ROWS').includes('UNKNOWN'));
check('negative rows UNKNOWN', G.globeRowsLabel('ok', -3, 'ROWS').includes('UNKNOWN'));
check('measured empty still NO_DATA 0',
  G.globeRowsLabel('ok', 0, 'ROWS') === 'NO_DATA — MEASURED EMPTY (0 ROWS)');
check('fractional rows truncated', G.globeRowsLabel('ok', 4.9, 'ROWS').startsWith('4 '));
check('idle rows UNMEASURED even with rows held',
  G.globeRowsLabel('idle', 99, 'ROWS').includes('UNMEASURED'));
check('NaN catalog count UNKNOWN, no NaN text',
  G.globeStreamCatalogLine(NaN, 'X').includes('UNKNOWN')
  && !G.globeStreamCatalogLine(NaN, 'X').includes('NaN'));
check('catalog count derived', G.globeStreamCatalogLine(12, 'NOV 25, 2026').startsWith('12 '));
check('unknown coverage state own bucket',
  G.globeCoverageLine(['ok', 'bogus']).includes('1 UNKNOWN STATE')
  && G.globeCoverageLine(['ok', 'bogus']).includes('OF 2'));
check('coverage buckets exact',
  G.globeCoverageLine(['ok', 'idle', 'error', 'loading'])
    .includes('1 SNAPSHOT') && G.globeCoverageLine(['ok', 'idle', 'error', 'loading'])
    .includes('1 QUERYING'));
check('NaN tiles UNMEASURED, no NaN text', (() => {
  const l = G.globeBaseLabel({ selected: 'satellite', engineBase: 'RASTER',
    tilesLoaded: NaN, tilesFailed: NaN });
  return l.includes('UNMEASURED') && !l.includes('NaN');
})());
check('Infinity tiles not a count', (() => {
  const l = G.globeBaseLabel({ selected: 'streets', engineBase: 'RASTER',
    tilesLoaded: Infinity, tilesFailed: 0 });
  return !l.includes('Infinity') && l.includes('UNMEASURED');
})());
check('loaded tiles imagery date UNKNOWN, never live', (() => {
  const l = G.globeBaseLabel({ selected: 'satellite', engineBase: 'RASTER',
    tilesLoaded: 5, tilesFailed: 0 });
  return l.includes('IMAGERY DATE UNKNOWN') && !/\bLIVE\b/.test(l);
})());
const now = 1_000_000_000;
check('age null UNKNOWN', G.globeSnapshotAge(null, now).bucket === 'UNKNOWN'
  && G.globeSnapshotAge(null, now).ageMs === null);
check('age future UNKNOWN (clock skew != freshness)',
  G.globeSnapshotAge(now + 60000, now).bucket === 'UNKNOWN');
check('age NaN UNKNOWN', G.globeSnapshotAge(NaN, now).bucket === 'UNKNOWN'
  && G.globeSnapshotAge(now, NaN).bucket === 'UNKNOWN');
check('age recent bucket', G.globeSnapshotAge(now - 60000, now).bucket === 'RECENT_SNAPSHOT');
check('age aging bucket', G.globeSnapshotAge(now - 30 * 60000, now).bucket === 'AGING_SNAPSHOT');
check('age stale bucket', G.globeSnapshotAge(now - 5 * 3600000, now).bucket === 'STALE_SNAPSHOT');
check('age labels never LIVE',
  [0, 60000, 3600000, 86400000].every((d) => !/\bLIVE\b/.test(G.globeSnapshotAge(now - d, now).label)));
check('age exact ageMs', G.globeSnapshotAge(now - 123456, now).ageMs === 123456);
check('headings never LIVE',
  ['idle', 'loading', 'ok', 'error'].every((s) => !/\bLIVE\b/.test(G.globeQueryHeading('X', s))));
check('legend keeps four states distinct', G.GLOBE_DATA_LEGEND.length === 4
  && G.GLOBE_DATA_LEGEND.some((l) => l.startsWith('UNMEASURED'))
  && G.GLOBE_DATA_LEGEND.some((l) => l.startsWith('NO_DATA')));
check('no fetch/provider/tile URL introduced in honesty module', (() => {
  const src = readFileSync('src/globe-data-honesty.ts', 'utf8');
  return !/fetch\(|https?:\/\/|tile\.|apiKey/i.test(src);
})());

finish(report());
