/* Realistic vehicle / aircraft / boat models (2026-12-26, owner:
 * "So vehicles air crafts and boats etc looks real").
 *
 * WHAT THIS IS: procedural low-poly 3D models built from Cesium
 * primitives (body, cabin, wings, hull, wheels, rotors, containers)
 * at TRUE metre dimensions, oriented by real heading, with LOD
 * step-down (NEAR full parts / MID silhouette / FAR point+label)
 * so a Galaxy-class phone keeps moving. No model files, no fetch,
 * no key, no credits in this module.
 *
 * TRUTH, locked in data below — a model looking real never makes
 * its position real:
 * - Road vehicles (car/truck/bus/train): SIMULATED ambient only.
 *   Live traffic is NOT_CONNECTED; no real car is tracked. Parked
 *   cars baked into the Google photoreal mesh are dated photo
 *   texture, never live.
 * - Aircraft: real positions ONLY from the existing keyless
 *   adsb.lol gateway leg (flights.nearby, one tap = one query, no
 *   polling). Truth per record from measured seen-age: LIVE
 *   <=60s, DELAYED <=300s, STALE >300s, NO_DATA age unknown.
 *   Dead-reckoned display position is labelled ESTIMATED, never a
 *   new observation. SIM planes are labelled SIM, always.
 * - Boats/ships: live AIS is NOT_CONNECTED today (no gateway leg
 *   yet). Candidate: Digitraffic AIS (Fintraffic, keyless REST,
 *   Finland/Baltic coverage — not worldwide). AISStream is DEAD
 *   (shuts down 2026-12-31, DO NOT GET). SIM boats are labelled
 *   SIM; with no live records, zero live boats are shown — never
 *   fake ships. planLiveShips is ready for the day a leg lands.
 * CAN_EXECUTE=false. Nothing here moves money or a real vehicle. */
import type {GraphicsTier} from './world-tile-sections';
export const VEHICLE_MODELS_CAN_EXECUTE=false as const;
export type VehicleKind='car'|'truck'|'bus'|'train'|'motorcycle'
 |'plane'|'helicopter'|'boat'|'ship';
export type VehicleDomain='ROAD'|'AIR'|'WATER';
export type VehicleTruth='SIMULATED'|'LIVE'|'DELAYED'|'STALE'|'NO_DATA';
export type VehicleLod='NEAR'|'MID'|'FAR';
/* Local model axes, metres: x = right, y = forward, z = up.
 * Parts are axis-aligned; cylinder axis defaults to z, rotAxis/
 * rotDeg turn it (wheels -> x, fuselage -> y). lod MID parts form
 * the silhouette kept at mid distance; NEAR parts are detail. */
export interface VehiclePart{name:string;
 shape:'box'|'cylinder'|'ellipsoid';
 size:[number,number,number]; /* x,y,z extents (cylinder: d,d,len) */
 offset:[number,number,number];
 color:string;lod:'MID'|'NEAR';
 rotAxis?:'x'|'y';rotDeg?:number}
export interface VehicleModel{kind:VehicleKind;domain:VehicleDomain;
 label:string;emoji:string;
 dimsM:{length:number;width:number;height:number};
 parts:VehiclePart[];liveSource:string;liveState:string}
const part=(name:string,shape:VehiclePart['shape'],
 size:[number,number,number],offset:[number,number,number],
 color:string,lod:VehiclePart['lod']='MID',
 rotAxis?:'x'|'y',rotDeg?:number):VehiclePart=>
 ({name,shape,size,offset,color,lod,rotAxis,rotDeg});
const wheel=(x:number,y:number,r=0.33):VehiclePart=>
 part('wheel','cylinder',[r*2,r*2,0.25],[x,y,r],'#111111','NEAR','y',90);
