/* Wave86: Browser shadow record completeness. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave86-browser-shadow-record-completeness.ts', 'w86');
const { check, report } = makeChecks('Wave86 browser shadow record completeness');
const c=M.wave86Census([
 {decision:'WOULD_ALLOW',reason:'public',targetClass:'docs'},
 {decision:'WOULD_DENY',reason:'login',targetClass:'account'}]);
check('shadow partition exact complete',c.partition.WOULD_ALLOW===1&&c.partition.WOULD_DENY===1&&c.partitionExact&&c.completeRecords===2&&c.defects.length===0);
const bad=M.wave86Census([{decision:'ALLOW',allowed:true,liveFetchClaimed:true,signInClaimed:true,clickClaimed:true,submitClaimed:true}]);
check('live claims defected, allowedTrue counted',bad.allowedTrue===1&&bad.defects.length===7&&bad.liveFetch==='NOT_PERFORMED_SHADOW_ONLY');
check('empty NO_INPUT',M.wave86Census().state==='NO_INPUT_SUPPLIED');
check('violations clean honest, tampered caught',
  M.wave86Violations(M.wave86Census()).length === 0
  && M.wave86Violations({ ...M.wave86Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave86Census().execution === 'DISABLED' && M.wave86Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave86-browser-shadow-record-completeness.ts', 'utf8')));
report();
