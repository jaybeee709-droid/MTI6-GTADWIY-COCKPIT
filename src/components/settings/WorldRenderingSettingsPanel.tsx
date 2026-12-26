/* Settings → Appearance Studio → World Rendering (owner
 * Dec 26, 2026): map quality ladder (Auto/Standard/HD/Full
 * HD/Ultra HD 4K/Ultra 3D/8K Ultra/Custom), one-tap profiles
 * (Everyday/Cinematic/Maximum/Performance/Data Saving) and advanced
 * controls. One shared pref for every map screen; Auto
 * adjusts to the device so phones stay smooth. Resolution
 * targets are device-capped — an 8K setting cannot create
 * genuine 8K detail from lower-resolution source data.
 * Appearance only: affectsCanonical false. */
import React, { useEffect, useState } from 'react';
import {
  MAP_DISPLAY_MODES, MAP_QUALITY_MODES, MAP_QUALITY_PROFILES,
  applyMapQualityProfile, effectiveQuality, loadMapQualityPrefs,
  saveMapQualityPrefs,
  type MapQualityPrefs, type WorldRenderingControls,
} from '../../map-quality-modes';

const btn = (on: boolean) =>
  `min-h-[56px] rounded-lg border px-3 py-2 text-left font-mono text-sm font-bold text-white ${
    on ? 'border-[#00B7FF] bg-[#00B7FF]/15' : 'border-white/20 bg-white/5'}`;
const LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'] as const;

