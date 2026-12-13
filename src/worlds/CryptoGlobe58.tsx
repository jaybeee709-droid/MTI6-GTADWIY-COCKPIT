/* Crypto Globe 58 (2026-12-12, Daniel design direction).
 * Crypto World opens on a big Crypto Globe (sphere, not the world
 * map): all 58 workspace selections surround it, category toggles
 * filter/highlight, selecting a screen pops it large in the
 * middle over the sphere, layers/submenus (category rail +
 * Screen/Mission/Progress tabs) pop in their own parts, and
 * pin/resize choices persist for the session.
 * Gamified look, honest data: level/XP/mastery/missions come
 * from recorded progress only (src/crypto-progress.ts); every
 * screen shows its real governed panel or honest NO_DATA panel.
 * World Globe home is unchanged — this is Crypto World's surface. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';
import { CRYPTO_CATEGORIES, categoryForWorkspace } from '../crypto-categories';
import { loadCommandProgress, buildTradingCommandBrief, recordWorkspaceVisit } from '../crypto-progress';
import { loadPracticeState } from '../dex-practice';
import { consumePendingRoute, type CryptoRoute } from '../crypto-routing';
import { structuredPanelFor } from '../workspace-structured-panels';
import { workspaceLiveMountFor } from '../workspace-live-panels';
import { WorkspaceDetail } from '../screens/CryptoWorkspaces-detail';
import type { WorldId } from '../app-types';
// Pop/pin rule single home (shared web + mobile/tablet).
import { togglePin as sharedTogglePin } from '../parity-surface';

type PopSize = 'S' | 'M' | 'L' | 'XL';
const SIZE_CLASS: Record<PopSize, string> = {
  S: 'max-w-xl max-h-[62dvh]', M: 'max-w-3xl max-h-[74dvh]',
  L: 'max-w-5xl max-h-[84dvh]', XL: 'max-w-7xl max-h-[92dvh]',
};
const sessionGet = (k: string): string | null => { try { return sessionStorage.getItem(k); } catch { return null; } };
const sessionSet = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* session only */ } };

