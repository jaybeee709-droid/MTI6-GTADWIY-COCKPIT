// Free Roam health/shops/vehicles (owner Dec 19 2026): game simulation,
// CONCEPTUAL, in-game coins only — no real money, CAN_EXECUTE=false.
export const HEALTH_MAX=100;
export type VehicleKind='car'|'plane'|'boat';
export interface Vehicle{id:string;kind:VehicleKind;label:string;icon:string;condition:number;repairPlace:string}
export const VEHICLES:Vehicle[]=[
 {id:'car',kind:'car',label:'Car',icon:'🚗',condition:100,repairPlace:'🔧 Garage / auto shop'},
 {id:'plane',kind:'plane',label:'Plane',icon:'🛩️',condition:100,repairPlace:'🛫 Airfield hangar'},
 {id:'boat',kind:'boat',label:'Boat',icon:'⛵',condition:100,repairPlace:'⚓ Marina / boat yard'}];
export interface ShopItem{id:string;label:string;icon:string;price:number;heal?:number;note:string}
export const SHOPS=[
 {id:'general',label:'🏪 General shop',items:[
  {id:'herbs',label:'Healing herbs',icon:'🌿',price:10,heal:25,note:'Take herbs, health +25'},
  {id:'food',label:'Food & drink',icon:'🍲',price:6,heal:10,note:'Health +10'},
  {id:'bandage',label:'Bandages',icon:'🩹',price:8,heal:15,note:'Health +15'}]},
 {id:'garage',label:'🔧 Garage / auto shop',items:[{id:'carfix',label:'Fix car',icon:'🚗',price:30,note:'Car condition → 100%'}]},
 {id:'hangar',label:'🛫 Airfield hangar',items:[{id:'planefix',label:'Fix plane',icon:'🛩️',price:80,note:'Plane condition → 100%'}]},
 {id:'marina',label:'⚓ Marina / boat yard',items:[{id:'boatfix',label:'Fix boat',icon:'⛵',price:50,note:'Boat condition → 100%'}]},
] as {id:string;label:string;items:ShopItem[]}[];
export const DAMAGE_EVENTS=[
 {id:'car-hit',label:'💥 Hit by a car',health:-35,vehicle:'car',vehicleDamage:-20},
 {id:'crash',label:'💥 Vehicle crash',health:-25,vehicle:'car',vehicleDamage:-40},
 {id:'fall',label:'🪂 Hard fall',health:-20,vehicle:null,vehicleDamage:0},
 {id:'rough-sea',label:'🌊 Rough sea',health:-10,vehicle:'boat',vehicleDamage:-25},
 {id:'turbulence',label:'🛩️ Turbulence / rough landing',health:-10,vehicle:'plane',vehicleDamage:-30},
 {id:'dive',label:'🤿 Deep dive / breath low',health:-8,vehicle:null,vehicleDamage:0},
 {id:'drown-risk',label:'🌊 Underwater too long',health:-30,vehicle:null,vehicleDamage:0},
 {id:'boat-crash',label:'⛵💥 Boat crash',health:-20,vehicle:'boat',vehicleDamage:-45},
 {id:'plane-crash',label:'🛩️💥 Plane crash landing',health:-45,vehicle:'plane',vehicleDamage:-70},
 {id:'weapon-hit',label:'🎯 Game weapon hit',health:-18,vehicle:null,vehicleDamage:0},
 {id:'explosion',label:'💥 Explosion nearby',health:-28,vehicle:'car',vehicleDamage:-35},
 {id:'fire',label:'🔥 Fire / burn',health:-15,vehicle:null,vehicleDamage:0},
 {id:'electric',label:'⚡ Electric shock',health:-12,vehicle:null,vehicleDamage:0},
] as const;
/* All game effects, miss none: visual+sound+health, simulation only.
 * Realistic weapon effects are game-only; no real weapon buying. */
