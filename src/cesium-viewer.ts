/* CesiumJS live viewer — library lazy-loaded from pinned CDN on
 * owner tap only (bundling ~1.15MB gzip, over ceiling; Apache-2.0).
 * Token-free free layers: NASA GIBS Blue Marble (dated, z<=8), OSM
 * detail (attribution). Cesium ion = ONE free Community account,
 * owner sign-up tap, token pasted in-app only (never chat/code/
 * GitHub); Ultra assets load once, quota step-down to free layers.
 * Imagery dated, never live. CAN_EXECUTE=false. */
export const CESIUM_CDN='https://cesium.com/downloads/cesiumjs/releases/1.147/Build/Cesium';
export {ION_SIGNUP,loadIonToken,saveIonToken} from './ion-token';
/* Exact-tile free stack (map-tile-photoreal-design.ts): GIBS far,
 * Esri dated aerial detail, OSM streets/labels. All dated, never
 * live; attribution credits ride every layer. */
export const FREE_LAYERS=[
 {credit:'NASA GIBS',max:8,
  url:'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'},
 {credit:'Esri, Maxar, Earthstar Geographics',max:19,
  url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'},
 {credit:'© OpenStreetMap',max:19,url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png'}] as const;
type Any=Record<string,any>;
let loading:Promise<Any>|null=null;
function loadCesium():Promise<Any>{
 const w=window as Any;if(w.Cesium)return Promise.resolve(w.Cesium);
 loading??=new Promise((res,rej)=>{
  const css=document.createElement('link');css.rel='stylesheet';css.href=`${CESIUM_CDN}/Widgets/widgets.css`;document.head.append(css);
  const sc=document.createElement('script');sc.src=`${CESIUM_CDN}/Cesium.js`;
  sc.onload=()=>w.Cesium?res(w.Cesium):(loading=null,rej(new Error('missing')));
  sc.onerror=()=>{loading=null;rej(new Error('CDN unreachable'));};
  document.head.append(sc);});
 return loading;}
import {canStartGoogle,loadQuota,recordRootStart,resolveQMode} from './cesium-yahawah';
import {CANONICAL_TRIBE,APPROVED_ANGELS} from './principal-registry';
import {loadEarth,saveEarth} from './ultra-hd-earth';
import {poseAt,strollAt} from './bot-animation';
import {planTileSections,type GraphicsTier,type SectionPlan} from './world-tile-sections';
import {loadBubblePrefs,planBubble,type BubblePlan,type BubbleProfile,type BubbleSurface} from './reality-bubble';
export {BUBBLE_ZONES,BUILTIN_PROFILES} from './reality-bubble';
import {paintCesiumWeatherSky,type WeatherSkyPaintHandle,type WeatherSkyPaintPlan} from './weather-sky-paint';
export {fetchWeatherSky,planWeatherSky,WEATHER_SKY_NOT_CONNECTED_LABEL,type WeatherSkyPaintPlan} from './weather-sky-paint';
export {TILE_SECTIONS,planTileSections} from './world-tile-sections';
import {paintAmbientTiles,type AmbientPaintHandle} from './ambient-tile-renderer';
export {planAmbientTiles,AMBIENT_SIMULATED_LABEL} from './ambient-tile-renderer';
import {paintVehicleModels,planLiveAircraft,planLiveShips,planSimVehicles,
 type LiveAircraftRecord,type LiveShipRecord,type VehiclePaintHandle}
 from './vehicle-realistic-models';
export {SHIP_LIVE_LABEL,VEHICLE_MODELS,planLiveAircraft,planSimVehicles,
 type LiveAircraftRecord,type LiveShipRecord} from './vehicle-realistic-models';
/* Wrapper caps (lane 20): the Cesium wrapper clamps every plan
 * value itself — a bubble/quality plan can never push the phone
 * past these, whatever it asks for. */
export const CESIUM_WRAPPER_CAPS={resolutionScaleMax:1,resolutionScaleMin:.4,
 cacheBytesMax:192*1024*1024,sseMin:2,sseMax:64} as const;
const clampScale=(v:number)=>Number.isFinite(v)
 ?Math.min(CESIUM_WRAPPER_CAPS.resolutionScaleMax,Math.max(CESIUM_WRAPPER_CAPS.resolutionScaleMin,v)):.75;
const clampCache=(v:number)=>Number.isFinite(v)
 ?Math.min(CESIUM_WRAPPER_CAPS.cacheBytesMax,Math.max(0,Math.round(v))):64*1024*1024;
const clampSse=(v:number)=>Number.isFinite(v)
 ?Math.min(CESIUM_WRAPPER_CAPS.sseMax,Math.max(CESIUM_WRAPPER_CAPS.sseMin,v)):16;
export const GLOBE_BOTS=['STAR',...CANONICAL_TRIBE,...APPROVED_ANGELS];
export const NPC_COUNT=24; /* simulated life, never real people */
export const ANIMAL_COUNT=20; /* 12 birds + 8 critters, SIM only,
 * never a real animal claimed there (freeroam-drone-realism.ts) */
export const VEHICLE_COUNT=8; /* SIM road models, never real cars */
export const SIM_AIRCRAFT_COUNT=3; /* 2 planes + 1 helicopter, SIM */
export const SIM_BOAT_COUNT=5; /* 4 boats + 1 ship, SIM; live AIS NOT_CONNECTED */
export interface GlobeHandle{destroy:()=>void;flyTo:(lat:number,lng:number,altKm:number)=>void;
 setTier:(id:string,token:string,scaleOverride?:number)=>Promise<string>;setBots:(on:boolean)=>void;setAnimation:(on:boolean)=>void;
 setWeatherSky:(plan:WeatherSkyPaintPlan|null)=>string[];
 sectionPlan:(tier:GraphicsTier,mode:'MAP'|'DRONE'|'FREE_ROAM')=>SectionPlan;
 applyBubble:(profile:BubbleProfile,surface:BubbleSurface)=>BubblePlan;
 /* Ambient tile renderer: SIMULATED grass/bugs/birds/animals/people
  * points, tier-capped, altitude-banded; null tier = off. */
 setAmbientTiles:(tier:GraphicsTier|null,mode:'MAP'|'DRONE'|'FREE_ROAM')=>string[];
 /* Realistic vehicle models: SIM showcase always labelled SIM;
  * live aircraft only from caller-fetched flights.nearby records
  * (tap query, no polling here); live ships ready for an AIS leg
  * that does not exist yet — empty records = honest NOT_CONNECTED. */
 setLiveAircraft:(records:LiveAircraftRecord[])=>string;
 setLiveShips:(records:LiveShipRecord[])=>string;
 /* Globe transport markers (globe-marker-paint seam, Lane B
  * cycle3): plan from transport-paint-model, mode law inside
  * (Story refused + cleared). DOUBLE-PAINT DECISION: exclusive
  * owner, last tap wins — painting markers clears live aircraft/
  * ship models and vice versa, so one observed vehicle never
  * paints twice. SIM showcase untouched. Module lazy-loaded on
  * first call; null plan clears markers, returns NO_DATA label. */
 setTransportMarkers:(mode:string,plan:import('./transport-paint-model').TransportPaintPlan|null)=>Promise<string>;}
export async function mountCesium(el:HTMLElement,lat:number,lng:number):Promise<GlobeHandle>{
 const C=await loadCesium();
 const mk=(l:typeof FREE_LAYERS[number])=>new C.ImageryLayer(new C.UrlTemplateImageryProvider(
  {url:l.url,maximumLevel:l.max,credit:l.credit}));
 const viewer=new C.Viewer(el,{baseLayer:mk(FREE_LAYERS[0]),baseLayerPicker:false,geocoder:false,
  timeline:false,animation:false,infoBox:false,selectionIndicator:false,useBrowserRecommendedResolution:false});
 /* Real-clock sky: sun/moon/stars at true current position;
  * refreshed in tick. Local CesiumJS, no provider, no fake geo. */
 try{viewer.clock.currentTime=C.JulianDate.now();viewer.clock.shouldAnimate=false;
  viewer.scene.skyAtmosphere.show=true;viewer.scene.sun.show=true;
  viewer.scene.moon.show=true;if(viewer.scene.skyBox)viewer.scene.skyBox.show=true;
  viewer.scene.globe.showWaterEffect=true;}catch{/*noop*/}
 const esri=viewer.imageryLayers.add(mk(FREE_LAYERS[1]));esri.show=false;
 const osm=viewer.imageryLayers.add(mk(FREE_LAYERS[2]));osm.show=false;osm.alpha=.55;
 const bots:Any[]=[],anchors:{la:number,ln:number,alt:number,npc:boolean}[]=[];
 const life:Any[]=[],lifeAnchors:{la:number,ln:number,alt:number,kind:string,r:number}[]=[];
 let botsOn=true,animOn=true,googleOn=false,google:any=null,buildings:any=null,ultra:Promise<void>|null=null,ultraTok='';
 /* Weather sky paint (weather-sky-paint.ts): plan only from
  * OpenWeather gateway data; null = local clear sky, NO_DATA. */
 let skyPlan:WeatherSkyPaintPlan|null=null,skyPaint:WeatherSkyPaintHandle|null=null,anchor={lat,lng};
 const applySky=()=>{skyPaint?.clear();skyPaint=paintCesiumWeatherSky(C,viewer,skyPlan,anchor);return skyPaint.applied;};
 /* Ambient tiles default ON at MEDIUM/FREE_ROAM caps: at globe
  * altitude the planner yields zero instances (no label); zooming
  * to ground (moveEnd) grows labelled SIMULATED ambient life. */
 let ambient:AmbientPaintHandle|null=null;
 let ambientCfg:{tier:GraphicsTier;mode:'MAP'|'DRONE'|'FREE_ROAM'}|null={tier:'MEDIUM',mode:'FREE_ROAM'};
 const applyAmbient=()=>{ambient?.clear();ambient=null;
  if(!ambientCfg)return['ambient off'];
  /* Local device flags only (no fetch): Data Saving caps ambient
   * density/animation, reduced motion stills flutter/flap/sway. */
  const conn=(navigator as any).connection;
  ambient=paintAmbientTiles(C,viewer,{lat:anchor.lat,lng:anchor.lng,
   altitudeM:viewer.camera.positionCartographic.height,
   tier:ambientCfg.tier,mode:ambientCfg.mode,googleLoaded:googleOn,
   dataSaving:conn?.saveData===true,
   reducedMotion:typeof matchMedia==='function'
    &&matchMedia('(prefers-reduced-motion: reduce)').matches});
  ambient.setShow(botsOn);
  return[...ambient.applied,ambient.label];};
 /* Vehicle models (vehicle-realistic-models.ts): composite 3D
  * car/truck/bus/boat/ship/plane/helicopter parts, SIM labelled.
  * Live aircraft paint only from fetched ADS-B records. */
 let simVehicles:VehiclePaintHandle|null=null;
 let livePlanes:VehiclePaintHandle|null=null;
 let liveShips:VehiclePaintHandle|null=null;
 /* Transport markers handle (type-only import: painter module
  * itself loads lazily in setTransportMarkers, never bundled
  * into this chunk). Token drops superseded async paints. */
 let globeMarkers:import('./globe-marker-paint').GlobeMarkerPaintHandle|null=null;
 let markerPaintToken=0;
 const simAnchors:{id:string;ring:number;alt:number;speed:number}[]=[];
 const applySimVehicles=()=>{simVehicles?.clear();simAnchors.length=0;
  const plan=planSimVehicles({lat:anchor.lat,lng:anchor.lng,
   tier:'HIGH',cameraAltM:viewer.camera.positionCartographic.height});
  simVehicles=paintVehicleModels(C,viewer,plan.instances,plan.label);
  plan.instances.forEach((inst,idx)=>{simAnchors.push({id:inst.id,
   ring:Math.hypot(inst.lat-anchor.lat,inst.lng-anchor.lng),
   alt:inst.altM,speed:inst.kind==='plane'?0.045
    :inst.kind==='helicopter'?0.03:inst.kind==='boat'
    ||inst.kind==='ship'?0.012:0.03});
   void idx;});
  simVehicles.setShow(botsOn);};
 const renderMode=()=>{viewer.scene.requestRenderMode=!googleOn&&!(animOn&&botsOn);};
 /* Reality Bubble: adaptive focus — SSE/scale/cache/preload follow
  * camera height + measured fps. One tileset, one SSE: the plan
  * biases detail to what Daniel looks at; outer/beyond stay cheap
  * via Cesium screen-space error. Never loads Google by itself. */
 let bubble:{profile:BubbleProfile;surface:BubbleSurface;plan:BubblePlan}|null=null;
 let frames=0,adaptAt=0,fpsSeen:number|null=null;
 const applyPlan=(plan:BubblePlan)=>{viewer.resolutionScale=clampScale(plan.resolutionScale);
  viewer.scene.globe.maximumScreenSpaceError=clampSse(plan.sse);
  if(google){google.maximumScreenSpaceError=clampSse(plan.sse);google.cacheBytes=clampCache(plan.cacheBytes);
   google.preloadAncestors=plan.preloadAncestors;google.preloadSiblings=plan.preloadSiblings;}
  try{viewer.shadows=plan.shadows;viewer.scene.skyAtmosphere.show=plan.atmosphere;
   viewer.scene.globe.showWaterEffect=plan.water;}catch{/*noop*/}
  viewer.scene.requestRender();};
 const adaptBubble=()=>{if(!bubble)return;
  const plan=planBubble({profile:bubble.profile,surface:bubble.surface,
   sizeScale:loadBubblePrefs().sizeScale,
   altitudeM:viewer.camera.positionCartographic.height,fps:fpsSeen});
  if(Math.abs(plan.sse-bubble.plan.sse)/bubble.plan.sse>.1
   ||plan.resolutionScale!==bubble.plan.resolutionScale
   ||plan.radiusM!==bubble.plan.radiusM
   ||plan.cacheBytes!==bubble.plan.cacheBytes){bubble.plan=plan;applyPlan(plan);}};
 const teardown=()=>{if(google)google.show=false;if(buildings)buildings.show=false;
  viewer.scene.globe.show=true;
  try{viewer.terrainProvider=new C.EllipsoidTerrainProvider();}catch{/*noop*/}
  try{C.Ion.defaultAccessToken='';}catch{/*noop*/}};
 const place=(la:number,ln:number)=>{anchor={lat:la,lng:ln};if(skyPlan)applySky();if(ambientCfg)applyAmbient();bots.forEach(b=>viewer.entities.remove(b));bots.length=0;anchors.length=0;
  life.forEach(b=>viewer.entities.remove(b));life.length=0;lifeAnchors.length=0;
  GLOBE_BOTS.forEach((n,i)=>{const a=i/GLOBE_BOTS.length*6.283,r=i?0.02:0;
   anchors.push({la:la+Math.sin(a)*r,ln:ln+Math.cos(a)*r,alt:60,npc:false});
   bots.push(viewer.entities.add({name:n,show:botsOn,position:C.Cartesian3.fromDegrees(ln+Math.cos(a)*r,la+Math.sin(a)*r,60),
    point:{pixelSize:i?14:20,color:i<13?C.Color.GOLD:C.Color.VIOLET,outlineColor:C.Color.WHITE,outlineWidth:2,disableDepthTestDistance:1e7},
    cylinder:{length:90,topRadius:6,bottomRadius:10,material:i<13?C.Color.GOLD:C.Color.VIOLET},
    label:{text:'🧍 '+n,font:'bold 15px sans-serif',fillColor:C.Color.WHITE,outlineColor:C.Color.BLACK,outlineWidth:3,style:C.LabelStyle.FILL_AND_OUTLINE,pixelOffset:new C.Cartesian2(0,-26),disableDepthTestDistance:1e7}}));});
  for(let i=0;i<NPC_COUNT;i++){const a=i*2.399,r=0.004+0.0016*i;
   anchors.push({la:la+Math.sin(a)*r,ln:ln+Math.cos(a)*r,alt:30,npc:true});
   bots.push(viewer.entities.add({show:botsOn,position:C.Cartesian3.fromDegrees(ln+Math.cos(a)*r,la+Math.sin(a)*r,30),
    point:{pixelSize:9,color:C.Color.CYAN,outlineColor:C.Color.WHITE,outlineWidth:1,disableDepthTestDistance:1e7},cylinder:{length:70,topRadius:4,bottomRadius:7,material:C.Color.CYAN}}));}
  /* Simulated animals + vehicles (labelled SIM): birds circle high,
   * critters stroll, vehicles ring the block. Never real life. */
  for(let i=0;i<ANIMAL_COUNT;i++){const bird=i<12,a=i*2.399,r=bird?0.006+0.0008*i:0.003+0.0011*i;
   const alt=bird?140+12*(i%5):25;
   lifeAnchors.push({la,ln,alt,kind:bird?'bird':'critter',r});
   life.push(viewer.entities.add({show:botsOn,position:C.Cartesian3.fromDegrees(ln+Math.cos(a)*r,la+Math.sin(a)*r,alt),
    point:{pixelSize:bird?8:10,color:bird?C.Color.WHITE:C.Color.ORANGE,outlineColor:C.Color.BLACK,outlineWidth:1,disableDepthTestDistance:1e7},
    label:{text:bird?'🐦 SIM':'🦌 SIM',font:'11px sans-serif',fillColor:C.Color.WHITE,outlineColor:C.Color.BLACK,outlineWidth:2,style:C.LabelStyle.FILL_AND_OUTLINE,pixelOffset:new C.Cartesian2(0,-14),disableDepthTestDistance:1e7}}));}
  /* 🚗 SIM road models + 🚢 SIM boats + ✈️ SIM planes: composite
   * realistic parts (vehicle-realistic-models.ts), labelled SIM,
   * never real traffic/boats/aircraft. */
  applySimVehicles();};
 const flyTo=(la:number,ln:number,altKm:number)=>{place(la,ln);
  viewer.camera.flyTo({destination:C.Cartesian3.fromDegrees(ln,la,Math.max(altKm,2)*1000),duration:1.6});};
 flyTo(lat,lng,9000);
 /* Animation: bots bob/idle-sway, NPCs stroll simulated loops.
  * Throttled ~10fps, off with ANIM/bots toggle, still cylinders. */
 let lastTick=0,lastClock=0;
 const tick=()=>{const now=performance.now();frames++;
  if(bubble&&now-adaptAt>2000){fpsSeen=adaptAt?frames*1000/(now-adaptAt):null;
   frames=0;adaptAt=now;adaptBubble();}
  if(!animOn||!botsOn||now-lastTick<100)return;lastTick=now;
  const t=now/1000;
  if(now-lastClock>60000){lastClock=now;
   try{viewer.clock.currentTime=C.JulianDate.now();}catch{/*noop*/}}
  life.forEach((b,i)=>{const a=lifeAnchors[i];if(!a)return;
   if(a.kind==='critter'){const st=strollAt(i+40,t);
    b.position=C.Cartesian3.fromDegrees(a.ln+st.dLng,a.la+st.dLat,a.alt+Math.abs(st.bob));}
   else{const sp=a.kind==='bird'?0.05:0.03,ang=t*sp+i*2.399;
    b.position=C.Cartesian3.fromDegrees(a.ln+Math.cos(ang)*a.r,a.la+Math.sin(ang)*a.r,
     a.alt+(a.kind==='bird'?Math.sin(t*0.7+i)*18:0));}});
  ambient?.update(t); /* bug flutter / bird drift, SIMULATED */
  if(simVehicles)simAnchors.forEach((a,i)=>{const ang=t*a.speed+i*2.399963;
   simVehicles!.updateInstance(a.id,
    anchor.lat+Math.sin(ang)*a.ring,anchor.lng+Math.cos(ang)*a.ring,
    a.alt,((ang*180/Math.PI)+90)%360);});
  bots.forEach((b,i)=>{const a=anchors[i];if(!a)return;
   if(a.npc){const st=strollAt(i,t);
    b.position=C.Cartesian3.fromDegrees(a.ln+st.dLng,a.la+st.dLat,a.alt+st.bob);}
   else b.position=C.Cartesian3.fromDegrees(a.ln,a.la,a.alt+poseAt('idle',t,i).bob*6);});};
 viewer.scene.preUpdate.addEventListener(tick);
 viewer.camera.moveEnd.addEventListener(()=>{const c=viewer.camera.positionCartographic;
  saveEarth({...loadEarth(),lat:C.Math.toDegrees(c.latitude),lng:C.Math.toDegrees(c.longitude),altKm:c.height/1000});
  if(ambientCfg)applyAmbient(); /* altitude bands: bugs<120m, grass<300m */
  applySimVehicles(); /* vehicle LOD follows camera height */});
 return{applyBubble:(profile,surface)=>{const plan=planBubble({profile,surface,
   sizeScale:loadBubblePrefs().sizeScale,
   altitudeM:viewer.camera.positionCartographic.height,fps:fpsSeen});
  bubble={profile,surface,plan};frames=0;adaptAt=performance.now();
  applyPlan(plan);return plan;},
  sectionPlan:(tier,mode)=>planTileSections({altitudeM:viewer.camera.positionCartographic.height,tier,mode,googleLoaded:googleOn,online:navigator.onLine}),
  destroy:()=>{markerPaintToken++;globeMarkers?.clear();globeMarkers=null;simVehicles?.clear();simVehicles=null;livePlanes?.clear();livePlanes=null;liveShips?.clear();liveShips=null;ambient?.clear();ambient=null;ambientCfg=null;skyPaint?.clear();skyPaint=null;skyPlan=null;try{viewer.scene.preUpdate.removeEventListener(tick);}catch{/*noop*/}
   try{viewer.destroy();}catch{/*noop*/}},flyTo,
  setBots:(on)=>{botsOn=on;bots.forEach(b=>b.show=on);life.forEach(b=>b.show=on);ambient?.setShow(on);simVehicles?.setShow(on);renderMode();},
  setAnimation:(on)=>{animOn=on;renderMode();},
  setWeatherSky:(plan)=>{skyPlan=plan;return applySky();},
  setAmbientTiles:(tier,mode)=>{ambientCfg=tier?{tier,mode}:null;return applyAmbient();},
  setLiveAircraft:(records)=>{markerPaintToken++;globeMarkers?.clear();globeMarkers=null;livePlanes?.clear();
   const plan=planLiveAircraft(records,{tier:'HIGH',
    cameraAltM:viewer.camera.positionCartographic.height});
   livePlanes=paintVehicleModels(C,viewer,plan.instances,plan.label);
   return plan.label;},
  setLiveShips:(records)=>{markerPaintToken++;globeMarkers?.clear();globeMarkers=null;liveShips?.clear();
   const plan=planLiveShips(records,{tier:'HIGH',
    cameraAltM:viewer.camera.positionCartographic.height});
   liveShips=paintVehicleModels(C,viewer,plan.instances,plan.label);
   return plan.label;},
  setTransportMarkers:async(mode,plan)=>{
   const token=++markerPaintToken;
   const gm=await import('./globe-marker-paint');
   if(token!==markerPaintToken)return'Globe markers superseded — newer paint owns the layer';
   globeMarkers?.clear();globeMarkers=null;
   const paint=gm.buildGlobeMarkerPaint({mode,plan});
   /* Exclusive owner: real markers replace live model paint. */
   if(paint.state==='PAINT_READY'){livePlanes?.clear();livePlanes=null;liveShips?.clear();liveShips=null;}
   globeMarkers=gm.paintGlobeMarkers(C,viewer,paint);
   return globeMarkers.label+(paint.state==='PAINT_READY'
    ?' · markers own this layer, 3D models cleared (no double-paint)':'');},
  setTier:async(id,token,scaleOverride)=>{const q=loadQuota();
   const altKm=viewer.camera.positionCartographic.height/1000;
   const m=resolveQMode(id==='3D'?'CLEAR':id,altKm,q,!!token),sse=m.sse;
   /* Quality ladder (map-quality-modes.ts) may raise/lower the
    * render scale toward its HD/4K/8K target — phone-safe cap
    * 0.5–1 always, device canvas is the real ceiling. */
   viewer.resolutionScale=typeof scaleOverride==='number'&&Number.isFinite(scaleOverride)
    ?Math.min(1,Math.max(.5,scaleOverride)):m.scale;googleOn=m.google;renderMode();
   try{viewer.scene.postProcessStages.fxaa.enabled=m.id!=='CLEAR';}catch{/*noop*/}
   viewer.scene.globe.maximumScreenSpaceError=clampSse(sse);esri.show=m.id!=='CLEAR';osm.show=m.id==='HD';
   try{const sc=viewer.scene;sc.skyAtmosphere.show=true;sc.sun.show=true;sc.moon.show=true;
    sc.fog.enabled=m.id==='CLEAR';sc.fog.density=.0001;
    sc.globe.enableLighting=m.google;sc.globe.atmosphereLightIntensity=m.google?12:8;
    sc.globe.showWaterEffect=true;}catch{/*noop*/}
   if(skyPlan)applySky(); /* weather fog/atmosphere win over tier sky */
   const tag=id==='AUTO'?`AUTO→${m.label}`:m.label;
   if(!m.google){teardown();return`${tag} SSE${sse} free`;}
   if(!token){teardown();return`${tag} needs token — HD free`;}
   if(!canStartGoogle(q,true,navigator.onLine,true)){teardown();
    return`${tag} quota-guarded — HD free, never charges`;} 
   try{C.Ion.defaultAccessToken=token;
    if(ultra&&ultraTok!==token){ /* replacement token: reload assets */
     if(google)viewer.scene.primitives.remove(google);
     if(buildings)viewer.scene.primitives.remove(buildings);
     google=buildings=null;ultra=null;}
    ultraTok=token;
    /* Most-real exact tile wins alone: Google photoreal mesh only,
     * OSM Buildings never stacked under it (double buildings). */
    ultra??=(async()=>{
     google=viewer.scene.primitives.add(await C.createGooglePhotorealistic3DTileset());google.cacheBytes=clampCache(bubble?bubble.plan.cacheBytes:192*1024*1024);google.preloadAncestors=false;google.preloadSiblings=false;
     google.maximumScreenSpaceError=sse;recordRootStart(loadQuota());})();
    await ultra;google.show=true;google.maximumScreenSpaceError=clampSse(sse);
    if(buildings)buildings.show=false;
    viewer.scene.globe.show=false;
    return`${tag} CONNECTED photorealistic, quota-guarded`;
   }catch{ultra=null;
    /* Google refused/absent: honest step-down tier — real terrain +
     * OSM building shapes + Esri dated aerial drape. */
    try{viewer.terrainProvider=await C.createWorldTerrainAsync();
     buildings??=viewer.scene.primitives.add(await C.createOsmBuildingsAsync());
     buildings.show=true;viewer.scene.globe.show=true;esri.show=true;osm.show=false;
     return`${tag} terrain+buildings+dated aerial — Google photoreal unavailable`;
    }catch{teardown();
     return`${tag} ERROR (token/quota/network) — HD free`;}}}};}
