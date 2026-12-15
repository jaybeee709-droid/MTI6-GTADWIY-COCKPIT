/* Globe / Living World depth UI (Track 2): expandable recorded-
 * state bubbles + a collapsible depth panel (focus, layers,
 * themed rooms). All values come from src/globe-living-depth.ts
 * pure derivations over measured/recorded inputs — this file
 * renders, it never invents. Red only confirmed+active (the
 * model decides); absence reads NO_DATA, never green. */
import React from 'react';
import type { GlobeBubble, FocusSummary, LayerRow, RoomSummary, ExploreMode, TransportRoute, FederationRow } from '../globe-living-depth';

const TONE_CLASS: Record<string, string> = {
  red: 'border-[#FF3B30]/80 bg-[#FF3B30]/20 text-white shadow-[0_0_14px_rgba(255,59,48,.55)]',
  amber: 'border-[#FFB020]/70 bg-[#050505]/88 text-[#FFB020]',
  cyan: 'border-[#00B7FF]/35 bg-[#050505]/82 text-[#d7f3ff]',
  violet: 'border-[#8B5CFF]/50 bg-[#050505]/82 text-[#e6dcff]',
  neutral: 'border-white/25 bg-[#050505]/82 text-[#B8B8B8]',
};

/* 360px overlap law: left/right bubbles are capped at
 * calc(50vw - 3.75rem) below sm (left-14/right-14 insets), so a
 * left bubble ends before the centre line and a right bubble
 * starts after it — view/layers and focus/star can never overlap
 * horizontally at phone width; star also lifts above focus row. */
const BUBBLE_POS: Record<GlobeBubble['id'], string> = {
  view: 'left-14 top-12',
  layers: 'right-14 top-12',
  focus: 'left-14 bottom-14',
  star: 'right-14 bottom-24 md:right-24 md:bottom-14',
  execution: 'left-1/2 top-12 -translate-x-1/2 hidden md:block',
};

/** Expandable info bubbles: tap a bubble to see the recorded
 * lines and reality label behind it; tap again to collapse. */
