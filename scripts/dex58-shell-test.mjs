// DEX58 shared immersive shell + weakest-live polish (2026-12-13).
// Verifies measured counts kept distinct, screen-state truth,
// group accents never green/red, pin rule, thin-leg depth notes
// only on live screens with observes/not-observed/next-evidence,
// shell mounted in WorkspaceDetail, stale 35/23 index line gone.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const {
  dex58Counts, dex58CountsLine, dex58ScreenState, dex58AccentFor,
  toggleDex58Pin, weakestLiveNoteFor, WEAKEST_LIVE_NOTES,
  DEX58_SHELL_LAYERS, dex58ImmersiveViolations,
} = await loadBundled('src/dex58-immersive.ts', 'dex58-immersive');

const { check, report } = makeChecks('DEX58 immersive shell');
const c = dex58Counts();
check('counts measured distinct 53/58 live + 2 structured, modes 31, bots 58/58',
  c.live === 53 && c.structured === 2 && c.total === 58 && c.modes === 31 && c.bots === 58,
  JSON.stringify(c));
check('counts line never collapses to 58 live',
  /52\/58 LIVE-LEG \+ 2 STRUCTURED \+ 3 GATED\/NO-FEED \+ 0 NO LIVE LEG/.test(dex58CountsLine()));
check('counts measured distinct 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg, modes 31, bots 58/58',
  c.live === 53 && c.gatedOrNoFeed === 3 && c.noLiveLeg === 0 && c.structured === 2 && c.total === 58 && c.modes === 31 && c.bots === 58,
  JSON.stringify(c));
check('counts line never collapses to 58 live',
  /52\/58 LIVE-LEG \+ 2 STRUCTURED \+ 3 GATED\/NO-FEED \+ 0 NO-LIVE-LEG/.test(dex58CountsLine()));
check('structured screens read STRUCTURED, opened/live read LIVE_PANEL, stray UNKNOWN',
  dex58ScreenState('globe') === 'STRUCTURED' && dex58ScreenState('encyclopedia') === 'STRUCTURED' &&
  ['identity', 'gamefi', 'socialfi'].every((id) => dex58ScreenState(id) === 'LIVE_PANEL') &&
  dex58ScreenState('lending') === 'LIVE_PANEL' &&
  dex58ScreenState('futures') === 'LIVE_PANEL' &&
  dex58ScreenState('not-a-screen') === 'UNKNOWN');
check('accents never green/red',
  ['lending', 'futures', 'identity', 'globe', 'oracle'].every((id) =>
    !/^#(32d74b|ff3b30|e5484d|ff0000)$/i.test(dex58AccentFor(id))));
check('shell dock 3 layers, pin toggles without duplicates, unknown refused',
  DEX58_SHELL_LAYERS.length === 3 &&
  JSON.stringify(toggleDex58Pin(['truth'], 'depth')) === '["truth","depth"]' &&
  JSON.stringify(toggleDex58Pin(['truth'], 'truth')) === '[]' &&
  JSON.stringify(toggleDex58Pin(['truth'], 'nope')) === '["truth"]');
check('weakest-live notes: 17 thin live screens, none structured',
  Object.keys(WEAKEST_LIVE_NOTES).length === 17 &&
  Object.keys(WEAKEST_LIVE_NOTES).every((id) => ['LIVE_PANEL','GATED_OR_NO_FEED','NO_LIVE_LEG'].includes(dex58ScreenState(id))));
check('futures/options notes refuse dated/chain claims',
check('weakest-live notes: 14 thin live screens, none structured',
  Object.keys(WEAKEST_LIVE_NOTES).length === 14 &&
  Object.keys(WEAKEST_LIVE_NOTES).every((id) => dex58ScreenState(id) === 'LIVE_PANEL'));
check('futures note refuses dated claims; options is no-live-leg shell',
  /NOT_CONNECTED/.test(WEAKEST_LIVE_NOTES.futures.notObserved) &&
  dex58ScreenState('options') === 'NO_LIVE_LEG');
check('every note observes + not-observed + next evidence',
  Object.values(WEAKEST_LIVE_NOTES).every((n) =>
    n.observes.trim() && n.notObserved.trim() && n.nextEvidence.trim()));
check('no note on a deep/structured screen',
  weakestLiveNoteFor('lending') === null && weakestLiveNoteFor('globe') === null && weakestLiveNoteFor('risk') !== null && weakestLiveNoteFor('opportunities') !== null);
check('honesty guard clean', dex58ImmersiveViolations().length === 0,
  dex58ImmersiveViolations().join(','));

const detail = readFileSync(path.join(WORKTREE, 'src/screens/CryptoWorkspaces-detail.tsx'), 'utf8');
const shell = readFileSync(path.join(WORKTREE, 'src/screens/Dex58ImmersiveShell.tsx'), 'utf8');
const index = readFileSync(path.join(WORKTREE, 'src/screens/CryptoWorkspaces-index.tsx'), 'utf8');
check('shell mounted in WorkspaceDetail around surface/generic',
  /Dex58ImmersiveShell/.test(detail) && /<\/Dex58ImmersiveShell>/.test(detail));
check('shell 44px + pin/resize + reduced motion + session only',
  // 3 source occurrences cover tab + pin + resize control groups
  // (each renders repeatedly); every group carries the 44px floor.
  (shell.match(/min-h-\[44px\]/g) ?? []).length >= 3 &&
  /min-h-\[44px\] rounded-full border px-3[^"]*transition motion-reduce/.test(shell) &&
  /min-h-\[44px\] min-w-\[44px\]/.test(shell) &&
  /PIN LAYER/.test(shell) && /Resize immersive stage/.test(shell) &&
  /motion-reduce:transition-none/.test(shell) && /sessionStorage/.test(shell));
check('shell truth strip: distinct counts, UNKNOWN never zero, execution disabled',
  /NEVER COLLAPSED/.test(shell) && /UNKNOWN IS NEVER/.test(shell) &&
  /EXECUTION DISABLED/.test(shell) && /DANIEL SIGNS/.test(shell));
check('stale 35 LIVE / 23 STRUCTURED index line fixed to measured counts',
  !/35 LIVE/.test(index) && !/23 STRUCTURED/.test(index) &&
  /52\/58 LIVE-LEG \+ 2 STRUCTURED \+ 3 GATED\/NO-FEED \+ 0 NO LIVE LEG · MODES 31 · BOTS 58\/58/.test(index));
  /52\/58 LIVE-LEG \+ 2 STRUCTURED \+ 3 GATED\/NO-FEED \+ 0 NO-LIVE-LEG · MODES 31 · BOTS 58\/58/.test(index));
report();