export const WorldRenderingSettingsPanel: React.FC = () => {
  const [prefs, setPrefs] = useState<MapQualityPrefs>(loadMapQualityPrefs);
  useEffect(() => {
    const f = () => setPrefs(loadMapQualityPrefs());
    window.addEventListener('mti6-quality', f);
    return () => window.removeEventListener('mti6-quality', f);
  }, []);
  const save = (next: MapQualityPrefs) => setPrefs(saveMapQualityPrefs(next));
  const setControl = <K extends keyof WorldRenderingControls>(
    key: K, value: WorldRenderingControls[K]) =>
    save({ ...prefs, quality: 'CUSTOM', profile: null,
      controls: { ...prefs.controls, [key]: value } });
  const eff = effectiveQuality(prefs.quality, {
    canvasWidth: typeof window !== 'undefined' ? window.innerWidth : null,
    devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : null,
    cores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? null : null,
    memoryGb: typeof navigator !== 'undefined'
      ? ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? null) : null,
  }, prefs.controls);
  const c = prefs.controls;

  const levelRow = (label: string, key: 'textureQuality' | 'terrainDetail' | 'buildingDetail') => (
    <div key={key}>
      <p className="font-mono text-xs font-bold text-white">{label}: {c[key]}</p>
      <div className="mt-1 grid grid-cols-4 gap-1" role="group" aria-label={label}>
        {LEVELS.map((l) => (
          <button key={l} type="button" aria-pressed={c[key] === l}
            onClick={() => setControl(key, l)} className={btn(c[key] === l)}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
  const toggleRow = (label: string, key: 'lightingShadows' | 'waterReflections' | 'atmosphere' | 'antiAliasing' | 'autoOptimize') => (
    <button key={key} type="button" aria-pressed={c[key]}
      onClick={() => setControl(key, !c[key])} className={btn(c[key])}>
      {c[key] ? '✓ ' : ''}{label} {c[key] ? 'ON' : 'OFF'}
    </button>
  );

  return (
    <section aria-label="World rendering: map quality, profiles and advanced controls"
      className="mt-4 rounded-xl border border-[#00B7FF]/50 bg-[#050505] p-4">
      <h3 className="font-mono text-xs font-bold tracking-widest text-white">
        💎 WORLD RENDERING — MAP QUALITY EVERY SCREEN
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
        World Map, Globe, Crypto, Earnings, Drone and Free-Roam share this one
        quality. 3D = depth, HD/4K/8K = resolution target, Ultra 3D = detail —
        they combine. Auto keeps phones smooth.
      </p>
      <p aria-live="polite" className="mt-2 font-mono text-xs font-bold text-[#00B7FF]">
        NOW: {eff.label}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group"
        aria-label="Map quality modes">
        {MAP_QUALITY_MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={prefs.quality === m.id}
            title={m.note}
            onClick={() => save({ ...prefs, quality: m.id, profile: null })}
            className={btn(prefs.quality === m.id)}>
            {prefs.quality === m.id ? '✓ ' : ''}{m.icon} {m.label}
            <span className="mt-1 block text-[10px] font-normal leading-snug text-[#B8B8B8]">
              {m.note}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 font-mono text-xs font-bold text-white">PROFILES — ONE TAP</p>
      <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Quality profiles">
        {MAP_QUALITY_PROFILES.map((p) => (
          <button key={p.id} type="button" aria-pressed={prefs.profile === p.id}
            onClick={() => save(applyMapQualityProfile(prefs, p.id))}
            className={btn(prefs.profile === p.id)}>
            {prefs.profile === p.id ? '✓ ' : ''}{p.icon} {p.label}
            <span className="mt-1 block text-[10px] font-normal leading-snug text-[#B8B8B8]">
              {p.combo} — {p.note}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 font-mono text-xs font-bold text-white">
        DISPLAY MODES — NOTHING REMOVED
      </p>
      <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Map display modes">
        {MAP_DISPLAY_MODES.map((d) => (
          <button key={d.id} type="button" aria-pressed={prefs.display === d.id}
            title={`${d.note} · ${d.state}`}
            onClick={() => save({ ...prefs, display: d.id })}
            className={btn(prefs.display === d.id)}>
            {d.icon} {d.label}
          </button>
        ))}
      </div>
      <p className="mt-4 font-mono text-xs font-bold text-white">
        ADVANCED — TAPPING ANY SETS CUSTOM
      </p>
      <div className="mt-2 grid gap-3">
        <div>
          <p className="font-mono text-xs font-bold text-white">
            Rendering resolution scale: {c.resolutionScale.toFixed(2)}
          </p>
          <div className="mt-1 grid grid-cols-3 gap-1" role="group" aria-label="Rendering resolution scale">
            {[0.5, 0.75, 1].map((s) => (
              <button key={s} type="button" aria-pressed={c.resolutionScale === s}
                onClick={() => setControl('resolutionScale', s)}
                className={btn(c.resolutionScale === s)}>{s.toFixed(2)}</button>
            ))}
          </div>
        </div>
        {levelRow('Texture quality', 'textureQuality')}
        {levelRow('Terrain detail', 'terrainDetail')}
        {levelRow('Building detail', 'buildingDetail')}
        <div>
          <p className="font-mono text-xs font-bold text-white">
            Vegetation detail: {c.vegetationDetail}
          </p>
          <div className="mt-1 grid grid-cols-4 gap-1" role="group" aria-label="Vegetation detail">
            {(['OFF', 'LOW', 'MEDIUM', 'HIGH'] as const).map((l) => (
              <button key={l} type="button" aria-pressed={c.vegetationDetail === l}
                onClick={() => setControl('vegetationDetail', l)}
                className={btn(c.vegetationDetail === l)}>{l}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-xs font-bold text-white">
            Draw distance: {c.drawDistanceKm} km
          </p>
          <div className="mt-1 grid grid-cols-4 gap-1" role="group" aria-label="Draw distance">
            {[10, 50, 150, 500].map((d) => (
              <button key={d} type="button" aria-pressed={c.drawDistanceKm === d}
                onClick={() => setControl('drawDistanceKm', d)}
                className={btn(c.drawDistanceKm === d)}>{d}km</button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-mono text-xs font-bold text-white">
            Frame-rate target: {c.frameRateTarget} fps
          </p>
          <div className="mt-1 grid grid-cols-3 gap-1" role="group" aria-label="Frame-rate target">
            {([30, 60, 120] as const).map((f) => (
              <button key={f} type="button" aria-pressed={c.frameRateTarget === f}
                onClick={() => setControl('frameRateTarget', f)}
                className={btn(c.frameRateTarget === f)}>{f} fps</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {toggleRow('Lighting + shadows', 'lightingShadows')}
          {toggleRow('Water reflections', 'waterReflections')}
          {toggleRow('Atmospheric effects', 'atmosphere')}
          {toggleRow('Anti-aliasing', 'antiAliasing')}
          {toggleRow('Auto performance optimize', 'autoOptimize')}
        </div>
      </div>
      <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        Honest: targets step down to what this device + source imagery really
        have · Ultra/8K photoreal starts on your tap in the Earth panel,
        quota-guarded, never charges · prefs persist on this device · look
        only, nothing else in MTI6 changes.
      </p>
    </section>
  );
};
