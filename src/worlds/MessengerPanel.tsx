/* Universal Character Conversation + Persistent Living World (owner Dec 22).
 * Every character: interaction icon, TALK/TEXT/VOICE/MESSENGER/INFO.
 * Persistent Messenger (device) 1-1/group/search/history/unread/task
 * requests, away-from-character. Story=FreeRoam same playable world,
 * Drone=camera state same world; missions start/complete in FreeRoam
 * preserving position/vehicle/companions/NPC/time, autosave. */
import React,{useEffect,useMemo,useState} from 'react';
import {speakAs} from '../voice-profiles';
import {CLOUD_PROVIDERS,cloudClear,cloudLoad,cloudSave} from '../cloud-memory';
import {AVAILABILITY,CHARACTERS,CONTROLS,GROUP_ID,NPC_DAY,groupThread,infoFor,loadThreads,loadWorld,replyFor,saveThreads,saveWorld,threadFor,type Char,type Thread,type WorldState} from '../character-conversation';
const btn:React.CSSProperties={minHeight:56,padding:'10px 14px',borderRadius:999,border:'2px solid #8B5CFF',background:'#0b0b12',color:'#fff',fontSize:16,fontWeight:800,cursor:'pointer'};
const inp:React.CSSProperties={minHeight:56,flex:1,minWidth:180,borderRadius:12,border:'2px solid #00B7FF',background:'#000',color:'#fff',fontSize:17,padding:'0 12px'};
const ls=(k:string,d:string)=>{try{return localStorage.getItem(k)??d}catch{return d}};
export const MessengerPanel:React.FC<{context?:string}>=({context='FREE ROAM'})=>{
 const [sel,setSel]=useState<Char>(CHARACTERS[0]);const [threads,setThreads]=useState<Thread[]>(loadThreads);
 const [openId,setOpenId]=useState('STAR');const [text,setText]=useState('');const [q,setQ]=useState('');
 const [note,setNote]=useState('');const [avail,setAvail]=useState(()=>ls('mti6_conversation_availability','AVAILABLE'));
 const binds=Object.fromEntries(CONTROLS) as Record<string,string>;
 const [world,setWorld]=useState<WorldState>(loadWorld);
 const [pass,setPass]=useState(()=>ls('mti6_cloud_memory_pass',''));const [cloud,setCloud]=useState('NOT_CONNECTED — real save/load proves CONNECTED.');
 const cloudDo=async(kind:string)=>{if(pass.length<8){setCloud('Passphrase 8+ first — never leaves device.');return;}
  try{localStorage.setItem('mti6_cloud_memory_pass',pass);}catch{/*device*/}
  setCloud('Working…');
  try{if(kind==='save'){const d=await cloudSave(pass);setCloud(d.saved?`☁️ CONNECTED — encrypted memory in cloud${d.trimmed?` (trimmed ${d.trimmed} oldest)`:' '}. Small device cache only.`:`Cloud newer — LOAD first.`);}
   else if(kind==='load'){const d=await cloudLoad(pass);setCloud(d.state==='NO_DATA'?'NO_DATA — SAVE first.':`☁️ CONNECTED — loaded ${d.applied} sections.`);if(d.state!=='NO_DATA')setThreads(loadThreads());}
   else{await cloudClear(pass);setCloud('Vault cleared.');}}
  catch(e){setCloud(`NOT_CONNECTED — ${e instanceof Error?e.message:'cloud unreachable'}`);}};
 useEffect(()=>{saveThreads(threads)},[threads]);useEffect(()=>{saveWorld(world)},[world]);
 useEffect(()=>{try{localStorage.setItem('mti6_conversation_availability',avail);}catch{/*device*/}},[avail]);
 const open=openId===GROUP_ID?groupThread(threads):threadFor(threads,sel);
 const unread=threads.reduce((n,t)=>n+t.msgs.filter(m=>m.from!=='OWNER'&&m.at>t.readAt).length,0);
 const chars=useMemo(()=>CHARACTERS.filter(c=>!q||(c.name+c.role).toLowerCase().includes(q.toLowerCase())||threadFor(threads,c).msgs.some(m=>m.text.toLowerCase().includes(q.toLowerCase()))),[q,threads]);
 const push=(t:Thread,msgs:Thread['msgs'])=>setThreads(ts=>{const n=ts.filter(x=>x.id!==t.id);return[{...t,msgs:[...t.msgs,...msgs].slice(-50),readAt:Date.now()},...n]});
 const send=(kind='TEXT')=>{const v=text.trim();if(!v)return;const at=Date.now();
   if(openId===GROUP_ID){push(open,[{from:'OWNER',text:v,at,kind},{from:'STAR',text:replyFor(CHARACTERS[0],v),at:at+1}]);}
   else push(open,[{from:'OWNER',text:v,at,kind},{from:sel.name,text:replyFor(sel,v),at:at+1}]);
   setText('');setNote(kind==='TASK'?'Task PREPARED — owner approves first.':'Sent — SAVE TO CLOUD below.');};
 const talk=()=>{const line=replyFor(sel,'hello');setNote(line);speakAs(sel.id,line,()=>{});};
 const voice=()=>{const w=window as unknown as {SpeechRecognition?:new()=>{lang:string;onresult:(e:{results:{[i:number]:{[j:number]:{transcript:string}}}})=>void;onerror:()=>void;start:()=>void};webkitSpeechRecognition?:new()=>{lang:string;onresult:(e:{results:{[i:number]:{[j:number]:{transcript:string}}}})=>void;onerror:()=>void;start:()=>void}};
   const SR=w.SpeechRecognition??w.webkitSpeechRecognition;if(!SR){setNote('No voice typing here — TEXT works.');return;}
   const r=new SR();r.lang='en-US';r.onresult=e=>setText(e.results[0][0].transcript);r.onerror=()=>setNote('Did not catch that — try VOICE again.');setNote('Listening… speak now.');r.start();};
 const pick=(c:Char)=>{setSel(c);setOpenId(c.id);setThreads(ts=>ts.map(t=>t.id===c.id?{...t,readAt:Date.now()}:t));};
 const setW=(p:Partial<WorldState>)=>setWorld(w=>({...w,...p}));
 useEffect(()=>{const h=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
   if(e.key===binds.messenger)setNote('Messenger open — pick a character.');
   if(e.key===binds.info)setNote(infoFor(sel));if(e.key===binds.focus)setW({focus:true});
   if(e.key==='Escape')setW({focus:false});};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[binds,sel]);
 const bw=world.focus;
 return <article aria-label="Universal character conversation and persistent living world" style={{border:'3px solid #00B7FF',borderRadius:14,padding:14,display:'grid',gap:10,background:bw?'#111':'#050505',color:'#fff',filter:bw?'grayscale(1)':'none'}}>
  <strong style={{fontSize:22}}>💬 {context} {unread?`· 🔔 ${unread} unread`:''}</strong>
  <div style={{fontSize:15,color:'#B8B8B8'}}>STAR is you; Tribes team; workers public people; Angels guard. Message anyone away from their character. External: NOT_CONNECTED.</div>
  <div style={{fontSize:15}}>Conversation Availability: {avail}</div>
  <input aria-label="Search people/messages" placeholder="🔎 Search people / messages" value={q} onChange={e=>setQ(e.target.value)} style={inp}/>
  <div role="group" aria-label="Characters" style={{display:'grid',gap:6,maxHeight:340,overflowY:'auto'}}>
   <button type="button" style={{...btn,textAlign:'left',background:openId===GROUP_ID?'#8B5CFF':'#0b0b12'}} onClick={()=>setOpenId(GROUP_ID)}>💬 STAR + 12 TRIBES — group thread</button>
   {chars.map(c=>{const t=threadFor(threads,c);const u=t.msgs.filter(m=>m.from!=='OWNER'&&m.at>t.readAt).length;
    return <button key={c.id} type="button" aria-pressed={sel.id===c.id} style={{...btn,textAlign:'left',background:sel.id===c.id?'#8B5CFF':'#0b0b12'}} onClick={()=>pick(c)}>
     {c.kind==='STAR'?'★':c.kind==='ANGEL'?'✦':c.kind==='WORKER'?'🧑‍🤝‍🧑':'👑'} {c.name} <span style={{fontWeight:400}}>· {c.kind} · 📱{c.phone}</span> 💬{u?` 🔔${u}`:''}</button>;})}
  </div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <button type="button" style={{...btn,background:'#32D74B',color:'#04150a'}} onClick={talk}>🗣️ TALK {sel.name}</button>
   <button type="button" style={btn} onClick={()=>document.getElementById('mti6-msg-text')?.focus()}>⌨️ TEXT</button>
   <button type="button" style={btn} onClick={voice}>🎤 VOICE</button>
   <button type="button" style={btn} onClick={()=>setNote(`Messenger thread: ${open.title} — cloud memory below.`)}>💬 MESSENGER</button>
   <button type="button" style={btn} onClick={()=>setNote(infoFor(sel))}>ℹ️ INFO</button>
  </div>
  <div aria-live="polite" style={{border:'2px solid #8B5CFF',borderRadius:14,padding:12,display:'grid',gap:6,maxHeight:260,overflowY:'auto'}}>
   <strong>{open.title} — </strong>
   {open.msgs.length===0&&<span>No messages yet — say hello.</span>}
   {open.msgs.map((m,i)=><div key={i} style={{justifySelf:m.from==='OWNER'?'end':'start',background:m.from==='OWNER'?'#123':'#221133',borderRadius:12,padding:'8px 12px',fontSize:16}}><b>{m.from}:</b> {m.text}</div>)}
  </div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <input id="mti6-msg-text" aria-label="Message text" placeholder={`Message…`} value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')send();}} style={inp}/>
   <button type="button" style={{...btn,background:'#00B7FF',color:'#04121f'}} onClick={()=>send()}>SEND</button>
   <button type="button" style={btn} onClick={()=>send('TASK')}>📋 TASK REQUEST</button>
  </div>
  {note&&<div aria-live="polite" style={{fontSize:16}}>{note}</div>}
  <div style={{fontSize:15}}>🎮 E/T/J/Alt/F1/F3/Esc. Typing never fires keys.</div>
  <strong style={{fontSize:20}}>🌍 WORLD</strong>
  <div style={{fontSize:15,color:'#B8B8B8'}}>Story = Free Roam, SAME playable world; Drone is a camera state of it, preserving position, vehicle, companions, NPCs and time.</div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   {['FREE_ROAM','STORY','DRONE'].map(m=><button key={m} type="button" aria-pressed={world.mode===m} style={{...btn,background:world.mode===m?'#00B7FF':'#0b0b12',color:world.mode===m?'#04121f':'#fff'}} onClick={()=>setW({mode:m})}>{m.replace('_',' ')}</button>)}
  </div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{(['place','position','vehicle','companions'] as const).map(k=><input key={k} aria-label={k} value={world[k]} onChange={e=>setW({[k]:e.target.value})} style={inp}/>)}</div>
  <div style={{fontSize:15}}>📱 Virtual GT- phones; Real telephony NOT_CONNECTED.</div>
  <div style={{fontSize:15}}>🧑 NPC daily life: {NPC_DAY.map(([t,a])=>`${t} ${a}`).join(' · ')}. Private homes: no personal details.</div>
  <div style={{fontSize:15}}>🏪 Real businesses NOT_CONNECTED; no tracking strangers. Virtual cameras simulated.</div>
  <div style={{fontSize:15}}>🕐 Day/night {world.timeMode} · {world.timezone} · sunrise {world.sunrise} · sunset {world.sunset} (NO_DATA until fetched)</div>
  <button type="button" style={{...btn,background:bw?'#fff':'#0b0b12',color:bw?'#000':'#fff'}} onClick={()=>setW({focus:!bw})}>{bw?'🎨 RESTORE COLOR':'🔍 FOCUS INFORMATION MODE'}</button>
  <strong style={{fontSize:20}}>☁️ CLOUD MEMORY</strong>
  <div style={{fontSize:15,color:'#B8B8B8'}}>Ciphertext only in cloud. {CLOUD_PROVIDERS.map(p=>`${p.name}: ${p.state}`).join(' · ')}</div>
  <div aria-live="polite" style={{fontSize:16}}>{cloud}</div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <input aria-label="Passphrase" type="password" placeholder="Passphrase (8+)" value={pass} onChange={e=>setPass(e.target.value)} style={inp}/>
   {[['save','☁️ SAVE TO CLOUD','#32D74B'],['load','☁️ LOAD FROM CLOUD','#00B7FF'],['clear','CLEAR CLOUD','#0b0b12']].map(([k,l,bg])=><button key={k} type="button" style={{...btn,background:bg,color:bg==='#0b0b12'?'#fff':'#04150a'}} onClick={()=>cloudDo(k)}>{l}</button>)}
  </div>
 </article>;
};
export default MessengerPanel;
