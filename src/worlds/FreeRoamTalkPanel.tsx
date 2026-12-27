/* Free-Roam talk — Yahawah's World (owner Dec 26, 2026).
 * Walk up to a person: toggle pops up — 🎤 voice talk or 💬
 * message. Or just talk: auto-listen switch ON + mic permission,
 * say "hi", they answer out loud with face/body moving while the
 * device voice really speaks. In messaging mode the mic is
 * voice-typing. STAR button: hit it, just talk, STAR responds.
 * Storyline missions drop into Free-Roam when completed; not on a
 * mission = Free-Roam. People are simulated bot workers, labelled. */
import React, { useEffect, useRef, useState } from 'react';
import {
  APPROACH_IDLE, FREEROAM_TALK_HONESTY, GAME_NAME, ROAM_PEOPLE, STAR_PERSON,
  approachStep, botReply, completeMission, leaveMission, loadSharedMode,
  loadStory, micRole, movePerson, nextMission, pickText, pickVoice,
  saveSharedMode, saveStory, setAutoListen, shouldAutoListen, starReply,
  startMission, walkBy,
  type ApproachState, type MicState, type RoamPerson, type StoryState,
} from '../freeroam-talk';
import { listenOnce, listenSupported, type ListenHandle } from '../listen-once';
import { speakAs } from '../voice-profiles';
import { StarFigure, WorkerFigure } from './BotEmbodiment';
import type { Motion } from '../bot-animation';

const btn: React.CSSProperties = {
  minHeight: 60, padding: '12px 18px', borderRadius: 999, border: '2px solid #8B5CFF',
  background: '#0b0b12', color: '#fff', fontSize: 18, fontWeight: 800, cursor: 'pointer',
};
interface Line { from: string; text: string }

