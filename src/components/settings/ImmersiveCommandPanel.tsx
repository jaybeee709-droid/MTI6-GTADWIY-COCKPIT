/* Immersive Command Interface + Sound & Voice Studio
 * (Daniel paste 2026-12-16 20:32). Maximum capability,
 * minimum clutter: bubbles zoom into focus windows, packs
 * and channel volumes are scrollable selectors, quiet /
 * vibration / reduced-motion are one-tap toggles. Sound
 * previews are labelled previews — a preview tap never
 * claims a profit, loss or alert happened. */
import React, { useState } from 'react';
import {
  ALERT_LEVELS, AUDIO_IDENTITIES, EXPERIENCE_MANAGERS, SCREEN_LAYOUTS,
  SONIC_PACKS, SONIC_PROFILES, UNIVERSAL_CONTROLS,
  loadStudioPrefs, makeZoomWindow, saveStudioPrefs, zoomTransition,
  type SoundChannel, type StudioPrefs, type ZoomWindow,
} from '../../immersive-command';
import {
  armSoundEngine, loadSoundPrefs, playSound, saveSoundPrefs,
  type VolumeLevel,
} from '../../sound-engine';
import { Badge, ScrollSelector, ToggleSwitch } from '../../screens/shared';

const VOLUMES: VolumeLevel[] = ['off', 'low', 'medium', 'high'];
const CHANNELS: { id: SoundChannel; label: string }[] = [
  { id: 'master', label: 'Master volume' },
  { id: 'interface', label: 'Interface volume' },
  { id: 'profitLoss', label: 'Profit/loss volume' },
  { id: 'alert', label: 'Alert volume' },
  { id: 'starVoice', label: 'STAR voice volume' },
  { id: 'tribeVoice', label: 'Tribe voice volume' },
  { id: 'ambience', label: 'Background ambience' },
];
const BUBBLES = ['World', 'Crypto', 'Earnings', 'Bots', 'Intelligence'];

