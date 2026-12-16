/* Wave90: Workforce truth rollup. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave90-workforce-truth-rollup.ts', 'w90');
const { check, report } = makeChecks('Wave90 workforce truth rollup');
const c=M.wave90Census({presenters:58,angelsApproved:7,tribeSeats:12,
 laneVerdicts:{w84:'GREEN_MEASURED',w85:'GREEN_MEASURED',w86:'DEFECTS_PRESENT'}});
check('presenters/angels/seats, missing lanes UNMEASURED',c.presenters===58&&c.presentersLive===false&&c.angelsApproved===7&&c.lanePartition.UNMEASURED===3&&c.workersActive==='UNMEASURED');
const bad=M.wave90Census({presentersClaimedLive:true,angelsClaimedActive:true,workersClaimedActive:40});
check('live claims defected, workers UNMEASURED',bad.defects.length===3&&bad.workersActive==='UNMEASURED');
check('heartbeat census measures workers',M.wave90Census({workersClaimedActive:3,heartbeatCensusFresh:true}).workersActive===3);
check('empty NO_INPUT',M.wave90Census().state==='NO_INPUT_SUPPLIED');
check('violations clean honest, tampered caught',
  M.wave90Violations(M.wave90Census()).length === 0
  && M.wave90Violations({ ...M.wave90Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave90Census().execution === 'DISABLED' && M.wave90Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave90-workforce-truth-rollup.ts', 'utf8')));
report();
