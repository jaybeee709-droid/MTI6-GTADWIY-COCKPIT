/* Universal Character Conversation + Persistent Living World (owner Dec 22).
 * STAR is the owner character; 12 Tribe bots are his team; spawned workers are public people whether working or not; Angels guardians.
 * Scripted game dialogue labelled; real telephony/cameras/business data
 * only when authorized/source-backed, else NOT_CONNECTED/NO_DATA. */
import { ANGEL_LOOKS, TRIBE_LOOKS } from './bot-embodiment';
export type CharKind='STAR'|'TRIBE'|'ANGEL'|'WORKER';
export interface Char{id:string;name:string;kind:CharKind;parent:string;role:string;phone:string}
export const CHARACTERS:Char[]=[
 {id:'STAR',name:'STAR',kind:'STAR',parent:'OWNER',role:'You — STAR is your character, main bot',phone:'GT-STAR-001'},
 ...TRIBE_LOOKS.map((t,i)=>({id:t.principalId,name:t.name,kind:'TRIBE' as const,parent:'STAR',role:`Tribe bot — your team`,phone:`GT-${t.name.slice(0,4)}-${String(i+2).padStart(3,'0')}`})),
 ...ANGEL_LOOKS.map((a,i)=>({id:a.id,name:a.name,kind:'ANGEL' as const,parent:'STAR',role:'Guardian angel bot',phone:`GT-${a.name.slice(0,4)}-${String(i+20).padStart(3,'0')}`})),
 {id:'worker-solomon',name:'SOLOMON',kind:'WORKER',parent:'tribe-judah',role:'Worker bot — public person in the world, working or not; unspawned until owner approval + real mission',phone:'GT-SOLO-030'},
];
export const GROUP_ID='group-star-tribes';
export interface Msg{from:string;text:string;at:number;kind?:string}
export interface Thread{id:string;title:string;members:string[];msgs:Msg[];readAt:number}
const KEY='mti6_messenger_v1';
export const loadThreads=():Thread[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)??'[]');return Array.isArray(v)?v.slice(0,40).map(t=>({...t,msgs:Array.isArray(t.msgs)?t.msgs.slice(-50):[]})) :[]}catch{return[]}};
export const saveThreads=(t:Thread[])=>{try{localStorage.setItem(KEY,JSON.stringify(t.slice(0,40)))}catch{/*device*/}};
export const threadFor=(ts:Thread[],c:Char):Thread=>ts.find(t=>t.id===c.id)??{id:c.id,title:c.name,members:[c.id],msgs:[],readAt:0};
export const groupThread=(ts:Thread[]):Thread=>ts.find(t=>t.id===GROUP_ID)??{id:GROUP_ID,title:'STAR + 12 TRIBES (group)',members:['STAR',...TRIBE_LOOKS.map(t=>t.principalId)],msgs:[],readAt:0};
export const replyFor=(c:Char,text:string)=>`${c.name} here, family — got it: “${text.slice(0,80)}”. I remember this thread on this device; scripted game reply, real AI chat stays in STAR App.`;
export const infoFor=(c:Char)=>`${c.name} · ${c.kind} · reports to ${c.parent} · ${c.role} · virtual phone ${c.phone} (game only, not a real number) · identity/memory/role same in phone, STAR, Bot Ops, Free Roam, Drone, Story.`;
export const AVAILABILITY=['AVAILABLE','BUSY','AWAY','DO_NOT_DISTURB'] as const;
export const CONTROLS=[['interact','E'],['text','T'],['messenger','J'],['voice','Alt'],['info','F1'],['focus','F3'],['close','Esc']] as const;
/* Persistent living world */
export const NPC_DAY=[['06:00','Wake at home'],['07:30','Transport to work'],['09:00','Work / school / shop role'],['13:00','Lunch + socialize'],['17:30','Transport home'],['19:00','Family, friends, errands'],['22:30','Rest at home']] as const;
export interface WorldState{mode:string;place:string;position:string;vehicle:string;companions:string;timeMode:string;clock:string;timezone:string;sunrise:string;sunset:string;focus:boolean;phoneColor:string;ringtone:string;transition:string}
export const DEFAULT_WORLD:WorldState={mode:'FREE_ROAM',place:'Bronx',position:'saved spawn',vehicle:'none',companions:'STAR',timeMode:'REAL',clock:'',timezone:'America/New_York',sunrise:'NO_DATA',sunset:'NO_DATA',focus:false,phoneColor:'violet',ringtone:'chime',transition:'FADE'};
const WKEY='mti6_persistent_world_v1';
export const loadWorld=():WorldState=>{try{return{...DEFAULT_WORLD,...JSON.parse(localStorage.getItem(WKEY)??'{}')}}catch{return DEFAULT_WORLD}};
export const saveWorld=(w:WorldState)=>{try{localStorage.setItem(WKEY,JSON.stringify(w))}catch{/*device*/}};
