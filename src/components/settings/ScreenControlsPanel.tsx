/* Per-screen toggles/selectors galore + zoom focus + sounds
 * (Daniel 2026-12-16 20:24). Tap a row: it zooms out into a
 * focus card. One tap on a toggle = on/off. One tap on a
 * selector option = picked. Sounds are local WebAudio tones
 * armed by the tap itself; mute + volume live here too.
 *
 * Lane 6 perf/a11y: memoized panel + option lists, zoom rows
 * expose aria-expanded/controls, the zoom sheet is a labelled
 * region (focus-in on open, Escape closes, focus returns to
 * the row), an aria-live status is the visible equivalent of
 * every sound, and Studio reduced-motion + sound-off are
 * respected visibly instead of only in audio. */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SCREEN_CONTROL_DECKS, SCREEN_CONTROL_COUNTS, type ScreenControl } from '../../screen-controls';
import {
  armSoundEngine, loadSoundPrefs, playSound, saveSoundPrefs,
  type SoundPrefs, type VolumeLevel,
} from '../../sound-engine';
import { loadStudioPrefs } from '../../immersive-command';
import { silenceVisibleEquivalent } from '../../perf-a11y';
import { Badge, ScrollSelector, ToggleSwitch } from '../../screens/shared';
import { BottomSheet, ZoomSheet, usePhoneWidth } from '../mobile-sheets';
import { mobileSheetWiringFor } from '../../mobile-sheets';

const VOLUME_OPTIONS = (['off', 'low', 'medium', 'high'] as VolumeLevel[])
  .map((v) => ({ id: v, label: v[0].toUpperCase() + v.slice(1) }));
const PREVIEW_OPTIONS = ['click', 'zoom-in', 'zoom-out', 'alert', 'milestone']
  .map((id) => ({ id, label: id }));
const SCREEN_OPTIONS = SCREEN_CONTROL_DECKS.map((d) => ({
  id: d.screenId, label: d.screenId, badge: String(d.controls.length),
}));

