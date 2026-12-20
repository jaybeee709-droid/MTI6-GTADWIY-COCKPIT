/* World Zoom — every city/town/street/building/boat/nature layer.
 * PUBLIC / AUTHORIZED sources only. No private tracking, no GPS/
 * wifi/Bluetooth people tracking, no face ID, no suspect tracking.
 * Crime: official police tip link-out only. Honest NOT_CONNECTED /
 * NO_DATA / GAP — never fabricated names, photos, feeds or money.
 * Registry alone fetches nothing; LIVE needs measured fetch+credit. */
export type ZoomKind='CITY'|'TOWN'|'STREET'|'BUILDING'|'CAR_TRAFFIC'|'BOAT'|'STREAM'|'HILL'|'MOUNTAIN'|'FOREST'|'SWAMP'|'RIVER'|'LAKE'|'BRIDGE'|'PHOTO'|'LIVE_FEED'|'NEWS'|'INVEST_SIGNAL';
export type ZoomTruth='LIVE'|'SNAPSHOT'|'STALE'|'UNMEASURED'|'NOT_CONNECTED'|'NO_DATA'|'GAP'|'LINK_OUT'|'BLOCKED';
export interface ZoomLayer{id:string;label:string;kinds:ZoomKind[];source:string;endpoint:string;
 licence:string;attribution:string;rateLimit:string;truth:ZoomTruth;coverage:string;investNote:string}
