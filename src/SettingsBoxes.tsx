import React,{useState} from 'react';
import {IonTokenField} from './IonTokenField';
import {changePins,pinIsSet,pinOptional,setPinOptional,setupPins,validPin} from './yahawah-entry';
import {QUALITY_MODES,loadQMode,saveQMode} from './cesium-yahawah';
/* Needed settings boxes, big + one-tap (owner vision-first):
 * Cesium token · start PIN (optional, set/change here later) ·
 * API keys queue (owner tap, official links, no keys in chat) ·
 * map quality/quota. Owner lock stays the authority. */
const box:React.CSSProperties={border:'3px solid #00B7FF',borderRadius:16,padding:18,
 display:'grid',gap:12,background:'#050505',color:'#fff'};
const btn=(bg:string,bd:string):React.CSSProperties=>({minHeight:72,padding:'14px 26px',borderRadius:999,
 border:`4px solid ${bd}`,background:bg,color:'#fff',fontSize:24,fontWeight:900,cursor:'pointer',touchAction:'manipulation'});
const inp:React.CSSProperties={minHeight:76,fontSize:30,textAlign:'center',letterSpacing:8,width:'min(92vw,420px)',
 borderRadius:16,border:'4px solid #00B7FF',background:'#101010',color:'#fff'};
const API_QUEUE:[string,string,string][]=[
 ['511NY traffic','application already sent — check, do not re-apply','https://511ny.org/'],
 ['OpenAQ air','verification pending — no second account','https://openaq.org/'],
 ['YouTube Data API','free quota, owner tap','https://console.cloud.google.com/'],
 ['Guardian news','free key, owner tap','https://open-platform.theguardian.com/'],
 ['NYT news','free key, owner tap','https://developer.nytimes.com/'],
 ['NASA api.nasa.gov','free key, owner tap','https://api.nasa.gov/']];
const PinBox:React.FC=()=>{
 const [a,setA]=useState(''),[b,setB]=useState(''),[c,setC]=useState('');
 const [set,setSet]=useState(pinIsSet),[opt,setOpt]=useState(pinOptional),[msg,setMsg]=useState('');
 const clean=(v:string)=>v.replace(/[^A-Za-z0-9]/g,'').slice(0,6);
 const field=(label:string,v:string,f:(s:string)=>void)=>(
  <label style={{display:'grid',gap:6,fontSize:21}}>{label}
   <input aria-label={label} type="password" autoComplete="off" style={inp} value={v}
    onChange={e=>f(clean(e.target.value))}/></label>);
 const submit=async()=>{const r=set?await changePins(a,b,c):await setupPins(a,b);
  if(r==='OK'){setPinOptional(false);setOpt(false);setSet(true);
   setMsg('✅ PINs saved — START will ask for entry PIN');}
  else setMsg(set?'Admin PIN wrong, or PINs invalid':'Use two DIFFERENT 6-character PINs');
  setA('');setB('');setC('');};
 const ready=set?validPin(a)&&validPin(b)&&validPin(c):validPin(a)&&validPin(b)&&a!==b;
 return(<section aria-label="Start PIN settings" style={box}>
  <strong style={{fontSize:26}}>🔢 Start PIN {opt?'— OFF (bypass on)':set?'— ON':'— not set'}</strong>
  <div style={{fontSize:19}}>PIN is optional. Owner sign-in is the real lock.
   Second box is a DIFFERENT admin PIN — not a repeat.</div>
  {!opt
   ?<button type="button" style={btn('#0a2e14','#32D74B')}
     onClick={()=>{setPinOptional(true);setOpt(true);setMsg('✅ PIN off — START goes straight in');}}>
     ✅ ENTER WITHOUT PIN</button>
   :<button type="button" style={btn('#04263a','#00B7FF')}
     onClick={()=>{setPinOptional(false);setOpt(false);setMsg('PIN back on');}}>🔢 Turn PIN back on</button>}
  {set?field('Admin PIN (current)',a,setA):field('Entry PIN (6 letters/numbers)',a,setA)}
  {field(set?'New entry PIN':'Admin PIN (different)',b,setB)}
  {set&&field('New admin PIN (different)',c,setC)}
  <button type="button" style={{...btn('#04263a','#00B7FF'),opacity:ready?1:.45}}
   disabled={!ready} onClick={submit}>{set?'💾 CHANGE PINs':'💾 SET PINs'}</button>
  {msg&&<div role="status" aria-live="polite" style={{fontSize:20}}>{msg}</div>}
 </section>);};
const QualityBox:React.FC=()=>{const [m,setM]=useState(loadQMode);
 return(<section aria-label="Map quality settings" style={box}>
  <strong style={{fontSize:26}}>🌐 Quality — one Earth, every screen</strong>
  <div style={{fontSize:20}}>Drone · Free Roam · Yahawah's World · Crypto ·
   Earnings · World Map Engine. AUTO SMART is best day-and-night on your
   phone. ULTRA/CINEMATIC need your Cesium token, tap only, quota-guarded,
   step down free — never charges. Cinematic 8K is sharpest near you;
   far away it steps down so your phone stays smooth. Sky + waters clear worldwide; bot/NPC bodies + names readable near you.</div>
  {QUALITY_MODES.map(x=>(<button key={x.id} type="button" aria-pressed={m===x.id}
    style={btn(m===x.id?'#0a2e14':'#04263a',m===x.id?'#32D74B':'#00B7FF')}
    onClick={()=>{setM(x.id);saveQMode(x.id);}}>{x.label} — {x.note}</button>))}
 </section>);};
export const SettingsBoxes:React.FC=()=>(
 <div style={{display:'grid',gap:16}}>
  <section aria-label="Cesium token settings" style={box}><IonTokenField/></section>
  <PinBox/>
  <section aria-label="API keys settings" style={box}>
   <strong style={{fontSize:26}}>🗝️ API keys — your tap, one by one</strong>
   <div style={{fontSize:19}}>Free / no card only. Stop at any card screen.
    Keys never go in chat; server keys are never pasted here.</div>
   {API_QUEUE.map(([n,d,u])=>(<div key={n} style={{fontSize:20}}>
    <a href={u} target="_blank" rel="noreferrer" style={{color:'#00B7FF'}}>{n}</a>
    {' '}· NOT_CONNECTED · {d}</div>))}
  </section>
  <QualityBox/>
 </div>);
