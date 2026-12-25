/* One-tap accessibility bar (2026-12-19): always reachable,
 * bottom-left (STAR orb keeps bottom-right), every control a
 * 56px text-labelled button — no icon-only, no menu digging.
 * Toggles persist via a11y-depth.ts. Read-to-me reads the main
 * screen aloud and becomes Stop while speaking; if the browser
 * has no speech engine it says so instead of pretending. */
import { Suspense, lazy, useEffect, useState, type CSSProperties } from 'react';
import {
  applyA11yPrefs, canSpeak, loadA11yPrefs, mainReadableText,
  stopSpeaking, type A11yPrefs,
} from './a11y-depth';
import { speakAs } from './voice-profiles';
import {
  EYE_COMFORT_EVENT, loadEyeComfort, setEyeComfort, type EyeComfortMode,
} from './eye-comfort';
const VoicePanel = lazy(() => import('./VoicePanel'));

const btn: CSSProperties = {
  minHeight: 56, minWidth: 56, padding: '0.6rem 1rem', borderRadius: 14,
  border: '2px solid rgba(255,255,255,0.35)', background: '#101820',
  color: '#ffffff', fontSize: 16, fontWeight: 700, lineHeight: 1.25,
  cursor: 'pointer', touchAction: 'manipulation',
};
const on: CSSProperties = { ...btn, background: '#0b4f6c', borderColor: '#00B7FF' };

export default function A11yBar() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<A11yPrefs>(() => loadA11yPrefs());
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState('');
  const [voices, setVoices] = useState(false);
  const [eyeMode, setEyeMode] = useState<EyeComfortMode>(() => loadEyeComfort());

  useEffect(() => { applyA11yPrefs(prefs); }, [prefs]);
  useEffect(() => () => stopSpeaking(), []);
  // Stay in sync when Eye Comfort changes elsewhere (Design, STAR).
  useEffect(() => {
    const onEye = (e: Event) =>
      setEyeMode((e as CustomEvent<{ mode: EyeComfortMode }>).detail?.mode ?? loadEyeComfort());
    window.addEventListener(EYE_COMFORT_EVENT, onEye);
    return () => window.removeEventListener(EYE_COMFORT_EVENT, onEye);
  }, []);

  const set = (patch: Partial<A11yPrefs>, msg: string) => {
    setPrefs((p) => ({ ...p, ...patch })); setNote(msg);
  };
  const read = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); setNote('Reading stopped.'); return; }
    if (!canSpeak()) { setNote('Read to me is not available in this browser.'); return; }
    const n = speakAs('STAR', mainReadableText(), () => { setSpeaking(false); setNote('Finished reading.'); });
    if (n === 0) { setNote('Nothing on this screen to read.'); return; }
    setSpeaking(true); setNote('Reading this screen aloud. Tap Stop to stop.');
  };

  return (
    <div className="fixed z-[65] flex flex-col-reverse items-start gap-2"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom))', left: 'calc(1rem + env(safe-area-inset-left))', maxWidth: 'calc(100vw - 2rem)' }}>
      <button type="button" style={btn} aria-expanded={open}
        aria-label={open ? 'Close accessibility options' : 'Open accessibility options: big text, high contrast, big buttons, read to me'}
        onClick={() => setOpen((v) => !v)}>
        Aa {open ? 'Close' : 'Accessibility'}
      </button>
      {open && (
        <div role="group" aria-label="Accessibility options"
          className="flex flex-wrap gap-2 rounded-2xl p-2"
          style={{ background: 'rgba(5,8,13,0.96)', border: '2px solid rgba(255,255,255,0.25)', maxWidth: 'calc(100vw - 2rem)' }}>
          <button type="button" style={prefs.bigText ? on : btn}
            aria-pressed={prefs.bigText > 0}
            onClick={() => set({ bigText: ((prefs.bigText + 1) % 3) as A11yPrefs['bigText'] },
              prefs.bigText === 0 ? 'Big text on.' : prefs.bigText === 1 ? 'Extra big text on.' : 'Big text off.')}>
            {prefs.bigText === 2 ? 'Aa Extra big' : prefs.bigText === 1 ? 'Aa Big text' : 'Aa Big text'}
          </button>
          <button type="button" style={prefs.contrast ? on : btn} aria-pressed={prefs.contrast}
            onClick={() => set({ contrast: !prefs.contrast }, prefs.contrast ? 'High contrast off.' : 'High contrast on.')}>
            High contrast
          </button>
          <button type="button" style={prefs.bigTargets ? on : btn} aria-pressed={prefs.bigTargets}
            onClick={() => set({ bigTargets: !prefs.bigTargets }, prefs.bigTargets ? 'Big buttons off.' : 'Big buttons on.')}>
            Big buttons
          </button>
          <button type="button" style={eyeMode !== 'off' ? on : btn}
            aria-pressed={eyeMode !== 'off'}
            aria-label="Eye Comfort: warm soft colours, glow dimmed. Tap to turn on or off"
            onClick={() => {
              const next: EyeComfortMode = eyeMode === 'off' ? 'auto' : 'off';
              setEyeComfort(next); setEyeMode(next);
              setNote(next === 'off' ? 'Eye Comfort off.'
                : 'Eye Comfort on: warm soft colours, glow dimmed.');
            }}>
            👁 Eye Comfort: {eyeMode === 'off' ? 'Off' : eyeMode === 'auto' ? 'Auto' : eyeMode === 'night' ? 'Night' : 'Day'}
          </button>
          <button type="button" style={speaking ? on : btn} aria-pressed={speaking} onClick={read}>
            {speaking ? 'Stop reading' : 'STAR read to me'}
          </button>
          <button type="button" style={voices ? on : btn} aria-pressed={voices}
            aria-label="Bot voices: hear STAR, the Tribes and the Angels, pick voices"
            onClick={() => setVoices((v) => !v)}>
            Bot voices
          </button>
          {voices && (
            <Suspense fallback={<span style={{ color: '#fff', fontSize: 16 }}>Loading voices…</span>}>
              <VoicePanel />
            </Suspense>
          )}
        </div>
      )}
      <span role="status" aria-live="polite" className="sr-only">{note}</span>
    </div>
  );
}