export const VEHICLE_MODELS:VehicleModel[]=[
 {kind:'car',domain:'ROAD',label:'Car',emoji:'🚗',
  dimsM:{length:4.4,width:1.8,height:1.45},
  liveSource:'none — live traffic NOT_CONNECTED; parked cars in Google mesh are dated',
  liveState:'SIMULATED_ONLY',
  parts:[part('body','box',[1.8,4.4,0.55],[0,0,0.55],'BODY'),
   part('cabin','box',[1.6,2.2,0.5],[0,-0.2,1.05],'#1b2a3a'),
   part('hood-slope','ellipsoid',[1.7,1.2,0.4],[0,1.7,0.62],'BODY','NEAR'),
   wheel(-0.8,1.45),wheel(0.8,1.45),wheel(-0.8,-1.45),wheel(0.8,-1.45),
   part('headlights','ellipsoid',[1.5,0.18,0.22],[0,2.22,0.62],'#fff6c9','NEAR'),
   part('taillights','box',[1.5,0.1,0.2],[0,-2.22,0.68],'#c81e1e','NEAR')]},
 {kind:'truck',domain:'ROAD',label:'Truck',emoji:'🚚',
  dimsM:{length:8.5,width:2.5,height:3.4},
  liveSource:'none — live traffic NOT_CONNECTED',liveState:'SIMULATED_ONLY',
  parts:[part('cargo','box',[2.5,5.6,2.6],[0,-1.2,1.9],'#e8edf2'),
   part('cab','box',[2.4,2.2,1.9],[0,3.0,1.35],'BODY'),
   part('windshield','box',[2.2,0.15,0.9],[0,4.05,1.85],'#1b2a3a','NEAR'),
   wheel(-1.1,3.2,0.5),wheel(1.1,3.2,0.5),
   wheel(-1.1,-2.6,0.5),wheel(1.1,-2.6,0.5),
   wheel(-1.1,-3.7,0.5),wheel(1.1,-3.7,0.5)]},
 {kind:'bus',domain:'ROAD',label:'Bus',emoji:'🚌',
  dimsM:{length:11,width:2.55,height:3.1},
  liveSource:'none — live traffic NOT_CONNECTED',liveState:'SIMULATED_ONLY',
  parts:[part('body','box',[2.55,11,2.4],[0,0,1.7],'BODY'),
   part('window-band','box',[2.6,10.4,0.9],[0,0,2.25],'#1b2a3a'),
   part('roof-pod','box',[1.6,4,0.3],[0,-0.5,3.05],'#d7dee6','NEAR'),
   wheel(-1.15,3.6,0.52),wheel(1.15,3.6,0.52),
   wheel(-1.15,-3.6,0.52),wheel(1.15,-3.6,0.52),
   part('headlights','ellipsoid',[2,0.18,0.3],[0,5.52,0.9],'#fff6c9','NEAR')]},
 {kind:'train',domain:'ROAD',label:'Train',emoji:'🚆',
  dimsM:{length:25,width:3,height:3.9},
  liveSource:'none — live rail NOT_CONNECTED',liveState:'SIMULATED_ONLY',
  parts:[part('body','box',[3,25,2.9],[0,0,2.2],'BODY'),
   part('window-band','box',[3.05,23,0.9],[0,0,2.9],'#1b2a3a'),
   part('nose','ellipsoid',[2.9,3.4,2.7],[0,12.6,2.1],'BODY','NEAR'),
   part('stripe','box',[3.06,24.6,0.4],[0,0,1.35],'#ffd60a','NEAR'),
   part('bogie-f','box',[2.4,4,0.8],[0,8.5,0.45],'#222222','NEAR'),
   part('bogie-r','box',[2.4,4,0.8],[0,-8.5,0.45],'#222222','NEAR')]},
 {kind:'motorcycle',domain:'ROAD',label:'Motorcycle',emoji:'🏍️',
  dimsM:{length:2.2,width:0.8,height:1.2},
  liveSource:'none — live traffic NOT_CONNECTED',liveState:'SIMULATED_ONLY',
  parts:[part('body','ellipsoid',[0.55,1.7,0.6],[0,0,0.75],'BODY'),
   part('rider','ellipsoid',[0.5,0.7,0.95],[0,-0.15,1.25],'#22304a','NEAR'),
   part('handlebar','box',[0.7,0.1,0.1],[0,0.62,1.12],'#222222','NEAR'),
   wheel(0,0.85,0.32),wheel(0,-0.85,0.32)]},
 {kind:'plane',domain:'AIR',label:'Aircraft',emoji:'✈️',
  dimsM:{length:37,width:34,height:11},
  liveSource:'adsb.lol via gateway flights.nearby (keyless, tap-only query)',
  liveState:'RECORDED_LIVE_ON_TAP',
  parts:[part('fuselage','cylinder',[3.8,3.8,34],[0,0,4],'#f2f5f8','MID','x',90),
   part('nose','ellipsoid',[3.7,6,3.7],[0,17.5,4],'#f2f5f8'),
   part('cockpit','ellipsoid',[2.6,3,1.6],[0,16.8,5.4],'#1b2a3a','NEAR'),
   part('wing','box',[34,4.6,0.35],[0,-1,3.2],'#d7dee6'),
   part('tail-wing','box',[11,2.6,0.3],[0,-16,5.2],'#d7dee6'),
   part('fin','box',[0.35,3.4,5.6],[0,-16.4,8],'BODY'),
   part('engine-l','cylinder',[1.9,1.9,3.6],[-6,0.6,2.2],'#8a97a5','NEAR','x',90),
   part('engine-r','cylinder',[1.9,1.9,3.6],[6,0.6,2.2],'#8a97a5','NEAR','x',90),
   part('belly-stripe','box',[3.85,30,0.5],[0,0,2.6],'BODY','NEAR')]},
 {kind:'helicopter',domain:'AIR',label:'Helicopter',emoji:'🚁',
  dimsM:{length:13,width:11,height:3.6},
  liveSource:'adsb.lol via gateway flights.nearby when it broadcasts ADS-B',
  liveState:'RECORDED_LIVE_ON_TAP',
  parts:[part('body','ellipsoid',[2.4,5.4,2.4],[0,1.4,1.9],'BODY'),
   part('glass','ellipsoid',[2.1,2.2,1.7],[0,3.4,2.1],'#1b2a3a','NEAR'),
   part('tail-boom','cylinder',[0.55,0.55,6.5],[0,-3.6,2.3],'BODY','MID','x',90),
   part('main-rotor','box',[11,0.5,0.08],[0,1.2,3.55],'#222222'),
   part('tail-rotor','box',[0.08,1.9,0.35],[0.35,-6.7,2.6],'#222222','NEAR'),
   part('skid-l','box',[0.12,4.2,0.12],[-1,1.4,0.35],'#333333','NEAR'),
   part('skid-r','box',[0.12,4.2,0.12],[1,1.4,0.35],'#333333','NEAR')]},
 {kind:'boat',domain:'WATER',label:'Boat',emoji:'🛥️',
  dimsM:{length:9,width:3,height:3.2},
  liveSource:'none — live AIS NOT_CONNECTED (Digitraffic candidate; AISStream DEAD)',
  liveState:'NOT_CONNECTED',
  parts:[part('hull','box',[3,7.6,1.3],[0,-0.5,0.75],'#f2f5f8'),
   part('bow','ellipsoid',[2.9,3.2,1.25],[0,3.9,0.8],'#f2f5f8'),
   part('cabin','box',[2.4,3.2,1.5],[0,0.4,2.1],'BODY'),
   part('windshield','box',[2.2,0.15,0.9],[0,2.05,2.35],'#1b2a3a','NEAR'),
   part('mast','cylinder',[0.12,0.12,3.4],[0,-1.6,3.4],'#8a97a5','NEAR'),
   part('stripe','box',[3.05,7.4,0.35],[0,-0.5,1.25],'BODY','NEAR')]},
 {kind:'ship',domain:'WATER',label:'Ship',emoji:'🚢',
  dimsM:{length:180,width:28,height:38},
  liveSource:'none — live AIS NOT_CONNECTED (Digitraffic candidate; AISStream DEAD)',
  liveState:'NOT_CONNECTED',
  parts:[part('hull','box',[28,160,14],[0,-6,7],'#33475e'),
   part('bow','ellipsoid',[27,42,13.5],[0,82,7],'#33475e'),
   part('deck','box',[26,150,2],[0,-8,15],'#5a6b7d'),
   part('superstructure','box',[24,22,20],[0,-66,26],'#f2f5f8'),
   part('bridge-glass','box',[24.4,20,3],[0,-66,34],'#1b2a3a','NEAR'),
   part('funnel','box',[8,12,10],[0,-80,38],'BODY','NEAR'),
   part('containers-1','box',[24,34,9],[0,34,20.5],'#c8552e','NEAR'),
   part('containers-2','box',[24,34,9],[0,-4,20.5],'#2e7dc8','NEAR'),
   part('containers-3','box',[24,30,9],[0,-40,20.5],'#3f9e4d','NEAR')]}];
