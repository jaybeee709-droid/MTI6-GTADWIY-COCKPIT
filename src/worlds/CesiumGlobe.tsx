import React,{useEffect,useRef,useState} from 'react';
import {loadEarth} from '../ultra-hd-earth';
import {ANIMAL_COUNT,GLOBE_BOTS,NPC_COUNT,SIM_AIRCRAFT_COUNT,SIM_BOAT_COUNT,VEHICLE_COUNT,SHIP_LIVE_LABEL,fetchWeatherSky,mountCesium,WEATHER_SKY_NOT_CONNECTED_LABEL,type GlobeHandle,type LiveAircraftRecord,type WeatherSkyPaintPlan} from '../cesium-viewer';
import {loadIonToken,fetchServerIonToken} from '../ion-token';
import {getSessionToken} from '../identity/session';
import {QUALITY_MODES,loadQMode,saveQMode} from '../cesium-yahawah';
import {IonTokenField} from '../IonTokenField';
import {MapQualitySelector} from './MapQualitySelector';
import {effectiveQuality,loadMapQualityPrefs,mapQualityById} from '../map-quality-modes';
import {RealityBubblePanel} from './RealityBubblePanel';
import {builtinProfile,type BubbleProfile,type BubbleSurface} from '../reality-bubble';
/* One CesiumJS Earth every map surface: 3D/HD/Ultra, STAR team +
 * simulated NPCs, free layers, ion owner tap, STAR pill commands.
 * autoOpen (owner Dec 25: "menus/panels but no map"): entry surfaces
 * mount the FREE Earth on arrival — no OPEN tap needed. Persisted
 * ULTRA_HD/CINEMATIC_8K never auto-load Google tiles: entry clamps
 * to HD, AUTO/CLEAR/HD kept, and no token is passed until an
 * explicit tier-button/token tap on THIS surface (AUTO at low
 * altitude + token would otherwise resolve to a Google tier). */
