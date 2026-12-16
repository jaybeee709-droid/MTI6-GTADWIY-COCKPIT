/* Wave89: BotMemory Search phase gates. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave89-botmemory-search-phase-gates.ts', 'w89');
const { check, report } = makeChecks('Wave89 botmemory search phase gates');
const c=M.wave89Census({memory:[{id:'e1',source:'ledger',retentionClass:'durable'}],
 search:[{phase:1,gated:false,liveClaimed:true,measuredEvidence:true},{phase:2,gated:true,liveClaimed:false}]});
check('provenance complete, phase2 gated',c.provenanceComplete===1&&c.searchPhases[0].state==='LIVE_MEASURED'&&c.searchPhases[1].state==='NOT_CONNECTED_GATED'&&c.defects.length===0);
const bad=M.wave89Census({recallLiveClaimed:true,memory:[{id:'e2'}],
 search:[{phase:3,gated:true,liveClaimed:true}]});
check('recall+phase3 live defected',bad.provenanceIncomplete===1&&bad.defects.length===4&&bad.recall==='NOT_CONNECTED_GATED');
check('empty NO_INPUT',M.wave89Census().state==='NO_INPUT_SUPPLIED');
check('violations clean honest, tampered caught',
  M.wave89Violations(M.wave89Census()).length === 0
  && M.wave89Violations({ ...M.wave89Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave89Census().execution === 'DISABLED' && M.wave89Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave89-botmemory-search-phase-gates.ts', 'utf8')));
report();
