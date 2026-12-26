/* Design Settings panel (owner Dec 19): reachable anywhere from
 * the pinned strip and from Settings. Every colour on the
 * platform — screens to bots — one tap, live preview, persisted.
 * Unset slot = platform default (identity colours stay). */
import { useEffect, useState } from 'react';
import { Palette, RotateCcw, X } from 'lucide-react';
import {
  DESIGN_PRESETS, DESIGN_SLOTS, applyDesign, loadDesign, saveDesign,
  type DesignGroup, type DesignSettings,
} from './design-settings';
import { applyAppearance, loadAppearance } from './appearance';
import { BotLabPanel } from './BotLabPanel';
import {
  EYE_COMFORT_EVENT, EYE_COMFORT_MODES, loadEyeComfort, setEyeComfort,
  type EyeComfortMode,
} from './eye-comfort';
import { WATER_DISPLAY_MODES, loadWaterDisplay, setWaterDisplay, type WaterDisplayMode } from './water-display';

const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-4 text-base font-bold';
const GROUPS: DesignGroup[] = ['Screens', 'Bots', 'STAR App'];

export function DesignSettingsPanel({ onClose, embedded = false }: { onClose?: () => void; embedded?: boolean }) {
  const [design, setDesign] = useState<DesignSettings>(loadDesign);
  const [group, setGroup] = useState<DesignGroup>('Screens');
  const [note, setNote] = useState('');
  const [eyeMode, setEyeMode] = useState<EyeComfortMode>(loadEyeComfort);
  const [waterMode, setWaterMode] = useState<WaterDisplayMode>(loadWaterDisplay);
  // Stay in sync when Eye Comfort changes elsewhere (bar, STAR).
  useEffect(() => {
    const onEye = (e: Event) =>
      setEyeMode((e as CustomEvent<{ mode: EyeComfortMode }>).detail?.mode ?? loadEyeComfort());
    window.addEventListener(EYE_COMFORT_EVENT, onEye);
    return () => window.removeEventListener(EYE_COMFORT_EVENT, onEye);
  }, []);

  const commit = (next: DesignSettings, msg: string) => {
    setDesign(next); saveDesign(next);
    applyAppearance(loadAppearance()); // base theme first…
    applyDesign(next);                 // …owner overrides on top
    setNote(msg);
  };
  const pick = (id: string, label: string, value: string) =>
    commit({ overrides: { ...design.overrides, [id]: value }, presetId: null }, `${label} is now ${value} — everywhere, right now.`);
  const clear = (id: string, label: string) => {
    const overrides = { ...design.overrides }; delete overrides[id];
    commit({ overrides, presetId: null }, `${label} back to the platform colour.`);
  };

  const shell = embedded
    ? 'rounded-2xl border p-3 text-white'
    : 'fixed z-50 overflow-y-auto rounded-2xl border p-3 text-white shadow-2xl';
  return (
    <div role="dialog" aria-label="Design Settings — change any colour on the platform"
      className={shell}
      style={{
        ...(embedded ? {} : { left: 8, right: 8, bottom: 8, top: 64 }),
        background: 'var(--mti6-surface, #0A0A0A)', color: 'var(--mti6-text, #fff)',
        borderColor: 'var(--mti6-accent, #00B7FF)',
      }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xl font-extrabold">
          <Palette className="h-7 w-7" style={{ color: 'var(--mti6-accent, #00B7FF)' }} /> Design Settings
        </h2>
        {onClose && <button type="button" onClick={onClose} aria-label="Close Design Settings" className={`${btn} border-white/25`}><X className="h-5 w-5" /> Close</button>}
      </div>
      <p className="mt-2 text-base" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Your platform, your colours — screens, buttons, robes, jewels, Angels, STAR App.
        Tap a colour, it changes everywhere in this session and stays saved on this device.
        Anything you don&apos;t touch keeps its colour: the 12 skin shades and brown eyes stay yours until you say otherwise.
      </p>

      <h3 className="mt-4 text-lg font-bold">One-tap looks</h3>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Design presets">
        {DESIGN_PRESETS.map((p) => (
          <button key={p.id} type="button" aria-pressed={design.presetId === p.id}
            onClick={() => commit({ overrides: { ...p.overrides }, presetId: p.id }, `${p.label} applied to the whole platform.`)}
            className={btn}
            style={{ borderColor: p.overrides.accent ?? '#8B5CFF', background: design.presetId === p.id ? 'rgba(139,92,255,.25)' : 'transparent' }}>
            {p.label}
          </button>
        ))}
        <button type="button" className={`${btn} border-white/25`}
          onClick={() => commit({ overrides: {}, presetId: null }, 'All colours back to the platform design.')}>
          <RotateCcw className="h-5 w-5" /> Reset everything
        </button>
      </div>

      <h3 className="mt-4 text-lg font-bold">👁 Eye Comfort</h3>
      <p className="mt-1 text-base" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Warm soft colours, glow dimmed. Auto = day colours, warmer at night.
      </p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Eye Comfort mode">
        {EYE_COMFORT_MODES.map((m) => (
          <button key={m} type="button" aria-pressed={eyeMode === m} className={btn}
            style={{ borderColor: 'var(--mti6-accent, #00B7FF)',
              background: eyeMode === m ? 'rgba(94,214,197,.22)' : 'transparent' }}
            onClick={() => { setEyeComfort(m); setEyeMode(m);
              setNote(`Eye Comfort: ${m.toUpperCase()}.`); }}>
            {m.toUpperCase()}
          </button>
        ))}
      </div>

      <h3 className="mt-4 text-lg font-bold">🌊 Water — all maps</h3>
      <p className="mt-1 text-base" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Natural real-life water colour with a glow, everywhere water shows.
        Eye Comfort at night dims the glow automatically.
      </p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Water display mode">
        {WATER_DISPLAY_MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={waterMode === m.id} className={btn}
            style={{ borderColor: '#57E389', background: waterMode === m.id ? 'rgba(11,79,108,.55)' : 'transparent' }}
            onClick={() => { setWaterDisplay(m.id); setWaterMode(m.id); setNote(`Water: ${m.label} — ${m.blurb}.`); }}>
            {m.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Colour groups">
        {GROUPS.map((g) => (
          <button key={g} type="button" role="tab" aria-selected={group === g} onClick={() => setGroup(g)}
            className={btn} style={{ borderColor: 'var(--mti6-accent, #00B7FF)', background: group === g ? 'rgba(0,183,255,.18)' : 'transparent' }}>
            {g === 'Screens' ? '🖥️ Screens' : g === 'Bots' ? '👑 Bots' : '★ STAR App'}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
        {DESIGN_SLOTS.filter((s) => s.group === group).map((slot) => {
          const value = design.overrides[slot.id];
          return (
            <div key={slot.id} className="rounded-xl border border-white/15 p-3">
              <label htmlFor={`design-${slot.id}`} className="flex items-center gap-3 text-base font-bold">
                <input id={`design-${slot.id}`} type="color" aria-label={`${slot.label} colour`}
                  value={value ?? slot.fallback}
                  onChange={(e) => pick(slot.id, slot.label, e.target.value)}
                  style={{ width: 64, height: 56, border: 'none', background: 'none', cursor: 'pointer', padding: 0 }} />
                <span>{slot.label}<span className="block text-sm font-semibold" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>{slot.hint}</span></span>
              </label>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono text-sm">{value ?? 'platform colour'}</span>
                {value && (
                  <button type="button" onClick={() => clear(slot.id, slot.label)}
                    className="min-h-[44px] rounded-lg border border-white/25 px-3 text-sm font-bold">
                    Reset
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <BotLabPanel />
      <p role="status" aria-live="polite" className="mt-3 min-h-[24px] text-base font-semibold">{note}</p>
      <p className="text-sm" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Saved on this device ({Object.keys(design.overrides).length} colour{Object.keys(design.overrides).length === 1 ? '' : 's'} changed).
        Verified green, caution amber and alert red keep their meaning so warnings always read true.
      </p>
    </div>
  );
}
