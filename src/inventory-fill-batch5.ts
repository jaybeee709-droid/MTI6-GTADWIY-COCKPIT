/* Inventory batch5 Dec31: batch2-3 landings folded in.
 * Counts derive by import; denominators never summed;
 * unmeasured UNKNOWN null; fallback NO_DATA; DISABLED. */
import { INVENTORY_FILL_ROWS } from './inventory-fill-batch1';
import { INVENTORY_FILL2_ROWS } from './inventory-fill-batch2';
import { INVENTORY_FILL_BATCH3_ROWS } from './inventory-fill-batch3';
import { INVENTORY_FILL_BATCH4_ROWS } from './inventory-fill-batch4';
import { connectorProfilesBatch5Counts } from './connector-profiles-batch5';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231';
import { zeroHookupCounts } from './zero-hookup-providers-20261231';
import { earningSweep20261231Counts } from './earning-source-sweep-20261231';
import { cameraSweepCounts } from './camera-source-sweep-20261231';
import { brainEvalReadinessCounts } from './brain-eval-readiness-20261231';
import { matrixRecountCounts } from './connector-matrix-recount-20261231';
export const INVENTORY_FILL_BATCH5_EXECUTION='DISABLED' as const;
export const inventoryFillBatch5CanExecute=():false=>false;
export type InventoryFillBatch5State='FILLED'|'THIN'|'UNKNOWN';
export interface InventoryFillBatch5Row{id:string;label:string;source:string;beforeCount:number|null;afterCount:number|null;denominator:string;state:InventoryFillBatch5State;items:string[];stillThin:string[];huntOwed:string;fallback:string}
const FB='primary -> fallback -> cached-labelled -> NO_DATA';
function row(id:string,label:string,source:string,before:number|null,after:number|null,denominator:string,items:string[],stillThin:string[],huntOwed:string):InventoryFillBatch5Row{
 return {id,label,source,beforeCount:before,afterCount:after,denominator,state:after===null?'UNKNOWN':stillThin.length?'THIN':'FILLED',items,stillThin,huntOwed,fallback:FB};
}
const prof=connectorProfilesBatch5Counts();
const sweepTotal=PROVIDER_SWEEP_20261231.length+PROVIDER_SWEEP2_20261231.length+PROVIDER_SWEEP3_THIN_20261231.length;
const zh=zeroHookupCounts();const earn=earningSweep20261231Counts();const cam=cameraSweepCounts();const ev=brainEvalReadinessCounts();const mx=matrixRecountCounts();
export const INVENTORY_FILL_BATCH5_ROWS:InventoryFillBatch5Row[]=[
 row('b5-connector-profiles','Universal Connector profiles','profiles batch5 counts',prof.priorProfiles,prof.combinedProfiles,`${prof.knownProviders} known providers (999 seed separate)`,[`batch5 +${prof.total}`,`known ${prof.knownProviders}`],[`${prof.unprofiledSeed} seed still unprofiled`,'catalogued not connected'],'Profile seed remainder; dated probes.'),
 row('b5-provider-sweep','Provider sweep catalog','sweep1+2+thin3 lengths',PROVIDER_SWEEP_20261231.length,sweepTotal,'new providers beyond seed',[`sweep2 +${PROVIDER_SWEEP2_20261231.length}`,`thin3 +${PROVIDER_SWEEP3_THIN_20261231.length}`],['NOT_CONNECTED rows need Daniel taps','thin sections remain'],'Sweep thin angles; keys with Daniel.'),
 row('b5-zero-hookup','Zero-provider hookups covered','zero-hookup counts',0,zh.hookupsCovered,`${zh.zeroHookupsTotal} zero hookups at matrix1`,[`covered ${zh.hookupsCovered}/${zh.zeroHookupsTotal}`],[`${zh.refusedRemaining} refused-insecure stay refused`,'self-hosted not running'],'Deploy self-hosted only with host decision.'),
 row('b5-earning-sweep','Earning sources','earning sweep counts',0,earn.total,'20 canonical categories',[`categories filled ${Object.keys(earn.byCategory).length}`],['connected/live 0','fees/KYC traps named'],'Keys/taps with Daniel; PREPARED ceiling.'),
 row('b5-camera-sweep','Camera official sources','camera sweep counts',0,cam.total,`${cam.countries} countries`,[`regions ${JSON.stringify(cam.byRegion)}`],['dedupe vs catalog owed','connected/live 0'],'Dedupe then gap-country claim only.'),
 row('b5-brain-eval','Brain eval readiness','eval readiness counts',0,ev.cases,'42 cases x 5 arms',[`arms ${ev.arms}`,`routing authorized ${ev.routingAuthorized}`],['brain quality NO_DATA','better-than NOT_PROVEN'],'Daniel routing decision; gated run.'),
 row('b5-tick-hunt','Tick hunt fix','d49203b attempt-in-lock 75/75',null,null,'live tickCount UNKNOWN until measured',['attempt embedded in lock','timeout writes'],['live proof past 1648 owed'],'Watch next ticks after redeploy.'),
 row('b5-matrix-recount','Connector matrix recount','matrix recount counts',mx.before.hookupsWithProviders,mx.hookupsWithProviders,'113 hookups',[`zero ${mx.hookupsZeroProviders}`,`assignments ${mx.providerAssignments}`],[`thin hookups ${mx.thinHookups.length}`,'limitLeft UNKNOWN all'],'Hunt thin hookups; dated probes.'),
];
export function inventoryFillBatch5Counts(rows=INVENTORY_FILL_BATCH5_ROWS){
 return {total:rows.length,filled:rows.filter(r=>r.state==='FILLED').length,thin:rows.filter(r=>r.state==='THIN').length,unknown:rows.filter(r=>r.state==='UNKNOWN').length,profilesCombined:prof.combinedProfiles,knownProviders:prof.knownProviders,sweepTotal,zeroHookupCovered:zh.hookupsCovered,earningTotal:earn.total,cameraTotal:cam.total,evalCases:ev.cases,routingAuthorized:ev.routingAuthorized,hookupsWithProviders:mx.hookupsWithProviders,hookupsZero:mx.hookupsZeroProviders,execution:INVENTORY_FILL_BATCH5_EXECUTION};
}
export function inventoryFillBatch5Problems(rows=INVENTORY_FILL_BATCH5_ROWS):string[]{
 const out:string[]=[];
 const prior=new Set([...INVENTORY_FILL_ROWS,...INVENTORY_FILL2_ROWS,...INVENTORY_FILL_BATCH3_ROWS,...INVENTORY_FILL_BATCH4_ROWS].map(r=>r.id));
 for(const r of rows){
  if(prior.has(r.id))out.push('overlap:'+r.id);
  if(!r.denominator)out.push('denominator:'+r.id);
  if(!r.fallback.endsWith('NO_DATA'))out.push('fallback:'+r.id);
  if(r.state==='THIN'&&(!r.stillThin.length||!r.huntOwed))out.push('thin-named:'+r.id);
 }
 if(prof.combinedProfiles!==832)out.push('profiles!=832');
 if(sweepTotal!==328)out.push('sweep!=328');
 if(inventoryFillBatch5CanExecute()!==false)out.push('execution');
 return out;
}
