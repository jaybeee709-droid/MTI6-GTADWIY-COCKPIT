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
