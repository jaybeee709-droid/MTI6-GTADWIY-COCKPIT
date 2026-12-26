import React,{useState} from 'react';
import {ION_SIGNUP,ionTokenSet,saveIonToken,validIonToken} from './ion-token';
/* Big one-tap Cesium ion token box — shared by Settings and every
 * globe surface. Paste here only, never chat. Owner vision-first:
 * huge label/input/buttons, plain status, no typing needed. */
const btn=(bg:string,bd:string):React.CSSProperties=>({minHeight:72,padding:'14px 26px',borderRadius:999,
 border:`4px solid ${bd}`,background:bg,color:'#fff',fontSize:24,fontWeight:900,cursor:'pointer',touchAction:'manipulation'});
export const IonTokenField:React.FC<{onSaved?:(tok:string)=>void}>=({onSaved})=>{
 const [tok,setTok]=useState(''),[saved,setSaved]=useState(ionTokenSet);
 const [msg,setMsg]=useState(saved?'✅ Token saved on this device — ULTRA HD ready':'✅ Token stored in Netlify (preview only) — tap ULTRA HD and it loads itself; free 3D/HD works everywhere');
 const connect=()=>{const t=tok.trim();
  if(!t){setMsg('Paste the token in the big box first');return;}
  if(!validIonToken(t)){setMsg('That looks too short — paste the WHOLE token');return;}
  saveIonToken(t);setTok('');setSaved(true);setMsg('✅ Saved — ULTRA HD on');onSaved?.(t);};
 const remove=()=>{saveIonToken('');setTok('');setSaved(false);
  setMsg('Removed — free layers only');onSaved?.('');};
 return(<div style={{display:'grid',gap:12}}>
  <strong style={{fontSize:26}}>🔑 Cesium ion token {saved?'✅':''}</strong>
  <div style={{fontSize:19}}>ONE free account: <a href={ION_SIGNUP} target="_blank" rel="noreferrer"
   style={{color:'#00B7FF'}}>cesium.com/ion/signup</a> — stop if any card screen. Stored token works on the preview only; paste below is the fallback for other places.</div>
  <input aria-label="Cesium ion token" type="password" autoComplete="off" placeholder="👉 PASTE TOKEN HERE"
   value={tok} onChange={e=>setTok(e.target.value)}
   onKeyDown={e=>e.key==='Enter'&&connect()}
   style={{minHeight:80,fontSize:24,width:'100%',boxSizing:'border-box',borderRadius:16,
    border:'4px solid #00B7FF',background:'#101010',color:'#fff',padding:'0 18px'}}/>
  <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
   <button type="button" style={btn('#0a2e14','#32D74B')} onClick={connect}>💾 CONNECT</button>
   {saved&&<button type="button" aria-label="Remove token" style={btn('#2e0a0a','#FF453A')} onClick={remove}>🗑️ REMOVE</button>}
  </div>
  <div role="status" aria-live="polite" style={{fontSize:20}}>{msg}</div>
 </div>);};
