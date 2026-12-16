// Wave31 F4 shadow: endpoint matrix, chain consistency via injected transport, enforcement/gate/dual-write OFF, global fetch tripwire 0.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls=0; globalThis.fetch=()=>{fetchCalls+=1;throw new Error('TRIPWIRE live fetch');};
const L = await loadBundled('src/ledger-crosscheck-w31.ts','w31-ledger');
const {check,report}=makeChecks('wave31-ledger-shadow');
const m=L.endpointMatrix(); console.log('endpoints:',JSON.stringify(m));
check('endpoint accepted shapes',m.accepted===m.acceptedTotal&&m.acceptedTotal===4);
check('endpoint refused shapes incl secret path',m.refused===m.refusedTotal&&m.refusedTotal===8,`${m.refused}/${m.refusedTotal}`);
const probe=await L.probeChainConsistency(); console.log('probe:',JSON.stringify(probe));
check('honest LEGACY ok, not frozen, not VALID',probe.honestLegacyOk===true);
check('empty-upgraded VALID refused',probe.emptyUpgradedToValidRefused===true);
check('legacy>checked refused',probe.legacyOverCheckedRefused===true);
check('TAMPERED without bad row refused',probe.tamperedWithoutBadRowRefused===true);
check('clean with bad row refused',probe.cleanWithBadRowRefused===true);
check('enforcement/gate/dual-write OFF, Runtime held flag',probe.enforcement===false&&probe.gate===false&&probe.dualWrite===false&&probe.runtime==='HELD_FLAG_ONLY');
check('violations empty', (await L.ledgerW31Violations()).length===0,(await L.ledgerW31Violations()).join(','));
check('fetch tripwire exactly 0',fetchCalls===0);
finish(report());
