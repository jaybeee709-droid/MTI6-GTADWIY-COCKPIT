/* Wave84: Wallet read-only provenance. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave84-wallet-readonly-provenance.ts', 'w84');
const { check, report } = makeChecks('Wave84 wallet read-only provenance');
const ok=M.wave84Census({addressSupplied:true,readSource:'public-read',readAtMs:1000,chainId:1,balanceMeasured:true});
check('complete chain measured supplied',ok.chainComplete&&ok.amount==='MEASURED_SUPPLIED'&&ok.defects.length===0);
const bad=M.wave84Census({addressSupplied:false,balanceMeasured:true,signClaimed:true,submitClaimed:true,executeClaimed:true,totalClaimed:true});
check('incomplete chain NO_DATA, 5 defects',bad.amount==='NO_DATA'&&bad.defects.length===5&&bad.total===null&&bad.addressInvented===false);
check('empty NO_INPUT NO_DATA',M.wave84Census().state==='NO_INPUT_SUPPLIED'&&M.wave84Census().amount==='NO_DATA');
check('violations clean honest, tampered caught',
  M.wave84Violations(M.wave84Census()).length === 0
  && M.wave84Violations({ ...M.wave84Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave84Census().execution === 'DISABLED' && M.wave84Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave84-wallet-readonly-provenance.ts', 'utf8')));
report();
