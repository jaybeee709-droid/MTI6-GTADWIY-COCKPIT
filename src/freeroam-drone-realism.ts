/* Free-Roam + Drone realism providers (2026-12-26, owner ask:
 * "Cesium and other providers — APIs or wireless, sockets, HTTPS,
 * RPC? ... each place in Free-Roam and drone mode: water, buildings,
 * people, animals, sky, everything looks real").
 *
 * Plain answer, locked in data below:
 * - The LOOK comes from HTTPS tile/API providers (Google photoreal
 *   mesh, Cesium ion terrain/buildings, Esri/GIBS/OSM imagery) plus
 *   LOCAL CesiumJS rendering (sky, sun, moon, fog, water shine).
 * - PEOPLE and ANIMALS in the scene are LOCAL SIMULATION, labelled
 *   SIM — never real people or real animals tracked live. Real-face
 *   avatar APIs and wildlife data are candidates, NOT_CONNECTED.
 * - LIVE PLANES ride HTTPS (adsb.lol gateway, tap query) as
 *   realistic aircraft models with measured-age truth. Live
 *   BOATS are NOT_CONNECTED (no AIS leg; AISStream DEAD).
 *   SOCKETS (WebSocket) stay candidate for pushed streams.
 * - WIRELESS is Daniel's device only (GPS/compass position, owner
 *   tap) — it places YOU, it does not paint the world.
 * - RPC is crypto-chain reading. It does NOT make maps look real
 *   and is never used for scenery. Execution stays DISABLED.
 * Pure data + decision helper: NO fetch, NO token value, NO credit
 * use. Dated imagery is never claimed live. CAN_EXECUTE=false. */
export const REALISM_CAN_EXECUTE=false as const;
export type RealismElement='BUILDINGS'|'GROUND_TERRAIN'|'TREES_NATURE'
 |'WATER'|'SKY_SUN'|'WEATHER_CLOUDS'|'PEOPLE'|'ANIMALS'|'VEHICLES'
 |'STREET_LEVEL'|'NIGHT'|'YOUR_POSITION'|'LIVE_MOVING';
export type RealismTransport='HTTPS_TILES_API'|'HTTPS_API'
 |'LOCAL_CESIUMJS'|'LOCAL_SIM'|'WEBSOCKET_LIVE'|'DEVICE_WIRELESS'
 |'RPC_NOT_FOR_MAPS';
export type RealismState='KEY_STORED_PREVIEW_ONLY'|'WIRED_FREE'
 |'WIRED_LOCAL'|'WIRED_LOCAL_SIM'|'RECORDED_LIVE_PAINTED_ON_TAP'
 |'KEY_STORED_NOT_WIRED'|'CANDIDATE_NOT_CONNECTED'
 |'OWNER_TAP_ONLY'|'NOT_USED_FOR_SCENERY';
export interface RealismProvider{id:string;element:RealismElement;
 provider:string;transport:RealismTransport;state:RealismState;
 rank:number; /* 1 = most real for its element */
 truth:string;fallback:string;attribution:string;
 tapOnly:boolean;datedNotLive:boolean;simulated:boolean}
