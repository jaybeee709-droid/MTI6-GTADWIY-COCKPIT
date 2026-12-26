import {useEffect,useState} from 'react';
import {ACCESS_SERVICES,ASSIGNMENTS,BUS_LANES,COMMAND_MODES,INFRA,PHONE_CAPS,PHONE_MODES,PHASES,SECURITY_CORE,TRIBES12,emergencyStop,enqueue,tickMission,type Mission} from './master-command';
const KEY='mti6_master_command_sim_v1';const btn={minHeight:56,borderRadius:14,padding:'10px 14px',fontWeight:800} as const;
export function MasterCommandPanel(){const [mode,setMode]=useState<string>(COMMAND_MODES[1]);const [cmd,setCmd]=useState('STAR, activate DEX and CEX World research');
 const [missions,setMissions]=useState<Mission[]>(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}});
 const [paused,setPaused]=useState(false);const [phone,setPhone]=useState<string>(PHONE_MODES[0]);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(missions))}catch{}},[missions]);
 return <section aria-label="Master Bot Command Architecture simulation" style={{marginTop:16,border:'1px solid #8B5CFF',borderRadius:16,padding:12}}>
 <h3>⭐ Master Bot Command Architecture — SIMULATED</h3>
 <p>Phone locked / Cockpit closed: missions persist here as checkpoints; real cloud workers NOT_CONNECTED. Authorized access only. CAN_EXECUTE=false.</p>
 <div role="group" aria-label="Command mode">{COMMAND_MODES.map(m=><button key={m} style={btn} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}</div>
 <p>Command bus: {BUS_LANES.join(' → ')}</p>
 <label>Command STAR <input aria-label="Command STAR" value={cmd} onChange={e=>setCmd(e.target.value)} style={{minHeight:56,width:'100%'}}/></label>
 <button style={btn} onClick={()=>setMissions(m=>enqueue(m,cmd))}>Assign mission</button>
 <button style={btn} onClick={()=>setMissions(m=>tickMission(m,paused))}>Worker tick / resume</button>
 <button style={btn} onClick={()=>{setPaused(p=>!p)}}>{paused?'Resume bots':'Pause all bots'}</button>
 <button style={{...btn,background:'#7f1d1d',color:'#fff'}} onClick={()=>{setPaused(true);setMissions(m=>emergencyStop(m))}}>🛑 Emergency shutdown</button>
 {missions.length===0?<p>Missions: NO_DATA — assign one above.</p>:missions.map(m=><p key={m.id}>{m.tribe} · {m.title} · {m.status} · step {m.step}/{m.steps} · lease {m.lease}</p>)}
 <h4>📱 Phone terminal</h4><div>{PHONE_MODES.map(m=><button key={m} style={btn} aria-pressed={phone===m} onClick={()=>setPhone(m)}>{m}</button>)}</div>
 <p>{PHONE_CAPS.join(' · ')} — mic/camera/GPS consent-based, revocable, owner taps.</p>
 <h4>🛡️ Security core</h4><p>{SECURITY_CORE.join(' · ')}</p>
 <h4>Authorized Access Engine</h4>{ACCESS_SERVICES.map(s=><p key={s.name}>{s.name}: {s.status} — {s.ops}</p>)}
 <h4>12 Tribes assignments</h4><p>{TRIBES12.map((t,i)=>`${t}: ${ASSIGNMENTS[i]}`).join(' · ')}</p>
 <h4>Infrastructure</h4>{INFRA.map(([a,b])=><p key={a}>{a}: {b}</p>)}
 <h4>Build phases</h4><p>{PHASES.map((p,i)=>`${i+1}. ${p}`).join(' · ')}</p>
 </section>}
