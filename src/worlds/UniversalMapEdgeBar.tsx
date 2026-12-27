/* Shared small edge toggles for all four map windows (owner
 * Dec 26): VIEW / LAYERS / LIVE / DATA / MODE / SETTINGS /
 * EXPAND. Compact scrollable selector, closes after pick,
 * prefs persist. Appearance only — feeds stay honest. */
import React, { useState } from 'react';
import {
  MAP_SURFACES, SHARED_EDGE_TOGGLES, UNIVERSAL_MAP_PREFS_KEY,
  sanitizeUniversalMapPrefs, type MapSurfaceId,
} from '../universal-realistic-maps';
import { WORLD_MAP_VIEWS, WORLD_MAP_LAYERS } from '../world-map-fullscreen';
import { MapQualitySelector } from './MapQualitySelector';

const load = () => {
  try { return sanitizeUniversalMapPrefs(JSON.parse(localStorage.getItem(UNIVERSAL_MAP_PREFS_KEY) ?? 'null')); }
  catch { return sanitizeUniversalMapPrefs(null); }
};

export const UniversalMapEdgeBar: React.FC<{ surface: MapSurfaceId }> = ({ surface }) => {
  const [prefs, setPrefs] = useState(load);
  const [open, setOpen] = useState<string | null>(null);
  const me = MAP_SURFACES.find((s) => s.id === surface);
  const save = (next: typeof prefs) => {
    const clean = sanitizeUniversalMapPrefs(next);
    setPrefs(clean);
    try { localStorage.setItem(UNIVERSAL_MAP_PREFS_KEY, JSON.stringify(clean)); } catch { /* nicety */ }
  };
  const rows = (id: string): string[] => {
    if (id === 'view') return WORLD_MAP_VIEWS.map((v) => `${v.icon} ${v.label} — ${v.state === 'WIRED' ? v.blurb : 'NOT_CONNECTED'}`);
    if (id === 'layers') return (me?.layers ?? WORLD_MAP_LAYERS.map((l) => l.label));
    if (id === 'live') return ['🟢 LIVE verified current', '🟡 DELAYED provider-delayed', '🟠 STALE not current',
      '⚫ NOT_CONNECTED no source', '🔴 ERROR feed failure', 'Interpolation = ESTIMATED, never observed'];
    if (id === 'data') return [me?.note ?? '', 'NO_DATA stays NO_DATA — nothing invented'];
    if (id === 'mode') return ['🗺️ Map', "🎮 Free-Roam (Yahawah's World)", '🚁 Drone (virtual, never live footage)'];
    if (id === 'settings') return ['Appearance Studio: toggle size/color/edge', 'Prefs persist between sessions'];
    return ['⛶ EXPAND hides optional panels', 'Tap again to restore'];
  };
  return (
    <div aria-label={`Universal map controls — ${me?.label ?? surface}`}
      style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      <span className="font-mono text-[11px] text-[#00B7FF]">
        {me?.label} · {me?.size} · ONE ENGINE · {me?.renderer}
      </span>
      {SHARED_EDGE_TOGGLES.map((t) => (
        <button key={t.id} type="button" aria-expanded={open === t.id}
          aria-pressed={t.id === 'expand' ? prefs.expanded : undefined}
          title={t.note}
          onClick={() => {
            if (t.id === 'expand') save({ ...prefs, expanded: !prefs.expanded });
            setOpen(open === t.id ? null : t.id);
          }}
          className="min-h-[56px] rounded-full border border-[#00B7FF]/50 bg-black/80 px-4 font-mono text-[12px] text-white">
          {t.icon} {t.label}{t.id === 'expand' && prefs.expanded ? ' ✓' : ''}
        </button>
      ))}
      {/* 💎 QUALITY — HD/4K/8K Ultra ladder + profiles, same
          selector every map screen (owner Dec 26). */}
      <MapQualitySelector />
      {open && (
        <div role="listbox" aria-label={`${open} options`}
          style={{ flexBasis: '100%', maxHeight: 260, overflowY: 'auto' }}
          className="rounded-xl border border-[#00B7FF]/40 bg-black/90 p-3">
          {rows(open).map((r) => (
            <button key={r} type="button" role="option" aria-selected={prefs.toggle === open}
              onClick={() => { save({ ...prefs, toggle: open }); setOpen(null); }}
              className="block min-h-[56px] w-full rounded-lg px-3 text-left font-mono text-[13px] text-white hover:bg-[#0E1834]">
              {r}
            </button>
          ))}
        </div>
      )}
      {prefs.expanded && (
        <p className="font-mono text-[11px] text-[#B8B8B8]" style={{ flexBasis: '100%' }}>
          ⛶ EXPANDED — optional panels collapse; the map is the screen. Top bar + STAR stay.
        </p>
      )}
    </div>
  );
};
