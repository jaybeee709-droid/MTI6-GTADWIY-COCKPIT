import React,{useState} from 'react';
import {FOR_SALE_SOURCES,FOR_SALE_MAP} from '../for-sale-listings';
import {PlaceEarningsPanel} from './PlaceEarningsPanel';
import {PlaceMoneyLine} from './PlaceMoneyLine';
const btn:React.CSSProperties={minHeight:56,borderRadius:12,border:'1px solid #155e75',background:'#001a33',color:'#e0f2fe',fontWeight:700,padding:'10px 14px',cursor:'pointer',textDecoration:'none',display:'inline-flex',alignItems:'center'};
export function ForSalePanel(){
 const [kind,setKind]=useState<'house'|'business'>('house');
 return <section aria-label="Houses and businesses for sale" style={{marginTop:18,borderTop:'1px solid #155e75',paddingTop:14}}>
  <h5 style={{fontWeight:900,fontSize:17}}>🏠💼 For sale on the map — houses &amp; businesses</h5>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
   <button type="button" style={btn} aria-pressed={kind==='house'} onClick={()=>setKind('house')}>🏠 Houses for sale</button>
   <button type="button" style={btn} aria-pressed={kind==='business'} onClick={()=>setKind('business')}>💼 Businesses for sale</button>
  </div>
  <p style={{fontSize:13,color:'#fcd34d',marginTop:8}}>Map pins: {kind==='house'?FOR_SALE_MAP.houses:FOR_SALE_MAP.businesses} — {FOR_SALE_MAP.note}</p>
  <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
   {FOR_SALE_SOURCES.filter(s=>s.kind===kind).map(s=>
    <a key={s.id} style={btn} href={s.officialUrl} target="_blank" rel="noreferrer">
     {s.icon} {s.label} official listings ↗<span style={{display:'block',fontSize:11,fontWeight:400}}>{s.note} {s.state}</span><PlaceMoneyLine place={s.kind}/></a>)}
  </div>
  <PlaceEarningsPanel field="general"/>
 </section>;}
