/* 💎 QUALITY edge toggle (owner Dec 26, 2026): small button,
 * compact scrollable selector, closes after pick. Same selector
 * on every map screen — World Map, Globe, Crypto, Earnings,
 * Drone, Free-Roam. Picking saves one shared pref and
 * broadcasts to every mounted Earth; Ultra photoreal still
 * starts only on explicit tap in the Earth panel (quota
 * guard). Resolution targets are device-capped and labelled
 * honestly — 8K never fakes detail the source/device lacks. */
import React, { useEffect, useRef, useState } from 'react';
import {
  MAP_QUALITY_MODES, MAP_QUALITY_PROFILES, applyMapQualityProfile,
  effectiveQuality, loadMapQualityPrefs, saveMapQualityPrefs,
  type MapQualityId, type MapQualityPrefs,
} from '../map-quality-modes';

export const MapQualitySelector: React.FC<{
  onPick?: (quality: MapQualityId, prefs: MapQualityPrefs) => void;
  buttonClassName?: string;
  buttonStyle?: React.CSSProperties;
}> = ({ onPick, buttonClassName, buttonStyle }) => {
  const [prefs, setPrefs] = useState<MapQualityPrefs>(loadMapQualityPrefs);
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const f = () => setPrefs(loadMapQualityPrefs());
    window.addEventListener('mti6-quality', f);
    return () => window.removeEventListener('mti6-quality', f);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const caps = {
    canvasWidth: typeof window !== 'undefined' ? window.innerWidth : null,
    devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : null,
    cores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? null : null,
    memoryGb: typeof navigator !== 'undefined'
      ? ((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? null) : null,
  };
  const eff = effectiveQuality(prefs.quality, caps, prefs.controls);
  const current = MAP_QUALITY_MODES.find((m) => m.id === prefs.quality);

  const pick = (quality: MapQualityId, profile: string | null) => {
    /* Profile tap applies whole profile incl. its controls
     * (Data Saving low-detail set); plain quality tap keeps
     * Daniel's controls. */
    const next = saveMapQualityPrefs(profile
      ? applyMapQualityProfile(prefs, profile)
      : { ...prefs, quality, profile });
    setPrefs(next);
    setOpen(false);
    btnRef.current?.focus();
    onPick?.(quality, next);
  };

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button ref={btnRef} type="button" aria-expanded={open}
        aria-haspopup="listbox" title={eff.label}
        onClick={() => setOpen(!open)}
        className={buttonClassName
          ?? 'min-h-[56px] rounded-full border border-[#00B7FF]/50 bg-black/80 px-4 font-mono text-[12px] text-white'}
        style={buttonStyle}>
        💎 QUALITY {current?.label ?? 'Auto'}
      </button>
      {open && (
        <span role="listbox" aria-label="Map quality — Auto, Standard, HD, Full HD, Ultra HD 4K, Ultra 3D, 8K Ultra, Custom"
          className="rounded-xl border border-[#00B7FF]/40 bg-black/95 p-2"
          style={{
            position: 'absolute', right: 0, top: 'calc(100% + 6px)', zIndex: 60,
            width: 'min(320px, 92vw)', maxHeight: 380, overflowY: 'auto', display: 'block',
          }}>
          {MAP_QUALITY_MODES.map((m) => (
            <button key={m.id} type="button" role="option"
              aria-selected={prefs.quality === m.id}
              onClick={() => pick(m.id, null)}
              className="block min-h-[56px] w-full rounded-lg px-3 text-left font-mono text-[13px] text-white hover:bg-[#0E1834]">
              {m.icon} {m.label}{prefs.quality === m.id ? ' ✓' : ''}
              <span className="block text-[11px] text-[#B8B8B8]">{m.note}</span>
            </button>
          ))}
          <span className="block px-3 pb-1 pt-2 font-mono text-[11px] font-bold text-[#00B7FF]">
            PROFILES — ONE TAP
          </span>
          {MAP_QUALITY_PROFILES.map((p) => (
            <button key={p.id} type="button" role="option"
              aria-selected={prefs.profile === p.id}
              onClick={() => pick(p.quality, p.id)}
              className="block min-h-[56px] w-full rounded-lg px-3 text-left font-mono text-[13px] text-white hover:bg-[#0E1834]">
              {p.icon} {p.label}{prefs.profile === p.id ? ' ✓' : ''}
              <span className="block text-[11px] text-[#B8B8B8]">{p.combo} — {p.note}</span>
            </button>
          ))}
          <span aria-live="polite" className="block px-3 py-2 font-mono text-[11px] text-[#B8B8B8]">
            {eff.label}. Ultra/8K photoreal starts on your tap in the Earth panel — quota-guarded, never charges.
          </span>
        </span>
      )}
    </span>
  );
};
