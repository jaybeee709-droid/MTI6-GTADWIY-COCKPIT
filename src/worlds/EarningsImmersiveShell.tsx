/* Earnings Immersive Shell + Map Center (2026-12-13, Daniel
 * 9:21 PM). Earnings World opens like DEX58 immersive, but the
 * centre is the master World Engine Map SMALLER (flat map, NOT
 * the Crypto Globe), earnings screen stars/chips sit around it,
 * and clicking a screen pops it immersive large centre over a
 * backdrop. Track A shell: Track B/C plug screen content via
 * `screens` records + `renderScreenContent`; defaults render an
 * honest structured screen (summary/evidence/sublayers).
 *
 * Navigation stars around the map are selectors, not places.
 * Geographic pins come only from sourced recorded locations
 * (earningsMapPins / D4); zero = NO_PINS said plainly. Colour
 * law: violet bots/STAR, blue navigation/live surface, grey
 * absence (never green), green only verified profit (none is
 * claimed here), red only confirmed alert (none rendered here).
 * No scores, UNKNOWN never zero-filled, no fake activity. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getWorldGeo } from '../world-data';
import type { EarningsOpportunity, EarningsSummary } from '../earnings-world';
import {
  DEFAULT_EARNINGS_IMMERSIVE_SCREENS, EARNINGS_AMOUNT_UNKNOWN,
  EARNINGS_POP_TABS, EARNINGS_SCREEN_GROUPS, earningsMapPins,
  earningsResizeAllowed, earningsStarTone, filterEarningsScreens,
  mergeEarningsScreens, starEarningsImmersiveLine, toggleSublayerPin,
  type EarningsImmersiveScreen, type EarningsPopSize,
  type EarningsPopTab, type EarningsScreenGroup, type WorkspaceMode,
} from '../earnings-immersive';
import type { WorldId } from '../app-types';

const SIZE_CLASS: Record<EarningsPopSize, string> = {
  S: 'max-w-xl max-h-[62dvh]', M: 'max-w-3xl max-h-[78dvh]',
  L: 'max-w-5xl max-h-[90dvh]',
};
const TONE_HEX: Record<string, string> = {
  'violet-bot': '#8B5CFF', 'electric-blue': '#00B7FF',
  'neutral-grey': '#B8B8B8',
  // green (verified profit) / red (confirmed alert) tones exist in
  // the contract but are never rendered by this shell: no verified
  // profit or confirmed alert is claimed on this surface.
};
const MODES: { id: WorkspaceMode; label: string }[] = [
  { id: 'AUTOMATIC', label: 'Automatic' },
  { id: 'MANUAL', label: 'Manual' },
  { id: 'MANUAL_BOT_ASSIST', label: 'Manual + Bot Assist' },
];
const sessionGet = (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const sessionSet = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* session only */ } };

const W = 960; const H = 480;
const px = (lon: number) => ((lon + 180) / 360) * W;
const py = (lat: number) => ((90 - Math.max(-60, Math.min(85, lat))) / 145) * H;

