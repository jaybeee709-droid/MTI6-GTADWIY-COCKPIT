// Wave 43 — mobile/Crypto/WorldMap cross-surface depth.
// Pins: parity 25/25 structure not depth, MEASURED_LIVE 0,
// device proof UNMEASURED, Crypto 58 partitions, World Map
// partitions with none live, absent input never zero.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave43-mobile-crypto-worldmap-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave43-mobile-crypto-worldmap-depth.ts', 'w43');

const v = m.wave43Verdict();
check('mobile: parity 25/25, honesty partition 25, MEASURED_LIVE 0, device UNMEASURED',
  v.mobile.sectionsTotal === 25 && v.mobile.parity === '25/25'
  && v.mobile.parityMaintained === true && v.mobile.honestyTotal === 25
  && v.mobile.measuredLive === 0 && v.mobile.deviceProof === 'UNMEASURED'
  && v.mobile.defects.length === 0);
check('crypto: 58 total, gap partition exact, check cells 348, execution disabled 58',
  v.crypto.total === 58 && v.crypto.complete + v.crypto.withGaps === 58
  && v.crypto.checkCells === 348 && v.crypto.executionDisabled === 58
  && v.crypto.categories > 0);
check('worldmap absent input: NO_INPUT_SUPPLIED with nulls, never zero census',
  v.worldMap.state === 'NO_INPUT_SUPPLIED' && v.worldMap.rowsTotal === null
  && v.worldMap.plottable === null && v.worldMap.noneLive === true);
const supplied = m.wave43Verdict({
  nowMs: 100_000_000,
  layers: [],
  rows: [
    { lat: 40.7, lon: -74.0, source: 'STATIC' },
    { lat: null, lon: null, source: 'SNAPSHOT' },
    { lat: 999, lon: 0, source: 'MYSTERY' },
    { lat: -74.0, lon: 40.7, source: 'STATIC' },
  ],
});
check('worldmap supplied rows partition exactly once, plottable subset, none live',
  supplied.worldMap.state === 'MEASURED_FROM_SUPPLIED_INPUT'
  && supplied.worldMap.rowsTotal === 4
  && supplied.worldMap.plottable <= 4
  && supplied.worldMap.unknownCoordinates >= 1
  && supplied.worldMap.noneLive === true
  && supplied.violations.length === 0, supplied.violations.join(','));
check('combined violations empty at base', v.violations.length === 0, v.violations.join(','));
check('execution DISABLED, canExecute false, wallet CAN_EXECUTE false, no fetch',
  v.execution === 'DISABLED' && v.canExecute === false
  && m.WAVE43_EXECUTION === 'DISABLED'
  && read('src/wallet-pipeline.ts').includes('export const CAN_EXECUTE = false as const')
  && !/from 'node:|fetch\(|process\.env/.test(read('src/wave43-mobile-crypto-worldmap-depth.ts'))
  && fetchCalls === 0);
const doc = read('docs/WAVE43-MOBILE-CRYPTO-WORLDMAP-DEPTH-2026-12-16.md');
check('doc: base, DISABLED, parity, UNMEASURED device proof, none live named',
  doc.includes('3f35e5f') && doc.includes('Execution **DISABLED**')
  && doc.includes('25/25') && doc.includes('UNMEASURED')
  && doc.includes('none is live'));
finish(report());
