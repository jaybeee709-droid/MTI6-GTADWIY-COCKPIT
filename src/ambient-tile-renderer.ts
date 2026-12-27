/* Ambient tile renderer (2026-12-26, owner "Go ahead anyway"):
 * procedural grass / bugs / birds / animals / ambient people
 * instanced as Cesium point primitives, consuming the tile-section
 * planner (world-tile-sections.ts). Local + free: NO fetch, NO key,
 * NO credits, NO network. TRUTH: every instance here is SIMULATED
 * ambient decoration — never a real live bug, bird, animal, or
 * person at that place. The on-screen label says so whenever any
 * ambient instance is shown. Flowers/crops stay OFF without caller landcover proof: their
 * landcover leg is CANDIDATE_NOT_CONNECTED, so nothing blooms on a
 * parking lot. Density caps per graphics tier and altitude bands
 * (bugs <=120m, grass <=300m) are enforced here again even if a
 * caller hands in a stale plan. CAN_EXECUTE=false.
 * Polish (Lane C): grass grows as shaded tufts (blade clusters,
 * wind sway on a capped subset), bugs flutter with a wingbeat,
 * birds flap in bursts then glide — all deterministic from the
 * seeded scatter, all still SIM. Data Saving steps every kind
 * down to a hard cap and stills most animation (ambient is local
 * and uses no data either way; the cap is battery/perf honesty,
 * and the label says when it is on). Reduced motion stills all
 * flutter/flap/sway. */
import {planTileSections,scatterForTile,tileSection,
 type GraphicsTier} from './world-tile-sections';
export const AMBIENT_CAN_EXECUTE=false as const;
export const AMBIENT_SIMULATED_LABEL=
 'SIMULATED ambient — grass/bugs/birds/animals/people are not real live';
export type AmbientKind='grass'|'bug'|'bird'|'animal'|'person'
 |'flower'|'shrub'|'leaf'|'furniture'|'signal'|'snow'|'puddle'
 |'smoke'|'flag'|'playground'|'cactus'|'reed'|'traffic'|'window';
export interface AmbientInstance{sectionId:string;kind:AmbientKind;
 lat:number;lng:number;altM:number;scale:number;rot:number;
 pixelSize:number;color:[number,number,number,number];
 /* Deterministic per-instance variation from the seeded scatter:
  * shade 0..1 (grass yellow-green..deep green, others tint),
  * phase = motion phase offset, tuftBlades = grass blade-cluster
  * size (1 for non-grass), wingHz = bug/bird wingbeat rate. */
 shade:number;phase:number;tuftBlades:number;wingHz:number;
 truth:'SIMULATED_AMBIENT';label:'SIM'}
export interface AmbientInput{lat:number;lng:number;altitudeM:number;
 tier:GraphicsTier;mode:'MAP'|'DRONE'|'FREE_ROAM';googleLoaded?:boolean;
 /* Data Saving (navigator saveData / quality profile): hard
  * per-kind caps below + capped animation, whatever the tier. */
 dataSaving?:boolean;
 /* Reduced motion: instances shown, flutter/flap/sway stilled. */
 reducedMotion?:boolean;
 /* Caller-supplied landcover proof for flowers/crops. Without it
  * flowers never render (ESA leg CANDIDATE_NOT_CONNECTED); with
  * GRASSLAND/CROPLAND/PARK the scatter is still SIMULATED. */
 landcover?:'GRASSLAND'|'CROPLAND'|'PARK'|'URBAN'|'UNKNOWN'}
export interface AmbientPlan{instances:AmbientInstance[];
 counts:Record<AmbientKind,number>;total:number;
 skipped:{id:string;reason:string}[];label:string;
 dataSaving:boolean;reducedMotion:boolean;
 simulated:true;truth:'SIMULATED_AMBIENT'}
/* Section -> render kind. Only PROCEDURAL_CANDIDATE / WIRED_LOCAL
 * simulated sections render; baked mesh, dated imagery, live-feed
 * candidates, and not-connected landcover never spawn instances. */
