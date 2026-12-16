// Wave21 F4 ledger shadow cross-check: enforcement/gate/dual-write OFF, ops disjoint, forged status named.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const L = await loadBundled('src/ledger-crosscheck-w21.ts','w21-ledger');
const C = await loadBundled('src/work-ledger-client.ts','w21-ledger-client');
const {check,report}=makeChecks('wave21-ledger-crosscheck');
const status=C.createWorkLedgerReadClient({}).status();
const c=L.crosscheckLedgerStatus(status);
console.log('crosscheck:',JSON.stringify(c));
check('shadow mode, all OFF',c.mode==='SHADOW_READ_ONLY_PREP'&&c.enforcement===false&&c.gate===false&&c.dualWrite===false);
check('read/write ops disjoint',c.opsDisjoint===true&&c.readOps.length>0&&c.writeOpsRefused.length>0);
check('not configured by default, runtime held flag only',c.configured===false&&c.runtime==='HELD_FLAG_ONLY');
check('violations empty on own status',L.ledgerCrosscheckViolations(status).length===0,L.ledgerCrosscheckViolations(status).join(','));
check('forged enforcement status flagged',L.ledgerCrosscheckViolations({...status,enforcement:true,dualWrite:true,readOps:['get','create']}).length>=2);
check('endpoint https ok, http/fragment refused',!!C.validateLedgerEndpoint('https://cp.example.test/')&&C.validateLedgerEndpoint('http://cp.example.test/')===null&&C.validateLedgerEndpoint('https://cp.example.test/#x')===null);
check('write ops refused list pinned',C.LEDGER_WRITE_OPS_REFUSED.join()=== 'create,update,transition,mark-starved,export');
finish(report());
