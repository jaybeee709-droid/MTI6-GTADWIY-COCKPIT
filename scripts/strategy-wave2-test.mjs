/* Lane 7: strategy wave2 numeric caps/stops + gate. Paper only. */
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
let pass=0,fail=0; const check=(n,ok,d='')=>{console.log(`${ok?'PASS':'FAIL'} ${n}${ok||!d?'':` — ${d}`}`);ok?pass++:fail++;};
const read=p=>readFileSync(new URL(`../${p}`,import.meta.url),'utf8');
const out=buildSync({entryPoints:[new URL('../src/strategy-wave2.ts',import.meta.url).pathname],bundle:true,format:'esm',write:false}).outputFiles[0].text;
const m=await import(`data:text/javascript,${encodeURIComponent(out)}`);
const s=m.wave2Summary();
check('14 wave2 playbooks, 7 categories x2',s.playbooks===14&&s.categories===7
  &&['earning','dex','risk','cloud','recovery','research','comms'].every(c=>m.WAVE2_PLAYBOOKS.filter(p=>p.category===c).length===2));
check('validator clean: caps<=session bounds, loss stop<=20%, share<=50%, sources>=2',s.violations.length===0,s.violations.join(','));
check('non-DEX playbooks spend $0; DEX paper caps 2/5/10',
  m.WAVE2_PLAYBOOKS.filter(p=>p.category!=='dex'&&p.id!=='W2-RISK-1').every(p=>p.caps.totalUsd===0)
  &&m.WAVE2_PLAYBOOKS.filter(p=>p.category==='dex').every(p=>p.caps.perActionUsd===2&&p.caps.dayUsd===5&&p.caps.totalUsd===10));
check('CAN_EXECUTE false, all PREPARE_ONLY',m.CAN_EXECUTE===false&&m.WAVE2_PLAYBOOKS.every(p=>p.status==='PREPARE_ONLY'));
const dex=m.WAVE2_PLAYBOOKS.find(p=>p.id==='W2-DEX-1');
const clean={spentTodayUsd:0,spentTotalUsd:0,lossPct:0,consecutiveFailures:0,dataAgeMinutes:1,minutesUsedToday:0};
check('gate ALLOW_PREPARE when clean (never execute)',
  m.evaluateWave2Gate(dex,clean).verdict==='ALLOW_PREPARE'&&m.evaluateWave2Gate(dex,clean).canExecute===false);
check('gate BLOCKED on loss stop 20%',m.evaluateWave2Gate(dex,{...clean,lossPct:20}).reasons.includes('LOSS_STOP'));
check('gate BLOCKED on day cap + stale data',
  m.evaluateWave2Gate(dex,{...clean,spentTodayUsd:4,dataAgeMinutes:99}).reasons.join()=== 'DAY_CAP,STALE_DATA');
check('gate BLOCKED on failure stop + time cap',
  m.evaluateWave2Gate(dex,{...clean,consecutiveFailures:2,minutesUsedToday:30}).reasons.join()==='FAILURE_STOP,TIME_CAP');
const ui=read('src/StrategyBox.tsx');
check('UI wired: wave2 cards with numeric caps/stops',ui.includes('WAVE2_PLAYBOOKS')&&ui.includes('Wave 2'));
console.log(`\n${pass}/${pass+fail} strategy-wave2 checks passed`); process.exit(fail?1:0);