const KIND:Record<string,AmbientKind>={'grass-ground-cover':'grass',
 'bugs-insects':'bug','birds':'bird','animals':'animal','people':'person',
 'flowers-crops':'flower','shrubs-hedges':'shrub',
 'fallen-leaves-petals':'leaf','street-furniture':'furniture',
 'traffic-signals':'signal','snow-ice':'snow',
 'puddles-wet-ground':'puddle','smoke-steam':'smoke',
 'flags-banners-storefronts':'flag','playgrounds-sports':'playground',
 'desert-dunes-cactus':'cactus','wetlands-reeds':'reed',
 'moving-vehicles-sim':'traffic','windows-glass-glow':'window'};
const SPAN_DEG:Record<AmbientKind,number>={grass:0.002,bug:0.0012,
 bird:0.012,animal:0.004,person:0.004,flower:0.002,shrub:0.003,
 leaf:0.0015,furniture:0.004,signal:0.004,snow:0.003,puddle:0.003,
 smoke:0.006,flag:0.004,playground:0.004,cactus:0.005,reed:0.003,
 traffic:0.008,window:0.004}; /* ~130m ground .. ~1.3km birds */
const BASE_ALT:Record<AmbientKind,number>={grass:1,bug:3,bird:90,
 animal:2,person:2,flower:1,shrub:2,leaf:4,furniture:2,signal:6,
 snow:1,puddle:1,smoke:35,flag:8,playground:2,cactus:2,reed:2,
 traffic:2,window:14};
const PIXEL:Record<AmbientKind,number>={grass:3,bug:4,bird:7,animal:9,
 person:8,flower:4,shrub:7,leaf:3,furniture:6,signal:7,snow:3,
 puddle:8,smoke:12,flag:6,playground:8,cactus:7,reed:5,traffic:9,
 window:5};
const COLOR:Record<AmbientKind,[number,number,number,number]>={
 grass:[0.25,0.65,0.25,0.9],bug:[1,0.85,0.3,0.95],
 bird:[1,1,1,0.95],animal:[1,0.55,0.15,0.95],person:[0.3,0.9,1,0.95],
 flower:[1,0.45,0.75,0.95],shrub:[0.12,0.42,0.18,0.95],
 leaf:[0.95,0.6,0.2,0.9],furniture:[0.65,0.5,0.35,0.95],
 signal:[1,0.25,0.2,0.98],snow:[0.97,0.98,1,0.85],
 puddle:[0.55,0.75,0.95,0.7],smoke:[0.85,0.85,0.88,0.55],
 flag:[0.9,0.3,0.5,0.95],playground:[1,0.8,0.2,0.95],
 cactus:[0.2,0.6,0.35,0.95],reed:[0.45,0.65,0.3,0.92],
 traffic:[1,0.9,0.4,0.97],window:[1,0.8,0.45,0.9]};
/* Grass shade ramp: dry yellow-green -> fresh -> deep shade green,
 * picked per tuft so a field reads patchy, not flat paint. */
const GRASS_RAMP:[number,number,number][]=
 [[0.55,0.72,0.28],[0.32,0.68,0.26],[0.16,0.52,0.22],[0.10,0.40,0.20]];
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
function shadedColor(kind:AmbientKind,shade:number,fade:number)
 :[number,number,number,number]{
 const base=COLOR[kind];
 if(kind==='grass'){
  const pos=clamp01(shade)*(GRASS_RAMP.length-1);
  const lo=Math.floor(pos),hi=Math.min(GRASS_RAMP.length-1,lo+1),f=pos-lo;
  const a=GRASS_RAMP[lo],b=GRASS_RAMP[hi];
  return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,
   base[3]*fade];}
 /* Bugs/birds/animals/people: gentle per-instance tint only. */
 const k=0.82+0.36*clamp01(shade);
 return[Math.min(1,base[0]*k),Math.min(1,base[1]*k),
  Math.min(1,base[2]*(2-k)*0.9),base[3]*fade];}
/* Whole-layer ceiling per tier, on top of per-section planner caps,
 * so a Galaxy-class phone steps down instead of dying. LOW keeps
 * only the planner's capped ambient people (grass/bugs/flowers 0). */
export const AMBIENT_TOTAL_CAP:Record<GraphicsTier,number>=
 {LOW:16,MEDIUM:3400,HIGH:13000,ULTRA:32000};
/* Data Saving: one hard ceiling for every tier. Ambient is local
 * (no data either way) — this is the battery/perf step-down, and
 * the label names it instead of silently thinning the field. */