export const vehicleModel=(kind:VehicleKind):VehicleModel=>
 VEHICLE_MODELS.find(m=>m.kind===kind)!;
/* Deterministic body colours — same instance, same paint. */
export const VEHICLE_BODY_COLORS=['#c81e1e','#1e6fd9','#e8e8e8',
 '#222831','#f5a623','#3f9e4d','#7a4fd0','#12a5b4'] as const;
export const bodyColorFor=(seed:number):string=>
 VEHICLE_BODY_COLORS[Math.abs(Math.floor(seed))%VEHICLE_BODY_COLORS.length];
export interface VehicleInstance{id:string;kind:VehicleKind;
 lat:number;lng:number;altM:number;headingDeg:number;scale:number;
 truth:VehicleTruth;label:string;lod:VehicleLod;
 positionTruth:'OBSERVED'|'ESTIMATED'|'SIMULATED';
 bodyColor:string;detail?:string}
/* LOD by viewing distance + device tier. LOW never pays for NEAR
 * detail; FAR is point+label only (still honest, still labelled). */
export function vehicleLod(distanceM:number,tier:GraphicsTier):VehicleLod{
 if(!Number.isFinite(distanceM)||distanceM>6000)return'FAR';
 if(distanceM>900||tier==='LOW')return distanceM>6000?'FAR':'MID';
 return'NEAR';}
