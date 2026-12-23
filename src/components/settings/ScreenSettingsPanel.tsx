/* Screen Settings (Lane B): pick a screen, pick its mode by
 * name, flip its toggles. Plain and big — every button is at
 * least 56px tall with large text, one tap does the thing, and
 * every choice is saved through saveScreenSettings right away.
 *
 * Locked and not-connected toggles stay visible but disabled
 * and labelled, so nothing here pretends to work when it does
 * not. The NOW line always says, in plain words, what is
 * currently chosen for the screen on show.
 *
 * Data comes from '../../screen-settings': SCREEN_SETTINGS
 * entries are { id, label, modes, defaultMode, toggles }, each
 * toggle is { id, label, detail, state, defaultOn }, and a saved
 * choice is { mode, toggles: Record<toggleId, boolean> }. */
import { useMemo, useState } from 'react';
import {
  SCREEN_SETTINGS,
  loadScreenSettings,
  saveScreenSettings,
  type ScreenSettingChoice,
} from '../../screen-settings';

const BG = '#101010';
const ACCENT = '#00B7FF';
const WHITE = '#FFFFFF';

/* Modes may be plain names or { id, label } pairs; read both. */
function modeId(mode: unknown): string {
  if (typeof mode === 'string') return mode;
  const m = mode as { id?: unknown; label?: unknown; name?: unknown };
  return String(m.id ?? m.label ?? m.name ?? '');
}
function modeLabel(mode: unknown): string {
  if (typeof mode === 'string') return mode;
  const m = mode as { id?: unknown; label?: unknown; name?: unknown };
  return String(m.label ?? m.name ?? m.id ?? '');
}

/* A toggle is unusable only when its state says so. */
function blockedLabel(state: unknown): string | null {
  const s = String(state ?? '').toLowerCase();
  if (s.includes('lock')) return 'LOCKED';
  if (s.includes('not') && s.includes('connect')) return 'NOT CONNECTED';
  return null;
}
function stateLabel(state: unknown): string {
  const s = String(state ?? '').toUpperCase();
  if (s === 'LOCAL_PREF') return 'SAVED ON THIS DEVICE';
  return s.replace(/[_-]+/g, ' ').trim();
}

const bigButton: React.CSSProperties = {
  minHeight: 56,
  minWidth: 56,
  padding: '14px 20px',
  fontSize: 20,
  fontWeight: 700,
  lineHeight: 1.25,
  borderRadius: 14,
  border: `2px solid ${ACCENT}`,
  background: BG,
  color: WHITE,
  cursor: 'pointer',
  textAlign: 'left',
};
const chosenButton: React.CSSProperties = {
  ...bigButton,
  background: ACCENT,
  color: BG,
};

