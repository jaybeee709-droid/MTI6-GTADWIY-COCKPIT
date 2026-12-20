// GTADWIY Master Expansion (owner Dec 20): living-world simulation layer.
// Everything here is fictional game state on this device. Real calls,
// purchases, cameras and emergency services stay separate and owner-tapped.
// CAN_EXECUTE=false; no tracking people; UNKNOWN/NO_DATA never zero.
export const MASTER_CAN_EXECUTE=false as const;

// 1 Universal controls: contextual, remappable, mode profiles
export const CONTROL_MODES=['Classic','Advanced','Commander','Creator'] as const;
export const CONTEXT_ACTIONS=[
 {context:'near vehicle',action:'Enter vehicle'},{context:'near object',action:'Pick up object'},
 {context:'near friendly bot',action:'Interact / command bot'},{context:'holding equipment',action:'Holster equipment'},
 {context:'near doorway',action:'Open door / breach (game)'},{context:'in combat',action:'Special / finisher prompt'},
 {context:'near store counter',action:'Talk to worker / shop'},{context:'near injured NPC',action:'Help / call ambulance (game)'},
] as const;
export const CONTROL_DEFAULTS=[
 {action:'Walk / look',keyboard:'WASD + mouse',controller:'Left / right stick',touch:'Joystick + drag'},
 {action:'Sprint / jump / crouch',keyboard:'Shift / Space / C',controller:'Stick click / A / B',touch:'Buttons'},
 {action:'Interact / pick up',keyboard:'E / hold E',controller:'X / hold X',touch:'Tap prompt'},
 {action:'Phone',keyboard:'P',controller:'D-pad Up',touch:'📱 button'},
 {action:'Bot command menu',keyboard:'Q',controller:'Hold LB/L1',touch:'🤖 button'},
 {action:'Voice commands',keyboard:'Hold Alt',controller:'Mic button',touch:'🎤 hold'},
 {action:'Special / finisher',keyboard:'R / F',controller:'Y / prompt',touch:'★ / 👑 buttons'},
 {action:'Bullet time',keyboard:'V',controller:'Right stick click',touch:'⏱ button'},
 {action:'Spawn menu',keyboard:'F6',controller:'Custom shortcut',touch:'✨ button'},
 {action:'Inventory / equipment',keyboard:'I / Tab',controller:'View / hold Y',touch:'🎒 button'},
] as const;

// 2 Fighting styles + levels (fictional game animations)
export const MASTER_STYLES=['Boxing','Kickboxing','Wrestling','Karate','Taekwondo','Judo','Muay Thai','Street','MMA','Fantasy'] as const;
export const STYLE_LEVELS=['Beginner','Intermediate','Advanced','Master','Legendary'] as const;
export const STYLE_MOVES=['Light','Heavy','Block','Evade','Counter','Combo chain','Grapple','Special','Signature finisher','Recovery'] as const;

// 3 Object interaction
export const WORLD_OBJECTS=[
 {name:'Baseball bat',use:'pick up · carry · sports'},{name:'Wooden board',use:'carry · construction'},
 {name:'Metal pole',use:'carry · prop'},{name:'Chair',use:'sit · move · carry'},
 {name:'Table',use:'push · reposition'},{name:'Boxes',use:'lift · stack · transport'},
 {name:'Shopping cart',use:'push · fill · unload'},{name:'Suitcase',use:'open · carry · store'},
 {name:'Tools',use:'collect · store · job use'},{name:'Sports gear',use:'recreation'},
] as const;
export const OWNERSHIP=['Public','Player-owned','Bot-owned','Shop-owned','Mission','Restricted'] as const;

// 4 Equipment + holster (fictional game props only)
export const HOLSTERS=[
 {slot:'Hip',item:'Small sidearm prop (fictional)'},{slot:'Alternate hip',item:'Secondary prop (fictional)'},
 {slot:'Back',item:'Large equipment / wings / cape'},{slot:'Belt',item:'Utility tool'},
 {slot:'Hand',item:'Handheld prop'},{slot:'Backpack',item:'Small supplies'},
] as const;
export const EQUIPMENT_CUSTOM=['Color','Finish','Engraving','Cosmetic attachments','Skins','Holster look','Outfit match'] as const;