export const ImmersiveCommandPanel: React.FC = () => {
  const [prefs, setPrefs] = useState<StudioPrefs>(() => loadStudioPrefs());
  const [zoom, setZoom] = useState<ZoomWindow | null>(null);

  const update = (next: StudioPrefs) => { setPrefs(next); saveStudioPrefs(next); };
  const preview = () => {
    armSoundEngine();
    const base = loadSoundPrefs();
    saveSoundPrefs({ enabled: true, volume: prefs.volumes.master });
    playSound('select', { prefs: { enabled: true, volume: prefs.volumes.master } });
    saveSoundPrefs(base);
  };

  const tapBubble = (id: string) => {
    armSoundEngine();
    if (zoom?.id === id && zoom.state !== 'closed') {
      const r = zoomTransition(zoom, 'close');
      if (r.cue) playSound(r.cue, { reducedMotion: prefs.reducedMotion });
      setZoom(null);
      return;
    }
    let w = makeZoomWindow(id, typeof window !== 'undefined' && window.innerWidth < 640);
    w = zoomTransition(w, 'tap').window;
    const r = zoomTransition(w, 'expand');
    if (r.cue) playSound(r.cue, { reducedMotion: prefs.reducedMotion });
    setZoom(zoomTransition(r.window, 'settled').window);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-white">Immersive Command Interface</h3>
        <Badge>{UNIVERSAL_CONTROLS.length} control kinds</Badge>
        <Badge>{SONIC_PACKS.length} sound packs</Badge>
        <Badge>{AUDIO_IDENTITIES.length} audio identities</Badge>
        <Badge>{EXPERIENCE_MANAGERS.length} experience managers</Badge>
        <Badge>{SCREEN_LAYOUTS.length} screen layouts</Badge>
        <Badge>Execution DISABLED</Badge>
      </div>
      <p className="text-xs text-[#B8B8B8]">
        Maximum capability, minimum clutter. Tap a bubble — it zooms into a
        focus window, tap again to return. STAR stays accessible throughout.
      </p>

      <div className="flex gap-2 overflow-x-auto pb-1" aria-label="Contextual zoom bubbles">
        {BUBBLES.map((b) => (
          <button
            key={b} type="button" onClick={() => tapBubble(b)}
            aria-pressed={zoom?.id === b}
            className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-semibold transition-transform duration-300 ${
              zoom?.id === b
                ? 'scale-105 border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                : 'border-white/10 bg-[#151515] text-[#B8B8B8]'}`}
          >{b}</button>
        ))}
      </div>
      {zoom && (
        <div className="rounded-2xl border border-[#00B7FF]/40 bg-[#101010] p-3">
          <p className="text-sm font-semibold text-white">{zoom.id} — zoom focus ({zoom.form})</p>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Selectors and expandable sections live in here, not spread across
            the screen. Financial actions stay separately permissioned.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {UNIVERSAL_CONTROLS.slice(0, 6).map((c) => <Badge key={c.kind}>{c.label}</Badge>)}
          </div>
        </div>
      )}

      <ScrollSelector
        label="Sonic Studio profile"
        options={SONIC_PROFILES.map((s) => ({ id: s.id, label: s.label }))}
        activeId="electric-command"
        onSelect={() => preview()}
      />
      <div className="flex flex-wrap gap-2" aria-label="Screen layouts">
        {SCREEN_LAYOUTS.map((s) => (
          <Badge key={s.screen}>{s.screen}{s.financialGuard === 'execution-disabled' ? ' · execution disabled' : ''}</Badge>
        ))}
      </div>
      <h4 className="text-sm font-semibold text-white">Sound &amp; Voice Studio</h4>
      <ScrollSelector
        label="Sound pack"
        options={SONIC_PACKS.map((p) => ({ id: p.id, label: p.label }))}
        activeId={prefs.pack}
        onSelect={(id) => { update({ ...prefs, pack: id as StudioPrefs['pack'] }); preview(); }}
      />
      {CHANNELS.map((ch) => (
        <div key={ch.id} className="flex items-center justify-between gap-2">
          <span className="text-xs text-[#B8B8B8]">{ch.label}</span>
          <ScrollSelector
            label={ch.label}
            options={VOLUMES.map((v) => ({ id: v, label: v }))}
            activeId={prefs.volumes[ch.id]}
            onSelect={(id) => update({
              ...prefs,
              volumes: { ...prefs.volumes, [ch.id]: id as VolumeLevel },
            })}
          />
        </div>
      ))}
      {([
        ['quietMode', 'Quiet mode (high/critical alerts only)'],
        ['vibration', 'Vibration on supported devices'],
        ['reducedMotion', 'Reduce animations and motion'],
      ] as const).map(([key, label]) => (
        <span key={key} className="flex items-center gap-2">
          <ToggleSwitch
            label={label} checked={prefs[key]}
            onChange={(next) => update({ ...prefs, [key]: next })}
          />
          <span className="text-xs text-[#B8B8B8]">{label}: {prefs[key] ? 'On' : 'Off'}</span>
        </span>
      ))}
      <button
        type="button" onClick={preview}
        className="min-h-[44px] rounded-full border border-white/10 bg-[#151515] px-4 text-sm text-white"
      >Preview sound (preview only — nothing happened)</button>

      <div className="flex flex-wrap gap-2" aria-label="Alert priority levels">
        {ALERT_LEVELS.map((a) => (
          <span key={a.level} className="rounded-full border px-3 py-1 text-xs"
            style={{ borderColor: a.color, color: a.color }}>
            {a.level} · priority {a.priority}
          </span>
        ))}
      </div>
      <p className="text-xs text-[#B8B8B8]">
        Profit sounds fire only on verified realized money. Unrealized,
        estimated and simulated results sound different and say so.
        Red appears only for a genuine active critical alert. Every
        sound has a visible equivalent.
      </p>
    </div>
  );
};

export default ImmersiveCommandPanel;
