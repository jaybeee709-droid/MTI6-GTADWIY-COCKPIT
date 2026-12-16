/* Wave29 World Map honesty: layer freshness census (Wave15)
 * joined with coordinate/source row census (Wave19 rules).
 * UNKNOWN never 0,0, swap-suspect flagged only, none live. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/globe-honesty-depth29.ts', 'globe-depth29');
const { check, report } = makeChecks('Wave29 world-map honesty');
const now = 1_000_000_000;
const layers = [
  { state: 'idle', rows: 99, fetchedAt: now },
  { state: 'ok', rows: 3, fetchedAt: now - 60_000 },
  { state: 'ok', rows: 0, fetchedAt: now },
  { state: 'error', rows: 5, fetchedAt: now },
  { state: 'bogus', rows: 3, fetchedAt: now },
];
const rows = [
  { lat: 40.7, lon: -74, source: 'SNAPSHOT' },
  { lat: 0, lon: 0, source: 'STATIC' },
  { lat: 120, lon: 40, source: 'SNAPSHOT' },
  { lat: 40, lon: 200, source: 'STATIC' },
  { lat: Number.NaN, lon: 0, source: 'SNAPSHOT' },
  { lat: null, lon: null, source: 'mystery' },
];
const c = M.globeDepth29Census(layers, rows, now);

check('violations empty (Wave15 + Wave19 invariants carried)',
  M.globeHonestyDepth29Violations().length === 0);
check('layer partition sums to total, idle stays UNMEASURED not NO_DATA',
  Object.values(c.layersByBucket).reduce((n, x) => n + x, 0) === layers.length
  && c.layersByBucket.UNMEASURED === 1
  && c.layersByBucket.MEASURED_EMPTY === 1
  && c.layersByBucket.UNKNOWN_STATE === 1);
check('coordinate partition: 2 plottable (incl. real 0,0), swap flagged, unknown named',
  c.plottable === 2 && c.rowsByCoordinate.SWAP_SUSPECT === 1
  && c.rowsByCoordinate.OUT_OF_RANGE === 1
  && c.rowsByCoordinate.UNKNOWN === 2
  && Object.values(c.rowsByCoordinate).reduce((n, x) => n + x, 0) === rows.length);
check('source partition: static/snapshot/unknown separate, never folded',
  c.rowsBySource.STATIC === 2 && c.rowsBySource.SNAPSHOT === 3
  && c.rowsBySource.UNKNOWN === 1);
check('none live: notLive covers every layer+row, line says NONE IS LIVE',
  c.notLive === layers.length + rows.length
  && M.globeDepth29Line(c).includes('NONE IS LIVE')
  && c.note.includes('never 0,0'));
check('empty census honest zero layers/rows, no overclaim',
  (() => { const e = M.globeDepth29Census([], [], now);
    return e.layersTotal === 0 && e.rowsTotal === 0 && e.plottable === 0
      && M.globeDepth29Line(e).includes('0 LAYERS'); })());
check('source adds no fetch/tile/provider/polling',
  !/fetch\(|setInterval|WebSocket|tile/i.test(
    readFileSync('src/globe-honesty-depth29.ts', 'utf8').replace(/no tiles[^\n]*/i, '')));
report();
