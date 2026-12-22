/* Universal Character Conversation + Persistent Living World (owner Dec 22).
 * Every character: interaction icon, TALK/TEXT/VOICE/MESSENGER/INFO.
 * Persistent Messenger (device) 1-1/group/search/history/unread/task
 * requests, away-from-character. Story=FreeRoam same playable world,
 * Drone=camera state same world; missions start/complete in FreeRoam
 * preserving position/vehicle/companions/NPC/time, autosave. */
import React,{useEffect,useMemo,useState} from 'react';
import {speakAs} from '../voice-profiles';
import {AVAILABILITY,CHARACTERS,CONTROLS,GROUP_ID,NPC_DAY,groupThread,infoFor,loadThreads,loadWorld,replyFor,saveThreads,saveWorld,threadFor,type Char,type Thread,type WorldState} from '../character-conversation';
const btn:React.CSSProperties={minHeight:56,padding:'10px 14px',borderRadius:999,border:'2px solid #8B5CFF',background:'#0b0b12',color:'#fff',fontSize:16,fontWeight:800,cursor:'pointer'};
const inp:React.CSSProperties={minHeight:56,flex:1,minWidth:180,borderRadius:12,border:'2px solid #00B7FF',background:'#000',color:'#fff',fontSize:17,padding:'0 12px'};
const ls=(k:string,d:string)=>{try{return localStorage.getItem(k)??d}catch{return d}};
export const MessengerPanel:React.FC<{context?:string}>=({context='FREE ROAM'})=>{
 const [sel,setSel]=useState<Char>(CHARACTERS[0]);const [threads,setThreads]=useState<Thread[]>(loadThreads);
 const [openId,setOpenId]=useState('STAR');const [text,setText]=useState('');const [q,setQ]=useState('');
 const [note,setNote]=useState('');const [avail,setAvail]=useState(()=>ls('mti6_conversation_availability','AVAILABLE'));
 const [binds,setBinds]=useState<Record<string,string>>(()=>{try{return{...Object.fromEntries(CONTROLS),...JSON.parse(ls('mti6_conversation_controls','{}'))}}catch{return Object.fromEntries(CONTROLS)}});
 const [world,setWorld]=useState<WorldState>(loadWorld);
 useEffect(()=>{saveThreads(threads)},[threads]);useEffect(()=>{saveWorld(world)},[world]);
 useEffect(()=>{try{localStorage.setItem('mti6_conversation_availability',avail);localStorage.setItem('mti6_conversation_controls',JSON.stringify(binds))}catch{/*device*/}},[avail,binds]);
 const open=openId===GROUP_ID?groupThread(threads):threadFor(threads,sel);
 const unread=threads.reduce((n,t)=>n+t.msgs.filter(m=>m.from!=='OWNER'&&m.at>t.readAt).length,0);
 const chars=useMemo(()=>CHARACTERS.filter(c=>!q||(c.name+c.role).toLowerCase().includes(q.toLowerCase())||threadFor(threads,c).msgs.some(m=>m.text.toLowerCase().includes(q.toLowerCase()))),[q,threads]);
 const push=(t:Thread,msgs:Thread['msgs'])=>setThreads(ts=>{const n=ts.filter(x=>x.id!==t.id);return[{...t,msgs:[...t.msgs,...msgs].slice(-50),readAt:Date.now()},...n]});
 const send=(kind='TEXT')=>{const v=text.trim();if(!v)return;const at=Date.now();
   if(openId===GROUP_ID){push(open,[{from:'OWNER',text:v,at,kind},{from:'STAR',text:replyFor(CHARACTERS[0],v),at:at+1}]);}
   else push(open,[{from:'OWNER',text:v,at,kind},{from:sel.name,text:replyFor(sel,v),at:at+1}]);
   setText('');setNote(kind==='TASK'?'Task request PREPARED in thread — owner approves before any work runs.':'Sent in MTI6 Messenger (this device).');};
 const talk=()=>{const line=replyFor(sel,'hello');setNote(line);speakAs(sel.id,line,()=>{});};
 const voice=()=>{const w=window as unknown as {SpeechRecognition?:new()=>{lang:string;onresult:(e:{results:{[i:number]:{[j:number]:{transcript:string}}}})=>void;onerror:()=>void;start:()=>void};webkitSpeechRecognition?:new()=>{lang:string;onresult:(e:{results:{[i:number]:{[j:number]:{transcript:string}}}})=>void;onerror:()=>void;start:()=>void}};
   const SR=w.SpeechRecognition??w.webkitSpeechRecognition;if(!SR){setNote('Voice typing not available on this browser — TEXT works, family.');return;}
   const r=new SR();r.lang='en-US';r.onresult=e=>setText(e.results[0][0].transcript);r.onerror=()=>setNote('Did not catch that — try VOICE again.');setNote('Listening… speak now.');r.start();};
 const pick=(c:Char)=>{setSel(c);setOpenId(c.id);setThreads(ts=>ts.map(t=>t.id===c.id?{...t,readAt:Date.now()}:t));};
 const setW=(p:Partial<WorldState>)=>setWorld(w=>({...w,...p}));
 useEffect(()=>{const h=(e:KeyboardEvent)=>{const t=e.target as HTMLElement;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
   if(e.key===binds.messenger)setNote('Messenger open — pick a character, family.');
   if(e.key===binds.info)setNote(infoFor(sel));if(e.key===binds.focus)setW({focus:true});
   if(e.key==='Escape')setW({focus:false});};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h);},[binds,sel]);
 const bw=world.focus;
 return <article aria-label="Universal character conversation and persistent living world" style={{border:'3px solid #00B7FF',borderRadius:14,padding:14,display:'grid',gap:10,background:bw?'#111':'#050505',color:'#fff',filter:bw?'grayscale(1)':'none'}}>
  <strong style={{fontSize:22}}>💬 UNIVERSAL CONVERSATION — {context} {unread?`· 🔔 ${unread} unread`:''}</strong>
  <div style={{fontSize:15,color:'#B8B8B8'}}>STAR is you, family — your character. The 12 Tribe bots are your team. Every worker bot they spawn is a public person in the world, working or not. Angels guard. Same identity everywhere — message anyone away from their character. External Messenger: NOT_CONNECTED.</div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'}}><span>Conversation Availability</span>
   {AVAILABILITY.map(a=><button key={a} type="button" aria-pressed={avail===a} style={{...btn,background:avail===a?'#32D74B':'#0b0b12',color:avail===a?'#04150a':'#fff'}} onClick={()=>setAvail(a)}>{a}</button>)}</div>
  <input aria-label="Search characters and messages" placeholder="🔎 Search people / messages" value={q} onChange={e=>setQ(e.target.value)} style={inp}/>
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
   <button type="button" style={btn} onClick={()=>setNote(`Messenger thread: ${open.title} — history saved on this device.`)}>💬 MESSENGER</button>
   <button type="button" style={btn} onClick={()=>setNote(infoFor(sel))}>ℹ️ INFO</button>
  </div>
  <div aria-live="polite" style={{border:'2px solid #8B5CFF',borderRadius:14,padding:12,display:'grid',gap:6,maxHeight:260,overflowY:'auto'}}>
   <strong>{open.title} — history</strong>
   {open.msgs.length===0&&<span>No messages yet — say hello, family.</span>}
   {open.msgs.map((m,i)=><div key={i} style={{justifySelf:m.from==='OWNER'?'end':'start',background:m.from==='OWNER'?'#123':'#221133',borderRadius:12,padding:'8px 12px',fontSize:16}}><b>{m.from}:</b> {m.text}</div>)}
  </div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <input id="mti6-msg-text" aria-label="Message text" placeholder={`Message ${open.title}…`} value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')send();}} style={inp}/>
   <button type="button" style={{...btn,background:'#00B7FF',color:'#04121f'}} onClick={()=>send()}>SEND</button>
   <button type="button" style={btn} onClick={()=>send('TASK')}>📋 TASK REQUEST</button>
  </div>
  {note&&<div aria-live="polite" style={{fontSize:16}}>{note}</div>}
  <details><summary style={{fontSize:17,fontWeight:800,minHeight:56}}>🎮 Controls (remappable)</summary>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{CONTROLS.map(([k])=><label key={k} style={{fontSize:15}}>{k} <input aria-label={`Key for ${k}`} value={binds[k]} onChange={e=>setBinds(b=>({...b,[k]:e.target.value.slice(0,6)}))} style={{...inp,minWidth:70,width:80}}/></label>)}</div>
   <div style={{fontSize:14,color:'#B8B8B8'}}>Defaults E interact · T text · J messenger · Alt voice · F1 info · F3 focus · Esc close. Typing in a box never fires game keys.</div></details>
  <strong style={{fontSize:20}}>🌍 PERSISTENT LIVING WORLD</strong>
  <div style={{fontSize:15,color:'#B8B8B8'}}>Story = Free Roam, SAME playable world; Drone is a camera state of it. Missions start in Free Roam; completing returns preserving position, vehicle, companions, NPCs and time. Autosave; switches resume.</div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   {['FREE_ROAM','STORY','DRONE'].map(m=><button key={m} type="button" aria-pressed={world.mode===m} style={{...btn,background:world.mode===m?'#00B7FF':'#0b0b12',color:world.mode===m?'#04121f':'#fff'}} onClick={()=>setW({mode:m})}>{m.replace('_',' ')}</button>)}
   {['FADE','CUT','ZOOM'].map(m=><button key={m} type="button" aria-pressed={world.transition===m} style={{...btn,background:world.transition===m?'#FFB020':'#0b0b12',color:world.transition===m?'#1a1204':'#fff'}} onClick={()=>setW({transition:m})}>Transition {m}</button>)}
  </div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <input aria-label="Place" value={world.place} onChange={e=>setW({place:e.target.value})} style={inp}/>
   <input aria-label="Position" value={world.position} onChange={e=>setW({position:e.target.value})} style={inp}/>
   <input aria-label="Vehicle" value={world.vehicle} onChange={e=>setW({vehicle:e.target.value})} style={inp}/>
   <input aria-label="Companions" value={world.companions} onChange={e=>setW({companions:e.target.value})} style={inp}/>
  </div>
  <div style={{fontSize:15}}>📱 Bot phones: virtual GT- IDs above (game only). Real telephony only when you authorize a real provider — NOT_CONNECTED. Phone Studio: color
   {['violet','cyan','gold','black'].map(c=><button key={c} type="button" aria-pressed={world.phoneColor===c} style={{...btn,marginLeft:6,background:world.phoneColor===c?'#8B5CFF':'#0b0b12'}} onClick={()=>setW({phoneColor:c})}>{c}</button>)}
   ringtone {['chime','bell','silent'].map(c=><button key={c} type="button" aria-pressed={world.ringtone===c} style={{...btn,marginLeft:6,background:world.ringtone===c?'#8B5CFF':'#0b0b12'}} onClick={()=>setW({ringtone:c})}>{c}</button>)}</div>
  <details><summary style={{fontSize:17,fontWeight:800,minHeight:56}}>🧑 NPC daily life — home, work, schedule, transport, inventory, relationships</summary>
   {NPC_DAY.map(([t,a])=><div key={t} style={{fontSize:16}}>{t} — {a}</div>)}
   <div style={{fontSize:15,color:'#B8B8B8'}}>Spawned workers are public people with identity/role/relationships, working or not; inventory = game items. Private homes: no personal details, ever.</div></details>
  <div style={{fontSize:15}}>🏪 Real businesses: source-backed public name/hours/phone only — NOT_CONNECTED/NO_DATA; fictional employees separate. 📷 Real cameras: licensed only, no tracking strangers — NOT_CONNECTED. Virtual cameras simulated.</div>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'}}><span>🕐 Day/night</span>
   {['REAL','CUSTOM','STORY'].map(m=><button key={m} type="button" aria-pressed={world.timeMode===m} style={{...btn,background:world.timeMode===m?'#FFB020':'#0b0b12',color:world.timeMode===m?'#1a1204':'#fff'}} onClick={()=>setW({timeMode:m})}>{m}</button>)}
   <span style={{fontSize:15}}>{world.timezone} · sunrise {world.sunrise} · sunset {world.sunset} (source-labelled, NO_DATA until fetched)</span></div>
  <button type="button" style={{...btn,background:bw?'#fff':'#0b0b12',color:bw?'#000':'#fff'}} onClick={()=>setW({focus:!bw})}>{bw?'🎨 RESTORE COLOR':'🔍 FOCUS INFORMATION MODE (black & white zoom)'}</button>
  {bw&&<div style={{fontSize:17,border:'2px solid #fff',borderRadius:12,padding:12}}>FOCUS: {sel.name} · {sel.role} · phone {sel.phone} · place {world.place} · mode {world.mode} · gauges: availability {avail}, unread {unread}. Customize in Conversation / Living World settings sections above; restore color anytime.</div>}
  <div style={{fontSize:14,color:'#B8B8B8'}}>Settings sections: Conversation Availability · Controls · Phone Studio · Day/Night · Transitions · Focus. All saved on this device.</div>
 </article>;
};
export default MessengerPanel;
