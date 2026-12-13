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
 * World Globe home is unchanged — this is Crypto World's surface.
 * 2026-12-13 (Daniel, supersedes the earlier no-centre-text
 * direction): the Crypto Globe IS the platform logo globe —
 * the shared MTI6 electric-blue wireframe mark (realistic land
 * outline inside, lat/long grid, glowing rim/nodes, swivel
 * rings, smaller multicolour twinkling specks inside) with the
 * MTI6 GTADWIY writing nicely in the CENTRE, small and bright
 * as the outline, colours fitting each other. All 58 named
 * screens are individually pinned neatly around the outside,
 * each with a thin light electric-blue line going straight to
 * a small twinkling colourful star (category accent) at the
 * globe edge. Phone keeps the grouped all-58 named list under
 * a compact sphere with the same centre MTI6 GTADWIY. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CRYPTO_WORKSPACES } from '../crypto-workspaces-data';
import { CRYPTO_CATEGORIES, categoryForWorkspace } from '../crypto-categories';
import { loadCommandProgress, buildTradingCommandBrief, recordWorkspaceVisit } from '../crypto-progress';
import { loadPracticeState } from '../dex-practice';
import { consumePendingRoute, type CryptoRoute } from '../crypto-routing';
import { structuredPanelFor } from '../workspace-structured-panels';
import { workspaceLiveMountFor } from '../workspace-live-panels';
import { WorkspaceDetail } from '../screens/CryptoWorkspaces-detail';
import { Mti6GlobeMark } from '../Mti6GlobeMark';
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

/* Smaller multicolour interior lights (deterministic; twinkle
 * via .cg58-twinkle, stilled by prefers-reduced-motion). Kept
 * clear of the centre MTI6 GTADWIY writing. Stage coords:
 * centre 500,500, globe rim radius 344 of 1000. */
const INTERIOR_SPECK_COLORS = ['#8B5CFF', '#32D74B', '#00F0FF', '#2E7CFF', '#7DEFFF', '#C89BFF'];
const INTERIOR_SPECKS = Array.from({ length: 72 }, (_, i) => {
  const a = i * 2.399963; // golden angle spread
  const r = 40 + ((i * 137) % 280);
  let x = 500 + r * Math.cos(a); let y = 500 + r * Math.sin(a);
  if (Math.abs(y - 500) < 34 && Math.abs(x - 500) < 150) y += y < 500 ? -52 : 52;
  return { x, y, r: 1.4 + ((i * 29) % 17) / 10, fill: INTERIOR_SPECK_COLORS[i % INTERIOR_SPECK_COLORS.length], delay: (i % 12) * 0.35 };
});
/* Realistic continent land outline inside the globe (same
 * geography as the logo mark's land mask, drawn as an outline
 * in mark coordinates, scaled onto the stage). */