// 5 Spawn engine
export const SPAWN_CATEGORIES=['Vehicles','Aircraft','Watercraft','Objects','Buildings','Bots','Workers','Equipment','Decorations','Animals'] as const;
export const SPAWN_MODES=['Free Creator','Survival (game currency)','Business (delivery/contract)'] as const;

// 6 Bot workers hierarchy + backup + Bot Command Center
export const BOT_TEAMS=[
 {team:'Team Alpha',roles:['Leader','Companion 1','Companion 2']},
 {team:'Team Bravo',roles:['Leader','Worker 1','Worker 2']},
 {team:'Business Operations',roles:['Managers','Drivers','Store employees']},
 {team:'World Services',roles:['Transportation','Maintenance','Delivery','Emergency NPCs']},
] as const;
export const BACKUP_MODES=['Always ask me','Auto in missions','Suggest only','Never','Designated teams only'] as const;
export const COMMAND_MENUS=[
 {id:'squad',label:'🪖 Squad',items:['Follow me','Hold position','Regroup','Watch this area','Help me','Return home']},
 {id:'spawn',label:'✨ Spawn',items:['Spawn my car','Spawn bot','Spawn worker','Spawn equipment','Spawn decoration']},
 {id:'voice',label:'🎤 Voice wheel',items:['Bring my squad','Everybody follow me inside','Call backup','Organize drivers','Report status']},
 {id:'work',label:'💼 Work',items:['Assign job','Set schedule','Check supplies','Delivery status','Store staffing']},
 {id:'independence',label:'🧠 Independence',items:['Ask first','Suggest actions','Act in game only','Quiet mode']},
 {id:'master',label:'👑 Master status',items:['All teams','World continuity','Earnings fields','Alerts','Owner approvals']},
] as const;
export const INDEPENDENCE=['Ask first','Suggest only','Act in game only','Quiet'] as const;

// 7 Geographic cities (targets; honest NOT_CONNECTED until modeled)
export const CITY_REGIONS=[
 {region:'North America',cities:['New York City','Los Angeles','Chicago','Miami','Toronto','Mexico City']},
 {region:'South America',cities:['São Paulo','Rio de Janeiro','Bogotá','Buenos Aires']},
 {region:'Europe',cities:['London','Paris','Rome','Madrid','Berlin']},
 {region:'Africa',cities:['Lagos','Cairo','Johannesburg','Nairobi']},
 {region:'Asia',cities:['Tokyo','Seoul','Shanghai','Mumbai','Singapore']},
 {region:'Middle East',cities:['Dubai','Istanbul','Riyadh']},
 {region:'Oceania',cities:['Sydney','Melbourne','Auckland']},
] as const;

// 8 Culture (variety, never stereotype/faction by appearance)
export const CULTURE_AXES=['Clothing & seasons','Language & greetings','Transport','Daily routines','Events & music','Neighborhood clubs (fictional)'] as const;

// 9 World intelligence (public, time-labeled; no tracking people)
export const INTELLIGENCE_SOURCES=['Weather services','Transit alerts','Public events','Government announcements','News headlines','Geographic data'] as const;

// 10 Emergency staff simulation
export const EMERGENCY_STAFF=[
 {service:'🚓 Police',states:['Patrol','Paperwork','Responding (game)','Directing traffic','Resting','Investigating (game)']},
 {service:'🚒 Fire',states:['Station activity','Dispatch','Fire response (game)','Rescue (game)','Maintenance']},
 {service:'🚑 Medical',states:['Dispatch','Hospital','Paramedics','Patient transport (game)','Medical missions']},
] as const;

// 11 Persistent virtual cameras (same NPC, same place; real feeds owner-connected only)
export const CAMERA_KINDS=['Home cameras (virtual)','Business cameras (virtual)','Vehicle cameras','Mission cameras','News cameras (game)'] as const;

// 12 Commerce separate: virtual vs real
export const COMMERCE_LANES=[
 {lane:'Virtual inventory',note:'Game items, properties, game currency — simulation only'},
 {lane:'Real purchases',note:'Official merchant links, owner approves/pays, price NO_DATA until merchant shows it'},
] as const;

// 13 Master brain + continuity
export const BRAIN_ENGINES=['Identity','Memory','Command','Movement','Interaction','Organization'] as const;
export const PERSONALITY_TRAITS=['Independence','Friendliness','Initiative','Reliability','Talk frequency','Mission preference','Driving style','Combat style'] as const;
export const CONTINUITY=['Same worker in store + camera','Bot delivery continues','Inventory reflects purchase','Ledger reflects transaction','Map shows delivery status','No random resets'] as const;

