/* Camera gap sweep 4 2026-12-31. Remaining gap 57 after gap3.
 * Two regional workers + lead sweep: Africa 35 countries NONE
 * qualifying (aggregator stills Lesotho/Madagascar/Mozambique/
 * Uganda not operator-verified, enforcement/surveillance refused);
 * Asia/ME/Oceania/Americas 19 NONE (app-only Mongolia, internal
 * Qatar/Kuwait/Bangladesh enforcement, no public cam North Korea/
 * Yemen/Cuba/Haiti etc). Only 4 lawful public rows; none closes a
 * traffic gap. URLs verbatim from search results. CATALOG,
 * connected/live 0, counts UNKNOWN. Execution DISABLED. */
import { CAMERA_GAP_REMAINING_AFTER_GAP2 } from './camera-gap-sweep3-20261231.ts';
import { CAMERA_GAP_SWEEP3_20261231 } from './camera-gap-sweep3-20261231.ts';
import { CAMERA_SOURCE_SWEEP_20261231 } from './camera-source-sweep-20261231.ts';
import { CAMERA_GAP_SWEEP2_20261231 } from './camera-gap-sweep2-20261231.ts';
export const CAMERA_GAP4_EXECUTION = 'DISABLED' as const;
export type CameraGap4Hookup = 'HLS'|'WMS_WMTS'|'HTTPS_STILLS'|'LINK_OUT';
export interface CameraGap4Source { id:string; name:string; country:string; region:'AF'|'AS'|'EU'|'OC'|'NA'|'SA'|'AN'; category:string; hookup:CameraGap4Hookup; authClass:string; costClass:string; officialUrl:string; lawfulNote:string; state:'CATALOG'; rateLimit:'UNKNOWN'; limitLeft:'UNKNOWN'; fallback:string[]; canExecute:false; }
export const CAMERA_GAP_REMAINING_AFTER_GAP3: string[] = CAMERA_GAP_REMAINING_AFTER_GAP2.filter(c=>!CAMERA_GAP_SWEEP3_20261231.some(r=>r.country===c));
export const CAMERA_GAP4_20261231: CameraGap4Source[] = [
 {
  "id": "camgap4-001",
  "name": "earthTV Phnom Penh Royal Palace riverfront cam",
  "country": "Cambodia",
  "region": "AS",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.earthtv.com/en/webcams/asia/cambodia/phnom-penh",
  "lawfulNote": "earthTV operator public city cam; no open official traffic feed verified, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap4-002",
  "name": "Denizkizi Beach Alsancak Kyrenia cam (operator credited)",
  "country": "N. Cyprus",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://liveworldwebcams.com/denizkizi-beach-webcam/",
  "lawfulNote": "Aggregator page crediting Denizkizi Hotel operator; direct operator URL not verified, link-out only, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap4-003",
  "name": "Nativity Church Manger Square Bethlehem cam (municipality credited)",
  "country": "Palestine",
  "region": "AS",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://liveworldwebcams.com/nativity-church-webcam/",
  "lawfulNote": "Aggregator page crediting Bethlehem Municipality operator; SkylineWebcams Gaza offline at check; link-out only, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 },
 {
  "id": "camgap4-004",
  "name": "Vision-Environnement Perseverance Chez Lorna view Rwanda cam",
  "country": "Rwanda",
  "region": "AF",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/rwanda/province-de-l-est/8998-chez-lorna-view/",
  "lawfulNote": "Operator network public weather/panorama cam live at crawl; Kigali traffic CCTV control-centre only, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
  "state": "CATALOG",
  "rateLimit": "UNKNOWN",
  "limitLeft": "UNKNOWN",
  "fallback": [
   "official portal LINK_OUT (view at source)",
   "catalog row only, UNMEASURED",
   "NO_DATA"
  ],
  "canExecute": false
 }
];
export function cameraGap4Counts(){
 const by=(k:string)=>CAMERA_GAP4_20261231.reduce<Record<string,number>>((m,r)=>{const v=(r as unknown as Record<string,string>)[k];m[v]=(m[v]??0)+1;return m;},{});
 const countries=[...new Set(CAMERA_GAP4_20261231.map(r=>r.country))].sort();
 const remaining=CAMERA_GAP_REMAINING_AFTER_GAP3.filter(c=>!countries.includes(c));
 return {total:CAMERA_GAP4_20261231.length,countries:countries.length,countryList:countries,byRegion:by('region'),byCategory:by('category'),byHookup:by('hookup'),trafficGapClosed:0,gapRemainingBefore:CAMERA_GAP_REMAINING_AFTER_GAP3.length,gapRemainingAfter:remaining.length,gapRemainingList:remaining,connected:0,live:0,execution:CAMERA_GAP4_EXECUTION};
}
export function cameraGap4Problems():string[]{
 const p:string[]=[];const ids=new Set<string>();const names=new Set<string>();const urls=new Set<string>();
 const gap=new Set(CAMERA_GAP_REMAINING_AFTER_GAP3);
 const prior=[...CAMERA_SOURCE_SWEEP_20261231,...CAMERA_GAP_SWEEP2_20261231,...CAMERA_GAP_SWEEP3_20261231];
 const priorNames=new Set(prior.map(r=>r.name.toLowerCase()));const priorUrls=new Set(prior.map(r=>r.officialUrl.toLowerCase()));
 for(const r of CAMERA_GAP4_20261231){
  if(ids.has(r.id))p.push('dup '+r.id);ids.add(r.id);
  if(names.has(r.name.toLowerCase()))p.push('dup name '+r.name);names.add(r.name.toLowerCase());
  if(urls.has(r.officialUrl.toLowerCase()))p.push('dup url '+r.id);urls.add(r.officialUrl.toLowerCase());
  if(!gap.has(r.country))p.push('not remaining gap country '+r.country);
  if(priorNames.has(r.name.toLowerCase()))p.push('dup prior name '+r.name);
  if(priorUrls.has(r.officialUrl.toLowerCase()))p.push('dup prior url '+r.id);
  if(!/^https:\/\//.test(r.officialUrl))p.push('url '+r.id);
  if(r.fallback[r.fallback.length-1]!=='NO_DATA')p.push('fallback '+r.id);
  if(r.canExecute!==false||r.state!=='CATALOG')p.push('state '+r.id);
  if(r.costClass==='FREE')p.push('blanket FREE '+r.id);
  if(r.rateLimit!=='UNKNOWN')p.push('rate '+r.id);
  if(!r.lawfulNote)p.push('note '+r.id);
 }
 return p;
}
export const CAMERA_GAP4_CAN_EXECUTE = false as const;