export const partsForLod=(kind:VehicleKind,lod:VehicleLod):VehiclePart[]=>
 lod==='FAR'?[]:vehicleModel(kind).parts
  .filter(p=>lod==='NEAR'||p.lod==='MID');
/* Truth from MEASURED age only. Unknown age is NO_DATA, never LIVE. */
export function classifyVehicleTruth(ageSec:number|null|undefined)
 :VehicleTruth{
 if(ageSec===null||ageSec===undefined||!Number.isFinite(ageSec)
  ||ageSec<0)return'NO_DATA';
 return ageSec<=60?'LIVE':ageSec<=300?'DELAYED':'STALE';}
const KT_TO_MS=0.514444,FT_TO_M=0.3048;
/* Dead-reckon a reported position forward by its measured age.
 * Result is ESTIMATED movement, capped at 300s so a stale record
 * never sails across the map pretending to be observed. */
export function estimatePosition(lat:number,lng:number,
 headingDeg:number|null,speedKt:number|null,ageSec:number|null)
 :{lat:number;lng:number;estimated:boolean}{
 if(headingDeg===null||speedKt===null||ageSec===null
  ||!Number.isFinite(headingDeg)||!Number.isFinite(speedKt)
  ||ageSec<=0||speedKt<=0)return{lat,lng,estimated:false};
 const distM=speedKt*KT_TO_MS*Math.min(ageSec,300);
 const h=headingDeg*Math.PI/180;
 const dLat=distM*Math.cos(h)/111320;
 const dLng=distM*Math.sin(h)
  /(111320*Math.max(0.2,Math.cos(lat*Math.PI/180)));
 return{lat:lat+dLat,lng:lng+dLng,estimated:distM>25};}
