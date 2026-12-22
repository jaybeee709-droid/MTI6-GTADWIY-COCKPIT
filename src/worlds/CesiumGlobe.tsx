import React,{useEffect,useRef,useState} from 'react';
import {loadEarth} from '../ultra-hd-earth';
import {GLOBE_BOTS,NPC_COUNT,mountCesium,type GlobeHandle} from '../cesium-viewer';
import {loadIonToken} from '../ion-token';
import {QUALITY_MODES,loadQMode,saveQMode} from '../cesium-yahawah';
import {IonTokenField} from '../IonTokenField';
/* One CesiumJS Earth every map surface: 3D/HD/Ultra, STAR team +
 * simulated NPCs, free layers, ion owner tap, STAR pill commands. */
const chip=(on:boolean):React.CSSProperties=>({fontSize:16,padding:'10px 14px',minHeight:56,borderRadius:999,fontWeight:on?800:500});
const row:React.CSSProperties={display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'};
const inp:React.CSSProperties={minHeight:56,fontSize:16,flex:1,borderRadius:999,padding:'0 16px'};
export const CesiumGlobe:React.FC<{surface:string}>=({surface})=>{
 const ref=useRef<HTMLDivElement>(null),g=useRef<GlobeHandle|null>(null),busy=useRef(false);
 const [on,setOn]=useState(false),[tier,setTier]=useState(loadQMode),[bots,setBots]=useState(true),[anim,setAnim]=useState(true);
 const [tok,setTok]=useState(loadIonToken),[cmd,setCmd]=useState(''),[chat,setChat]=useState(false),[live,setLive]=useState(false);
 const [msg,setMsg]=useState('NOT_CONNECTED — tap OPEN (free)');
 useEffect(()=>()=>{g.current?.destroy();g.current=null;},[]);
 useEffect(()=>{const f=()=>{const m=loadQMode();setTier(m);if(g.current)applyTier(m,tok.trim());};
  window.addEventListener('mti6-quality',f);return()=>window.removeEventListener('mti6-quality',f);},[tok]);
 const open=async()=>{const s=loadEarth();
  if(g.current){g.current.flyTo(s.lat,s.lng,s.altKm);return;}
  if(busy.current)return;busy.current=true;
  setOn(true);setMsg('Loading CesiumJS…');await new Promise(r=>setTimeout(r,50));
  try{g.current=await mountCesium(ref.current!,s.lat,s.lng);g.current.setBots(bots);g.current.setAnimation(anim);
   await applyTier(tier,tok.trim());
  }catch{setMsg('NOT_CONNECTED — CDN unreachable, NO_DATA');}
  busy.current=false;};
 const inflight=useRef('');
 const applyTier=async(t:string,tk:string)=>{if(!g.current||inflight.current===t+tk)return;inflight.current=t+tk;
  try{const m=await g.current.setTier(t,tk);setMsg(m);
   if((t==='ULTRA_HD'||t==='CINEMATIC_8K')&&!m.includes('CONNECTED'))setTier('HD');}finally{inflight.current='';}};
 const pickTier=async(t:string)=>{setTier(t);saveQMode(t);await applyTier(t,tok.trim());};
 const runCmd=(raw:string)=>{const q=raw.toLowerCase();setCmd('');
  for(const t of['CINEMATIC_8K','ULTRA_HD','AUTO','CLEAR','HD'])
   if(q.includes(t==='CINEMATIC_8K'?'cinematic':t==='ULTRA_HD'?'ultra':t.toLowerCase())||(t==='CINEMATIC_8K'&&q.includes('8k')))return pickTier(t);
  if(q.includes('bot')){const v=!q.includes('off');setBots(v);g.current?.setBots(v);setMsg(`⭐ bots ${v?'ON':'OFF'}`);return;}
  if(q.includes('anim')||q.includes('wave')||q.includes('walk')){const v=!q.includes('off');setAnim(v);g.current?.setAnimation(v);setMsg(`⭐ animation ${v?'ON — bots bob, people stroll':'OFF'}`);return;}
  const P:Record<string,[number,number]>={bronx:[40.84,-73.86],miami:[25.76,-80.19],dallas:[32.78,-96.8],london:[51.51,-0.13],tokyo:[35.68,139.65]};
  const hit=Object.keys(P).find(k=>q.includes(k));
  if(hit){g.current?.flyTo(P[hit][0],P[hit][1],60);setMsg(`⭐ flying ${hit}`);return;}
  setMsg('⭐ try: auto · clear · hd · ultra · cinematic 8k · bots off · anim off · fly Miami');};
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
   {QUALITY_MODES.map(m=><button key={m.id} aria-pressed={tier===m.id} title={m.note}
     style={{...chip(tier===m.id),minHeight:64,fontSize:17}} onClick={()=>pickTier(m.id)}>{m.label}</button>)}
   <button aria-pressed={bots} style={chip(bots)} onClick={()=>{setBots(!bots);g.current?.setBots(!bots);}}>🤖 BOTS {bots?'ON':'OFF'}</button>
   <button aria-pressed={anim} style={chip(anim)} onClick={()=>{setAnim(!anim);g.current?.setAnimation(!anim);}}>🎬 ANIM {anim?'ON':'OFF'}</button>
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
   <input aria-label="STAR command" placeholder="auto · cinematic 8k · fly Miami" value={cmd} onChange={e=>setCmd(e.target.value)}
    onKeyDown={e=>e.key==='Enter'&&runCmd(cmd)} style={inp}/>
   <button style={chip(false)} onClick={()=>runCmd(cmd)}>▶</button></div>}
  <IonTokenField onSaved={t=>{setTok(t);
   if(t){setTier('ULTRA_HD');if(g.current)applyTier('ULTRA_HD',t);
    else setMsg('✅ Token saved — tap OPEN 3D GLOBE, ULTRA HD ready');}
   else if(g.current){setTier('HD');applyTier('HD','');}}}/>
 </article>);};
