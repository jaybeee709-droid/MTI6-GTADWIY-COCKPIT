/* Cloud memory: encrypted on device, ciphertext only in Netlify Blobs, passphrase never leave the device; fallbacks NOT_CONNECTED. */
export const CLOUD_PROVIDERS=[
 {id:'netlify-blobs',name:'Netlify Blobs (this site)',state:'PRIMARY',note:'No account/card/key. Ciphertext only.'},
 {id:'cloudflare-d1',name:'Cloudflare D1 + Worker',state:'NOT_CONNECTED',note:'Free/no-card; owner tap later.'},
 {id:'supabase',name:'Supabase',state:'NOT_CONNECTED',note:'Free/no-card; owner tap later.'},
] as const;
/* Allowlist only; bot memory re-validates on read. */
export const SYNC_KEYS=['mti6_messenger_v1','mti6_persistent_world_v1','mti6_bot_memory_v1','mti6_bot_lessons_v1','mti6_assistant_sessions_v1','mti6_conversation_availability','mti6_conversation_controls'] as const;
const SECRET=/password|pin|secret|token|key|seed|private|card/i;
export interface Snapshot{v:1;at:number;data:Record<string,string>}
export const collectSnapshot=(get:(k:string)=>string|null,at=Date.now()):Snapshot=>{
 const data:Record<string,string>={};
 for(const k of SYNC_KEYS){if(SECRET.test(k))continue;const v=get(k);if(v)data[k]=v;}
 return{v:1,at,data};};
export const applySnapshot=(s:Snapshot,set:(k:string,v:string)=>void):number=>{
 let n=0;for(const k of SYNC_KEYS){const v=s.data[k];if(typeof v==='string'&&!SECRET.test(k)){set(k,v);n++;}}return n;};
export const fitSnapshot=(s:Snapshot,max=34000)=>{
 const snap:Snapshot={...s,data:{...s.data}};let trimmed=0;
 if(JSON.stringify(snap).length>max)delete snap.data['mti6_assistant_sessions_v1'];
 while(JSON.stringify(snap).length>max){try{const t=JSON.parse(snap.data['mti6_messenger_v1']??'[]');
  const big=t.reduce((a:any,x:any)=>(x.msgs?.length>(a.msgs?.length??0)?x:a),t[0]);
  if(!big?.msgs?.length)break;big.msgs.shift();trimmed++;snap.data['mti6_messenger_v1']=JSON.stringify(t);}catch{break;}}
 return{snap,trimmed};};
const enc=new TextEncoder(),dec=new TextDecoder();
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const b64=(b:ArrayBuffer|Uint8Array)=>btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)));
const unb64=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(pass:string,label:string){
 const base=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits','deriveKey']);
 const salt=enc.encode('mti6-cloud-memory:'+label);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},base,256);
 return{bits,base,salt};}
export async function vaultKeys(pass:string){
 const v=await derive(pass,'vault'),w=await derive(pass,'write');
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:enc.encode('mti6-cloud-memory:key'),iterations:120000,hash:'SHA-256'},v.base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 return{vaultId:hex(v.bits),writeProof:hex(w.bits),key};}
export async function encryptSnapshot(pass:string,s:Snapshot){
 const{vaultId,writeProof,key}=await vaultKeys(pass);
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(s)));
 return{vaultId,writeProof,iv:b64(iv),ciphertext:b64(ct),updatedAt:s.at,counts:{keys:Object.keys(s.data).length}};}
export async function decryptSnapshot(pass:string,iv:string,ciphertext:string):Promise<Snapshot>{
 const{key}=await vaultKeys(pass);
 const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(iv)},key,unb64(ciphertext));
 const s=JSON.parse(dec.decode(pt)) as Snapshot;
 if(s.v!==1||typeof s.data!=='object')throw new Error('bad snapshot');
 return s;}
async function gateway(action:string,payload:unknown){
 const r=await fetch('/api/mti6',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,payload})});
 const j=await r.json().catch(()=>null) as {ok?:boolean;data?:Record<string,unknown>;error?:{message?:string}}|null;
 if(!j?.ok)throw new Error(j?.error?.message??`Cloud memory ${action} failed (${r.status}).`);
 return j.data??{};}
export async function cloudSave(pass:string){
 const raw=collectSnapshot(k=>{try{return localStorage.getItem(k);}catch{return null;}});
 const{snap,trimmed}=fitSnapshot(raw);
 const body=await encryptSnapshot(pass,snap);
 const d=await gateway('memory.save',body);
 return{...d,trimmed,counts:body.counts} as Record<string,unknown>&{trimmed:number};}
export async function cloudLoad(pass:string){
 const{vaultId}=await vaultKeys(pass);
 const d=await gateway('memory.load',{vaultId});
 if(d.state==='NO_DATA')return{state:'NO_DATA',applied:0};
 const snap=await decryptSnapshot(pass,String(d.iv),String(d.ciphertext));
 const applied=applySnapshot(snap,(k,v)=>{try{localStorage.setItem(k,v);}catch{/*device*/}});
 return{state:'CONNECTED',applied,updatedAt:d.updatedAt,counts:d.counts};}
export async function cloudClear(pass:string){
 const{vaultId,writeProof}=await vaultKeys(pass);
 return gateway('memory.clear',{vaultId,writeProof});}
