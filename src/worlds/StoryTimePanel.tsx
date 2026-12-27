/* Story Time in the Yahawah's World game menu (owner Dec 26).
 * Existing 8 chapters x 3 objectives, surfaced where Daniel plays.
 * Completing a chapter mission drops straight into Free-Roam;
 * leaving anytime also lands in Free-Roam with progress saved.
 * Fictional game story, game coins only, execution DISABLED. */
import React, { useState } from 'react';
import {
  STORY_HEROES, STORY_RULES, STORY_TONES, chapterCompleted, choose,
  completeObjective, currentChapter, currentObjective, directionLabel,
  generateStory, loadSave, modeAfterObjective, newSave,
  saveStory as saveStoryTime, storyComplete, storyWorldMode,
  type StorySave, type StoryTone,
} from '../story-time';
import { GAME_NAME, saveSharedMode } from '../freeroam-talk';

const btn: React.CSSProperties = {
  minHeight: 60, padding: '12px 18px', borderRadius: 999,
  border: '2px solid #FFC94D', background: '#0b0b12', color: '#fff',
  fontSize: 18, fontWeight: 800, cursor: 'pointer',
};

export const StoryTimePanel: React.FC<{
  onFreeRoam: (note: string) => void;
}> = ({ onFreeRoam }) => {
  const [save, setSave] = useState<StorySave>(() => loadSave());
  const [hero, setHero] = useState('STAR');
  const [tone, setTone] = useState<StoryTone>('gritty');
  const [note, setNote] = useState('');
  const story = generateStory(save.seed, save.hero, save.tone);
  const chap = currentChapter(save);
  const obj = currentObjective(save);

  const persist = (next: StorySave) => {
    setSave(next);
    saveStoryTime(next);
    saveSharedMode(storyWorldMode(next));
  };
  const start = (slot: number) => {
    const next = newSave(slot, Math.floor(Math.random() * 999999) + 1, hero, tone);
    persist(next);
    setNote('Storyline mission started. Finish the chapter and you drop into Free-Roam.');
  };
  const done = () => {
    const next = completeObjective(save);
    const mode = modeAfterObjective(save, next);
    setSave(next);
    saveStoryTime(next);
    saveSharedMode(mode);
    if (chapterCompleted(save, next)) {
      onFreeRoam(storyComplete(next)
        ? '🏆 Story Time complete — you are in Free-Roam.'
        : '✅ Chapter mission complete — you are in Free-Roam. Story progress saved.');
    } else {
      setNote('Objective done — keep going, family.');
    }
  };
  const leave = () => {
    saveSharedMode('FREE_ROAM');
    onFreeRoam('🌍 Free-Roam — Story Time progress saved for later.');
  };

  return (
    <article aria-label={`Story Time — ${GAME_NAME}`}
      style={{ border: '3px solid #FFC94D', borderRadius: 14, padding: 14, display: 'grid', gap: 12, background: '#050505', color: '#fff', textAlign: 'left' }}>
      <strong style={{ fontSize: 24 }}>📖 STORY TIME — {GAME_NAME}</strong>
      <div style={{ fontSize: 16, color: '#B8B8B8' }}>
        8 chapters · 3 objectives each. Finish a chapter mission and you go
        straight into Free-Roam. Not doing missions = Free-Roam.
      </div>

      <div role="group" aria-label="Story hero" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {STORY_HEROES.map((h) => (
          <button key={h} type="button" aria-pressed={hero === h} style={btn} onClick={() => setHero(h)}>{h}</button>
        ))}
      </div>
      <div role="group" aria-label="Story tone" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {STORY_TONES.map((x) => (
          <button key={x.id} type="button" aria-pressed={tone === x.id} style={btn} onClick={() => setTone(x.id)}>{x.label}</button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {[1, 2, 3].map((slot) => (
          <button key={slot} type="button" style={{ ...btn, background: '#FFC94D', color: '#1a1204' }} onClick={() => start(slot)}>
            ▶ NEW STORY — SLOT {slot}
          </button>
        ))}
        <button type="button" style={btn} onClick={leave}>🌍 FREE-ROAM</button>
      </div>

      {save.started ? (
        <div aria-live="polite" style={{ display: 'grid', gap: 8, fontSize: 18 }}>
          <strong style={{ fontSize: 20 }}>{story.title} · slot {save.slot} · 🪙 {save.coins} game coins</strong>
          {storyComplete(save) ? (
            <div>🏆 Story complete — Free-Roam is yours.</div>
          ) : chap && obj ? (
            <>
              <div>{chap.title} · 📍 {chap.place} · mission: {chap.mission}</div>
              <div>🎯 Objective {save.objective + 1}/3: {obj.label}</div>
              <div style={{ fontSize: 20 }}>
                🧭 {directionLabel(obj.bearing)} ({obj.bearing}°) · {obj.distanceM} m (game marker)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {chap.choices.map((c) => (
                  <button key={c} type="button" style={btn} onClick={() => persist(choose(save, c))}>💬 {c}</button>
                ))}
              </div>
              <button type="button" style={{ ...btn, background: '#32D74B', color: '#04150a', fontSize: 20 }} onClick={done}>
                ✅ OBJECTIVE DONE{save.objective === 2 ? ' → FREE-ROAM' : ''}
              </button>
            </>
          ) : null}
          {save.choices.length > 0 && <div>Choices: {save.choices.join(' · ')}</div>}
        </div>
      ) : (
        <div style={{ fontSize: 18 }}>Tap NEW STORY, or go straight to Free-Roam.</div>
      )}
      {note && <div aria-live="polite" style={{ fontSize: 17 }}>{note}</div>}
      <div style={{ fontSize: 15, color: '#B8B8B8' }}>{STORY_RULES.join(' · ')}</div>
    </article>
  );
};
export default StoryTimePanel;
