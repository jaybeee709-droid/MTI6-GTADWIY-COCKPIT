/* Inventory batch6 Dec31: batch4-5 landings folded in.
 * Counts derive by import; denominators never summed;
 * unmeasured UNKNOWN null; fallback NO_DATA; DISABLED. */
import { INVENTORY_FILL_ROWS } from './inventory-fill-batch1';
import { INVENTORY_FILL2_ROWS } from './inventory-fill-batch2';
import { INVENTORY_FILL_BATCH3_ROWS } from './inventory-fill-batch3';
import { INVENTORY_FILL_BATCH4_ROWS } from './inventory-fill-batch4';
import { INVENTORY_FILL_BATCH5_ROWS } from './inventory-fill-batch5';
import { connectorProfilesBatch6Counts } from './connector-profiles-batch6';
import { connectorProfilesBatch7Counts } from './connector-profiles-batch7';
import { connectorProfilesSeedBatchCounts } from './connector-profiles-seed-batch-20261231';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231';
import { cameraSweepDedupeCounts } from './camera-sweep-dedupe-20261231';
import { cameraGapSweep2Counts } from './camera-gap-sweep2-20261231';
import { townBronxCounts } from './town-end-to-end-bronx';
import { townBatchCounts } from './town-batch-ny-metro';
import { townBatch2Counts } from './town-batch2-20261231';
import { matrixRecountCounts } from './connector-matrix-recount-20261231';
import { API_KEYS_TAP_PREP2_COUNTS } from './api-keys-tap-prep2-20261231';
import { DATED_PROBE_RUN_PLAN } from './dated-probe-run-plan-20261231';
export const INVENTORY_FILL_BATCH6_EXECUTION='DISABLED' as const;
export const inventoryFillBatch6CanExecute=():false=>false;
export type InventoryFillBatch6State='FILLED'|'THIN'|'UNKNOWN';
export interface InventoryFillBatch6Row{id:string;label:string;source:string;beforeCount:number|null;afterCount:number|null;denominator:string;state:InventoryFillBatch6State;items:string[];stillThin:string[];huntOwed:string;fallback:string}
const FB='primary -> fallback -> cached-labelled -> NO_DATA';
function row(id:string,label:string,source:string,before:number|null,after:number|null,denominator:string,items:string[],stillThin:string[],huntOwed:string):InventoryFillBatch6Row{
 return {id,label,source,beforeCount:before,afterCount:after,denominator,state:after===null?'UNKNOWN':stillThin.length?'THIN':'FILLED',items,stillThin,huntOwed,fallback:FB};
}
const p6=connectorProfilesBatch6Counts();const p7=connectorProfilesBatch7Counts();const ps=connectorProfilesSeedBatchCounts();
/* batch6 combined 985 is the shared prior; batch7 and seed-batch
 * were built in parallel off it, so add both deltas once. */
