/* Wave87: F4 shadow attestation chain. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/wave87-f4-shadow-attestation-chain.ts', 'w87');
const { check, report } = makeChecks('Wave87 f4 shadow attestation chain');
const c=M.wave87Census({authenticated:true,records:[
 {id:'r1',attested:true,prevLink:'GENESIS'},{id:'r2',attested:true,prevLink:'r1'},{id:'r3',attested:false,prevLink:'r2'}]});
check('chain intact, unattested UNVERIFIED',c.attestedVerified===2&&c.unverified===1&&c.chainIntactThrough===2&&c.defects.length===0);
const bad=M.wave87Census({authenticated:false,enforcementClaimed:true,gateClaimed:true,dualWriteClaimed:true,records:[
 {id:'r1',attested:true},{id:'r2',attested:true,prevLink:'WRONG'},{id:'r3',attested:true,prevLink:'r2',secretShaped:true}]});
check('unauth never verified, switches+secret defected',bad.attestedVerified===0&&bad.secretShapedRefused===1&&bad.defects.length===7);
check('empty NO_INPUT switches off',M.wave87Census().state==='NO_INPUT_SUPPLIED'&&M.wave87Census().enforcement===false);
check('violations clean honest, tampered caught',
  M.wave87Violations(M.wave87Census()).length === 0
  && M.wave87Violations({ ...M.wave87Census(), execution: 'ENABLED' }).includes('execution-not-disabled'));
check('execution DISABLED, source fetches/signs/spends nothing',
  M.wave87Census().execution === 'DISABLED' && M.wave87Census().canExecute === false
  && !/fetch\(|WebSocket|sendTransaction|signMessage/.test(readFileSync('src/wave87-f4-shadow-attestation-chain.ts', 'utf8')));
report();
