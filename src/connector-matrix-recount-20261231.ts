/* Matrix recount Dec31 batch2-3 (d49203b): profiles batch4+5,
 * sweep2+thin3, zero-hookup providers folded into everything
 * matrix by import. Denominators separate; assignments are
 * profile+sweep+zerohook rows per hookup, seed14 family-only
 * not assigned. limitLeft UNKNOWN; fallback NO_DATA. */
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
import { CONNECTOR_PROFILES } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { ZERO_HOOKUP_PROVIDERS_20261231, ZERO_HOOKUP_REFUSED } from './zero-hookup-providers-20261231.ts';
import { connectorEverythingMatrixCounts } from './connector-everything-matrix.ts';
export const MATRIX_RECOUNT_EXECUTION='DISABLED' as const;
export const matrixRecountCanExecute=():false=>false;
const BATCH=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,...CONNECTOR_PROFILES_BATCH5];
const SWEEP=[...PROVIDER_SWEEP_20261231,...PROVIDER_SWEEP2_20261231,...PROVIDER_SWEEP3_THIN_20261231];
export interface MatrixRecountRow{key:string;category:string;profileProviders:number;sweepProviders:number;zeroHookupProviders:number;providerCount:number;limitLeft:'UNKNOWN';huntOwed:string|null;fallbacks:string[];canExecute:false}
export const MATRIX_RECOUNT_ROWS:MatrixRecountRow[]=HOOKUP_RUNTIME_ROWS.map(h=>{
 const p=BATCH.filter(x=>x.hookupMethod===h.key).length;
 const s=SWEEP.filter(x=>x.hookupMethod===h.key).length;
 const z=ZERO_HOOKUP_PROVIDERS_20261231.filter(x=>x.hookup===h.key).length;
 const total=p+s+z;
 return {key:h.key,category:h.category,profileProviders:p,sweepProviders:s,zeroHookupProviders:z,providerCount:total,limitLeft:'UNKNOWN',huntOwed:total===0?'HUNT OWED: zero providers after recount':total<10?'THIN: fewer than 10 providers, hunt owed':null,fallbacks:['same-capability provider','cached-labelled','NO_DATA'],canExecute:false};
});
export function matrixRecountCounts(){
 const before=connectorEverythingMatrixCounts();
 return {hookups:MATRIX_RECOUNT_ROWS.length,
  hookupsWithProviders:MATRIX_RECOUNT_ROWS.filter(r=>r.providerCount>0).length,
  hookupsZeroProviders:MATRIX_RECOUNT_ROWS.filter(r=>r.providerCount===0).length,
  zeroProviderHookups:MATRIX_RECOUNT_ROWS.filter(r=>r.providerCount===0).map(r=>r.key),
  refusedRemaining:[...ZERO_HOOKUP_REFUSED],
  thinHookups:MATRIX_RECOUNT_ROWS.filter(r=>r.providerCount>0&&r.providerCount<10).map(r=>r.key),
  profilesSeed:CONNECTOR_PROFILES.length,profilesBatch:BATCH.length,
  profilesTotal:CONNECTOR_PROFILES.length+BATCH.length,
  sweepProviders:SWEEP.length,zeroHookupProviders:ZERO_HOOKUP_PROVIDERS_20261231.length,
  providerAssignments:MATRIX_RECOUNT_ROWS.reduce((n,r)=>n+r.providerCount,0),
  before:{hookupsWithProviders:before.hookupsWithProviders,hookupsZeroProviders:before.hookupsZeroProviders,profilesTotal:before.profilesTotal,sweepProviders:before.sweepProviders,providerAssignments:before.providerAssignments},
  execution:MATRIX_RECOUNT_EXECUTION};
}
export function matrixRecountProblems():string[]{
 const out:string[]=[];const c=matrixRecountCounts();
 if(c.hookups!==113)out.push('hookups!=113');
 if(c.profilesTotal!==832)out.push('profiles!=832:'+c.profilesTotal);
 if(c.sweepProviders!==328)out.push('sweep!=328:'+c.sweepProviders);
 if(c.zeroHookupProviders!==79)out.push('zerohook!=79');
 if(c.hookupsWithProviders+c.hookupsZeroProviders!==113)out.push('hookup split');
 for(const r of MATRIX_RECOUNT_ROWS){
  if(r.providerCount!==r.profileProviders+r.sweepProviders+r.zeroHookupProviders)out.push('sum:'+r.key);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.key);
  if(r.canExecute!==false)out.push('exec:'+r.key);
  if(r.limitLeft!=='UNKNOWN')out.push('limitLeft:'+r.key);
 }
 if(matrixRecountCanExecute()!==false)out.push('execution');
 return out;
}
