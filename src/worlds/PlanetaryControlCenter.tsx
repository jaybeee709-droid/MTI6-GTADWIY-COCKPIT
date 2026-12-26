import { useMemo, useState } from 'react';
import { PCC_LAYERS, PCC_VIEW_MODES, PCC_WORLDS, pccAlertCenterRows, pccAlertCounts, pccLayerCensus, type PccAlert, type PccState, type PccWorldId } from '../planetary-control-center';

/**
 * Planetary Control Center (Lane AB): top blue bubble slider +
 * right toggle wall (collapsible icons / expandable drawer) +
 * view modes + Alert Center. Visibility only — never execution.
 * Red/flashing ONLY verified active alerts; counts derived.
 */
const chip = (s: PccState) =>
  s === 'LIVE' ? 'border-[#00B7FF]/60 text-[#00B7FF]' : s === 'PARTIAL' ? 'border-[#FFB020]/60 text-[#FFB020]' : 'border-white/25 text-[#B8B8B8]';

export function PlanetaryControlCenter({ onSelectWorld, alerts = [] }: {
  onSelectWorld?: (world: PccWorldId) => void;
  alerts?: readonly PccAlert[];
}) {
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState<'layers' | 'views' | 'alerts'>('layers');
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(PCC_LAYERS.map((l) => [l.id, l.defaultOn])));
  const [view, setView] = useState('command');
  const counts = useMemo(() => pccAlertCounts(alerts), [alerts]);
  const census = pccLayerCensus();
  const toggle = (id: string) => setOn((v) => ({ ...v, [id]: !v[id] }));
  return (
    <>
      {/* Top blue bubble slider */}
      <nav aria-label="Planetary worlds" className="absolute left-1/2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 flex max-w-[min(94vw,760px)] -translate-x-1/2 gap-1.5 overflow-x-auto rounded-full border border-[#00B7FF]/35 bg-[#02060F]/85 p-1 backdrop-blur [scrollbar-width:none]">
        {PCC_WORLDS.map((w) => (
          <button key={w.id} type="button" title={w.note} onClick={() => onSelectWorld?.(w.worldId)}
            className={`min-h-[44px] shrink-0 rounded-full border px-3 font-mono text-[10px] font-bold ${w.id === 'world' ? 'border-[#00B7FF] bg-[#00B7FF]/25 text-white shadow-[0_0_14px_rgba(0,183,255,.55)]' : 'border-white/15 text-[#B8B8B8] hover:border-[#00B7FF]/60 hover:text-white'}`}>
            {w.label.toUpperCase()}
          </button>
        ))}
      </nav>
      {/* Right toggle wall rail (icons) */}
      <div className="absolute right-[3.4rem] top-1/2 z-40 flex max-h-[calc(100dvh-9rem)] -translate-y-1/2 flex-col gap-1 overflow-y-auto rounded-xl border border-[#00B7FF]/30 bg-[#02060F]/85 p-1 backdrop-blur" aria-label="Planetary toggle wall">
        {PCC_LAYERS.map((l) => (
          <button key={l.id} type="button" aria-pressed={!!on[l.id]} aria-label={`${l.label} layer ${l.state}`} title={`${l.label} — ${l.state}`}
            onClick={() => toggle(l.id)}
            className={`relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border text-sm ${on[l.id] ? 'border-[#00B7FF]/70 bg-[#00B7FF]/15' : 'border-white/10 opacity-60'}`}>
            <span aria-hidden>{l.icon}</span>
            <span aria-hidden className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${l.state === 'LIVE' ? 'bg-[#00B7FF]' : l.state === 'PARTIAL' ? 'bg-[#FFB020]' : 'bg-[#5A6572]'}`} />
          </button>
        ))}
        <button type="button" aria-label="View modes" onClick={() => { setPanel('views'); setDrawer(true); }} className="min-h-[44px] min-w-[44px] rounded-lg border border-[#8B5CFF]/60 font-mono text-[10px] font-bold text-white">VIEW</button>
        <button type="button" aria-label={`Alert Center ${counts.total} recorded alerts`} onClick={() => { setPanel('alerts'); setDrawer(true); }}
          className={`min-h-[44px] min-w-[44px] rounded-lg border font-mono text-[10px] font-bold text-white ${counts.verifiedActive > 0 ? 'animate-pulse border-[#FF3B30] bg-[#FF3B30]/25' : 'border-white/25'}`}>
          🚨{counts.total > 0 ? ` ${counts.total}` : ''}
        </button>
        <button type="button" aria-expanded={drawer} aria-label="Expand toggle wall drawer" onClick={() => { setPanel('layers'); setDrawer((d) => !d); }} className="min-h-[44px] min-w-[44px] rounded-lg border border-[#00B7FF]/60 font-mono text-[10px] font-bold text-white">{drawer ? '✕' : 'WALL'}</button>
      </div>
      {drawer && (
        <section aria-label="Planetary Control Center drawer" className="absolute bottom-11 right-[6.5rem] top-24 z-50 w-[min(340px,calc(100vw-7.5rem))] space-y-2 overflow-y-auto rounded-xl border border-[#00B7FF]/40 bg-[#02060F]/95 p-3 backdrop-blur">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-mono text-[11px] font-bold text-white">PLANETARY CONTROL CENTER</h2>
            <button type="button" aria-label="Close drawer" onClick={() => setDrawer(false)} className="min-h-[44px] min-w-[44px] rounded-lg border border-white/20 text-white">✕</button>
          </header>
          <p className="font-mono text-[10px] text-[#B8B8B8]">Layers {census.live} LIVE · {census.partial} PARTIAL · {census.notConnected} NOT_CONNECTED of {census.total} — visibility only, execution disabled.</p>
          <div className="flex gap-1" role="tablist" aria-label="Control panels">
            {(['layers', 'views', 'alerts'] as const).map((p) => (
              <button key={p} type="button" role="tab" aria-selected={panel === p} onClick={() => setPanel(p)} className={`min-h-[44px] flex-1 rounded-lg border font-mono text-[10px] font-bold ${panel === p ? 'border-[#00B7FF] text-white' : 'border-white/15 text-[#B8B8B8]'}`}>{p.toUpperCase()}</button>
            ))}
          </div>
          {panel === 'layers' && PCC_LAYERS.map((l) => (
            <article key={l.id} className="rounded-lg border border-white/10 p-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">{l.icon} {l.label}</span>
                <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${chip(l.state)}`}>{l.state}</span>
                <button type="button" aria-pressed={!!on[l.id]} aria-label={`Toggle ${l.label}`} onClick={() => toggle(l.id)} className={`min-h-[44px] min-w-[52px] rounded-full border font-mono text-[10px] font-bold ${on[l.id] ? 'border-[#00B7FF] bg-[#00B7FF]/20 text-white' : 'border-white/20 text-[#B8B8B8]'}`}>{on[l.id] ? 'ON' : 'OFF'}</button>
              </div>
              <p className="mt-1 text-[10px] text-[#B8B8B8]">{l.sublayers.join(' · ')}</p>
              <p className="mt-1 font-mono text-[10px] text-[#7E8A99]">{l.seam}</p>
              {on[l.id] && l.state === 'NOT_CONNECTED' && <p className="mt-1 font-mono text-[10px] text-[#FFB020]">ON ≠ CONNECTED — nothing renders until a source connects.</p>}
            </article>
          ))}
          {panel === 'views' && <p className="mb-1 font-mono text-[10px] text-[#B8B8B8]">Alias subset of the 28 globe view modes — preview only here; apply modes from the View Mode Orb.</p>}
          {panel === 'views' && PCC_VIEW_MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={view === m.id} disabled={m.state === 'NOT_CONNECTED'} onClick={() => setView(m.id)}
              className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border p-2 text-left ${view === m.id ? 'border-[#00B7FF] bg-[#00B7FF]/15' : 'border-white/10'} disabled:opacity-50`}>
              <span className="text-xs font-semibold text-white">{m.label}<span className="block text-[10px] font-normal text-[#B8B8B8]">{m.note}</span></span>
              <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${chip(m.state)}`}>{m.state}</span>
            </button>
          ))}
          {panel === 'alerts' && (
            <div className="space-y-2">
              <p className="font-mono text-[10px] text-[#B8B8B8]">Derived from recorded alerts only — never fabricated. Red/flashing only verified active.</p>
              {pccAlertCenterRows(alerts).map((row) => (
                <div key={row.category} className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-white/10 px-2" title={row.note}>
                  <span className="text-xs capitalize text-white">{row.category} alerts</span>
                  {row.state === 'NOT_CONNECTED'
                    ? <span className="font-mono text-[10px] font-bold text-[#FFB020]">NOT_CONNECTED</span>
                    : <span className="font-mono text-xs text-[#B8B8B8]">{row.count}</span>}
                </div>
              ))}
              <p className={`font-mono text-[10px] ${counts.verifiedActive > 0 ? 'text-[#FF3B30]' : 'text-[#B8B8B8]'}`}>Verified active: {counts.verifiedActive} · Total recorded: {counts.total}</p>
              {alerts.length === 0 && <p className="text-[11px] text-[#B8B8B8]">No recorded alerts. Absence is a state, not an alert.</p>}
              {alerts.map((a) => (
                <article key={a.id} className={`rounded-lg border p-2 ${a.verifiedActive ? 'animate-pulse border-[#FF3B30]' : 'border-white/10'}`}>
                  <p className="text-xs text-white">{a.title}</p>
                  <p className="font-mono text-[10px] text-[#B8B8B8]">{a.category} · {a.state}{a.verifiedActive ? ' · VERIFIED ACTIVE' : ''}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
