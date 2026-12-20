import { useMemo, useState } from 'react';
import { UC_CATEGORIES, ucSearch, ucWebLinks, parseStarCatalogCommand, loadOwned, saveOwned, type UcItem, type UcOwned } from './universal-catalog';
const COLORS=['#f5c542','#e11d48','#2563eb','#8B5CFF','#32D74B','#111827','#f8fafc','#c8cfd8','#ec4899','#f97316','#0ea5e9','#7a1f2b'];
export function UniversalCatalogPanel({onClose}:{onClose:()=>void}){
 const [cat,setCat]=useState('all'); const [term,setTerm]=useState(''); const [sel,setSel]=useState<UcItem|null>(null);
 const [color,setColor]=useState('#f5c542'); const [accent,setAccent]=useState('#e11d48');
 const [mode,setMode]=useState<'SIM'|'REAL'>('SIM'); const [owned,setOwned]=useState<UcOwned[]>(loadOwned);
 const [cmd,setCmd]=useState(''); const [star,setStar]=useState('Say the word to STAR: “gold car”, “red sneakers free”, “buy watch real”.');
 const [grid,setGrid]=useState(true); const [rarity,setRarity]=useState(true);
 const items=useMemo(()=>ucSearch(term,cat),[term,cat]);
 const getFree=()=>{ if(!sel)return; const o=[{itemId:sel.id,name:sel.name,category:sel.category,color,accent,mode:'SIMULATION_FREE',at:new Date().toISOString()},...owned]; setOwned(o); saveOwned(o); setStar(`★ ${sel.name} yours FREE in simulation — custom colors saved. Real one: official link, you approve/pay.`); };
 const runCmd=()=>{ const r=parseStarCatalogCommand(cmd); setStar(r.reply); if(r.category)setCat(r.category); if(r.item)setSel(r.item); if(r.color)setColor(r.color); setMode(r.mode==='SIMULATION_FREE'?'SIM':'REAL'); };
 const toggle=(label:string,on:boolean,fn:()=>void)=>(<button type="button" aria-pressed={on} onClick={fn} className="min-h-[56px] rounded-full border px-4 font-bold" style={{borderColor:on?'#32D74B':'#555',background:on?'rgba(50,215,75,.15)':'transparent'}}>{label} {on?'ON':'OFF'}</button>);
 return <div role="dialog" aria-label="Universal Web Catalog" className="fixed inset-0 z-[70] overflow-y-auto bg-[#05070d]/98 p-4 text-white">
  <div className="mx-auto max-w-6xl">
   <div className="flex flex-wrap items-center gap-3"><h2 className="text-3xl font-extrabold">🌐 Universal Catalog</h2>
    <span className="rounded-full border border-[#8B5CFF] px-3 py-1 font-bold text-[#c4b5fd]">{mode==='SIM'?'PAPER / FREE SIMULATION':'REAL — OWNER APPROVES'}</span>
    <button type="button" onClick={onClose} className="ml-auto min-h-[56px] rounded-xl border px-5 font-bold">✕ Close</button></div>
   <p className="mt-2 text-[#B8B8B8]">If it's on the web, get it & customize it — wear, jewels, cars, planes, bikes, watches, hats, phones, sneakers, land, formal. Free/fake is labelled simulation. Real buy opens official links; you approve & pay. CAN_EXECUTE=false.</p>
   {/* STAR command */}
   <section aria-label="STAR command" className="mt-4 rounded-2xl border-2 border-[#8B5CFF] bg-[#8B5CFF]/10 p-4">
    <label className="text-xl font-extrabold" htmlFor="uc-cmd">★ Say the word to STAR</label>
    <div className="mt-2 flex flex-wrap gap-2"><input id="uc-cmd" value={cmd} onChange={e=>setCmd(e.target.value)} onKeyDown={e=>e.key==='Enter'&&runCmd()} placeholder="gold car / red sneakers / buy watch real" className="min-h-[64px] flex-1 rounded-xl border bg-black px-4 text-lg"/>
    <button type="button" onClick={runCmd} className="min-h-[64px] rounded-xl bg-[#8B5CFF] px-6 text-lg font-extrabold">★ STAR, get it</button></div>
    <p role="status" aria-live="polite" className="mt-2 font-bold">{star}</p></section>
   {/* Settings section ordered */}
   <section aria-label="Catalog settings" className="mt-4 rounded-2xl border border-[#D9A441]/60 p-4">
    <h3 className="text-xl font-extrabold">⚙️ Settings — in order</h3>
    <div className="mt-3 flex flex-wrap gap-2">
     {toggle('Free simulation',mode==='SIM',()=>setMode('SIM'))}{toggle('Real buy',mode==='REAL',()=>setMode('REAL'))}
     {toggle('Grid view',grid,()=>setGrid(!grid))}{toggle('Rarity frames',rarity,()=>setRarity(!rarity))}
    </div>
    <input aria-label="Search any brand or item" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search any brand / item — high, low, independent…" className="mt-3 min-h-[56px] w-full rounded-xl border bg-black px-4 text-lg"/>
    <div className="mt-2 flex flex-wrap gap-2">{ucWebLinks(term||sel?.search||'').map(l=><a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="flex min-h-[56px] items-center rounded-xl border border-[#00B7FF]/60 px-4 font-bold">🔗 {l.label}</a>)}</div>
   </section>
   {/* Category rail scrollable */}
   <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Categories">
    <button type="button" onClick={()=>setCat('all')} aria-selected={cat==='all'} className="min-h-[64px] shrink-0 rounded-2xl border px-5 text-lg font-extrabold" style={{borderColor:cat==='all'?'#00B7FF':'#555'}}>✨ All</button>
    {UC_CATEGORIES.map(c=><button key={c.id} type="button" role="tab" aria-selected={cat===c.id} onClick={()=>setCat(c.id)} className="min-h-[64px] shrink-0 rounded-2xl border px-5 text-lg font-extrabold" style={{borderColor:cat===c.id?'#00B7FF':'#555',background:cat===c.id?'rgba(0,183,255,.15)':'transparent'}}>{c.label}</button>)}
   </div>
   <div className={grid?'mt-3 grid grid-cols-2 gap-3 md:grid-cols-4':'mt-3 space-y-3'}>
    {items.map(i=><button key={i.id} type="button" onClick={()=>{setSel(i);setColor(i.swatch);setAccent(i.accent);}} aria-pressed={sel?.id===i.id}
      className="rounded-2xl border-2 p-4 text-left" style={{borderColor:rarity?(i.tier==='high'?'#D9A441':i.tier==='independent'?'#8B5CFF':'#00B7FF'):'#444',background:`linear-gradient(145deg,${i.swatch}33,#0b0f1a)`}}>
      <span className="text-4xl" aria-hidden>{UC_CATEGORIES.find(c=>c.id===i.category)?.icon}</span>
      <span className="mt-2 block font-extrabold">{i.name}</span>
      <span className="font-mono text-xs text-[#FFB020]">{i.tier.toUpperCase()} · {mode==='SIM'?'FREE SIMULATION':'REAL: NO_DATA price'}</span>
      <span className="mt-2 block h-8 rounded-lg" style={{background:`linear-gradient(90deg,${i.swatch},${i.accent})`}}/></button>)}
   </div>
   {sel&&<section aria-label="Customize" className="mt-4 rounded-2xl border-2 border-[#D9A441] p-4">
    <h3 className="text-2xl font-extrabold">🎨 Customize: {sel.name}</h3>
    <div className="mt-3 flex h-36 items-center justify-center rounded-2xl text-7xl" style={{background:`linear-gradient(135deg,${color},${accent})`}} aria-label="Custom preview, conceptual">{UC_CATEGORIES.find(c=>c.id===sel.category)?.icon}</div>
    <p className="mt-1 font-mono text-xs">CONCEPTUAL custom version — no logo/copyrighted asset. Real price NO_DATA until official listing.</p>
    <p className="mt-3 font-bold">Main color</p><div className="flex flex-wrap gap-2">{COLORS.map(c=><button key={c} type="button" aria-label={`Color ${c}`} aria-pressed={color===c} onClick={()=>setColor(c)} className="h-14 w-14 rounded-full border-4" style={{background:c,borderColor:color===c?'#fff':'#333'}}/>) }<input type="color" aria-label="Custom main color" value={color} onChange={e=>setColor(e.target.value)} className="h-14 w-14"/></div>
    <p className="mt-3 font-bold">Accent / jewels</p><div className="flex flex-wrap gap-2">{COLORS.map(c=><button key={c} type="button" aria-label={`Accent ${c}`} aria-pressed={accent===c} onClick={()=>setAccent(c)} className="h-14 w-14 rounded-full border-4" style={{background:c,borderColor:accent===c?'#fff':'#333'}}/>) }<input type="color" aria-label="Custom accent color" value={accent} onChange={e=>setAccent(e.target.value)} className="h-14 w-14"/></div>
    <div className="mt-4 flex flex-wrap gap-2">
     <button type="button" onClick={getFree} className="min-h-[64px] rounded-xl bg-[#32D74B] px-6 text-lg font-extrabold text-black">✨ Get free (simulation)</button>
     {ucWebLinks(sel.search).map(l=><a key={l.label} href={l.url} target="_blank" rel="noreferrer" className="flex min-h-[64px] items-center rounded-xl border border-[#D9A441] px-5 font-bold">🛒 Real: {l.label}</a>)}
    </div></section>}
   <section aria-label="My collection" className="mt-4 rounded-2xl border p-4"><h3 className="text-xl font-extrabold">🏆 My collection ({owned.length}) — simulation</h3>
    {owned.length===0?<p className="text-[#B8B8B8]">Nothing yet — get something free above.</p>:<ul className="mt-2 space-y-2">{owned.slice(0,20).map((o,i)=><li key={i} className="flex items-center gap-3"><span className="h-10 w-10 rounded-lg" style={{background:`linear-gradient(90deg,${o.color},${o.accent})`}}/><span className="font-bold">{o.name}</span><span className="font-mono text-xs text-[#c4b5fd]">{o.mode}</span></li>)}</ul>}
   </section>
  </div></div>;
}
