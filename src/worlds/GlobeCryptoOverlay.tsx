/* Globe Crypto overlay (2026-12-12, package 2).
 * On the World Globe (home unchanged), the Crypto layer opens a
 * categories rail: 8 master categories -> their canonical
 * workspaces -> the workspace panel pops as an overlay sheet
 * with the Globe still visible behind it. No crypto pins on the
 * flat map (D6 sphere-only stands). STAR routes
 * (mti6:crypto-route / pending session route) open the correct
 * category/workspace here. */
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';
import { CRYPTO_CATEGORIES } from '../crypto-categories';
import { recordWorkspaceVisit, loadCommandProgress } from '../crypto-progress';
import { consumePendingRoute, type CryptoRoute } from '../crypto-routing';
// Lane 30 (2026-12-15) lazy perf: WorkspaceDetail statically
// pulled the 2,784-record encyclopedia index into the precached
// entry via the always-mounted globe overlay. It only renders
// after a workspace is selected, so it loads as a lazy world-*
// chunk on first selection (runtime-cached after first visit).
const WorkspaceDetail = lazy(() =>
  import('../screens/CryptoWorkspaces-detail').then((m) => ({ default: m.WorkspaceDetail })),
);
import type { WorldId } from '../app-types';

export const GlobeCryptoOverlay: React.FC<{
  cryptoOn: boolean;
  onOpenWorld?: (id: WorldId) => void;
}> = ({ cryptoOn, onOpenWorld }) => {
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [routeOpen, setRouteOpen] = useState(false);

  const applyRoute = (r: CryptoRoute | null) => {
    if (!r) return;
    setRouteOpen(true);
    setCategory(r.categoryId);
    if (r.workspaceId) { recordWorkspaceVisit(r.workspaceId); setSelected(r.workspaceId); }
  };
  const sheetCloseRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (selected) sheetCloseRef.current?.focus(); }, [selected]);
  useEffect(() => {
    if (!selected && !(routeOpen && !cryptoOn)) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (selected) setSelected(null);
      else { setRouteOpen(false); setSelected(null); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected, routeOpen, cryptoOn]);
  useEffect(() => {
    applyRoute(consumePendingRoute());
    const onRoute = (e: Event) => applyRoute((e as CustomEvent<CryptoRoute>).detail);
    window.addEventListener('mti6:crypto-route', onRoute);
    return () => window.removeEventListener('mti6:crypto-route', onRoute);
  }, []);

  if (!cryptoOn && !routeOpen) return null;
  const cat = CRYPTO_CATEGORIES.find((c) => c.id === category) ?? null;
  const progress = loadCommandProgress();

  return (
    <>
      <div className="pointer-events-auto absolute bottom-2 left-2 z-20 max-h-[70%] w-[min(320px,86vw)] overflow-y-auto rounded-xl border border-[#8B5CFF]/50 bg-[#0b0b0b]/95 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-bold text-white">
            CRYPTO — 8 CATEGORIES · 58 SCREENS
          </p>
          {routeOpen && !cryptoOn && (
            <button type="button" aria-label="Close crypto rail" onClick={() => { setRouteOpen(false); setSelected(null); }}
              className="flex h-11 w-11 items-center justify-center rounded border border-white/20 text-white">×</button>
          )}
        </div>
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          LEVEL {progress.level} · {progress.xp} XP · DISCOVERED {progress.discovered}/{progress.total} ·
          SPHERE-ONLY: NO CRYPTO PINS ON THE FLAT MAP
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CRYPTO_CATEGORIES.map((c) => (
            <button key={c.id} type="button" onClick={() => setCategory(category === c.id ? null : c.id)}
              aria-expanded={category === c.id}
              className={`min-h-[44px] rounded-full border px-2.5 font-mono text-[10px] ${category === c.id ? 'bg-[#8B5CFF] font-bold text-[#050505]' : 'border-white/20 text-[#050505]'}`}>
              <span style={{ color: category === c.id ? '#fff' : c.accent }}>●</span> {c.label.toUpperCase()} · {c.workspaceIds.length}
            </button>
          ))}
        </div>
        {cat && (
          <div className="mt-2 space-y-1">
            {cat.workspaceIds.map((id) => {
              const w = CRYPTO_WORKSPACES.find((x) => x.id === id)!;
              const mastery = progress.perWorkspace[id]?.mastery ?? 'UNDISCOVERED';
              return (
                <button key={id} type="button"
                  onClick={() => { recordWorkspaceVisit(id); setSelected(id); }}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded border border-white/10 bg-[#151515] px-2.5 py-1.5 text-left font-mono text-[10px] text-white hover:border-[#8B5CFF]/60">
                  <span>{w.title}</span>
                  <span className="shrink-0 text-[10px] text-[#B8B8B8]">{mastery}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      {selected && (
        <div className="pointer-events-auto absolute inset-y-2 right-2 z-30 flex w-[min(560px,94vw)] flex-col overflow-hidden rounded-2xl border border-[#8B5CFF]/60 bg-[#0b0b0b]/97 shadow-[0_0_50px_rgba(139,92,255,0.35)]"
          role="dialog" aria-label="Crypto workspace overlay">
          <div className="flex items-center justify-between border-b border-white/10 p-2.5">
            <span className="font-mono text-[10px] text-[#B8B8B8]">
              GLOBE STAYS HOME BEHIND THIS PANEL · EXECUTION DISABLED
            </span>
            <button ref={sheetCloseRef} type="button" aria-label="Close workspace overlay" onClick={() => setSelected(null)}
              className="flex h-11 w-11 items-center justify-center rounded border border-white/20 text-white">×</button>
          </div>
          <div className="overflow-y-auto p-3">
            <Suspense fallback={<p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300/80">LOADING WORLD…</p>}>
              <WorkspaceDetail id={selected} onBack={() => setSelected(null)}
                onOpen={(id) => { recordWorkspaceVisit(id); setSelected(id); }}
                onOpenWorld={onOpenWorld} />
            </Suspense>
          </div>
        </div>
      )}
    </>
  );
};