export const AMBIENT_DATA_SAVING_CAP:Record<AmbientKind,number>&{total:number}=
 {total:900,grass:420,bug:12,bird:8,animal:6,person:24,flower:60,
  shrub:40,leaf:10,furniture:8,signal:8,snow:80,puddle:12,smoke:6,
  flag:10,playground:6,cactus:10,reed:24,traffic:16,window:40};
/* Rendered-point budget: tuft blades are extra points, so blade
 * clusters render only for the first tufts up to this cap; the
 * rest stay single shaded points. Animated (sway/flutter/flap)
 * instances are likewise capped per tier — update() never walks
 * 20k points on a phone. Data Saving caps animation harder. */
export const AMBIENT_TUFT_POINT_CAP:Record<GraphicsTier,number>=
 {LOW:0,MEDIUM:900,HIGH:3600,ULTRA:9000};
export const AMBIENT_ANIMATED_CAP:Record<GraphicsTier,number>=
 {LOW:0,MEDIUM:160,HIGH:520,ULTRA:1200};
export const AMBIENT_DATA_SAVING_ANIMATED_CAP=48;
const TUFT_BLADES:Record<GraphicsTier,number>=
 {LOW:1,MEDIUM:3,HIGH:4,ULTRA:6};
const emptyCounts=():Record<AmbientKind,number>=>
 ({grass:0,bug:0,bird:0,animal:0,person:0,flower:0,shrub:0,leaf:0,
  furniture:0,signal:0,snow:0,puddle:0,smoke:0,flag:0,playground:0,
  cactus:0,reed:0,traffic:0,window:0});
export function planAmbientTiles(i:AmbientInput):AmbientPlan{
 const plan=planTileSections({altitudeM:i.altitudeM,tier:i.tier,
  mode:i.mode,googleLoaded:!!i.googleLoaded,online:false});
 const instances:AmbientInstance[]=[],counts=emptyCounts();
 const skipped:{id:string;reason:string}[]=[];
 const dataSaving=!!i.dataSaving,reducedMotion=!!i.reducedMotion;
 const cap=dataSaving
  ?Math.min(AMBIENT_TOTAL_CAP[i.tier],AMBIENT_DATA_SAVING_CAP.total)
  :AMBIENT_TOTAL_CAP[i.tier];
 for(const a of plan.active){
  const kind=KIND[a.id];if(!kind)continue; /* not ambient-rendered */
  const s=tileSection(a.id);
  const flowerOk=a.id==='flowers-crops'
   &&(i.landcover==='GRASSLAND'||i.landcover==='CROPLAND'
    ||i.landcover==='PARK');
  if(!s||s.truth!=='SIMULATED_AMBIENT'
   ||(s.state!=='PROCEDURAL_CANDIDATE'&&s.state!=='WIRED_LOCAL'
    &&!flowerOk)){
   skipped.push({id:a.id,reason:`state ${s?.state??'unknown'} not renderable`});
   continue;}
  /* Altitude band re-checked here: bugs <=120m, grass <=300m. */
  if(i.altitudeM<s.minAltM||i.altitudeM>s.maxAltM){
   skipped.push({id:a.id,reason:`altitude ${Math.round(i.altitudeM)}m outside ${s.minAltM}-${s.maxAltM}m`});
   continue;}
  const kindCap=dataSaving?AMBIENT_DATA_SAVING_CAP[kind]:Infinity;
  const want=Math.min(a.density,s.densityCap[i.tier],kindCap,
   cap-instances.length);
  if(want<=0){skipped.push({id:a.id,reason:dataSaving
   ?'Data Saving cap reached':'density cap reached'});continue;}
  if(dataSaving&&want<a.density)
   skipped.push({id:a.id,
    reason:`Data Saving cap ${kindCap} (tier would allow ${a.density})`});
  /* LOD fade: near the top of its band a kind shrinks + thins
   * instead of popping out at the band edge. */
  const band=s.maxAltM-s.minAltM;
  const fade=band>0?1-0.45*clamp01((i.altitudeM-s.minAltM)/band):1;
  const span=SPAN_DEG[kind];
  const tileKey=`${Math.floor(i.lat/span)}/${Math.floor(i.lng/span)}`;
  for(const p of scatterForTile(a.id,tileKey,want)){
   const hash=Math.sin(p.rot*12.9898+p.scale*78.233)*43758.5453;
   const shade=hash-Math.floor(hash); /* deterministic 0..1 */
   instances.push({sectionId:a.id,kind,
    lat:i.lat+(p.y-0.5)*span,lng:i.lng+(p.x-0.5)*span,
    altM:BASE_ALT[kind]+(kind==='bird'?p.scale*70:kind==='bug'?p.scale*3:0),
    scale:p.scale,rot:p.rot,
    pixelSize:Math.max(1.5,PIXEL[kind]*(0.75+0.45*p.scale)*fade),
    color:shadedColor(kind,shade,fade),
    shade,phase:p.rot*7.13+p.scale*3.7,
    tuftBlades:kind==='grass'
     ?Math.max(2,Math.round(TUFT_BLADES[i.tier]*(0.6+0.6*shade))):1,
    wingHz:kind==='bug'?9+7*shade:kind==='bird'?2.2+1.6*shade:0,
    truth:'SIMULATED_AMBIENT',label:'SIM'});
   counts[kind]++;}}
 /* Flowers are planner-active near ground but must not render
  * until landcover is wired — name that skip honestly. */
 if(plan.active.some(a=>a.id==='flowers-crops')
  &&!(i.landcover==='GRASSLAND'||i.landcover==='CROPLAND'
   ||i.landcover==='PARK'))
  skipped.push({id:'flowers-crops',
   reason:'landcover CANDIDATE_NOT_CONNECTED — not rendered'});
 const flags=[dataSaving?'Data Saving cap on':null,
  reducedMotion?'reduced motion: flutter/flap/sway stilled':null]
  .filter(Boolean).join(', ');
 const label=instances.length
  ?`🌿🦋🐦 ${AMBIENT_SIMULATED_LABEL} (${instances.length} instances, ${i.tier}${flags?`, ${flags}`:''})`
  :`Ambient off at ${Math.round(i.altitudeM)}m (${i.mode}, ${i.tier}) — nothing simulated shown`;
 return{instances,counts,total:instances.length,skipped,label,
  dataSaving,reducedMotion,simulated:true,truth:'SIMULATED_AMBIENT'};}
