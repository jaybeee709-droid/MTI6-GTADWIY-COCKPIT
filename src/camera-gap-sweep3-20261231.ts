/* Camera gap sweep 3 2026-12-31. Remaining gap countries only: every
 * row country is in the 74 left after gap2 covered 48 of 122.
 * Traffic sought first; honest result: NO open official traffic
 * camera verified in this batch (enforcement/monitoring/internal
 * systems refused: Jordan GAM/PSD, Oman ROP, Cyprus photo-
 * enforcement, Kosovo radar, Moscow ITS, Paraguay ATMS/911,
 * Venezuela INTT). Rows are operator tourist/park/city/port cams
 * plus official weather portals (Ghana/Tunisia/Ethiopia, no camera
 * feed claimed). None closes a traffic gap. AF worker 429, lead
 * swept AF; AS/EU workers 429-truncated, skipped lists in notes.
 * URLs verbatim from search results. CATALOG, connected/live 0.
 * Execution DISABLED. */
import { CAMERA_GAP_REMAINING } from './camera-sweep-dedupe-20261231.ts';
import { CAMERA_SOURCE_SWEEP_20261231 } from './camera-source-sweep-20261231.ts';
import { CAMERA_GAP_SWEEP2_20261231 } from './camera-gap-sweep2-20261231.ts';
export const CAMERA_GAP_SWEEP3_EXECUTION = 'DISABLED' as const;
export type CameraGap3Hookup = 'HLS'|'WMS_WMTS'|'HTTPS_STILLS'|'LINK_OUT';
export interface CameraGap3Source { id:string; name:string; country:string; region:'AF'|'AS'|'EU'|'OC'|'NA'|'SA'|'AN'; category:string; hookup:CameraGap3Hookup; authClass:string; costClass:string; officialUrl:string; lawfulNote:string; state:'CATALOG'; rateLimit:'UNKNOWN'; limitLeft:'UNKNOWN'; fallback:string[]; canExecute:false; }
export const CAMERA_GAP_REMAINING_AFTER_GAP2: string[] = CAMERA_GAP_REMAINING.filter(c=>!CAMERA_GAP_SWEEP2_20261231.some(r=>r.country===c));
export const CAMERA_GAP_SWEEP3_20261231: CameraGap3Source[] = [
 {
  "id": "camgap3-001",
  "name": "Petra The Treasury live cam SkylineWebcams",
  "country": "Jordan",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/jordan/maan/amman/petra-the-treasury.html",
  "lawfulNote": "Operator public tourism cam; GAM/PSD cameras enforcement/monitoring not public, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-002",
  "name": "Luang Prabang Kuang Si Waterfall live cam SkylineWebcams",
  "country": "Laos",
  "region": "AS",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/laos/luang-prabang-province/luang-prabang/kuangsi-waterfall.html",
  "lawfulNote": "Operator park cam, temporarily not live at crawl; no open traffic feed, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-003",
  "name": "Aida Beach Muscat live cam SkylineWebcams",
  "country": "Oman",
  "region": "AS",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/oman/muscat/muscat/aida-beach.html",
  "lawfulNote": "Operator beach cam live at check; ROP traffic enforcement-only, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-004",
  "name": "Islamabad Panoramic live cam SkylineWebcams",
  "country": "Pakistan",
  "region": "AS",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/pakistan/islamabad-capital-territory/islamabad/islamabad.html",
  "lawfulNote": "Operator city cam, temporarily not live at crawl; NHMP advisory no public camera feed, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-005",
  "name": "Vlora Bay live camera Vlora.live",
  "country": "Albania",
  "region": "EU",
  "category": "port",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://vlora.live/live/",
  "lawfulNote": "Operator 24/7 bay/port/Lungomare camera verified on operator page; no official public traffic camera, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-006",
  "name": "Larnaca Seafront live webcam Vision-Environnement",
  "country": "Cyprus",
  "region": "EU",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/chypre/district-de-larnaca/skyline-cyprus-larnaca-larnaca-seafront/",
  "lawfulNote": "Public seafront cam credited skylinewebcams; Cyprus photo-enforcement refused, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-007",
  "name": "Pristina live webcam Gjirafa Video Vision-Environnement",
  "country": "Kosovo",
  "region": "EU",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/kosovo/pristina/29679-pristina-pejton-2-gjirafa-live/",
  "lawfulNote": "Public city view credited Gjirafa Video; speed-radar enforcement not used, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-008",
  "name": "Rosa Khutor Sochi live webcam Vision-Environnement",
  "country": "Russia",
  "region": "EU",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/russia/krasnodar-krai/1565-khutor/",
  "lawfulNote": "Resort live cam credited Webcam Rosa Khutor; Moscow ITS not public feed, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-009",
  "name": "La Paz Plaza Murillo live cam SkylineWebcams",
  "country": "Bolivia",
  "region": "SA",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/es/webcam/bolivia/pedro-domingo-murillo-province/la-paz/bolivia-la-paz.html",
  "lawfulNote": "Live Plaza Murillo city view; no official public traffic camera, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-010",
  "name": "Stanley Jetty Visitor Centre webcam Falkland Islands Tourist Board",
  "country": "Falkland Is.",
  "region": "SA",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.falklandislands.com/plan-your-trip/visitor-information/tourist-information-centre",
  "lawfulNote": "Official visitor page states webcam at Jetty Visitor Centre Stanley; direct stream verify on page before wiring, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-011",
  "name": "Ciudad del Este live webcam Vision-Environnement",
  "country": "Paraguay",
  "region": "SA",
  "category": "city",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/paraguay/alto-parana/2889-este/",
  "lawfulNote": "Public city/Friendship Bridge area view credited Ciudad del Este Webcam; Asuncion ATMS/911 internal not public. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-012",
  "name": "Margarita Island Porlamar Beach live cam SkylineWebcams",
  "country": "Venezuela",
  "region": "SA",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/venezuela/nueva-esparta/margarita-island/venezuela-isla-de-margarita.html",
  "lawfulNote": "Live Bella Vista/Porlamar beach view; INTT traffic cameras not public, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-013",
  "name": "Lower Zambezi National Park live webcam Vision-Environnement",
  "country": "Zambia",
  "region": "AF",
  "category": "park",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.vision-environnement.com/en/webcam/zambie/province-de-lusaka/skyline-zambia-mafuta-zambezi-national-park/",
  "lawfulNote": "Live park webcam credited skylinewebcams, updated Dec31; no open traffic feed found, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-014",
  "name": "Popenguine beach Senegal live cams SkylineWebcams Thies",
  "country": "Senegal",
  "region": "AF",
  "category": "tourist",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_WITH_LIMITS",
  "officialUrl": "https://www.skylinewebcams.com/en/webcam/senegal/thies.html",
  "lawfulNote": "Operator live cams page Popenguine-Ndayane beach; no open traffic feed found, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-015",
  "name": "Ghana Meteorological Agency official portal",
  "country": "Ghana",
  "region": "AF",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.meteo.gov.gh/organisation/about-us/",
  "lawfulNote": "Official GMet portal, satellite receivers/forecasts; weather not traffic, no public camera feed claimed, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-016",
  "name": "Tunisia National Institute of Meteorology official portal",
  "country": "Tunisia",
  "region": "AF",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.meteo.tn/en/national-institute-meteorology?fbclid=IwZXh0bgNhZW0CMTAAcGRvZgFicmlkETFJTjZlZ05wOEdob0N1bVc2c3J0YwZhcHBfaWQQMjIyMDM5MTc4ODIwMDg5MgABH3Qa27Zq7zUYFUxB_52eHRCOddeB-YlIP_hmrlPjhG6w0OhR5-Ngp9LoUZdA_aem_e_TeGFAOfPWUlScpyDD94g&page=4",
  "lawfulNote": "Official INM portal weather/wind maps; weather not traffic, URL verbatim incl tracking param, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
  "id": "camgap3-017",
  "name": "Ethiopian Meteorological Institute climate services official",
  "country": "Ethiopia",
  "region": "AF",
  "category": "weather",
  "hookup": "LINK_OUT",
  "authClass": "A",
  "costClass": "FREE_KEYLESS",
  "officialUrl": "https://www.ethiomet.gov.et/services/climate/",
  "lawfulNote": "Official EMI services portal; weather not traffic, no public camera feed claimed, traffic gap stays. CATALOG only, not connected, licence unverified unless stated, stills NEAR-LIVE at best.",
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
export function cameraGapSweep3Counts(){
 const by=(k:string)=>CAMERA_GAP_SWEEP3_20261231.reduce<Record<string,number>>((m,r)=>{const v=(r as unknown as Record<string,string>)[k];m[v]=(m[v]??0)+1;return m;},{});
 const countries=[...new Set(CAMERA_GAP_SWEEP3_20261231.map(r=>r.country))].sort();
 const road=[...new Set(CAMERA_GAP_SWEEP3_20261231.filter(r=>['traffic','transit','city'].includes(r.category)).map(r=>r.country))].sort();
 const remaining=CAMERA_GAP_REMAINING_AFTER_GAP2.filter(c=>!countries.includes(c));
 return {total:CAMERA_GAP_SWEEP3_20261231.length,countries:countries.length,countryList:countries,byRegion:by('region'),byCategory:by('category'),byHookup:by('hookup'),roadCountries:road.length,roadCountryList:road,gapRemainingBefore:CAMERA_GAP_REMAINING_AFTER_GAP2.length,gapRemainingAfter:remaining.length,gapRemainingList:remaining,connected:0,live:0,execution:CAMERA_GAP_SWEEP3_EXECUTION};
}
export function cameraGapSweep3Problems():string[]{
 const p:string[]=[];const ids=new Set<string>();const names=new Set<string>();const urls=new Set<string>();
 const gap=new Set(CAMERA_GAP_REMAINING_AFTER_GAP2);
 const prior=[...CAMERA_SOURCE_SWEEP_20261231,...CAMERA_GAP_SWEEP2_20261231];
 const priorNames=new Set(prior.map(r=>r.name.toLowerCase()));const priorUrls=new Set(prior.map(r=>r.officialUrl.toLowerCase()));
 for(const r of CAMERA_GAP_SWEEP3_20261231){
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
  if(!r.lawfulNote)p.push('note '+r.id);
 }
 return p;
}
export const CAMERA_GAP_SWEEP3_CAN_EXECUTE = false as const;
