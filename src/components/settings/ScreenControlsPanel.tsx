/* Per-screen toggles/selectors galore + zoom focus + sounds
 * (Daniel 2026-12-16 20:24). Tap a row: it zooms out into a
 * focus card. One tap on a toggle = on/off. One tap on a
 * selector option = picked. Sounds are local WebAudio tones
 * armed by the tap itself; mute + volume live here too. */
import React, { useMemo, useState } from 'react';
import { SCREEN_CONTROL_DECKS, SCREEN_CONTROL_COUNTS, type ScreenControl } from '../../screen-controls';
import {
  armSoundEngine, loadSoundPrefs, playSound, saveSoundPrefs,
  type SoundPrefs, type VolumeLevel,
} from '../../sound-engine';
import { Badge, ScrollSelector, ToggleSwitch } from '../../screens/shared';

export const ScreenControlsPanel: React.FC = () => {
  const [screenId, setScreenId] = useState(SCREEN_CONTROL_DECKS[0].screenId);
  const [focus, setFocus] = useState<ScreenControl | null>(null);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [prefs, setPrefs] = useState<SoundPrefs>(() => loadSoundPrefs());
  const deck = useMemo(
    () => SCREEN_CONTROL_DECKS.find((d) => d.screenId === screenId) ?? SCREEN_CONTROL_DECKS[0],
    [screenId],
  );

  const sound = (cue: Parameters<typeof playSound>[0]) => {
    armSoundEngine();
    playSound(cue, { prefs });
  };
  const updatePrefs = (next: SoundPrefs) => { setPrefs(next); saveSoundPrefs(next); };

  const toggleValue = (c: ScreenControl) => toggles[c.id] ?? c.defaultOn ?? false;
  const pickValue = (c: ScreenControl) => picks[c.id] ?? c.defaultOption ?? '';

  const controlRow = (c: ScreenControl, zoomed = false) => {
    const locked = c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED';
    return (
      <div
        key={c.id}
        className={`rounded-2xl border border-white/10 bg-[#151515] p-3 transition-transform duration-300 ${zoomed ? 'scale-100' : ''}`}
      >
        <button
          type="button"
          className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left"
          onClick={() => { sound(focus?.id === c.id ? 'zoom-out' : 'zoom-in'); setFocus(focus?.id === c.id ? null : c); }}
          aria-label={`Zoom focus ${c.label}`}
        >
          <span className="text-sm font-semibold text-white">{c.label}</span>
          <Badge>{c.state}</Badge>
        </button>
        <p className="mt-1 text-xs text-[#B8B8B8]">{c.detail}{c.gate ? ` ${c.gate}` : ''}</p>
        <div className="mt-2">
          {c.kind === 'toggle' ? (
            <span className="flex items-center gap-2">
              <ToggleSwitch
                label={c.label}
                checked={toggleValue(c)}
                disabled={locked}
                onChange={(next) => {
                  sound(next ? 'toggle-on' : 'toggle-off');
                  setToggles((t) => ({ ...t, [c.id]: next }));
                }}
              />
              <span className="text-xs text-[#B8B8B8]">{locked ? 'Locked' : toggleValue(c) ? 'On' : 'Off'}</span>
            </span>
          ) : (
            <ScrollSelector
              label={c.label}
              options={(c.options ?? []).map((o) => ({ id: o, label: o }))}
              activeId={pickValue(c)}
              onSelect={(id) => { sound('select'); setPicks((p) => ({ ...p, [c.id]: id })); }}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-white">
          Every Screen — Toggles &amp; Selectors
        </h3>
        <Badge>{SCREEN_CONTROL_COUNTS.screens} screens</Badge>
        <Badge>{SCREEN_CONTROL_COUNTS.controls} controls</Badge>
        <Badge>{SCREEN_CONTROL_COUNTS.toggles} toggles</Badge>
        <Badge>{SCREEN_CONTROL_COUNTS.selectors} selectors</Badge>
      </div>
      <p className="text-xs text-[#B8B8B8]">
        Tap a row to zoom focus, tap again to zoom back. One tap toggles on/off,
        one tap picks from a list. Locked gates stay locked; not-connected stays labelled.
      </p>

      {/* Immersive sound controls */}
      <div className="rounded-2xl border border-[#00B7FF]/30 bg-[#101010] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white">Immersive Sounds</span>
          <ToggleSwitch
            label="Immersive sounds"
            checked={prefs.enabled}
            onChange={(next) => {
              const p = { ...prefs, enabled: next };
              updatePrefs(p);
              armSoundEngine();
              playSound(next ? 'toggle-on' : 'toggle-off', { prefs: p });
            }}
          />
        </div>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          Clicks, zoom, win/lose, profit/loss (measured events only), alerts —
          generated on-device, no files. Sounds arm on your first tap.
        </p>
        <div className="mt-2">
          <ScrollSelector
            label="Sound volume"
            options={(['off', 'low', 'medium', 'high'] as VolumeLevel[])
              .map((v) => ({ id: v, label: v[0].toUpperCase() + v.slice(1) }))}
            activeId={prefs.volume}
            onSelect={(id) => {
              const p = { ...prefs, volume: id as VolumeLevel };
              updatePrefs(p);
              armSoundEngine();
              playSound('select', { prefs: p });
            }}
          />
        </div>
        <div className="mt-2">
          <ScrollSelector
            label="Preview sound"
            options={['click', 'zoom-in', 'zoom-out', 'alert', 'milestone']
              .map((id) => ({ id, label: id }))}
            activeId=""
            onSelect={(id) => sound(id as Parameters<typeof playSound>[0])}
          />
        </div>
      </div>

      <ScrollSelector
        label="Screen"
        options={SCREEN_CONTROL_DECKS.map((d) => ({
          id: d.screenId, label: d.screenId, badge: String(d.controls.length),
        }))}
        activeId={screenId}
        onSelect={(id) => { sound('select'); setScreenId(id); setFocus(null); }}
      />

      {focus ? (
        <div className="origin-center scale-[1.02] rounded-3xl border border-[#00B7FF]/50 bg-[#0d1420] p-2 shadow-[0_0_32px_rgba(0,183,255,0.25)] transition-transform duration-300">
          <p className="px-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#00B7FF]">
            Zoom focus — tap row to zoom back
          </p>
          {controlRow(focus, true)}
        </div>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2">
        {deck.controls.filter((c) => c.id !== focus?.id).map((c) => controlRow(c))}
      </div>
    </div>
  );
};
