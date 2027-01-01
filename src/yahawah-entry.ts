/* Yahawah entry + MTI6 start menu + army-base spawn (game only).
 * Live-pic tiles: owner/licensed media slots, NO_DATA until filled,
 * never scraped, never labelled live without a timestamped feed.
 * PINs: owner sets in-app (never in chat/code); salted SHA-256 hash
 * local only — a convenience gate after owner sign-in, not a
 * replacement for the owner lock. CAN_EXECUTE=false. */
export const ENTRY_CAN_EXECUTE=false as const;
export const YAHAWAH_NAME="Yahawah's World" as const;
export const YAHAWAH_TITLE={main:"YAHAWAH'S WORLD",sub:'Hell and Heaven on Earth',
 mainStyle:'graffiti-blue',subStyle:'script-red'} as const;
/* 6 tiles, each changes every 15s, staggered so never all at once;
 * clip inside replays every 6s. Place name on every tile. */
export const TILE_TIMING={changeMs:15000,clipMs:6000,tiles:6,staggerMs:2500} as const;
export const tileDelay=(i:number)=>i*TILE_TIMING.staggerMs;
const PROWS=[
'NY, Manhattan|major-city','TX, Dallas|major-city','CA, Los Angeles|major-city',
'FL, Miami|major-city','IL, Chicago|major-city','GA, Atlanta|major-city',
'Gated suburb|suburb','Mountain houses|mountain','Waterfront houses|waterfront',
'Farmland houses|farmland','London, England|major-city','Tokyo, Japan|major-city',
'Kingston, Jamaica|island','San Juan, Puerto Rico|island','Paris, France|major-city',
'Dubai, UAE|major-city','Sydney, Australia|major-city','Rio, Brazil|major-city'];
export interface PlaceTile{place:string;kind:string;media:'NO_DATA';truth:string}
export const PLACE_TILES:PlaceTile[]=PROWS.map(r=>{const[place,kind]=r.split('|');
 return{place,kind,media:'NO_DATA' as const,truth:'OWNER_MEDIA_SLOT'};});
export const tileAt=(i:number,step:number)=>PLACE_TILES[(i+step)%PLACE_TILES.length];
/* STAR/bot: show one place in all squares. */
export const onePlaceAllTiles=(place:string)=>Array.from({length:TILE_TIMING.tiles},
 ()=>PLACE_TILES.find(t=>t.place.toLowerCase()===place.toLowerCase())
  ??{place,kind:'custom',media:'NO_DATA' as const,truth:'OWNER_MEDIA_SLOT'});
/* Army base A-Z: fictional game spawn catalog, spawn anywhere in
 * Free Roam / Yahawah's World. Real-world acquisition: none. */
const AROWS=[
'Armored truck|ground','Attack helicopter|air','Battle tank|ground','Boat patrol|water',
'Cargo plane|air','Drone scout|air','Exosuit|gear','Fighter jet|air','Gunship|air',
'Humvee|ground','Infantry kit|gear','Jetpack|gear','K9 unit|companion','Landing craft|water',
'Motorcycle|ground','Night-vision kit|gear','Off-road buggy|ground','Parachute kit|gear',
'Quad bike|ground','Rocket launcher (game)|gear','Spaceship|space','Submarine|water',
'Transport helicopter|air','Utility truck|ground','VTOL craft|air','Warship|water',
'X-wing style fighter (custom)|space','Yacht command|water','Zeppelin|air',
'Custom spaceship|space','Custom vehicle|ground','Custom aircraft|air'];
export interface ArmyItem{name:string;kind:string;spawn:'ANYWHERE_GAME';truth:'GAME_ONLY'}
export const ARMY_BASE:ArmyItem[]=AROWS.map(r=>{const[name,kind]=r.split('|');
 return{name,kind,spawn:'ANYWHERE_GAME' as const,truth:'GAME_ONLY' as const};});
export const armyByKind=(k:string)=>ARMY_BASE.filter(a=>k==='ALL'||a.kind===k);
export const customSpawn=(name:string,kind='custom'):ArmyItem=>
 ({name:name.trim()||'Custom creation',kind,spawn:'ANYWHERE_GAME',truth:'GAME_ONLY'});
