import React,{useState} from 'react';
import {SHOPS,VEHICLES,DAMAGE_EVENTS,GAME_EFFECTS,loadState,saveState,applyDamage,heal,buy,type GameState} from '../freeroam-health';
import {FINANCE_PLACES,ATM_PUBLIC_SOURCE} from '../freeroam-finance';
import {StoreOrderingPanel} from './StoreOrderingPanel';
import {ForSalePanel} from './ForSalePanel';
import {MarketplacePanel} from './MarketplacePanel';
import {PlaceEarningsPanel} from './PlaceEarningsPanel';
import {PlaceMoneyLine} from './PlaceMoneyLine';
import type {EarningField} from '../place-earnings';
const storage=():Storage|null=>{try{return window.localStorage;}catch{return null;}};
const btn:React.CSSProperties={minHeight:56,borderRadius:12,border:'1px solid #155e75',background:'#001a33',color:'#e0f2fe',fontWeight:700,padding:'10px 14px',cursor:'pointer'};
export function FreeRoamHealthPanel({character}:{character:string}){
 const [place,setPlace]=useState<string|null>(null);
 const [s,setS]=useState<GameState>(()=>loadState(storage()));
 const upd=(n:GameState)=>{setS(n);saveState(storage(),n);};
 const color=s.health>50?'#32D74B':s.health>25?'#FFB020':'#ff453a';
 return <section aria-label="Health shops vehicles" style={{marginTop:18,borderTop:'1px solid #155e75',paddingTop:14}}>
  <h5 style={{fontWeight:900,fontSize:17}}>❤️ {character} health {s.health}/100 · 🪙 {s.coins} coins · 🌿 herbs {s.herbs}</h5>
  <div role="progressbar" aria-valuenow={s.health} aria-valuemin={0} aria-valuemax={100} aria-label="Health bar" style={{height:22,borderRadius:11,background:'#111827',border:'1px solid #155e75',overflow:'hidden',margin:'8px 0'}}>
   <div style={{height:'100%',width:`${s.health}%`,background:color,transition:'width .4s'}}/></div>
  {s.health===0&&<p style={{color:'#ff453a',fontWeight:800}}>Knocked out — hospital heals free.</p>}
  <div style={{display:'flex',flexWrap:'wrap',gap:8}}>
   <button type="button" style={btn} onClick={()=>upd(heal(s,'hospital'))}>🏥 Hospital heal (40)</button>
   <button type="button" style={btn} onClick={()=>upd(heal(s,'home'))}>🏠 Rest home (+30)</button>
   <button type="button" style={btn} onClick={()=>upd(heal(s,'herbs'))}>🌿 Take herbs (+25)</button>
  </div>
  <h5 style={{marginTop:16,fontWeight:800}}>🚗🛩️⛵ Vehicles — condition / repair</h5>
  {VEHICLES.map(v=><div key={v.id} style={{marginTop:8}}><span>{v.icon} {v.label} {s.vehicles[v.kind]}% · fix at {v.repairPlace}</span>
   <div style={{height:14,borderRadius:7,background:'#111827',overflow:'hidden'}}><div style={{height:'100%',width:`${s.vehicles[v.kind]}%`,background:s.vehicles[v.kind]>50?'#00B7FF':'#FFB020'}}/></div></div>)}
  <h5 style={{marginTop:16,fontWeight:800}}>🏪 Shops (game coins only)</h5>
  {SHOPS.map(shop=><div key={shop.id} style={{marginTop:10}}><strong>{shop.label}</strong><PlaceMoneyLine place={shop.id}/>
   <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:6}}>{shop.items.map(i=>
    <button key={i.id} type="button" style={btn} onClick={()=>upd(buy(s,i.id))}>{i.icon} {i.label} · {i.price}🪙<span style={{display:'block',fontSize:12,fontWeight:400}}>{i.note}</span></button>)}</div></div>)}
  <h5 style={{marginTop:16,fontWeight:800}}>⚠️ Damage events (simulation)</h5>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:6}}>{DAMAGE_EVENTS.map(e=>
   <button key={e.id} type="button" style={btn} onClick={()=>upd(applyDamage(s,e.id))}>{e.label} {e.health}</button>)}</div>
  {s.log.map((l,i)=><p key={i} style={{fontSize:13,color:'#fcd34d',marginTop:6}}>▸ {l}</p>)}
  <h5 style={{marginTop:16,fontWeight:800}}>✨ All effects — dive · health · crash · weapons · sky · waters</h5>
  {GAME_EFFECTS.map(([n,d])=><p key={n} style={{fontSize:14,marginTop:6}}><strong>{n}:</strong> {d}</p>)}
  <h5 style={{marginTop:16,fontWeight:800}}>🏦 Walk in — DEX / stock / bank / crypto ATM / earning</h5>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:6}}>{FINANCE_PLACES.map(f=>
   <button key={f.id} type="button" style={btn} aria-expanded={place===f.id} onClick={()=>setPlace(place===f.id?null:f.id)}>{f.icon} Enter {f.label}<PlaceMoneyLine place={f.id}/></button>)}</div>
  {FINANCE_PLACES.filter(f=>f.id===place).map(f=><div key={f.id} style={{marginTop:10,border:'1px solid #155e75',borderRadius:12,padding:12}}>
   <strong>{f.icon} Inside {f.label} — {f.state}</strong><p style={{fontSize:14}}>{f.view}</p>
   {f.id==='crypto-atm'&&<p style={{fontSize:13,color:'#fcd34d'}}>{ATM_PUBLIC_SOURCE.source}: {ATM_PUBLIC_SOURCE.state} — {ATM_PUBLIC_SOURCE.note}</p>}
   <PlaceEarningsPanel field={f.id as EarningField}/>
  </div>)}
  <StoreOrderingPanel/><ForSalePanel/><MarketplacePanel/>
  <p style={{fontSize:12,color:'#94a3b8'}}>Game simulation, conceptual. Coins are in-game only, no real money.</p>
 </section>;}
