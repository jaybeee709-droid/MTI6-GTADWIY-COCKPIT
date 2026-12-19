// Browser Command Center panel — lazy chunk. Tab bar with pinned
// finance tabs, address bar (opens real tab; sites refuse embed),
// honest NOT_CONNECTED panels, bot permission indicators, STAR
// bottom-right. One-tap: every control >=56px, text labels.
import { useState } from 'react';
import { ExternalLink, Globe, Home, Pin, ShieldCheck, Star, X } from 'lucide-react';
import {
  BOT_PERMISSIONS, FINANCE_TABS, loadBrowserCcState, normalizeBrowserUrl,
  saveBrowserCcState, type BrowserCcState,
} from './browser-command-center';

const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold';

export function BrowserCommandCenter({ onClose, onStar }: { onClose: () => void; onStar: () => void }) {
  const [state, setState] = useState<BrowserCcState>(loadBrowserCcState);
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const update = (next: BrowserCcState) => { setState(next); saveBrowserCcState(next); };
  const active = FINANCE_TABS.find((t) => t.id === state.activeTab) ?? null;
  const togglePin = (id: string) => update({
    ...state,
    pinned: state.pinned.includes(id) ? state.pinned.filter((p) => p !== id) : [...state.pinned, id],
  });
  const go = () => {
    const url = normalizeBrowserUrl(address);
    if (!url) { setError('Type a website like example.com — https only.'); return; }
    setError(null);
    window.open(url, '_blank', 'noopener,noreferrer');
  };
  return (
    <div role="dialog" aria-label="Browser Command Center" className="fixed z-50 overflow-y-auto rounded-2xl border bg-[#0A0A0A] p-3 text-white shadow-2xl" style={{left:8,right:8,bottom:8,top:64,borderColor:"rgba(0,183,255,.4)"}}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold"><Globe className="h-5 w-5 text-[#00B7FF]" /> Browser Command Center</h2>
        <button type="button" onClick={onClose} aria-label="Close Browser Command Center" className={`${btn} border-white/25`}><X className="h-5 w-5" /> Close</button>
      </div>
      {/* Tab bar: Home + pinned finance tabs persist across sessions */}
      <div role="tablist" aria-label="Browser tabs" className="mt-3 flex flex-wrap gap-2">
        <button type="button" role="tab" aria-selected={state.activeTab === 'home'} onClick={() => update({ ...state, activeTab: 'home' })}
          className={`${btn} ${state.activeTab === 'home' ? 'border-[#00B7FF] bg-[#00B7FF]/15' : 'border-white/20'}`}><Home className="h-5 w-5" /> Home</button>
        {FINANCE_TABS.map((t) => (
          <span key={t.id} className="flex gap-1">
            <button type="button" role="tab" aria-selected={state.activeTab === t.id} onClick={() => update({ ...state, activeTab: t.id })}
              className={`${btn} ${state.activeTab === t.id ? 'bg-white/10' : ''}`} style={{ borderColor: t.accent }}>
              {state.pinned.includes(t.id) && <Pin className="h-4 w-4" aria-label="Pinned" />} {t.label}
            </button>
            <button type="button" aria-pressed={state.pinned.includes(t.id)} aria-label={`${state.pinned.includes(t.id) ? 'Unpin' : 'Pin'} ${t.label}`}
              onClick={() => togglePin(t.id)} className={`${btn} border-white/20 px-3`}><Pin className="h-4 w-4" /></button>
          </span>
        ))}
      </div>
      {/* Address bar */}
      <div className="mt-3 flex flex-wrap gap-2">
        <input value={address} onChange={(e) => setAddress(e.target.value)} inputMode="url"
          aria-label="Website address" placeholder="Type a website — opens in a real browser tab"
          className="min-h-[56px] min-w-0 flex-1 rounded-xl border border-white/20 bg-black px-4 text-base text-white" />
        <button type="button" onClick={go} className={`${btn} border-[#00B7FF] bg-[#00B7FF]/15`}>Go</button>
      </div>
      {error && <p role="alert" className="mt-2 text-[#FFB020]">{error}</p>}
      <p className="mt-2 text-sm text-[#B8B8B8]">Sites refuse to be embedded, so pages open in a real browser tab. MTI6 keeps your pinned tabs and permissions here. Pinning is not connecting — no passwords, sessions or money access.</p>

      {active ? (
        <section aria-label={`${active.label} panel`} className="mt-4 rounded-2xl border p-4" style={{ borderColor: active.accent }}>
          <h3 className="text-lg font-bold">{active.label} <span className="ml-2 rounded-full border border-[#FFB020]/60 px-2 py-0.5 font-mono text-[11px] text-[#FFB020]">{active.status}</span></h3>
          <p className="mt-2 text-base">Balance: <strong>NO_DATA</strong> — never shown as $0 until you connect it safely.</p>
          <p className="mt-1 text-sm text-[#B8B8B8]">Bot: {active.intelligence.assignedBot} · Risk: {active.intelligence.risk} · Prepares: {active.intelligence.prepare}</p>
          <a href={active.url} target="_blank" rel="noopener noreferrer" className={`${btn} mt-3 border-[#00B7FF] bg-[#00B7FF]/15`}>
            Open official {active.label} <ExternalLink className="h-5 w-5" /></a>
        </section>
      ) : (
        <section aria-label="Browser home" className="mt-4 grid gap-2" style={{gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))"}}>
          {FINANCE_TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => update({ ...state, activeTab: t.id })}
              className={`${btn} flex-col items-start`} style={{ borderColor: t.accent }}>
              <span>{t.label} {state.pinned.includes(t.id) ? '· Pinned' : ''}</span>
              <span className="font-mono text-[11px] text-[#FFB020]">{t.status} · balance NO_DATA</span>
            </button>
          ))}
        </section>
      )}

      <section aria-label="Bot permissions" className="mt-4 rounded-2xl border border-white/15 p-4">
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="h-5 w-5 text-[#8B5CFF]" /> STAR &amp; bot permissions</h3>
        <ul className="mt-2 space-y-2">
          {BOT_PERMISSIONS.map((p) => (
            <li key={p.action} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>{p.action}<span className="block text-[#B8B8B8]">{p.note}</span></span>
              <span className="rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold" style={{ color: p.state === 'DISABLED' ? '#FCA5A5' : p.state === 'PREPARE_ONLY' ? '#00B7FF' : '#FFB020', borderColor: 'currentColor' }}>{p.state}</span>
            </li>
          ))}
        </ul>
      </section>
      {/* STAR bottom-right */}
      <button type="button" onClick={onStar} aria-label="Open STAR"
        className="fixed flex items-center justify-center gap-2 rounded-full border px-4 font-bold shadow-2xl" style={{bottom:24,right:24,zIndex:60,minHeight:64,minWidth:64,borderColor:"#8B5CFF",background:"rgba(139,92,255,.25)"}}>
        <Star className="h-6 w-6 text-[#8B5CFF]" /> STAR
      </button>
    </div>
  );
}
