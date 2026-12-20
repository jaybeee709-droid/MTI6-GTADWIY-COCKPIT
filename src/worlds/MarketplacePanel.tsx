import React,{useState} from 'react';
import {MARKET_CATEGORIES,loadDrafts,saveDrafts,prepareDraft,type MarketMode,type MarketDraft} from '../marketplace';
import {PlaceMoneyLine} from './PlaceMoneyLine';
import {PlaceEarningsPanel} from './PlaceEarningsPanel';
const storage=():Storage|null=>{try{return window.localStorage;}catch{return null;}};
const btn:React.CSSProperties={minHeight:56,borderRadius:12,border:'1px solid #155e75',background:'#001a33',color:'#e0f2fe',fontWeight:700,padding:'10px 14px',cursor:'pointer',textDecoration:'none',display:'inline-flex',alignItems:'center'};
const MODES:{id:MarketMode;label:string}[]=[{id:'buy',label:'🛒 Buy'},{id:'sell',label:'🏷️ Sell'},{id:'rent-out',label:'🔑 Rent out'},{id:'rent',label:'📅 Rent'}];
export function MarketplacePanel(){
 const [cat,setCat]=useState<string|null>(null);
 const [mode,setMode]=useState<MarketMode>('buy');
 const [title,setTitle]=useState('');
 const [drafts,setDrafts]=useState<MarketDraft[]>(()=>loadDrafts(storage()));
 const c=MARKET_CATEGORIES.find(x=>x.id===cat);
 return <section aria-label="Marketplace buy sell rent" style={{marginTop:18,borderTop:'1px solid #155e75',paddingTop:14}}>
  <h5 style={{fontWeight:900,fontSize:17}}>🏪 Marketplace — buy · sell · rent out · rent</h5>
  <p style={{fontSize:13,color:'#cbd5e1'}}>Houses, businesses, vehicles, equipment &amp; more. MTI6 prepares; you approve and act on the official site.</p>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>{MARKET_CATEGORIES.map(x=>
   <button key={x.id} type="button" style={btn} aria-expanded={cat===x.id} onClick={()=>setCat(cat===x.id?null:x.id)}>
    {x.icon} {x.label}<PlaceMoneyLine place={x.id==='houses'?'house':x.id==='businesses'?'business':'retail'}/></button>)}</div>
  {c&&<div style={{marginTop:12,border:'1px solid #155e75',borderRadius:12,padding:12}}>
   <strong>{c.icon} {c.label} — {c.state}</strong><p style={{fontSize:14}}>{c.note}</p>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>{MODES.map(m=>
    <button key={m.id} type="button" style={btn} aria-pressed={mode===m.id} onClick={()=>setMode(m.id)}>{m.label}</button>)}</div>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
    <input aria-label={`${mode} ${c.label} title`} value={title} onChange={e=>setTitle(e.target.value)}
     placeholder={`What to ${mode}…`} style={{flex:1,minWidth:180,minHeight:56,borderRadius:12,padding:'0 14px',fontSize:16,background:'#000',color:'#fff',border:'1px solid #155e75'}}/>
    <button type="button" style={btn} onClick={()=>{const d=prepareDraft(c.id,mode,title);if(!d)return;
     const n=[d,...drafts];setDrafts(n);saveDrafts(storage(),n);setTitle('');}}>🧾 Prepare (owner approves)</button>
   </div>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>{c.official.map(o=>
    <a key={o.url} style={btn} href={o.url} target="_blank" rel="noreferrer">{o.name} official ↗</a>)}</div>
   <PlaceEarningsPanel field="retail"/>
  </div>}
  {drafts.slice(0,5).map(d=><p key={d.id} style={{fontSize:13,color:'#fcd34d',marginTop:6}}>
   ▸ {d.mode} · {d.title} — {d.state}, price {d.price}. {d.note}</p>)}
 </section>;}