const LAND_OUTLINE_PATHS = [
  'M80 179 L96 150 L111 128 L138 112 L160 104 L188 108 L208 116 L224 132 L232 147 L218 164 L213 176 L224 188 L232 196 L214 210 L201 220 L186 212 L172 205 L160 224 L152 239 L140 230 L128 225 L118 240 L111 251 L104 228 L99 213 L84 206 L73 201 L76 188 Z',
  'M160 275 L178 264 L196 261 L210 276 L220 292 L214 320 L208 348 L196 378 L184 401 L174 378 L164 357 L154 330 L147 309 L150 290 Z',
  'M254 131 L272 116 L292 109 L310 116 L324 128 L316 146 L309 160 L292 168 L278 172 L264 164 L254 157 L250 143 Z',
  'M261 196 L288 188 L316 184 L334 200 L345 220 L338 256 L333 292 L314 322 L297 348 L284 320 L273 292 L260 264 L249 237 L252 214 Z',
  'M326 119 L362 108 L401 104 L426 120 L444 140 L436 166 L425 191 L402 200 L381 203 L372 222 L365 239 L354 216 L345 196 L331 178 L321 164 L320 140 Z',
  'M386 309 L412 303 L437 302 L446 320 L449 338 L430 350 L413 357 L396 350 L381 340 L380 322 Z',
];
const twinkleStar = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z`;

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

  const chip = (id: string, style?: React.CSSProperties, ring = false) => {
    const w = CRYPTO_WORKSPACES.find((x) => x.id === id)!;
    const cat = categoryForWorkspace(id);
    const mastery = progress.perWorkspace[id]?.mastery ?? 'UNDISCOVERED';
    const dim = category !== 'all' && cat?.id !== category;
    return (
      <button key={id} type="button" onClick={() => open(id)} style={style}
        title={`${w.title} — ${cat?.label} — ${mastery}`}
        className={`rounded-full border px-2 py-1 font-mono leading-tight transition hover:brightness-150 ${ring ? 'z-10 min-h-[30px] w-[92px] text-center text-[9px] lg:min-h-[38px] lg:w-[118px] lg:text-[10px]' : 'min-h-[44px] max-w-[150px] text-[10px] md:max-w-[104px] md:text-[9px] lg:max-w-[132px] lg:text-[10px]'} ${dim ? 'opacity-30' : ''} ${selected === id ? 'bg-[#8B5CFF] text-white' : 'bg-[#0b0b0b]/90 text-white'}`}
        // accent border per category (navigation colour, not status)
        ref={undefined}>
        <span className={ring ? 'line-clamp-2' : undefined}>
          <span style={{ color: selected === id ? '#fff' : cat?.accent }}>●</span> {w.title.replace(/ Center| Command Center/g, '')}
          {mastery === 'SEASONED' ? ' ★' : mastery === 'PRACTICED' ? ' ◆' : mastery === 'DISCOVERED' ? ' ✓' : ''}
          {pinned.includes(id) ? ' 📌' : ''}
        </span>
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

      {/* The big Crypto Globe = the platform logo globe: shared
          MTI6 wireframe sphere with MTI6 GTADWIY in the centre,
          all 58 named pins around the outside, thin light
          electric-blue line straight to a twinkling colourful
          star at the globe edge for each. */}
      <style>{`
        .cg58-twinkle { transform-box: fill-box; transform-origin: center; animation: cg58-twinkle 2.6s ease-in-out infinite; }
        @keyframes cg58-twinkle { 0%,100% { opacity: .45; transform: scale(.78); } 50% { opacity: 1; transform: scale(1.18); } }
        @media (prefers-reduced-motion: reduce) { .cg58-twinkle { animation: none; } }
      `}</style>
      <div className="relative overflow-hidden rounded-2xl border border-[#00CFFF]/30 bg-[#050505] p-4"
        style={{ backgroundImage: 'radial-gradient(700px 520px at 50% 50%, rgba(0,207,255,0.16), transparent 65%)' }}>
        {/* Tablet + large screens: square stage so every pin is
            the same length. Sphere box is 86% of the stage; the
            logo rim (r205 of 512) sits at 34.4% of the stage
            width from the centre (344 of 1000). Each thin light
            electric-blue connector line runs straight from the
            twinkling star at that edge out to its named chip,
            evenly spaced at 360/58 degrees. Chips lie along
            their pin (radial), flipped on the left half so the
            text never reads upside down. */}
        <div className="relative mx-auto hidden aspect-square w-full max-w-[760px] md:block lg:max-w-[980px]">
          <div className="pointer-events-none absolute left-1/2 top-1/2 w-[86%] -translate-x-1/2 -translate-y-1/2"
            data-cg58-centre-label="MTI6 GTADWIY">
            <Mti6GlobeMark showLabel className="h-auto w-full" />
          </div>
          <svg viewBox="0 0 1000 1000" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            {/* realistic land outline inside the globe */}
            <g transform="translate(500 500) scale(1.6797) translate(-256 -256)"
              fill="rgba(11,79,138,0.20)" stroke="#2E9BFF" strokeWidth="1.1" opacity="0.55">
              {LAND_OUTLINE_PATHS.map((d) => <path key={d} d={d} />)}
            </g>
            {/* smaller multicolour twinkling lights inside */}
            {INTERIOR_SPECKS.map((sp, i) => (
              <circle key={i} className="cg58-twinkle" cx={sp.x} cy={sp.y} r={sp.r}
                fill={sp.fill} style={{ animationDelay: `${sp.delay}s` }} />
            ))}
            {CRYPTO_WORKSPACES.map((w, i) => {
              const angle = (i / CRYPTO_WORKSPACES.length) * Math.PI * 2 - Math.PI / 2;
              const cos = Math.cos(angle); const sin = Math.sin(angle);
              const accent = categoryForWorkspace(w.id)?.accent ?? '#00CFFF';
              const dim = category !== 'all' && categoryForWorkspace(w.id)?.id !== category;
              const starX = 500 + 344 * cos; const starY = 500 + 344 * sin;
              return (
                <g key={w.id} data-cg58-pin={w.id} opacity={dim ? 0.15 : 0.95}>
                  {/* thin light electric-blue connector line, straight */}
                  <line data-cg58-connector={w.id}
                    x1={starX} y1={starY}
                    x2={500 + 398 * cos} y2={500 + 398 * sin}
                    stroke="#7DEFFF" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
                  {/* small twinkling colourful star at the globe edge */}
                  <path data-cg58-star={w.id} className="cg58-twinkle"
                    d={twinkleStar(starX, starY, 11)}
                    fill={accent} stroke="#D8F6FF" strokeWidth="1"
                    style={{ animationDelay: `${(i % 14) * 0.22}s`, filter: `drop-shadow(0 0 5px ${accent})` }} />
                  <circle cx={starX} cy={starY} r="2.4" fill="#FFFFFF" />
                </g>
              );
            })}
          </svg>
          {CRYPTO_WORKSPACES.map((w, i) => {
            const angleDeg = (i / CRYPTO_WORKSPACES.length) * 360 - 90;
            const angle = (angleDeg * Math.PI) / 180;
            const x = 50 + 44 * Math.cos(angle); const y = 50 + 44 * Math.sin(angle);
            const flip = angleDeg > 90 || angleDeg < -90;
            const rotate = flip ? angleDeg + 180 : angleDeg;
            return chip(w.id, {
              position: 'absolute', left: `${x}%`, top: `${y}%`,
              transform: `translate(-50%,-50%) rotate(${rotate}deg)`,
              borderColor: categoryForWorkspace(w.id)?.accent,
            }, true);
          })}
        </div>
        {/* Phone: all 58 grouped by category — non-selected
            categories dimmed, never hidden. */}
        <div className="relative space-y-3 md:hidden">
          {/* Phone still opens on the Crypto Globe: compact
              logo sphere with centre MTI6 GTADWIY above the
              grouped all-58 named list (never chips-only). */}
          <div className="relative mx-auto w-[220px]" data-cg58-centre-label="MTI6 GTADWIY">
            <Mti6GlobeMark showLabel className="h-auto w-full" />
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