export interface LiveAircraftRecord{hex:string;callsign:string;
 lat:number;lon:number;altFt:number|'ground'|null;
 speedKt:number|null;headingDeg:number|null;seenAgeSec:number|null;
 type?:string|null;reg?:string|null}
export const LIVE_AIRCRAFT_CAP:Record<GraphicsTier,number>=
 {LOW:8,MEDIUM:16,HIGH:40,ULTRA:40};
export function planLiveAircraft(records:LiveAircraftRecord[],
 i:{tier:GraphicsTier;cameraAltM:number;fetchedAgeSec?:number})
 :{instances:VehicleInstance[];label:string;
   counts:Record<VehicleTruth,number>}{
 const counts:Record<VehicleTruth,number>=
  {SIMULATED:0,LIVE:0,DELAYED:0,STALE:0,NO_DATA:0};
 const instances:VehicleInstance[]=[];
 for(const r of records.slice(0,LIVE_AIRCRAFT_CAP[i.tier])){
  if(!Number.isFinite(r.lat)||!Number.isFinite(r.lon))continue;
  const age=r.seenAgeSec===null?null
   :r.seenAgeSec+Math.max(0,i.fetchedAgeSec??0);
  const truth=classifyVehicleTruth(age);
  const est=estimatePosition(r.lat,r.lon,r.headingDeg,r.speedKt,age);
  const altM=r.altFt==='ground'?0
   :typeof r.altFt==='number'?r.altFt*FT_TO_M:3000;
  counts[truth]++;
  instances.push({id:`live-plane-${r.hex}`,kind:'plane',
   lat:est.lat,lng:est.lng,altM,
   headingDeg:r.headingDeg??0,scale:1,truth,
   label:`✈️ ${r.callsign||'UNKNOWN'} ${truth}`
    +(est.estimated?' · pos ESTIMATED':''),
   lod:vehicleLod(Math.abs(i.cameraAltM-altM)+400,i.tier),
   positionTruth:est.estimated?'ESTIMATED':'OBSERVED',
   bodyColor:bodyColorFor(parseInt(r.hex.replace('~',''),16)||0),
   detail:[r.type,r.reg].filter(Boolean).join(' ')||undefined});}
 const label=instances.length
  ?`✈️ ${instances.length} aircraft models — LIVE ${counts.LIVE} · `
   +`DELAYED ${counts.DELAYED} · STALE ${counts.STALE} · `
   +`NO_DATA ${counts.NO_DATA} (adsb.lol, tap query, no polling)`
  :'✈️ NO_DATA — adsb.lol answered; no aircraft shown';
 return{instances,label,counts};}
export interface LiveShipRecord{mmsi:string;name:string;
 lat:number;lon:number;sogKt:number|null;cogDeg:number|null;
 ageSec:number|null;shipType?:string|null}
export const SHIP_LIVE_STATE='NOT_CONNECTED' as const;
export const SHIP_LIVE_LABEL=
 '🚢 Boats live NOT_CONNECTED — no AIS gateway leg yet '
 +'(Digitraffic keyless candidate, Finland/Baltic; AISStream DEAD, do not get). '
 +'SIM boats only, labelled SIM.';
