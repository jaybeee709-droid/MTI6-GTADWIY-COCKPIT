/* Immersive command interface + Sonic Engine expansion. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const I = await loadBundled('src/immersive-command.ts', 'immersive-command');
const { check, report } = makeChecks('Immersive command');

check('validator clean, execution disabled',
  I.immersiveCommandProblems().length === 0 && I.EXECUTION_STATE === 'DISABLED');
check('12 universal controls, none affects canonical',
  I.UNIVERSAL_CONTROLS.length === 12
  && I.UNIVERSAL_CONTROLS.every((c) => c.affectsCanonical === false
    && c.financialSeparatePermission === true));
check('selector path progressive disclosure World>Crypto>Mining',
  I.SELECTOR_PATH_EXAMPLE.map((l) => l.level).join('>') === 'World Globe>Crypto>Mining');
check('contextual zoom lifecycle + return to origin + STAR accessible', (() => {
  let w = I.makeZoomWindow('Bots', true);
  if (w.form !== 'sheet' || !w.starAccessible || !w.returnsToOriginOnClose) return false;
  w = I.zoomTransition(w, 'tap').window;
  w = I.zoomTransition(w, 'expand').window;
  w = I.zoomTransition(w, 'settled').window;
  if (w.state !== 'open') return false;
  w = I.zoomTransition(w, 'maximize').window;
  w = I.zoomTransition(w, 'restore').window;
  w = I.zoomTransition(w, 'close').window;
  w = I.zoomTransition(w, 'settled').window;
  return w.state === 'closed'
    && I.zoomTransition(w, 'maximize').accepted === false;
})());
check('8 sonic packs incl custom record-only',
  I.SONIC_PACKS.length === 8
  && I.SONIC_PACKS.find((p) => p.id === 'custom').state === 'RECORD_ONLY');
check('realized verified victory, tiers distinct', (() => {
  const s = I.financialSoundDecision({ kind: 'realized-profit', measured: true, tier: 'small' });
  const m = I.financialSoundDecision({ kind: 'realized-profit', measured: true, tier: 'major' });
  const pay = I.financialSoundDecision({ kind: 'payout-received', measured: true });
  return s.victory && s.cue === 'profit' && m.cue === 'win' && pay.victory;
})());
check('unrealized/estimate/simulated never victory, distinct labels', (() => {
  const u = I.financialSoundDecision({ kind: 'unrealized-gain', measured: true });
  const e = I.financialSoundDecision({ kind: 'estimate', measured: false });
  const sim = I.financialSoundDecision({ kind: 'simulated', measured: false });
  const opp = I.financialSoundDecision({ kind: 'opportunity-discovered', measured: false });
  return [u, e, sim, opp].every((d) => !d.victory && d.cue !== 'profit' && d.cue !== 'win')
    && u.label === 'UNREALIZED' && e.label === 'ESTIMATE' && sim.label === 'SIMULATED';
})());
check('unmeasured realized/risk/failure refuse to sound',
  I.financialSoundDecision({ kind: 'realized-profit', measured: false }).play === false
  && I.financialSoundDecision({ kind: 'realized-loss', measured: false }).play === false
  && I.financialSoundDecision({ kind: 'liquidation-warning', measured: false }).play === false);
check('5 alert levels, red critical only, priorities ascend',
  I.ALERT_LEVELS.length === 5
  && I.ALERT_LEVELS.filter((a) => a.color === '#FF3B30').every((a) => a.level === 'critical' && a.redOnlyWhenActive)
  && I.ALERT_LEVELS.every((a, i) => a.priority === i + 1));
check('studio defaults + quiet mode silences non-critical', (() => {
  const p = I.DEFAULT_STUDIO_PREFS;
  if (p.pack !== 'futuristic' || p.volumes.ambience !== 'off') return false;
  const quiet = { ...p, quietMode: true };
  return I.effectiveGain(quiet, 'interface') === 0
    && I.effectiveGain(quiet, 'alert', 'information') === 0
    && I.effectiveGain(quiet, 'alert', 'critical') > 0
    && I.effectiveGain(p, 'interface') > 0;
})());
check('STAR+12 audio identities distinct, queue priority no overlap chaos', (() => {
  if (I.AUDIO_IDENTITIES.length !== 13) return false;
  const q = new I.SoundPriorityQueue();
  q.enqueue({ id: 'info', identityId: 'star', cue: 'select', priority: 1, label: 'info' });
  q.enqueue({ id: 'crit', identityId: 'tribe-01', cue: 'error', priority: 5, label: 'critical' });
  q.enqueue({ id: 'info', identityId: 'star', cue: 'select', priority: 1, label: 'dupe' });
  return q.size === 2 && q.next().id === 'crit' && q.next().id === 'info' && q.next() === null;
})());
check('experience managers + 13 screen layouts, financial execution-disabled',
  I.experienceEngineProblems().length === 0
  && I.EXPERIENCE_MANAGERS.length === 8
  && I.SCREEN_LAYOUTS.length === 13
  && I.SCREEN_LAYOUTS.filter((s) => s.financialGuard === 'execution-disabled').length >= 4);
check('sonic profiles incl Electric Command, advanced audio honest',
  I.SONIC_PROFILES.some((s) => s.label === 'Electric Command')
  && I.ADVANCED_AUDIO_CONTROLS.filter((c) => c.state === 'NOT_CONNECTED').every((c) => !!c.gate)
  && I.IMMERSIVE_PHASES.filter((p) => p.state === 'DONE_RECORD').length === 5);
const panel = readFileSync(path.join(WORKTREE, 'src/components/settings/ImmersiveCommandPanel.tsx'), 'utf8');
const settings = readFileSync(path.join(WORKTREE, 'src/worlds/OtherWorlds-settings.tsx'), 'utf8');
check('panel wired in Settings, studio + zoom + honest preview label',
  settings.includes('ImmersiveCommandPanel')
  && panel.includes('Sound &amp; Voice Studio')
  && panel.includes('preview only — nothing happened')
  && panel.includes('Quiet mode')
  && panel.includes('Sonic Studio profile')
  && panel.includes('SCREEN_LAYOUTS'));
finish(report);
