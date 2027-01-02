import React,{Suspense,lazy,useState} from 'react';
/* Commerce merchant seams (Lane B cycle3): lazy — loads only
 * when a store detail opens; catalog/delivery/fees NO_DATA,
 * official-link fallback, payment DISABLED, simulation never buys. */
const CommerceSeamsPanel=lazy(()=>import('../CommerceSeamsPanel'));
import {REAL_STORES,loadCart,saveCart,addToCart,prepareOrder,type CartItem} from '../store-ordering';
import {PlaceEarningsPanel} from './PlaceEarningsPanel';
import {PlaceMoneyLine} from './PlaceMoneyLine';
import type {EarningField} from '../place-earnings';
const fieldFor=(k:string):EarningField=>k.includes('Pharmacy')?'pharmacy':k.includes('Food')?'food':k.includes('Grocer')?'grocery':'retail';
const storage=():Storage|null=>{try{return window.localStorage;}catch{return null;}};
const btn:React.CSSProperties={minHeight:56,borderRadius:12,border:'1px solid #155e75',background:'#001a33',color:'#e0f2fe',fontWeight:700,padding:'10px 14px',cursor:'pointer',textDecoration:'none',display:'inline-flex',alignItems:'center'};
export function StoreOrderingPanel(){
 const [inside,setInside]=useState<string|null>(null);
 const [item,setItem]=useState('');
 const [cart,setCart]=useState<CartItem[]>(()=>loadCart(storage()));
 const [prepared,setPrepared]=useState<string|null>(null);
 const upd=(c:CartItem[])=>{setCart(c);saveCart(storage(),c);};
 const store=REAL_STORES.find(s=>s.id===inside);
 const order=store?prepareOrder(cart,store.id):null;
 return <section aria-label="Real store ordering" style={{marginTop:18,borderTop:'1px solid #155e75',paddingTop:14}}>
  <h5 style={{fontWeight:900,fontSize:17}}>🛍️ Real stores on the map — enter &amp; order if they deliver</h5>
  <p style={{fontSize:13,color:'#cbd5e1'}}>MTI6 prepares your cart. You approve and pay on the store&apos;s official site. Delivery status: NOT_CONNECTED until confirmed there.</p>
  <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>{REAL_STORES.map(s=>
   <button key={s.id} type="button" style={btn} aria-expanded={inside===s.id} onClick={()=>{setInside(inside===s.id?null:s.id);setPrepared(null);}}>
    {s.icon} Enter {s.label}<span style={{display:'block',fontSize:11,fontWeight:400}}>{s.kind} · {s.state}</span><PlaceMoneyLine place={fieldFor(s.kind)}/></button>)}</div>
  {store&&order&&<div style={{marginTop:12,border:'1px solid #155e75',borderRadius:12,padding:12}}>
   <strong>{store.icon} Inside {store.label} — delivery: check official site</strong>
   <p style={{fontSize:14}}>{store.note}</p>
   <PlaceEarningsPanel field={fieldFor(store.kind)}/>
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
    <input aria-label={`Item to order from ${store.label}`} value={item} onChange={e=>setItem(e.target.value)}
     placeholder="Item name…" style={{flex:1,minWidth:180,minHeight:56,borderRadius:12,padding:'0 14px',fontSize:16,background:'#000',color:'#fff',border:'1px solid #155e75'}}/>
    <button type="button" style={btn} onClick={()=>{upd(addToCart(cart,store.id,item));setItem('');}}>➕ Add to cart (prepare)</button>
   </div>
   {order.items.length===0?<p style={{fontSize:13,color:'#94a3b8',marginTop:8}}>Cart empty — NO_DATA total, never $0.</p>:
    <ul style={{marginTop:8}}>{order.items.map(i=><li key={i.id}>{i.qty} × {i.label}
     <button type="button" aria-label={`Remove ${i.label}`} style={{...btn,minHeight:56,marginLeft:8}} onClick={()=>upd(cart.filter(x=>x.id!==i.id))}>Remove</button></li>)}</ul>}
   <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
    <button type="button" style={btn} disabled={order.items.length===0} onClick={()=>setPrepared(store.id)}>🧾 Prepare order</button>
    <a style={btn} href={store.deliveryUrl} target="_blank" rel="noreferrer">🚚 Official delivery site ↗</a>
    <a style={btn} href={store.officialUrl} target="_blank" rel="noreferrer">🏪 Official {store.label} site ↗</a>
   </div>
   {prepared===store.id&&<p style={{fontSize:14,color:'#fcd34d',marginTop:10}}>
    PREPARED — {order.items.reduce((a,i)=>a+i.qty,0)} item(s). Total NO_DATA. {order.note} Delivery status: {order.deliveryStatus}.</p>}
   <Suspense fallback={null}><CommerceSeamsPanel storeId={store.id} lines={order.items.map(i=>({label:i.label,qty:i.qty}))}/></Suspense>
  </div>}
 </section>;}
