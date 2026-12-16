// Wave15 lane D — Knowledge gate profile/denial-axis census.
// F2-OPEN-1 flag only OPEN; Manasseh flag only; execution DISABLED.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('packages/knowledge-data/src/knowledge-gate-depth15.ts', 'w15-knowledge');
const K = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w15-knowledge-base');
const { check, report } = makeChecks('wave15-knowledge-gate');
const c = M.gateProfileCensus();
console.log('gate profile:', JSON.stringify({actors:c.actors,domains:c.domains,cells:c.cells,denied:c.deniedTotal,byAxis:c.deniedByAxis}));
check('16x7=112', c.actors===16 && c.domains===7 && c.cells===112);
check('denied axis partition', Object.values(c.deniedByAxis).reduce((n,x)=>n+x,0)===c.deniedTotal);
check('actor profiles sum to domains', Object.values(c.byActor).every(v=>Object.values(v).reduce((n,x)=>n+x,0)===7));
check('domain profiles sum to actors', Object.values(c.byDomain).every(v=>Object.values(v).reduce((n,x)=>n+x,0)===16));
check('financialExecution DENIED 16/16', c.financialExecutionDenied===16);
check('settings NOT_REGISTERED 16/16', c.settingsNotRegistered===16);
check('F2-OPEN-1 flagged OPEN only', c.f2Open1.id==='F2-OPEN-1' && c.f2Open1.status==='OPEN');
check('Manasseh flag only', /Flag only/.test(c.manassehFlag.note));
check('execution DISABLED', c.execution==='DISABLED');
check('violations empty (incl hostile rows)', M.gateProfileViolations().length===0, M.gateProfileViolations().join(','));
check('wave11 matrix violations still empty', K.gateMatrixViolations().length===0);
finish(report());
