// Character special moves (owner Dec 20): fictional game only.
// Game powers never grant operational/financial authority. CAN_EXECUTE=false.
export const MOVES_CAN_EXECUTE=false as const;
export const SLOT_KINDS=['Light','Heavy','Special','Finisher','Defense','Movement','Grapple','Weapon','Fusion','Evolution'] as const;
export const CHARACTERS=['STAR','JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'] as const;
const SIG:Record<string,string>={STAR:'Starfall Crown','JUDAH':'Lion Roar','REUBEN':'River Breaker','GAD':'Axe Cyclone','ASHER':'Harvest Shield','NAPHTALI':'Swift Arrow','MANASSEH':'Staff of Memory','SIMEON':'Blade Judgment','LEVI':'Sacred Guard','ISSACHAR':'Shield Wall','ZEBULUN':'Harbor Wave','JOSEPH':'Dream Vision','BENJAMIN':'Wolf Strike'};
export function moveSlots(name:string){return SLOT_KINDS.map((kind,i)=>({slot:i+1,kind,name:kind==='Special'||kind==='Finisher'?SIG[name]:`${name} ${kind}`,input:['Tap','Hold','R','F','Block','Dash','E+Tap','Weapon','Fusion key','Evolution key'][i],gameOnly:true}));}
export const FUSIONS=[['JUDAH','BENJAMIN','Lion-Wolf Crown'],['GAD','SIMEON','Axe-Blade Storm'],['JOSEPH','MANASSEH','Dream-Memory Staff'],['STAR','JUDAH','STAR Lion Ascension']] as const;
export const EVOLUTIONS=['Base','Awakened','Royal','Legendary','Ascended (game)'] as const;
export const SEPARATION='GAME powers are fictional simulation; OPERATIONAL authority stays owner-approved, prepare-only, CAN_EXECUTE=false.';
