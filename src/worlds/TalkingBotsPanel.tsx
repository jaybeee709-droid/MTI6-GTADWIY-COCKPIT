/* Realistic talking bots — owner Dec 22, 2026: talking bots in
 * the Free-Roam / Drone game. Pick STAR, any of the 12 Tribes
 * or 7 Angels; the realistic shaded figure stands with a speech
 * bubble, mouth/arm animate ONLY while the device voice is
 * really speaking (speakAs, per-bot voice). Lines are scripted game lines,
 * labelled as such — never a fake live conversation. */
import React, { useEffect, useState } from 'react';
import type { Motion } from '../bot-animation';
import { AngelFigure, StarFigure, TribeFigure } from './BotEmbodiment';
import { speakAs } from '../voice-profiles';
import { ANGEL_LOOKS, TRIBE_LOOKS } from '../bot-embodiment';

const BOTS = ['STAR', ...TRIBE_LOOKS.map((l) => l.name), ...ANGEL_LOOKS.map((a) => a.name)];
const MODES = ['CASUAL', 'BUSINESS', 'INFO', 'MISSION', 'JOBS', 'COMMANDS', 'FRIENDS'] as const;
const LEVELS = ['OFF', 'LOW', 'MED', 'HIGH'] as const;
const LINES = (name: string, ctx: string, mode = 'CASUAL') => [
  mode === 'BUSINESS' ? `${name} here — business talk: shops, prices and honest deals, prepare-only.`
    : mode === 'MISSION' ? `${name} here — mission talk: pick a marker and we move together, game only.`
    : mode === 'JOBS' ? `${name} here — work talk: honest earning routes, you join yourself, no fake balances.`
    : mode === 'COMMANDS' ? `${name} ready for commands: wave, walk, run, follow — say it or tap it.`
    : mode === 'INFO' ? `${name} here — info talk: place, weather and news stay source-labelled, NO_DATA stays NO_DATA.`
    : mode === 'FRIENDS' ? `${name} here, family — we look out for each other in this city.`
    : `${name} reporting in ${ctx}. I am with you, family — say the word.`,
  `Streets look clear from here. We move smart, we move together.`,
  `Eyes open: shops, missions and people to meet all around us.`,
  `If trouble comes, we handle it in the game — nobody real gets hurt.`,
  `Coins are game coins, wins are game wins. Real money stays yours to approve.`,
  `Want a new spot? Pick a place and I will walk, ride or fly with you.`,
];

