/* Inventory batch7 Dec31 recount at development 83c082b.
 * Landed counts derive by import; pending lanes (profiles10 +263,
 * townwest +10) labelled PENDING not landed; denominators separate,
 * never summed; unmeasured UNKNOWN null; fallback NO_DATA; DISABLED. */
import { INVENTORY_FILL_BATCH6_ROWS, inventoryFillBatch6Counts } from './inventory-fill-batch6';
import { connectorProfilesBatch9Counts } from './connector-profiles-batch9';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231';
import { PROVIDER_SWEEP5_20261231 } from './provider-sweep5-20261231';
import { PROVIDER_SWEEP6_20261231 } from './provider-sweep6-20261231';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231';
import { EARNINGS_WORLD_CATALOG } from './earnings-world-catalog-wiring';
import { NEWS_SCAN_SOURCES_20261231 } from './news-scan-sources-20261231';
import { cameraGap4Counts } from './camera-gap4-20261231';
import { townBronxCounts } from './town-end-to-end-bronx';
import { townBatchCounts } from './town-batch-ny-metro';
import { townBatch2Counts } from './town-batch2-20261231';
import { townBatch3Counts } from './town-batch3-20261231';
import { townBatchWorldCounts } from './town-batch-world-20261231';
import { townSouthCounts } from './town-batch-south-20261231';
import { matrixRecountCounts } from './connector-matrix-recount-20261231';
import { DATED_PROBE_RUN_PLAN } from './dated-probe-run-plan-20261231';
export const INVENTORY_BATCH7_EXECUTION='DISABLED' as const;
export const inventoryBatch7CanExecute=():false=>false;
export type InventoryBatch7State='FILLED'|'THIN'|'UNKNOWN';
export interface InventoryBatch7Row{id:string;label:string;source:string;beforeCount:number|null;afterCount:number|null;denominator:string;state:InventoryBatch7State;items:string[];stillThin:string[];huntOwed:string;fallback:string}
const FB='primary -> fallback -> cached-labelled -> NO_DATA';
function row(id:string,label:string,source:string,before:number|null,after:number|null,denominator:string,items:string[],stillThin:string[],huntOwed:string):InventoryBatch7Row{
 return {id,label,source,beforeCount:before,afterCount:after,denominator,state:after===null?'UNKNOWN':stillThin.length?'THIN':'FILLED',items,stillThin,huntOwed,fallback:FB};
}
const b6=inventoryFillBatch6Counts();
const p9=connectorProfilesBatch9Counts();
const PENDING_PROFILES10=263; // staged lane, not landed at 83c082b
const profilesLanded=p9.combinedProfiles;
const profilesWithPending=profilesLanded+PENDING_PROFILES10;
const sweepTotal=PROVIDER_SWEEP_20261231.length+PROVIDER_SWEEP2_20261231.length+PROVIDER_SWEEP3_THIN_20261231.length+PROVIDER_SWEEP4_20261231.length+PROVIDER_SWEEP5_20261231.length+PROVIDER_SWEEP6_20261231.length+PROVIDER_SWEEP7_20261231.length;
const gap4=cameraGap4Counts();
const townsLanded=1+townBatchCounts().towns+townBatch2Counts().towns+townBatch3Counts().towns+townBatchWorldCounts().towns+townSouthCounts().towns;
const PENDING_TOWNWEST=10; // staged lane, not landed at 83c082b
const townsWithPending=townsLanded+PENDING_TOWNWEST;
const mx=matrixRecountCounts();const probe=DATED_PROBE_RUN_PLAN;
export const INVENTORY_BATCH7_ROWS:InventoryBatch7Row[]=[
 row('b7-connector-profiles','Universal Connector profiles','profiles batch9 counts + pending batch10',b6.profilesCombined,profilesLanded,'profiled providers (seed 999 + sweep + earning/news/torrent separate denominators)',[`landed ${profilesLanded}`,`pending batch10 +${PENDING_PROFILES10} = ${profilesWithPending} when pushed`,`seed profiled-by-name 992/999 pending batch10, 7 excluded-class`],['catalogued not connected','batch10 not yet pushed'],'Push batch10; dated probes; keys with Daniel.'),
 row('b7-provider-sweep','Provider sweep catalog','sweep1-7 lengths',b6.sweepTotal,sweepTotal,'new providers beyond seed',[`sweep6 +${PROVIDER_SWEEP6_20261231.length}`,`sweep7 +${PROVIDER_SWEEP7_20261231.length}`],['NOT_CONNECTED rows need Daniel taps','rate limits mostly UNKNOWN'],'Keys with Daniel; keep sweeping new sections.'),
 row('b7-earning-catalog','Earnings World catalog','earnings-world-catalog-wiring length',202,EARNINGS_WORLD_CATALOG.length,'earning apps/websites, canonical 20 categories',['wired searchable in Earnings World','CATALOG 420 / NOT_CONNECTED 46 at wiring'],['connected/live 0','PREPARED ceiling, profits-only'],'Daniel picks pursuits; no signup without his tap.'),
 row('b7-news-sources','News scan sources','news-scan-sources length',0,NEWS_SCAN_SOURCES_20261231.length,'news sources (6 official RSS + Reuters licensed-only)',['headline+link+timestamp only','Reuters SCRAPE_REFUSED'],['dated RSS probe owed','Reuters licence Daniel ruling'],'Dated probe after auth; Reuters sales only if Daniel rules.'),
 row('b7-camera-gap','Camera gap countries','camera gap4 counts',b6.cameraGapRemaining,gap4.gapRemainingAfter,'gap countries of 179 spine',[`gap4 +${gap4.total} rows`,`traffic gap closed ${gap4.trafficGapClosed} honest`],['53 gap countries remain','connected/live 0','licence unverified'],'Hunt remaining gap; licence check before any stream.'),
 row('b7-towns','Towns end-to-end pattern','Bronx + town batches landed + pending west',b6.townsTotal,townsLanded,'towns (21 enterable + 12 exterior categories each)',[`landed ${townsLanded}`,`pending townwest +${PENDING_TOWNWEST} = ${townsWithPending} when pushed`],['VERIFIED 0, RECONSTRUCTION labelled','town counts UNKNOWN','camera counts UNKNOWN'],'Push townwest; more towns; lawful counts only when measured.'),
 row('b7-hookups-matrix','Universal Connector hookups','matrix recount counts',mx.before.hookupsWithProviders,mx.hookupsWithProviders,'113 hookups, 14 categories',[`zero ${mx.hookupsZeroProviders} refused-insecure only`,`assignments ${mx.providerAssignments} at recount`],['recount predates profiles8-10','limitLeft UNKNOWN all'],'Recount matrix after batch10 push.'),
 row('b7-gateway-probes','Gateway actions + probe definitions','dated probe run plan',0,probe.familiesCovered,`${probe.familiesTotal} families, ${probe.actionsTotal} actions`,[`ready ${probe.readyForDatedProbe}`,`key-presence-first ${probe.keyPresenceFirst}`,`gated excluded ${probe.gatedExcluded}`],['DEFINED_NOT_RUN, zero live probes','needs Daniel go + preview auth'],'Dry-run first; live only on Daniel go, 429/402 hard stop.'),
 row('b7-tick-live-proof','Bot tick live proof','tick attempt 1649 RUNNING Dec31',null,null,'live tickCount UNKNOWN until measured past 1648',['attempt-in-lock landed','attempt 1649 RUNNING observed'],['completion/count movement owed'],'Watch next ticks; count movement is only proof.'),
];
export function inventoryBatch7Counts(rows=INVENTORY_BATCH7_ROWS){
 return {total:rows.length,filled:rows.filter(r=>r.state==='FILLED').length,thin:rows.filter(r=>r.state==='THIN').length,unknown:rows.filter(r=>r.state==='UNKNOWN').length,profilesLanded,profilesWithPending,sweepTotal,earning:EARNINGS_WORLD_CATALOG.length,news:NEWS_SCAN_SOURCES_20261231.length,cameraGapRemaining:gap4.gapRemainingAfter,townsLanded,townsWithPending,hookupsWithProviders:mx.hookupsWithProviders,hookupsZero:mx.hookupsZeroProviders,hookupsTotal:113,gatewayActions:probe.actionsTotal,gatewayFamilies:probe.familiesTotal,probeFamiliesCovered:probe.familiesCovered,probeReady:probe.readyForDatedProbe,execution:INVENTORY_BATCH7_EXECUTION};
}
export function inventoryBatch7Problems(rows=INVENTORY_BATCH7_ROWS):string[]{
 const out:string[]=[];
 const prior=new Set(INVENTORY_FILL_BATCH6_ROWS.map(r=>r.id));
 const seen=new Set<string>();
 for(const r of rows){
  if(prior.has(r.id))out.push('overlap:'+r.id);
  if(seen.has(r.id))out.push('dup:'+r.id);seen.add(r.id);
  if(!r.denominator)out.push('denominator:'+r.id);
  if(!r.fallback.endsWith('NO_DATA'))out.push('fallback:'+r.id);
  if(r.state==='THIN'&&(!r.stillThin.length||!r.huntOwed))out.push('thin-named:'+r.id);
 }
 if(profilesLanded!==2202)out.push('profilesLanded!=2202:'+profilesLanded);
 if(profilesWithPending!==2465)out.push('profilesPending!=2465');
 if(sweepTotal!==830)out.push('sweep!=830:'+sweepTotal);
 if(EARNINGS_WORLD_CATALOG.length!==466)out.push('earning!=466');
 if(NEWS_SCAN_SOURCES_20261231.length!==7)out.push('news!=7');
 if(gap4.gapRemainingAfter!==53)out.push('gap!=53');
 if(townsLanded!==49)out.push('townsLanded!=49:'+townsLanded);
 if(townsWithPending!==59)out.push('townsPending!=59');
 if(mx.hookupsWithProviders!==110||mx.hookupsZeroProviders!==3)out.push('matrix!=110/3');
 if(probe.actionsTotal!==227||probe.familiesTotal!==158||probe.familiesCovered!==158)out.push('gateway!=227/158');
 if(inventoryBatch7CanExecute()!==false)out.push('execution');
 return out;
}
