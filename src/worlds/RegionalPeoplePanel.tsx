import{useEffect,useState}from'react';
import{PLACE_KINDS2,REGIONS,RP_HONESTY,RP_PROVIDERS,airUrl,gauges,loadRp,
 newsUrl,parsePhoton,personas,ROLE_PLACES,regionById,resolveRegion,reverseUrl,saveRp,
 wxUrl,type PlaceKind2,type RpState}from'../regional-people';
import type{Place}from'../live-local-dashboard';
/* Regional people + place gauges: auto-pick city, personas,
 * scrollable clickable gauges, per-place news. Inline styles. */
const earth=()=>{try{const e=JSON.parse(localStorage.getItem('mti6_ultra_hd_earth_v1')??'null');
 return{lat:Number(e?.lat)||40.8448,lng:Number(e?.lng)||-73.8648};}catch{return{lat:40.8448,lng:-73.8648};}};
const btn={minHeight:56,borderRadius:12,padding:'10px 14px',fontWeight:800,margin:2}as const;
const bar=(v:number)=>v<40?'#00B7FF':v<70?'#32D74B':'#FFB020';
export function RegionalPeoplePanel(){
 const[s,setS]=useState<RpState>(loadRp);
 const[place,setPlace]=useState<Place|null>(null);
 const[msg,setMsg]=useState('Tap AUTO PICK (map center) or MY LOCATION.');
 const[sel,setSel]=useState(0),[gSel,setGSel]=useState(''),[rp,setRp]=useState('CITY');
 const[live,setLive]=useState<Record<string,number>>({});
 const[news,setNews]=useState<{title:string;url:string;domain:string}[]>([]);
 const[talk,setTalk]=useState(-1);
 useEffect(()=>saveRp(s),[s]);
 const region=regionById(s.regionId);
 const placeName=place?[place.name,place.admin1,place.country].filter(Boolean).join(', '):region.label;
 const apply=(p:Place|null,how:string)=>{
  if(!p){setMsg('NO_DATA — pick a region below.');return;}
  const r=resolveRegion(p);setPlace(p);
  if(r)setS(v=>({...v,regionId:r.id}));
  setMsg(`${how}: ${[p.name,p.admin1,p.country].filter(Boolean).join(', ')} → ${r?r.label:'region NO_DATA, pick below'}`);};
 const reverse=async(lat:number,lon:number,how:string)=>{
  setMsg('Resolving (Photon)…');
  try{const r=await fetch(reverseUrl(lat,lon));
   if(!r.ok)throw new Error(String(r.status));
   apply(parsePhoton(await r.json()),how);}
  catch{setMsg('NO_DATA — lookup failed. Pick below.');}};
 const autoPick=()=>{const e=earth();reverse(e.lat,e.lng,'Map center');};
 const myLoc=()=>{if(!navigator.geolocation){setMsg('NO_DATA — no geolocation on this device.');return;}
  navigator.geolocation.getCurrentPosition(
   p=>reverse(p.coords.latitude,p.coords.longitude,'Your city'),
   ()=>setMsg('Location off — manual pick works.'),
   {timeout:10000});};
 const fetchLive=async()=>{
  const lat=place?.lat??earth().lat,lon=place?.lon??earth().lng;
  const out:Record<string,number>={};let ok=0;
  try{const w=await(await fetch(wxUrl(lat,lon))).json();
   const t=w?.current?.temperature_2m,wind=w?.current?.wind_speed_10m;
   if(typeof t==='number'){out.wx=Math.max(0,100-Math.abs(t-22)*3);ok++;}
   if(typeof wind==='number'){out.wind=Math.min(100,wind*2);out.waves=Math.min(100,wind*1.5);}}catch{}
  try{const a=await(await fetch(airUrl(lat,lon))).json();
   const q=a?.current?.us_aqi;
   if(typeof q==='number'){out.air=Math.max(0,100-q/2);ok++;}}catch{}
  try{const n=await(await fetch(newsUrl(placeName))).json();
   const arts=(n?.articles??[]).slice(0,12);
   setNews(arts.map((x:any)=>({title:x.title,url:x.url,domain:x.domain})));
   if(arts.length){out.buzz=Math.min(100,arts.length*9);ok++;}}catch{}
  setLive(out);
  setMsg(ok?`LIVE gauges updated ${new Date().toLocaleTimeString()} — Open-Meteo + GDELT (${placeName}).`
   :'NO_DATA — live providers did not answer. Simulated gauges still shown, labelled.');};
 const speak=(i:number)=>{const p=personas(s.regionId,6,s.seedBase,rp)[i];
  try{const u=new SpeechSynthesisUtterance(p.greeting);u.lang=p.lang;
   u.pitch=p.pitch;u.rate=p.rate;
   const v=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(p.lang.toLowerCase()));
   if(v)u.voice=v;setTalk(i);u.onend=()=>setTalk(-1);u.onerror=()=>setTalk(-1);speechSynthesis.speak(u);
   setMsg(v?`Speaking ${p.lang} device voice.`:`NO_DATA: no ${p.lang} device voice — default voice, accent never faked.`);}
  catch{setMsg('NO_DATA — speech not available here.');}};
 const gs=gauges(placeName,s.kind,live);
 const folks=personas(s.regionId,6,s.seedBase,rp);
 return(<section aria-label="Regional people and place gauges"
  style={{marginTop:16,border:'1px solid #8B5CFF',borderRadius:16,padding:12}}>
  <h4>🧑🏾‍🤝‍🧑🏽 Regional People + Place Gauges — {placeName}</h4>
  <p>{RP_HONESTY}</p>
  <div>
   <button style={{...btn,minHeight:64,fontSize:17}} onClick={autoPick}>📍 AUTO PICK CITY (map)</button>
   <button style={{...btn,minHeight:64,fontSize:17}} onClick={myLoc}>🧭 MY LOCATION</button>
   <button style={btn} aria-pressed={s.showGauges}
    onClick={()=>setS(v=>({...v,showGauges:!v.showGauges}))}>
    📊 GAUGES {s.showGauges?'ON':'OFF'}</button>
   <button style={btn} onClick={fetchLive}>📰 LIVE NEWS + WEATHER</button>
  </div>
  <p aria-live="polite">{msg}</p>
  <div role="tablist" aria-label="Place kind">
   {PLACE_KINDS2.map(k=><button key={k} role="tab" aria-selected={s.kind===k}
    style={btn} onClick={()=>setS(v=>({...v,kind:k as PlaceKind2}))}>{k}</button>)}
  </div>
  {s.showGauges&&<div style={{maxHeight:340,overflowY:'auto',paddingRight:4}}
   aria-label="Scrollable place gauges">
   {gs.map(g=><button key={g.id} onClick={()=>setGSel(g.id)}
    style={{display:'block',width:'100%',textAlign:'left',background:'none',
     border:'none',color:'inherit',cursor:'pointer',padding:'6px 0',minHeight:56}}>
    <strong>{g.icon} {g.label}: {g.value==null?'NO_DATA':`${g.value}/100`} [{g.truth}]</strong>
    <span> {g.low} → {g.high}</span>
    <div role="meter" aria-label={`${g.label} gauge ${g.truth}`}
     aria-valuenow={g.value??undefined} aria-valuemin={0} aria-valuemax={100}
     style={{height:18,borderRadius:9,background:'#1f2937',overflow:'hidden'}}>
     {g.value!=null&&<div style={{width:`${g.value}%`,height:'100%',background:bar(g.value)}}/>}
    </div>
    {gSel===g.id&&<span>{g.truth==='LIVE'?'Live, fetched on your tap.'
     :g.truth==='SIMULATED'?'Game gauge — switches by place/kind.'
     :'Tap LIVE NEWS + WEATHER.'}</span>}
   </button>)}
  </div>}
  <h5>People + roles here — {region.label} ({rp}, SIMULATED)</h5>
  <div aria-label="Role place">{ROLE_PLACES.map(k=><button key={k} style={btn}
    aria-pressed={rp===k} onClick={()=>setRp(k)}>{k}</button>)}</div>
  <div>{REGIONS.map(r=><button key={r.id} style={btn}
    aria-pressed={s.regionId===r.id}
    onClick={()=>{setS(v=>({...v,regionId:r.id}));setPlace(null);}}>{r.label}</button>)}
   <button style={btn} onClick={()=>setS(v=>({...v,seedBase:v.seedBase+100}))}>
    🎲 NEW PEOPLE</button></div>
  <div style={{display:'grid',gap:8}}>
   <style>{`@keyframes rp-bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-4px) rotate(2deg)}}
    @keyframes rp-wave{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(22deg)}}
    .rp-anim{display:inline-block;animation:rp-bob 1.1s ease-in-out infinite}
    .rp-talk{display:inline-block;animation:rp-wave .45s ease-in-out infinite}
    @media (prefers-reduced-motion:reduce){.rp-anim,.rp-talk{animation:none}}`}</style>
   {folks.map((p,i)=><button key={p.seed} onClick={()=>setSel(i)}
    style={{...btn,textAlign:'left',minHeight:64}}>
    <span className={talk===i?'rp-talk':'rp-anim'} style={{animationDelay:`${i*0.13}s`}}>{talk===i?'👋':'🚶'}</span>
    {' '}👤 {p.role} · {p.personality} · {p.fashion} · {p.hair} · {p.walk}
    {sel===i&&<span style={{display:'block',fontWeight:500}}>
     Talk: {p.talk} · Car: {p.car} · Phone: {p.phone} · “{p.greeting}”
     <span role="button" tabIndex={0} style={{display:'inline-block',marginLeft:8,
       padding:'10px 14px',borderRadius:999,background:'#8B5CFF',color:'#fff'}}
       onClick={e=>{e.stopPropagation();speak(i);}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();speak(i);}}}>🔊 HEAR GREETING</span>
    </span>}
   </button>)}
  </div>
  <h5>News + data for {placeName}</h5>
  {news.length?news.map((n,i)=><p key={i}>📰 <a href={n.url} target="_blank"
    rel="noreferrer">{n.title}</a> <small>({n.domain}, GDELT)</small></p>)
   :<p>NO_DATA — tap LIVE NEWS + WEATHER.</p>}
  <div style={{maxHeight:220,overflowY:'auto'}} aria-label="Providers">
   {RP_PROVIDERS.map(p=><p key={p.label} style={{margin:'4px 0'}}>
    {p.label} — <strong>{p.truth}</strong> · {p.use}</p>)}
  </div>
 </section>);}