export const EarningsImmersiveShell: React.FC<{
  records: EarningsOpportunity[];
  summary: EarningsSummary;
  onOpenWorld?: (id: WorldId) => void;
  onSelectCategory?: (category: string) => void;
  /** Track B/C registry seam: replace-by-id or append screens. */
  screens?: EarningsImmersiveScreen[];
  /** Track B/C content seam for the SCREEN tab. */
  renderScreenContent?: (screen: EarningsImmersiveScreen) => React.ReactNode;
}> = ({ records, summary, onOpenWorld, onSelectCategory, screens: pluginScreens, renderScreenContent }) => {
  const { screens, errors } = useMemo(
    () => mergeEarningsScreens(DEFAULT_EARNINGS_IMMERSIVE_SCREENS, pluginScreens ?? []),
    [pluginScreens]);
  const [group, setGroup] = useState<EarningsScreenGroup | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<EarningsPopTab>('SCREEN');
  const [size, setSize] = useState<EarningsPopSize>(
    () => (sessionGet('mti6_earnimm_size') as EarningsPopSize) || 'L');
  const [pinnedSubs, setPinnedSubs] = useState<string[]>(() => {
    try {
      const v: unknown = JSON.parse(sessionGet('mti6_earnimm_pinned_subs') ?? '[]');
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
    } catch { return []; }
  });
  const [modes, setModes] = useState<Record<string, WorkspaceMode>>({});
  const [viewport, setViewport] = useState(() => ({
    w: typeof window === 'undefined' ? 1280 : window.innerWidth,
    h: typeof window === 'undefined' ? 800 : window.innerHeight,
  }));
  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const resizeAllowed = earningsResizeAllowed(viewport.w, viewport.h);

  const visible = filterEarningsScreens(screens, group);
  const sel = screens.find((s) => s.id === selectedId) ?? null;
  const { pins, state: pinState } = earningsMapPins(records);

  const landPath = useMemo(() => {
    const geo = getWorldGeo();
    if (!geo) return '';
    const parts: string[] = [];
    for (const f of geo.countries)
      for (const ring of f.p) {
        if (ring.length < 6) continue;
        let d = '';
        for (let i = 0; i + 1 < ring.length; i += 2)
          d += `${i === 0 ? 'M' : 'L'}${px(ring[i]).toFixed(1)},${py(ring[i + 1]).toFixed(1)}`;
        parts.push(d + 'Z');
      }
    return parts.join('');
  }, []);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!selectedId) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSelectedId(null); return; }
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
  }, [selectedId]);

  const open = (screen: EarningsImmersiveScreen) => {
    setSelectedId(screen.id);
    setTab('SCREEN');
    if (screen.canonicalRefs.length === 1) onSelectCategory?.(screen.canonicalRefs[0]);
  };
  const pickSize = (s: EarningsPopSize) => { setSize(s); sessionSet('mti6_earnimm_size', s); };
  const toggleSub = (id: string) => {
    const next = toggleSublayerPin(pinnedSubs, id);
    setPinnedSubs(next);
    sessionSet('mti6_earnimm_pinned_subs', JSON.stringify(next));
  };

  const chip = (screen: EarningsImmersiveScreen) => {
    const tone = TONE_HEX[earningsStarTone({ state: screen.state })];
    const dim = group !== 'ALL' && screen.group !== group;
    return (
      <button key={screen.id} type="button" onClick={() => open(screen)}
        aria-label={`Open ${screen.label} immersive screen (${screen.state})`}
        title={`${screen.label} — ${screen.group} — ${screen.state} — presented by ${screen.presenter}, STAR supervises`}
        className={`min-h-[44px] w-full rounded-full border bg-[#0b0b0b]/90 px-3 py-1.5 text-left font-mono text-[10px] leading-tight text-white transition hover:brightness-150 ${dim ? 'opacity-60' : ''}`}
        style={{ borderColor: tone }}>
        <span className="earnimm-star" style={{ color: tone }} aria-hidden="true">★</span>{' '}
        {screen.label}
        <span className="block text-[10px] text-[#B8B8B8]">
          {screen.state} · {screen.presenter}
          {screen.crossWorld ? ' · CROSS-WORLD, NEVER PINS HERE' : ''}
        </span>
      </button>
    );
  };

  const half = Math.ceil(screens.length / 2);
  const leftScreens = screens.slice(0, half);
  const rightScreens = screens.slice(half);

  const mapCentre = (
    <div className="relative mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#00B7FF]/40 bg-[#050505]"
      style={{ backgroundImage: 'radial-gradient(480px 260px at 50% 45%, rgba(0,183,255,.14), transparent 65%)' }}>
      <p className="px-3 pt-2.5 text-center font-mono text-[10px] font-bold tracking-widest text-white">
        WORLD ENGINE MAP — SMALLER CENTRE
        <span className="block font-normal tracking-normal text-[#B8B8B8]">
          master flat map with the Earnings filter · not the Crypto Globe
        </span>
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img"
        aria-label={`Smaller master World Engine Map centre. ${pinState === 'NO_PINS'
          ? 'NO_PINS: no sourced recorded location yet.'
          : `${pins.length} pin(s) from sourced recorded locations.`}`}>
        {landPath
          ? <path d={landPath} fill="#123524" stroke="#2f7d4f" strokeWidth={0.7} />
          : <text x={W / 2} y={H / 2} textAnchor="middle" fill="#B8B8B8" fontSize={16} fontFamily="monospace">
              MAP FLOOR UNAVAILABLE — NO_DATA
            </text>}
        {pins.map((pin) => (
          <g key={pin.recordId}>
            <circle cx={px(pin.lon)} cy={py(pin.lat)} r={12} fill={pin.color} opacity={0.25} />
            <path fill={pin.color} stroke="#050505" strokeWidth={1}
              d={`M${px(pin.lon)} ${py(pin.lat) - 10} L${px(pin.lon) + 3} ${py(pin.lat) - 3} L${px(pin.lon) + 10} ${py(pin.lat)} L${px(pin.lon) + 3} ${py(pin.lat) + 3} L${px(pin.lon)} ${py(pin.lat) + 10} L${px(pin.lon) - 3} ${py(pin.lat) + 3} L${px(pin.lon) - 10} ${py(pin.lat)} L${px(pin.lon) - 3} ${py(pin.lat) - 3} Z`} />
            <title>{`${pin.title} — ${pin.category}${pin.placeLabel ? ` · ${pin.placeLabel}` : ''} · UNVERIFIED · source: ${pin.provenance}`}</title>
          </g>
        ))}
      </svg>
      <p className="px-3 pb-3 text-center font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {pinState === 'NO_PINS'
          ? 'NO_PINS — honestly empty: no recorded opportunity carries a sourced real location yet. '
            + 'Screen stars around the map are selectors, not places.'
          : `${pins.length} STAR PIN(S) FROM SOURCED RECORDED LOCATIONS ONLY (UNVERIFIED, provenance on each).`}
      </p>
    </div>
  );

  const selRecords = sel
    ? summary.categories.filter((c) => sel.canonicalRefs.includes(c.category))
    : [];
  const related = sel
    ? sel.relatedIds.map((id) => screens.find((s) => s.id === id)).filter(
        (s): s is EarningsImmersiveScreen => !!s)
    : [];
  const pinnedSublayers = sel ? sel.sublayers.filter((s) => pinnedSubs.includes(s.id)) : [];

  return (
    <section aria-label="Earnings immersive screens around the World Engine Map"
      className="space-y-3 rounded-2xl border border-[#8B5CFF]/40 bg-[#0b0b0b]/80 p-3 sm:p-4">
      <style>{`
        @keyframes earnimm-twinkle { 0%,100% { opacity: .45; } 50% { opacity: 1; } }
        .earnimm-star { animation: earnimm-twinkle 3.2s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .earnimm-star { animation: none; } }
      `}</style>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-mono text-xs font-bold tracking-widest text-white">
          EARNINGS WORLD ENGINE — IMMERSIVE SCREENS
        </h2>
        <span className="rounded border border-[#8B5CFF]/50 bg-[#8B5CFF]/15 px-2 py-0.5 font-mono text-[10px] text-white">
          ★ STAR (HE/HIM) SUPERVISES · TRIBE PRESENTS
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          {screens.length} SCREENS · {pinState} · AMOUNTS UNKNOWN UNTIL SOURCED
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {starEarningsImmersiveLine(screens, records)}
      </p>
      {errors.length > 0 && (
        <p className="font-mono text-[10px] text-[#FFB020]">
          REGISTRY SEAM REFUSED: {errors.join(' · ')}
        </p>
      )}

      {/* Category filter */}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Earnings screen categories">
        {(['ALL', ...EARNINGS_SCREEN_GROUPS] as const).map((g) => (
          <button key={g} type="button" role="tab" aria-selected={group === g}
            onClick={() => setGroup(g)}
            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${group === g ? 'bg-[#00B7FF] font-bold text-black' : 'border-white/20 bg-[#0B1226] text-white'}`}>
            {g === 'ALL' ? `ALL ${screens.length}` : `${g.toUpperCase()} · ${filterEarningsScreens(screens, g).length}`}
          </button>
        ))}
      </div>

      {/* Tablet/desktop: screen stars around the smaller map centre */}
      <div className="hidden items-start gap-3 md:grid md:grid-cols-[minmax(150px,1fr)_minmax(0,1.6fr)_minmax(150px,1fr)]">
        <div className="space-y-1.5">{leftScreens.map(chip)}</div>
        {mapCentre}
        <div className="space-y-1.5">{rightScreens.map(chip)}</div>
      </div>

      {/* Phone: smaller map centre first, screens grouped, 44px */}
      <div className="space-y-3 md:hidden">
        {mapCentre}
        {EARNINGS_SCREEN_GROUPS.map((g) => {
          const inGroup = visible.filter((s) => s.group === g);
          if (inGroup.length === 0) return null;
          return (
            <div key={g} className="space-y-1.5">
              <p className="font-mono text-[10px] font-bold text-[#00B7FF]">
                {g.toUpperCase()} · {inGroup.length}
              </p>
              <div className="grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
                {inGroup.map(chip)}
              </div>
            </div>
          );
        })}
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          {group === 'ALL'
            ? `ALL ${screens.length} SCREENS SHOWN, GROUPED.`
            : `${visible.length} IN ${group.toUpperCase()} — SWITCH TO ALL FOR EVERY SCREEN.`}
        </p>
      </div>

      {/* Immersive pop: selected screen large centre over backdrop */}
      {sel && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
          role="dialog" aria-modal="true" aria-label={`${sel.label} immersive screen`}
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedId(null); }}>
          <div ref={dialogRef}
            className={`flex w-full flex-col overflow-hidden rounded-2xl border border-[#8B5CFF]/60 bg-[#0b0b0b] shadow-[0_0_60px_rgba(139,92,255,0.35)] ${resizeAllowed ? SIZE_CLASS[size] : 'max-w-3xl max-h-[92dvh]'}`}>
            <div className="flex flex-wrap items-center gap-1.5 border-b border-[#2E7CF6]/20 p-2.5">
              <span className="mr-1 font-mono text-sm font-bold text-white">
                <span style={{ color: TONE_HEX[earningsStarTone({ state: sel.state })] }}>★</span>{' '}
                {sel.label}
              </span>
              <span className="font-mono text-[10px] text-[#B8B8B8]">
                {sel.group.toUpperCase()} · {sel.state} · PIN RULE {sel.pinRule.replace(/_/g, ' ')}
              </span>
              <span className="ml-auto flex flex-wrap items-center gap-1">
                {EARNINGS_POP_TABS.map((t) => (
                  <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}
                    className={`min-h-[44px] rounded border px-2.5 font-mono text-[10px] ${tab === t ? 'bg-[#00B7FF] font-bold text-black' : 'border-white/20 text-white'}`}>
                    {t}
                  </button>
                ))}
                {resizeAllowed && (['S', 'M', 'L'] as EarningsPopSize[]).map((s) => (
                  <button key={s} type="button" onClick={() => pickSize(s)}
                    aria-label={`Resize immersive screen ${s}`} aria-pressed={size === s}
                    className={`min-h-[44px] min-w-[44px] rounded border px-2.5 font-mono text-[10px] ${size === s ? 'bg-[#8B5CFF] text-[#050505]' : 'border-white/20 text-[#050505]'}`}>
                    {s}
                  </button>
                ))}
                <button ref={closeRef} type="button" onClick={() => setSelectedId(null)}
                  aria-label="Close immersive screen"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 font-mono text-white">
                  ×
                </button>
              </span>
            </div>

            {/* Presenter strip: STAR supervises, Tribe presents */}
            <p className="border-b border-[#8B5CFF]/30 bg-[#8B5CFF]/10 px-3 py-2 font-mono text-[10px] leading-relaxed text-white">
              <span className="text-[#8B5CFF]">★</span> {sel.presenter} PRESENTS · STAR (HE/HIM)
              SUPERVISES — presentation only, never a role replacement. Bots prepare and
              recommend; Daniel decides. Execution DISABLED.
            </p>

            <div className="overflow-y-auto p-3">
              {tab === 'SCREEN' && (
                <div className="space-y-3">
                  {renderScreenContent ? renderScreenContent(sel) : (
                    <div className="space-y-2 font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                      <p className="text-white">{sel.summary}</p>
                      <p>EVIDENCE: {sel.evidence}</p>
                      <p>
                        CANONICAL EARNINGS 20 MAPPING:{' '}
                        {sel.canonicalRefs.length > 0
                          ? sel.canonicalRefs.join(' · ')
                          : 'none — labelled expansion lane, canonical 20 untouched'}
                      </p>
                      <p>AMOUNT / EARNINGS: {EARNINGS_AMOUNT_UNKNOWN} (never zero-filled).</p>
                      <p>
                        {sel.crossWorld
                          ? 'CROSS-WORLD SEAM: crypto belongs in DEX and CEX World; this screen never pins on the flat master map.'
                          : sel.pinRule === 'NEVER'
                            ? 'D4: this lane never carries location and never pins.'
                            : 'Pins only from a specific recorded opportunity with a sourced real location, else NO_PINS.'}
                      </p>
                      {sel.route && onOpenWorld && (
                        <button type="button"
                          onClick={() => { setSelectedId(null); onOpenWorld(sel.route as WorldId); }}
                          className="min-h-[44px] rounded-lg bg-[#00B7FF] px-4 font-mono text-[11px] font-bold text-black">
                          OPEN RELATED SCREEN: {sel.route.toUpperCase()}
                        </button>
                      )}
                    </div>
                  )}

                  {sel.modesSuited && (
                    <div className="flex flex-wrap items-center gap-1.5" role="group"
                      aria-label={`Operating mode for ${sel.label}`}>
                      <span className="font-mono text-[10px] text-[#B8B8B8]">MODE:</span>
                      {MODES.map((m) => {
                        const active = (modes[sel.id] ?? sel.defaultMode ?? 'MANUAL') === m.id;
                        return (
                          <button key={m.id} type="button" aria-pressed={active}
                            onClick={() => setModes((prev) => ({ ...prev, [sel.id]: m.id }))}
                            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${active ? 'bg-[#8B5CFF] text-[#050505]' : 'border-white/20 text-[#050505]'}`}>
                            {m.label}
                          </button>
                        );
                      })}
                      <span className="font-mono text-[10px] text-[#B8B8B8]">
                        automatic = observe/prepare only, never execute
                      </span>
                    </div>
                  )}

                  {/* Sublayer dock: pin/unpin, session only */}
                  <div className="space-y-1.5">
                    <p className="font-mono text-[10px] tracking-widest text-[#00B7FF]">
                      SUBLAYER DOCK — PIN TO KEEP IN VIEW (SESSION ONLY)
                    </p>
                    {pinnedSublayers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {pinnedSublayers.map((sub) => (
                          <span key={sub.id}
                            className="rounded-full border border-[#8B5CFF]/60 bg-[#8B5CFF]/15 px-3 py-2 font-mono text-[10px] text-white">
                            📌 {sub.label} · {sub.state}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {sel.sublayers.map((sub) => (
                        <div key={sub.id} className="rounded-lg bg-[#0E1834]/80 p-2.5">
                          <p className="font-mono text-[11px] text-white">
                            {sub.label}{' '}
                            <span className="text-[10px] text-[#B8B8B8]">{sub.state}</span>
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{sub.note}</p>
                          <button type="button" onClick={() => toggleSub(sub.id)}
                            aria-pressed={pinnedSubs.includes(sub.id)}
                            className="mt-1.5 min-h-[44px] rounded border border-white/20 px-3 font-mono text-[10px] text-white">
                            {pinnedSubs.includes(sub.id) ? 'UNPIN SUBLAYER' : 'PIN SUBLAYER'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'MISSION' && (
                <div className="space-y-2 font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                  <p className="text-white">
                    MISSION — {sel.presenter} presents, STAR (he/him) supervises.
                  </p>
                  <p>
                    Discover and record real, sourced entries for {sel.label}; keep provenance
                    and truth state on every record; prepare a shortlist for Daniel and stop
                    at his approval. Nothing is bought, sold, signed, or sent by a bot.
                  </p>
                  <p>STATE BAND: {sel.state} (qualitative — no numeric score exists).</p>
                  <p>EVIDENCE NEEDED: a recorded source before any figure, pin, or claim.</p>
                </div>
              )}

              {tab === 'PROGRESS' && (
                <div className="space-y-2 font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
                  <p className="text-white">PROGRESS — RECORDED ONLY</p>
                  {selRecords.length === 0 ? (
                    <p>
                      NO_DATA — this screen maps to no canonical Earnings category, so no
                      recorded-category progress is claimed for it. Amount: {EARNINGS_AMOUNT_UNKNOWN}.
                    </p>
                  ) : selRecords.map((c) => (
                    <p key={c.category}>
                      {c.category}: {c.state} · {c.records} recorded · {c.pins} pin(s) ·{' '}
                      {c.visits > 0 ? 'discovered ✓' : 'not yet discovered'}
                    </p>
                  ))}
                  <p>
                    Earnings World overall: discovered {summary.discovered}/{summary.total} ·{' '}
                    {summary.totalRecords} recorded · {summary.totalPins} honest pin(s).
                    Progress markers are never earnings.
                  </p>
                </div>
              )}

              {/* Related constellation, labelled */}
              {related.length > 0 && (
                <div className="mt-4 border-t border-[#2E7CF6]/20 pt-3">
                  <p className="font-mono text-[10px] tracking-widest text-[#00B7FF]">
                    RELATED CONSTELLATION — SAME GROUP / SHARED CANONICAL LANE / SEAM HOME
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {related.map((rel) => (
                      <button key={rel.id} type="button" onClick={() => open(rel)}
                        className="min-h-[44px] rounded-full border border-white/20 bg-[#0B1226] px-3 font-mono text-[10px] text-white">
                        <span style={{ color: TONE_HEX[earningsStarTone({ state: rel.state })] }}>★</span>{' '}
                        {rel.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