export const GlobeDepthBubbles: React.FC<{ bubbles: GlobeBubble[] }> = ({ bubbles }) => {
  const [expanded, setExpanded] = React.useState<GlobeBubble['id'] | null>(null);
  return (
    <>
      {bubbles.map((b) => {
        const open = expanded === b.id;
        return (
          <span key={b.id} className={`absolute z-20 max-w-[min(260px,calc(50vw-3.75rem))] sm:max-w-[260px] ${BUBBLE_POS[b.id]}`}>
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${b.text} — ${open ? 'collapse' : 'expand'} recorded detail`}
              onClick={() => setExpanded(open ? null : b.id)}
              onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); setExpanded(null); } }}
              className={`block min-h-[44px] rounded-2xl rounded-bl-sm border px-2.5 py-1.5 text-left font-mono text-[10px] leading-snug backdrop-blur ${TONE_CLASS[b.tone] ?? TONE_CLASS.cyan}`}
            >
              {b.text} <span aria-hidden>{open ? '▾' : '▸'}</span>
            </button>
            {open && (
              <span className="mt-1 block rounded-xl border border-white/20 bg-[#050505]/94 p-2 font-mono text-[10px] leading-snug text-[#d7f3ff] backdrop-blur">
                <span className="mb-1 inline-block rounded border border-white/25 px-1 py-0.5 text-[10px] font-bold text-white">
                  REALITY: {b.reality}
                </span>
                {b.detail.map((line, i) => (
                  <span key={i} className="block">· {line}</span>
                ))}
              </span>
            )}
          </span>
        );
      })}
    </>
  );
};

export interface GlobeDepthPanelProps {
  focus: FocusSummary;
  layers: LayerRow[];
  rooms: RoomSummary[];
  onToggleLayer: (id: string) => void;
  onOpenTab: (tab: string) => void;
  /** Explore selector + transport routes (recorded state only). */
  explore?: { modes: ExploreMode[]; routes: TransportRoute[]; focusRecorded: boolean };
  /** Federation / acquisition recorded catalog rows. */
  federation?: FederationRow[];
  /** Recorded-focus provenance + bounded history lines (Lane W2-5). */
  recordedFocusLines?: string[];
}

/** Collapsible depth panel: focus summary, layer rows with their
 * recorded status contracts, and themed-room summaries staffed
 * only from recorded assignments. Closed by default so the map
 * stays full-screen; internal scroll only, never page scroll. */
export const GlobeDepthPanel: React.FC<GlobeDepthPanelProps> = ({
  focus, layers, rooms, onToggleLayer, onOpenTab, explore, federation, recordedFocusLines,
}) => {
  const [exploreMode, setExploreMode] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement | null>(null);
  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    if (open) { wasOpen.current = true; return; }
    if (wasOpen.current) { wasOpen.current = false; toggleRef.current?.focus(); }
  }, [open]);
  if (!open) {
    return (
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={false}
        aria-controls="mti6-globe-depth-panel"
        aria-label="Expand Globe depth panel — focus, layers, themed rooms"
        onClick={() => setOpen(true)}
        className="flex min-h-[44px] min-w-[44px] items-center rounded-md border border-white/25 bg-[#050505]/85 px-2 font-mono text-[10px] font-bold text-white backdrop-blur hover:border-[#00B7FF]/70"
      >
        DEPTH ▸
      </button>
    );
  }
  return (
    <section
      id="mti6-globe-depth-panel"
      aria-label="Globe depth — focus, layers, themed rooms"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }}
      className="fixed left-2 top-11 z-30 max-h-[68dvh] w-[min(340px,86vw)] space-y-3 overflow-y-auto rounded-xl border border-[#00B7FF]/40 bg-[#050505]/96 p-3 shadow-[0_0_30px_rgba(0,183,255,.25)] backdrop-blur"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold text-white">🌐 GLOBE DEPTH</span>
        <button
          type="button"
          aria-expanded={true}
          aria-label="Collapse Globe depth panel"
          onClick={() => setOpen(false)}
          className="flex h-11 w-11 items-center justify-center rounded-md border border-white/25 font-mono text-white"
        >
          ✕
        </button>
      </div>

      <div aria-label="Focus summary" className={`rounded-lg border p-2 ${TONE_CLASS[focus.tone] ?? TONE_CLASS.cyan}`}>
        <p className="font-mono text-[10px] font-bold text-white">
          FOCUS · {focus.headline}{' '}
          <span className="rounded border border-white/25 px-1 py-0.5 text-[10px]">{focus.reality}</span>
        </p>
        {focus.lines.map((line, i) => (
          <p key={i} className="font-mono text-[10px] leading-snug">{line}</p>
        ))}
        <button
          type="button"
          onClick={() => onOpenTab('intelligence')}
          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#00B7FF]/50 px-2 font-mono text-[10px] font-bold text-white"
        >
          WHAT’S HERE? → INTELLIGENCE
        </button>
      </div>

      <div aria-label="Layer depth">
        <p className="font-mono text-[10px] font-bold text-[#00B7FF]">LAYERS — RECORDED STATUS</p>
        {layers.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={l.state !== 'OFF'}
            aria-label={`${l.label} layer ${l.state} — toggle`}
            onClick={() => onToggleLayer(l.id)}
            className={`mt-1 block min-h-[44px] w-full rounded-lg border p-2 text-left ${
              l.state === 'FOCUSED'
                ? 'border-[#00B7FF]/70 bg-[#00B7FF]/10'
                : l.state === 'ON'
                  ? 'border-white/30 bg-[#101010]'
                  : 'border-white/12 bg-[#0b0b0b]'
            }`}
          >
            <span className="font-mono text-[10px] font-bold text-white">
              {l.label.toUpperCase()} · {l.state}{' '}
              <span className="rounded border border-white/25 px-1 py-0.5 text-[10px] text-[#B8B8B8]">{l.reality}</span>
            </span>
            <span className="block font-mono text-[10px] leading-snug text-[#B8B8B8]">{l.statusText}</span>
          </button>
        ))}
      </div>

      {explore && (
        <div aria-label="Explore selector">
          {/* Lane 28: recorded focus = saved viewpoint, violet STAR
              reticle treatment; never live tracking, no pulse loop. */}
          <div className="rounded-lg border border-[#8B5CFF]/50 bg-[#8B5CFF]/5 p-2">
            <p className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold text-white">
              <span aria-hidden className="text-[#8B5CFF]">⌜ ⌝</span>
              EXPLORE — RECORDED FOCUS ONLY
              <span className="rounded-full border border-[#8B5CFF]/70 px-1.5 py-0.5 text-[10px] font-bold text-[#8B5CFF]">
                RECORDED FOCUS
              </span>
            </p>
            <p className="mt-0.5 font-mono text-[10px] leading-snug text-[#B8B8B8]">
              Saved viewpoint — not live. Recorded focus never upgrades a mode or layer state.
            </p>
            {recordedFocusLines?.map((line) => (
              <p key={line} className="mt-0.5 font-mono text-[10px] leading-snug text-[#B8B8B8]">{line}</p>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1" role="group" aria-label="Explore modes">
            {explore.modes.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={exploreMode === m.id}
                aria-label={`Explore ${m.label} — ${m.state}`}
                onClick={() => { setExploreMode(exploreMode === m.id ? null : m.id); }}
                className={`min-h-[44px] rounded-lg border p-1.5 text-left font-mono text-[10px] font-bold text-white ${exploreMode === m.id ? 'border-[#00B7FF]/80 bg-[#00B7FF]/15' : 'border-white/20 bg-[#101010]'}`}
              >
                {m.icon} {m.label.toUpperCase()}
                <span className={`block text-[10px] font-normal ${m.state === 'RECORDED' ? 'text-[#d7f3ff]' : 'text-[#FFB020]'}`}>{m.state}</span>
              </button>
            ))}
          </div>
          {explore.modes.filter((m) => m.id === exploreMode).map((m) => (
            <div key={m.id} className="mt-1 rounded-lg border border-white/20 bg-[#0b0b0b] p-2">
              <p className="font-mono text-[10px] leading-snug text-[#d7f3ff]">{m.basis}</p>
              <button
                type="button"
                onClick={() => onOpenTab(m.routeTab)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#00B7FF]/50 px-2 font-mono text-[10px] font-bold text-white"
              >
                OPEN {m.routeTab.toUpperCase()} →
              </button>
            </div>
          ))}
          <p className="mt-2 font-mono text-[10px] font-bold text-[#00B7FF]">TRANSPORTATION ROUTES — ALL COUNTRIES</p>
          <div className="mt-1 flex flex-wrap gap-1" role="group" aria-label="Transportation route modes">
            {explore.routes.map((r) => (
              <span
                key={r.id}
                title={r.basis}
                aria-label={`${r.label} route — ${r.state}. ${r.basis}`}
                className={`rounded-md border px-1.5 py-1 font-mono text-[10px] ${r.state === 'RECORDED_STOPS_ONLY' ? 'border-[#00B7FF]/60 text-[#d7f3ff]' : 'border-white/20 text-[#B8B8B8]'}`}
              >
                {r.icon} {r.label} · {r.state === 'RECORDED_STOPS_ONLY' ? 'STOPS RECORDED' : 'NOT_CONNECTED'}
              </span>
            ))}
          </div>
          <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Route lines light up only when a routing provider connects — no line is drawn before then.
          </p>
        </div>
      )}

      {federation && (
        <div aria-label="Federation and acquisition recorded state">
          <p className="font-mono text-[10px] font-bold text-[#00B7FF]">FEDERATION &amp; ACQUISITION — RECORDED STATE</p>
          {federation.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-label={`Open ${f.label} — ${f.state}`}
              onClick={() => onOpenTab(f.routeTab)}
              className="mt-1 block min-h-[44px] w-full rounded-lg border border-white/20 bg-[#101010] p-2 text-left"
            >
              <span className="font-mono text-[10px] font-bold text-white">
                {f.label.toUpperCase()} · {f.state}{' '}
                <span className="rounded border border-white/25 px-1 py-0.5 text-[10px] text-[#B8B8B8]">{f.reality}</span>
              </span>
              <span className="block font-mono text-[10px] leading-snug text-[#B8B8B8]">{f.basis}</span>
            </button>
          ))}
        </div>
      )}

      <div aria-label="Themed rooms">
        <p className="font-mono text-[10px] font-bold text-[#8B5CFF]">THEMED ROOMS — RECORDED STAFFING</p>
        {rooms.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-label={`Open ${r.label} room on the Globe`}
            onClick={() => onOpenTab(r.routeTab)}
            className="mt-1 block min-h-[44px] w-full rounded-lg border bg-[#101010] p-2 text-left"
            style={{ borderColor: `${r.accent}66` }}
          >
            <span className="font-mono text-[10px] font-bold text-white">
              {r.icon} {r.label.toUpperCase()} · {r.presenceState}{' '}
              <span className="rounded border border-white/25 px-1 py-0.5 text-[10px] text-[#B8B8B8]">{r.reality}</span>
            </span>
            <span className="block font-mono text-[10px] leading-snug text-[#d7f3ff]">
              {r.holder} — {r.role} assignment · {r.taskLabel}
            </span>
            <span className="block font-mono text-[10px] leading-snug text-[#B8B8B8]">{r.presenceBasis}</span>
          </button>
        ))}
        <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
          Rooms are visual identity; only a recorded assignment/task is claimed as activity.
        </p>
      </div>
    </section>
  );
};
