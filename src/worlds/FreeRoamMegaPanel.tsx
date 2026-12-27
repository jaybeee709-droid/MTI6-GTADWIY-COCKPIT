import React,{useEffect,useRef,useState} from 'react';
import {MEGA_WORLDS,MEGA_SERVICES,FIGHT_STYLES,COMBOS,FINISHERS,TACTICAL,loadMega,saveMega,pressMove,parseVoiceCommand,type MegaState,type BindAction} from '../freeroam-mega';
import {FREEROAM_CHARACTERS} from '../freeroam-depth';
const storage=():Storage|null=>{try{return window.localStorage}catch{return null}};
const btn:React.CSSProperties={minHeight:56,borderRadius:12,border:'1px solid #155e75',background:'#001a33',color:'#e0f2fe',fontWeight:800,padding:'10px 14px',cursor:'pointer'};
const on:React.CSSProperties={...btn,borderColor:'#8B5CFF',background:'#2a1656'};
export function FreeRoamMegaPanel(){
 const [st,setSt]=useState<MegaState>(()=>loadMega(storage()));
 const [phone,setPhone]=useState(false);const [number,setNumber]=useState('');
 const [flash,setFlash]=useState('');const recog=useRef<any>(null);
 const upd=(n:MegaState)=>{setSt(n);saveMega(storage(),n)};
 const log=(m:string,n=st)=>upd({...n,log:[m,...n.log].slice(0,20)});
 useEffect(()=>{const h=(e:KeyboardEvent)=>{const a=(Object.entries(st.binds).find(([,k])=>k.toLowerCase()===e.key.toLowerCase())?.[0]) as BindAction|undefined;
  if(!a)return;if(a==='phone')setPhone(p=>!p);else if(a==='bullet')upd({...st,slowmo:!st.slowmo});
  else if(['light','heavy','kick','special'].includes(a))upd(pressMove(st,a));};
  window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[st]);
 const voice=()=>{const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!SR){log('🎤 Voice not supported here — tap commands');return}
  const r=new SR();recog.current=r;r.lang='en-US';r.onresult=(e:any)=>{const t=e.results[0][0].transcript;const c=parseVoiceCommand(t);
   log(c?`🎤 “${t}” → squad: ${c}`:`🎤 “${t}” — no tactical match`)};r.start()};
 const finish=(label:string)=>{setFlash(label);log(`🎬 ${label} — slow-motion cinematic (fictional game)`);setTimeout(()=>setFlash(''),1800)};
 return <section aria-label="Free Roam mega" style={{marginTop:16,border:'1px solid #8B5CFF',borderRadius:16,padding:16,background:'#07001a',color:'#fff',transition:'filter .4s',filter:st.slowmo?'saturate(1.6) contrast(1.2)':'none'}}>
  <h4 style={{fontSize:20,fontWeight:900}}>📱 Free Roam Mega — phone · squad · combat</h4>
  <p style={{fontSize:13,color:'#cbd5e1'}}>Fictional game world. Real calls only when YOU tap the tel: link. Bots join/command in simulation.</p>
  <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button style={phone?on:btn} aria-pressed={phone} onClick={()=>setPhone(!phone)}>📱 {phone?'Put phone away':'Take out phone'} ({st.binds.phone})</button>
  <button style={st.slowmo?on:btn} aria-pressed={st.slowmo} onClick={()=>upd({...st,slowmo:!st.slowmo})}>⏱ Bullet time {st.slowmo?'ON — slow motion':'OFF'}</button>
  <button style={btn} onClick={voice}>🎤 Voice command squad</button></div>
  {phone&&<div style={{marginTop:12,border:'2px solid #00B7FF',borderRadius:24,padding:14,background:'#000',maxWidth:420}}>
   <b>📱 MTI6 Phone</b><div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8,margin:'10px 0'}}>{['📞 Calls','💬 Messages','📷 Camera','🗺 Maps','🎵 Music','🏦 Bank','🛍 Shop','⚙️ Settings','🌐 Browser','📈 DEX','💰 Earnings','🤖 Bots'].map(a=><button key={a} style={{...btn,padding:6,fontSize:12}} onClick={()=>log(`📱 App: ${a}`)}>{a}</button>)}</div><p style={{fontSize:13}}>Call a bot — they join you in Free Roam / World Engine / Yahawah's World:</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{FREEROAM_CHARACTERS.map(c=><button key={c} style={st.squad.includes(c)?on:btn}
    onClick={()=>{const squad=st.squad.includes(c)?st.squad.filter(x=>x!==c):[...st.squad,c];log(`📞 ${c} ${st.squad.includes(c)?'left':'joined you in Free Roam'}`,{...st,squad})}}>📞 {c}</button>)}</div>
   <p style={{fontSize:13,marginTop:10}}>Real-world call: type number, tap call yourself.</p>
   <div style={{display:'flex',gap:8}}><input aria-label="Real phone number" inputMode="tel" value={number} onChange={e=>setNumber(e.target.value)} placeholder="Phone number"
    style={{flex:1,minHeight:56,borderRadius:12,padding:'0 12px',fontSize:16,background:'#111',color:'#fff',border:'1px solid #155e75'}}/>
   <a href={number?`tel:${number.replace(/[^+0-9]/g,'')}`:undefined} style={{...btn,textDecoration:'none',display:'flex',alignItems:'center'}}>📞 Call for real</a></div></div>}
  <h5 style={{marginTop:16,fontWeight:900}}>⚙️ Worlds in settings</h5>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{MEGA_WORLDS.map(w=><button key={w.id} style={st.world===w.id?on:btn} aria-pressed={st.world===w.id} onClick={()=>log(`🌍 World: ${w.label}`,{...st,world:w.id})}>{w.label}</button>)}</div>
  <h5 style={{marginTop:16,fontWeight:900}}>🚨 City services (game NPCs) · wanted {'★'.repeat(st.wanted)||'none'}</h5>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{MEGA_SERVICES.map(s=><button key={s.id} style={btn} onClick={()=>log(`${s.label}: ${s.action}`)}>{s.label}</button>)}
  <button style={btn} onClick={()=>upd({...st,wanted:Math.min(5,st.wanted+1)})}>⭐ + wanted</button>
  <button style={btn} onClick={()=>upd({...st,wanted:0})}>🕊 Clear wanted</button></div>
  <h5 style={{marginTop:16,fontWeight:900}}>🥋 Fighting style</h5>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{FIGHT_STYLES.map(s=><button key={s} style={st.style===s?on:btn} onClick={()=>upd({...st,style:s})}>{s}</button>)}</div>
  <div style={{marginTop:12,border:'1px solid #155e75',borderRadius:12,padding:12,position:'relative',overflow:'hidden'}}>
   <b>Opponent HP {st.enemyHp}/100</b><div style={{height:16,background:'#111',borderRadius:8}}><div style={{height:16,width:`${st.enemyHp}%`,background:st.enemyHp>40?'#32D74B':'#ff453a',borderRadius:8,transition:st.slowmo?'width 1.2s':'width .2s'}}/></div>
   {flash&&<div role="status" style={{fontSize:28,fontWeight:900,color:'#FFC94D',textAlign:'center',padding:16}}>🎬 {flash}<br/><span style={{fontSize:14}}>SLOW MOTION</span></div>}
   <p style={{fontSize:13}}>Combo: {st.combo.join(' → ')||'—'} · {COMBOS.map(c=>c.label).join(' · ')}</p>
   <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{(['light','heavy','kick','weapon','special','block','dodge','jump'] as const).map(m=>
    <button key={m} style={btn} onClick={()=>upd(pressMove(st,m))}>{m.toUpperCase()}</button>)}
   <button style={btn} onClick={()=>upd({...st,enemyHp:100,combo:[]})}>↺ New opponent</button></div>
   <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>{FINISHERS.map(f=><button key={f.id} style={{...btn,borderColor:'#FFC94D'}} disabled={st.enemyHp>25} onClick={()=>finish(f.label)}>{f.label}</button>)}</div>
   <p style={{fontSize:12,color:'#fcd34d'}}>Finishers unlock at opponent HP ≤25. Fictional cinematic effects.</p></div>
  <h5 style={{marginTop:16,fontWeight:900}}>🪖 Tactical squad — {st.squad.length?st.squad.join(', '):'call bots on phone first'}</h5>
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{TACTICAL.map(t=><button key={t.id} style={btn} onClick={()=>log(`🪖 ${st.squad.join(', ')||'Squad'}: ${t.label}`)}>{t.label}</button>)}</div>
  <h5 style={{marginTop:16,fontWeight:900}}>🎮 Controls — phone tap · keyboard · mouse · assign keys</h5>
  <div style={{display:'grid',gap:6}}>{(Object.keys(st.binds) as BindAction[]).map(a=><label key={a} style={{display:'flex',gap:8,alignItems:'center'}}>{a}
   <input aria-label={`Key for ${a}`} value={st.binds[a]} maxLength={6} onChange={e=>upd({...st,binds:{...st.binds,[a]:e.target.value}})}
    style={{minHeight:48,width:110,borderRadius:10,padding:'0 10px',background:'#000',color:'#fff',border:'1px solid #155e75'}}/></label>)}</div>
  <p style={{fontSize:13}}>Gamepad/controller buttons map through browser key events where supported; on-screen buttons always work.</p>
  {st.log.slice(0,6).map((l,i)=><p key={i} style={{fontSize:13,color:'#fcd34d'}}>▸ {l}</p>)}
 </section>;
}
