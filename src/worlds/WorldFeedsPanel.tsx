import React, { useMemo, useState } from 'react';
import { HOOKUP_ACCESS, HOOKUP_CATS, HOOKUP_RULES, HOOKUP_STATUS, HOOKUP_TYPES, hookupCounts, hookupsFor, type HookupCat } from '../provider-hookups';
import { WORLD_FEED_GAPS, WORLD_FEED_KINDS, WORLD_FEED_RULES, WORLD_FEED_TRUTHS,
  feedProvidersFor, placeFeedVerdict, worldFeedUnlockQueue, worldFeedsCoverage, worldFeedsDepth,
  type FeedPlaceKind, type FeedTruth } from '../world-feeds-registry';
/** World feeds depth: search/filter/verdict/unlock queue.
 * Public/authorized only. Registry renders 0 frames alone;
 * NO_FEED/GAP/BLOCKED/LINK_OUT stay honest, never fake. */
const chip=(on:boolean):React.CSSProperties=>({fontSize:18,padding:'12px 16px',minHeight:52,
 borderRadius:999,border:'2px solid currentColor',fontWeight:on?800:500,cursor:'pointer'});
export const WorldFeedsPanel: React.FC = () => {
  const [kind,setKind]=useState<FeedPlaceKind|'ALL'>('ALL');
  const [truth,setTruth]=useState<FeedTruth|'ALL'>('ALL');
  const [query,setQuery]=useState('');
  const [cat,setCat]=useState<HookupCat|'ALL'>('ALL');
  const hookups=useMemo(()=>hookupsFor(cat,query),[cat,query]);
  const hCounts=hookupCounts();
  const cov=worldFeedsCoverage(), depth=worldFeedsDepth();
  const list=useMemo(()=>feedProvidersFor({kind,truth,query}),[kind,truth,query]);
  const verdict=useMemo(()=>placeFeedVerdict(query,kind==='ALL'?undefined:kind),[query,kind]);
  const queue=worldFeedUnlockQueue();
  const say=()=>{try{window.speechSynthesis.speak(new SpeechSynthesisUtterance(
    `World feeds. ${cov.providers} public providers, NYC first. Showing ${list.length}. ${verdict.note} No private cameras, no face recognition, no tracking.`));}catch{/* optional */}};
  return (
    <section aria-label="World feeds" style={{display:'grid',gap:12}}>
      <h3 style={{fontSize:26,margin:0}}>🌍 WORLD FEEDS — PUBLIC ONLY</h3>
      <p style={{fontSize:19,margin:0}}>Every city, town, park, street and waterway. NYC first, then world.
        NO FEED means no verified public camera there yet — never fake. This registry alone shows 0 frames;
        a frame needs source + timestamp + credit.</p>
      <p style={{fontSize:17,margin:0}}>{cov.providers} providers · {cov.blocked} BLOCKED · {cov.gaps} gap rules ·
        {' '}{depth.gatewayNamed} gateway-named · {depth.unlockQueue} in unlock queue · LIVE from registry: 0</p>
      <button type="button" onClick={say} style={{fontSize:20,padding:14,minHeight:56}}>🔊 READ TO ME</button>
      <label style={{fontSize:19,display:'grid',gap:6}}>Search a place or provider
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. NYC, park, Windy, waterway"
          style={{fontSize:20,padding:14,minHeight:56,borderRadius:12}} /></label>
      <div role="group" aria-label="Place kind" style={{display:'flex',flexWrap:'wrap',gap:8}}>
        {(['ALL',...WORLD_FEED_KINDS] as const).map(k=>(
          <button key={k} type="button" aria-pressed={kind===k} style={chip(kind===k)} onClick={()=>setKind(k)}>{k}</button>))}
      </div>
      <div role="group" aria-label="Truth label" style={{display:'flex',flexWrap:'wrap',gap:8}}>
        {(['ALL',...WORLD_FEED_TRUTHS.filter(t=>depth.byTruth[t])] as const).map(t=>(
          <button key={t} type="button" aria-pressed={truth===t} style={chip(truth===t)} onClick={()=>setTruth(t)}>
            {t}{t!=='ALL'?` (${depth.byTruth[t]})`:''}</button>))}
      </div>
      <article aria-live="polite" style={{border:'3px solid currentColor',borderRadius:14,padding:14}}>
        <strong style={{fontSize:22}}>VERDICT — {list.length?verdict.truth:'NO_FEED'} · showing {list.length} of {cov.providers}</strong>
        <div style={{fontSize:18}}>{list.length?verdict.note:'NO_FEED: nothing verified matches. The place stays pictureless — never a private or fake camera.'}</div>
      </article>
      {list.map(f=>(
        <article key={f.id} style={{border:'2px solid currentColor',borderRadius:14,padding:14}}>
          <strong style={{fontSize:22}}>{f.label} — {f.truth}</strong>
          <div style={{fontSize:18}}>{f.region} · {f.kinds.join(' · ')}{f.gatewayAction?` · gateway ${f.gatewayAction}`:''}</div>
          <div style={{fontSize:17}}>{f.coverageNote}</div>
          <div style={{fontSize:16}}>Source: {f.source}. Credit: {f.attribution}. {f.termsNote}</div>
        </article>))}
      <h4 style={{fontSize:22,margin:0}}>🔓 UNLOCK QUEUE — NEXT STEPS, IN ORDER</h4>
      {queue.slice(0,6).map((q,i)=>(
        <article key={q.id} style={{border:'2px dashed currentColor',borderRadius:14,padding:12}}>
          <strong style={{fontSize:19}}>{i+1}. {q.label} — {q.truth}</strong>
          <div style={{fontSize:17}}>{q.next}</div>
        </article>))}
      {WORLD_FEED_GAPS.map(g=>(
        <article key={g.id} style={{border:'2px dashed currentColor',borderRadius:14,padding:14}}>
          <strong style={{fontSize:22}}>{g.label} — {g.truth}</strong>
          <div style={{fontSize:17}}>{g.reason}</div>
        </article>))}
      <h4 style={{fontSize:24,margin:0}}>🔌 PROVIDER HOOKUPS — SATELLITE · WIRELESS · RPC · HTTPS · CAMERAS · TRAFFIC</h4>
      <p style={{fontSize:17,margin:0}}>{HOOKUP_CATS.map(c=>`${c} ${hCounts[c]}`).join(' · ')} — separate counts, never summed.
        Hookup types: {HOOKUP_TYPES.join(' · ')}.</p>
      <div role="group" aria-label="Provider category" style={{display:'flex',flexWrap:'wrap',gap:8}}>
        {(['ALL',...HOOKUP_CATS] as const).map(c=>(
          <button key={c} type="button" aria-pressed={cat===c} style={chip(cat===c)} onClick={()=>setCat(c)}>{c}{c!=='ALL'?` ${hCounts[c]}`:''}</button>))}
      </div>
      {hookups.map(h=>(
        <article key={h.cat+h.name} style={{border:'2px solid currentColor',borderRadius:14,padding:14}}>
          <strong style={{fontSize:21}}>{h.name} — {HOOKUP_STATUS[h.status]}</strong>
          <div style={{fontSize:18}}>{h.cat} · {h.hookup} · {HOOKUP_ACCESS[h.access]}</div>
          <div style={{fontSize:17}}>{h.note}</div>
        </article>))}
      <p style={{fontSize:16,margin:0}}>{HOOKUP_RULES.join(' · ')}</p>
      <p style={{fontSize:16,margin:0}}>{WORLD_FEED_RULES.join(' · ')}</p>
    </section>
  );
};
export default WorldFeedsPanel;