export function planLiveShips(records:LiveShipRecord[],
 i:{tier:GraphicsTier;cameraAltM:number})
 :{instances:VehicleInstance[];label:string}{
 /* Ready for a future AIS leg; today callers pass no records and
  * get zero live boats + the honest NOT_CONNECTED label. */
 const instances:VehicleInstance[]=records
  .slice(0,LIVE_AIRCRAFT_CAP[i.tier])
  .filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lon))
  .map(r=>{const truth=classifyVehicleTruth(r.ageSec);
   const est=estimatePosition(r.lat,r.lon,r.cogDeg,r.sogKt,r.ageSec);
   return{id:`live-ship-${r.mmsi}`,
    kind:(r.shipType&&/cargo|tanker|container/i.test(r.shipType)
     ?'ship':'boat') as VehicleKind,
    lat:est.lat,lng:est.lng,altM:0,headingDeg:r.cogDeg??0,
    scale:1,truth,
    label:`🚢 ${r.name||'UNKNOWN'} ${truth}`
     +(est.estimated?' · pos ESTIMATED':''),
    lod:vehicleLod(i.cameraAltM,i.tier),
    positionTruth:est.estimated?'ESTIMATED':'OBSERVED',
    bodyColor:bodyColorFor(Number(r.mmsi)||0)};});
 return{instances,label:instances.length
  ?`🚢 ${instances.length} vessel models from AIS records`
  :SHIP_LIVE_LABEL};}
/* SIM showcase ring around the anchor: road mix + boats + planes +
 * helicopter, every instance SIMULATED and labelled SIM. Scale is
 * visual only (planes/ships shrunk to share the scene); dims in
 * the registry stay true metres. */
export interface SimVehiclePlan{instances:VehicleInstance[];
 label:string;counts:Record<VehicleDomain,number>}
export function planSimVehicles(i:{lat:number;lng:number;
 tier:GraphicsTier;cameraAltM:number}):SimVehiclePlan{
 const road:VehicleKind[]=['car','car','truck','car','bus','car',
  'truck','car'];
 const instances:VehicleInstance[]=[];
 const push=(kind:VehicleKind,idx:number,ringDeg:number,altM:number,
  scale:number)=>{const a=idx*2.399963; /* golden angle spread */
   instances.push({id:`sim-${kind}-${idx}`,kind,
    lat:i.lat+Math.sin(a)*ringDeg,lng:i.lng+Math.cos(a)*ringDeg,
    altM,headingDeg:((a*180/Math.PI)+90)%360,scale,
    truth:'SIMULATED',
    label:`${vehicleModel(kind).emoji} SIM`,
    lod:vehicleLod(i.cameraAltM,i.tier),
    positionTruth:'SIMULATED',bodyColor:bodyColorFor(idx*3+kind.length)});};
 road.forEach((k,idx)=>push(k,idx,0.008,2,1.6));
 for(let b=0;b<4;b++)push('boat',b,0.013,1,1.4);
 push('ship',0,0.02,0,0.22);
 for(let p=0;p<2;p++)push('plane',p,0.022,380+p*90,0.55);
 push('helicopter',0,0.011,190,1.1);
 const counts:Record<VehicleDomain,number>={ROAD:0,AIR:0,WATER:0};
 instances.forEach(x=>counts[vehicleModel(x.kind).domain]++);
 return{instances,counts,
  label:`🚗✈️🚢 SIMULATED vehicle models — road ${counts.ROAD} · `
   +`air ${counts.AIR} · water ${counts.WATER}; never real traffic, `
   +`planes or boats. Live planes: tap ✈ LIVE PLANES. `
   +`Live boats: NOT_CONNECTED.`};}
/* Part world position: local offset rotated by heading into
 * lat/lng metres. Forward = heading, right = heading+90. */
export function partLatLng(inst:VehicleInstance,p:VehiclePart)
 :{lat:number;lng:number;altM:number}{
 const h=inst.headingDeg*Math.PI/180;
 const x=p.offset[0]*inst.scale,y=p.offset[1]*inst.scale;
 const eastM=x*Math.cos(h)+y*Math.sin(h);
 const northM=-x*Math.sin(h)+y*Math.cos(h);
 return{lat:inst.lat+northM/111320,
  lng:inst.lng+eastM/(111320*Math.max(0.2,
   Math.cos(inst.lat*Math.PI/180))),
  altM:inst.altM+p.offset[2]*inst.scale};}