const P=(p:RealismProvider)=>p;
export const REALISM_PROVIDERS:RealismProvider[]=[
 P({id:'google-photoreal-buildings',element:'BUILDINGS',rank:1,
  provider:'Google Photorealistic 3D Tiles via Cesium ion (2275207)',
  transport:'HTTPS_TILES_API',state:'KEY_STORED_PREVIEW_ONLY',
  truth:'Real photogrammetry: building walls/roofs, trees and ground texture baked into 3D tiles. Most real Free-Roam/Drone look that exists. Token stored in Netlify (preview only); load still UNMEASURED until the dated ULTRA preview test.',
  fallback:'OSM Buildings shapes + Esri dated aerial',
  attribution:'Google via Cesium ion',tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'osm-buildings-shapes',element:'BUILDINGS',rank:2,
  provider:'Cesium OSM Buildings (ion 96188)',
  transport:'HTTPS_TILES_API',state:'KEY_STORED_PREVIEW_ONLY',
  truth:'Real building footprints extruded to real heights, plain walls — shape real, surface not photographic. Fallback tier only, never stacked under Google.',
  fallback:'Flat aerial imagery, no buildings',
  attribution:'© OpenStreetMap contributors via Cesium ion',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'cesium-world-terrain',element:'GROUND_TERRAIN',rank:1,
  provider:'Cesium World Terrain (ion 1)',
  transport:'HTTPS_TILES_API',state:'KEY_STORED_PREVIEW_ONLY',
  truth:'Real elevation mesh: hills, valleys and shoreline shape true; surface only as real as the imagery draped on it.',
  fallback:'Flat ellipsoid + free imagery',attribution:'Cesium ion',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'esri-aerial-ground',element:'GROUND_TERRAIN',rank:2,
  provider:'Esri World Imagery (Maxar/Earthstar)',
  transport:'HTTPS_TILES_API',state:'WIRED_FREE',
  truth:'Dated satellite photo tiles, keyless — sharpest free ground/roof/water colour at street zoom where coverage exists. Dated, never live, never upscaled.',
  fallback:'NASA GIBS + OSM streets',
  attribution:'Esri, Maxar, Earthstar Geographics',
  tapOnly:false,datedNotLive:true,simulated:false}),
 P({id:'google-trees',element:'TREES_NATURE',rank:1,
  provider:'Trees baked into Google photoreal mesh',
  transport:'HTTPS_TILES_API',state:'KEY_STORED_PREVIEW_ONLY',
  truth:'Real tree canopies where Google captured them, part of the same mesh — no separate tree provider connected.',
  fallback:'Green ground colour from dated aerial; no fake trees claimed real',
  attribution:'Google via Cesium ion',tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'cesium-water-effect',element:'WATER',rank:1,
  provider:'CesiumJS globe water effect over dated ocean/river imagery',
  transport:'LOCAL_CESIUMJS',state:'WIRED_LOCAL',
  truth:'Local water shine/normal rendering (showWaterEffect) so seas/rivers catch light; water colour itself comes from dated GIBS/Esri imagery — never live water, no waves provider connected.',
  fallback:'Imagery water colour only',attribution:'CesiumJS / NASA GIBS / Esri',
  tapOnly:false,datedNotLive:true,simulated:false}),
 P({id:'gibs-ocean',element:'WATER',rank:2,
  provider:'NASA GIBS Blue Marble bathymetry + ocean layers',
  transport:'HTTPS_TILES_API',state:'WIRED_FREE',
  truth:'Whole-Earth dated ocean depth/colour picture for far zoom; coarse at street zoom, never a live sea state.',
  fallback:'Built-in Natural Earth 2D geography',attribution:'NASA GIBS',
  tapOnly:false,datedNotLive:true,simulated:false}),
 P({id:'cesium-sky-sun-moon',element:'SKY_SUN',rank:1,
  provider:'CesiumJS sky atmosphere + sun + moon + stars, real clock',
  transport:'LOCAL_CESIUMJS',state:'WIRED_LOCAL',
  truth:'Local rendering: blue atmosphere limb, sun/moon discs and star sky positioned from the real current time, so dawn/noon/night match the clock. Adds light, never fake geography.',
  fallback:'Flat sky colour, graphics AUTO step-down',
  attribution:'CesiumJS (Apache-2.0)',
  tapOnly:false,datedNotLive:true,simulated:false}),
 P({id:'cesium-fog',element:'WEATHER_CLOUDS',rank:2,
  provider:'CesiumJS distance fog (local)',
  transport:'LOCAL_CESIUMJS',state:'WIRED_LOCAL',
  truth:'Local haze so distant tiles fade like real air; it is a look, not measured weather.',
  fallback:'No fog',attribution:'CesiumJS (Apache-2.0)',
  tapOnly:false,datedNotLive:true,simulated:false}),
 P({id:'openweather-sky-data',element:'WEATHER_CLOUDS',rank:1,
  provider:'OpenWeather current weather (gateway, free tier only)',
  transport:'HTTPS_API',state:'RECORDED_LIVE_PAINTED_ON_TAP',
  truth:'Real measured weather data recorded LIVE via gateway 2026-12-18 (dated, not remeasured); painted on owner tap only (WEATHER SKY, weather-sky-paint.ts): fog/cloud/precip sky from the reported condition, dated/stale/NOT_CONNECTED/NO_DATA labelled, never invented. One Call card tier never enabled.',
  fallback:'Local fog/sky only, weather NO_DATA',
  attribution:'OpenWeather',tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'windy-weather',element:'WEATHER_CLOUDS',rank:3,
  provider:'Windy weather layers',transport:'HTTPS_API',
  state:'KEY_STORED_NOT_WIRED',
  truth:'Key name stored in Netlify Dec 2026 but no scene leg wired or tested — KEY_STORED is not connected.',
  fallback:'OpenWeather data / local sky',attribution:'Windy',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'npc-people-sim',element:'PEOPLE',rank:2,
  provider:'Simulated NPC people in Cesium scene (24, stroll loops)',
  transport:'LOCAL_SIM',state:'WIRED_LOCAL_SIM',
  truth:'SIMULATED life so streets feel alive — labelled sim, never real people, never tracking anyone. STAR/Tribe/Angel bots stand with them.',
  fallback:'Bots only, empty streets',attribution:'MTI6 local simulation',
  tapOnly:false,datedNotLive:true,simulated:true}),
 P({id:'avatar-face-apis',element:'PEOPLE',rank:1,
  provider:'Photoreal live-face APIs (Simli/Tavus/Anam class)',
  transport:'HTTPS_API',state:'CANDIDATE_NOT_CONNECTED',
  truth:'Candidate for real-looking talking bot faces (see avatar-realistic-apis registry); no account/key/session connected, no minutes consumed.',
  fallback:'Local realistic bot figures + NPC sim',
  attribution:'Provider named at signup; none connected',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'animals-sim',element:'ANIMALS',rank:2,
  provider:'Simulated birds + ground critters in Cesium scene',
  transport:'LOCAL_SIM',state:'WIRED_LOCAL_SIM',
  truth:'SIMULATED birds circling and critters strolling, labelled SIM — never a claim a real animal is there now.',
  fallback:'No animals in scene',attribution:'MTI6 local simulation',
  tapOnly:false,datedNotLive:true,simulated:true}),
 P({id:'wildlife-data',element:'ANIMALS',rank:1,
  provider:'Wildlife observation data (eBird/Movebank class)',
  transport:'HTTPS_API',state:'CANDIDATE_NOT_CONNECTED',
  truth:'Candidate for where animals were really seen (dated observations, gaps stay NO_DATA); nothing connected, no live animal position claimed.',
  fallback:'Simulated animals only, labelled SIM',
  attribution:'Provider named at signup; none connected',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'vehicles-sim',element:'VEHICLES',rank:2,
  provider:'Simulated realistic vehicle models in Cesium scene (car/truck/bus/boat/ship/plane/helicopter parts, true-metre dims, LOD)',
  transport:'LOCAL_SIM',state:'WIRED_LOCAL_SIM',
  truth:'SIMULATED vehicle models so roads/water/sky feel alive — never real cars, boats or planes, never tracking. Parked cars in Google mesh are dated photo texture. Live traffic NOT_CONNECTED.',
  fallback:'No moving vehicles',attribution:'MTI6 local simulation',
  tapOnly:false,datedNotLive:true,simulated:true}),
 P({id:'panoramax-street',element:'STREET_LEVEL',rank:1,
  provider:'Panoramax open street-level photos',
  transport:'HTTPS_API',state:'CANDIDATE_NOT_CONNECTED',
  truth:'Candidate ground-truth photos at a pin where contributors captured them; coverage gaps stay NO_DATA, photos dated.',
  fallback:'Photoreal mesh / aerial tile',
  attribution:'Panoramax contributors (verify before wiring)',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'black-marble-night',element:'NIGHT',rank:1,
  provider:'NASA GIBS Black Marble night lights + local terminator',
  transport:'HTTPS_TILES_API',state:'WIRED_FREE',
  truth:'Dated city-glow composite in the GIBS catalog plus real-clock sun shading; not tonight live.',
  fallback:'Night shading only',attribution:'NASA GIBS',
  tapOnly:false,datedNotLive:true,simulated:false}),
 P({id:'device-gps-compass',element:'YOUR_POSITION',rank:1,
  provider:'Daniel device GPS + compass (Galaxy/tablet)',
  transport:'DEVICE_WIRELESS',state:'OWNER_TAP_ONLY',
  truth:'Wireless device sensors place YOU and your heading in Free-Roam/Drone, owner tap + permission only; they do not paint buildings/water/sky.',
  fallback:'Saved One Map pin',attribution:'Device sensors, permission-gated',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'live-aircraft-adsb',element:'LIVE_MOVING',rank:1,
  provider:'adsb.lol aircraft via gateway flights.nearby (keyless HTTPS, tap query)',
  transport:'HTTPS_API',state:'RECORDED_LIVE_PAINTED_ON_TAP',
  truth:'Real aircraft positions painted as realistic plane models on tap only, no polling. Per-record LIVE/DELAYED/STALE/NO_DATA from measured seen-age; dead-reckoned position labelled ESTIMATED. Route never invented (not in ADS-B).',
  fallback:'SIM plane models, labelled SIM',
  attribution:'adsb.lol',tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'live-moving-sockets',element:'LIVE_MOVING',rank:2,
  provider:'Live ships AIS / pushed streams (WebSocket class)',
  transport:'WEBSOCKET_LIVE',state:'CANDIDATE_NOT_CONNECTED',
  truth:'Live boats NOT_CONNECTED — no AIS gateway leg yet. Candidate Digitraffic AIS (keyless, Finland/Baltic). AISStream is DEAD (shuts down 2026-12-31, do not get); no live ship claimed, zero fake boats shown.',
  fallback:'SIM boat/ship models, labelled SIM',
  attribution:'Provider named at signup; none connected',
  tapOnly:true,datedNotLive:true,simulated:false}),
 P({id:'rpc-not-scenery',element:'LIVE_MOVING',rank:9,
  provider:'Blockchain RPC endpoints',
  transport:'RPC_NOT_FOR_MAPS',state:'NOT_USED_FOR_SCENERY',
  truth:'RPC reads crypto chains (observation only, execution DISABLED). It does not make water/buildings/sky look real and is never used for scenery.',
  fallback:'Not applicable — scenery uses HTTPS tiles + local rendering',
  attribution:'MTI6 truth record',tapOnly:false,datedNotLive:true,simulated:false})];
