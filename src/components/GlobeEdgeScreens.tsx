/* GLOBE EDGE SCREENS (Daniel Dec 31): the 15 unique DEX/CEX
 * dashboards + Earnings World as tappable twinkling-star screens
 * around the globe edge, like the Crypto World screens pinned
 * around CryptoGlobe58. Circle icon + label on a ring, twinkling
 * star + thin line toward the globe centre, tap opens that
 * screen (detail card below the ring; Earnings also routes to
 * Earnings World when the host passes onOpenEarnings).
 * Honest NO_DATA, PREPARED/paper only, execution DISABLED.
 * Twinkle is decoration only, reduced-motion respected. */
import React, { useState } from 'react';
import { GLOBE_EDGE_SCREENS, globeEdgePosition, type GlobeEdgeScreen } from '../globe-edge-screens-20261231';

export const GlobeEdgeScreens: React.FC<{
  onOpenScreen?: (id: string) => void;
  onOpenEarnings?: () => void;
}> = ({ onOpenScreen, onOpenEarnings }) => {
  const [selected, setSelected] = useState<GlobeEdgeScreen | null>(null);
  const tap = (s: GlobeEdgeScreen) => {
    setSelected(s);
    if (s.id === 'earnings-world') onOpenEarnings?.();
    else onOpenScreen?.(s.id);
  };
  return (
    <section aria-label="DEX CEX and Earnings screens around the globe edge"
      className="rounded-2xl border border-[#00CFFF]/30 bg-[#050505] p-3"
      style={{ backgroundImage: 'radial-gradient(560px 420px at 50% 50%, rgba(0,207,255,0.14), transparent 65%)' }}>
      <style>{`
        @keyframes ge-twinkle { 0%,100% { opacity:.35; transform:scale(.85);} 50% { opacity:1; transform:scale(1.15);} }
        .ge-star { animation: ge-twinkle 2.6s ease-in-out infinite; display:inline-block; }
        @media (prefers-reduced-motion: reduce) { .ge-star { animation: none; } }
      `}</style>
      <p className="mb-1 text-center font-mono text-[10px] font-bold text-white">
        ★ TAP A SCREEN AROUND THE GLOBE EDGE ★
      </p>
      <p className="mb-2 text-center font-mono text-[9px] text-[#B8B8B8]">
        15 DEX/CEX DASHBOARDS + EARNINGS · PREPARED/PAPER ONLY · EXECUTION DISABLED
      </p>
      <div className="relative mx-auto aspect-square w-full max-w-[560px]">
        {/* globe rim */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[72%] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00CFFF]/50"
          style={{ boxShadow: '0 0 42px rgba(0,183,255,.25) inset, 0 0 26px rgba(0,183,255,.18)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
          <p className="font-mono text-sm font-bold text-white">MTI6</p>
          <p className="font-mono text-[9px] text-[#00B7FF]">GTADWIY</p>
        </div>
        {GLOBE_EDGE_SCREENS.map((s, i) => {
          const p = globeEdgePosition(i);
          const isSel = selected?.id === s.id;
          return (
            <React.Fragment key={s.id}>
              <span aria-hidden="true" className="ge-star pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-sm"
                style={{ left: `${p.starXPct}%`, top: `${p.starYPct}%`, color: s.accent,
                  animationDelay: `${p.twinkleDelayS}s`, animationDuration: `${p.twinkleDurationS}s` }}>★</span>
              <button type="button" onClick={() => tap(s)} aria-pressed={isSel}
                aria-label={`Open ${s.title}`}
                className="absolute flex min-h-[44px] w-[76px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-xl border bg-[#0b0b0b]/92 px-1 py-1.5 transition hover:brightness-150 sm:w-[92px]"
                style={{ left: `${p.xPct}%`, top: `${p.yPct}%`,
                  borderColor: isSel ? '#8B5CFF' : s.accent,
                  boxShadow: isSel ? '0 0 0 2px #8B5CFF, 0 0 18px rgba(139,92,255,.45)' : undefined }}>
                <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[12px] font-bold text-white"
                  style={{ borderColor: s.accent, background: '#151515' }}>{s.icon}</span>
                <span className="text-center font-mono text-[8px] font-bold leading-tight text-white sm:text-[9px]">{s.label}</span>
                <span className="font-mono text-[7px] leading-tight" style={{ color: s.mode === 'PAPER' ? '#FFB020' : '#B8B8B8' }}>
                  {s.mode}
                </span>
              </button>
            </React.Fragment>
          );
        })}
      </div>
      {selected ? (
        <div className="mx-auto mt-2 max-w-[560px] rounded-xl border bg-[#0b0b0b] p-3" style={{ borderColor: selected.accent }}
          role="region" aria-label={selected.title}>
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full border font-mono font-bold text-white"
              style={{ borderColor: selected.accent, background: '#151515' }}>{selected.icon}</span>
            <p className="font-mono text-sm font-bold text-white">{selected.title}</p>
            <button type="button" onClick={() => setSelected(null)} aria-label="Close screen"
              className="ml-auto flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 font-mono text-white">×</button>
          </div>
          <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {selected.group} · {selected.mode} · {selected.readiness} · OPENS: {selected.opens}
          </p>
          <p className="mt-1 font-mono text-[11px] text-white">{selected.emptyState}</p>
          <p className="mt-1 font-mono text-[9px] text-[#B8B8B8]">{selected.fallback} Daniel approves and signs; bots never execute.</p>
        </div>
      ) : (
        <p className="mt-2 text-center font-mono text-[9px] text-[#B8B8B8]">
          NO SCREEN OPEN — TAP A TWINKLING STAR SCREEN. FIGURES SHOW NO DATA UNTIL A GOVERNED FEED ANSWERS.
        </p>
      )}
    </section>
  );
};