export function ScreenSettingsPanel() {
  const [choices, setChoices] = useState<Record<string, ScreenSettingChoice>>(() => {
    try {
      return loadScreenSettings() ?? {};
    } catch {
      return {};
    }
  });
  const [screenId, setScreenId] = useState<string>(() => SCREEN_SETTINGS[0]?.id ?? '');
  const [saved, setSaved] = useState(false);

  const screen = useMemo(
    () => SCREEN_SETTINGS.find((s) => s.id === screenId) ?? SCREEN_SETTINGS[0],
    [screenId],
  );

  if (!screen) {
    return (
      <section
        aria-label="Screen settings"
        style={{ background: BG, color: WHITE, padding: 20, borderRadius: 16 }}
      >
        <h2 style={{ fontSize: 28, margin: '0 0 12px' }}>Screen Settings</h2>
        <p style={{ fontSize: 20, margin: 0 }}>No screens to set up yet.</p>
      </section>
    );
  }

  const choice = choices[screen.id];
  const currentMode = choice?.mode ?? screen.defaultMode;
  const currentModeLabel =
    screen.modes.map(modeLabel)[screen.modes.map(modeId).indexOf(currentMode)] ?? currentMode;
  const toggleOn = (toggle: (typeof screen.toggles)[number]): boolean =>
    choice?.toggles?.[toggle.id] ?? toggle.defaultOn;
  const onCount = screen.toggles.filter((t) => toggleOn(t) && !blockedLabel(t.state)).length;

  const save = (next: Record<string, ScreenSettingChoice>) => {
    setChoices(next);
    try {
      saveScreenSettings(next);
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  const pickMode = (mode: string) => {
    save({
      ...choices,
      [screen.id]: { mode, toggles: { ...(choice?.toggles ?? {}) } },
    });
  };

  const flipToggle = (toggleId: string, nextOn: boolean) => {
    save({
      ...choices,
      [screen.id]: {
        mode: currentMode,
        toggles: { ...(choice?.toggles ?? {}), [toggleId]: nextOn },
      },
    });
  };

  return (
    <section
      aria-label="Screen settings"
      style={{ background: BG, color: WHITE, padding: 20, borderRadius: 16 }}
    >
      <h2 style={{ fontSize: 28, margin: '0 0 16px' }}>Screen Settings</h2>

      {/* Pick a screen: big buttons in a sideways-scrolling row. */}
      <div
        role="group"
        aria-label="Choose a screen"
        style={{
          display: 'flex',
          gap: 12,
          overflowX: 'auto',
          paddingBottom: 12,
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {SCREEN_SETTINGS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === screen.id}
            onClick={() => setScreenId(s.id)}
            style={{
              ...(s.id === screen.id ? chosenButton : bigButton),
              flex: '0 0 auto',
              textAlign: 'center',
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p aria-live="polite" style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 20px' }}>
        NOW: {screen.label} · {currentModeLabel} · {onCount} on
        {saved ? ' · Saved' : ''}
      </p>

      {/* Modes for the chosen screen, each button named. */}
      <h3 style={{ fontSize: 24, margin: '0 0 12px' }}>{screen.label} mode</h3>
      <div
        role="group"
        aria-label={`${screen.label} mode`}
        style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}
      >
        {screen.modes.map((mode) => {
          const id = modeId(mode);
          const isChosen = id === currentMode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isChosen}
              onClick={() => pickMode(id)}
              style={{ ...(isChosen ? chosenButton : bigButton), textAlign: 'center' }}
            >
              {modeLabel(mode)}
              {isChosen ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Toggles for the chosen screen. */}
      <h3 style={{ fontSize: 24, margin: '0 0 12px' }}>{screen.label} switches</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {screen.toggles.map((toggle) => {
          const blocked = blockedLabel(toggle.state);
          const on = toggleOn(toggle);
          return (
            <button
              key={toggle.id}
              type="button"
              aria-pressed={on}
              disabled={blocked !== null}
              onClick={() => flipToggle(toggle.id, !on)}
              style={{
                ...bigButton,
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                opacity: blocked ? 0.55 : 1,
                cursor: blocked ? 'not-allowed' : 'pointer',
              }}
            >
              <span>
                <span style={{ display: 'block' }}>{toggle.label}</span>
                {toggle.detail ? (
                  <span style={{ display: 'block', fontSize: 17, fontWeight: 400 }}>
                    {toggle.detail}
                  </span>
                ) : null}
                {blocked ? (
                  <span style={{ display: 'block', fontSize: 17, color: ACCENT }}>
                    {blocked}
                  </span>
                ) : stateLabel(toggle.state) ? (
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 400 }}>
                    {stateLabel(toggle.state)}
                  </span>
                ) : null}
              </span>
              <span
                aria-hidden="true"
                style={{
                  flex: '0 0 auto',
                  minWidth: 72,
                  textAlign: 'center',
                  padding: '10px 14px',
                  borderRadius: 999,
                  border: `2px solid ${ACCENT}`,
                  background: on && !blocked ? ACCENT : BG,
                  color: on && !blocked ? BG : WHITE,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {blocked ? '—' : on ? 'ON' : 'OFF'}
              </span>
            </button>
          );
        })}
        {screen.toggles.length === 0 ? (
          <p style={{ fontSize: 20, margin: 0 }}>No switches for this screen.</p>
        ) : null}
      </div>
    </section>
  );
}

export default ScreenSettingsPanel;
