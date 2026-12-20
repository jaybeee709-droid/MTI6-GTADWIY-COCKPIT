/* Voice picker + one-tap test (2026-12-19): hear STAR deep,
 * each Tribe, each robot Angel; pick the system voice per
 * group. Lazy-loaded from A11yBar so it costs nothing until
 * opened. No speech engine = honest message, never fake. */
import { useEffect, useState, type CSSProperties } from 'react';
import { stopSpeaking } from './a11y-depth';
import {
  VOICE_PROFILES, canSpeak, loadVoicePicks, saveVoicePick,
  speakAs, systemVoices, type VoiceKind,
} from './voice-profiles';

const btn: CSSProperties = {
  minHeight: 56, padding: '0.6rem 1rem', borderRadius: 14,
  border: '2px solid rgba(255,255,255,0.35)', background: '#101820',
  color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer',
  touchAction: 'manipulation', textAlign: 'left',
};
const head: CSSProperties = { color: '#00B7FF', fontSize: 18, fontWeight: 800, margin: '0.6rem 0 0.3rem' };
const GROUPS: Array<[VoiceKind, string]> = [
  ['STAR', 'STAR — deep voice'], ['TRIBE', 'Twelve Tribes'], ['ANGEL', 'Seven Angels — robot voices'],
];

export default function VoicePanel() {
  const [voices, setVoices] = useState(systemVoices);
  const [picks, setPicks] = useState(loadVoicePicks);
  const [note, setNote] = useState('');
  const ok = canSpeak();

  useEffect(() => { /* voice list often arrives async */
    if (!ok) return;
    const load = () => setVoices(systemVoices());
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', load);
  }, [ok]);

  const test = (id: string, line: string) => {
    if (!ok || speakAs(id, line, () => setNote('Finished.')) === 0) {
      setNote('Voice is not available in this browser. Try Chrome or Edge.');
      return;
    }
    setNote(`${id} speaking. Tap Stop voice to stop.`);
  };

  return (
    <div role="group" aria-label="Bot voices"
      style={{ maxHeight: '70vh', overflowY: 'auto', maxWidth: 'calc(100vw - 2rem)' }}>
      {!ok && <p style={{ color: '#FFB020', fontSize: 16, fontWeight: 700 }}>
        Voice is not available in this browser. Try Chrome or Edge — nothing is broken in MTI6.
      </p>}
      {ok && voices.length === 0 && <p style={{ color: '#fff', fontSize: 16 }}>
        Browser voice list still loading — test buttons use the browser default voice.
      </p>}
      <button type="button" style={{ ...btn, width: '100%' }}
        onClick={() => { stopSpeaking(); setNote('Voice stopped.'); }}>
        Stop voice
      </button>
      {GROUPS.map(([kind, label]) => (
        <div key={kind}>
          <p style={head}>{label}</p>
          {voices.length > 0 && (
            <label style={{ display: 'block', color: '#fff', fontSize: 16, marginBottom: 6 }}>
              {label} system voice
              <select aria-label={`${label} system voice`} value={picks[kind] ?? ''}
                style={{ display: 'block', width: '100%', minHeight: 56, fontSize: 16, borderRadius: 12, marginTop: 4 }}
                onChange={(e) => { setPicks(saveVoicePick(kind, e.target.value)); setNote('Voice saved. Tap a name to hear it.'); }}>
                <option value="">Automatic</option>
                {voices.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
              </select>
            </label>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {VOICE_PROFILES.filter((p) => p.kind === kind).map((p) => (
              <button key={p.id} type="button" style={btn}
                aria-label={`Hear ${p.name} voice`}
                onClick={() => test(p.id, p.line)}>
                ▶ {p.name}
              </button>
            ))}
          </div>
        </div>
      ))}
      <span role="status" aria-live="polite" style={{ color: '#fff', fontSize: 16 }}>{note}</span>
    </div>
  );
}