export const GAME_EFFECTS=[
 ['🤿 Dive/water','splash, bubbles, muffled sound, breath meter, blur, slow swim, surface gasp, wet clothes'],
 ['❤️ Health','damage flash, heartbeat, limp, dazed, stamina drain, heal glow, hospital wake-up'],
 ['🚗 Vehicle crash','crumple, smoke, sparks, glass crack, tire burst, spin, airbag, tow/repair'],
 ['🛩️⛵ Air/sea crash','alarm, shake, splash/wake, sinking list, rescue, repair at hangar/marina'],
 ['🎯 Weapons (game)','muzzle flash, tracer, recoil, shell, impact dust/sparks, reload, jam, scope sway'],
 ['💥 Explosion/fire','flash, shockwave, debris, smoke, scorch, alarm, fire spread + water put-out'],
 ['🌦️ Weather/sky','rain, thunder, lightning, snow, fog, wind, sunrise/sunset, stars, moon'],
 ['🌊 Waters','waves, foam, reflections, underwater caustics, currents, tide, waterfall mist'],
 ['🏃 Body','run breath, sweat, dust, footprints, swim strokes, climb grip, fall roll'],
 ['🔊 Sound','distance echo, underwater muffle, crash crunch, sirens, crowd, nature']] as const;
export interface GameState{health:number;coins:number;herbs:number;vehicles:Record<VehicleKind,number>;log:string[]}
export const initialState=():GameState=>({health:100,coins:200,herbs:1,vehicles:{car:100,plane:100,boat:100},log:[]});
const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)));
export function applyDamage(s:GameState,eventId:string):GameState{
 const e=DAMAGE_EVENTS.find(x=>x.id===eventId); if(!e)return s;
 const v={...s.vehicles}; if(e.vehicle)v[e.vehicle]=clamp(v[e.vehicle]+e.vehicleDamage);
 const health=clamp(s.health+e.health);
 return {...s,health,vehicles:v,log:[`${e.label}: health ${health}/100${health===0?' — knocked out, go hospital':''}`,...s.log].slice(0,8)};}
export function heal(s:GameState,place:'hospital'|'home'|'herbs'):GameState{
 if(place==='herbs'){if(s.herbs<1)return{...s,log:['🌿 No herbs — buy at shop',...s.log].slice(0,8)};
  const health=clamp(s.health+25);return{...s,health,herbs:s.herbs-1,log:[`🌿 Took herbs: health ${health}/100`,...s.log].slice(0,8)};}
 if(place==='hospital'){const cost=s.health===0?0:40; if(s.coins<cost)return{...s,log:['🏥 Not enough coins',...s.log].slice(0,8)};
  return{...s,health:100,coins:s.coins-cost,log:[`🏥 Hospital healed full (-${cost} coins)`,...s.log].slice(0,8)};}
 const health=clamp(s.health+30);return{...s,health,log:[`🏠 Rested home: health ${health}/100`,...s.log].slice(0,8)};}
export function buy(s:GameState,itemId:string):GameState{
 const item=SHOPS.flatMap(x=>x.items).find(i=>i.id===itemId); if(!item)return s;
 if(s.coins<item.price)return{...s,log:[`🪙 Not enough coins for ${item.label}`,...s.log].slice(0,8)};
 let n={...s,coins:s.coins-item.price,vehicles:{...s.vehicles}};
 if(itemId==='herbs')n.herbs+=1;
 else if(item.heal)n.health=clamp(n.health+item.heal);
 else if(itemId==='carfix')n.vehicles.car=100;
 else if(itemId==='planefix')n.vehicles.plane=100;
 else if(itemId==='boatfix')n.vehicles.boat=100;
 return{...n,log:[`${item.icon} ${item.label} (-${item.price} coins)`,...s.log].slice(0,8)};}
const KEY='mti6_freeroam_health_v1';
export function loadState(st:Storage|null):GameState{try{const p=JSON.parse(st?.getItem(KEY)??'null');return p&&typeof p.health==='number'?{...initialState(),...p,vehicles:{...initialState().vehicles,...p.vehicles}}:initialState();}catch{return initialState();}}
export function saveState(st:Storage|null,s:GameState){try{st?.setItem(KEY,JSON.stringify(s));}catch{}}
export function validateHealth():string[]{const e:string[]=[];let s=initialState();
 s=applyDamage(s,'car-hit'); if(s.health!==65||s.vehicles.car!==80)e.push('car hit');
 s=heal(s,'herbs'); if(s.health!==90)e.push('herbs');
 s=buy(s,'carfix'); if(s.vehicles.car!==100)e.push('repair');
 s=heal(applyDamage(s,'crash'),'hospital'); if(s.health!==100)e.push('hospital');
 if(SHOPS.length!==4||VEHICLES.length!==3)e.push('shops/vehicles'); return e;}
