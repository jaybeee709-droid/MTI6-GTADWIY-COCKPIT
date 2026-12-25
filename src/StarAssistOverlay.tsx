/* STAR Assist full-screen overlay (owner Dec 19 evening).
 * Vision-first: huge text, 72px one-tap buttons, high contrast,
 * STAR zooms in (reduced-motion respected), background fades,
 * read-aloud via speechSynthesis, voice input only where the
 * browser supports it with an honest fallback. Keyboard and
 * screen-reader complete: dialog, focus trap, Esc, live status.
 * No camera, no credentials, CAN_EXECUTE=false. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  applyA11yPrefs, canSpeak, loadA11yPrefs, mainReadableText,
  speakText, stopSpeaking, type A11yPrefs,
} from './a11y-depth';
import { speakAs } from './voice-profiles';
import {
  CAMERA_NOTE, STAR_ASSIST_ACTIONS, STAR_ASSIST_GREETING,
  VOICE_UNAVAILABLE, voiceInputSupported,
} from './star-assist';
import { useStarAvatar } from './star-avatar-data';
import { loadEyeComfort, setEyeComfort, type EyeComfortMode } from './eye-comfort';

const bigBtn: CSSProperties = {
  minHeight: 72, width: '100%', padding: '1rem 1.25rem', borderRadius: 20,
  border: '3px solid #00B7FF', background: '#000000', color: '#ffffff',
  fontSize: 24, fontWeight: 800, lineHeight: 1.2, textAlign: 'left',
  cursor: 'pointer', touchAction: 'manipulation',
};
const hint: CSSProperties = { display: 'block', fontSize: 18, fontWeight: 600, color: '#BFE9FF', marginTop: 4 };

export function StarAssistOverlay({ onClose, sendStar }: {
  onClose: () => void;
  sendStar: (text: string) => void;
}) {
  const avatar = useStarAvatar();
  const [prefs, setPrefs] = useState<A11yPrefs>(() => loadA11yPrefs());
  const [note, setNote] = useState(STAR_ASSIST_GREETING);
  const [typed, setTyped] = useState('');
  const [showType, setShowType] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [eyeMode, setEyeMode] = useState<EyeComfortMode>(() => loadEyeComfort());
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const reduced = typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => { applyA11yPrefs(prefs); }, [prefs]);
  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    // Greet aloud on open (the opening tap is the user gesture);
    // if speech is unavailable the big text still says it.
    if (canSpeak()) {
      setSpeaking(true);
      speakAs('STAR', `STAR here. ${STAR_ASSIST_GREETING}`, () => setSpeaking(false));
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab') return;
      const dialog = closeRef.current?.closest('[role="dialog"]');
      if (!dialog) return;
      const f = Array.from(dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (!f.length) return;
      const first = f[0]; const last = f[f.length - 1];
      if (!dialog.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      stopSpeaking();
      returnTo?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = (text: string) => {
    setNote(text);
    if (canSpeak()) { setSpeaking(true); speakAs('STAR', text, () => setSpeaking(false)); }
  };
  const talk = () => {
    if (!voiceInputSupported(window)) { say(VOICE_UNAVAILABLE); setShowType(true); return; }
    try {
      const w = window as unknown as {
        SpeechRecognition?: new () => {
          lang: string; interimResults: boolean;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: (() => void) | null; onend: (() => void) | null; start: () => void;
        };
        webkitSpeechRecognition?: unknown;
      };
      const Ctor = w.SpeechRecognition ??
        (w.webkitSpeechRecognition as typeof w.SpeechRecognition);
      const rec = new Ctor!();
      rec.lang = 'en-US'; rec.interimResults = false;
      setListening(true); setNote('Listening. Speak now.');
      rec.onresult = (e) => {
        const text = e.results?.[0]?.[0]?.transcript ?? '';
        setListening(false);
        if (text) { setNote(`You said: ${text}`); sendStar(text); }
      };
      rec.onerror = () => { setListening(false); say(VOICE_UNAVAILABLE); };
      rec.onend = () => setListening(false);
      rec.start();
    } catch { setListening(false); say(VOICE_UNAVAILABLE); }
  };
  const act = (id: string) => {
    if (id === 'close') onClose();
    else if (id === 'talk') talk();
    else if (id === 'type') { setShowType(true); setNote('Type your message, then tap Send to STAR.'); setTimeout(() => inputRef.current?.focus(), 50); }
    else if (id === 'read') {
      if (speaking) { stopSpeaking(); setSpeaking(false); setNote('Reading stopped.'); return; }
      if (!canSpeak()) { setNote('Read aloud is not available in this browser.'); return; }
      const n = speakAs('STAR', mainReadableText(), () => { setSpeaking(false); setNote('Finished reading.'); });
      setSpeaking(n > 0); setNote(n > 0 ? 'Reading your screen aloud. Tap again to stop.' : 'Nothing on this screen to read.');
    } else if (id === 'big-text') {
      const next = ((prefs.bigText + 1) % 3) as A11yPrefs['bigText'];
      setPrefs((p) => ({ ...p, bigText: next }));
      say(next === 0 ? 'Big text off.' : next === 1 ? 'Big text on.' : 'Extra big text on.');
    } else if (id === 'eye-comfort') {
      const next: EyeComfortMode = eyeMode === 'off' ? 'auto' : 'off';
      setEyeComfort(next); setEyeMode(next);
      say(next === 'off' ? 'Eye Comfort off.'
        : 'Eye Comfort on. Warm soft colours, glow dimmed.');
    } else if (id === 'contrast') {
      setPrefs((p) => ({ ...p, contrast: !p.contrast, bigTargets: true }));
      say(prefs.contrast ? 'High contrast off.' : 'High contrast on. Big buttons on.');
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="mti6-star-assist-title"
      aria-describedby="mti6-star-assist-note"
      className="fixed inset-0 z-[80] overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.94)', backdropFilter: 'blur(6px)',
        padding: 'calc(1rem + env(safe-area-inset-top)) 1rem calc(1rem + env(safe-area-inset-bottom))' }}>
      <style>{`
        @keyframes mti6-star-zoom { from { transform: scale(0.55); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .mti6-star-assist-zoom { animation: mti6-star-zoom 450ms ease-out; }
        @media (prefers-reduced-motion: reduce) { .mti6-star-assist-zoom { animation: none; } }
        .mti6-star-assist button:focus-visible, .mti6-star-assist input:focus-visible {
          outline: 4px solid #FFD60A; outline-offset: 3px; }
      `}</style>
      <div className={`mti6-star-assist mx-auto w-full max-w-[720px] ${reduced ? '' : 'mti6-star-assist-zoom'}`}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          {avatar ? (
            <img src={avatar.portrait} alt="STAR" decoding="async"
              style={{ width: 160, height: 160, borderRadius: '50%', objectFit: 'cover',
                border: '4px solid #8B5CFF', boxShadow: '0 0 48px #8B5CFF88', margin: '0 auto' }} />
          ) : (
            <div aria-hidden style={{ width: 160, height: 160, borderRadius: '50%', margin: '0 auto',
              border: '4px solid #8B5CFF', background: '#1a1033', color: '#ffffff',
              fontSize: 84, lineHeight: '160px' }}>★</div>
          )}
          <h2 id="mti6-star-assist-title"
            style={{ fontSize: 'clamp(32px, 8vw, 48px)', fontWeight: 900, color: '#ffffff', margin: '16px 0 4px' }}>
            {STAR_ASSIST_GREETING}
          </h2>
          <p id="mti6-star-assist-note" role="status" aria-live="polite"
            style={{ fontSize: 22, fontWeight: 700, color: '#BFE9FF', minHeight: 32 }}>
            {listening ? 'Listening. Speak now.' : note}
          </p>
        </div>
        <div style={{ display: 'grid', gap: 14 }}>
          {STAR_ASSIST_ACTIONS.map((a) => (
            <button key={a.id} type="button" style={bigBtn}
              ref={a.id === 'close' ? closeRef : undefined}
              aria-label={`${a.label}. ${a.hint}`}
              aria-pressed={a.id === 'eye-comfort' ? eyeMode !== 'off'
                : a.id === 'contrast' ? prefs.contrast
                : a.id === 'big-text' ? prefs.bigText > 0
                : a.id === 'talk' ? listening : undefined}
              onClick={() => act(a.id)}>
              {a.id === 'read' && speaking ? 'Stop reading'
                : a.id === 'eye-comfort' ? `Eye Comfort: ${eyeMode === 'off' ? 'Off' : 'On'}`
                : a.label}
              <span style={hint}>{a.hint}</span>
            </button>
          ))}
        </div>
        {showType && (
          <form style={{ display: 'grid', gap: 14, marginTop: 14 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (!typed.trim()) return;
              sendStar(typed.trim()); setTyped('');
              say('Sent to STAR. Tap Close to see the reply in STAR chat.');
            }}>
            <label htmlFor="mti6-star-assist-input"
              style={{ fontSize: 22, fontWeight: 800, color: '#ffffff' }}>
              Message STAR
            </label>
            <input id="mti6-star-assist-input" ref={inputRef} value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              style={{ minHeight: 72, fontSize: 24, borderRadius: 20, padding: '1rem',
                border: '3px solid #8B5CFF', background: '#000000', color: '#ffffff', width: '100%' }} />
            <button type="submit" style={{ ...bigBtn, background: '#8B5CFF', color: '#000000', textAlign: 'center' }}>
              Send to STAR
            </button>
          </form>
        )}
        <p style={{ fontSize: 18, color: '#ffffff', textAlign: 'center', marginTop: 18 }}>
          {CAMERA_NOTE} STAR prepares and answers — you decide. Nothing is sent or spent for you.
        </p>
      </div>
    </div>
  );
}
