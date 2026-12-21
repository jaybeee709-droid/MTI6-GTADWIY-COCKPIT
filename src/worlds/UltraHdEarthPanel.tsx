import React,{useState} from 'react';
import {DRONE_BUTTONS,EARTH_LAYERS,EARTH_SURFACES,MAP_MODES,altitudeBand,applyDrone,detailFor,loadEarth,mapModeById,saveEarth,starfieldOpacity,switchSurface,cameraFreshness,type DroneAction,type SharedEarth} from '../ultra-hd-earth';
import {ACCOUNT_POLICY,CAMERA_MODES,ENGINE,ENTRY_SLOTS,GIBS_CATALOG,FREE_PROVIDER_LAYERS,BUBBLE,CUSTOM_SETTINGS,QUALITY_TIERS,QUOTA,effectiveTier,googleBadge,loadQuota,saveQuota,tierById,type QuotaState} from '../cesium-yahawah';
import {STORY_HEROES,STORY_TONES,choose,completeObjective,currentChapter,currentObjective,directionLabel,generateStory,loadSave,newSave,saveStory,storyComplete,type StorySave,type StoryTone} from '../story-time';
/** Ultra-HD Everything panel. Inline styles (CSS cap), 56px. */
const chip=(on:boolean):React.CSSProperties=>({fontSize:17,padding:'10px 14px',minHeight:56,borderRadius:999,border:'2px solid currentColor',fontWeight:on?800:500,cursor:'pointer'});
const row:React.CSSProperties={display:'flex',flexWrap:'wrap',gap:8};
const card:React.CSSProperties={border:'2px solid currentColor',borderRadius:14,padding:14};
export const UltraHdEarthPanel:React.FC=()=>{
 const [s,setS]=useState<SharedEarth>(loadEarth);const [showModes,setShowModes]=useState(false);
 const [save,setSave]=useState<StorySave>(loadSave);const [tier,setTier]=useState('3D');const [quota,setQuota]=useState<QuotaState>(loadQuota);const [camMode,setCamMode]=useState('third');const [pip,setPip]=useState(false);const [gibs,setGibs]=useState('viirs-true');const [hero,setHero]=useState('STAR');const [tone,setTone]=useState<StoryTone>('gritty');
 const updSave=(n:StorySave)=>{setSave(n);saveStory(n);};const story=generateStory(save.seed,save.hero,save.tone),chap=currentChapter(save),obj=currentObjective(save);
 const upd=(n:SharedEarth)=>{setS(n);saveEarth(n);};const [cam,setCam]=useState('CHECK LIVE SOURCES');const checkCams=async()=>{setCam('Checking…');try{const r=await fetch('https://data.cityofnewyork.us/resource/i4gi-tjb9.json?$limit=1&$order=data_as_of%20DESC');const j=await r.json();const t=Date.parse(j?.[0]?.data_as_of??'');const f=cameraFreshness(t,Date.now(),5);setCam(`NYC DOT speeds: ${f} · last reading ${j?.[0]?.data_as_of??'NO_DATA'} · ${j?.[0]?.link_name??''} ${j?.[0]?.speed??'NO_DATA'} mph`);}catch{setCam('NYC DOT speeds: ERROR / NO_DATA — never faked.');}};const act=(a:DroneAction)=>upd(applyDrone(s,a));
 const B=({on,fn,label,title}:{on?:boolean;fn:()=>void;label:string;title?:string})=>(
  <button type="button" aria-pressed={on} style={chip(!!on)} title={title} onClick={fn}>{label}</button>);
 const mode=mapModeById(s.modeId),band=altitudeBand(s.altKm),stars=Math.round(starfieldOpacity(s.altKm)*100);
 return(<section aria-label="Ultra-HD Everything" style={{display:'grid',gap:12}}>
  <h3 style={{fontSize:26,margin:0}}>🌎 ULTRA-HD EVERYTHING — ONE SHARED EARTH</h3>
  <p style={{fontSize:18,margin:0}}>Imagery <strong>never live</strong>; 3D tiles <strong>NOT_CONNECTED</strong>.</p>
  <div role="group" aria-label="Earth surface" style={row}>
   {EARTH_SURFACES.map(x=><B key={x.id} on={s.surface===x.id} title={x.note} label={x.label} fn={()=>upd(switchSurface(s,x.id))}/>)}
  </div>
  <p style={{fontSize:17,margin:0}}>{EARTH_SURFACES.find(x=>x.id===s.surface)?.note} · same place kept:
   {' '}{s.lat.toFixed(3)}, {s.lng.toFixed(3)} · alt {s.altKm<10?s.altKm.toFixed(2):Math.round(s.altKm)} km ({band})
   {' '}· heading {Math.round(s.heading)}° · pitch {Math.round(s.pitch)}°</p>
  <article aria-live="polite" style={{...card,borderWidth:3}}>
   <strong style={{fontSize:21}}>{mode.label} — {mode.truth}</strong>
   <div style={{fontSize:17}}>Now: {detailFor(band,s.quality)} · ⭐ {stars}%
    {stars>50?' (orbital)':stars>0?' (descending, fading)':' (low, gone)'}</div>
  </article>
  <div style={row}>
   <B on={showModes} label={`🎨 MODE — ${MAP_MODES.length} map modes`} fn={()=>setShowModes(!showModes)}/>
   <B on={s.surface==='FREEROAM'} label={s.surface==='FREEROAM'?'🎮 EXIT FREE ROAM':'🎮 FREE ROAM — BECOME STAR'}
    fn={()=>act(s.surface==='FREEROAM'?'EXIT_FREEROAM':'ENTER_FREEROAM')}/>
  </div>
  {showModes&&(['REALISTIC','FUTURISTIC','ARTISTIC'] as const).map(f=>(
   <div key={f}><strong style={{fontSize:19}}>{f} MODES</strong>
    <div role="group" aria-label={`${f} map modes`} style={{...row,marginTop:6}}>
     {MAP_MODES.filter(m=>m.family===f).map(m=><B key={m.id} on={s.modeId===m.id} label={m.label}
      title={`${m.truth} — ${m.note}`} fn={()=>upd({...s,modeId:m.id})}/>)}
    </div></div>))}
  <article style={card}><strong style={{fontSize:21}}>🎛️ LAYERS (right-side strip)</strong>
   <div role="group" aria-label="Earth layers" style={{...row,marginTop:8}}>
    {EARTH_LAYERS.map(l=><B key={l.id} on={!!s.layers[l.id]} title={l.truth}
     label={`${l.label} ${s.layers[l.id]?'ON':'OFF'} · ${l.truth}`}
     fn={()=>upd({...s,layers:{...s.layers,[l.id]:!s.layers[l.id]}})}/>)}
   </div></article>
  <article style={card}><strong style={{fontSize:21}}>📹 PUBLIC CAMERAS — REAL STREETS, HONEST LIVE</strong>
   <div style={row}><B label="📹 CHECK LIVE SOURCES" fn={checkCams}/></div>
   <div aria-live="polite" style={{fontSize:17}}>{cam}</div></article>
  <article style={{...card,borderWidth:3,display:'grid',gap:10}}>
   <strong style={{fontSize:21}}>🚁 DRONE — {s.droneControl} MODE</strong>
   <div style={{fontSize:17}}>{s.droneControl==='MOVE'?'Arrows fly. Center = LOOK.':'Arrows look around. Center = MOVE.'}
</div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,72px)',gap:8,justifyContent:'center'}}>
    <span/><B label="▲" fn={()=>act('UP')}/><span/>
    <B label="◀" fn={()=>act('LEFT')}/><B on label={s.droneControl} fn={()=>act('TOGGLE_CONTROL')}/><B label="▶" fn={()=>act('RIGHT')}/>
    <span/><B label="▼" fn={()=>act('DOWN')}/><span/>
   </div>
   <div role="group" aria-label="Drone actions" style={row}>
    {DRONE_BUTTONS.map(b=><B key={b.action} label={b.label}
     on={(b.action==='BOOST'&&s.boost)||(b.action==='HOVER'&&s.hovering)} fn={()=>act(b.action)}/>)}
   </div>
   <label style={{fontSize:17,display:'grid',gap:6}}>Altitude (orbit ↔ street)
    <input type="range" min={-1.3} max={4.6} step={0.05} value={Math.log10(s.altKm)} aria-label="Altitude"
     onChange={e=>upd({...s,altKm:Math.pow(10,Number(e.target.value))})} style={{minHeight:56,width:'100%'}}/></label>
  </article>
  {s.surface==='FREEROAM'&&(<article style={card}>
   <strong style={{fontSize:21}}>⭐ YOU ARE STAR (game character)</strong>
   <div style={{fontSize:17}}>Game streets/interiors — not real private buildings.</div>
   <div role="group" aria-label="STAR camera" style={{...row,marginTop:8}}>
    {(['FIRST','THIRD','CINEMATIC'] as const).map(c=><B key={c} on={s.starCamera===c}
     label={`${c} PERSON${c==='CINEMATIC'?' CAMERA':''}`} fn={()=>upd({...s,starCamera:c})}/>)}
   </div>
  </article>)}
  <article style={{...card,borderWidth:3,display:'grid',gap:10,background:'#050505',color:'#eaf6ff'}}>
   <strong style={{fontSize:24,color:'#00B7FF',textShadow:'2px 2px 0 #003a8c'}}>YAHAWAH 🌎 WORLD</strong>
   <div style={{fontSize:16}}>CesiumJS {ENGINE.scene} · {ACCOUNT_POLICY.note}</div>
   <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:0,border:0}}>
    {ENTRY_SLOTS.map((e,i)=><button key={e.id} type="button" onClick={()=>{if(e.id==='roam'||e.id==='story')act('ENTER_FREEROAM');}}
     style={{minHeight:i===0?150:96,border:0,outline:0,margin:0,padding:12,textAlign:'left',cursor:'pointer',
      background:i===0?'linear-gradient(135deg,#003a8c,#00B7FF)':`hsl(${205+i*14} 70% ${18+i*3}%)`,color:'#fff',fontSize:17}}>
     <strong>{e.title}</strong><br/><span style={{fontSize:14}}>{e.note}</span></button>)}
   </div>
   <div role="group" aria-label="Cesium quality tier" style={row}>
    {QUALITY_TIERS.map(t=><B key={t.id} on={tier===t.id} label={`${t.label} SSE ${t.sse}`} fn={()=>setTier(t.id)}/>)}
   </div>
   <div aria-live="polite" style={{fontSize:16}}>{tierById(effectiveTier(tier,quota)).note}
    {' '}· <strong>{googleBadge(quota)}</strong>
    {' '}· roots est {quota.roots}/{QUOTA.googleRootMonth} · stream est {quota.streamGb}/{QUOTA.streamGbMonth}GB LOCAL_ESTIMATE</div>
   <div style={row}><B on={quota.locked} label={quota.locked?'🔒 Google tiles LOCKED':'🔓 Lock Google tiles'}
     fn={()=>setQuota(saveQuota({...quota,locked:!quota.locked}))}/></div>
   <label style={{fontSize:16,display:'grid',gap:6}}>🛰️ GIBS (dated)
    <select aria-label="NASA GIBS layer" value={gibs} onChange={e=>setGibs(e.target.value)} style={{minHeight:56,fontSize:17}}>
     {GIBS_CATALOG.map(l=><option key={l.id} value={l.id}>{l.label} · {l.dateMode} · {l.truth}</option>)}
    </select></label>
   <div role="group" aria-label="Camera mode" style={row}>
    {CAMERA_MODES.map(c=><B key={c.id} on={camMode===c.id} label={c.label} title={c.note}
     fn={()=>{setCamMode(c.id);setPip(c.id==='pip');}}/>)}
   </div>
   {pip&&<div role="dialog" aria-label="Bot command PiP" style={{...card,background:'#101010'}}>
    <strong style={{fontSize:18}}>📺 BOT PiP — NO_DATA live camera</strong>
    <div style={{fontSize:16}}>One viewer/root. <button type="button" style={chip(false)} onClick={()=>setPip(false)}>Close PiP</button></div></div>}
   <div style={{fontSize:15}}>⚙️ Custom (owner): {CUSTOM_SETTINGS.map(c=>c.id).join(' · ')}<br/>🧩 Bubble Ultra ≤{BUBBLE.ultraM}m · HD ≤{BUBBLE.hdM}m · rest 3D · Free layers: {FREE_PROVIDER_LAYERS.map(l=>l.label).join(' · ')}</div>
  </article>
  <article style={{...card,borderWidth:3,display:'grid',gap:10}}>
   <strong style={{fontSize:22}}>🎮 YAHAWAH WORLD — NEW GAME · 📖 STORY TIME</strong>
   <div role="group" aria-label="Story hero" style={row}>
    {STORY_HEROES.map(h=><B key={h} on={hero===h} label={h} fn={()=>setHero(h)}/>)}
   </div>
   <div role="group" aria-label="Story tone" style={row}>
    {STORY_TONES.map(x=><B key={x.id} on={tone===x.id} label={x.label} fn={()=>setTone(x.id)}/>)}
   </div>
   <div style={row}>
    {[1,2,3].map(slot=><B key={slot} label={`▶ NEW GAME — SLOT ${slot}`}
     fn={()=>updSave(newSave(slot,Math.floor(Math.random()*999999)+1,hero,tone))}/>)}
    <B label="🎲 GENERATE NEW STORY" fn={()=>updSave(newSave(save.slot,Math.floor(Math.random()*999999)+1,hero,tone))}/>
    <B label="🌎 FREE ROAM (story waits)" fn={()=>act('ENTER_FREEROAM')}/>
   </div>
   {save.started?(<div aria-live="polite" style={{fontSize:18,display:'grid',gap:8}}>
    <strong style={{fontSize:20}}>{story.title} · slot {save.slot} · 🪙 {save.coins} game coins</strong>
    {storyComplete(save)?<div>🏆 Story complete! Generate a new story or free roam.</div>:chap&&obj&&(<>
     <div>{chap.title} · 📍 {chap.place} · mission: {chap.mission}</div>
     <div>🎯 Objective {save.objective+1}/3: {obj.label}</div>
     <div style={{fontSize:20}}>🧭 Direction: <span aria-hidden style={{display:'inline-block',transform:`rotate(${obj.bearing}deg)`}}>⬆</span>
      {' '}{directionLabel(obj.bearing)} ({obj.bearing}°) · {obj.distanceM} m (game marker)</div>
     <div style={row}>{chap.choices.map(c=><B key={c} label={`💬 ${c}`} fn={()=>updSave(choose(save,c))}/>)}</div>
     <B label="✅ COMPLETE OBJECTIVE" fn={()=>updSave(completeObjective(save))}/>
    </>)}
    {save.choices.length>0&&<div>Choices: {save.choices.join(' · ')}</div>}
   </div>):<div style={{fontSize:18}}>Pick hero + tone, tap NEW GAME.</div>}
  </article>
 </section>);};
export default UltraHdEarthPanel;