export const REALISM_ELEMENTS=[...new Set(REALISM_PROVIDERS.map(p=>p.element))];
export const realismProvider=(id:string)=>REALISM_PROVIDERS.find(p=>p.id===id)??null;
export const realismByElement=(e:RealismElement)=>
 REALISM_PROVIDERS.filter(p=>p.element===e).sort((a,b)=>a.rank-b.rank);
export type RoamMode='FREE_ROAM'|'DRONE';
export interface RealismInput{mode:RoamMode;ultraTap:boolean;hasToken:boolean;
 googleLoaded:boolean;webgl:boolean;online:boolean;altitudeM:number}
export interface RealismDecision{tier:'GOOGLE_PHOTOREAL'|'TERRAIN_BUILDINGS_AERIAL'
 |'FREE_AERIAL'|'BUILT_IN_2D';mode:RoamMode;elements:Record<string,string>;
 honestLabel:string;peopleSimulated:true;animalsSimulated:true;
 rpcForScenery:false;socketLiveClaimed:false}
/* One winner per element for the exact place/mode. Drone = same
 * world from altitude (gimbal), Free-Roam = ground/street height;
 * providers do not change, only camera + detail step-down. */
export function decideRealism(i:RealismInput):RealismDecision{
 const base={mode:i.mode,peopleSimulated:true as const,
  animalsSimulated:true as const,rpcForScenery:false as const,
  socketLiveClaimed:false as const};
 if(!i.webgl)return{...base,tier:'BUILT_IN_2D',
  elements:{BUILDINGS:'built-in-2d',WATER:'built-in-2d',SKY_SUN:'built-in-2d',
   PEOPLE:'npc-people-sim',ANIMALS:'animals-sim'},
  honestLabel:'2D MAP — built-in geography only; people/animals SIM, no live tiles.'};
 if(i.ultraTap&&i.hasToken&&i.online&&i.googleLoaded)
  return{...base,tier:'GOOGLE_PHOTOREAL',
   elements:{BUILDINGS:'google-photoreal-buildings',GROUND_TERRAIN:'google-photoreal-buildings',
    TREES_NATURE:'google-trees',WATER:'cesium-water-effect',SKY_SUN:'cesium-sky-sun-moon',
    WEATHER_CLOUDS:'cesium-fog',PEOPLE:'npc-people-sim',ANIMALS:'animals-sim',
    VEHICLES:'vehicles-sim',NIGHT:'black-marble-night'},
   honestLabel:`${i.mode==='DRONE'?'Drone':'Free-Roam'} photorealistic 3D — dated imagery, not live; people/animals/vehicles SIM.`};
 if(i.ultraTap&&i.hasToken&&i.online)
  return{...base,tier:'TERRAIN_BUILDINGS_AERIAL',
   elements:{BUILDINGS:'osm-buildings-shapes',GROUND_TERRAIN:'cesium-world-terrain',
    TREES_NATURE:'esri-aerial-ground',WATER:'cesium-water-effect',SKY_SUN:'cesium-sky-sun-moon',
    WEATHER_CLOUDS:'cesium-fog',PEOPLE:'npc-people-sim',ANIMALS:'animals-sim',
    VEHICLES:'vehicles-sim',NIGHT:'black-marble-night'},
   honestLabel:'Terrain + building shapes + dated aerial — Google photoreal unavailable, stepped down honestly; people/animals SIM.'};
 return{...base,tier:'FREE_AERIAL',
  elements:{BUILDINGS:'esri-aerial-ground',GROUND_TERRAIN:'esri-aerial-ground',
   TREES_NATURE:'esri-aerial-ground',WATER:'gibs-ocean',SKY_SUN:'cesium-sky-sun-moon',
   WEATHER_CLOUDS:'cesium-fog',PEOPLE:'npc-people-sim',ANIMALS:'animals-sim',
   VEHICLES:'vehicles-sim',NIGHT:'black-marble-night'},
  honestLabel:'Free dated satellite/street tiles + local sky/water — not live, not photoreal mesh; people/animals SIM.'};}