/* Pure motion model, testable without Cesium. Offsets in degrees /
 * metres from the instance anchor; pixelScale multiplies the base
 * pixel size (wings open = bigger, folded = smaller); flap 0..1
 * is wing position (1 = wings up/open). Reduced motion / static
 * kinds return exact zeros — never a fake drift. */
export interface AmbientMotion{dLat:number;dLng:number;dAltM:number;
 pixelScale:number;flap:number;gliding:boolean}
const STILL:AmbientMotion={dLat:0,dLng:0,dAltM:0,pixelScale:1,
 flap:0,gliding:false};
export function ambientMotionAt(inst:AmbientInstance,tSeconds:number,
 reducedMotion=false):AmbientMotion{
 if(reducedMotion||!isFinite(tSeconds))return{...STILL};
 const t=tSeconds,ph=inst.phase;
 if(inst.kind==='bug'){
  /* Erratic flutter: fast wingbeat, lissajous darting, hover bob.
   * Wingbeat and body bob share the beat so it reads as flight,
   * not a dot on a rail. Radius stays inside ~15m. */
  const beat=Math.sin(t*inst.wingHz*6.283+ph);
  const dart=Math.sin(t*0.9+ph*2.1);
  return{dLat:Math.sin(t*1.7+ph)*0.00009+dart*0.00003,
   dLng:Math.cos(t*1.3+ph*1.7)*0.00011,
   dAltM:Math.sin(t*2.6+ph)*0.9+beat*0.18,
   pixelScale:1+0.45*Math.abs(beat),flap:Math.abs(beat),
   gliding:false};}
 if(inst.kind==='bird'){
  /* Flap bursts then glide: ~55% of each cycle flapping (altitude
   * gained on the downstroke), rest gliding with a gentle sink.
   * Slow banking circle whose radius breathes with the cycle. */
  const cycle=((t*(0.16+0.05*inst.shade)+ph)%1+1)%1;
  const gliding=cycle>0.55;
  const beat=gliding?0:Math.sin(t*inst.wingHz*6.283+ph);
  const a=inst.rot+t*0.05;
  const r=0.0015*(0.85+0.3*Math.sin(t*0.11+ph));
  return{dLat:Math.sin(a)*r,dLng:Math.cos(a)*r,
   dAltM:(gliding?-2.5*Math.sin((cycle-0.55)/0.45*Math.PI)
    :Math.sin(t*1.4+ph)*3.2)+beat*0.7,
   pixelScale:gliding?1.18:1+0.5*Math.abs(beat),
   flap:gliding?0.15:Math.abs(beat),gliding};}
 if(inst.kind==='grass'){
  /* Wind sway: a gust wave travels across the field (phase from
   * position via rot), blades lean together, never teleport. */
  const gust=0.5+0.5*Math.sin(t*0.35+inst.lat*900+inst.lng*700);
  const lean=Math.sin(t*1.9+ph)*0.35+Math.sin(t*3.7+ph*1.3)*0.15;
  return{dLat:lean*gust*0.000012,dLng:lean*gust*0.000008,
   dAltM:0,pixelScale:1+0.12*gust*Math.sin(t*1.9+ph),
   flap:0,gliding:false};}
 if(inst.kind==='smoke'){
  /* Puffs rise, expand, drift downwind, loop via phase. */
  const cyc=((t*0.07+ph)%1+1)%1;
  return{dLat:cyc*0.0006,dLng:cyc*0.0009,dAltM:cyc*26,
   pixelScale:0.7+cyc*1.1,flap:0,gliding:false};}
 if(inst.kind==='leaf'){
  const cyc=((t*0.12+ph)%1+1)%1;
  return{dLat:Math.sin(t*1.1+ph)*0.00008+cyc*0.0002,
   dLng:Math.cos(t*0.9+ph)*0.00008+cyc*0.00025,
   dAltM:6-cyc*6,pixelScale:1+0.3*Math.sin(t*3+ph),
   flap:Math.abs(Math.sin(t*2.2+ph)),gliding:false};}
 if(inst.kind==='traffic'){
  /* Simulated flow along the instance heading, wrapping in-tile. */
  const cyc=((t*0.05*(0.7+inst.shade)+ph)%1+1)%1-0.5;
  return{dLat:Math.sin(inst.rot)*cyc*0.004,
   dLng:Math.cos(inst.rot)*cyc*0.004,dAltM:0,
   pixelScale:1,flap:0,gliding:false};}
 if(inst.kind==='flag'){
  return{dLat:0,dLng:0,dAltM:Math.sin(t*2.4+ph)*0.4,
   pixelScale:1+0.25*Math.sin(t*3.1+ph),flap:0,gliding:false};}
 if(inst.kind==='signal'){
  /* Simulated cycle pulse; colour state is not real signal state. */
  const cyc=((t/9+ph)%1+1)%1;
  return{dLat:0,dLng:0,dAltM:0,
   pixelScale:cyc<0.45?1.25:cyc<0.55?1.1:0.85,flap:0,gliding:false};}
 if(inst.kind==='window'){
  return{dLat:0,dLng:0,dAltM:0,
   pixelScale:0.92+0.16*(0.5+0.5*Math.sin(t*0.4+ph)),
   flap:0,gliding:false};}
 return{...STILL};}
