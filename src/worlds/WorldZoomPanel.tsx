import React,{useMemo,useState} from 'react';
import {CLICK_TARGETS,POLICE_TIP_LINK,WORLD_ZOOM_KINDS,WORLD_ZOOM_RULES,describeOnClick,worldZoomCoverage,zoomLayersFor,zoomVerdict,type ClickTargetKind,type ZoomKind} from '../world-zoom';
/** World Zoom: every city/town/street/building/boat/nature.
 * Public/authorized only; NO_DATA/GAP honest; no people tracking. */
const chip=(on:boolean):React.CSSProperties=>({fontSize:18,padding:'12px 16px',minHeight:56,
 borderRadius:999,border:'2px solid currentColor',fontWeight:on?800:500,cursor:'pointer'});
export const WorldZoomPanel:React.FC=()=>{
 const [kind,setKind]=useState<ZoomKind|'ALL'>('ALL');
 const [query,setQuery]=useState('');
 const [clicked,setClicked]=useState<ClickTargetKind|null>(null);
 const cov=worldZoomCoverage();
 const list=useMemo(()=>zoomLayersFor({kind,query}),[kind,query]);
 const verdict=useMemo(()=>zoomVerdict(query,kind==='ALL'?undefined:kind),[query,kind]);
 const say=()=>{try{window.speechSynthesis.speak(new SpeechSynthesisUtterance(
  `World zoom. ${cov.layers} public layers for cities, towns, streets, buildings, boats and nature. Showing ${list.length}. ${verdict.note} No private tracking, no face recognition. Crime reports go to official police tips only.`));}catch{/* optional */}};
 return(<section aria-label="World zoom" style={{display:'grid',gap:12}}>
  <h3 style={{fontSize:26,margin:0}}>🔎 WORLD ZOOM — EVERY PLACE, PUBLIC ONLY</h3>
  <p style={{fontSize:19,margin:0}}>Zoom any city, town, street, building, boat, stream, hill, mountain,
   forest, swamp, river, lake or bridge: names, real photos, public live feeds, news and
   invest signals where evidence exists. Missing = NO_DATA/GAP — never fake, never private.</p>
  <p style={{fontSize:17,margin:0}}>{cov.layers} layers · {cov.kinds} kinds · LIVE from registry: 0 ·
   people tracking {cov.peopleTracking} · face ID {cov.faceId}</p>
  <button type="button" onClick={say} style={{fontSize:20,padding:14,minHeight:56}}>🔊 READ TO ME</button>
  <label style={{fontSize:19,display:'grid',gap:6}}>Search a place or layer
   <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. Bronx, river, boat, mountain, news"
    style={{fontSize:20,padding:14,minHeight:56,borderRadius:12}}/></label>
  <div role="group" aria-label="Zoom kind" style={{display:'flex',flexWrap:'wrap',gap:8}}>
   {(['ALL',...WORLD_ZOOM_KINDS] as const).map(k=>(
    <button key={k} type="button" aria-pressed={kind===k} style={chip(kind===k)} onClick={()=>setKind(k)}>{k}</button>))}
  </div>
  <article aria-live="polite" style={{border:'3px solid currentColor',borderRadius:14,padding:14}}>
   <strong style={{fontSize:22}}>VERDICT — {verdict.truth} · showing {list.length} of {cov.layers}</strong>
   <div style={{fontSize:18}}>{verdict.note}</div>
  </article>

  <article aria-label="Click description" style={{border:'3px solid currentColor',borderRadius:14,padding:14,display:'grid',gap:10}}>
   <strong style={{fontSize:22}}>👆 CLICK A PERSON, CAR OR THING IN THE INFO / VIDEO</strong>
   <div style={{fontSize:18}}>Description shows only after you click. Person = clothing colors only. Car/thing = color + type only.</div>
   <div role="group" aria-label="Click target" style={{display:'flex',flexWrap:'wrap',gap:8}}>
    {CLICK_TARGETS.map(t=>(
     <button key={t.kind} type="button" aria-pressed={clicked===t.kind} style={chip(clicked===t.kind)}
      onClick={()=>setClicked(clicked===t.kind?null:t.kind)}>{t.label} — {t.fields}</button>))}
   </div>
   {clicked&&(()=>{const d=describeOnClick(clicked,true);return d?(
    <div aria-live="polite" style={{fontSize:19}}>
     <strong>{d.kind} description — {d.truth}</strong>
     <div>{d.kind==='PERSON'
       ?`Clothing colors: ${d.clothingColors?.join(', ')||'NO_DATA'}`
       :`Color: ${d.colors?.join(', ')||'NO_DATA'} · Type: ${d.itemType||'NO_DATA'}`}</div>
     <div>{d.note}</div>
    </div>):null;})()}
  </article>
  {list.map(x=>(<article key={x.id} style={{border:'2px solid currentColor',borderRadius:14,padding:14}}>
   <strong style={{fontSize:22}}>{x.label} — {x.truth}</strong>
   <div style={{fontSize:18}}>{x.kinds.join(' · ')}</div>
   <div style={{fontSize:17}}>{x.coverage}</div>
   <div style={{fontSize:16}}>Source: {x.source}. {x.endpoint}. Licence: {x.licence}. Credit: {x.attribution}. Limit: {x.rateLimit}.</div>
   <div style={{fontSize:17}}>💰 {x.investNote}</div>
  </article>))}
  <article style={{border:'3px dashed currentColor',borderRadius:14,padding:14}}>
   <strong style={{fontSize:22}}>🚔 SAW A CRIME?</strong>
   <div style={{fontSize:18}}>{POLICE_TIP_LINK.note}</div>
   <a href={POLICE_TIP_LINK.url} target="_blank" rel="noreferrer"
    style={{fontSize:20,display:'inline-block',padding:14,minHeight:56}}>{POLICE_TIP_LINK.label}</a>
  </article>
  <p style={{fontSize:16,margin:0}}>{WORLD_ZOOM_RULES.join(' · ')}</p>
 </section>);};
export default WorldZoomPanel;