export function realismViolations():string[]{const v:string[]=[];
 const ids=new Set<string>();
 for(const p of REALISM_PROVIDERS){
  if(ids.has(p.id))v.push(`dup-${p.id}`);ids.add(p.id);
  if(!p.attribution)v.push(`no-attribution-${p.id}`);
  if(!p.fallback)v.push(`no-fallback-${p.id}`);
  if(!p.datedNotLive)v.push(`live-claim-${p.id}`);
  if(p.transport==='LOCAL_SIM'&&!p.simulated)v.push(`sim-unlabelled-${p.id}`);
  if(p.simulated&&!p.truth.includes('SIM'))v.push(`sim-truth-missing-${p.id}`);
  if(p.transport==='RPC_NOT_FOR_MAPS'&&p.state!=='NOT_USED_FOR_SCENERY')
   v.push(`rpc-scenery-${p.id}`);
  if(p.transport==='WEBSOCKET_LIVE'&&p.state!=='CANDIDATE_NOT_CONNECTED')
   v.push(`socket-claimed-live-${p.id}`);
  if(p.state==='KEY_STORED_NOT_WIRED'&&!p.truth.includes('not connected'))
   v.push(`key-stored-claimed-connected-${p.id}`);}
 for(const e of ['BUILDINGS','WATER','SKY_SUN','PEOPLE','ANIMALS'] as RealismElement[])
  if(!realismByElement(e).length)v.push(`element-missing-${e}`);
 const g=decideRealism({mode:'DRONE',ultraTap:true,hasToken:true,
  googleLoaded:true,webgl:true,online:true,altitudeM:300});
 if(g.elements.BUILDINGS!=='google-photoreal-buildings')v.push('drone-not-photoreal');
 if(g.rpcForScenery||g.socketLiveClaimed)v.push('transport-lie');
 if(!g.peopleSimulated||!g.animalsSimulated)v.push('life-claimed-real');
 return v;}