export interface AmbientPaintHandle{applied:string[];label:string;
 total:number;counts:Record<AmbientKind,number>;
 update:(tSeconds:number)=>void;setShow:(on:boolean)=>void;clear:()=>void}
/* Cesium adapter: one PointPrimitiveCollection (instanced points,
 * no per-instance entity) + ONE label entity naming the simulation.
 * `C`/`viewer` are the lazy-loaded Cesium module/viewer (any-typed,
 * same pattern as weather-sky-paint). Missing primitives = honest
 * empty applied list, never a fake success. */
export function paintAmbientTiles(C:any,viewer:any,i:AmbientInput)
 :AmbientPaintHandle{
 const plan=planAmbientTiles(i);
 const noop={applied:[] as string[],label:plan.label,total:0,
  counts:plan.counts,update:()=>{},setShow:()=>{},clear:()=>{}};
 if(!plan.total||!C?.PointPrimitiveCollection||!viewer?.scene?.primitives)
  return noop;
 let coll:any=null,labelEnt:any=null,pointCount=0;
 const movers:{pt:any;inst:AmbientInstance}[]=[];
 const animCap=plan.reducedMotion?0:plan.dataSaving
  ?AMBIENT_DATA_SAVING_ANIMATED_CAP:AMBIENT_ANIMATED_CAP[i.tier];
 let tuftPoints=0;
 const tuftCap=plan.dataSaving?0:AMBIENT_TUFT_POINT_CAP[i.tier];
 try{
  coll=viewer.scene.primitives.add(new C.PointPrimitiveCollection());
  for(const inst of plan.instances){
   const pt=coll.add({position:C.Cartesian3.fromDegrees(inst.lng,inst.lat,inst.altM),
    pixelSize:inst.pixelSize,
    color:new C.Color(...inst.color),
    outlineColor:C.Color.BLACK,outlineWidth:inst.kind==='grass'?0:1,
    disableDepthTestDistance:inst.kind==='grass'?0:1e7});
   pointCount++;
   /* Grass tuft: extra blade points clustered ~1m around the
    * base, lean direction from rot, shorter + lighter than the
    * centre blade — until the tier point budget runs out. */
   if(inst.kind==='grass'&&tuftPoints<tuftCap){
    for(let b=1;b<inst.tuftBlades&&tuftPoints<tuftCap;b++){
     const a=inst.rot+b*2.399963,r=0.000011*(0.6+0.4*inst.shade);
     coll.add({position:C.Cartesian3.fromDegrees(
       inst.lng+Math.cos(a)*r,inst.lat+Math.sin(a)*r,
       inst.altM+0.35*b),
      pixelSize:Math.max(1.2,inst.pixelSize*(1-0.13*b)),
      color:new C.Color(...shadedColor('grass',
       clamp01(inst.shade+0.14*b),inst.color[3]/0.9)),
      outlineColor:C.Color.BLACK,outlineWidth:0,
      disableDepthTestDistance:0});
     tuftPoints++;pointCount++;}}
   if((inst.kind==='bug'||inst.kind==='bird'||inst.kind==='grass'
    ||inst.kind==='smoke'||inst.kind==='leaf'||inst.kind==='traffic'
    ||inst.kind==='flag'||inst.kind==='signal'||inst.kind==='window')
    &&movers.length<animCap)movers.push({pt,inst});}
  labelEnt=viewer.entities.add({position:C.Cartesian3.fromDegrees(i.lng,i.lat,40),
   label:{text:plan.label,font:'bold 12px sans-serif',
    fillColor:C.Color.WHITE,outlineColor:C.Color.BLACK,outlineWidth:3,
    style:C.LabelStyle.FILL_AND_OUTLINE,
    pixelOffset:new C.Cartesian2(0,-30),disableDepthTestDistance:1e7}});
 }catch{ /* step down honestly: remove partial paint */
  try{if(coll)viewer.scene.primitives.remove(coll);}catch{/*noop*/}
  try{if(labelEnt)viewer.entities.remove(labelEnt);}catch{/*noop*/}
  return{...noop,label:`Ambient renderer unavailable — ${plan.label}`};}
 let cleared=false;
 return{applied:[`SIMULATED ambient points x${pointCount} `
   +`(${plan.total} instances: grass tufts ${plan.counts.grass}, `
   +`bugs ${plan.counts.bug}, birds ${plan.counts.bird}, `
   +`animals ${plan.counts.animal}, people ${plan.counts.person}, `
   +`flowers ${plan.counts.flower}, shrubs ${plan.counts.shrub}, `
   +`traffic-sim ${plan.counts.traffic}, windows ${plan.counts.window}, `
   +`smoke ${plan.counts.smoke}, signals-sim ${plan.counts.signal}`
   +`${plan.dataSaving?', Data Saving cap':''})`],
  label:plan.label,total:plan.total,counts:plan.counts,
  /* Bugs flutter, birds flap/glide, capped grass subset sways;
   * animals/people points stay put (existing NPC/animal entities
   * animate). Reduced motion / Data Saving caps applied above. */
  update:(t)=>{if(cleared)return;
   for(const m of movers){
    const mo=ambientMotionAt(m.inst,t,plan.reducedMotion);
    try{m.pt.position=C.Cartesian3.fromDegrees(
     m.inst.lng+mo.dLng,m.inst.lat+mo.dLat,m.inst.altM+mo.dAltM);
     m.pt.pixelSize=m.inst.pixelSize*mo.pixelScale;}
    catch{/*noop*/}}},
  setShow:(on)=>{if(coll)coll.show=on;if(labelEnt)labelEnt.show=on;},
  clear:()=>{if(cleared)return;cleared=true;
   try{viewer.scene.primitives.remove(coll);}catch{/*noop*/}
   try{viewer.entities.remove(labelEnt);}catch{/*noop*/}}};}
