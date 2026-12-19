/* World Feeds registry — every city/town/park/street/waterway.
 * Public/authorized cams ONLY. No private, no face recognition,
 * no people tracking, no scraping. Honest NO_FEED/GAP/BLOCKED.
 * NYC first, then world providers. Real photos keep credits.
 */
export type FeedPlaceKind='CITY'|'TOWN'|'PARK'|'STREET'|'WATERWAY'|'BRIDGE'|'PORT'|'LANDMARK';
export type FeedTruth='LIVE'|'SNAPSHOT'|'STALE'|'UNMEASURED'|'NOT_CONNECTED'|'BLOCKED'|'NO_FEED'|'GAP'|'LINK_OUT';
export interface WorldFeedProvider{
 id:string;label:string;region:string;kinds:FeedPlaceKind[];
 truth:FeedTruth;gatewayAction:string|null;source:string;
 publicAuthorized:true;attribution:string;termsNote:string;coverageNote:string;
}
const p=(x:WorldFeedProvider)=>x;
export const WORLD_FEED_PROVIDERS:WorldFeedProvider[]=[
 p({id:'nyc-511ny',label:'511NY New York cameras',region:'NYC / New York, US',kinds:['CITY','STREET','BRIDGE','WATERWAY'],truth:'BLOCKED',gatewayAction:null,source:'511NY official reviewed access',publicAuthorized:true,attribution:'511NY / NYSDOT + timestamp',termsNote:'Application submitted, manual review. No ingest until approved.',coverageNote:'NYC first. Streets without camera = NO_FEED.'}),
 p({id:'nyc-dot',label:'NYC DOT traffic cameras',region:'NYC, US',kinds:['CITY','STREET'],truth:'BLOCKED',gatewayAction:'cameras.nyc',source:'NYC DOT',publicAuthorized:true,attribution:'NYC DOT + timestamp',termsNote:'Agreement requested, unsigned. Reachability is not rights. Do not ingest.',coverageNote:'NYC streets with DOT camera only.'}),
 p({id:'earthcam-linkout',label:'EarthCam public cams',region:'World cities/landmarks',kinds:['CITY','LANDMARK','WATERWAY'],truth:'LINK_OUT',gatewayAction:null,source:'EarthCam',publicAuthorized:true,attribution:'EarthCam link-out',termsNote:'Link-out only, no embed/rebroadcast without permission.',coverageNote:'Listed cams only, else NO_FEED.'}),
 p({id:'windy-webcams',label:'Windy public webcams',region:'World',kinds:['CITY','TOWN','PARK','STREET','WATERWAY','BRIDGE','PORT'],truth:'UNMEASURED',gatewayAction:'cameras.windy',source:'Windy Webcams API',publicAuthorized:true,attribution:'Webcams provided by windy.com + owner + timestamp',termsNote:'Link back, no-store, snapshot age shown, never LIVE video claim.',coverageNote:'Only publicly listed webcams near point.'}),
 p({id:'us-dot-511',label:'US state DOT / 511 cameras',region:'United States',kinds:['CITY','TOWN','STREET','BRIDGE'],truth:'UNMEASURED',gatewayAction:null,source:'State DOT/511 public feeds (Utah/California/Maryland/Louisiana wired)',publicAuthorized:true,attribution:'State DOT + timestamp',termsNote:'Per-state public terms; verify before wiring each state.',coverageNote:'State by state; unwired state = GAP.'}),
 p({id:'mapillary-street-photos',label:'Mapillary street photos',region:'World streets',kinds:['STREET','CITY','TOWN'],truth:'NOT_CONNECTED',gatewayAction:null,source:'Mapillary CC BY-SA 4.0 per image',publicAuthorized:true,attribution:'Creator + Mapillary logo/link + CC BY-SA + capture date',termsNote:'Free token required server-side. Old photo = STALE, never live.',coverageNote:'Patchy crowdsourced; no photo = GAP.'}),
 p({id:'kartaview-street-photos',label:'KartaView street photos',region:'World, SE Asia strong',kinds:['STREET','CITY','TOWN'],truth:'UNMEASURED',gatewayAction:null,source:'KartaView CC BY-SA 4.0',publicAuthorized:true,attribution:'Creator + KartaView + CC BY-SA + capture date',termsNote:'Keyless public API. NYC samples old = STALE.',coverageNote:'Sparse outside strong regions = GAP.'}),
 p({id:'panoramax-street-photos',label:'Panoramax street photos',region:'World, France/Europe strong',kinds:['STREET','CITY','TOWN'],truth:'UNMEASURED',gatewayAction:null,source:'Panoramax federated, per-picture license',publicAuthorized:true,attribution:'Producer + instance + license + capture date',termsNote:'Keyless STAC. Read license per picture.',coverageNote:'Thin in US = GAP/STALE honestly.'}),
 p({id:'wikimedia-real-photos',label:'Wikimedia Commons real photos',region:'World',kinds:['CITY','TOWN','PARK','STREET','WATERWAY','BRIDGE','PORT','LANDMARK'],truth:'UNMEASURED',gatewayAction:null,source:'Wikimedia Commons per-file license',publicAuthorized:true,attribution:'Author + license + source link always',termsNote:'Real photos only, never AI fill-in.',coverageNote:'No verified photo+credit = GAP pictureless.'}),
 p({id:'canada-511',label:'Canada provincial 511 cameras',region:'Canada',kinds:['CITY','TOWN','STREET','BRIDGE'],truth:'NOT_CONNECTED',gatewayAction:null,source:'Provincial 511 public systems',publicAuthorized:true,attribution:'Province/511 + timestamp',termsNote:'No single Canada API; verify each province.',coverageNote:'Province by province, else GAP.'}),
 p({id:'europe-public',label:'Europe public traffic/city cameras',region:'Europe',kinds:['CITY','TOWN','STREET','BRIDGE','WATERWAY'],truth:'NOT_CONNECTED',gatewayAction:null,source:'TfL/Digitraffic/national public feeds',publicAuthorized:true,attribution:'Provider + timestamp',termsNote:'Verify licence per provider before wiring.',coverageNote:'Country by country, else GAP.'}),
 p({id:'asia-public',label:'Asia public city/traffic cameras',region:'Asia',kinds:['CITY','TOWN','STREET','PORT'],truth:'NOT_CONNECTED',gatewayAction:null,source:'National/city public feeds',publicAuthorized:true,attribution:'Provider + timestamp',termsNote:'Mostly snapshots; verify licence.',coverageNote:'City by city, else GAP.'}),
 p({id:'parks-nature',label:'Parks & nature public cams',region:'World parks',kinds:['PARK','WATERWAY','LANDMARK'],truth:'NOT_CONNECTED',gatewayAction:null,source:'NPS/park public webcams',publicAuthorized:true,attribution:'Park/agency + timestamp',termsNote:'Public park cams only, no wildlife tracking of people.',coverageNote:'Listed parks only, else NO_FEED.'}),
 p({id:'waterways-noaa-usgs',label:'Waterways/harbors public cams & sensors',region:'World waterways',kinds:['WATERWAY','PORT','BRIDGE'],truth:'NOT_CONNECTED',gatewayAction:null,source:'NOAA/USGS/port public sources',publicAuthorized:true,attribution:'Agency + timestamp',termsNote:'Snapshots/sensors, not claimed live video.',coverageNote:'Gauged/listed water only, else GAP.'}),
 p({id:'latam-africa-oceania',label:'Latin America / Africa / Middle East / Oceania public cams',region:'Latin America, Africa, Middle East, Oceania',kinds:['CITY','TOWN','STREET','PARK','WATERWAY'],truth:'NOT_CONNECTED',gatewayAction:null,source:'City/national public feeds + Windy listed',publicAuthorized:true,attribution:'Provider + timestamp',termsNote:'Few reusable APIs; verify each, link-out where required.',coverageNote:'Place by place, else NO_FEED.'}),
];
export const WORLD_FEED_GAPS=[
 {id:'gap-every-place',label:'Every city/town/park/street/waterway without verified public feed',truth:'NO_FEED' as FeedTruth,reason:'Named place stays NO_FEED/GAP until public/authorized provider verified. Never fake, never private cam.'},
 {id:'gap-private',label:'Private/home/business cameras',truth:'NO_FEED' as FeedTruth,reason:'Excluded always.'},
];
export const WORLD_FEED_RULES=[
 'PUBLIC / AUTHORIZED ONLY','NO FACE RECOGNITION','NO PEOPLE TRACKING','NO SCRAPING',
 'SOURCE + TIMESTAMP + CREDIT WITH EVERY FRAME/PHOTO','OLD = STALE, NONE = NO_FEED/GAP',
 'BLOCKED = NO INGEST UNTIL APPROVED/SIGNED','KEYS SERVER-SIDE ONLY',
] as const;
export function worldFeedsCoverage(){
 return {providers:WORLD_FEED_PROVIDERS.length,gaps:WORLD_FEED_GAPS.length,
  blocked:WORLD_FEED_PROVIDERS.filter(x=>x.truth==='BLOCKED').length,
  kinds:[...new Set(WORLD_FEED_PROVIDERS.flatMap(x=>x.kinds))],
  note:'NYC first, world registry. No place is LIVE without measured fetch timestamp.'};
}

