/* One Map overlay (owner Dec 25, 2026): the little toggle
 * top-right on every map opens this — every map is ONE map.
 * Selector carries shared centre/zoom/filter/pin (src/one-map.ts)
 * to World Map / Crypto Globe / Earnings / World Engine /
 * Free-Roam / GPS. Crypto Globe + GPS are their own surfaces
 * here; the rest navigate to their world with state carried. */
import { useState } from 'react';
import { loadOneMap, saveOneMap, type OneMapId } from '../one-map';
import { OneMapCryptoGlobe } from './OneMapCryptoGlobe';
import { OneMapGps } from './OneMapGps';

const MAPS: Array<{ id: OneMapId; label: string; blurb: string; world?: string }> = [
  { id: 'world', label: '🗺️ WORLD MAP', blurb: 'Living Earth, map first', world: 'globe' },
  { id: 'crypto', label: '🌐 DEX AND CEX WORLD GLOBE', blurb: 'Twinkling stars · exchange lines · spin + zoom' },
  { id: 'stocks', label: '📈 STOCKS WORLD', blurb: '16 stock exchanges · 19 work screens · legal/paper', world: 'stocks' },
  { id: 'earnings', label: '💰 EARNINGS WORLD', blurb: 'Same Earth, earnings layer', world: 'earnings' },
  { id: 'engine', label: '⚙️ WORLD ENGINE', blurb: 'Same Earth in Bot Ops / Opportunities / Positions', world: 'bots' },
  { id: 'gps', label: '🧭 GPS MAP', blurb: 'Residents · businesses · exchanges · earning · all' },
  { id: 'freeroam', label: '🎮 FREE-ROAM', blurb: 'Zoom all the way in — character on the ground', world: 'gtadwiy' },
];

export function OneMapOverlay({ initial, onNavigate, onClose }: {
  initial: 'selector' | 'crypto' | 'gps';
  onNavigate: (worldId: string) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<'selector' | 'crypto' | 'gps'>(initial);
  const state = loadOneMap();
  const goFreeRoam = (lat: number, lon: number, label: string) => {
    saveOneMap({ lat, lon, placeLabel: label, map: 'freeroam', pin: { lat, lon, label } });
    try { sessionStorage.setItem('mti6_freeroam_entry', JSON.stringify({ lat, lon, label })); } catch { /* ignore */ }
    onClose();
    onNavigate('gtadwiy');
  };
  if (mode === 'crypto') return <OneMapCryptoGlobe onFreeRoam={goFreeRoam} onClose={onClose} />;
  if (mode === 'gps') return <OneMapGps onFreeRoam={goFreeRoam} onClose={onClose} />;
  return (
    <div role="dialog" aria-label="One Map selector" className="fixed inset-0 z-[90] overflow-y-auto bg-black/95 p-4 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-black tracking-wide">🗺️ ONE MAP — EVERY MAP</h2>
          <button type="button" onClick={onClose} aria-label="Close One Map"
            className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-xl border-2 border-cyan-300 text-2xl font-black">✕</button>
        </div>
        <p className="mt-2 text-base" style={{ color: 'var(--mti6-muted,#B8B8B8)' }}>
          Every map is the same map. Centre carries over: <b>{state.placeLabel}</b>
          {' '}({state.lat.toFixed(3)}, {state.lon.toFixed(3)}) · zoom {state.zoom}×
          {state.pin ? <> · 📍 {state.pin.label}</> : null}
        </p>
        <div className="mt-4 grid gap-3">
          {MAPS.map((m) => (
            <button key={m.id} type="button"
              onClick={() => {
                saveOneMap({ map: m.id });
                if (m.id === 'crypto') return setMode('crypto');
                if (m.id === 'gps') return setMode('gps');
                if (m.id === 'freeroam') return goFreeRoam(state.lat, state.lon, state.placeLabel);
                onClose();
                if (m.world) onNavigate(m.world);
              }}
              className="flex min-h-[72px] flex-col items-start justify-center rounded-2xl border-2 border-cyan-400/60 bg-[#001a33] px-5 py-3 text-left">
              <span className="text-xl font-extrabold">{m.label}</span>
              <span className="text-sm" style={{ color: 'var(--mti6-muted,#B8B8B8)' }}>{m.blurb}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 font-mono text-xs" style={{ color: 'var(--mti6-muted,#B8B8B8)' }}>
          ONE SHARED EARTH · ULTRA HD TAP-ONLY · NO TRACKING · RESIDENTS SIMULATED · UNKNOWN NEVER ZERO
        </p>
      </div>
    </div>
  );
}