export function ambientViolations():string[]{
 const v:string[]=[];
 for(const tier of['LOW','MEDIUM','HIGH','ULTRA']as GraphicsTier[]){
  const p=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier,mode:'FREE_ROAM'});
  if(p.total>AMBIENT_TOTAL_CAP[tier])v.push(`${tier}: total over cap`);
  if(p.instances.some(x=>x.truth!=='SIMULATED_AMBIENT'||x.label!=='SIM'))
   v.push(`${tier}: unlabelled instance`);
  if(p.instances.some(x=>x.sectionId==='flowers-crops'))
   v.push(`${tier}: flowers rendered without landcover`);
  if(p.instances.some(x=>x.shade<0||x.shade>1||x.pixelSize<=0))
   v.push(`${tier}: shade/pixelSize out of range`);
  if(p.instances.some(x=>x.kind==='grass'&&x.tuftBlades<2))
   v.push(`${tier}: grass without tuft blades`);
  if(p.instances.some(x=>(x.kind==='bug'||x.kind==='bird')&&x.wingHz<=0))
   v.push(`${tier}: bug/bird without wingbeat`);}
 const fl=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier:'HIGH',
  mode:'FREE_ROAM',landcover:'GRASSLAND'});
 if(!fl.counts.flower)v.push('flowers missing with GRASSLAND landcover');
 const flUrban=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier:'HIGH',
  mode:'FREE_ROAM',landcover:'URBAN'});
 if(flUrban.counts.flower)v.push('flowers rendered on URBAN landcover');
 const low=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier:'LOW',mode:'FREE_ROAM'});
 if(low.counts.grass||low.counts.bug)v.push('LOW: grass/bugs not off');
 const high=planAmbientTiles({lat:40.7,lng:-74,altitudeM:500,tier:'HIGH',mode:'FREE_ROAM'});
 if(high.counts.bug||high.counts.grass)v.push('500m: bugs/grass above band');
 /* Data Saving caps every tier and names itself in the label. */
 for(const tier of['MEDIUM','HIGH','ULTRA']as GraphicsTier[]){
  const ds=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier,
   mode:'FREE_ROAM',dataSaving:true});
  if(ds.total>AMBIENT_DATA_SAVING_CAP.total
   ||ds.counts.grass>AMBIENT_DATA_SAVING_CAP.grass
   ||ds.counts.bug>AMBIENT_DATA_SAVING_CAP.bug
   ||ds.counts.bird>AMBIENT_DATA_SAVING_CAP.bird)
   v.push(`${tier}: Data Saving cap exceeded`);
  if(!ds.label.includes('Data Saving')
   ||!ds.label.includes('SIMULATED ambient'))
   v.push(`${tier}: Data Saving not named in SIM label`);}
 /* Motion stays bounded + reduced motion is exactly still. */
 const p=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier:'HIGH',mode:'FREE_ROAM'});
  for(const inst of p.instances.filter(x=>x.kind!=='animal'&&x.kind!=='person')
   .slice(0,400)){
  for(const t of[0,1.3,7.7,42]){
   const mo=ambientMotionAt(inst,t);
   if(Math.abs(mo.dLat)>0.0025||Math.abs(mo.dLng)>0.0025
    ||Math.abs(mo.dAltM)>30||mo.pixelScale<0.6||mo.pixelScale>1.9
    ||mo.flap<0||mo.flap>1)
    v.push(`${inst.kind}: motion out of bounds at t=${t}`);
   const still=ambientMotionAt(inst,t,true);
   if(still.dLat||still.dLng||still.dAltM||still.pixelScale!==1)
    v.push(`${inst.kind}: reduced motion not still`);}}
 return v;}
