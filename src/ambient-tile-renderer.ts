/* Ambient tile renderer (2026-12-26, owner "Go ahead anyway"):
 * procedural grass / bugs / birds / animals / ambient people
 * instanced as Cesium point primitives, consuming the tile-section
 * planner (world-tile-sections.ts). Local + free: NO fetch, NO key,
 * NO credits, NO network. TRUTH: every instance here is SIMULATED
 * ambient decoration — never a real live bug, bird, animal, or
 * person at that place. The on-screen label says so whenever any
 * ambient instance is shown. Flowers/crops stay OFF: their
 * landcover leg is CANDIDATE_NOT_CONNECTED, so nothing blooms on a
 * parking lot. Density caps per graphics tier and altitude bands
 * (bugs <=120m, grass <=300m) are enforced here again even if a
 * caller hands in a stale plan. CAN_EXECUTE=false. */
import {planTileSections,scatterForTile,tileSection,
 type GraphicsTier} from './world-tile-sections';
export const AMBIENT_CAN_EXECUTE=false as const;
export const AMBIENT_SIMULATED_LABEL=
 'SIMULATED ambient — grass/bugs/birds/animals/people are not real live';
export type AmbientKind='grass'|'bug'|'bird'|'animal'|'person';
export interface AmbientInstance{sectionId:string;kind:AmbientKind;
 lat:number;lng:number;altM:number;scale:number;rot:number;
 pixelSize:number;color:[number,number,number,number];
 truth:'SIMULATED_AMBIENT';label:'SIM'}
export interface AmbientInput{lat:number;lng:number;altitudeM:number;
 tier:GraphicsTier;mode:'MAP'|'DRONE'|'FREE_ROAM';googleLoaded?:boolean}
export interface AmbientPlan{instances:AmbientInstance[];
 counts:Record<AmbientKind,number>;total:number;
 skipped:{id:string;reason:string}[];label:string;
 simulated:true;truth:'SIMULATED_AMBIENT'}
/* Section -> render kind. Only PROCEDURAL_CANDIDATE / WIRED_LOCAL
 * simulated sections render; baked mesh, dated imagery, live-feed
 * candidates, and not-connected landcover never spawn instances. */
const KIND:Record<string,AmbientKind>={'grass-ground-cover':'grass',
 'bugs-insects':'bug','birds':'bird','animals':'animal','people':'person'};
const SPAN_DEG:Record<AmbientKind,number>={grass:0.002,bug:0.0012,
 bird:0.012,animal:0.004,person:0.004}; /* ~130m ground .. ~1.3km birds */
const BASE_ALT:Record<AmbientKind,number>={grass:1,bug:3,bird:90,
 animal:2,person:2};
const PIXEL:Record<AmbientKind,number>={grass:3,bug:4,bird:7,animal:9,person:8};
const COLOR:Record<AmbientKind,[number,number,number,number]>={
 grass:[0.25,0.65,0.25,0.9],bug:[1,0.85,0.3,0.95],
 bird:[1,1,1,0.95],animal:[1,0.55,0.15,0.95],person:[0.3,0.9,1,0.95]};
/* Whole-layer ceiling per tier, on top of per-section planner caps,
 * so a Galaxy-class phone steps down instead of dying. LOW keeps
 * only the planner's capped ambient people (grass/bugs/flowers 0). */
export const AMBIENT_TOTAL_CAP:Record<GraphicsTier,number>=
 {LOW:16,MEDIUM:2600,HIGH:10500,ULTRA:26000};
const emptyCounts=():Record<AmbientKind,number>=>
 ({grass:0,bug:0,bird:0,animal:0,person:0});
