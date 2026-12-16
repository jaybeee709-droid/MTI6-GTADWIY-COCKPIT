/* Wave85: MoneyRadar provenance quarantine. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave85-moneyradar-provenance-quarantine.ts', 'w85');
const { check, report } = makeChecks('Wave85 moneyradar provenance quarantine');
const c=M.wave85Census({nowMs:10000,windowMs:2000,candidates:[
 {id:'a',source:'scan',scannedAtMs:9000,stage:'PREPARED'},
 {id:'b',source:'scan',scannedAtMs:1000,stage:'PREPARED'},
 {id:'c',stage:'PREPARED'}]});
check('fresh/stale/unknown distinct, measured 2',c.freshness.FRESH_MEASURED===1&&c.freshness.STALE_MEASURED===1&&c.freshness.UNKNOWN_NO_SCAN_TIME===1&&c.measuredReads===2);
const bad=M.wave85Census({candidates:[{id:'x',stage:'EXECUTED',returnFigure:12,apyFigure:5}]});
check('figures quarantined, past-cap+provenance defects',bad.quarantinedFigures===2&&bad.defects.length===3&&bad.cap==='PREPARED');
check('empty NO_INPUT',M.wave85Census().state==='NO_INPUT_SUPPLIED');
check('violations clean honest, tampered caught',
  M.wave85Violations(M.wave85Census()).length === 0
  && M.wave85Violations({ ...M.wave85Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave85Census().execution === 'DISABLED' && M.wave85Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave85-moneyradar-provenance-quarantine.ts', 'utf8')));
report();
