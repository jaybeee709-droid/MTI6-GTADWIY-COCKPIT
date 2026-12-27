import React,{useState} from 'react';
import {Mti6LogoWater} from './Mti6LogoWater';
import {LogoSplash} from './LogoSplash';
import {YAHAWAH_TITLE,changePins,checkPin,pinIsSet,pinOptional,setPinOptional,setupPins,validPin} from './yahawah-entry';
import {LandscapeTiles} from './components/LandscapeTiles';
/** MTI6 start menu (after owner sign-in): 6 live-pic tiles staggered,
 * MTI6 logo top-center, START enters. PIN is OPTIONAL (accessibility,
 * owner ruling Dec 21 2026): huge ENTER WITHOUT PIN bypass, remembered.
 * Owner lock stays the authority. Yahawah variant title. */
const btn:React.CSSProperties={minHeight:64,padding:'12px 28px',borderRadius:999,border:'3px solid #00B7FF',
 background:'#050505',color:'#fff',fontSize:24,fontWeight:900,cursor:'pointer',touchAction:'manipulation'};
const big:React.CSSProperties={...btn,minHeight:96,width:'min(92vw,560px)',fontSize:32,
 border:'4px solid #32D74B',background:'#0a2e14'};
const bigBlue:React.CSSProperties={...big,border:'4px solid #00B7FF',background:'#04263a'};
const inp:React.CSSProperties={minHeight:64,fontSize:28,textAlign:'center',letterSpacing:6,width:280,
 borderRadius:14,border:'3px solid #00B7FF',background:'#101010',color:'#fff'};
export const LiveTiles:React.FC<{yahawah?:boolean;onePlace?:string}>=({yahawah,onePlace})=>{
 /* Six moving HD landscape sections (owner Dec 26): cities,
  * countryside, islands, wild water, monuments, Bible places —
  * generated SIMULATED artwork, customizable in Settings/game. */
 return(<div style={{position:'relative',background:'#050505',color:'#fff'}}>
  <LandscapeTiles/>
  {onePlace&&<div style={{padding:'4px 12px',fontSize:15}}>📍 {onePlace}</div>}
  <div style={{position:'absolute',top:10,left:0,right:0,textAlign:'center',pointerEvents:'none'}}>
   {yahawah?(<><div style={{fontSize:44,fontWeight:900,fontStyle:'italic',color:'#00B7FF',
     textShadow:'3px 3px 0 #003a8c,-2px -2px 0 #001a4d',letterSpacing:2}}>{YAHAWAH_TITLE.main}</div>
    <div style={{fontSize:26,fontStyle:'italic',fontFamily:'cursive',color:'#FF3B30',
     textShadow:'2px 2px 0 #400'}}>{YAHAWAH_TITLE.sub}</div></>)
   :<div style={{fontSize:48,fontWeight:900,color:'#00B7FF',textShadow:'3px 3px 0 #003a8c'}}>MTI6</div>}
  </div></div>);};
export const StartMenu:React.FC<{onEnter:()=>void;skipSplash?:boolean}>=({onEnter,skipSplash})=>{
 const [mode,setMode]=useState<'menu'|'pin'|'setup'|'change'>('menu');const [splash,setSplash]=useState(false);
 const [a,setA]=useState('');const [b,setB]=useState('');const [c,setC]=useState('');const [msg,setMsg]=useState('');
 // skipSplash: app-core already showed the big logo right after
 // sign-in (owner Dec 26) — enter straight in, never logo twice.
 const enter=()=>{if(skipSplash)onEnter();else setSplash(true);};
 const bypass=()=>{setPinOptional(true);enter();};
 const start=()=>{if(pinOptional()||!pinIsSet())enter();else setMode('pin');};
 const submit=async()=>{if(mode==='setup'){const r=await setupPins(a,b);
    if(r==='OK'){setPinOptional(false);setMsg('PINs set. Tap START.');setMode('menu');}else setMsg('Use two different 6-character PINs (letters/numbers).');}
   else if(mode==='change'){const r=await changePins(a,b,c);
    if(r==='OK'){setPinOptional(false);setMsg('PINs changed.');setMode('menu');}else setMsg('Admin PIN wrong or PINs invalid.');}
   else if(await checkPin(a))enter();else setMsg('Wrong PIN.');setA('');setB('');setC('');};
 if(splash)return <LogoSplash onDone={onEnter}/>;
 return(<main aria-label="MTI6 start menu" style={{minHeight:'100vh',background:'#050505',color:'#fff',display:'grid',alignContent:'start'}}>
  <LiveTiles/>
  <div style={{display:'grid',justifyItems:'center',padding:'28px 24px 4px',background:'#050505'}}><Mti6LogoWater size={260}/></div>
  <div style={{display:'grid',gap:14,justifyItems:'center',padding:24}}>
   {mode==='menu'?(<><button type="button" style={bigBlue} aria-label="Start" onClick={start}>▶ START</button>
    <button type="button" style={big} aria-label="Enter without PIN" onClick={bypass}>✅ ENTER WITHOUT PIN</button>
    {pinOptional()&&<div style={{fontSize:19}}>PIN is off on this device — START goes straight in.</div>}
    {pinOptional()&&pinIsSet()&&<button type="button" style={{...btn,fontSize:18,minHeight:56}} onClick={()=>{setPinOptional(false);setMsg('PIN back on. Tap START.');}}>🔢 Turn PIN back on</button>}
    {pinIsSet()&&<button type="button" style={{...btn,fontSize:18,minHeight:56}} onClick={()=>setMode('change')}>⚙️ Change PINs (admin PIN)</button>}
    {!pinIsSet()&&<button type="button" style={{...btn,fontSize:18,minHeight:56}} onClick={()=>setMode('setup')}>🔢 Set up a PIN (optional)</button>}</>)
   :(<><strong style={{fontSize:24}}>{mode==='setup'?'Create entry PIN + admin PIN':mode==='change'?'Admin PIN, then new PINs':'Enter PIN'}</strong>
    <input aria-label="PIN" style={inp} maxLength={6} autoComplete="off" value={a} onChange={e=>setA(e.target.value.replace(/[^A-Za-z0-9]/g,''))}/>
    {mode!=='pin'&&<input aria-label="Second PIN" style={inp} maxLength={6} autoComplete="off" value={b} onChange={e=>setB(e.target.value.replace(/[^A-Za-z0-9]/g,''))}/>}
    {mode==='change'&&<input aria-label="New admin PIN" style={inp} maxLength={6} autoComplete="off" value={c} onChange={e=>setC(e.target.value.replace(/[^A-Za-z0-9]/g,''))}/>}
    <button type="button" style={btn} disabled={!validPin(a)||(mode!=='pin'&&!validPin(b))||(mode==='change'&&!validPin(c))} onClick={submit}>ENTER</button>
    <button type="button" style={big} aria-label="Enter without PIN" onClick={bypass}>✅ ENTER WITHOUT PIN</button>
    <button type="button" style={{...btn,fontSize:18,minHeight:56}} onClick={()=>setMode('menu')}>Back</button></>)}
   {msg&&<div role="status" style={{fontSize:18}}>{msg}</div>}
  </div></main>);};
export default StartMenu;