export const ScreenControlsPanel = React.memo(function ScreenControlsPanel() {
  const [screenId, setScreenId] = useState(SCREEN_CONTROL_DECKS[0].screenId);
  const [focus, setFocus] = useState<ScreenControl | null>(null);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [prefs, setPrefs] = useState<SoundPrefs>(() => loadSoundPrefs());
  const [status, setStatus] = useState('');
  const reducedMotion = useMemo(() => loadStudioPrefs().reducedMotion, []);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const sheetTitleRef = useRef<HTMLParagraphElement | null>(null);
  const returnFocusTo = useRef<string | null>(null);
  const phone = usePhoneWidth();
  const [deckOpen, setDeckOpen] = useState(false);
  const deck = useMemo(
    () => SCREEN_CONTROL_DECKS.find((d) => d.screenId === screenId) ?? SCREEN_CONTROL_DECKS[0],
    [screenId],
  );
  /* Selector option lists per control, built once per deck —
   * hot list rows no longer rebuild arrays every render. */
  const optionsByControl = useMemo(() => {
    const map = new Map<string, { id: string; label: string }[]>();
    for (const c of deck.controls) {
      map.set(c.id, (c.options ?? []).map((o) => ({ id: o, label: o })));
    }
    return map;
  }, [deck]);

  const sound = useCallback((cue: Parameters<typeof playSound>[0]) => {
    armSoundEngine();
    playSound(cue, { prefs, reducedMotion });
  }, [prefs, reducedMotion]);
  const updatePrefs = useCallback((next: SoundPrefs) => {
    setPrefs(next); saveSoundPrefs(next);
  }, []);

  const closeFocus = useCallback((c: ScreenControl) => {
    returnFocusTo.current = c.id;
    setFocus(null);
    setStatus(`${c.label} zoom closed.`);
  }, []);

  /* Focus into the zoom sheet on open; back to the row on close. */
  useEffect(() => {
    if (focus) sheetTitleRef.current?.focus();
    else if (returnFocusTo.current) {
      rowRefs.current[returnFocusTo.current]?.focus();
      returnFocusTo.current = null;
    }
  }, [focus]);

  const toggleValue = (c: ScreenControl) => toggles[c.id] ?? c.defaultOn ?? false;
  const pickValue = (c: ScreenControl) => picks[c.id] ?? c.defaultOption ?? '';
  const silentNote = silenceVisibleEquivalent({
    muted: !prefs.enabled,
    volumeOff: prefs.enabled && prefs.volume === 'off',
    reducedMotion,
    zoomCue: true,
  });

  const controlRow = (c: ScreenControl, zoomed = false) => {
    const locked = c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED';
    const isFocused = focus?.id === c.id;
    return (
      <div
        key={c.id}
        className={`rounded-2xl border border-white/10 bg-[#151515] p-3 ${reducedMotion ? '' : 'transition-transform duration-300'}`}
      >
        <button
          type="button"
          ref={(el) => { if (!zoomed) rowRefs.current[c.id] = el; }}
          className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left"
          onClick={() => {
            sound(isFocused ? 'zoom-out' : 'zoom-in');
            if (isFocused) closeFocus(c);
            else {
              setFocus(c);
              setStatus(`${c.label} zoom focus open. Press Escape or tap the row again to close.`);
            }
          }}
          aria-label={`Zoom focus ${c.label}`}
          aria-expanded={focus?.id === c.id}
          aria-controls="mti6-screen-zoom-sheet"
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
                  setStatus(`${c.label}: ${next ? 'On' : 'Off'}.`);
                }}
              />
              <span className="text-xs text-[#B8B8B8]">{locked ? 'Locked' : toggleValue(c) ? 'On' : 'Off'}</span>
            </span>
          ) : (
            <ScrollSelector
              label={c.label}
              options={optionsByControl.get(c.id) ?? []}
              activeId={pickValue(c)}
              onSelect={(id) => {
                sound('select');
                setPicks((p) => ({ ...p, [c.id]: id }));
                setStatus(`${c.label}: ${id} selected.`);
              }}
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
      <p role="status" aria-live="polite" className="min-h-[1rem] text-xs text-[#B8B8B8]">
        {status || silentNote || ''}
      </p>

      {/* Immersive sound controls */}
      <div
        role="group"
        aria-label="Immersive sound controls"
        className="rounded-2xl border border-[#00B7FF]/30 bg-[#101010] p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-white">Immersive Sounds</span>
          <span className="flex items-center gap-2">
            <span className="text-xs text-[#B8B8B8]">{prefs.enabled ? 'On' : 'Off'}</span>
            <ToggleSwitch
              label="Immersive sounds"
              checked={prefs.enabled}
              onChange={(next) => {
                const p = { ...prefs, enabled: next };
                updatePrefs(p);
                armSoundEngine();
                playSound(next ? 'toggle-on' : 'toggle-off', { prefs: p });
                setStatus(next
                  ? 'Immersive sounds on.'
                  : 'Immersive sounds off — changes are still shown on screen.');
              }}
            />
          </span>
        </div>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          Clicks, zoom, win/lose, profit/loss (measured events only), alerts —
          generated on-device, no files. Sounds arm on your first tap.
          {silentNote ? ` ${silentNote}` : ''}
        </p>
        <div className="mt-2">
          <ScrollSelector
            label="Sound volume"
            options={VOLUME_OPTIONS}
            activeId={prefs.volume}
            onSelect={(id) => {
              const p = { ...prefs, volume: id as VolumeLevel };
              updatePrefs(p);
              armSoundEngine();
              playSound('select', { prefs: p });
              setStatus(`Sound volume: ${id}.`);
            }}
          />
        </div>
        <div className="mt-2">
          <ScrollSelector
            label="Preview sound"
            options={PREVIEW_OPTIONS}
            activeId=""
            onSelect={(id) => {
              sound(id as Parameters<typeof playSound>[0]);
              setStatus(prefs.enabled && prefs.volume !== 'off'
                ? `Preview: ${id} (preview only — nothing happened).`
                : `Preview silent — ${silentNote ?? 'sound is off.'}`);
            }}
          />
        </div>
      </div>

      {phone ? (
        <button
          type="button"
          onClick={() => { sound('open'); setDeckOpen(true); }}
          aria-haspopup="dialog" aria-expanded={deckOpen}
          data-mobile-sheet-trigger="bottom-sheet"
          className="flex min-h-[44px] w-full items-center justify-between rounded-2xl border border-[#00B7FF]/40 bg-[#101010] px-3 text-sm font-semibold text-white"
        >
          <span>{screenId} controls — {deck.controls.length} toggles &amp; selectors</span>
          <Badge>bottom sheet</Badge>
        </button>
      ) : null}

      {(!phone || deckOpen) && (() => {
        const deckBody = (
          <div className="space-y-3" data-screen-sheet={screenId}
            data-deck-form={phone ? 'bottom-sheet' : 'inline-deck'}>
            <ScrollSelector
              label="Screen"
              options={SCREEN_OPTIONS}
              activeId={screenId}
              onSelect={(id) => { sound('select'); setScreenId(id); setFocus(null); setStatus(`Screen controls: ${id}.`); }}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              {deck.controls.filter((c) => phone || c.id !== focus?.id).map((c) => controlRow(c))}
            </div>
            <p className="text-[11px] text-[#B8B8B8]">
              {mobileSheetWiringFor(screenId)?.deckFormPhone} on phone · zoom{' '}
              {mobileSheetWiringFor(screenId)?.zoomFormPhone} · Galaxy proof UNMEASURED
            </p>
          </div>
        );
        return phone ? (
          <BottomSheet label={`${screenId} controls`} onClose={() => { sound('zoom-out'); setDeckOpen(false); setFocus(null); }}>
            {deckBody}
          </BottomSheet>
        ) : deckBody;
      })()}

      {focus ? (
        <ZoomSheet label={focus.label} phone={phone} onClose={() => closeFocus(focus)}>
          <div
            id="mti6-screen-zoom-sheet"
            role="region"
            aria-labelledby="mti6-screen-zoom-title"
            onKeyDown={(e) => { if (e.key === 'Escape') closeFocus(focus); }}
            className={`origin-center rounded-3xl border border-[#00B7FF]/50 bg-[#0d1420] p-2 shadow-[0_0_32px_rgba(0,183,255,0.25)] ${reducedMotion ? '' : 'scale-[1.02] transition-transform duration-300'}`}
          >
            <p
              id="mti6-screen-zoom-title"
              ref={sheetTitleRef}
              tabIndex={-1}
              className="px-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#00B7FF]"
            >
              Zoom focus — tap row or press Escape to zoom back
            </p>
            {controlRow(focus, true)}
          </div>
        </ZoomSheet>
      ) : null}
    </div>
  );
});
