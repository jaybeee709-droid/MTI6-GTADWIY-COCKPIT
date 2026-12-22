/* Bot/people animation — procedural, honest: SVG figures sway/
 * stroll/wave/talk; Cesium bodies bob + NPCs stroll simulated
 * paths. No models, no fake walk-cycle claim, reduced-motion off. */
export type Motion='still'|'idle'|'walk'|'run'|'wave'|'talk';
export const MOTIONS:{id:Motion;label:string}[]=[
 {id:'idle',label:'🧍 IDLE'},{id:'walk',label:'🚶 WALK'},
 {id:'run',label:'🏃 RUN'},{id:'wave',label:'👋 WAVE'},
 {id:'still',label:'⏸ STILL'}];
/** Pose at time t (seconds): bob px, body tilt deg, arm swing deg. */
export function poseAt(m:Motion,t:number,seed=0){
 const p=seed*1.7,s=(f:number)=>Math.sin(t*f+p);
 switch(m){
  case 'walk':return{bob:Math.abs(s(6))*4,tilt:s(6)*3,arm:s(6)*28};
  case 'run':return{bob:Math.abs(s(11))*7,tilt:s(11)*4+6,arm:s(11)*45};
  case 'wave':return{bob:Math.abs(s(3))*1.5,tilt:s(3)*1.5,arm:-130+s(9)*28};
  case 'talk':return{bob:Math.abs(s(8))*2.5,tilt:s(4)*2,arm:s(8)*18};
  case 'idle':return{bob:s(1.6)*1.2,tilt:s(1.1)*1.2,arm:s(1.6)*4};
  default:return{bob:0,tilt:0,arm:0};}}
/** Simulated NPC stroll: small deterministic loop around spawn. */
export function strollAt(seed:number,t:number){
 const r=0.00035+((seed*37)%10)*0.00006,w=0.05+((seed*13)%7)*0.012,a=t*w+seed*2.399;
 return{dLat:Math.sin(a)*r,dLng:Math.cos(a)*r*1.4,
  bob:Math.abs(Math.sin(t*5+seed))*3};}
export const motionClass=(m:Motion,speaking=false)=>
 [speaking?'mti6-speaking':'',m!=='still'?`mm-${m}`:''].filter(Boolean).join(' ')||undefined;
