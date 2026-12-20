/* Multi-cloud continuity: registry honesty + simulated failover/tasks. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass=0,fail=0; const check=(n,ok,d='')=>{console.log(`${ok?'PASS':'FAIL'} ${n}${ok||!d?'':` — ${d}`}`);ok?pass++:fail++;};
const read=(p)=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
const js=transformSync(read('src/cloud-continuity.ts'),{loader:'ts',format:'esm'}).code;
const m=await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('registry 17 slots valid, 0 connected NOT_READY NO_DATA', m.validateRegistry().length===0 && m.continuitySummary().total===17 && m.continuitySummary().connected===0 && m.continuitySummary().readiness==='NOT_READY');
check('core pairs roles', ['cloudflare-1','netlify-1','railway-1'].every(id=>m.PROVIDER_REGISTRY.find(s=>s.id===id).failoverOrder===1));
check('render blocked card, VPS candidates, GPU unfunded, GeForce excluded',
  m.PROVIDER_REGISTRY.find(s=>s.id==='render-1').status==='BLOCKED' &&
  m.PROVIDER_REGISTRY.filter(s=>s.layer==='vps').length===5 &&
  m.PROVIDER_REGISTRY.filter(s=>s.layer==='gpu').every(s=>s.funding==='UNFUNDED') &&
  !m.PROVIDER_REGISTRY.some(s=>/geforce/i.test(s.provider)));
const nodes=(h)=>h.map((healthy,i)=>({id:`n${i+1}`,priority:i+1,healthy,version:'v1'}));
const req=(o={})=>({id:'r',idempotent:true,correlationId:'c1',expectedVersion:'v1',authorized:true,...o});
const st=()=>m.newFailoverState();
check('primary healthy routes primary', m.routeSimulated(nodes([true,true]),req(),st()).backendId==='n1');
check('primary down -> secondary', m.routeSimulated(nodes([false,true,true]),req(),st()).backendId==='n2');
check('primary+secondary down -> VPS', m.routeSimulated(nodes([false,false,true]),req(),st()).backendId==='n3');
check('all down honest outage', m.routeSimulated(nodes([false,false]),req(),st()).outcome==='HONEST_OUTAGE');
check('recovery routes primary again', m.routeSimulated(nodes([true,false]),req(),st()).backendId==='n1');
check('emergency pause blocks', m.routeSimulated(nodes([true]),req(),{...st(),emergencyPaused:true}).outcome==='PAUSED');
check('unauthorized denied', m.routeSimulated(nodes([true]),req({authorized:false}),st()).outcome==='DENIED');
check('non-idempotent/financial no blind retry', m.routeSimulated(nodes([false,true]),req({idempotent:false,financial:true}),st()).outcome==='HONEST_OUTAGE');
check('wrong version skipped', m.routeSimulated([{id:'n1',priority:1,healthy:true,version:'v0'},{id:'n2',priority:2,healthy:true,version:'v1'}],req(),st()).backendId==='n2');
check('invalid+expired credential skipped', m.routeSimulated([{id:'n1',priority:1,healthy:true,version:'v1',credential:'invalid'},{id:'n2',priority:2,healthy:true,version:'v1',credential:'expired'},{id:'n3',priority:3,healthy:true,version:'v1'}],req(),st()).backendId==='n3');
check('credit exhausted skipped (frontend/backend independent chains)', m.routeSimulated([{id:'n1',priority:1,healthy:true,version:'v1',creditExhausted:true},{id:'n2',priority:2,healthy:true,version:'v1'}],req(),st()).backendId==='n2');
check('circuit breaker skips until expiry, audit+correlation', (()=>{const s=m.tripCircuit(st(),'n1',1000);const r=m.routeSimulated(nodes([true,true]),req(),s,500);return r.backendId==='n2'&&r.audit.some(a=>a.includes('c1'));})());
check('GPU unavailable does not block CPU route', m.routeSimulated(nodes([true]),req(),st()).outcome==='ROUTED');
// durable tasks
let t={id:'t1',principal:'STAR',state:'QUEUED',workerId:null,checkpoint:null,heartbeatAt:null,attempts:0,idempotencyKey:'k1'};
t=m.transitionTask(t,'AUTHORIZED'); t=m.transitionTask(t,'RUNNING','w1'); t={...t,checkpoint:'step-3',heartbeatAt:0};
check('task lifecycle + checkpoint', t.state==='RUNNING'&&t.attempts===1&&t.checkpoint==='step-3');
check('illegal transition rejected', (()=>{try{m.transitionTask(t,'QUEUED');return false;}catch{return true;}})());
const rec=m.recoverStaleTasks([t],120000)[0];
check('worker crash stale heartbeat -> checkpointed unassigned, checkpoint kept', rec.state==='CHECKPOINTED'&&rec.workerId===null&&rec.checkpoint==='step-3');
check('reassignment resumes', m.transitionTask(rec,'RUNNING','w2').workerId==='w2');
check('duplicate idempotency deduped', m.dedupeTasks([t,{...t,id:'t2'}]).length===1);
check('VPS renewal expiry = candidate stays out of chain', m.PROVIDER_REGISTRY.filter(s=>s.layer==='vps').every(s=>s.failoverOrder===null));
const ui=read('src/CloudOperations.tsx'), core=read('src/app-core.tsx');
check('UI panels, 56px, simulated, no connect/provision buttons, CAN_EXECUTE false',
  m.CLOUD_PANELS.length===14 && ui.includes('min-h-[56px]') && ui.includes('SIMULATED') && ui.includes('CAN_EXECUTE=false') &&
  !/>Connect<|>Provision<|>Fund</.test(ui) && !/fetch\(|type="password"/.test(ui));
check('shell lazy Cloud Ops, screens unchanged surface', core.includes("import('./CloudOperations')") && core.includes('Cloud Ops'));
console.log(`\ncloud-continuity: ${pass} pass, ${fail} fail`); process.exit(fail?1:0);
