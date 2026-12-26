/* Settings: Daniel chooses how STAR, the 12 Tribes, the
 * 7 Angels and workers look (owner Dec 23 2026). Six modes,
 * same team identity in every mode. Saves to the same local
 * preference the Live Digital Humans stage reads, so the
 * choice here is the look there. Appearance only: never
 * changes canonical data, IDs, taxonomy, provenance,
 * verification, financial state, permissions, authority,
 * routing, credentials or execution. Honest limits: 3D is
 * styled depth (not a photoreal 3D model yet); hologram is
 * an in-page projection, room AR/VR NOT_CONNECTED. */
import React, { useEffect, useState } from 'react';
import {
  APPEARANCE_MODES,
  loadAppearanceMode,
  saveAppearanceMode,
  loadGraphicsControl,
  saveGraphicsControl,
  readDeviceCaps,
  pickGraphics,
  type GraphicsControl,
  type AppearanceMode,
} from '../../appearance-modes';
import { WorldRenderingSettingsPanel } from './WorldRenderingSettingsPanel';

export const AppearanceModesSettingsPanel: React.FC = () => {
  const [control, setControl] = useState<GraphicsControl>(loadGraphicsControl);
  /* Live caps: rotate / resize / split-screen re-picks in
   * AUTO; a MANUAL tap still sticks and is never overridden. */
  const [caps, setCaps] = useState(readDeviceCaps);
  const auto = pickGraphics(caps);
  const [mode, setMode] = useState<AppearanceMode>(
    () => (loadGraphicsControl() === 'AUTO' ? auto.mode : loadAppearanceMode()));
  useEffect(() => {
    const sync = () => {
      const next = readDeviceCaps();
      setCaps(next);
      if (loadGraphicsControl() === 'AUTO') setMode(pickGraphics(next).mode);
    };
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);
    return () => {
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
    };
  }, []);
  const pick = (m: AppearanceMode) => {
    setMode(m); saveAppearanceMode(m);
    setControl('MANUAL'); saveGraphicsControl('MANUAL');
  };
  const pickAuto = () => {
    setControl('AUTO'); saveGraphicsControl('AUTO'); setMode(auto.mode);
  };
  const current = APPEARANCE_MODES.find((m) => m.id === mode);

  return (
    <section
      aria-label="Team appearance mode: choose arrows, realistic, 3D, live digital, hologram or robot"
      className="mb-4 rounded-xl border border-[#8B5CFF]/50 bg-[#050505] p-4"
    >
      <h3 className="font-mono text-xs font-bold tracking-widest text-white">
        TEAM LOOK — CHOOSE 1 OF 6 MODES
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
        How STAR, the Tribes, Angels and workers look. Same team, same colors,
        every mode. Your pick saves on this device and the Live Digital Humans
        stage uses it.
      </p>
      <p aria-live="polite" className="mt-2 font-mono text-xs font-bold text-[#00B7FF]">
        NOW: {current?.label} — {current?.blurb}
      </p>
      <div className="mt-3 rounded-lg border border-[#00B7FF]/40 bg-[#00B7FF]/5 p-3">
        <p className="font-mono text-xs font-bold text-white">GRAPHICS MODE</p>
        <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
          AUTO: bots read this device and set the best look. Weak device gets
          ARROWS, strong device gets LIVE DIGITAL / HOLOGRAM. Tap a mode below
          any time to override — your pick sticks.
        </p>
        <p aria-live="polite" className="mt-2 font-mono text-xs font-bold text-[#00B7FF]">
          {control === 'AUTO'
            ? `AUTO ON — device ${auto.tier}, bots set ${auto.mode.replace('_', ' ')} · animation ${auto.animation}`
            : `MANUAL — your pick ${mode.replace('_', ' ')} · device ${auto.tier}, bots would set ${auto.mode.replace('_', ' ')}`}
        </p>
        <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">{auto.reason}</p>
        <button type="button" aria-pressed={control === 'AUTO'} onClick={pickAuto}
          className={`mt-2 min-h-[56px] w-full rounded-lg border px-3 py-2 font-mono text-sm font-bold text-white ${
            control === 'AUTO' ? 'border-[#00B7FF] bg-[#00B7FF]/15' : 'border-white/20 bg-white/5'}`}>
          {control === 'AUTO' ? '✓ ' : ''}AUTO — BOTS SET BEST FOR THIS DEVICE
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" role="group"
        aria-label="Appearance modes">
        {APPEARANCE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() => pick(m.id)}
            className={`min-h-[64px] rounded-lg border px-3 py-2 text-left font-mono text-sm font-bold text-white ${
              mode === m.id
                ? 'border-[#00B7FF] bg-[#00B7FF]/15'
                : 'border-white/20 bg-white/5'
            }`}
          >
            {mode === m.id ? '✓ ' : ''}{m.label}
            <span className="mt-1 block text-[10px] font-normal leading-snug text-[#B8B8B8]">
              {m.blurb}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        Honest: 3D is a depth stage, not a photoreal 3D model yet · HOLOGRAM is
        a projection in the page, room AR/VR NOT_CONNECTED · look only, nothing
        else in MTI6 changes.
      </p>
      {/* Appearance Studio → World Rendering (owner Dec 26):
          HD/4K/8K Ultra quality ladder, profiles, advanced. */}
      <WorldRenderingSettingsPanel />
    </section>
  );
};