export const CryptoCommandStrip: React.FC<{ compact?: boolean }> = ({ compact }) => {
  const [tick, setTick] = useState(0);
  useEffect(() => { const t = setInterval(() => setTick((n) => n + 1), 15000); return () => clearInterval(t); }, []);
  void tick;
  const p = loadCommandProgress();
  const pct = Math.min(100, Math.round((p.xpIntoLevel / Math.max(1, p.xpForNextLevel)) * 100));
  const brief = buildTradingCommandBrief(
    loadPracticeState().outcomes.slice(-3).map((o) => `${o.workspaceId} ${o.kind}: ${o.state} — ${o.evidence}`),
    [],
  );
  return (
    <div className="rounded-xl border border-[#8B5CFF]/40 bg-[#101010] p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
        <span className="rounded-lg border border-[#8B5CFF]/60 bg-[#8B5CFF]/15 px-3 py-1.5 text-sm font-bold text-white">
          LEVEL {p.level}
        </span>
        <span className="text-white">{p.xp} XP</span>
        <span className="text-[#B8B8B8]">DISCOVERED {p.discovered}/{p.total}</span>
        <span className="text-[#B8B8B8]">PRACTICE RECORDS {p.practiceOutcomes}</span>
        <span className="text-[#B8B8B8]">SERVER TICKS {p.serverTicks ?? 'UNKNOWN'}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-[#151515]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-gradient-to-r from-[#00B7FF] to-[#8B5CFF]" style={{ width: `${pct}%` }} />
      </div>
      <p className="font-mono text-[9px] text-[#B8B8B8]">
        XP FROM RECORDED PROGRESS ONLY — DISCOVERY + DEX PRACTICE RECORDS. XP IS A PROGRESS
        MARKER, NEVER EARNINGS. NO SCORE, NO GRADE, NO PROMISED RETURN.
      </p>
      {!compact && (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="font-mono text-[9px] text-[#00B7FF]">MISSIONS</p>
              {p.missions.map((m) => (
                <p key={m.id} className="font-mono text-[11px] text-[#B8B8B8]">
                  <span className={m.done ? 'text-[#8B5CFF]' : 'text-[#B8B8B8]'}>{m.done ? '✓' : '○'}</span>{' '}
                  {m.label} <span className="text-white/60">({m.progress})</span>
                </p>
              ))}
            </div>
            <div className="space-y-1">
              <p className="font-mono text-[9px] text-[#00B7FF]">ACHIEVEMENTS</p>
              {p.achievements.map((a) => (
                <p key={a.id} className="font-mono text-[11px] text-[#B8B8B8]">
                  <span className={a.earned ? 'text-[#00B7FF]' : 'text-[#B8B8B8]'}>{a.earned ? '★' : '☆'}</span>{' '}
                  {a.label} <span className="text-white/60">({a.evidence})</span>
                </p>
              ))}
            </div>
          </div>
          <div className="space-y-1 rounded-lg bg-[#151515] p-3">
            <p className="font-mono text-[9px] text-[#00B7FF]">{brief.title.toUpperCase()}</p>
            {brief.evidence.map((e) => <p key={e} className="font-mono text-[11px] text-white">EVIDENCE: {e}</p>)}
            {brief.unknowns.map((u) => <p key={u} className="font-mono text-[11px] text-[#B8B8B8]">{u}</p>)}
            {brief.nextChecks.map((n) => <p key={n} className="font-mono text-[11px] text-[#B8B8B8]">NEXT CHECK: {n}</p>)}
            <p className="font-mono text-[9px] text-[#B8B8B8]">{brief.law.toUpperCase()}</p>
          </div>
        </>
      )}
    </div>
  );
};

export const CryptoGlobe58: React.FC<{ onOpenWorld?: (id: WorldId) => void }> = ({ onOpenWorld }) => {
  const [category, setCategory] = useState<string>(() => sessionGet('mti6_cg58_category') ?? 'all');
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<'screen' | 'mission' | 'progress'>('screen');
  const [size, setSize] = useState<PopSize>(() => (sessionGet('mti6_cg58_size') as PopSize) || 'L');
  const [pinned, setPinned] = useState<string[]>(() => {
    try { const v: unknown = JSON.parse(sessionGet('mti6_cg58_pinned') ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; }
    catch { return []; }
  });
  const progress = useMemo(() => loadCommandProgress(), [selected]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  // Centre pop dialog: Esc closes, focus moves in on open and
  // returns to the opener on close, Tab stays inside (trap).
  useEffect(() => {
    if (!selected) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSelected(null); return; }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      )).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0]; const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnFocusRef.current?.focus?.();
    };
  }, [selected]);

  const open = (id: string) => { recordWorkspaceVisit(id); setSelected(id); setTab('screen'); };
  const applyRoute = (r: CryptoRoute | null) => {
    if (!r) return;
    setCategory(r.categoryId); sessionSet('mti6_cg58_category', r.categoryId);
    if (r.workspaceId) open(r.workspaceId);
  };
  useEffect(() => {
    applyRoute(consumePendingRoute());
    const onRoute = (e: Event) => applyRoute((e as CustomEvent<CryptoRoute>).detail);
    window.addEventListener('mti6:crypto-route', onRoute);
    return () => window.removeEventListener('mti6:crypto-route', onRoute);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const togglePin = (id: string) => {
    const next = [...sharedTogglePin({ selectedId: selected, pinnedIds: pinned }, id).pinnedIds];
    setPinned(next); sessionSet('mti6_cg58_pinned', JSON.stringify(next));
  };
  const pickCategory = (id: string) => { setCategory(id); sessionSet('mti6_cg58_category', id); };
  const pickSize = (s: PopSize) => { setSize(s); sessionSet('mti6_cg58_size', s); };

  const visible = category === 'all' ? CRYPTO_WORKSPACES
    : CRYPTO_WORKSPACES.filter((w) => categoryForWorkspace(w.id)?.id === category);
  const sel = CRYPTO_WORKSPACES.find((w) => w.id === selected) ?? null;
  const selStructured = selected ? structuredPanelFor(selected) : null;
  const selLive = selected ? workspaceLiveMountFor(selected) : null;

  const chip = (id: string, style?: React.CSSProperties) => {
    const w = CRYPTO_WORKSPACES.find((x) => x.id === id)!;
    const cat = categoryForWorkspace(id);
    const mastery = progress.perWorkspace[id]?.mastery ?? 'UNDISCOVERED';
    const dim = category !== 'all' && cat?.id !== category;
    return (
      <button key={id} type="button" onClick={() => open(id)} style={style}
        title={`${w.title} — ${cat?.label} — ${mastery}`}
        className={`min-h-[44px] max-w-[150px] rounded-full border px-2 py-1 font-mono text-[10px] leading-tight transition hover:brightness-150 md:max-w-[104px] md:text-[9px] lg:max-w-[132px] lg:text-[10px] ${dim ? 'opacity-30' : ''} ${selected === id ? 'bg-[#8B5CFF] text-white' : 'bg-[#0b0b0b]/90 text-white'}`}
        // accent border per category (navigation colour, not status)
        ref={undefined}>
        <span style={{ color: selected === id ? '#fff' : cat?.accent }}>●</span> {w.title.replace(/ Center| Command Center/g, '')}
        {mastery === 'SEASONED' ? ' ★' : mastery === 'PRACTICED' ? ' ◆' : mastery === 'DISCOVERED' ? ' ✓' : ''}
        {pinned.includes(id) ? ' 📌' : ''}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      <CryptoCommandStrip />
      {/* Layer rail: 8 master categories + All (toggle/select) */}
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Crypto categories">
        {[{ id: 'all', label: 'ALL 58', accent: '#B8B8B8' }, ...CRYPTO_CATEGORIES].map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={category === c.id}
            onClick={() => pickCategory(c.id)}
            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${category === c.id ? 'bg-[#00B7FF] font-bold text-black' : 'border-white/20 bg-[#101010] text-white'}`}>
            <span style={{ color: category === c.id ? '#000' : c.accent }}>●</span> {c.label.toUpperCase()}
            {'workspaceIds' in c ? ` · ${(c as { workspaceIds: string[] }).workspaceIds.length}` : ''}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 font-mono text-[10px] text-[#B8B8B8]">
          SELECT SCREEN
          <select aria-label="Select one of the 58 crypto screens" value={selected ?? ''}
            onChange={(e) => { if (e.target.value) open(e.target.value); }}
            className="min-h-[44px] rounded-lg border border-[#00B7FF]/50 bg-[#050505] px-2 font-mono text-[11px] text-white">
            <option value="">— 58 screens —</option>
            {CRYPTO_CATEGORIES.map((c) => (
              <optgroup key={c.id} label={c.label}>
                {c.workspaceIds.map((id) => {
                  const w = CRYPTO_WORKSPACES.find((x) => x.id === id)!;
                  return <option key={id} value={id}>{w.title}</option>;
                })}
              </optgroup>
            ))}
          </select>
        </label>
      </div>

      {pinned.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-[#B8B8B8]">
          <span>PINNED (SESSION):</span>
          {pinned.map((id) => chip(id))}
        </div>
      )}

      {/* The big Crypto Globe: sphere center, 58 selections surround */}
      <div className="relative overflow-hidden rounded-2xl border border-[#00B7FF]/30 bg-[#050505] p-4"
        style={{ backgroundImage: 'radial-gradient(700px 420px at 50% 45%, rgba(139,92,255,0.22), transparent 65%), radial-gradient(500px 320px at 50% 45%, rgba(0,183,255,0.14), transparent 60%)' }}>
        <div className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full md:block lg:h-[430px] lg:w-[430px]"
          style={{
            background: 'radial-gradient(circle at 35% 30%, rgba(0,183,255,0.35), rgba(139,92,255,0.18) 45%, rgba(5,5,5,0.9) 78%)',
            boxShadow: '0 0 90px rgba(0,183,255,0.35), inset 0 0 70px rgba(139,92,255,0.35)',
            border: '1px solid rgba(0,183,255,0.45)',
          }} aria-hidden="true" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-center md:block" aria-hidden="true">
          <p className="font-mono text-sm font-bold tracking-widest text-white">CRYPTO GLOBE</p>
          <p className="font-mono text-[10px] text-[#B8B8B8]">58 SCREENS · {progress.discovered} DISCOVERED</p>
          <p className="font-mono text-[10px] text-[#8B5CFF]">STAR COMMANDS · EXECUTION DISABLED</p>
        </div>
        {/* Surrounding ring: tablet (md, scaled) + large screens */}
        <div className="relative hidden min-h-[680px] md:block lg:min-h-[760px]">
          {CRYPTO_WORKSPACES.map((w, i) => {
            // Two concentric rings (alternating) so 58 chips have
            // perimeter room at tablet width instead of overlapping
            // on one ring; each ring carries 29 chips.
            const ring = i % 2;
            const slot = Math.floor(i / 2);
            const angle = (slot / Math.ceil(CRYPTO_WORKSPACES.length / 2)) * Math.PI * 2 - Math.PI / 2 + (ring ? Math.PI / 29 : 0);
            const rx = ring ? 33 : 46; const ry = ring ? 34 : 47;
            const x = 50 + rx * Math.cos(angle); const y = 50 + ry * Math.sin(angle);
            return chip(w.id, {
              position: 'absolute', left: `${x}%`, top: `${y}%`,
              transform: 'translate(-50%,-50%)',
              borderColor: categoryForWorkspace(w.id)?.accent,
            });
          })}
        </div>
        {/* Phone: all 58 grouped by category — non-selected
            categories dimmed, never hidden. */}
        <div className="relative space-y-3 md:hidden">
          {/* Phone still opens on the Crypto Globe: compact sphere
              header above the grouped 58 (never chips-only). */}
          <div className="relative mx-auto flex h-[180px] w-[180px] items-center justify-center rounded-full text-center"
            style={{
              background: 'radial-gradient(circle at 35% 30%, rgba(0,183,255,0.35), rgba(139,92,255,0.18) 45%, rgba(5,5,5,0.9) 78%)',
              boxShadow: '0 0 60px rgba(0,183,255,0.35), inset 0 0 50px rgba(139,92,255,0.35)',
              border: '1px solid rgba(0,183,255,0.45)',
            }} aria-hidden="true">
            <div>
              <p className="font-mono text-sm font-bold tracking-widest text-white">CRYPTO GLOBE</p>
              <p className="font-mono text-[10px] text-[#B8B8B8]">58 SCREENS · {progress.discovered} DISCOVERED</p>
              <p className="font-mono text-[10px] text-[#8B5CFF]">STAR COMMANDS · EXECUTION DISABLED</p>
            </div>
          </div>
          {CRYPTO_CATEGORIES.map((c) => (
            <div key={c.id} className="space-y-1.5">
              <p className="font-mono text-[10px] font-bold" style={{ color: c.accent }}>
                {c.label.toUpperCase()} · {c.workspaceIds.length}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {c.workspaceIds.map((id) => chip(id, { borderColor: c.accent }))}
              </div>
            </div>
          ))}
          <p className="font-mono text-[9px] text-[#B8B8B8]">
            ALL 58 SHOWN — {category === 'all' ? 'NO CATEGORY FILTER' : `${visible.length} IN THE SELECTED CATEGORY, THE REST DIMMED`}.
          </p>
        </div>
      </div>

      {/* Center pop: selected screen large over the sphere */}
      {sel && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4" role="dialog" aria-modal="true" aria-label={sel.title} onClick={(e) => { if (e.target === e.currentTarget) setSelected(null); }}>
          <div ref={dialogRef} className={`flex w-full flex-col overflow-hidden rounded-2xl border border-[#8B5CFF]/60 bg-[#0b0b0b] shadow-[0_0_60px_rgba(139,92,255,0.35)] ${SIZE_CLASS[size]}`}>
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 p-2.5">
              <span className="mr-1 font-mono text-xs font-bold text-white">{sel.title}</span>
              <span className="font-mono text-[9px] text-[#B8B8B8]">
                {categoryForWorkspace(sel.id)?.label} · {selLive ? 'LIVE PANEL' : selStructured ? selStructured.state : 'LIVE PANEL'} · {progress.perWorkspace[sel.id]?.mastery}
              </span>
              <span className="ml-auto flex flex-wrap items-center gap-1">
                {(['screen', 'mission', 'progress'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setTab(t)}
                    className={`min-h-[44px] rounded border px-2.5 font-mono text-[9px] ${tab === t ? 'bg-[#00B7FF] font-bold text-black' : 'border-white/20 text-white'}`}>
                    {t.toUpperCase()}
                  </button>
                ))}
                <span className="hidden items-center gap-1 sm:flex">
                {(['S', 'M', 'L', 'XL'] as PopSize[]).map((s) => (
                  <button key={s} type="button" onClick={() => pickSize(s)} aria-label={`Resize pop ${s}`}
                    className={`min-h-[44px] rounded border px-2.5 font-mono text-[10px] ${size === s ? 'bg-[#8B5CFF] text-white' : 'border-white/20 text-white'}`}>{s}</button>
                ))}
                </span>
                <button type="button" onClick={() => togglePin(sel.id)}
                  className="min-h-[44px] rounded border border-white/20 px-2.5 font-mono text-[9px] text-white">
                  {pinned.includes(sel.id) ? 'UNPIN' : 'PIN'}
                </button>
                <button ref={closeRef} type="button" onClick={() => setSelected(null)} aria-label="Close screen"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 font-mono text-white">×</button>
              </span>
            </div>
            <div className="overflow-y-auto p-3">
              {tab === 'screen' && (
                <WorkspaceDetail id={sel.id} onBack={() => setSelected(null)}
                  onOpen={(id) => open(id)} onOpenWorld={onOpenWorld} />
              )}
              {tab === 'mission' && (
                <div className="space-y-2 font-mono text-[11px] text-[#B8B8B8]">
                  {selStructured ? (
                    <>
                      <p className="text-white">{selStructured.tribe} — {selStructured.assignment} (assignment only)</p>
                      <p>STATE: {selStructured.state}</p>
                      <p>WHY NO LIVE FIGURE: {selStructured.gap}</p>
                      <p>MISSION: {selStructured.mission}</p>
                      {selStructured.evidenceNeeded.map((e) => <p key={e}>EVIDENCE NEEDED: {e}</p>)}
                    </>
                  ) : (
                    <>
                      <p className="text-white">LIVE GOVERNED PANEL MOUNTED IN THIS SCREEN.</p>
                      {(selLive?.panels ?? []).map((p) => <p key={p.kind}>{p.kind.toUpperCase()}: {p.note}</p>)}
                      {(selLive?.notConnectedLegs ?? []).map((l) => (
                        <p key={l.id}>{l.title}: {l.state} — {l.reason}</p>
                      ))}
                      {!selLive && <p>Live panel mounts directly in the screen (lending / CW-6 depth).</p>}
                    </>
                  )}
                </div>
              )}
              {tab === 'progress' && (
                <div className="space-y-2 font-mono text-[11px] text-[#B8B8B8]">
                  <p className="text-white">MASTERY: {progress.perWorkspace[sel.id]?.mastery}</p>
                  <p>RECORDED VISITS: {progress.perWorkspace[sel.id]?.visits ?? 0}</p>
                  <p>RECORDED PRACTICE OUTCOMES: {progress.perWorkspace[sel.id]?.practiceOutcomes ?? 0}</p>
                  <p>LEVEL {progress.level} · {progress.xp} XP · DISCOVERED {progress.discovered}/{progress.total}</p>
                  <p>Mastery grows only from recorded visits and recorded DEX Practice outcomes — never from time passing or figures invented.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
