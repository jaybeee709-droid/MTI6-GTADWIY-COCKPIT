// Wave30 knowledge gate: GatePass lifecycle (probe in test, never prod src) + importer evasion spellings. F2-OPEN-1 OPEN flag only, execution DISABLED.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const K = await loadBundled('src/knowledge-gate-crosscheck-w30.ts','w30-kg');
const B = await loadBundled('src/knowledge-bypass-surface.ts','w30-kg-bypass');
const G = await loadBundled('src/knowledge-gate-boundary.ts','w30-kg-boundary');
const {check,report}=makeChecks('wave30-knowledge-gate-hardening');
const now=1_700_000_000_000;
const verdict=(v,id='v-1')=>({verdictId:id,verdict:v});
const throws=(fn)=>{try{fn();return false;}catch{return true;}};
const p1=G.issueGatePass(verdict('ALLOW'),'encyclopedia','READ',now);
check('ALLOW issues, single-use, replay refused despite used=false',
  G.requireGatePass(p1,'encyclopedia','READ',now+1)===true &&
  G.requireGatePass(p1,'encyclopedia','READ',now+2)===false && p1.used===false);
const p2=G.issueGatePass(verdict('WOULD-DENY','v-2'),'encyclopedia','READ',now);
check('WOULD-DENY issues; wrong-domain presentation burns pass',
  G.requireGatePass(p2,'crypto','READ',now+1)===false &&
  G.requireGatePass(p2,'encyclopedia','READ',now+2)===false);
check('DENY/malformed refused at issue',
  throws(()=>G.issueGatePass(verdict('DENY'),'encyclopedia','READ',now)) &&
  throws(()=>G.issueGatePass(verdict('ALLOW',' padded '),'encyclopedia','READ',now)) &&
  throws(()=>G.issueGatePass(verdict('ALLOW'),' encyclopedia','READ',now)) &&
  throws(()=>G.issueGatePass(verdict('ALLOW'),'encyclopedia','READ',Number.NaN)) &&
  throws(()=>G.issueGatePass(null,'encyclopedia','READ',now)));
const p3=G.issueGatePass(verdict('ALLOW','v-3'),'encyclopedia','READ',now);
const p4=G.issueGatePass(verdict('ALLOW','v-4'),'encyclopedia','READ',now);
const p5=G.issueGatePass(verdict('ALLOW','v-5'),'encyclopedia','READ',now);
check('expired + future refused, TTL 5000',
  G.requireGatePass(p3,'encyclopedia','READ',now+G.GATE_PASS_TTL_MS+1)===false &&
  G.requireGatePass(p4,'encyclopedia','READ',now-1)===false && G.GATE_PASS_TTL_MS===5000);
check('forged + copied refused, pass frozen',
  G.requireGatePass({verdictId:'v-x',domain:'encyclopedia',verb:'READ',issuedAtMs:now,used:false},'encyclopedia','READ',now)===false &&
  G.requireGatePass({...p5},'encyclopedia','READ',now)===false && Object.isFrozen(p5));
check('withGatePass never runs without a pass',G.withGatePass(null,'encyclopedia','READ',now,()=>'ran').ok===false);
const e=K.probeImporterEvasion(); console.log('evasion:',JSON.stringify(e));
check('all remainder spellings classify remainder',e.remainderSpellingsClassified===9);
check('all workforce spellings refused unpinned-workforce',e.workforceSpellingsRefused===6);
check('gated-home spellings classify gated-home',e.gatedHomeSpellingsClassified===3);
check('F2 OPEN, enforcement OFF, no gated census query',e.f2State==='OPEN'&&e.enforcement==='OFF'&&e.gatedCensusQueryExists===false);
check('normalize resolves dotdot lexically',B.normalizeImporterPath('src/a/../../etc/passwd')==='etc/passwd'&&B.normalizeImporterPath('././src//x.ts')==='src/x.ts');
check('violations empty',K.knowledgeGateW30Violations().length===0,K.knowledgeGateW30Violations().join(','));
finish(report());
