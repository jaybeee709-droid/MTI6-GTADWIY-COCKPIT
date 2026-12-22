/* CesiumJS live viewer — library lazy-loaded from pinned CDN on
 * owner tap only (bundling ~1.15MB gzip, over ceiling; Apache-2.0).
 * Token-free free layers: NASA GIBS Blue Marble (dated, z<=8), OSM
 * detail (attribution). Cesium ion = ONE free Community account,
 * owner sign-up tap, token pasted in-app only (never chat/code/
 * GitHub); Ultra assets load once, quota step-down to free layers.
 * Imagery dated, never live. CAN_EXECUTE=false. */
export const CESIUM_CDN='https://cesium.com/downloads/cesiumjs/releases/1.147/Build/Cesium';
export {ION_SIGNUP,loadIonToken,saveIonToken} from './ion-token';
export const FREE_LAYERS=[
 {credit:'NASA GIBS',max:8,
  url:'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief_Bathymetry/default/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'},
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
import {canStartGoogle,effectiveTier,loadQuota,recordRootStart} from './cesium-yahawah';
import {CANONICAL_TRIBE,APPROVED_ANGELS} from './principal-registry';
import {loadEarth,saveEarth} from './ultra-hd-earth';
export const GLOBE_BOTS=['STAR',...CANONICAL_TRIBE,...APPROVED_ANGELS];
export const NPC_COUNT=24; /* simulated life, never real people */
export interface GlobeHandle{destroy:()=>void;flyTo:(lat:number,lng:number,altKm:number)=>void;
 setTier:(id:string,token:string)=>Promise<string>;setBots:(on:boolean)=>void;}
export async function mountCesium(el:HTMLElement,lat:number,lng:number):Promise<GlobeHandle>{
 const C=await loadCesium();
 const mk=(l:typeof FREE_LAYERS[number])=>new C.ImageryLayer(new C.UrlTemplateImageryProvider(
  {url:l.url,maximumLevel:l.max,credit:l.credit}));
 const viewer=new C.Viewer(el,{baseLayer:mk(FREE_LAYERS[0]),baseLayerPicker:false,geocoder:false,
  timeline:false,animation:false,infoBox:false,selectionIndicator:false});
 const osm=viewer.imageryLayers.add(mk(FREE_LAYERS[1]));osm.show=false;
 const bots:Any[]=[];let botsOn=true,google:any=null,buildings:any=null,ultra:Promise<void>|null=null,ultraTok='';
 const teardown=()=>{if(google)google.show=false;if(buildings)buildings.show=false;
  viewer.scene.globe.show=true;
  try{viewer.terrainProvider=new C.EllipsoidTerrainProvider();}catch{/*noop*/}
  try{C.Ion.defaultAccessToken='';}catch{/*noop*/}};
 const place=(la:number,ln:number)=>{bots.forEach(b=>viewer.entities.remove(b));bots.length=0;
  GLOBE_BOTS.forEach((n,i)=>{const a=i/GLOBE_BOTS.length*6.283,r=i?0.02:0;
   bots.push(viewer.entities.add({name:n,show:botsOn,position:C.Cartesian3.fromDegrees(ln+Math.cos(a)*r,la+Math.sin(a)*r,60),
    point:{pixelSize:i?10:16,color:i<13?C.Color.GOLD:C.Color.VIOLET},
    label:{text:n,font:'13px sans-serif',pixelOffset:new C.Cartesian2(0,-18)}}));});
  for(let i=0;i<NPC_COUNT;i++){const a=i*2.399,r=0.004+0.0016*i;
   bots.push(viewer.entities.add({show:botsOn,position:C.Cartesian3.fromDegrees(ln+Math.cos(a)*r,la+Math.sin(a)*r,30),
    point:{pixelSize:6,color:C.Color.CYAN}}));}};
 const flyTo=(la:number,ln:number,altKm:number)=>{place(la,ln);
  viewer.camera.flyTo({destination:C.Cartesian3.fromDegrees(ln,la,Math.max(altKm,2)*1000),duration:1.6});};
 flyTo(lat,lng,9000);
 viewer.camera.moveEnd.addEventListener(()=>{const c=viewer.camera.positionCartographic;
  saveEarth({...loadEarth(),lat:C.Math.toDegrees(c.latitude),lng:C.Math.toDegrees(c.longitude),altKm:c.height/1000});});
 return{destroy:()=>{try{viewer.destroy();}catch{/*noop*/}},flyTo,
  setBots:(on)=>{botsOn=on;bots.forEach(b=>b.show=on);},
  setTier:async(id,token)=>{const q=loadQuota();
   if(id==='ULTRA_HD'&&effectiveTier(id,q)!=='ULTRA_HD')id='HD';
   const sse=id==='ULTRA_HD'?3:id==='HD'?8:16;
   viewer.scene.globe.maximumScreenSpaceError=sse;osm.show=id!=='3D';
   if(id!=='ULTRA_HD'){teardown();return`${id} SSE${sse} free`;}
   if(!token){teardown();return'ULTRA needs token — HD free';}
   if(!canStartGoogle(q,true,navigator.onLine,true)){teardown();
    return'ULTRA quota-guarded — HD free, never charges';}
   try{C.Ion.defaultAccessToken=token;
    if(ultra&&ultraTok!==token){ /* replacement token: reload assets */
     if(google)viewer.scene.primitives.remove(google);
     if(buildings)viewer.scene.primitives.remove(buildings);
     google=buildings=null;ultra=null;}
    ultraTok=token;
    ultra??=(async()=>{viewer.terrainProvider=await C.createWorldTerrainAsync();
     buildings=viewer.scene.primitives.add(await C.createOsmBuildingsAsync());
     google=viewer.scene.primitives.add(await C.createGooglePhotorealistic3DTileset());
     google.maximumScreenSpaceError=3;recordRootStart(loadQuota());})();
    await ultra;google.show=true;if(buildings)buildings.show=true;
    viewer.scene.globe.show=false;
    return'ULTRA CONNECTED Google opt-in quota-guarded';
   }catch{ultra=null;teardown();
    return'ULTRA ERROR (token/quota/network) — HD free';}}};}
