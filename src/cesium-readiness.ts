/* Cesium remaining / readiness record (2026-12-26, Lane A audit of
 * b72ed59). Pure data + helpers: NO fetch, NO token value, NO live
 * probe, NO credit use. Honest states only — KEY_STORED is not
 * connected, PREVIEW_ONLY is not production, UNMEASURED is not 0.
 * Full prose + sources: docs/CESIUM-REMAINING-2026-12-26.md.
 * CAN_EXECUTE=false; reading tiles is observation, never money. */
import {QUOTA} from './cesium-yahawah';
export const CESIUM_READINESS_CAN_EXECUTE=false as const;
export const CESIUM_STATE={
 connection:'NOT_CONNECTED', /* until dated preview tiles load */
 token:'KEY_STORED', /* Netlify MTI6_CESIUM_ION_TOKEN, 2026-12-24 */
 restriction:'PREVIEW_ONLY', /* URL-restricted to Deploy Preview */
 previewTilesTest:'UNMEASURED',
 productionToken:'NOT_CONFIGURED',
 phonePerf:'UNMEASURED', /* Galaxy A14 5G ULTRA not measured */
 attribution:'UNMEASURED', /* credit display not yet seen live */
 offlineIon:'NOT_APPLICABLE', /* Google/ion tiles never cached */
} as const;
/* Cesium ion Community (free) plan, checked 2026-12-26 against
 * cesium.com pricing + Google tiles FAQ (see doc for URLs).
 * Individual, personal/non-commercial use only. No card = quota
 * stops access, it does not bill. ONE account; duplicate accounts
 * to evade quota are prohibited — fallback, never rotation. */
export const ION_COMMUNITY={plan:'Community',priceUsdMonth:0,
 use:'INDIVIDUAL_PERSONAL_NON_COMMERCIAL_ONLY',accountsAllowed:1,
 storageGb:10,streamGbMonth:15,imagerySessionsMonth:1000,
 googleRootTilesMonth:1000,geocodesMonth:50000,
 rootTileSessionHours:3, /* 1 root request ≈ up to 3h session */
 overQuota:'ACCESS_STOPS_NOT_BILLED'} as const;
/* Local governor in cesium-yahawah must never exceed the plan. */
export const quotaWithinPlan=()=>
 QUOTA.googleRootMonth<=ION_COMMUNITY.googleRootTilesMonth
 &&QUOTA.streamGbMonth<=ION_COMMUNITY.streamGbMonth
 &&QUOTA.imagerySessionsMonth<=ION_COMMUNITY.imagerySessionsMonth
 &&QUOTA.storageGb<=ION_COMMUNITY.storageGb;
/* ion assets: ids are public catalogue ids, not secrets. `wired`
 * is what b72ed59 code actually loads on an explicit ULTRA/
 * CINEMATIC tap (cesium-viewer setTier); everything else is a
 * choice still open, not a claim. */
export interface IonAsset{id:number|null;name:string;kind:string;
 wired:'ULTRA_TAP'|'NOT_WIRED'|'FREE_DIRECT';note:string}
export const ION_ASSETS:IonAsset[]=[
 {id:1,name:'Cesium World Terrain',kind:'terrain',wired:'ULTRA_TAP',
  note:'createWorldTerrainAsync; hidden under Google tiles, so it only shows if Google fails/absent — decide keep or drop from ULTRA load'},
 {id:2,name:'Bing Maps Aerial',kind:'imagery',wired:'NOT_WIRED',
  note:'ion satellite imagery draped on terrain; counts imagery sessions. MTI6 currently drapes free NASA GIBS + OSM instead — Bing is an owner choice, not needed for Google tier'},
 {id:96188,name:'Cesium OSM Buildings',kind:'3dtiles',wired:'ULTRA_TAP',
  note:'createOsmBuildingsAsync; loads UNDER Google photorealistic today = double buildings + wasted streaming. Should be the no-Google fallback tier, not stacked'},
 {id:2275207,name:'Google Photorealistic 3D Tiles',kind:'3dtiles',wired:'ULTRA_TAP',
  note:'createGooglePhotorealistic3DTileset; replaces terrain+imagery (globe hidden). Must be added to My Assets in Asset Depot or token gets refused — UNVERIFIED for this account'},
 {id:null,name:'Sentinel-2 / other Asset Depot imagery',kind:'imagery',wired:'NOT_WIRED',
  note:'no asset id recorded in repo; do not invent one — pick in Asset Depot first if ever wanted'},
 {id:null,name:'NASA GIBS Blue Marble + OpenStreetMap tiles',kind:'imagery',wired:'FREE_DIRECT',
  note:'keyless, no ion quota, works every origin incl. production/offline-shell; dated imagery, never live'}];
export type StepOwner='MUSE'|'DANIEL_TAP'|'OWNER_STEP';
export interface CesiumStep{order:number;id:string;title:string;
 owner:StepOwner;state:string;done:boolean;detail:string}
/* Remaining work in plain order. done=false for every open item;
 * nothing here may flip to done without dated measured evidence. */
