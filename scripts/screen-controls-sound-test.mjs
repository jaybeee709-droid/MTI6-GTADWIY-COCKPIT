/* Per-screen controls galore + zoom + immersive sounds. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const C = await loadBundled('src/screen-controls.ts', 'screen-controls');
const S = await loadBundled('src/sound-engine.ts', 'sound-engine');
const { check, report } = makeChecks('Screen controls + sound');
check('registry validator clean', C.screenControlsProblems().length === 0);
check('25 screens, galore controls', C.SCREEN_CONTROL_COUNTS.screens === 25
  && C.SCREEN_CONTROL_COUNTS.controls >= 150
  && C.SCREEN_CONTROL_COUNTS.toggles >= 80
  && C.SCREEN_CONTROL_COUNTS.selectors >= 25);
check('every deck toggles+selectors, locked off with reasons',
  C.SCREEN_CONTROL_DECKS.every((d) => d.controls.some((c) => c.kind === 'toggle')
    && d.controls.some((c) => c.kind === 'selector'))
  && C.SCREEN_CONTROL_DECKS.flatMap((d) => d.controls)
    .filter((c) => c.state === 'LOCKED_GATE')
    .every((c) => !c.defaultOn && !!c.gate));
check('execution/send/trade controls locked, never on',
  C.SCREEN_CONTROL_DECKS.flatMap((d) => d.controls)
    .filter((c) => /execute|send|trade|move money|force push/i.test(c.label))
    .every((c) => c.state === 'LOCKED_GATE' && !c.defaultOn));
check('sound cues complete incl click zoom win lose profit loss alert',
  S.soundEngineProblems().length === 0
  && ['click', 'zoom-in', 'zoom-out', 'win', 'lose', 'profit', 'loss', 'alert']
    .every((cue) => S.SOUND_CUES[cue]?.length > 0));
check('profit/loss/win/lose refuse unmeasured events',
  ['win', 'lose', 'profit', 'loss'].every((cue) => S.playSound(cue) === false
    && S.playSound(cue, { measured: false }) === false));
check('muted/off/reduced-motion zoom stay silent',
  S.playSound('click', { prefs: { enabled: false, volume: 'high' } }) === false
  && S.playSound('click', { prefs: { enabled: true, volume: 'off' } }) === false
  && S.playSound('zoom-in', { reducedMotion: true }) === false);
check('default sounds on medium, volume ladder honest',
  S.DEFAULT_SOUND_PREFS.enabled === true
  && S.DEFAULT_SOUND_PREFS.volume === 'medium'
  && S.VOLUME_GAIN.off === 0);
const panel = readFileSync(path.join(WORKTREE, 'src/components/settings/ScreenControlsPanel.tsx'), 'utf8');
const settings = readFileSync(path.join(WORKTREE, 'src/worlds/OtherWorlds-settings.tsx'), 'utf8');
const shared = readFileSync(path.join(WORKTREE, 'src/screens/shared.tsx'), 'utf8');
check('panel wired in Settings, zoom focus, mute+volume selectors',
  settings.includes('ScreenControlsPanel')
  && panel.includes('Zoom focus') && panel.includes('zoom-out')
  && panel.includes('Immersive Sounds') && panel.includes('Sound volume'));
check('shared toggles/selectors play click sounds after gesture arm',
  shared.includes('armSoundEngine') && shared.includes("playSound('select')")
  && shared.includes("'toggle-on'"));
finish(report);
