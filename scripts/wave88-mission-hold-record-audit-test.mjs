/* Wave88: Mission HOLD record audit. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave88-mission-hold-record-audit.ts', 'w88');
const { check, report } = makeChecks('Wave88 mission hold record audit');
const c=M.wave88Census({missions:[{id:'m1',state:'RECORDED'},{id:'m2',state:'PREPARED',tribeSeat:'Manasseh'}]});
check('recorded only, seat FLAG_ONLY',c.recordedOnly===2&&c.holdContradictions===0&&c.flagOnly.length===1&&c.defects.length===0);
const bad=M.wave88Census({dispatchClaimed:'LIVE',runtimeClaimedActive:true,missions:[{id:'m3',state:'DISPATCHED'},{id:'m4',state:'RUNNING'}]});
check('hold contradictions defected',bad.holdContradictions===2&&bad.defects.length===4&&bad.dispatch==='HOLD_WF_1A_3');
check('empty NO_INPUT runtime off',M.wave88Census().state==='NO_INPUT_SUPPLIED'&&M.wave88Census().runtimeActivation==='NOT_ACTIVATED');
check('violations clean honest, tampered caught',
  M.wave88Violations(M.wave88Census()).length === 0
  && M.wave88Violations({ ...M.wave88Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave88Census().execution === 'DISABLED' && M.wave88Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave88-mission-hold-record-audit.ts', 'utf8')));
report();