const L=(x:ZoomLayer)=>x;
export const WORLD_ZOOM_LAYERS:ZoomLayer[]=[
 L({id:'osm-names',label:'City/town/street/building names — OpenStreetMap',kinds:['CITY','TOWN','STREET','BUILDING','BRIDGE','RIVER','LAKE','FOREST'],source:'OSM Nominatim + Overpass (server-side)',endpoint:'nominatim search/reverse; overpass bbox POI/building',licence:'ODbL 1.0',attribution:'© OpenStreetMap contributors',rateLimit:'Nominatim max 1 req/s app-wide, no autocomplete/bulk; Overpass small bbox cached',truth:'NOT_CONNECTED',coverage:'World where mapped; unmapped = GAP, name never guessed',investNote:'Place context only — no money claim from a name'}),
 L({id:'wiki-photos-facts',label:'Real photos + place facts — Wikipedia/Wikimedia/Wikidata',kinds:['CITY','TOWN','BUILDING','BRIDGE','MOUNTAIN','LAKE','PHOTO'],source:'Wikipedia geosearch/summary, Commons per-file, Wikidata CC0',endpoint:'wikipedia geosearch + summary; wikidata search',licence:'CC BY-SA text; per-file photo licence',attribution:'Author + licence + source link always',rateLimit:'Cache summaries; honour 429/Retry-After',truth:'UNMEASURED',coverage:'No verified photo+credit = GAP pictureless, never AI fill',investNote:'Tourism/landmark context, not a return promise'}),
 L({id:'street-photos',label:'Street photos — Mapillary/KartaView/Panoramax',kinds:['STREET','CITY','TOWN','BUILDING','PHOTO'],source:'CC BY-SA street imagery providers',endpoint:'provider public APIs (token server-side where required)',licence:'CC BY-SA 4.0 / per-picture',attribution:'Creator + provider + capture date',rateLimit:'Cache; old photo = STALE',truth:'NOT_CONNECTED',coverage:'Patchy crowdsourced; none = GAP',investNote:'Street condition context only'}),
 L({id:'public-cameras',label:'Public live feeds — agency cameras only',kinds:['CITY','TOWN','STREET','CAR_TRAFFIC','BRIDGE','LIVE_FEED'],source:'DOT/511/TfL/agency public cams (see World Feeds registry)',endpoint:'per-agency allowlist only',licence:'Per-agency terms, verify before wiring',attribution:'Agency + timestamp with every frame',rateLimit:'Selected camera only, stills 10-60s+',truth:'BLOCKED',coverage:'NYC DOT/511NY BLOCKED unsigned; elsewhere NO_FEED until licensed',investNote:'Traffic flow context; no private/business cams ever'}),
 L({id:'boats-ais',label:'Boats/ships — public AIS (Digitraffic model)',kinds:['BOAT','RIVER','LAKE','BRIDGE'],source:'Fintraffic Digitraffic AIS, Finnish/Baltic waters',endpoint:'meri.digitraffic.fi ais locations/vessels',licence:'CC BY 4.0',attribution:'Source: Fintraffic / digitraffic.fi',rateLimit:'60 req/min/IP keyless; prefer MQTT',truth:'NOT_CONNECTED',coverage:'Regional only, Class A, fishing filtered; outside = NOT_CONNECTED, never 0 boats',investNote:'Port/shipping activity signal, AIS self-reported/spoofable'}),
 L({id:'planes-adsb',label:'Planes — public ADS-B (adsb.lol)',kinds:['CITY','LIVE_FEED'],source:'adsb.lol public broadcast',endpoint:'api.adsb.lol v2 point radius',licence:'ODbL 1.0',attribution:'adsb.lol + position time',rateLimit:'~500 req/day/IP keyless — shared cache, minutes apart',truth:'UNMEASURED',coverage:'Receiver coverage varies; stale track dropped, never extrapolated live',investNote:'Airport activity context; no owner/personal lookup'}),
 L({id:'nature-geo',label:'Hills/mountains/forest/swamps/rivers/lakes/streams — geography',kinds:['HILL','MOUNTAIN','FOREST','SWAMP','RIVER','LAKE','STREAM'],source:'OSM natural tags + USGS + Open-Meteo marine/elevation context',endpoint:'overpass natural/waterway; USGS feeds',licence:'ODbL / US public domain / CC BY',attribution:'OSM contributors; USGS; Open-Meteo',rateLimit:'Small bbox cached; USGS poll sparingly',truth:'NOT_CONNECTED',coverage:'Named features where mapped/gauged; else GAP',investNote:'Land/water/tourism context; flood/drought risk flag, not advice'}),
 L({id:'weather-alerts',label:'Weather + quakes at any zoom',kinds:['CITY','TOWN','MOUNTAIN','FOREST','RIVER','LAKE'],source:'Open-Meteo + USGS earthquake GeoJSON',endpoint:'open-meteo forecast; usgs summary feeds',licence:'CC BY 4.0 (free tier non-commercial caution); USGS public domain',attribution:'Open-Meteo; U.S. Geological Survey',rateLimit:'Open-Meteo free caps; USGS hour feed ≤1/min',truth:'UNMEASURED',coverage:'Failure = NOT_CONNECTED, never 0° / “no earthquakes”',investNote:'Risk/opportunity context with timestamp'}),
 L({id:'news-gdelt',label:'Local + world news by place — GDELT/RSS',kinds:['CITY','TOWN','NEWS','INVEST_SIGNAL'],source:'GDELT DOC + publisher RSS headlines',endpoint:'gdelt doc ArtList place query',licence:'GDELT free with citation; article text publisher-owned',attribution:'Publisher + link; gdeltproject.org citation',rateLimit:'1 req/5s, cache hard, user-action only',truth:'NOT_CONNECTED',coverage:'Headline+link only, never scraped full text, never invented',investNote:'News can move money — signal labelled UNVERIFIED until sourced'}),
 L({id:'invest-signals',label:'Invest / make-money signals in place info',kinds:['INVEST_SIGNAL','CITY','TOWN','BOAT','NEWS'],source:'Existing MTI6 intel/earning/DEX registries (paper)',endpoint:'internal registries, no new feed claimed',licence:'Internal',attribution:'Source + timestamp per signal',rateLimit:'Registry read only',truth:'UNMEASURED',coverage:'Signal only where evidence exists; else NO_DATA, never $0, never guaranteed',investNote:'Prepare-only, caps/stops, owner approves; CAN_EXECUTE=false'}),
];
export const WORLD_ZOOM_RULES=[
 'PUBLIC / AUTHORIZED ONLY','NO PRIVATE TRACKING','NO GPS/WIFI PEOPLE TRACKING',
 'NO FACE ID','NO SUSPECT TRACKING','CRIME = OFFICIAL POLICE TIP LINK ONLY',
 'SOURCE + TIMESTAMP + CREDIT WITH EVERY PHOTO/FEED','NONE = NO_DATA/GAP/NO_FEED',
 'INVEST SIGNALS UNVERIFIED, PREPARE-ONLY, NEVER GUARANTEED','CAN_EXECUTE=false',
 'DESCRIPTION ONLY WHEN CLICKED IN INFO/VIDEO AREA','PERSON = CLOTHING COLORS ONLY, NEVER IDENTITY',
 'CAR/THING = COLOR + TYPE ONLY, NEVER PLATE/OWNER',
] as const;
/** Official tip link-out only — MTI6 never tracks a person. */
export const POLICE_TIP_LINK={label:'Report crime — official police tips (NYC Crime Stoppers / local police non-emergency; emergency 911)',
 url:'https://www.nypdonline.org/link/653',note:'Link-out only. MTI6 does not identify, locate or track any person. Give police only what you personally witnessed.'};
