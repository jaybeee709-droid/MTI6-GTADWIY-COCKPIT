/* Wave57 mobile/Crypto/WorldMap census. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave57-mobile-crypto-worldmap-census');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave57-mobile-crypto-worldmap-census.ts', 'w57');
const D = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w57-enc-data');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w57-enc-x');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w57-kg');
const cells = C.gateMatrix();
const crosscheck = {
  encyclopediaRows: D.ENCYCLOPEDIA_INDEX,
  encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS,
  gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))],
  gateDomains: [...new Set(cells.map((x) => x.domain))],
  gateFlags: C.gateMatrixCensus(),
};
const v = m.wave57Census({ crosscheck });
check('mobile parity 25/25 structure, MEASURED_LIVE 0, device UNMEASURED, restart blocked',
  v.mobile.parity === '25/25' && v.mobile.measuredLive === 0
  && v.mobile.deviceProof === 'UNMEASURED'
  && v.mobile.restartClaim.includes('BLOCKED_UNMEASURED')
  && v.mobile.galaxyPrepViolations === 0);
check('crypto 58 partition exact, DISABLED 58/58, Wave51 agrees on supplied input',
  v.crypto.total === 58 && v.crypto.complete + v.crypto.withGaps === 58
  && v.crypto.executionDisabled === 58 && v.crypto.wave51Agrees === true
  && v.crypto.wave51State === 'MEASURED_FROM_SUPPLIED_INPUT');
check('absent crosscheck input: agreement UNMEASURED null, never assumed',
  (() => { const a = m.wave57Census(); return a.crypto.wave51Agrees === null
    && a.crypto.wave51State === 'UNMEASURED_NO_INPUT_SUPPLIED'; })());
check('worldmap absent input null NO_INPUT_SUPPLIED, route globe, none live',
  v.worldMap.state === 'NO_INPUT_SUPPLIED' && v.worldMap.rowsTotal === null
  && v.worldMap.routeId === 'globe' && v.worldMap.noneLive === true);
const supplied = m.wave57Census({ crosscheck, nowMs: 100_000_000, layers: [], rows: [
  { lat: 40.7, lon: -74.0, source: 'STATIC' },
  { lat: null, lon: null, source: 'SNAPSHOT' },
] });
check('worldmap supplied rows measured, totals per surface, no grand total',
  supplied.worldMap.rowsTotal === 2 && supplied.totalsBySurface.worldmap === 2
  && !('grandTotal' in supplied) && supplied.violations.length === 0,
  supplied.violations.join(','));
check('violations empty, DISABLED, no fetch, doc honest',
  v.violations.length === 0 && v.execution === 'DISABLED' && v.canExecute === false
  && fetchCalls === 0
  && read('docs/WAVE57-MOBILE-CRYPTO-WORLDMAP-CENSUS-2026-12-16.md').includes('e95dee7'),
  v.violations.join(','));
finish(report());