export function planAmbientTiles(i:AmbientInput):AmbientPlan{
 const plan=planTileSections({altitudeM:i.altitudeM,tier:i.tier,
  mode:i.mode,googleLoaded:!!i.googleLoaded,online:false});
 const instances:AmbientInstance[]=[],counts=emptyCounts();
 const skipped:{id:string;reason:string}[]=[];
 const cap=AMBIENT_TOTAL_CAP[i.tier];
 for(const a of plan.active){
  const kind=KIND[a.id];if(!kind)continue; /* not ambient-rendered */
  const s=tileSection(a.id);
  if(!s||s.truth!=='SIMULATED_AMBIENT'
   ||(s.state!=='PROCEDURAL_CANDIDATE'&&s.state!=='WIRED_LOCAL')){
   skipped.push({id:a.id,reason:`state ${s?.state??'unknown'} not renderable`});
   continue;}
  /* Altitude band re-checked here: bugs <=120m, grass <=300m. */
  if(i.altitudeM<s.minAltM||i.altitudeM>s.maxAltM){
   skipped.push({id:a.id,reason:`altitude ${Math.round(i.altitudeM)}m outside ${s.minAltM}-${s.maxAltM}m`});
   continue;}
  const want=Math.min(a.density,s.densityCap[i.tier],cap-instances.length);
  if(want<=0){skipped.push({id:a.id,reason:'density cap reached'});continue;}
  const span=SPAN_DEG[kind];
  const tileKey=`${Math.floor(i.lat/span)}/${Math.floor(i.lng/span)}`;
  for(const p of scatterForTile(a.id,tileKey,want)){
   instances.push({sectionId:a.id,kind,
    lat:i.lat+(p.y-0.5)*span,lng:i.lng+(p.x-0.5)*span,
    altM:BASE_ALT[kind]+(kind==='bird'?p.scale*70:kind==='bug'?p.scale*3:0),
    scale:p.scale,rot:p.rot,pixelSize:PIXEL[kind],color:COLOR[kind],
    truth:'SIMULATED_AMBIENT',label:'SIM'});
   counts[kind]++;}}
 /* Flowers are planner-active near ground but must not render
  * until landcover is wired — name that skip honestly. */
 if(plan.active.some(a=>a.id==='flowers-crops'))
  skipped.push({id:'flowers-crops',
   reason:'landcover CANDIDATE_NOT_CONNECTED — not rendered'});
 const label=instances.length
  ?`🌿🦋🐦 ${AMBIENT_SIMULATED_LABEL} (${instances.length} instances, ${i.tier})`
  :`Ambient off at ${Math.round(i.altitudeM)}m (${i.mode}, ${i.tier}) — nothing simulated shown`;
 return{instances,counts,total:instances.length,skipped,label,
  simulated:true,truth:'SIMULATED_AMBIENT'};}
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
 let coll:any=null,labelEnt:any=null;
 const movers:{pt:any;inst:AmbientInstance}[]=[];
 try{
  coll=viewer.scene.primitives.add(new C.PointPrimitiveCollection());
  for(const inst of plan.instances){
   const pt=coll.add({position:C.Cartesian3.fromDegrees(inst.lng,inst.lat,inst.altM),
    pixelSize:inst.pixelSize,
    color:new C.Color(...inst.color),
    outlineColor:C.Color.BLACK,outlineWidth:inst.kind==='grass'?0:1,
    disableDepthTestDistance:inst.kind==='grass'?0:1e7});
   if(inst.kind==='bug'||inst.kind==='bird')movers.push({pt,inst});}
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
 return{applied:[`ambient points x${plan.total} (grass ${plan.counts.grass}, `
   +`bugs ${plan.counts.bug}, birds ${plan.counts.bird}, `
   +`animals ${plan.counts.animal}, people ${plan.counts.person})`],
  label:plan.label,total:plan.total,counts:plan.counts,
  /* Bugs flutter, birds drift in a slow circle; grass/animals/
   * people points stay put (existing NPC/animal entities animate). */
  update:(t)=>{if(cleared)return;
   for(const m of movers){const a=m.inst.rot+t*(m.inst.kind==='bird'?0.05:0.9);
    const r=m.inst.kind==='bird'?0.0015:0.00012;
    try{m.pt.position=C.Cartesian3.fromDegrees(
     m.inst.lng+Math.cos(a)*r,m.inst.lat+Math.sin(a)*r,
     m.inst.altM+Math.sin(t*2+m.inst.rot)*(m.inst.kind==='bird'?8:1.2));}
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
   v.push(`${tier}: flowers rendered without landcover`);}
 const low=planAmbientTiles({lat:40.7,lng:-74,altitudeM:60,tier:'LOW',mode:'FREE_ROAM'});
 if(low.counts.grass||low.counts.bug)v.push('LOW: grass/bugs not off');
 const high=planAmbientTiles({lat:40.7,lng:-74,altitudeM:500,tier:'HIGH',mode:'FREE_ROAM'});
 if(high.counts.bug||high.counts.grass)v.push('500m: bugs/grass above band');
 return v;}
