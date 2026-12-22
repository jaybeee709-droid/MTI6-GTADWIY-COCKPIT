import React,{useEffect,useRef,useState} from 'react';
import {loadEarth} from '../ultra-hd-earth';
import {GLOBE_BOTS,ION_SIGNUP,NPC_COUNT,loadIonToken,mountCesium,saveIonToken,type GlobeHandle} from '../cesium-viewer';
/* One CesiumJS Earth every map surface: 3D/HD/Ultra, STAR team +
 * simulated NPCs, free layers, ion owner tap, STAR pill commands. */
const chip=(on:boolean):React.CSSProperties=>({fontSize:16,padding:'10px 14px',minHeight:56,borderRadius:999,fontWeight:on?800:500});
const row:React.CSSProperties={display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'};
const inp:React.CSSProperties={minHeight:56,fontSize:16,flex:1,borderRadius:999,padding:'0 16px'};
export const CesiumGlobe:React.FC<{surface:string}>=({surface})=>{
 const ref=useRef<HTMLDivElement>(null),g=useRef<GlobeHandle|null>(null),busy=useRef(false);
 const [on,setOn]=useState(false),[tier,setTier]=useState('3D'),[bots,setBots]=useState(true);
 const [tok,setTok]=useState(loadIonToken),[cmd,setCmd]=useState(''),[chat,setChat]=useState(false),[live,setLive]=useState(false);
 const [msg,setMsg]=useState('NOT_CONNECTED — tap OPEN (free)');
 useEffect(()=>()=>{g.current?.destroy();g.current=null;},[]);
 const open=async()=>{const s=loadEarth();
  if(g.current){g.current.flyTo(s.lat,s.lng,s.altKm);return;}
  if(busy.current)return;busy.current=true;
  setOn(true);setMsg('Loading CesiumJS…');await new Promise(r=>setTimeout(r,50));
  try{g.current=await mountCesium(ref.current!,s.lat,s.lng);g.current.setBots(bots);
   if(tier!=='3D')setMsg(await g.current.setTier(tier,tok.trim()));
   else setMsg('3D free · dated imagery, flat until Ultra+ion');
  }catch{setMsg('NOT_CONNECTED — CDN unreachable, NO_DATA');}
  busy.current=false;};
 const pickTier=async(t:string)=>{setTier(t);
  if(g.current)setMsg(await g.current.setTier(t,tok.trim()));};
 const runCmd=(raw:string)=>{const q=raw.toLowerCase();setCmd('');
  for(const t of['ULTRA_HD','HD','3D'])if(q.includes(t==='ULTRA_HD'?'ultra':t.toLowerCase()))return pickTier(t);
  if(q.includes('bot')){const v=!q.includes('off');setBots(v);g.current?.setBots(v);setMsg(`⭐ bots ${v?'ON':'OFF'}`);return;}
  const P:Record<string,[number,number]>={bronx:[40.84,-73.86],miami:[25.76,-80.19],dallas:[32.78,-96.8],london:[51.51,-0.13],tokyo:[35.68,139.65]};
  const hit=Object.keys(P).find(k=>q.includes(k));
  if(hit){g.current?.flyTo(P[hit][0],P[hit][1],60);setMsg(`⭐ flying ${hit}`);return;}
  setMsg('⭐ try: ultra · hd · 3d · bots off · fly Miami');};
 const voice=()=>{const R=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!R){setMsg('⭐ voice NO_DATA — tap 💬 type');setChat(true);return;}
  const r=new R();setLive(true);setMsg('⭐ listening…');
  r.onresult=(e:any)=>runCmd(e.results[0][0].transcript);
  r.onerror=()=>setMsg('⭐ voice ERROR — tap 💬 type');
  r.onend=()=>setLive(false);r.start();};
 return(<article style={{position:'relative',border:'3px solid',borderRadius:14,padding:14,display:'grid',gap:10,background:'#050505',color:'#eaf6ff'}}>
  <strong style={{fontSize:21}}>🌐 CESIUMJS {surface}</strong>
  <div style={row}>
   <button style={chip(on)} onClick={open}>{on?'🎯 FLY':'🌐 OPEN 3D GLOBE'}</button>
   {['3D','HD','ULTRA_HD'].map(t=><button key={t} aria-pressed={tier===t} style={chip(tier===t)} onClick={()=>pickTier(t)}>{t.replace('_',' ')}</button>)}
   <button aria-pressed={bots} style={chip(bots)} onClick={()=>{setBots(!bots);g.current?.setBots(!bots);}}>🤖 BOTS {bots?'ON':'OFF'}</button>
  </div>
  {on&&<div ref={ref} style={{height:420,borderRadius:12,overflow:'hidden',position:'relative'}}/>}
  <div aria-live="polite" style={{fontSize:15}}>{msg} · {GLOBE_BOTS.length} bots · {NPC_COUNT} NPC sim · NASA GIBS · © OpenStreetMap</div>
  {/* STAR oval pill, side, lights when live: 💬 text · 🎤 voice */}
  <div style={{position:'absolute',right:10,top:'42%',display:'grid',gap:6,justifyItems:'center',
   background:'#8B5CFF',borderRadius:999,padding:'14px 10px',fontWeight:800,
   boxShadow:live||on?'0 0 22px #8B5CFF':'none',opacity:live||on?1:.75}}>
   <span>⭐</span>
   <button aria-label="STAR text command" style={{...chip(chat),minHeight:48,padding:'6px 10px'}} onClick={()=>setChat(!chat)}>💬</button>
   <button aria-label="STAR voice command" style={{...chip(live),minHeight:48,padding:'6px 10px'}} onClick={voice}>🎤</button>
  </div>
  {chat&&<div style={row}>
   <input aria-label="STAR command" placeholder="fly Miami · ultra · bots off" value={cmd} onChange={e=>setCmd(e.target.value)}
    onKeyDown={e=>e.key==='Enter'&&runCmd(cmd)} style={inp}/>
   <button style={chip(false)} onClick={()=>runCmd(cmd)}>▶</button></div>}
  <div style={{fontSize:15}}>🔑 ion ONE free: <a href={ION_SIGNUP} target="_blank" rel="noreferrer" style={{color:'#00B7FF'}}>cesium.com/ion/signup</a> stop if card.</div>
  <div style={row}>
   <input aria-label="Cesium ion token" type="password" placeholder="ion token" value={tok} onChange={e=>setTok(e.target.value)} style={inp}/>
   <button style={chip(false)} onClick={()=>{saveIonToken(tok);setMsg('Saved — tap ULTRA HD');}}>💾 CONNECT</button>
   <button aria-label="Remove token" style={chip(false)} onClick={()=>{setTok('');saveIonToken('');setMsg('Removed — free layers');}}>🗑️</button>
  </div></article>);};
