import { useState } from 'react';
import { PLAYBOOKS, PLAYBOOK_CATEGORIES, playbooksByCategory, strategyBoxSummary, type PlaybookCategory } from './strategy-box';
import { WAVE2_PLAYBOOKS, wave2Summary } from './strategy-wave2';
const LABEL:Record<PlaybookCategory,string>={earning:'💰 Earning',dex:'🔀 DEX',risk:'🛡️ Risk',cloud:'☁️ Cloud',recovery:'♻️ Recovery',research:'🔎 Research',comms:'💬 Comms'};
export function StrategyBox({ onClose, onStar }:{ onClose:()=>void; onStar:()=>void }) {
  const [cat,setCat]=useState<PlaybookCategory>('earning');
  const [open,setOpen]=useState<string|null>(null);
  const s=strategyBoxSummary();
  return (<section role="region" aria-label="Strategy Box" className="border-b border-white/10 bg-[#0b0b0b]">
    <div className="mx-auto w-full max-w-[1600px] px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-bold">🧰 Strategy Box</h2>
        <span className="font-mono text-[10px] text-[#FFB020]">PAPER / PREPARE_ONLY · CAN_EXECUTE=false</span>
        <span className="text-sm text-[#B8B8B8]">{s.playbooks} playbooks + {wave2Summary().playbooks} Wave 2 (numeric caps/stops) · {s.categories} categories · registry {s.registry}/60 + {s.examples} examples</span>
        <button type="button" onClick={onStar} className="flex min-h-[56px] items-center rounded-xl border border-[#8B5CFF]/60 px-4 font-bold">⭐ Ask STAR</button>
        <button type="button" onClick={onClose} aria-label="Close Strategy Box" className="flex min-h-[56px] items-center rounded-xl border border-white/20 px-4 font-bold">Close</button>
      </div>
      <p className="mt-1 text-sm text-[#B8B8B8]">Caps, stops, diversification on every playbook. Bots prepare, owner approves/signs. {s.rules}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label="Playbook categories">
        {PLAYBOOK_CATEGORIES.map(c=>(<button key={c} type="button" role="tab" aria-selected={cat===c} onClick={()=>setCat(c)}
          className="flex min-h-[56px] items-center rounded-xl border px-4 font-bold" style={{borderColor:cat===c?'#00B7FF':'rgba(255,255,255,.2)'}}>{LABEL[c]} ({playbooksByCategory(c).length})</button>))}
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        {PLAYBOOKS.filter(p=>p.category===cat).map(p=>(<article key={p.id} className="rounded-xl border border-white/10 p-3">
          <button type="button" aria-expanded={open===p.id} onClick={()=>setOpen(open===p.id?null:p.id)}
            className="flex min-h-[56px] w-full items-center justify-between text-left font-bold">{p.name}<span aria-hidden="true">{open===p.id?'−':'+'}</span></button>
          <p className="text-sm text-[#B8B8B8]">When: {p.when} · Bot: {p.bot} · {p.status}</p>
          {open===p.id&&(<div className="mt-2 text-sm">
            <ol className="list-decimal pl-5">{p.steps.map(st=><li key={st}>{st}</li>)}</ol>
            <p className="mt-2">Cap: {p.cap}<br/>Stop: {p.stop}<br/>Diversify: {p.diversify}</p>
            <p className="mt-1 font-mono text-[11px] text-[#B8B8B8]">evidence: {p.intel.evidence} · risk: {p.intel.risk} · readiness: {p.intel.readiness} · cost: {p.intel.cost}</p>
          </div>)}
        </article>))}
        {WAVE2_PLAYBOOKS.filter(p=>p.category===cat).map(p=>(<article key={p.id} className="rounded-xl border border-[#00B7FF]/40 p-3">
          <button type="button" aria-expanded={open===p.id} onClick={()=>setOpen(open===p.id?null:p.id)}
            className="flex min-h-[56px] w-full items-center justify-between text-left font-bold">Wave 2 · {p.name}<span aria-hidden="true">{open===p.id?'−':'+'}</span></button>
          <p className="text-sm text-[#B8B8B8]">Trigger: {p.trigger} · Bot: {p.bot} · {p.status}</p>
          {open===p.id&&(<div className="mt-2 text-sm">
            <ol className="list-decimal pl-5">{p.steps.map(st=><li key={st}>{st}</li>)}</ol>
            <p className="mt-2 font-mono text-[11px]">caps: ${p.caps.perActionUsd}/action · ${p.caps.dayUsd}/day · ${p.caps.totalUsd} total · {p.caps.minutesPerDay} min/day<br/>
            stops: {p.stops.lossStopPct}% loss · {p.stops.consecutiveFailures} failures · stale &gt;{p.stops.staleDataMinutes} min<br/>
            diversify: max {p.diversify.maxSharePct}% one source · min {p.diversify.minSources} sources</p>
          </div>)}
        </article>))}
      </div>
    </div></section>);
}
