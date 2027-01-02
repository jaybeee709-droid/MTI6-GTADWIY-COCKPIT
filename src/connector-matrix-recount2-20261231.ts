/* Matrix recount2 Dec31 (81288e6): hookups 113 recounted after
 * profiles 2480 (registry+seedbatch+batches1-10; laneD2 recount c32cb4ef, seed 999->1014), sweep 830
 * (sweeps1-7), earning 466, news 7. Denominators separate:
 * earning/news already profiled inside batch9 (372+7), never
 * added again to assignments. Assignments = profile+sweep+
 * zero-hookup rows per hookup. limitLeft UNKNOWN; fallback
 * ends NO_DATA; execution DISABLED. */
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
import { CONNECTOR_PROFILES } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { CONNECTOR_PROFILES_BATCH7 } from './connector-profiles-batch7.ts';
import { CONNECTOR_PROFILES_BATCH8 } from './connector-profiles-batch8.ts';
import { CONNECTOR_PROFILES_BATCH9 } from './connector-profiles-batch9.ts';
import { CONNECTOR_PROFILES_BATCH10 } from './connector-profiles-batch10.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231.ts';
import { PROVIDER_SWEEP6_20261231 } from './provider-sweep6-20261231.ts';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231.ts';
import { ZERO_HOOKUP_PROVIDERS_20261231, ZERO_HOOKUP_REFUSED } from './zero-hookup-providers-20261231.ts';
import { EARNINGS_WORLD_CATALOG } from './earnings-world-catalog-wiring.ts';
import { NEWS_SCAN_SOURCES_20261231 } from './news-scan-sources-20261231.ts';
import { matrixRecountCounts } from './connector-matrix-recount-20261231.ts';
export const MATRIX_RECOUNT2_EXECUTION='DISABLED' as const;
export const matrixRecount2CanExecute=():false=>false;
const PROFILES=[...CONNECTOR_PROFILES_SEED_BATCH,
 ...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,...CONNECTOR_PROFILES_BATCH3,
 ...CONNECTOR_PROFILES_BATCH4,...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,...CONNECTOR_PROFILES_BATCH9,
 ...CONNECTOR_PROFILES_BATCH10];
const SWEEP=[...PROVIDER_SWEEP_20261231,...PROVIDER_SWEEP2_20261231,
 ...PROVIDER_SWEEP3_THIN_20261231,...PROVIDER_SWEEP4_20261231,
 ...PROVIDER_SWEEP5_20261231,...PROVIDER_SWEEP6_20261231,...PROVIDER_SWEEP7_20261231];
export interface MatrixRecount2Row{key:string;category:string;profileProviders:number;sweepProviders:number;zeroHookupProviders:number;providerCount:number;limitLeft:'UNKNOWN';huntOwed:string|null;fallbacks:string[];canExecute:false}
export const MATRIX_RECOUNT2_ROWS:MatrixRecount2Row[]=HOOKUP_RUNTIME_ROWS.map(h=>{
 const p=PROFILES.filter(x=>x.hookupMethod===h.key).length;
 const s=SWEEP.filter(x=>x.hookupMethod===h.key).length;
 const z=ZERO_HOOKUP_PROVIDERS_20261231.filter(x=>x.hookup===h.key).length;
 const total=p+s+z;
 const refused=(ZERO_HOOKUP_REFUSED as readonly string[]).includes(h.key);
 return {key:h.key,category:h.category,profileProviders:p,sweepProviders:s,zeroHookupProviders:z,providerCount:total,limitLeft:'UNKNOWN',huntOwed:refused?'REFUSED-INSECURE: zero by ruling, never hunt':total===0?'HUNT OWED: zero providers after recount2':total<10?'THIN: fewer than 10 providers, hunt owed':null,fallbacks:['same-capability provider','cached-labelled','NO_DATA'],canExecute:false};
});
export function matrixRecount2Counts(){
 const before=matrixRecountCounts();
 return {hookups:MATRIX_RECOUNT2_ROWS.length,
  hookupsWithProviders:MATRIX_RECOUNT2_ROWS.filter(r=>r.providerCount>0).length,
  hookupsZeroProviders:MATRIX_RECOUNT2_ROWS.filter(r=>r.providerCount===0).length,
  zeroProviderHookups:MATRIX_RECOUNT2_ROWS.filter(r=>r.providerCount===0).map(r=>r.key),
  refusedRemaining:[...ZERO_HOOKUP_REFUSED],
  thinHookups:MATRIX_RECOUNT2_ROWS.filter(r=>r.providerCount>0&&r.providerCount<10).map(r=>r.key),
  profilesTotal:CONNECTOR_PROFILES.length+PROFILES.length,profilesAssigned:PROFILES.length,profilesFamilyOnly:CONNECTOR_PROFILES.length,sweepProviders:SWEEP.length,
  earningCatalog:EARNINGS_WORLD_CATALOG.length,newsSources:NEWS_SCAN_SOURCES_20261231.length,
  earningNewsNote:'separate denominators; earning372+news7 already profiled in batch9, not re-added to assignments',
  zeroHookupProviders:ZERO_HOOKUP_PROVIDERS_20261231.length,
  providerAssignments:MATRIX_RECOUNT2_ROWS.reduce((n,r)=>n+r.providerCount,0),
  before:{hookupsWithProviders:before.hookupsWithProviders,hookupsZeroProviders:before.hookupsZeroProviders,profilesTotal:before.profilesTotal,sweepProviders:before.sweepProviders,providerAssignments:before.providerAssignments},
  execution:MATRIX_RECOUNT2_EXECUTION};
}
export function matrixRecount2Problems():string[]{
 const out:string[]=[];const c=matrixRecount2Counts();
 if(c.hookups!==113)out.push('hookups!=113');
 if(c.profilesTotal!==2480)out.push('profiles!=2480:'+c.profilesTotal);
 if(c.sweepProviders!==830)out.push('sweep!=830:'+c.sweepProviders);
 if(c.earningCatalog!==466)out.push('earning!=466:'+c.earningCatalog);
 if(c.newsSources!==7)out.push('news!=7:'+c.newsSources);
 if(c.zeroHookupProviders!==79)out.push('zerohook!=79');
 if(c.refusedRemaining.length!==3)out.push('refused!=3');
 if(c.hookupsWithProviders+c.hookupsZeroProviders!==113)out.push('hookup split');
 if(c.providerAssignments!==c.profilesAssigned+c.sweepProviders+c.zeroHookupProviders)out.push('assignments!=profiles+sweep+zerohook:'+c.providerAssignments);
 for(const r of MATRIX_RECOUNT2_ROWS){
  if(r.providerCount!==r.profileProviders+r.sweepProviders+r.zeroHookupProviders)out.push('sum:'+r.key);
  if(r.providerCount===0&&!r.huntOwed)out.push('zero-no-hunt:'+r.key);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.key);
  if(r.canExecute!==false)out.push('exec:'+r.key);
  if(r.limitLeft!=='UNKNOWN')out.push('limitLeft:'+r.key);
 }
 if(matrixRecount2CanExecute()!==false)out.push('execution');
 return out;
}
