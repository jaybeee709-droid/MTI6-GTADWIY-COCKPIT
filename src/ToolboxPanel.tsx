// Toolbox panel — lazy chunk. Every tool, honest status, one-tap
// 56px controls, category filter + search. Grants nothing, executes
// nothing: Tool Router remains single source of truth.
import { useMemo, useState } from 'react';
import { ShieldCheck, Wrench, X } from 'lucide-react';
import { TOOLBOX_CATEGORIES, TOOLBOX_TOOLS, type ToolboxCategory, type ToolboxTool } from './toolbox';
const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold';
const STATUS_COLOR: Record<ToolboxTool['status'], string> = {
  WIRED: '#00B7FF', STRUCTURED: '#B8B8B8', NOT_CONNECTED: '#FFB020',
};
export function ToolboxPanel({ onClose }: { onClose: () => void }) {
  const [cat, setCat] = useState<ToolboxCategory | 'all'>('all');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<ToolboxTool | null>(null);
  const tools = useMemo(() => TOOLBOX_TOOLS.filter((x) =>
    (cat === 'all' || x.category === cat) &&
    (x.label + x.id + x.assignedBot).toLowerCase().includes(q.toLowerCase())), [cat, q]);
  return (
    <div role="dialog" aria-label="Toolbox" className="fixed z-50 overflow-y-auto rounded-2xl border bg-[#0A0A0A] p-3 text-white shadow-2xl"
      style={{ left: 8, right: 8, bottom: 8, top: 64, borderColor: 'rgba(139,92,255,.45)' }}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Wrench className="h-6 w-6 text-[#8B5CFF]" /> Toolbox</h2>
        <button type="button" onClick={onClose} aria-label="Close Toolbox" className={`${btn} border-white/25`}><X className="h-5 w-5" /> Close</button>
      </div>
      <p className="mt-2 flex items-center gap-2 text-base text-[#B8B8B8]">
        <ShieldCheck className="h-5 w-5 shrink-0 text-[#00B7FF]" />
        {TOOLBOX_TOOLS.length} tools · permissions NOT_GRANTED by default · finance PREPARE_ONLY ·
        CAN_EXECUTE=false. Listing a tool grants nothing — Tool Router decides, you approve.
      </p>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tools"
        placeholder="Search tools or bots" className="mt-3 min-h-[56px] w-full rounded-xl border border-white/20 bg-black px-4 text-base text-white" />
      <div role="tablist" aria-label="Tool categories" className="mt-3 flex flex-wrap gap-2">
        {(['all', ...TOOLBOX_CATEGORIES] as const).map((c) => (
          <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
            className={`${btn} ${cat === c ? 'border-[#8B5CFF] bg-[#8B5CFF]/20' : 'border-white/20'}`}>{c}</button>
        ))}
      </div>
      <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
        {tools.map((x) => (
          <button key={x.id} type="button" aria-pressed={sel?.id === x.id}
            onClick={() => setSel(sel?.id === x.id ? null : x)}
            className={`${btn} flex-col items-start text-left`} style={{ borderColor: STATUS_COLOR[x.status] }}>
            <span>{x.label}</span>
            <span className="font-mono text-[11px]" style={{ color: STATUS_COLOR[x.status] }}>
              {x.status} · {x.permission} · {x.assignedBot}</span>
          </button>
        ))}
      </div>
      {tools.length === 0 && <p role="status" className="mt-3 text-base">No tools match — try another word.</p>}
      {sel && (
        <section aria-label={`${sel.label} detail`} className="mt-4 rounded-2xl border border-[#8B5CFF]/50 p-4 text-base">
          <h3 className="text-lg font-bold">{sel.label}</h3>
          <p className="mt-1">Category {sel.category} · Tool Router class {sel.routerClass}</p>
          <p>Status {sel.status} · Permission {sel.permission} · Bot {sel.assignedBot}</p>
          <p>Risk: {sel.risk}</p>
          <p>Prepares: {sel.prepare}</p>
          <p className="text-[#B8B8B8]">No credentials here. Connecting or granting is your tap, one tool at a time.</p>
        </section>
      )}
    </div>
  );
}
