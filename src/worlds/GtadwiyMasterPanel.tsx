import React,{useRef,useState} from 'react';
import {CONTROL_MODES,CONTEXT_ACTIONS,CONTROL_DEFAULTS,MASTER_STYLES,STYLE_LEVELS,STYLE_MOVES,WORLD_OBJECTS,OWNERSHIP,HOLSTERS,EQUIPMENT_CUSTOM,SPAWN_CATEGORIES,SPAWN_MODES,BOT_TEAMS,BACKUP_MODES,COMMAND_MENUS,INDEPENDENCE,CITY_REGIONS,CULTURE_AXES,INTELLIGENCE_SOURCES,EMERGENCY_STAFF,CAMERA_KINDS,COMMERCE_LANES,BRAIN_ENGINES,PERSONALITY_TRAITS,CONTINUITY,CONTROL_DEVICES,CONTROL_PROFILES,REMAP_ACTIONS,loadMaster,saveMaster,parseMasterVoice,masterStatus,type MasterState} from '../gtadwiy-master';
const storage=():Storage|null=>{try{return window.localStorage}catch{return null}};
const btn:React.CSSProperties={minHeight:56,borderRadius:12,border:'1px solid #155e75',background:'#001a33',color:'#e0f2fe',fontWeight:800,padding:'10px 14px',cursor:'pointer'};
const on:React.CSSProperties={...btn,borderColor:'#FFC94D',background:'#3a2a00',color:'#fde68a'};
const row:React.CSSProperties={display:'flex',flexWrap:'wrap',gap:8};
export function GtadwiyMasterPanel(){
 const [st,setSt]=useState<MasterState>(()=>loadMaster(storage()));
 const recog=useRef<any>(null);
 const upd=(n:MasterState)=>{setSt(n);saveMaster(storage(),n)};
 const log=(m:string,n=st)=>upd({...n,log:[m,...n.log].slice(0,20)});
 const voice=()=>{const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!SR){log('🎤 Voice wheel: not supported here — tap menus');return}
  const r=new SR();recog.current=r;r.lang='en-US';
  r.onresult=(e:any)=>{const t=e.results[0][0].transcript;const c=parseMasterVoice(t);
   log(c?`🎤 “${t}” → ${c}`:`🎤 “${t}” — no command match`,c?{...st,menu:c==='backup'?'squad':c}:st)};r.start()};
 const spawn=(c:string)=>log(`✨ Spawned ${c} (game simulation)`,{...st,spawned:[...st.spawned,c].slice(-12)});
 return <section aria-label="Yahawah's World master expansion" style={{marginTop:16,border:'1px solid #FFC94D',borderRadius:16,padding:16,background:'#0a0618',color:'#fff'}}>
  <h4 style={{fontSize:20,fontWeight:900}}>👑 Yahawah's World Master — Bot Command Center</h4>
  <p style={{fontSize:13,color:'#cbd5e1'}}>Living-world simulation on this device. Real calls/purchases/cameras stay separate, owner-tapped. No tracking people. CAN_EXECUTE=false.</p>
  <div style={row} role="tablist" aria-label="Bot Command Center menus">{COMMAND_MENUS.map(m=>
   <button key={m.id} role="tab" aria-selected={st.menu===m.id} style={st.menu===m.id?on:btn} onClick={()=>upd({...st,menu:m.id})}>{m.label}</button>)}
   <button style={btn} onClick={voice}>🎤 Voice wheel — say it</button></div>
  <div style={{...row,marginTop:8}}>{COMMAND_MENUS.find(m=>m.id===st.menu)?.items.map(i=>
   <button key={i} style={btn} onClick={()=>i.startsWith('Spawn')?spawn(i.replace('Spawn ','')):log(`🤖 ${i} — squad acknowledges (game)`)}>{i}</button>)}</div>
  {st.menu==='master'&&<div role="status" style={{marginTop:10,border:'1px solid #8B5CFF',borderRadius:12,padding:12}}>
   {masterStatus(st).map(s=><p key={s} style={{fontSize:14,margin:'4px 0'}}>{s}</p>)}</div>}
  <h5 style={{marginTop:16,fontWeight:900}}>🧠 Independence — how much bots decide</h5>
  <div style={row}>{INDEPENDENCE.map(i=><button key={i} style={st.independence===i?on:btn} aria-pressed={st.independence===i} onClick={()=>log(`🧠 Independence: ${i}`,{...st,independence:i})}>{i}</button>)}</div>
  <p style={{fontSize:13}}>Backup: {BACKUP_MODES.join(' · ')}</p>
  <div style={row}>{BACKUP_MODES.map(b=><button key={b} style={st.backup===b?on:btn} onClick={()=>upd({...st,backup:b})}>{b}</button>)}</div>
  <h5 style={{marginTop:16,fontWeight:900}}>🎮 Universal controls — contextual, every button remappable in Mega panel</h5>
  <div style={row}>{CONTROL_MODES.map(m=><button key={m} style={st.mode===m?on:btn} onClick={()=>upd({...st,mode:m})}>{m} Mode</button>)}</div>
  <p style={{fontSize:13}}>{CONTEXT_ACTIONS.map(c=>`${c.context} → ${c.action}`).join(' · ')}</p>
  <p style={{fontSize:13}}>{CONTROL_DEFAULTS.map(c=>`${c.action}: ${c.keyboard} / ${c.controller} / ${c.touch}`).join(' · ')}</p>
  <p style={{fontSize:13}}>Devices: {CONTROL_DEVICES.join(' · ')}</p>
  <div style={row}>{CONTROL_PROFILES.map(pr=><button key={pr.id} style={st.profile===pr.id?on:btn} aria-pressed={st.profile===pr.id}
   onClick={()=>log(`🎮 Profile ${pr.label} — ${pr.mode}, ${pr.device}`,{...st,profile:pr.id,mode:pr.mode})}>{pr.label}</button>)}</div>
  <p style={{fontSize:13,marginTop:8}}>⭐ Favorites + remap — tap star, type any key/button:</p>
  <div style={{display:'grid',gap:6}}>{REMAP_ACTIONS.map(a=><div key={a} style={{display:'flex',gap:8,alignItems:'center'}}>
   <button style={st.favorites.includes(a)?on:btn} aria-pressed={st.favorites.includes(a)} aria-label={`Favorite ${a}`}
    onClick={()=>upd({...st,favorites:st.favorites.includes(a)?st.favorites.filter(x=>x!==a):[...st.favorites,a]})}>⭐ {a}</button>
   <input aria-label={`Remap ${a}`} value={st.remap[a]??''} onChange={e=>upd({...st,remap:{...st.remap,[a]:e.target.value}})}
    style={{flex:1,minHeight:48,borderRadius:10,padding:'0 10px',background:'#000',color:'#fff',border:'1px solid #155e75'}}/></div>)}</div>
  <h5 style={{marginTop:16,fontWeight:900}}>🥋 Fighting styles + levels</h5>
  <div style={row}>{MASTER_STYLES.map(s=><button key={s} style={st.style===s?on:btn} onClick={()=>upd({...st,style:s})}>{s}</button>)}</div>
  <div style={{...row,marginTop:8}}>{STYLE_LEVELS.map(l=><button key={l} style={st.level===l?on:btn} onClick={()=>upd({...st,level:l})}>{l}</button>)}</div>
  <p style={{fontSize:13}}>Moves: {STYLE_MOVES.join(' · ')} — assign styles per bot in Bot Lab.</p>
  <h5 style={{marginTop:16,fontWeight:900}}>📦 Objects — pick up, carry, use</h5>
  <div style={row}>{WORLD_OBJECTS.map(o=><button key={o.name} style={btn} onClick={()=>log(`📦 ${o.name}: ${o.use} (game)`)}>{o.name}</button>)}</div>
  <p style={{fontSize:13}}>Ownership: {OWNERSHIP.join(' · ')}</p>
  <h5 style={{marginTop:16,fontWeight:900}}>🎒 Equipment holster (fictional props, custom-made)</h5>
  <p style={{fontSize:13}}>{HOLSTERS.map(h=>`${h.slot}: ${h.item}`).join(' · ')}</p>
  <p style={{fontSize:13}}>Customize: {EQUIPMENT_CUSTOM.join(' · ')}</p>
  <h5 style={{marginTop:16,fontWeight:900}}>✨ Spawn engine — say it, tap it, it appears (game)</h5>
  <div style={row}>{SPAWN_MODES.map(m=><button key={m} style={st.spawnMode===m?on:btn} onClick={()=>upd({...st,spawnMode:m})}>{m}</button>)}</div>
  <div style={{...row,marginTop:8}}>{SPAWN_CATEGORIES.map(c=><button key={c} style={btn} onClick={()=>spawn(c)}>✨ {c}</button>)}</div>
  <h5 style={{marginTop:16,fontWeight:900}}>🤖 Bot workers hierarchy</h5>
  {BOT_TEAMS.map(t=><p key={t.team} style={{fontSize:14}}><b>{t.team}:</b> {t.roles.join(' · ')} — identity, schedule, skills, inventory, supervisor, task queue</p>)}
  <h5 style={{marginTop:16,fontWeight:900}}>🌍 Cities — {st.city}</h5>
  {CITY_REGIONS.map(r=><div key={r.region} style={{marginTop:6}}><b style={{fontSize:13}}>{r.region}</b>
   <div style={row}>{r.cities.map(c=><button key={c} style={st.city===c?on:btn} onClick={()=>log(`🌍 ${c} — target city, NOT_CONNECTED until modeled`,{...st,city:c})}>{c}</button>)}</div></div>)}
  <p style={{fontSize:13}}>Culture variety: {CULTURE_AXES.join(' · ')} — identity from game data, never appearance.</p>
  <h5 style={{marginTop:16,fontWeight:900}}>📰 World intelligence · 🚨 Emergency staff · 📹 Cameras</h5>
  <p style={{fontSize:13}}>Sources: {INTELLIGENCE_SOURCES.join(' · ')} — public, time-labeled, broad conditions only.</p>
  {EMERGENCY_STAFF.map(s=><p key={s.service} style={{fontSize:14}}><b>{s.service}:</b> {s.states.join(' · ')}</p>)}
  <p style={{fontSize:13}}>Cameras: {CAMERA_KINDS.join(' · ')} — same virtual NPC, same place, continuing their job. Real feeds only if owner connects them.</p>
  <h5 style={{marginTop:16,fontWeight:900}}>🛍 Commerce — separate lanes</h5>
  {COMMERCE_LANES.map(c=><p key={c.lane} style={{fontSize:14}}><b>{c.lane}:</b> {c.note}</p>)}
  <h5 style={{marginTop:16,fontWeight:900}}>🧠 Master brain · 🔁 Continuity</h5>
  <p style={{fontSize:13}}>Engines: {BRAIN_ENGINES.join(' · ')} · Traits: {PERSONALITY_TRAITS.join(' · ')}</p>
  <p style={{fontSize:13}}>{CONTINUITY.join(' · ')}</p>
  {st.log.slice(0,6).map((l,i)=><p key={i} style={{fontSize:13,color:'#fcd34d'}}>▸ {l}</p>)}
 </section>;
}
