// Wave78 WorldMap: absent null vs measured zero, partitions exact,
// swap/unknown flagged never plotted, none live, route globe.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave78-worldmap-depth-honesty');
const m = await loadBundled('src/wave78-worldmap-depth-honesty.ts', 'w78');
const rows = [
  { lat: 40.7, lon: -74.0, source: 'STATIC' },
  { lat: 120, lon: 40, source: 'SNAPSHOT' },
  { lat: null, lon: null, source: 'mystery' },
  { lat: 40, lon: 200, source: 'STATIC' },
];
const c = m.crosscheckWave78({ layers: [], rows, nowMs: 100_000_000 }); console.log('wave78:', c.label);
check('violations empty supplied', m.wave78Violations({ layers: [], rows, nowMs: 100_000_000 }).length === 0, m.wave78Violations({ layers: [], rows }).join(','));
check('partitions exact, plottable PLOTTABLE only', c.partitions.coordinateExact && c.partitions.sourceExact && c.partitions.layerExact && c.partitions.plottableExact && c.rowsTotal === 4 && c.plottable === 1);
check('swap flagged, unknown never 0,0, out-of-range distinct', c.swapSuspectFlagged === 1 && c.unknownCoordinates === 1 && c.outOfRange === 1 && c.flags.some((f) => f.includes('SWAP_SUSPECT')) && c.flags.some((f) => f.includes('never 0,0')));
check('absent input null UNMEASURED, never zero', (() => { const a = m.crosscheckWave78(); return a.state === 'NO_INPUT_SUPPLIED' && a.rowsTotal === null && a.layersTotal === null && a.measuredZero === false && a.partitions.coordinateExact === null; })());
check('supplied empty is measured zero, distinct from absent', (() => { const z = m.crosscheckWave78({ layers: [], rows: [] }); return z.state === 'MEASURED_FROM_SUPPLIED_INPUT' && z.rowsTotal === 0 && z.measuredZero === true && z.label.includes('measured zero'); })());
check('none live, notLive=layers+rows, route globe', c.noneLive === true && c.notLive === 4 && c.routeId === 'globe');
check('envelope DISABLED/NOT_ACTIVATED, zero fetch, deterministic', c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0 && JSON.stringify(m.crosscheckWave78({ layers: [], rows, nowMs: 100_000_000 })) === JSON.stringify(c));
check('doc records base + measured zero + DISABLED', (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE78-WORLDMAP-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('measured zero') && d.includes('Execution **DISABLED**'); })());
finish(report());