export interface VehiclePaintHandle{applied:string[];label:string;
 total:number;partCount:number;
 updateInstance:(id:string,lat:number,lng:number,altM:number,
  headingDeg:number)=>void;
 setShow:(on:boolean)=>void;clear:()=>void}
/* Cesium adapter: one entity per part + one label entity per
 * instance. Missing orientation APIs step down to unrotated parts
 * (still labelled); missing entities API = honest empty applied. */
export function paintVehicleModels(C:any,viewer:any,
 instances:VehicleInstance[],label:string):VehiclePaintHandle{
 const noop:VehiclePaintHandle={applied:[],label,total:0,partCount:0,
  updateInstance:()=>{},setShow:()=>{},clear:()=>{}};
 if(!instances.length||!viewer?.entities?.add)return noop;
 const groups=new Map<string,{inst:VehicleInstance;
  parts:{ent:any;part:VehiclePart}[];labelEnt:any}>();
 let partCount=0;
 const color=(hex:string)=>{try{
   return C.Color.fromCssColorString
    ?C.Color.fromCssColorString(hex):C.Color.WHITE;}
  catch{return C.Color.WHITE;}};
 const orientation=(inst:VehicleInstance,p:VehiclePart,
  pos:{lat:number;lng:number;altM:number})=>{
  try{
   if(!C.Transforms?.headingPitchRollQuaternion
    ||!C.HeadingPitchRoll||!C.Cartesian3?.fromDegrees)return undefined;
   const q=C.Transforms.headingPitchRollQuaternion(
    C.Cartesian3.fromDegrees(pos.lng,pos.lat,pos.altM),
    new C.HeadingPitchRoll(inst.headingDeg*Math.PI/180,0,0));
   if(p.rotAxis&&p.rotDeg&&C.Quaternion?.fromAxisAngle
    &&C.Cartesian3?.UNIT_X&&C.Quaternion?.multiply){
    const axis=p.rotAxis==='x'?C.Cartesian3.UNIT_X:C.Cartesian3.UNIT_Y;
    const local=C.Quaternion.fromAxisAngle(axis,p.rotDeg*Math.PI/180);
    return C.Quaternion.multiply(q,local,new C.Quaternion());}
   return q;}catch{return undefined;}};
 const placePart=(inst:VehicleInstance,p:VehiclePart)=>{
  const pos=partLatLng(inst,p);
  const s=inst.scale;
  const graphic=p.shape==='box'
   ?{box:{dimensions:new C.Cartesian3(p.size[0]*s,p.size[1]*s,
      p.size[2]*s),
     material:color(p.color==='BODY'?inst.bodyColor:p.color)}}
   :p.shape==='cylinder'
   ?{cylinder:{length:p.size[2]*s,topRadius:p.size[0]*s/2,
      bottomRadius:p.size[0]*s/2,
     material:color(p.color==='BODY'?inst.bodyColor:p.color)}}
   :{ellipsoid:{radii:new C.Cartesian3(p.size[0]*s/2,p.size[1]*s/2,
      p.size[2]*s/2),
     material:color(p.color==='BODY'?inst.bodyColor:p.color)}};
  return{position:C.Cartesian3.fromDegrees(pos.lng,pos.lat,pos.altM),
   orientation:orientation(inst,p,pos),...graphic};};
 try{
  for(const inst of instances){
   const parts=partsForLod(inst.kind,inst.lod).map(p=>({
    ent:viewer.entities.add(placePart(inst,p)),part:p}));
   partCount+=parts.length;
   const labelEnt=viewer.entities.add({
    position:C.Cartesian3.fromDegrees(inst.lng,inst.lat,
     inst.altM+vehicleModel(inst.kind).dimsM.height*inst.scale+6),
    ...(inst.lod==='FAR'
     ?{point:{pixelSize:10,color:color(inst.bodyColor),
        outlineColor:C.Color.BLACK,outlineWidth:1,
        disableDepthTestDistance:1e7}}:{}),
    label:{text:inst.label,font:'bold 12px sans-serif',
     fillColor:C.Color.WHITE,outlineColor:C.Color.BLACK,
     outlineWidth:3,style:C.LabelStyle?.FILL_AND_OUTLINE,
     pixelOffset:new C.Cartesian2(0,-16),
     disableDepthTestDistance:1e7}});
   groups.set(inst.id,{inst,parts,labelEnt});}
 }catch{ /* step down honestly: remove partial paint */
  for(const g of groups.values()){
   g.parts.forEach(x=>{try{viewer.entities.remove(x.ent);}catch{/*noop*/}});
   try{viewer.entities.remove(g.labelEnt);}catch{/*noop*/}}
  return{...noop,label:`Vehicle models unavailable — ${label}`};}
 let cleared=false;
 return{applied:[`vehicle models x${instances.length} (${partCount} parts)`],
  label,total:instances.length,partCount,
  updateInstance:(id,lat,lng,altM,headingDeg)=>{
   if(cleared)return;const g=groups.get(id);if(!g)return;
   g.inst={...g.inst,lat,lng,altM,headingDeg};
   for(const x of g.parts){const spec=placePart(g.inst,x.part);
    try{x.ent.position=spec.position;
     if(spec.orientation)x.ent.orientation=spec.orientation;}
    catch{/*noop*/}}
   try{g.labelEnt.position=C.Cartesian3.fromDegrees(lng,lat,
    altM+vehicleModel(g.inst.kind).dimsM.height*g.inst.scale+6);}
   catch{/*noop*/}},
  setShow:(on)=>{for(const g of groups.values()){
   g.parts.forEach(x=>{x.ent.show=on;});g.labelEnt.show=on;}},
  clear:()=>{if(cleared)return;cleared=true;
   for(const g of groups.values()){
    g.parts.forEach(x=>{try{viewer.entities.remove(x.ent);}catch{/*noop*/}});
    try{viewer.entities.remove(g.labelEnt);}catch{/*noop*/}}}};}