export const WORLD_ZOOM_KINDS:ZoomKind[]=['CITY','TOWN','STREET','BUILDING','CAR_TRAFFIC','BOAT','STREAM','HILL','MOUNTAIN','FOREST','SWAMP','RIVER','LAKE','BRIDGE','PHOTO','LIVE_FEED','NEWS','INVEST_SIGNAL'];
export function zoomLayersFor(f:{kind?:ZoomKind|'ALL';query?:string}={}):ZoomLayer[]{
 const q=(f.query||'').trim().toLowerCase();
 return WORLD_ZOOM_LAYERS.filter(x=>(!f.kind||f.kind==='ALL'||x.kinds.includes(f.kind))
  &&(!q||`${x.label} ${x.source} ${x.coverage} ${x.kinds.join(' ')}`.toLowerCase().includes(q)));}
export function zoomVerdict(query:string,kind?:ZoomKind):{truth:ZoomTruth;layers:ZoomLayer[];note:string}{
 const layers=zoomLayersFor({query,kind});
 if(!layers.length)return{truth:'NO_DATA',layers,note:'NO_DATA/GAP: no public/authorized layer matches yet. Place stays honest — never fake photo, feed, name or money signal.'};
 if(layers.every(x=>x.truth==='BLOCKED'))return{truth:'BLOCKED',layers,note:'BLOCKED: rights/approval unsigned — no ingest until approved.'};
 if(layers.some(x=>x.truth==='UNMEASURED'))return{truth:'UNMEASURED',layers,note:'UNMEASURED: layer registered; LIVE only from measured fetch + timestamp + credit.'};
 return{truth:'NOT_CONNECTED',layers,note:'NOT_CONNECTED: source known, not wired/verified here yet = GAP until wired.'};}
export function worldZoomCoverage(){
 return{layers:WORLD_ZOOM_LAYERS.length,kinds:WORLD_ZOOM_KINDS.length,
  blocked:WORLD_ZOOM_LAYERS.filter(x=>x.truth==='BLOCKED').length,
  liveFromRegistryAlone:0,peopleTracking:'DISABLED',faceId:'DISABLED',canExecute:false,
  note:'Zoom registry renders 0 frames/photos alone; each needs source+timestamp+credit.'};}

/** Click-description: people/cars/things described ONLY when the
 * owner clicks them in the information/video area. Person =
 * clothing colors only. Car/thing = color + type only. Never
 * identity, face, plate, owner, location trail or tracking.
 * No selected public frame = NO_DATA, description never invented. */
export type ClickTargetKind='PERSON'|'CAR'|'THING';
export interface ClickDescription{kind:ClickTargetKind;clicked:true;truth:ZoomTruth;
 clothingColors:string[]|null;colors:string[]|null;itemType:string|null;note:string}
export const CLICK_TARGETS:{kind:ClickTargetKind;label:string;fields:string}[]=[
 {kind:'PERSON',label:'👤 Person',fields:'clothing colors only'},
 {kind:'CAR',label:'🚗 Car',fields:'color + type only, no plate/owner'},
 {kind:'THING',label:'📦 Thing',fields:'color + type only'},
];
export function describeOnClick(kind:ClickTargetKind,clicked:boolean,
 seen?:{clothingColors?:string[];colors?:string[];itemType?:string}):ClickDescription|null{
 if(!clicked)return null; // nothing shown until clicked
 const clean=(a?:string[])=>a?.map(x=>String(x).trim().toLowerCase())
  .filter(x=>/^[a-z][a-z -]{0,24}$/.test(x)).slice(0,6)||null;
 const clothing=kind==='PERSON'?clean(seen?.clothingColors):null;
 const colors=kind!=='PERSON'?clean(seen?.colors):null;
 const itemType=kind!=='PERSON'&&seen?.itemType&&/^[a-z][a-z -]{0,40}$/i.test(seen.itemType)
  ?seen.itemType.trim():null;
 const has=!!(clothing?.length||colors?.length||itemType);
 return{kind,clicked:true,truth:has?'SNAPSHOT':'NO_DATA',
  clothingColors:clothing?.length?clothing:null,colors:colors?.length?colors:null,itemType,
  note:has?'Description from the clicked public frame only. No identity, plate, owner or tracking.'
   :'NO_DATA: no public frame selected yet, so no description is invented. Connect/select a public feed, click the person, car or thing, and only then its clothing/color/type description shows here.'};}
