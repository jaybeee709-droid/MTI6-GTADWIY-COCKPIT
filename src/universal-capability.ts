
export const UNIVERSAL_CAN_EXECUTE=false as const;
export const TRIBES=['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'] as const;
export const ASSIGNMENTS=['research','data','code','files','media','comms','finance-prepare','cloud','security','a11y','business','geographic','earning','monitoring'] as const;
export type Assignment=typeof ASSIGNMENTS[number];
export type EquipMode='AUTOMATIC'|'MANUAL'|'STAR_COORDINATED';
export const EQUIP_STEPS=['RECEIVE','ANALYZE','SEARCH_TOOLS','IDENTIFY_OPTIONS','VALIDATE_PERMISSIONS','EQUIP','EXECUTE_AUTHORIZED','VERIFY','REPORT','RELEASE'] as const;

export const PREFERRED:Record<string,Assignment>={JUDAH:'data',REUBEN:'comms',GAD:'data',ASHER:'files',NAPHTALI:'data',MANASSEH:'earning',SIMEON:'comms',LEVI:'code',ISSACHAR:'research',ZEBULUN:'data',JOSEPH:'code',BENJAMIN:'media',STAR:'research'};
const NEED:Record<Assignment,string[]>={research:['search','encyclopedia-read','browser-fetch'],data:['market-data-read','api-panel-read','dex58-live-read'],code:['search','knowledge-layer-query'],files:['encyclopedia-read'],media:['search','globe-read'],comms:['search'], 'finance-prepare':['earnings-discovery','earnings-live-read','wallet-watch-read'],cloud:['search','security-scan-read'],security:['security-scan-read','knowledge-layer-query'],a11y:['search'],business:['earnings-discovery','search','market-data-read'],geographic:['globe-read','search'],earning:['earnings-discovery','earnings-live-read'],monitoring:['security-scan-read','market-data-read']};
export interface EquipPlan{bot:string;assignment:Assignment;mode:EquipMode;crossTribe:boolean;tools:string[];status:'PROPOSED_NO_GRANT'|'PREPARE_ONLY';steps:readonly string[];note:string}
export function planEquipment(bot:string,assignment:Assignment,mode:EquipMode='AUTOMATIC',manual:string[]=[]):EquipPlan{
 const b=bot.toUpperCase()==='DAN'?'MANASSEH':bot.toUpperCase();
 const tools=mode==='MANUAL'&&manual.length?[...new Set(manual)]:NEED[assignment];
 return {bot:b,assignment,mode,crossTribe:PREFERRED[b]!==assignment,tools,status:assignment==='finance-prepare'?'PREPARE_ONLY':'PROPOSED_NO_GRANT',steps:EQUIP_STEPS,note:'Owner grant + Router ALLOWED required.'};
}
export function validateUniversal(){const e:string[]=[];if(TRIBES.length!==12)e.push('tribes');for(const t of TRIBES)for(const a of ASSIGNMENTS){const p=planEquipment(t,a);if(!p.tools.length)e.push(t+a)}if(planEquipment('JOSEPH','research').crossTribe!==true)e.push('cross');if(planEquipment('DAN','earning').bot!=='MANASSEH')e.push('dan');return e}

export const CATEGORY_COVERAGE=Object.fromEntries('web:research:P,github-code:code:O,files:files:N,knowledge:research:P,market-data:data:P,wallet-data:finance-prepare:F,rpc-network:data:P,dex:finance-prepare:F,aggregator:finance-prepare:F,bridge:finance-prepare:F,lending:finance-prepare:F,staking:finance-prepare:F,restaking:finance-prepare:F,yield:earning:F,derivatives:finance-prepare:F,rwa:business:F,nft:finance-prepare:F,security:security:P,voice:media:O,camera:media:O,device:a11y:O,local-compute:code:P,cloud-compute:cloud:O'.split(',').map(x=>{const[a,b,c]=x.split(':');return[a,{assignment:b,status:{P:'PROPOSED_NO_GRANT',O:'OWNER_APPROVAL',N:'NOT_CONNECTED',F:'PREPARE_ONLY'}[c]}]}));
export const ANGELS=['MICHAEL','GABRIEL','RAPHAEL','URIEL','RAGUEL','SARIEL','REMIEL'] as const;