const profilesCombined=p6.combinedProfiles+p7.total+ps.total;
/* known: batch7 known already includes sweep4; sweep5 is new known. */
const knownProviders=p7.knownProviders+PROVIDER_SWEEP5_20261231.length;
const sweepTotal=PROVIDER_SWEEP_20261231.length+PROVIDER_SWEEP2_20261231.length+PROVIDER_SWEEP3_THIN_20261231.length+PROVIDER_SWEEP4_20261231.length+PROVIDER_SWEEP5_20261231.length;
const dedupe=cameraSweepDedupeCounts();const gap2=cameraGapSweep2Counts();
const bronx=townBronxCounts();const towns1=townBatchCounts();const towns2=townBatch2Counts();
const townsTotal=1+towns1.towns+towns2.towns;
const mx=matrixRecountCounts();const keys=API_KEYS_TAP_PREP2_COUNTS;const probe=DATED_PROBE_RUN_PLAN;
export const INVENTORY_FILL_BATCH6_ROWS:InventoryFillBatch6Row[]=[
 row('b6-connector-profiles','Universal Connector profiles','profiles batch6+7+seed counts',p6.priorProfiles,profilesCombined,`${knownProviders} known providers (999 seed separate)`,[`batch6 +${p6.total}`,`batch7 +${p7.total}`,`seed +${ps.total}`,`known ${knownProviders}`,`known-unprofiled ${knownProviders-profilesCombined}`],['catalogued not connected','sweep5 not yet profiled'],'Profile sweep5 + seed remainder; dated probes.'),
 row('b6-provider-sweep','Provider sweep catalog','sweep1+2+thin3+4+5 lengths',328,sweepTotal,'new providers beyond seed',[`sweep4 +${PROVIDER_SWEEP4_20261231.length}`,`sweep5 +${PROVIDER_SWEEP5_20261231.length}`],['NOT_CONNECTED rows need Daniel taps','rate limits mostly UNKNOWN'],'Keys with Daniel; profile sweep5.'),
 row('b6-seed-remainder','Seed unprofiled remainder','seed-batch name-match audit',ps.seedUnprofiledByNameBefore,ps.seedUnprofiledByNameAfter,`${ps.providerSeed} seed (name-match; 6 variant-name gap vs recorded 418/581)`,[`seed profiled by name ${ps.seedProfiledByNameAfter}`,`shortfall to 2100 target ${ps.seedShortfallTo2100}`],[`${ps.seedUnprofiledByNameAfter} seed still unprofiled`],'Profile seed remainder in batches.'),
 row('b6-camera-gap','Camera gap countries','dedupe + gap sweep2 counts',dedupe.gapRemaining,gap2.gapRemainingAfter,'129 gap countries of 179 spine',[`dedupe new/duplicate/variant ${JSON.stringify(dedupe.byVerdict)}`,`gap2 +${gap2.total} rows / ${gap2.countries} countries`,`road-category countries ${gap2.roadCountries}`],['traffic gaps mostly still open','connected/live 0','licence unverified'],'Hunt remaining gap countries; licence check before any stream.'),
 row('b6-towns','Towns end-to-end pattern','Bronx + town batch1+2 counts',1,townsTotal,'towns (21 enterable + 12 exterior categories each)',[`Bronx 1`,`NY metro +${towns1.towns}`,`batch2 +${towns2.towns}`,`enterable rows ${bronx.enterableCategories+towns1.enterableRows+towns2.enterableRows}`],['VERIFIED 0, RECONSTRUCTION labelled','town counts UNKNOWN','camera counts UNKNOWN'],'More towns; lawful counts only when measured.'),
 row('b6-matrix-recount','Connector matrix recount','matrix recount counts',mx.before.hookupsWithProviders,mx.hookupsWithProviders,'113 hookups',[`zero ${mx.hookupsZeroProviders} refused-insecure only`,`assignments ${mx.providerAssignments}`],[`thin hookups ${mx.thinHookups.length}`,'limitLeft UNKNOWN all','recount predates batch6-7 profiles'],'Recount matrix; hunt thin hookups.'),
 row('b6-keys-tap-prep','API keys tap-prep','keys tap-prep2 counts',0,keys.total,'7 tap-ready rows (12-row together queue separate)',[`check-existing-first ${keys.checkExistingFirst}`,`account-exists ${keys.accountExists}`],['no signups done','no keys stored by this lane'],'Daniel taps one by one; check existing first.'),
 row('b6-probe-runner','Dated probe runner','probe run plan',0,probe.readyForDatedProbe,`${probe.familiesCovered}/${probe.familiesTotal} families, ${probe.actionsTotal} actions`,[`key-presence-first ${probe.keyPresenceFirst}`,`gated excluded ${probe.gatedExcluded}`,`state ${probe.state}`],['DEFINED_NOT_RUN, zero live probes','needs Daniel go + preview auth'],'Dry-run first; live only on Daniel go, 429/402 hard stop.'),
 row('b6-tick-live-proof','Bot tick live proof','tick hunt fix d49203b',null,null,'live tickCount UNKNOWN until measured',['attempt-in-lock + timeout writes landed'],['live proof past 1648 owed'],'Watch ticks after redeploy; count movement is only proof.'),
];
export function inventoryFillBatch6Counts(rows=INVENTORY_FILL_BATCH6_ROWS){
 return {total:rows.length,filled:rows.filter(r=>r.state==='FILLED').length,thin:rows.filter(r=>r.state==='THIN').length,unknown:rows.filter(r=>r.state==='UNKNOWN').length,profilesCombined,knownProviders,knownUnprofiled:knownProviders-profilesCombined,sweepTotal,seedRemaining:ps.seedUnprofiledByNameAfter,cameraGapRemaining:gap2.gapRemainingAfter,townsTotal,hookupsWithProviders:mx.hookupsWithProviders,hookupsZero:mx.hookupsZeroProviders,keysTapPrep:keys.total,probeReady:probe.readyForDatedProbe,execution:INVENTORY_FILL_BATCH6_EXECUTION};
}
export function inventoryFillBatch6Problems(rows=INVENTORY_FILL_BATCH6_ROWS):string[]{
 const out:string[]=[];
 const prior=new Set([...INVENTORY_FILL_ROWS,...INVENTORY_FILL2_ROWS,...INVENTORY_FILL_BATCH3_ROWS,...INVENTORY_FILL_BATCH4_ROWS,...INVENTORY_FILL_BATCH5_ROWS].map(r=>r.id));
 const seen=new Set<string>();
 for(const r of rows){
  if(prior.has(r.id))out.push('overlap:'+r.id);
  if(seen.has(r.id))out.push('dup:'+r.id);seen.add(r.id);
  if(!r.denominator)out.push('denominator:'+r.id);
  if(!r.fallback.endsWith('NO_DATA'))out.push('fallback:'+r.id);
  if(r.state==='THIN'&&(!r.stillThin.length||!r.huntOwed))out.push('thin-named:'+r.id);
 }
 if(profilesCombined!==1274)out.push('profiles!=1274:'+profilesCombined);
 if(knownProviders!==1828)out.push('known!=1828:'+knownProviders);
 if(sweepTotal!==590)out.push('sweep!=590:'+sweepTotal);
 if(ps.seedUnprofiledByNameAfter!==452)out.push('seed!=452'); /* laneD2 recount seed 1014 */
 if(gap2.gapRemainingAfter!==74)out.push('gap!=74');
 if(townsTotal!==19)out.push('towns!=19');
 if(mx.hookupsWithProviders!==110||mx.hookupsZeroProviders!==3)out.push('matrix!=110/3');
 if(inventoryFillBatch6CanExecute()!==false)out.push('execution');
 return out;
}
