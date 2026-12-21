// Master Bot Command Architecture (owner Dec 20): simulation only.
// STAR command bus + persistent mission engine + phone terminal + security.
// Authorized access only; no intrusion, no credentials, CAN_EXECUTE=false.
export const COMMAND_CAN_EXECUTE=false as const;
export const COMMAND_MODES=['Manual','Supervised','Autonomous within limits'] as const;
export const BUS_LANES=['Owner command','STAR authenticate','Permission check','Tribe assign','Worker lease','Checkpoint','Result / alert','Audit'] as const;
export const TRIBES12=['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'] as const;
export const ASSIGNMENTS=['Research','Crypto Intelligence','World Engine','API Operations','Security','Infrastructure','Automation','Data Quality','Financial Intelligence','Mobile Operations','Recovery','Development'] as const;
export const PHONE_MODES=['Standard','Voice Command','Camera Assistance (owner taps)','Mission Monitoring','Emergency Control'] as const;
export const PHONE_CAPS=['Microphone','Camera','GPS','Notifications','Speakers','Files','Touchscreen','Biometrics','World Globe'] as const;
export const SECURITY_CORE=['Command authentication','Permission boundaries','Complete audit history','Emergency shutdown','Credential isolation (backend secrets, never frontend)'] as const;
export const ACCESS_SERVICES=[
 {name:'Public websites',status:'AUTHORIZED_PUBLIC',ops:'read / monitor'},
 {name:'Connected APIs',status:'NOT_CONNECTED',ops:'approved operations only'},
 {name:'Owner accounts',status:'OWNER_TAP_ONLY',ops:'approved auth, revocable'},
 {name:'Own infrastructure',status:'DEFENSIVE_ONLY',ops:'authorized security assessment'},
 {name:'Unauthorized systems',status:'DENIED',ops:'no intrusion / bypass / credential theft'},
] as const;
export const INFRA=[['Netlify','Cockpit frontend'],['Cloudflare','API gateway + scheduled coordination'],['Railway','STAR backend + mission processing'],['Render','Backup processing (BLOCKED card)'],['Persistent database','Missions, logs, checkpoints (NOT_CONNECTED)'],['GitHub','Source + development history']] as const;
export const PHASES=['STAR Private Command Bus','Authentication + bot permissions','Persistent Mission Engine','Railway/Render processing + recovery','Mobile voice/camera/notifications','Tribe orchestration'] as const;
export type Mission={id:string;title:string;tribe:string;step:number;steps:number;status:'QUEUED'|'RUNNING'|'CHECKPOINTED'|'DONE'|'PAUSED'|'DENIED';lease:string};
export function parseCommand(text:string){const t=text.toLowerCase();
 const tribe=TRIBES12.find(x=>t.includes(x.toLowerCase()))||(t.includes('crypto')?'JUDAH':t.includes('world')?'JOSEPH':t.includes('security')?'LEVI':'STAR');
 const sensitive=/pay|send|swap|sign|password|key|login|buy|sell/.test(t);
 return {tribe,sensitive,action:sensitive?'OWNER_APPROVAL_REQUIRED':'PREPARE_ONLY',title:text.trim()||'Research mission'};}
export function enqueue(list:Mission[],title:string):Mission[]{const p=parseCommand(title);
 if(list.some(m=>m.title===p.title&&m.status!=='DONE'))return list;
 return [...list,{id:`m${list.length+1}`,title:p.title,tribe:p.tribe,step:0,steps:3,status:p.sensitive?'DENIED':'QUEUED',lease:'none'}];}
export function tickMission(list:Mission[],paused:boolean):Mission[]{if(paused)return list.map(m=>m.status==='RUNNING'?{...m,status:'PAUSED' as const}:m);
 const i=list.findIndex(m=>['QUEUED','RUNNING','CHECKPOINTED','PAUSED'].includes(m.status));if(i<0)return list;
 return list.map((m,j)=>j!==i?m:{...m,step:Math.min(m.steps,m.step+1),lease:'sim-worker-1',status:m.step+1>=m.steps?'DONE' as const:'CHECKPOINTED' as const});}
export function emergencyStop(list:Mission[]):Mission[]{return list.map(m=>m.status==='DONE'?m:{...m,status:'PAUSED' as const,lease:'revoked'});}