/* Spawn ANYTHING catalog: every category, game only. */
const SROWS=['companion|STAR companion','companion|Tribe companion','worker|Task worker',
'vehicle|Car','vehicle|Motorcycle','vehicle|Boat','vehicle|Plane','vehicle|Spaceship',
'furniture|Chair','furniture|Table','furniture|Bed','equipment|Tool kit','equipment|Camera',
'animal|Horse','animal|Dog','animal|Eagle','decoration|Banner','decoration|Statue',
'building|House','building|Shop','building|Tower','custom|Custom creation'];
export const SPAWN_CATALOG=SROWS.map(r=>{const[kind,name]=r.split('|');
 return{kind,name,spawn:'ANYWHERE_GAME' as const,truth:'GAME_ONLY' as const};});
export const spawnSearch=(q:string)=>[...ARMY_BASE,...SPAWN_CATALOG]
 .filter(x=>x.name.toLowerCase().includes(q.toLowerCase()));
/* Bot tools: filled vs still missing (honest, owner-gated). */
export const BOT_TOOLS_MISSING=[
 'Tool Router grants: DISABLED grant-null until owner confirms',
 'Files/Docs/Camera/Gmail/Messenger: NOT_CONNECTED owner connect',
 'Cesium ion token + library: NOT_CONNECTED one account',
 '511NY/OpenAQ/YouTube keys: owner tap queue',
 'Voice/avatar provider: NOT_CONNECTED consent adapter',
 'Gamepad polling + 3D models: labels/slots only'] as const;
/* PIN: exactly 6 chars, letters and/or numbers. Entry PIN opens;
 * admin PIN required to change either PIN. */
export const PIN_RULE=/^[A-Za-z0-9]{6}$/;
export const validPin=(p:string)=>PIN_RULE.test(p);
const KEY='mti6_start_pin_v1';
interface PinRec{salt:string;entry:string;admin:string}
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function hashPin(salt:string,pin:string){
 return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pin)));}
const load=():PinRec|null=>{try{const r=JSON.parse(localStorage.getItem(KEY)??'null');return r&&typeof r.salt==='string'&&typeof r.entry==='string'&&typeof r.admin==='string'?r:null;}catch{return null;}};
export const pinIsSet=()=>!!load();
/* PIN is OPTIONAL (owner ruling Dec 21, 2026, accessibility): owner lock
 * (Google + app password) is the authority; the PIN is convenience only.
 * One huge tap bypasses it, choice remembered on this device. */
const OPT_KEY='mti6_pin_optional_v1';
export const pinOptional=()=>{try{return localStorage.getItem(OPT_KEY)==='1';}catch{return false;}};
export const setPinOptional=(on:boolean)=>{try{on?localStorage.setItem(OPT_KEY,'1'):localStorage.removeItem(OPT_KEY);}catch{}};
export async function setupPins(entry:string,admin:string){
 if(!validPin(entry)||!validPin(admin)||entry===admin)return'INVALID';
 const salt=hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
 localStorage.setItem(KEY,JSON.stringify({salt,entry:await hashPin(salt,entry),admin:await hashPin(salt,admin)}));
 return'OK';}
export async function checkPin(pin:string,which:'entry'|'admin'='entry'){
 const r=load();if(!r||!validPin(pin))return false;
 return await hashPin(r.salt,pin)===r[which];}
export async function changePins(admin:string,entry:string,nextAdmin:string){
 if(!await checkPin(admin,'admin'))return'DENIED';
 return setupPins(entry,nextAdmin);}
export const START_RULES=['MTI6 logo top-center on start menu',
 "YAHAWAH'S WORLD graffiti blue, Hell and Heaven on Earth script red under it",
 '6 live-pic tiles, 15s change staggered, 6s clip replay, place name on tile',
 'START enters; PIN optional with huge ENTER WITHOUT PIN bypass (accessibility), admin PIN changes PINs; PINs never in chat/code',
 'Army base A-Z + spaceships + custom: game spawn anywhere, GAME_ONLY'] as const;
export function entryViolations():string[]{const v:string[]=[];
 if(TILE_TIMING.tiles!==6||tileDelay(1)===tileDelay(2))v.push('stagger');
 if(!ARMY_BASE.some(a=>a.kind==='space'))v.push('spaceship');
 if(PLACE_TILES.some(t=>t.media!=='NO_DATA'))v.push('fake-live');
 if(validPin('12345')||!validPin('A1b2C3'))v.push('pin-rule');
 return v;}
