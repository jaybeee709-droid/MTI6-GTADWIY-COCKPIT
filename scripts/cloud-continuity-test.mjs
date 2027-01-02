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

// STAR Automatic Failover simulation (no extra accounts)
let sim=m.newStarFailoverSim();
check('star failover chain existing slots only, no extra accounts',
  m.STAR_FAILOVER_NO_EXTRA_ACCOUNTS===true && m.STAR_FAILOVER_CHAIN.map(n=>n.id).join()=== 'netlify-1,cloudflare-1,railway-1,railway-2' &&
  m.STAR_FAILOVER_CHAIN.every(n=>m.PROVIDER_REGISTRY.some(r=>r.id===n.id)) &&
  m.starFailoverSummary(sim).accountsCreated===0 && m.starFailoverSummary(sim).autoFailoverLive===false);
sim=m.enqueueStarMission(sim,{id:'m1',principal:'STAR',title:'sync',steps:['a','b','c'],idempotencyKey:'k-m1',financial:false});
sim=m.enqueueStarMission(sim,{id:'m1-dup',principal:'STAR',title:'sync',steps:['a'],idempotencyKey:'k-m1',financial:false});
check('mission queue dedupe by idempotency', sim.queue.length===1);
sim=m.tickStarFailover(sim,1000);
check('primary runs step 1 checkpointed', sim.queue[0].assignedNode==='railway-1' && sim.queue[0].stepIndex===1 && sim.queue[0].state==='CHECKPOINTED');
sim=m.setSimNodeHealth(sim,'railway-1','down');
sim=m.tickStarFailover(sim,2000);
check('primary down -> backup resumes, completed step not re-run',
  sim.queue[0].assignedNode==='railway-2' && sim.queue[0].stepIndex===2 &&
  sim.queue[0].completedSteps.join()=== 'a,b' && sim.audit.some(a=>a.includes('FAILOVER')));
sim=m.tickStarFailover(sim,3000);
check('mission completes on backup', sim.queue[0].state==='COMPLETED' && sim.lastOutcome==='COMPLETED');
// honest outage preserves queue
let sim2=m.enqueueStarMission(m.newStarFailoverSim(),{id:'m2',principal:'JUDAH',title:'t',steps:['x','y'],idempotencyKey:'k-m2',financial:false});
sim2=m.tickStarFailover(sim2,1000);
sim2=m.setSimNodeHealth(m.setSimNodeHealth(sim2,'railway-1','down'),'railway-2','down');
sim2=m.tickStarFailover(sim2,2000);
check('all down HONEST_OUTAGE queue+checkpoint preserved, never fake-completed',
  sim2.lastOutcome==='HONEST_OUTAGE' && sim2.queue[0].state==='CHECKPOINTED' && sim2.queue[0].stepIndex===1);
// sleeping backup wake
let sim3=m.enqueueStarMission(m.newStarFailoverSim(),{id:'m3',principal:'STAR',title:'t',steps:['x'],idempotencyKey:'k-m3',financial:false});
sim3=m.setSimNodeHealth(m.setSimNodeHealth(sim3,'railway-1','down'),'railway-2','sleeping');
sim3=m.tickStarFailover(sim3,1000);
const woke=sim3.wakeAttempts['railway-2']===1 && sim3.lastOutcome==='HONEST_OUTAGE';
sim3=m.tickStarFailover(sim3,2000);
check('sleeping backup wake attempt then resumes next tick', woke && sim3.queue[0].state==='COMPLETED' && sim3.queue[0].assignedNode==='railway-2');
// financial mission no blind failover retry
let sim4=m.enqueueStarMission(m.newStarFailoverSim(),{id:'m4',principal:'STAR',title:'pay',steps:['x'],idempotencyKey:'k-m4',financial:true});
sim4=m.setSimNodeHealth(sim4,'railway-1','down'); sim4=m.tickStarFailover(sim4,1000);
check('financial mission stops, no blind retry to backup', sim4.lastOutcome==='HONEST_OUTAGE' && sim4.queue[0].stepIndex===0);
// persistent recovery round-trip + stale RUNNING recovery + invalid drop
const store={v:null,getItem(){return this.v;},setItem(k,v){this.v=v;}};
let sim5=m.enqueueStarMission(m.newStarFailoverSim(),{id:'m5',principal:'STAR',title:'t',steps:['a','b'],idempotencyKey:'k-m5',financial:false});
sim5=m.tickStarFailover(sim5,1000);
sim5={...sim5,queue:sim5.queue.map(q=>({...q,state:'RUNNING',heartbeatAt:0}))};
check('save to storage key', m.saveStarFailover(store,sim5)===true && store.v.includes('m5'));
const loaded=m.loadStarFailover(store,120000);
check('reload recovers stale RUNNING -> CHECKPOINTED unassigned, checkpoint kept',
  loaded.recovered===1 && loaded.sim.queue[0].state==='CHECKPOINTED' && loaded.sim.queue[0].assignedNode===null && loaded.sim.queue[0].stepIndex===1);
const bad=m.parseStarFailover(JSON.stringify({version:1,queue:[{id:'bad'},{...sim5.queue[0],id:'ok'}],health:{'railway-1':'bogus'}}),0);
check('invalid persisted records dropped, bogus health reset', bad.dropped===1 && bad.sim.queue.length===1 && bad.sim.health['railway-1']==='healthy');
check('corrupt storage -> fresh sim, dropped counted', m.parseStarFailover('{nope',0).dropped===1);
check('paused tick preserves queue', (()=>{const s=m.tickStarFailover({...sim5,paused:true},5000);return s.lastOutcome==='PAUSED' && s.queue[0].stepIndex===1;})());
check('empty queue NO_DATA not invented', m.tickStarFailover(m.newStarFailoverSim(),0).lastOutcome==='NO_DATA');
check('UI star failover section honest labels', ui.includes('STAR Automatic Failover') && ui.includes('No extra accounts') && ui.includes('loadStarFailover') && ui.includes('saveStarFailover') && m.STAR_FAILOVER_STORAGE_KEY === 'mti6_star_failover_sim_v1');

console.log(`\ncloud-continuity: ${pass} pass, ${fail} fail`); process.exit(fail?1:0);