export function vehicleModelViolations():string[]{
 const v:string[]=[];
 for(const m of VEHICLE_MODELS){
  if(m.parts.length<3)v.push(`${m.kind}: too few parts`);
  if(!m.parts.some(p=>p.lod==='MID'))v.push(`${m.kind}: no MID silhouette`);
  if(m.domain==='ROAD'&&m.liveState!=='SIMULATED_ONLY')
   v.push(`${m.kind}: road live claimed`);
  if(m.domain==='WATER'&&m.liveState!=='NOT_CONNECTED')
   v.push(`${m.kind}: water live claimed`);
  if(m.dimsM.length<=0||m.dimsM.width<=0)v.push(`${m.kind}: bad dims`);}
 const sim=planSimVehicles({lat:40.7,lng:-74,tier:'HIGH',cameraAltM:300});
 if(sim.instances.some(x=>x.truth!=='SIMULATED'
  ||!x.label.includes('SIM')))v.push('sim unlabelled');
 if(classifyVehicleTruth(null)!=='NO_DATA')v.push('unknown age claimed live');
 if(classifyVehicleTruth(30)!=='LIVE'
  ||classifyVehicleTruth(120)!=='DELAYED'
  ||classifyVehicleTruth(900)!=='STALE')v.push('truth bands wrong');
 const ships=planLiveShips([],{tier:'HIGH',cameraAltM:300});
 if(ships.instances.length||!ships.label.includes('NOT_CONNECTED'))
  v.push('fake live ships');
 return v;}
