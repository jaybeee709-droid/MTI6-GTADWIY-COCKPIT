/* Free-Roam / Drone HD compass mini-map (owner Dec 26, 2026).
 * In-world mini-map, top-right inside Free-Roam/Drone only —
 * distinct from removed screen chrome. Tap opens the big
 * full-screen map with view toggles + GPS settings. Landmask
 * lines from vendored Natural Earth (countries + US states),
 * electric blue; satellite picture is dated, movement layers
 * are labelled LIVE / NEAR-LIVE / NO_DATA in their panels. */
import React, { useEffect, useMemo, useState } from 'react';
import { getWorldGeo } from '../world-data';
import { MapQualitySelector } from './MapQualitySelector';

function landmaskPaths(): { countries: string; states: string } {
  const geo = getWorldGeo();
  if (!geo) return { countries: '', states: '' };
  const ring = (p: number[]) => {
    let d = '';
    for (let i = 0; i + 1 < p.length; i += 2) {
      const jump = i > 0 && Math.abs(p[i] - p[i - 2]) > 180;
      d += `${i === 0 || jump ? 'M' : 'L'}${p[i].toFixed(1)},${(-p[i + 1]).toFixed(1)}`;
    }
    return d + 'Z';
  };
  return {
    countries: geo.countries.flatMap((c) => c.p.map(ring)).join(''),
    states: geo.states.flatMap((s) => s.p.map(ring)).join(''),
  };
}

const LandmaskSvg: React.FC<{ className?: string }> = ({ className }) => {
  const paths = useMemo(landmaskPaths, []);
  return (
    <svg viewBox="-180 -90 360 180" className={className} role="img"
      aria-label="Landmask map: country lines worldwide, US state lines, electric blue"
      preserveAspectRatio="xMidYMid slice">
      <rect x="-180" y="-90" width="360" height="180" fill="#020B18" />
      <path d={paths.states} fill="none" stroke="rgba(0,140,255,.55)" strokeWidth="0.35" />
      <path d={paths.countries} fill="none" stroke="#00B7FF" strokeWidth="0.6" />
    </svg>
  );
};

export const RoamMiniMap: React.FC<{ placeLabel: string }> = ({ placeLabel }) => {
  const [big, setBig] = useState(false);
  useEffect(() => { // laneD2 a11y: aria-modal big map closes on Escape
    if (!big) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setBig(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [big]);
  const openOneMap = (detail: 'selector' | 'gps') => {
    setBig(false);
    window.dispatchEvent(new CustomEvent('mti6:open-onemap', { detail }));
  };
  return (
    <>
      {/* HD compass mini-map — top-right inside Free-Roam/Drone */}
      <button type="button" onClick={() => setBig(true)} aria-haspopup="dialog"
        aria-label={`GPS mini-map HD, ${placeLabel}. Tap for big full-screen map with toggles and GPS settings`}
        className="fixed right-2 top-2 z-[65] block overflow-hidden rounded-full border-2 border-[#00B7FF] bg-[#020B18] shadow-[0_0_18px_rgba(0,183,255,.5)]"
        style={{ width: 132, height: 132 }}>
        <LandmaskSvg className="h-full w-full" />
        <span aria-hidden className="absolute left-1/2 top-1 -translate-x-1/2 font-mono text-[11px] font-extrabold text-[#FFB020]">N▲</span>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 rounded bg-black/80 px-1.5 font-mono text-[9px] font-bold text-cyan-100">🧭 GPS · HD</span>
      </button>

      {big && (
        <div role="dialog" aria-modal="true" aria-label="Big full-screen GPS map"
          className="fixed inset-0 z-[95] flex flex-col bg-[#020B18] text-white">
          <div className="flex items-center gap-2 p-2">
            <p className="min-w-0 flex-1 truncate text-lg font-extrabold">🧭 GPS MAP — {placeLabel}</p>
            <MapQualitySelector />
            <button type="button" onClick={() => setBig(false)} autoFocus
              className="min-h-[56px] rounded-xl border-2 border-white/40 px-4 text-base font-extrabold">✕ CLOSE</button>
          </div>
          <div className="relative min-h-0 flex-1">
            <LandmaskSvg className="absolute inset-0 h-full w-full" />
            <span aria-hidden className="absolute right-3 top-2 font-mono text-sm font-extrabold text-[#FFB020]">N▲</span>
          </div>
          <div className="flex flex-wrap gap-2 p-2" role="group" aria-label="Map view toggles and GPS settings">
            <button type="button" onClick={() => openOneMap('selector')}
              className="min-h-[64px] flex-1 rounded-2xl border-2 border-cyan-300 bg-black/85 px-3 text-base font-extrabold text-cyan-100">
              🗺️ MAPS — flat · landmask · satellite · big globe</button>
            <button type="button" onClick={() => openOneMap('gps')}
              className="min-h-[64px] flex-1 rounded-2xl border-2 border-[#32D74B] bg-black/85 px-3 text-base font-extrabold text-green-100">
              🧭 GPS — guide me: pins, arrows, categories</button>
            <p className="w-full text-sm text-[#B8B8B8]">
              GPS settings: categories residents · houses · businesses · exchanges · earning · all;
              NAVIGATE character or TELEPHONE from a pin. Satellite picture is dated, never live video;
              movement layers label LIVE / NEAR-LIVE / NO_DATA honestly.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