/* ---- Depth: lookup, frame truth, credit gate, unlock queue ----
 * Registry alone renders ZERO frames. A frame/photo may render
 * inline only through classifyFeedFrame + frameCreditOk below:
 * public/authorized, credited, timestamped, not BLOCKED/LINK_OUT.
 * Search with no match is NO_FEED — never a guessed camera. */
export const WORLD_FEED_KINDS:FeedPlaceKind[]=['CITY','TOWN','PARK','STREET','WATERWAY','BRIDGE','PORT','LANDMARK'];
export const WORLD_FEED_TRUTHS:FeedTruth[]=['LIVE','SNAPSHOT','STALE','UNMEASURED','NOT_CONNECTED','BLOCKED','NO_FEED','GAP','LINK_OUT'];
export function feedProvidersFor(f:{kind?:FeedPlaceKind|'ALL';truth?:FeedTruth|'ALL';query?:string}={}):WorldFeedProvider[]{
 const q=(f.query||'').trim().toLowerCase();
 return WORLD_FEED_PROVIDERS.filter(x=>
  (!f.kind||f.kind==='ALL'||x.kinds.includes(f.kind))&&
  (!f.truth||f.truth==='ALL'||x.truth===f.truth)&&
  (!q||`${x.label} ${x.region} ${x.source} ${x.kinds.join(' ')}`.toLowerCase().includes(q)));
}
export interface PlaceFeedVerdict{truth:FeedTruth;providers:WorldFeedProvider[];note:string}
export function placeFeedVerdict(query:string,kind?:FeedPlaceKind):PlaceFeedVerdict{
 const providers=feedProvidersFor({query,kind});
 if(!providers.length)return{truth:'NO_FEED',providers,note:'NO_FEED: no verified public/authorized provider matches this place yet. Never fake, never private.'};
 if(providers.every(x=>x.truth==='BLOCKED'))return{truth:'BLOCKED',providers,note:'BLOCKED: provider exists but rights/approval unsigned — no ingest until approved/signed.'};
 if(providers.some(x=>x.truth==='UNMEASURED'))return{truth:'UNMEASURED',providers,note:'UNMEASURED: provider registered; LIVE/SNAPSHOT only from a measured fetch timestamp + credit.'};
 if(providers.some(x=>x.truth==='LINK_OUT'))return{truth:'LINK_OUT',providers,note:'LINK_OUT: open at provider only; no embed/rebroadcast without permission.'};
 return{truth:'NOT_CONNECTED',providers,note:'NOT_CONNECTED: provider known, not wired/verified for this place yet = GAP until wired.'};
}
export interface FeedFrameInput{providerTruth:FeedTruth;media:'VIDEO'|'SNAPSHOT'|'PHOTO';
 fetchedAtMs?:number|null;capturedAtMs?:number|null;nowMs:number;
 source?:string;attribution?:string;publicAuthorized?:boolean;
 faceRecognition?:boolean;peopleTracking?:boolean}
