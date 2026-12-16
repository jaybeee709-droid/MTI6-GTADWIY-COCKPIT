// Wave30 settings: 120-combo supported/persisted matrix, contradictions named, ACTIVE only when supported+held, locks never conflated.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const S = await loadBundled('src/settings-crosscheck-w30.ts','w30-set');
const L = await loadBundled('src/screen-lock.ts','w30-set-lock');
const {check,report}=makeChecks('wave30-settings-contradiction');
const c=S.crosscheckSettingsW30(); console.log('census:',JSON.stringify(c));
check('120 combos partition',c.combos===120&&c.consistent+c.contradictory===120);
check('contradictions measured nonzero',c.contradictory>0);
check('ACTIVE claims only consistent supported-held',c.activeClaims===c.activeClaimsConsistent&&c.activeClaims>0,`${c.activeClaims}/${c.activeClaimsConsistent}`);
check('owner line invariant + distinction present',c.ownerLinesInvariant&&c.distinctionAlwaysPresent);
check('unsupported ACTIVE text UNKNOWN never ACTIVE',(()=>{const t=L.wakeLockStateText({state:'ACTIVE',reason:null,screenLockOn:false,supported:false});return t.includes('UNKNOWN')&&!t.includes('Wake lock: ACTIVE');})());
check('supported ACTIVE text still ACTIVE',L.wakeLockStateText({state:'ACTIVE',reason:null,screenLockOn:false,supported:true}).includes('Wake lock: ACTIVE'));
check('contradiction shapes named',S.screenSnapshotContradictions({screenLockOn:false,preferenceKnown:false,preferencePersisted:true,supported:false,state:'REQUESTING',reason:'x'}).length>=3);
check('violations empty',S.settingsW30Violations().length===0,S.settingsW30Violations().join(','));
finish(report());