export const CESIUM_REMAINING:CesiumStep[]=[
 {order:1,id:'preview-ultra-test',owner:'MUSE',done:false,
  state:'UNMEASURED',title:'Dated preview ULTRA tiles test',
  detail:'In Deploy Preview #1, owner session, tap ULTRA HD once: record date, CONNECTED vs ERROR text, screenshot, which assets loaded. This one test flips KEY_STORED→tested or names the blocker. Costs 1 Google root tile of 1000/mo.'},
 {order:2,id:'asset-depot-google',owner:'OWNER_STEP',done:false,
  state:'UNVERIFIED',title:'Confirm Google asset is in My Assets',
  detail:'If step 1 errors: in Cesium ion Asset Depot add Google Photorealistic 3D Tiles (2275207) to My Assets; also confirm token scope assets:read and asset list includes 1/96188/2275207. Muse does it in-browser; Daniel only taps sign-in if asked.'},
 {order:3,id:'unstack-osm-buildings',owner:'MUSE',done:false,
  state:'NOT_CONNECTED',title:'Stop stacking OSM Buildings under Google',
  detail:'Code slice: ULTRA = Google only; OSM Buildings + World Terrain become the token-but-no-Google fallback tier. Saves streaming quota, removes double buildings. Needs its own build+test lane.'},
 {order:4,id:'bing-choice',owner:'DANIEL_TAP',done:false,
  state:'NOT_CONNECTED',title:'Choose Bing aerial imagery or stay free',
  detail:'Bing (asset 2) = sharper satellite drape on terrain, uses 1000 imagery sessions/mo. Free GIBS+OSM already works. One tap: Bing or free. No card either way.'},
 {order:5,id:'attribution-check',owner:'MUSE',done:false,
  state:'UNMEASURED',title:'Verify credits show on screen',
  detail:'Cesium/Google/Bing/OSM/NASA attribution must be visible in ULTRA and free tiers (licence requirement). Check in step 1 screenshot; fix credit container if hidden behind panels.'},
 {order:6,id:'quota-truth',owner:'MUSE',done:false,
  state:'UNMEASURED',title:'Make quota governor honest',
  detail:'Local roots counter only; stream GB is never recorded (always 0) and dailySoftCap is unused. Either record estimates or label UNMEASURED; compare monthly against ion Usage page (provider truth).'},
 {order:7,id:'phone-perf',owner:'MUSE',done:false,
  state:'UNMEASURED',title:'Galaxy A14 + tablet performance pass',
  detail:'Measure ULTRA/CINEMATIC fps, heat, data on the A14; 192MB tile cache and continuous render while Google is on may be heavy. Add step-down if it stutters. Tablet = same check when owned.'},
 {order:8,id:'webgl-fallback',owner:'MUSE',done:false,
  state:'UNMEASURED',title:'WebGL/token failure fallback proof',
  detail:'2D map fallback landed for no-WebGL; still prove: WebGL context fail, CDN fail, token refused (403), quota exhausted, offline — each lands on free layers or 2D with honest NOT_CONNECTED text, never a dead blue screen.'},
 {order:9,id:'production-token',owner:'OWNER_STEP',done:false,
  state:'PREVIEW_ONLY',title:'Production token (only when Daniel rules production)',
  detail:'Stored token is URL-restricted to Deploy Preview; editing restriction regenerates it, so leave it. Production needs a NEW token: assets:read only, selected assets only, Allowed URLs = production origin, stored in Netlify by Muse in-browser, Daniel taps approvals. Main/production gate unchanged — not now.'},
 {order:10,id:'offline',owner:'MUSE',done:false,
  state:'NOT_APPLICABLE',title:'Offline = free layers only, by licence',
  detail:'Google/ion tiles are streamed, never cached offline. Offline story stays: app shell + 2D/free layers where cached, honest NO_DATA for ULTRA. No code should cache ion tiles.'},
 {order:11,id:'licence-watch',owner:'DANIEL_TAP',done:false,
  state:'KEY_STORED',title:'Free-plan licence boundary',
  detail:'Community = individual personal non-commercial. If MTI6 ever charges money or goes public-commercial, a paid Cesium plan is required first. Daniel tap only if that day comes; no card now.'}];
export const cesiumRemaining=()=>CESIUM_REMAINING.filter(s=>!s.done)
 .sort((a,b)=>a.order-b.order);
export const cesiumNextStep=()=>cesiumRemaining()[0]??null;
export function cesiumReadinessViolations():string[]{const v:string[]=[];
 if((CESIUM_STATE.connection as string)==='CONNECTED'&&CESIUM_STATE.previewTilesTest==='UNMEASURED')
  v.push('connected-without-measured-test');
 if(!quotaWithinPlan())v.push('quota-exceeds-community-plan');
 if(ION_COMMUNITY.accountsAllowed!==1)v.push('duplicate-accounts');
 if(CESIUM_REMAINING.some(s=>s.done&&s.state==='UNMEASURED'))
  v.push('done-but-unmeasured');
 if(ION_ASSETS.some(a=>a.wired==='ULTRA_TAP'&&a.id===null))
  v.push('wired-without-asset-id');
 return v;}
