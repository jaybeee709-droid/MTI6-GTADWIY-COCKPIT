/* ScreenControlDeckStrip — the per-screen control deck, adopted
 * ON the screen itself (Lane 1 controls-into-screens).
 *
 * Reuses the existing deck registry (src/screen-controls.ts) and
 * the shared ToggleSwitch / ScrollSelector primitives; the full
 * every-screen host stays in Settings (ScreenControlsPanel).
 * This strip is the compact on-screen form: one tap opens the
 * deck, one tap on a row zoom-focuses it, tap again zooms back.
 *
 * HONEST STATES, unchanged from the registry: LOCAL_PREF is a
 * session-local presentation preference only, LOCKED_GATE stays
 * disabled with its reason, NOT_CONNECTED stays labelled and
 * never faked. No control here affects canonical data, taxonomy,
 * provenance, financial state, permissions, routing, credentials
 * or execution. Execution stays DISABLED. No red is used: these
 * are preferences and gates, not genuine alerts. Sound cues are
 * the shared sound-engine tones, armed by the tap itself. */
import React, { useMemo, useState } from 'react';
import {
  screenControlDeckFor, type ScreenControl,
} from '../screen-controls';
import { armSoundEngine, playSound } from '../sound-engine';
import { Badge, ScrollSelector, ToggleSwitch } from './shared';

export const ScreenControlDeckStrip: React.FC<{ screenId: string }> = ({ screenId }) => {
  const deck = useMemo(() => screenControlDeckFor(screenId), [screenId]);
  const [open, setOpen] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [picks, setPicks] = useState<Record<string, string>>({});

  if (!deck) {
    return (
      <div className="mti6-clean-card p-3">
        <p className="text-xs text-[#B8B8B8]">
          Control deck NOT_CONNECTED for this screen — no deck is
          registered under this id, and none is faked.
        </p>
      </div>
    );
  }

  const lockedCount = deck.controls.filter((c) => c.state === 'LOCKED_GATE').length;
  const notConnectedCount = deck.controls.filter((c) => c.state === 'NOT_CONNECTED').length;
  const focus = deck.controls.find((c) => c.id === focusId) ?? null;

  const zoom = (c: ScreenControl) => {
    armSoundEngine();
    playSound(focusId === c.id ? 'zoom-out' : 'zoom-in');
    setFocusId(focusId === c.id ? null : c.id);
  };

  const controlRow = (c: ScreenControl) => {
    const locked = c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED';
    const on = toggles[c.id] ?? c.defaultOn ?? false;
    const pick = picks[c.id] ?? c.defaultOption ?? '';
    return (
      <div
        key={c.id}
        className="rounded-2xl border border-white/10 bg-[#151515] p-3"
      >
        <button
          type="button"
          className="flex min-h-[44px] w-full items-center justify-between gap-2 text-left"
          onClick={() => zoom(c)}
          aria-label={`Zoom focus ${c.label}`}
          aria-expanded={focusId === c.id}
        >
          <span className="text-sm font-semibold text-white">{c.label}</span>
          <Badge>{c.state}</Badge>
        </button>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          {c.detail}{c.gate ? ` ${c.gate}` : ''}
        </p>
        <div className="mt-2">
          {c.kind === 'toggle' ? (
            <span className="flex items-center gap-2">
              <ToggleSwitch
                label={c.label}
                checked={on}
                disabled={locked}
                onChange={(next) => setToggles((t) => ({ ...t, [c.id]: next }))}
              />
              <span className="text-xs text-[#B8B8B8]">
                {locked ? 'Locked — disabled' : on ? 'On' : 'Off'}
              </span>
            </span>
          ) : locked ? (
            <p className="text-xs text-[#B8B8B8]">
              Selector locked — options stay unpicked until the gate opens.
            </p>
          ) : (
            <ScrollSelector
              label={c.label}
              options={(c.options ?? []).map((o) => ({ id: o, label: o }))}
              activeId={pick}
              onSelect={(id) => setPicks((p) => ({ ...p, [c.id]: id }))}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <section
      className="mti6-clean-card p-3 sm:p-4"
      aria-label={`${deck.screenId} control deck`}
      data-screen-control-deck={deck.screenId}
    >
      <button
        type="button"
        className="flex min-h-[44px] w-full flex-wrap items-center gap-2 text-left"
        aria-expanded={open}
        onClick={() => {
          armSoundEngine();
          playSound(open ? 'zoom-out' : 'zoom-in');
          setOpen(!open);
          if (open) setFocusId(null);
        }}
      >
        <span className="text-sm font-semibold text-white">Control Deck</span>
        <Badge>{deck.controls.length} controls</Badge>
        <Badge>LOCAL_PREF</Badge>
        {lockedCount > 0 ? <Badge>{lockedCount} LOCKED_GATE</Badge> : null}
        {notConnectedCount > 0 ? <Badge>{notConnectedCount} NOT_CONNECTED</Badge> : null}
        <span className="ml-auto text-xs text-[#00B7FF]">{open ? 'Close' : 'Open'}</span>
      </button>
      <p className="mt-1 text-xs text-[#B8B8B8]">
        One tap opens the deck; tap a row to zoom focus, tap again to zoom
        back. Session-local presentation prefs only — canonical and
        financial state untouched, execution DISABLED.
      </p>
      {open ? (
        <div className="mt-3 space-y-2">
          {focus ? (
            <div className="origin-center scale-[1.01] rounded-3xl border border-[#00B7FF]/50 bg-[#0d1420] p-2 shadow-[0_0_32px_rgba(0,183,255,0.25)] transition-transform duration-300">
              <p className="px-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#00B7FF]">
                Zoom focus — tap row to zoom back
              </p>
              {controlRow(focus)}
            </div>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            {deck.controls.filter((c) => c.id !== focusId).map(controlRow)}
          </div>
        </div>
      ) : null}
    </section>
  );
};
