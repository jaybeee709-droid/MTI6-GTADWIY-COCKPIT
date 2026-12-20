/* Lane 8: earning queue — Honeygain joined, next one-by-one, Kryptex last. */
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
let pass=0,fail=0; const check=(n,ok,d='')=>{console.log(`${ok?'PASS':'FAIL'} ${n}${ok||!d?'':` — ${d}`}`);ok?pass++:fail++;};
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
const out=buildSync({entryPoints:[new URL('../src/earning-queue.ts',import.meta.url).pathname],bundle:true,format:'esm',write:false}).outputFiles[0].text;
const m=await import(`data:text/javascript,${encodeURIComponent(out)}`);
const s=m.earningQueueSummary();
check('queue 6 from TOP_STRATEGY ranks 1-6',s.total===6&&m.EARNING_QUEUE.map(q=>q.rank).join()==='1,2,3,4,5,6');
check('Honeygain OWNER_REPORTED_JOINED, only joined',s.joined.join()==='honeygain-bandwidth');
check('exactly one NEXT: gift-offerwall (Swagbucks walkthrough #2)',
  s.next.join()==='gift-offerwall'&&m.EARNING_QUEUE[1].walkthrough.includes('Swagbucks'));
check('Kryptex LAST_EXPERIMENT, never auto-promoted',s.last==='kryptex-mobile-experiment'
  &&m.EARNING_QUEUE[5].state==='LAST_EXPERIMENT');
check('balance/payout NO_DATA everywhere, never $0',
  m.EARNING_QUEUE.every(q=>q.balance==='NO_DATA'&&q.payout==='NO_DATA'));
check('violations empty, CAN_EXECUTE false',s.violations.length===0&&s.canExecute===false&&m.CAN_EXECUTE===false);
const adv=m.advanceQueue(m.EARNING_QUEUE,'JOINED');
check('owner advance: next joined -> Brave becomes NEXT, Kryptex still last',
  adv[1].state==='OWNER_REPORTED_JOINED'&&adv[2].state==='NEXT_ONE_BY_ONE'&&adv[5].state==='LAST_EXPERIMENT');
check('advance is pure (original unchanged)',m.EARNING_QUEUE[1].state==='NEXT_ONE_BY_ONE');
const ui=read('src/worlds/EarningsWorld.tsx');
check('panel wired in EarningsWorld',ui.includes('EarningQueuePanel'));
console.log(`\n${pass}/${pass+fail} earning-queue checks passed`); process.exit(fail?1:0);
