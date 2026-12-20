// Story Time: seeded generator, new game slots, progression,
// direction, choices, game-coins only.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('story-time');
const m = await loadBundled('src/story-time.ts', 'story-time');
const a = m.generateStory(42, 'JUDAH', 'heroic');
check('8 chapters x 3 objectives, choices, rewards',
  a.chapters.length === 8 && a.chapters.every(c => c.objectives.length === 3 && c.choices.length === 2 && c.rewardCoins > 0));
check('same seed same story, different seed differs',
  JSON.stringify(a) === JSON.stringify(m.generateStory(42, 'JUDAH', 'heroic'))
  && JSON.stringify(a) !== JSON.stringify(m.generateStory(43, 'JUDAH', 'heroic')));
check('heroes STAR+12, tones 4', m.STORY_HEROES.length === 13 && m.STORY_TONES.length === 4);
let s = m.newSave(2, 42, 'JUDAH', 'heroic');
check('new game slot/hero/start', s.slot === 2 && s.started && s.chapter === 0 && s.coins === 0);
check('current chapter/objective + direction',
  !!m.currentChapter(s) && !!m.currentObjective(s)
  && m.directionLabel(0) === 'North' && m.directionLabel(90) === 'East' && m.directionLabel(225) === 'South-west');
s = m.choose(s, m.currentChapter(s).choices[0]);
check('choice recorded', s.choices.length === 1);
for (let i = 0; i < 24; i++) s = m.completeObjective(s);
check('24 objectives complete story, 1800 game coins', m.storyComplete(s) && s.coins === 1800);
check('complete past end is no-op', m.completeObjective(s).coins === 1800);
m.saveStory(s);
check('persist round-trip', m.loadSave().coins === 1800 && m.loadSave().slot === 2);
localStorage.setItem(m.STORY_KEY, '{broken');
check('corrupt save -> not started, never crash', m.loadSave().started === false);
check('normalize clamps', m.normalizeSave({ slot: 99, chapter: 99, hero: 'NOPE' }).slot === 3
  && m.normalizeSave({ chapter: 99 }).chapter === 8);
check('rules game-coins only + CAN_EXECUTE false',
  m.STORY_RULES.some(r => r.includes('game coins only')) && m.STORY_CAN_EXECUTE === false);
check('self-check violations empty', m.storyViolations().length === 0);
finish(report());
