// Free Roam mega (owner Dec 19): in-game phone, worlds, services,
// fictional combat, controls, tactical bot squad. Real calls only via
// tel: link the owner taps himself; bots are simulation. CAN_EXECUTE=false.
export const MEGA_CAN_EXECUTE=false as const;
export const MEGA_WORLDS=[
 {id:'freeroam',label:"🎮 Free Roam / Yahawah's World"},{id:'crypto',label:'🪙 DEX and CEX World'},
 {id:'worldmap',label:'🌍 World Map Engine'},{id:'earnings',label:'💰 Earnings World'},
 {id:'botops',label:'🤖 Bot Operations'},{id:'dex',label:'📈 DEX'},{id:'catalog',label:'🌐 Catalog'},
] as const;
export const MEGA_SERVICES=[
 {id:'police',label:'🚓 Police',action:'Patrol / wanted stars / roadblock (game NPC)'},
 {id:'ambulance',label:'🚑 Ambulance',action:'Revive / heal to hospital (game NPC)'},
 {id:'fire',label:'🚒 Fire',action:'Put out fires / rescue (game NPC)'},
 {id:'mechanic',label:'🔧 Mechanic',action:'Deliver / repair vehicle'},
 {id:'taxi',label:'🚕 Taxi',action:'Ride to waypoint'},
] as const;
export const FIGHT_STYLES=['🥊 Boxing','🦵 Kickboxing','🥋 Karate','🤼 Wrestling','⚔️ Weapon master','🌀 Capoeira','🐉 Kung Fu','💥 Street brawler'] as const;
export const COMBOS=[
 {id:'jab-cross',label:'Jab → Cross',seq:['light','heavy'],damage:12},
 {id:'leg-sweep',label:'Kick → Sweep',seq:['kick','kick','special'],damage:18},
 {id:'sky-upper',label:'Uppercut → Air juggle',seq:['heavy','jump','light','heavy'],damage:24},
 {id:'blade-dance',label:'Blade dance',seq:['weapon','light','weapon','special'],damage:30},
] as const;
export const FINISHERS=[
 {id:'royal-finish',label:'👑 Royal Finish',note:'Slow-motion cinematic weapon finish (fictional)'},
 {id:'bullet-time',label:'⏱ Bullet-Time Finish',note:'Time slows, dodge + counter (fictional)'},
 {id:'tooth-breaker',label:'🦷 Tooth Breaker',note:'Slow-motion hand-to-hand impact (fictional)'},
 {id:'star-judgement',label:'★ STAR Judgement',note:'Team finisher with squad (fictional)'},
] as const;
export const TACTICAL=[
 {id:'follow',label:'👣 Follow me'},{id:'hold',label:'✋ Hold position'},{id:'cover',label:'🛡 Cover me'},
 {id:'stack',label:'🚪 Stack on door'},{id:'breach',label:'💥 Breach door (game)'},{id:'clear',label:'🏠 Clear building (game)'},
 {id:'regroup',label:'📍 Regroup'},{id:'join',label:'🤝 Join me here'},{id:'drive',label:'🚗 Drive / ride with me'},
] as const;
export type BindAction='phone'|'light'|'heavy'|'kick'|'special'|'finisher'|'bullet'|'block'|'dodge'|'command';
export const DEFAULT_BINDS:Record<BindAction,string>={phone:'P',light:'J',heavy:'K',kick:'L',special:'U',finisher:'F',bullet:'Shift',block:'I',dodge:'Space',command:'C'};
export interface MegaState{world:string;squad:string[];style:string;combo:string[];enemyHp:number;slowmo:boolean;binds:Record<BindAction,string>;log:string[];wanted:number}
export const defaultMega=():MegaState=>({world:'freeroam',squad:[],style:FIGHT_STYLES[0],combo:[],enemyHp:100,slowmo:false,binds:{...DEFAULT_BINDS},log:[],wanted:0});
const KEY='mti6_freeroam_mega_v1';
export function loadMega(s:Storage|null):MegaState{try{const p=JSON.parse(s?.getItem(KEY)??'null');return p&&typeof p==='object'?{...defaultMega(),...p,binds:{...DEFAULT_BINDS,...(p.binds??{})}}:defaultMega()}catch{return defaultMega()}}
export function saveMega(s:Storage|null,st:MegaState){try{s?.setItem(KEY,JSON.stringify(st))}catch{}}
export function pressMove(st:MegaState,move:string):MegaState{
 const combo=[...st.combo,move].slice(-4);let hp=st.enemyHp;let log=st.log;
 const hit=COMBOS.find(c=>c.seq.join(',')===combo.slice(-c.seq.length).join(','));
 if(hit){hp=Math.max(0,hp-hit.damage);log=[`💥 Combo ${hit.label} −${hit.damage} HP (game)`,...log]}
 else hp=Math.max(0,hp-(move==='heavy'||move==='weapon'?7:4));
 if(hp===0)log=['🏆 Opponent down — finisher ready (fictional)',...log];
 return {...st,combo,enemyHp:hp,log:log.slice(0,20)};
}
export function parseVoiceCommand(text:string):string|null{
 const t=text.toLowerCase();
 for(const c of TACTICAL)if(t.includes(c.id)||t.includes(c.label.replace(/[^a-z ]/gi,'').trim().toLowerCase()))return c.id;
 if(t.includes('breach'))return'breach';if(t.includes('follow'))return'follow';if(t.includes('join'))return'join';
 if(t.includes('cover'))return'cover';if(t.includes('clear'))return'clear';if(t.includes('regroup'))return'regroup';
 return null;
}
export function validateMega():string[]{const e:string[]=[];
 if(MEGA_WORLDS.length!==7)e.push('worlds');if(MEGA_SERVICES.length!==5)e.push('services');
 if(FIGHT_STYLES.length!==8||COMBOS.length!==4||FINISHERS.length!==4)e.push('combat');
 if(TACTICAL.length!==9)e.push('tactical');if(MEGA_CAN_EXECUTE!==false)e.push('execute');
 return e;}