export const TalkingBotsPanel: React.FC<{ context?: string }> = ({ context = 'FREE ROAM' }) => {
  const [bot, setBot] = useState('STAR');
  const [line, setLine] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [voice, setVoice] = useState('');
  const [motion, setMotion] = useState<Motion>('idle');
  const [auth, setAuth] = useState(() => { try { return Number(localStorage.getItem('mti6_regional_auth') ?? 70); } catch { return 70; } });
  useEffect(() => { try { localStorage.setItem('mti6_regional_auth', String(auth)); } catch { /* device only */ } }, [auth]);
  const gesture = (m: Motion) => { setMotion(m); window.setTimeout(() => setMotion('idle'), 2400); };
  const listen = () => {
    const SR = (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void; onerror: () => void; start: () => void } }).webkitSpeechRecognition;
    if (!SR) { setVoice('Listening not available on this browser — tap TALK instead, family.'); return; }
    const r = new SR(); r.lang = 'en-US';
    r.onresult = (e) => setVoice(`Heard you: “${e.results[0][0].transcript}” — ${bot} is listening (game).`);
    r.onerror = () => setVoice('Did not catch that — tap LISTEN and try again.');
    setVoice('Listening… speak now.'); r.start();
  };
  const [mode, setMode] = useState<string>('CASUAL');
  const [city, setCity] = useState(() => { try { return JSON.parse(localStorage.getItem('mti6_living_city') ?? '{}') as Record<string, string>; } catch { return {}; } });
  const setGauge = (k: string, v: string) => { const n = { ...city, [k]: v }; setCity(n); try { localStorage.setItem('mti6_living_city', JSON.stringify(n)); } catch { /* device */ } };
  const lines = LINES(bot, context, mode);
  const tribe = TRIBE_LOOKS.find((l) => l.name === bot);
  const angel = ANGEL_LOOKS.find((a) => a.name === bot);
  const talk = () => {
    const id = tribe?.principalId ?? angel?.id ?? 'STAR';
    setSpeaking(true);
    const n = speakAs(id, lines[line], () => setSpeaking(false));
    if (!n) { setSpeaking(false); setVoice('No device voice here — read the bubble, family.'); } else setVoice('');
  };
  const pick = (b: string) => { setBot(b); setLine(0); };
  const btn: React.CSSProperties = { minHeight: 56, padding: '10px 16px', borderRadius: 999, border: '2px solid #8B5CFF', background: '#0b0b12', color: '#fff', fontSize: 17, fontWeight: 800, cursor: 'pointer' };
  return (
    <article aria-label={`Realistic talking bots — ${context}`} style={{ border: '3px solid #8B5CFF', borderRadius: 14, padding: 14, display: 'grid', gap: 10, background: '#050505', color: '#fff' }}>
      <strong style={{ fontSize: 22 }}>🗣️ TALKING BOTS — {context}</strong>
      <div role="group" aria-label="Talk mode" style={{ display: 'flex', overflowX: 'auto', gap: 8, paddingBottom: 4 }}>
        {MODES.map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); setLine(0); }}
            style={{ ...btn, background: mode === m ? '#00B7FF' : '#0b0b12', color: mode === m ? '#04121f' : '#fff' }}>💬 {m}</button>
        ))}
      </div>
      <div role="group" aria-label="Pick a bot to talk" style={{ display: 'flex', overflowX: 'auto', gap: 8, paddingBottom: 8 }}>
        {BOTS.map((b) => (
          <button key={b} type="button" aria-pressed={bot === b} onClick={() => pick(b)}
            style={{ ...btn, background: bot === b ? '#8B5CFF' : '#0b0b12' }}>{b}</button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {angel ? <AngelFigure angelId={angel.id} size={150} speaking={speaking} motion={speaking ? 'talk' : motion} />
          : tribe ? <TribeFigure principalId={tribe.principalId} size={150} speaking={speaking} motion={speaking ? 'talk' : motion} />
          : <StarFigure size={160} speaking={speaking} motion={speaking ? 'talk' : motion} />}
        <div aria-live="polite" style={{ flex: 1, minWidth: 220, border: '2px solid #00B7FF', borderRadius: 16, padding: 14, background: '#0b0b12' }}>
          <div style={{ fontSize: 14, color: '#00B7FF', fontWeight: 800 }}>{bot} {speaking ? '· SPEAKING NOW (real voice)' : '· scripted game line'}</div>
          <p style={{ fontSize: 20, margin: '8px 0' }}>“{lines[line]}”</p>
          {voice && <div style={{ fontSize: 15 }}>{voice}</div>}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" style={{ ...btn, background: '#32D74B', color: '#04150a', fontSize: 19 }} onClick={talk} disabled={speaking}>
          {speaking ? '🗣️ TALKING…' : `▶ TALK — ${bot}`}
        </button>
        <button type="button" style={btn} onClick={() => setLine((line + 1) % lines.length)}>💬 NEXT LINE</button>
        <button type="button" style={btn} onClick={listen}>🎤 LISTEN</button>
        {(['wave', 'walk', 'run'] as Motion[]).map((m) => (
          <button key={m} type="button" style={btn} onClick={() => gesture(m)}>{m === 'wave' ? '👋 WAVE' : m === 'walk' ? '🚶 WALK' : '🏃 RUN'}</button>
        ))}
      </div>
      <div style={{ fontSize: 15, color: '#B8B8B8' }}>
        One identity everywhere: same {bot} in Cockpit, Bot Ops, Globe, Free Roam, Drone, Story — same Bot Lab face/robe/crown. Regional style is reference, never stereotype; accents never faked.
      </div>
      <div aria-label="City Gauge Control Center — game gauges" style={{ display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 18 }}>🏙️ CITY GAUGES — GAME (real gauges stay separate, source-labelled)</strong>
        {(['Crime events', 'Police patrols', 'City events', 'Crowd density'] as const).map((g) => (
          <div key={g} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 16, minWidth: 130 }}>{g}</span>
            {LEVELS.map((l) => (
              <button key={l} type="button" aria-pressed={(city[g] ?? 'LOW') === l} onClick={() => setGauge(g, l)}
                style={{ ...btn, background: (city[g] ?? 'LOW') === l ? '#FFB020' : '#0b0b12', color: (city[g] ?? 'LOW') === l ? '#1a1204' : '#fff' }}>{l}</button>
            ))}
          </div>
        ))}
        <div style={{ fontSize: 14, color: '#B8B8B8' }}>Fictional game activity only — never a claim about real people/neighborhoods; news is not a crime rate. Pedestrians have identity/role; Tribe workers ≠ ordinary NPCs.</div>
      </div>
      <label style={{ fontSize: 16, display: 'grid', gap: 6 }}>
        🌍 Regional authenticity {auth}% (simulation reference strength)
        <input type="range" min={0} max={100} value={auth} aria-label="Regional authenticity" onChange={(e) => setAuth(Number(e.target.value))} style={{ minHeight: 56, width: '100%' }} />
      </label>
    </article>
  );
};
export default TalkingBotsPanel;
