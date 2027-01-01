import React,{Suspense,lazy,useState} from 'react';
const CamerasPicsLiveFeedsPanel=lazy(()=>import('./CamerasPicsLiveFeedsPanel').then(m=>({default:m.CamerasPicsLiveFeedsPanel})));
import {IonTokenField} from './IonTokenField';
import {changePins,pinIsSet,pinOptional,setPinOptional,setupPins,validPin} from './yahawah-entry';
import {QUALITY_MODES,loadQMode,saveQMode} from './cesium-yahawah';
import {API_PROVIDERS,loadApiKey,loadApiTestProof,saveApiKey,saveApiTestProof,testApiProvider,validApiKey,type ApiProvider} from './api-keys';
/* Needed settings boxes, big + one-tap (owner vision-first):
 * Cesium token · start PIN (optional, set/change here later) ·
 * API keys queue (owner tap, official links, no keys in chat) ·
 * map quality/quota. Owner lock stays the authority. */
const box:React.CSSProperties={border:'3px solid #00B7FF',borderRadius:16,padding:18,
 display:'grid',gap:12,background:'#050505',color:'#fff'};
const btn=(bg:string,bd:string):React.CSSProperties=>({minHeight:72,padding:'14px 26px',borderRadius:999,
 border:`4px solid ${bd}`,background:bg,color:'#fff',fontSize:24,fontWeight:900,cursor:'pointer',touchAction:'manipulation'});
const inp:React.CSSProperties={minHeight:76,fontSize:30,textAlign:'center',letterSpacing:8,width:'min(100%,420px)',boxSizing:'border-box',
 borderRadius:16,border:'4px solid #00B7FF',background:'#101010',color:'#fff'};
const API_QUEUE:[string,string,string][]=[
 ['511NY traffic','application already sent — check, do not re-apply','https://511ny.org/']];
const ApiKeyRow:React.FC<{p:ApiProvider}>=({p})=>{
 const [v,setV]=useState(''),[set,setSet]=useState(()=>!!loadApiKey(p.id)),[msg,setMsg]=useState(''),[proof,setProof]=useState(()=>loadApiTestProof(p.id));
 const small=(bg:string,bd:string)=>({...btn(bg,bd),minHeight:60,fontSize:19,padding:'10px 18px'});
 return(<div style={{display:'grid',gap:8,borderTop:'1px solid #333',paddingTop:10}}>
  <div style={{fontSize:20}}><a href={p.signup} target="_blank" rel="noreferrer"
   style={{color:'#00B7FF'}}>{p.name}</a> · {p.home==='NETLIFY'
     ?`NETLIFY HOME${p.netlifyState?` · ${p.netlifyState}`:' · NO KEY PLACED'}`
     :proof?.status==='LIVE'?`✅ LIVE proven ${proof.date}`
     :set?'KEY SAVED — NOT TESTED':'NOT_CONNECTED'} · {p.note}<br/>{p.gate}
   {p.nextAction&&<><br/>Next: {p.nextAction}</>}</div>
  {p.home==='NETLIFY'
   ?<div style={{fontSize:19}}>🔒 No paste box here — one home per key, in Netlify.</div>
   :<>
  <input aria-label={`${p.name} key`} type="password" autoComplete="off"
   placeholder="👉 PASTE KEY HERE" value={v} onChange={e=>setV(e.target.value)}
   style={{...inp,width:'100%',fontSize:20,letterSpacing:2}}/>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <button type="button" style={small('#0a2e14','#32D74B')} onClick={()=>{
     if(!validApiKey(v,p.minLen)){setMsg('Key looks too short — paste the whole key');return;}
     saveApiKey(p.id,v);setV('');setSet(true);setMsg('✅ Saved on this device — tap TEST LIVE');}}>💾 SAVE KEY</button>
   <button type="button" style={small('#04263a','#00B7FF')} onClick={async()=>{
     setMsg('Testing live…');const r=await testApiProvider(p.id);saveApiTestProof(p.id,r.status);setProof(loadApiTestProof(p.id));setMsg(r.line);}}>▶ TEST LIVE</button>
   {set&&<button type="button" style={small('#2e0a0a','#ff453a')} onClick={()=>{
     saveApiKey(p.id,'');setSet(false);setMsg('🗑️ Key removed');}}>🗑️ REMOVE</button>}
  </div></>}
  {msg&&<div role="status" aria-live="polite" style={{fontSize:18}}>{msg}</div>}
 </div>);};
const PinBox:React.FC=()=>{
 const [a,setA]=useState(''),[b,setB]=useState(''),[c,setC]=useState('');
 const [set,setSet]=useState(pinIsSet),[opt,setOpt]=useState(pinOptional),[msg,setMsg]=useState('');
 const clean=(v:string)=>v.replace(/[^A-Za-z0-9]/g,'').slice(0,6);
 const field=(label:string,v:string,f:(s:string)=>void)=>(
  <label style={{display:'grid',gap:6,fontSize:21}}>{label}
   <input aria-label={label} type="text" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" placeholder="6 letters/numbers" style={inp} value={v}
    onChange={e=>f(clean(e.target.value))}/></label>);
 const submit=async()=>{try{const r=set?await changePins(a,b,c):await setupPins(a,b);
  if(r==='OK'){setPinOptional(false);setOpt(false);setSet(true);
   setMsg('✅ PINs saved — START will ask for entry PIN');}
  else setMsg(set?'Admin PIN wrong, or PINs invalid':'Use two DIFFERENT 6-character PINs');
  }catch{setMsg('PIN could not be saved on this device — ENTER WITHOUT PIN still works.');}setA('');setB('');setC('');};
 const ready=set?validPin(a)&&validPin(b)&&validPin(c):validPin(a)&&validPin(b)&&a!==b;
 return(<section aria-label="Start PIN settings" style={box}>
  <strong style={{fontSize:26}}>🔢 Start PIN {opt?'— OFF (bypass on)':set?'— ON':'— not set'}</strong>
  <div style={{fontSize:19}}>PIN optional; owner sign-in is the real lock. Second box = DIFFERENT admin PIN.</div>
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
  <div style={{fontSize:20}}>Every map screen. AUTO SMART best day-and-night; ULTRA/CINEMATIC need Cesium token, tap only, quota-guarded, step down free — never charges.</div>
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
   <div style={{fontSize:19}}>Guardian first, then NASA, NYT, YouTube, then the rest one by one. Email-only or stop — card/ID/phone/human asked means skip to next. One home per key. Keys never in chat.</div>
   {API_QUEUE.map(([n,d,u])=>(<div key={n} style={{fontSize:20}}>
    <a href={u} target="_blank" rel="noreferrer" style={{color:'#00B7FF'}}>{n}</a>
    {' '}· NOT_CONNECTED · {d}</div>))}
   {API_PROVIDERS.map(p=><ApiKeyRow key={p.id} p={p}/>)}
  </section>
  <QualityBox/>
  <Suspense fallback={null}><CamerasPicsLiveFeedsPanel variant="settings"/></Suspense>
 </div>);