const chip=(on:boolean):React.CSSProperties=>({fontSize:16,padding:'10px 14px',minHeight:56,borderRadius:999,fontWeight:on?800:500});
const row:React.CSSProperties={display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'};
const inp:React.CSSProperties={minHeight:56,fontSize:16,flex:1,borderRadius:999,padding:'0 16px'};
const entryTier=(t:string)=>t==='ULTRA_HD'||t==='CINEMATIC_8K'?'HD':t;
export const CesiumGlobe:React.FC<{surface:string;autoOpen?:boolean;height?:number|string}>=({surface,autoOpen,height='min(78dvh,900px)'})=>{
 const ref=useRef<HTMLDivElement>(null),g=useRef<GlobeHandle|null>(null),busy=useRef(false);
 const explicit=useRef(false),autoStarted=useRef(false);
 const [on,setOn]=useState(false),[tier,setTier]=useState(()=>autoOpen?entryTier(loadQMode()):loadQMode()),[bots,setBots]=useState(true),[anim,setAnim]=useState(true);
 const [tok,setTok]=useState(loadIonToken),[cmd,setCmd]=useState(''),[chat,setChat]=useState(false),[live,setLive]=useState(false);
 const [failed,setFailed]=useState(false);
 const [sky,setSky]=useState(WEATHER_SKY_NOT_CONNECTED_LABEL);
 const [vehicles,setVehicles]=useState('🚗✈️🚢 vehicle models SIM · live planes tap · live boats NOT_CONNECTED');
 const skyPlan=useRef<WeatherSkyPaintPlan|null>(null);
 const [msg,setMsg]=useState(autoOpen?'Loading free Earth…':'NOT_CONNECTED — tap OPEN (free)');
 /* Non-explicit autoOpen application: free tier only, no token.
  * Every other surface (and any explicit tap here) is unchanged. */
 const guarded=(t:string,tk:string):[string,string]=>autoOpen&&!explicit.current?[entryTier(t),'']:[t,tk];
 useEffect(()=>()=>{g.current?.destroy();g.current=null;},[]);
 useEffect(()=>{const f=()=>{const[gt,gtk]=guarded(loadQMode(),tok.trim());setTier(gt);if(g.current)applyTier(gt,gtk);};
  window.addEventListener('mti6-quality',f);return()=>window.removeEventListener('mti6-quality',f);},[tok,autoOpen]);
 const open=async()=>{const s=loadEarth();
  if(g.current){g.current.flyTo(s.lat,s.lng,s.altKm);return;}
  if(busy.current)return;busy.current=true;
  setOn(true);setFailed(false);
  setMsg(autoOpen&&!explicit.current?'Loading free Earth…':'Loading CesiumJS…');
  await new Promise(r=>setTimeout(r,50));
  /* CesiumJS 1.147 needs TransformStream + WebGL; without them the
   * CDN script throws uncaught. Honest NOT_CONNECTED instead —
   * flat map stays visible underneath on entry surfaces. */
  if(typeof (window as any).TransformStream==='undefined'){
   setFailed(true);setMsg('🌐 EARTH NOT_CONNECTED — this browser cannot run the 3D Earth, NO_DATA');
   busy.current=false;return;}
  try{if(ref.current)ref.current.innerHTML='';
   g.current=await mountCesium(ref.current!,s.lat,s.lng);g.current.setBots(bots);g.current.setAnimation(anim);
   const[gt,gtk]=guarded(tier,tok.trim());await applyTier(gt,gtk);
   if(skyPlan.current)g.current.setWeatherSky(skyPlan.current);
  }catch{setFailed(true);setMsg('🌐 EARTH NOT_CONNECTED — CDN unreachable, NO_DATA');}
  busy.current=false;};
 const inflight=useRef('');
 const applyTier=async(t:string,tk:string)=>{if(!g.current||inflight.current===t+tk)return;inflight.current=t+tk;
  try{const qp=loadMapQualityPrefs();
   const eff=effectiveQuality(qp.quality,{canvasWidth:ref.current?.clientWidth??window.innerWidth,
    devicePixelRatio:window.devicePixelRatio,cores:navigator.hardwareConcurrency??null,
    memoryGb:(navigator as any).deviceMemory??null},qp.controls);
   const m=await g.current.setTier(t,tk,eff.resolutionScale);setMsg(`${m} · ${eff.label}`);
   if((t==='ULTRA_HD'||t==='CINEMATIC_8K')&&!m.includes('CONNECTED'))setTier('HD');}finally{inflight.current='';}};
 const pickTier=async(t:string)=>{explicit.current=true;setTier(t);saveQMode(t);
  let tk=tok.trim();
  /* Stored preview token (Netlify, URL-restricted to Deploy
   * Preview): explicit ULTRA/CINEMATIC tap with no pasted token
   * fetches it via the owner-session gateway leg — Daniel never
   * re-pastes. Memory only; failure stays honest HD free. */
  if(!tk&&(t==='ULTRA_HD'||t==='CINEMATIC_8K')){
   setMsg('Loading stored Cesium token (preview)…');
   const r=await fetchServerIonToken(getSessionToken());
   if(r.state==='OK'){tk=r.token;setTok(tk);}
   else setMsg(r.state==='PREVIEW_ONLY'
    ?'Stored Cesium token is preview-only — HD free here'
    :'Stored Cesium token unavailable — HD free, paste box below still works');}
  await applyTier(t,tk);};
 /* Reality Bubble tap = explicit quality tap: photoreal inner
  * bubble via the same quota-guarded ULTRA path (stored preview
  * token fetched, never re-pasted), then adaptive bubble plan on
  * top. No token/quota -> honest HD free, bubble still adapts. */
 const bubbleSurface=():BubbleSurface=>/drone/i.test(surface)?'DRONE'
  :/roam|gtadwiy|game/i.test(surface)?'FREE_ROAM'
  :/crypto/i.test(surface)?'CRYPTO_WORLD'
  :/earn/i.test(surface)?'EARNINGS_WORLD'
  :/globe/i.test(surface)?'WORLD_GLOBE':'WORLD_MAP';
 const pickBubble=async(profile:BubbleProfile)=>{explicit.current=true;
  if(!g.current){setMsg(`💠 ${profile.name} saved — tap OPEN 3D GLOBE, bubble ready`);return;}
  let tk=tok.trim();
  if(!tk){const r=await fetchServerIonToken(getSessionToken());
   if(r.state==='OK'){tk=r.token;setTok(tk);}}
  setTier('ULTRA_HD');saveQMode('ULTRA_HD');
  await applyTier('ULTRA_HD',tk);
  const plan=g.current.applyBubble(profile,bubbleSurface());
  setMsg(`💠 ${plan.label} — max detail around you, adaptive 3D beyond`);};
 useEffect(()=>{if(autoOpen&&!autoStarted.current){autoStarted.current=true;void open();}},
  // eslint-disable-next-line react-hooks/exhaustive-deps
  []);
 /* Weather sky: ONE tap = ONE openweather.current gateway read
  * (free tier, One Call never used, no auto-poll). Paint only
  * if data returns; NOT_CONNECTED/NO_DATA stay labelled. */
 const weatherSky=async()=>{const s=loadEarth();setSky('🌦 SKY reading OpenWeather…');
  const r=await fetchWeatherSky(s.lat,s.lng,{sessionToken:getSessionToken()});
  const hadPaint=!!skyPlan.current;skyPlan.current=r.plan;setSky(r.label);
  if(r.plan&&!g.current)await open();
  if(g.current&&(r.plan||hadPaint)){const applied=g.current.setWeatherSky(r.plan);
   if(r.plan)setSky(`${r.label} · painted: ${applied.join('+')||'none'}`);}};
 /* Live planes: ONE tap = ONE flights.nearby gateway query
  * (adsb.lol keyless, no polling). Real positions paint as
  * realistic aircraft models with per-record LIVE/DELAYED/
  * STALE/NO_DATA truth from measured seen-age; errors show
  * none, 429 is a hard stop message. */
 const livePlanes=async()=>{const s=loadEarth();
  setVehicles('✈️ reading adsb.lol…');
  try{
   const res=await fetch('/api/mti6',{method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'flights.nearby',
     payload:{lat:s.lat,lon:s.lng,dist:25}})});
   const env=await res.json().catch(()=>null) as
    {ok?:boolean;data?:{aircraft?:unknown[]};
     error?:{code?:string}}|null;
   if(!env||!env.ok){const code=env?.error?.code??'UPSTREAM_ERROR';
    setVehicles(code==='RATE_LIMITED'
     ?'✈️ RATE_LIMITED — wait, tap again later; none shown'
     :`✈️ ERROR (${code}) — none shown`);return;}
   const records:LiveAircraftRecord[]=[];
   for(const raw of env.data?.aircraft??[]){
    if(!raw||typeof raw!=='object')continue;
    const a=raw as Record<string,unknown>;
    if(typeof a.lat!=='number'||typeof a.lon!=='number'
     ||typeof a.hex!=='string')continue;
    records.push({hex:a.hex,
     callsign:typeof a.callsign==='string'?a.callsign:'UNKNOWN',
     lat:a.lat,lon:a.lon,
     altFt:a.alt==='ground'?'ground'
      :typeof a.alt==='number'?a.alt:null,
     speedKt:typeof a.speed==='number'?a.speed:null,
     headingDeg:typeof a.heading==='number'?a.heading:null,
     seenAgeSec:typeof a.seenAgeSec==='number'?a.seenAgeSec:null,
     type:typeof a.type==='string'?a.type:null,
     reg:typeof a.reg==='string'?a.reg:null});}
   if(!g.current)await open();
   setVehicles(g.current?g.current.setLiveAircraft(records)
    :'✈️ Earth NOT_CONNECTED — aircraft not painted, NO_DATA');
  }catch{setVehicles('✈️ ERROR (NETWORK) — none shown');}};
 /* Transport markers: ONE tap = ONE flights.nearby query, then
  * the lazy globe-transport-markers consumer builds the paint
  * plan and calls setTransportMarkers (globe-marker-paint seam).
  * Double-paint: exclusive owner, last tap wins — markers clear
  * LIVE PLANES models and vice versa (cesium-viewer enforces).
  * Story surfaces refuse real transport; failed query clears
  * markers to NO_DATA instead of leaving stale paint. */
 const transportMarkers=async()=>{const s=loadEarth();
  setVehicles('🛰 reading adsb.lol for globe markers…');
  try{
   const res=await fetch('/api/mti6',{method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action:'flights.nearby',
     payload:{lat:s.lat,lon:s.lng,dist:25}})});
   const env=await res.json().catch(()=>null) as
    {ok?:boolean;data?:{aircraft?:unknown[];fetchedAt?:string;
     attribution?:string};error?:{code?:string}}|null;
   const consumer=await import('../globe-transport-markers-consumer');
   if(!env||!env.ok){const code=env?.error?.code??'UPSTREAM_ERROR';
    if(g.current){const r=await consumer.paintGlobeTransportMarkers(
     {globe:g.current,surface,records:null,nowMs:Date.now()});
     setVehicles(`🛰 ${code==='RATE_LIMITED'?'RATE_LIMITED — wait, tap again later; ':''}${r.label}`);}
    else setVehicles(`🛰 ERROR (${code}) — markers NO_DATA, none shown`);
    return;}
   const fetchedAtMs=env.data?.fetchedAt?Date.parse(env.data.fetchedAt):Date.now();
   const records=await consumer.gatewayRowsToRecords(
    env.data?.aircraft??[],fetchedAtMs);
   if(!g.current)await open();
   if(!g.current){setVehicles('🛰 Earth NOT_CONNECTED — markers not painted, NO_DATA');return;}
   const r=await consumer.paintGlobeTransportMarkers(
    {globe:g.current,surface,records,nowMs:Date.now()});
   setVehicles(`🛰 ${r.label} · ${env.data?.attribution??'adsb.lol'}`);
  }catch{setVehicles('🛰 ERROR (NETWORK) — markers NO_DATA, none shown');}};
 /* Boats: no AIS gateway leg exists yet — say so plainly, show
  * zero fake live boats. SIM boats in scene stay labelled SIM. */
 const boats=()=>{setVehicles(SHIP_LIVE_LABEL);};
 const runCmd=(raw:string)=>{const q=raw.toLowerCase();setCmd('');
  for(const t of['CINEMATIC_8K','ULTRA_HD','AUTO','CLEAR','HD'])
   if(q.includes(t==='CINEMATIC_8K'?'cinematic':t==='ULTRA_HD'?'ultra':t.toLowerCase())||(t==='CINEMATIC_8K'&&q.includes('8k')))return pickTier(t);
  if(q.includes('bubble')||q.includes('reality')){void pickBubble(builtinProfile('reality-bubble'));return;}
  if(q.includes('bot')){const v=!q.includes('off');setBots(v);g.current?.setBots(v);setMsg(`⭐ bots ${v?'ON':'OFF'}`);return;}
  if(q.includes('anim')||q.includes('wave')||q.includes('walk')){const v=!q.includes('off');setAnim(v);g.current?.setAnimation(v);setMsg(`⭐ animation ${v?'ON — bots bob, people stroll':'OFF'}`);return;}
  const P:Record<string,[number,number]>={bronx:[40.84,-73.86],miami:[25.76,-80.19],dallas:[32.78,-96.8],london:[51.51,-0.13],tokyo:[35.68,139.65]};
  const hit=Object.keys(P).find(k=>q.includes(k));
  if(hit){g.current?.flyTo(P[hit][0],P[hit][1],60);setMsg(`⭐ flying ${hit}`);return;}
  setMsg('⭐ try: bubble · auto · clear · hd · ultra · cinematic 8k · bots off · fly Miami');};
 const voice=()=>{const R=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!R){setMsg('⭐ voice NO_DATA — tap 💬 type');setChat(true);return;}
  const r=new R();setLive(true);setMsg('⭐ listening…');
  r.onresult=(e:any)=>runCmd(e.results[0][0].transcript);
  r.onerror=()=>setMsg('⭐ voice ERROR — tap 💬 type');
  r.onend=()=>setLive(false);r.start();};
 return(<article style={{position:'relative',border:'3px solid',borderRadius:14,padding:14,display:'grid',gap:10,background:'#050505',color:'#eaf6ff'}}>
  <strong style={{fontSize:21}}>🌐 CESIUMJS {surface}</strong>
  {/* Map FIRST (owner Dec 25: menus/panels but no map) — Earth
      viewport above controls so the world is the first thing seen. */}
  {(on||autoOpen)&&<div style={{height,borderRadius:12,overflow:'hidden',position:'relative',
    background:'linear-gradient(180deg,#0A2E4A,#061E33)',border:'2px solid #00B7FF'}}>
   <div ref={ref} style={{position:'absolute',inset:0}}/>
   {!on&&!failed&&<div role="status" style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',padding:20,fontSize:24,fontWeight:800,pointerEvents:'none'}}>🌐 Loading free Earth…</div>}
   {failed&&<div role="alert" style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',padding:20,fontSize:24,fontWeight:800,pointerEvents:'none'}}>🌐 EARTH NOT_CONNECTED — CDN unreachable, NO_DATA</div>}
  </div>}
  <div style={row}>
   <button style={{...chip(on||failed),...(failed&&!g.current?{minHeight:64,fontSize:20,fontWeight:800}:{})}} onClick={open}>{failed&&!g.current?'🔁 RETRY':on?'🎯 FLY':'🌐 OPEN 3D GLOBE'}</button>
   {QUALITY_MODES.map(m=><button key={m.id} aria-pressed={tier===m.id} title={m.note}
     style={{...chip(tier===m.id),minHeight:64,fontSize:17}} onClick={()=>pickTier(m.id)}>{m.label}</button>)}
   {/* 💎 QUALITY ladder + profiles (owner Dec 26): Auto/
       Standard/HD/Full HD/Ultra HD 4K/Ultra 3D/8K Ultra/
       Custom. Explicit pick here may start photoreal. */}
   <MapQualitySelector onPick={(q)=>{void pickTier(mapQualityById(q).qMode);}} />
   <button aria-pressed={bots} style={chip(bots)} onClick={()=>{setBots(!bots);g.current?.setBots(!bots);}}>🤖 BOTS {bots?'ON':'OFF'}</button>
   <button aria-pressed={anim} style={chip(anim)} onClick={()=>{setAnim(!anim);g.current?.setAnimation(!anim);}}>🎬 ANIM {anim?'ON':'OFF'}</button>
   <button style={{...chip(false),minHeight:64,fontSize:17}} onClick={weatherSky}>🌦 WEATHER SKY</button>
   <button style={{...chip(false),minHeight:64,fontSize:17}} onClick={livePlanes}>✈️ LIVE PLANES</button>
   <button style={{...chip(false),minHeight:64,fontSize:17}} onClick={transportMarkers}>🛰 TRANSPORT MARKERS</button>
   <button style={{...chip(false),minHeight:64,fontSize:17}} onClick={boats}>🚢 BOATS</button>
  </div>
  <RealityBubblePanel onPick={(p)=>void pickBubble(p)}
   onSize={(scale,profile)=>{/* Slider: live resize only —
     never reloads tier/token/Google (quota-safe). */
    if(g.current){const plan=g.current.applyBubble(profile,bubbleSurface());
     setMsg(`💠 Bubble ${Math.round(scale*100)}% · ${plan.label}`);}
    else setMsg(`💠 Bubble size ${Math.round(scale*100)}% saved — tap OPEN 3D GLOBE`);}}/>
  <div aria-live="polite" style={{fontSize:15}}>{msg} · {GLOBE_BOTS.length} bots · {NPC_COUNT} people SIM · {ANIMAL_COUNT} animals SIM · {VEHICLE_COUNT} road + {SIM_AIRCRAFT_COUNT} air + {SIM_BOAT_COUNT} water vehicle models SIM · sky/water local · NASA GIBS · © OpenStreetMap</div>
  <div aria-live="polite" style={{fontSize:15}}>{sky}</div>
  <div aria-live="polite" style={{fontSize:15}}>{vehicles}</div>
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
   if(t){explicit.current=true;setTier('ULTRA_HD');if(g.current)applyTier('ULTRA_HD',t);
    else setMsg(autoOpen?'✅ Token saved — tap RETRY, ULTRA HD ready':'✅ Token saved — tap OPEN 3D GLOBE, ULTRA HD ready');}
   else if(g.current){setTier('HD');applyTier('HD','');}}}/>
 </article>);};