export const CONTROL_DEVICES=['Xbox controller','PlayStation controller','Keyboard','Mouse','Android touch','iPhone touch','Voice','Accessibility controller'] as const;
export const CONTROL_PROFILES=[
 {id:'owner',label:'👑 Owner favorite',mode:'Commander',device:'Android touch'},
 {id:'xbox',label:'🎮 Xbox',mode:'Advanced',device:'Xbox controller'},
 {id:'ps',label:'🎮 PlayStation',mode:'Advanced',device:'PlayStation controller'},
 {id:'kbmouse',label:'⌨️ Keyboard + mouse',mode:'Advanced',device:'Keyboard'},
 {id:'voice',label:'🎤 Voice first',mode:'Commander',device:'Voice'},
 {id:'creator',label:'🛠 Creator',mode:'Creator',device:'Mouse'},
] as const;
export const REMAP_ACTIONS=['phone','command','special','finisher','bullet','spawn','interact','inventory'] as const;
export const DEFAULT_REMAP:Record<string,string>={phone:'P / D-pad Up',command:'Q / Hold LB-L1',special:'R / Y-Triangle',finisher:'F / prompt',bullet:'V / R-stick click',spawn:'F6 / shortcut',interact:'E / X-Square',inventory:'I / View-Touchpad'};
export interface MasterState{mode:string;style:string;level:string;spawnMode:string;backup:string;independence:string;city:string;menu:string;spawned:string[];log:string[];profile:string;favorites:string[];remap:Record<string,string>}
export const defaultMaster=():MasterState=>({mode:'Commander',style:'Boxing',level:'Beginner',spawnMode:SPAWN_MODES[0],backup:BACKUP_MODES[0],independence:'Suggest only',city:'New York City',menu:'master',spawned:[],log:[],profile:'owner',favorites:['phone','command','special'],remap:{...DEFAULT_REMAP}});
const KEY='mti6_gtadwiy_master_v1';
export function loadMaster(s:Storage|null):MasterState{try{const p=JSON.parse(s?.getItem(KEY)??'null');return p&&typeof p==='object'?{...defaultMaster(),...p,remap:{...DEFAULT_REMAP,...(p.remap??{})}}:defaultMaster()}catch{return defaultMaster()}}
export function saveMaster(s:Storage|null,st:MasterState){try{s?.setItem(KEY,JSON.stringify(st))}catch{}}
export function parseMasterVoice(text:string):string|null{const t=text.toLowerCase();
 if(t.includes('spawn'))return'spawn';if(t.includes('backup'))return'backup';if(t.includes('squad')||t.includes('follow'))return'squad';
 if(t.includes('status')||t.includes('report'))return'master';if(t.includes('work')||t.includes('driver')||t.includes('store'))return'work';
 if(t.includes('independent')||t.includes('ask first'))return'independence';return null}
export function masterStatus(st:MasterState):string[]{
 return[`👑 Master status — mode ${st.mode}, city ${st.city} (simulation)`,
 `🪖 Teams ${BOT_TEAMS.length} · backup: ${st.backup} · independence: ${st.independence}`,
 `✨ Spawned this device: ${st.spawned.length?st.spawned.join(', '):'NO_DATA — nothing spawned yet'}`,
 `🥋 Style ${st.style} · ${st.level} · CAN_EXECUTE=false`] }
export function validateMaster():string[]{const e:string[]=[];
 if(CONTROL_MODES.length!==4||CONTEXT_ACTIONS.length!==8)e.push('controls');
 if(MASTER_STYLES.length!==10||STYLE_LEVELS.length!==5)e.push('styles');
 if(WORLD_OBJECTS.length!==10||HOLSTERS.length!==6)e.push('objects');
 if(SPAWN_CATEGORIES.length!==10||BOT_TEAMS.length!==4||COMMAND_MENUS.length!==6)e.push('spawn/teams/menus');
 if(CITY_REGIONS.reduce((a,r)=>a+r.cities.length,0)!==30)e.push('cities');
 if(BRAIN_ENGINES.length!==6||MASTER_CAN_EXECUTE!==false)e.push('brain/execute');
 return e;}