export const FreeRoamTalkPanel: React.FC<{ place?: string }> = ({ place = 'Bronx' }) => {
  const [people, setPeople] = useState<RoamPerson[]>(ROAM_PEOPLE);
  const [approach, setApproach] = useState<ApproachState>(() => approachStep(APPROACH_IDLE, ROAM_PEOPLE));
  const [mic, setMic] = useState<MicState>(() => (listenSupported() ? 'UNMEASURED' : 'UNSUPPORTED'));
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [draft, setDraft] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [motion, setMotion] = useState<Motion>('idle');
  const [story, setStory] = useState<StoryState>(() => loadStory());
  const [note, setNote] = useState('');
  const handle = useRef<ListenHandle | null>(null);
  const person = people.find((p) => p.id === approach.personId) ?? null;
  const mission = nextMission(story);

  useEffect(() => { saveStory(story); saveSharedMode(story.mode); }, [story]);
  useEffect(() => () => handle.current?.stop(), []);

  const say = (p: RoamPerson, heard: string) => {
    const reply = p.kind === 'STAR' ? starReply(heard, place) : botReply(p, heard, place);
    setLines((ls) => [...ls.slice(-11),
      { from: 'YOU', text: heard }, { from: p.name, text: reply.text }]);
    setSpeakingId(p.id); setMotion(reply.gesture);
    const n = speakAs(p.id, reply.text, () => { setSpeakingId(null); setMotion('idle'); });
    if (!n) { setSpeakingId(null); setMotion('idle'); setNote('No voice on this device — read the bubble.'); }
  };

  const listen = (p: RoamPerson, role: 'TALK' | 'VOICE_TYPE') => {
    if (listening) { handle.current?.stop(); setListening(false); return; }
    setInterim(''); setNote(role === 'VOICE_TYPE' ? '🎤 Voice-typing… speak, words go in the box.' : `🎤 Listening… just talk to ${p.name}.`);
    setListening(true);
    handle.current = listenOnce({
      onInterim: (t) => { setInterim(t); if (role === 'VOICE_TYPE') setDraft(t); },
      onFinal: (t) => {
        setListening(false); setInterim(''); setMic('GRANTED');
        if (!t) { setNote('Did not catch that — try again.'); return; }
        if (role === 'VOICE_TYPE') { setDraft(t); setNote('In the box — tap SEND, or keep talking.'); }
        else say(p, t);
      },
      onError: (e) => {
        setListening(false); setInterim('');
        if (e === 'DENIED') { setMic('DENIED'); setNote('Mic blocked — allow the mic, or use 💬 message.'); }
        else if (e === 'UNSUPPORTED') { setMic('UNSUPPORTED'); setNote('No mic listening here — 💬 message works.'); }
        else setNote('Did not catch that — try again.');
      },
    });
    if (!handle.current) setListening(false);
  };

  /* Auto-listen: switch ON + permission granted + in talk range.
   * Arms once per approach; stops when he walks away. */
  const armedFor = useRef<string | null>(null);
  useEffect(() => {
    if (shouldAutoListen(approach, people, mic) && person && armedFor.current !== person.id && !listening) {
      armedFor.current = person.id;
      listen(person, 'TALK');
    }
    if (!person) armedFor.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [approach, people, mic]);

  const step = (id: string, delta: number) => {
    const next = movePerson(people, id, delta);
    setPeople(next);
    setApproach((s) => approachStep(s, next));
  };

  const sendText = () => {
    const v = draft.trim();
    if (!v || !person) return;
    setDraft('');
    say(person, v);
  };

  return (
    <article aria-label={`Free-Roam talk — ${GAME_NAME}`}
      style={{ border: '3px solid #32D74B', borderRadius: 14, padding: 14, display: 'grid', gap: 12, background: '#050505', color: '#fff' }}>
      <strong style={{ fontSize: 24 }}>🚶 FREE-ROAM TALK — {GAME_NAME}</strong>
      <div style={{ fontSize: 16, color: '#B8B8B8' }}>
        {FREEROAM_TALK_HONESTY.people} Walk up to somebody — the toggle pops up.
        Or just talk. Same Free-Roam everywhere on the platform.
      </div>

      {/* STAR button: hit it, just talk */}
      <button type="button" style={{ ...btn, background: '#8B5CFF', fontSize: 21, minHeight: 68 }}
        onClick={() => { setApproach((s) => ({ ...s, personId: 'STAR', mode: 'VOICE' })); listen(STAR_PERSON, 'TALK'); }}>
        ★ TALK TO STAR — {listening ? 'LISTENING… tap to stop' : 'hit it and just talk'}
      </button>

      {/* Storyline / Free-Roam mode */}
      <div style={{ border: '2px solid #00B7FF', borderRadius: 14, padding: 12, display: 'grid', gap: 8 }}>
        <strong style={{ fontSize: 19 }}>
          {story.mode === 'STORY_MISSION' ? '🎬 STORYLINE MISSION' : '🌍 FREE-ROAM'} · {story.completed.length} missions done
        </strong>
        {story.mode === 'STORY_MISSION' && mission ? (
          <>
            <div style={{ fontSize: 17 }}>{mission.title} — {mission.goal}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" style={{ ...btn, background: '#32D74B', color: '#04150a' }}
                onClick={() => { setStory((s) => completeMission(s)); setNote('Mission complete — you are in Free-Roam.'); }}>
                ✅ MISSION DONE → FREE-ROAM
              </button>
              <button type="button" style={btn} onClick={() => setStory((s) => leaveMission(s))}>
                🌍 LEAVE → FREE-ROAM
              </button>
            </div>
          </>
        ) : mission ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 17 }}>Next mission: {mission.title} — {mission.goal}</span>
            <button type="button" style={{ ...btn, background: '#00B7FF', color: '#04121f' }}
              onClick={() => setStory((s) => startMission(s))}>🎬 START MISSION</button>
          </div>
        ) : (
          <div style={{ fontSize: 17 }}>Storyline complete — Free-Roam is yours, family. 🌍</div>
        )}
      </div>

      {/* People around Daniel */}
      <div role="group" aria-label="People near you" style={{ display: 'grid', gap: 8 }}>
        {people.map((p) => (
          <div key={p.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center',
            border: approach.personId === p.id ? '2px solid #32D74B' : '1px solid #333', borderRadius: 12, padding: 8 }}>
            {p.kind === 'STAR'
              ? <StarFigure size={64} speaking={speakingId === p.id} motion={speakingId === p.id ? motion : 'idle'} />
              : <WorkerFigure name={p.name} size={64} speaking={speakingId === p.id} motion={speakingId === p.id ? motion : 'idle'} />}
            <span style={{ fontSize: 17, flex: 1, minWidth: 150 }}>
              <b>{p.name}</b> · {p.role}<br />
              <span style={{ color: '#B8B8B8', fontSize: 15 }}>{p.distanceM}m away · SIMULATED bot person</span>
            </span>
            <button type="button" style={btn} aria-label={`Walk closer to ${p.name}`} onClick={() => step(p.id, -3)}>🚶 CLOSER</button>
            <button type="button" style={btn} aria-label={`Walk away from ${p.name}`} onClick={() => step(p.id, 4)}>↩ FARTHER</button>
          </div>
        ))}
      </div>

      {/* Approach toggle */}
      {person && approach.mode !== 'NONE' ? (
        <div aria-live="polite" style={{ border: '3px solid #FFC94D', borderRadius: 16, padding: 14, display: 'grid', gap: 10, background: '#0b0b12' }}>
          <strong style={{ fontSize: 21 }}>👋 {person.name} is right here — talk or message?</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" aria-pressed={approach.mode === 'VOICE'}
              style={{ ...btn, background: approach.mode === 'VOICE' ? '#32D74B' : '#0b0b12', color: approach.mode === 'VOICE' ? '#04150a' : '#fff', fontSize: 20 }}
              onClick={() => { setApproach((s) => pickVoice(s)); listen(person, 'TALK'); }}>
              🎤 VOICE — talk
            </button>
            <button type="button" aria-pressed={approach.mode === 'TEXT'}
              style={{ ...btn, background: approach.mode === 'TEXT' ? '#00B7FF' : '#0b0b12', color: approach.mode === 'TEXT' ? '#04121f' : '#fff', fontSize: 20 }}
              onClick={() => setApproach((s) => pickText(s))}>
              💬 MESSAGE — type
            </button>
            <button type="button" style={btn} onClick={() => { handle.current?.stop(); setListening(false); setApproach((s) => walkBy(s)); }}>
              🚶 WALK BY
            </button>
          </div>
          <label style={{ fontSize: 17, display: 'flex', gap: 10, alignItems: 'center', minHeight: 56 }}>
            <input type="checkbox" checked={approach.autoListen} style={{ width: 30, height: 30 }}
              onChange={(e) => setApproach((s) => setAutoListen(s, e.target.checked))} />
            🎧 Just talk — auto-listen when I'm close (needs mic permission once)
          </label>
          {interim && <div aria-live="polite" style={{ fontSize: 18 }}>Hearing: “{interim}”</div>}

          {approach.mode === 'TEXT' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <input aria-label={`Message ${person.name}`} value={draft} placeholder={`Message ${person.name}…`}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') sendText(); }}
                style={{ minHeight: 60, flex: 1, minWidth: 200, borderRadius: 12, border: '2px solid #00B7FF', background: '#000', color: '#fff', fontSize: 18, padding: '0 12px' }} />
              <button type="button" style={{ ...btn, background: '#FFC94D', color: '#1a1204' }}
                aria-label="Mic — voice typing into the message box"
                onClick={() => listen(person, micRole(approach))}>
                🎤 {listening ? 'LISTENING…' : 'MIC'}
              </button>
              <button type="button" style={{ ...btn, background: '#00B7FF', color: '#04121f' }} onClick={sendText}>SEND</button>
            </div>
          )}
          <div style={{ fontSize: 15, color: '#B8B8B8' }}>
            {mic === 'UNSUPPORTED' ? 'Mic listening not supported here — message works.'
              : mic === 'DENIED' ? 'Mic blocked in browser — message works, or allow mic.'
              : FREEROAM_TALK_HONESTY.mic}
          </div>
        </div>
      ) : (
        <div style={{ fontSize: 17, color: '#B8B8B8' }}>Nobody close — tap 🚶 CLOSER to walk up to somebody.</div>
      )}

      {lines.length > 0 && (
        <div aria-live="polite" style={{ display: 'grid', gap: 6 }}>
          {lines.map((l, i) => (
            <div key={i} style={{ justifySelf: l.from === 'YOU' ? 'end' : 'start', maxWidth: '90%',
              background: l.from === 'YOU' ? '#123' : '#221133', borderRadius: 14, padding: '10px 14px', fontSize: 18 }}>
              <b>{l.from}:</b> {l.text}
            </div>
          ))}
        </div>
      )}
      {note && <div aria-live="polite" style={{ fontSize: 17 }}>{note}</div>}
      <div style={{ fontSize: 15, color: '#B8B8B8' }}>
        {FREEROAM_TALK_HONESTY.brain} {FREEROAM_TALK_HONESTY.movement} {FREEROAM_TALK_HONESTY.rename}
        {' '}Shared mode now: {loadSharedMode() === 'STORY_MISSION' ? 'STORY MISSION' : 'FREE-ROAM'}.
      </div>
    </article>
  );
};
export default FreeRoamTalkPanel;