export function frameCreditOk(f:FeedFrameInput):boolean{
 const ts=f.media==='PHOTO'?f.capturedAtMs:f.fetchedAtMs;
 return f.publicAuthorized===true&&!!f.source?.trim()&&!!f.attribution?.trim()
  &&typeof ts==='number'&&Number.isFinite(ts)&&ts<=f.nowMs
  &&f.faceRecognition!==true&&f.peopleTracking!==true;
}
export function classifyFeedFrame(f:FeedFrameInput):{truth:FeedTruth;canRenderInline:boolean;reason:string}{
 if(f.faceRecognition||f.peopleTracking)return{truth:'NO_FEED',canRenderInline:false,reason:'Excluded: face recognition / people tracking never allowed.'};
 if(f.publicAuthorized!==true)return{truth:'NO_FEED',canRenderInline:false,reason:'Excluded: not verified public/authorized.'};
 if(['BLOCKED','LINK_OUT','NO_FEED','GAP','NOT_CONNECTED'].includes(f.providerTruth))
  return{truth:f.providerTruth,canRenderInline:false,reason:`${f.providerTruth}: no inline frame until rights/wiring verified.`};
 if(!frameCreditOk(f))return{truth:'UNMEASURED',canRenderInline:false,reason:'UNMEASURED: source + credit + real timestamp required with every frame/photo.'};
 const ts=(f.media==='PHOTO'?f.capturedAtMs:f.fetchedAtMs) as number;
 const age=f.nowMs-ts;
 if(f.media==='PHOTO')return age>365*864e5
  ?{truth:'STALE',canRenderInline:true,reason:'STALE street/real photo: capture date + credit shown, never live.'}
  :{truth:'SNAPSHOT',canRenderInline:true,reason:'Real photo snapshot: capture date + credit shown, never live.'};
 if(age>15*6e4)return{truth:'STALE',canRenderInline:true,reason:'STALE: frame older than 15 minutes, age shown.'};
 if(f.media==='VIDEO'&&age<=6e4)return{truth:'LIVE',canRenderInline:true,reason:'LIVE only: measured fetch within 60s, source+timestamp+credit shown.'};
 return{truth:'SNAPSHOT',canRenderInline:true,reason:'SNAPSHOT: still frame, age shown, never called live video.'};
}
export function worldFeedUnlockQueue(){
 const rank:Record<string,number>={BLOCKED:0,NOT_CONNECTED:1,UNMEASURED:2,LINK_OUT:3};
 return WORLD_FEED_PROVIDERS.filter(x=>x.truth in rank)
  .map((x,i)=>({x,i})).sort((a,b)=>rank[a.x.truth]-rank[b.x.truth]||a.i-b.i)
  .map(({x})=>({id:x.id,label:x.label,truth:x.truth,
   next:x.truth==='BLOCKED'?'Owner approval/signature first — no ingest before it.'
    :x.truth==='NOT_CONNECTED'?'Verify public terms/licence, then wire server-side; until then GAP.'
    :x.truth==='LINK_OUT'?'Link-out only unless written embed permission arrives.'
    :'Measure a real fetch timestamp + credit before any LIVE/SNAPSHOT label.'}));
}
export function worldFeedsDepth(){
 const by=(k:(x:WorldFeedProvider)=>string[])=>Object.fromEntries(
  [...new Set(WORLD_FEED_PROVIDERS.flatMap(k))].sort().map(v=>[v,WORLD_FEED_PROVIDERS.filter(x=>k(x).includes(v)).length]));
 return{byTruth:by(x=>[x.truth]),byKind:by(x=>x.kinds),
  gatewayNamed:WORLD_FEED_PROVIDERS.filter(x=>x.gatewayAction).length,
  renderableFromRegistryAlone:0,unlockQueue:worldFeedUnlockQueue().length,
  note:'Registry renders 0 frames alone; inline needs classifyFeedFrame + credit gate.'};
}
