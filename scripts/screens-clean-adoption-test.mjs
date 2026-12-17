/* Screens clean adoption: 25 declutter plans, honest states. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const A = await loadBundled('src/screens-clean-adoption.ts', 'screens-clean-adoption');
const C = await loadBundled('src/screen-controls.ts', 'screen-controls');
const { check, report } = makeChecks('Screens clean adoption');

check('validator clean (incl. screen-controls + settings-first)',
  A.screensCleanAdoptionProblems().length === 0,
  A.screensCleanAdoptionProblems().join('; '));
check('25 screens, 1 host, 11 on-screen adopted, 13 deck-ready, none verified',
  A.SCREENS_CLEAN_COUNTS.screens === 25
  && A.SCREENS_CLEAN_COUNTS.settingsHosted === 1
  && A.SCREENS_CLEAN_COUNTS.deckReady === 13
  && A.SCREENS_CLEAN_COUNTS.onScreenAdopted === 11
  && A.SCREENS_CLEAN_COUNTS.verifiedClean === 0
  && A.cleanAdoptionFor('settings').adoption === 'SETTINGS_HOSTED'
  && A.screensByAdoption('DECK_READY').length === 13
  && A.screensByAdoption('ON_SCREEN_ADOPTED').length === 11);
check('routes unchanged: routeId === screenId for all 25',
  A.SCREENS_CLEAN_ADOPTION.every((r) => r.routeId === r.screenId
    && r.routeUnchanged === true)
  && new Set(A.SCREENS_CLEAN_ADOPTION.map((r) => r.routeId)).size === 25);
check('deck census matches screen-controls registry exactly',
  A.SCREENS_CLEAN_COUNTS.controls === C.SCREEN_CONTROL_COUNTS.controls
  && A.SCREENS_CLEAN_COUNTS.toggles === C.SCREEN_CONTROL_COUNTS.toggles
  && A.SCREENS_CLEAN_COUNTS.selectors === C.SCREEN_CONTROL_COUNTS.selectors
  && A.SCREENS_CLEAN_COUNTS.lockedGate === C.SCREEN_CONTROL_COUNTS.locked
  && A.SCREENS_CLEAN_COUNTS.notConnected === C.SCREEN_CONTROL_COUNTS.notConnected
  && A.SCREENS_CLEAN_ADOPTION.every((r) => r.deck.toggles >= 1
    && r.deck.selectors >= 1
    && r.deck.controls === r.deck.toggles + r.deck.selectors));
check('every screen: declutter plan, focus, next step, 360px gate',
  A.SCREENS_CLEAN_ADOPTION.every((r) => r.declutterPlan.length >= 5
    && r.primaryFocus.length > 10 && r.nextStep.length > 10
    && /360px/.test(r.verificationGate)
    && r.declutterPlan.some((s) => /Settings/.test(s))
    && r.declutterPlan.some((s) => /zoom-focus/.test(s))));
check('settings-first: host + declutter anchor on every row',
  A.SCREENS_CLEAN_ADOPTION.every((r) =>
    r.settingsFirst.hostScreenId === 'settings'
    && r.settingsFirst.declutterControlId === 'display.declutter-secondary'
    && r.settingsFirst.setupWidgetsOutsideSettings
      === 'hidden-when-declutter-on'));
check('appearance never canonical, forbidden list complete',
  A.SCREENS_CLEAN_ADOPTION.every((r) =>
    r.appearance.appearanceOnly === true
    && r.appearance.affectsCanonical === false)
  && ['canonical data', 'taxonomy', 'provenance', 'financial state',
    'permissions', 'routing', 'credentials', 'execution']
    .every((x) => A.CLEAN_ADOPTION_FORBIDDEN.includes(x)));
check('targets RECORD_ONLY, zero measured clean screens claimed',
  A.CLEAN_ADOPTION_TARGETS.state === 'RECORD_ONLY'
  && A.CLEAN_ADOPTION_TARGETS.measuredCleanScreens === 0
  && A.CLEAN_ADOPTION_TARGETS.setupWidgetsOutsideSettings === 0);
check('adoption advances one step, only with named evidence',
  A.canAdvanceAdoption('DECK_READY', 'VERIFIED_CLEAN',
    { deckRenderedOnScreen: true, ownerPreviewVerified360: true,
      routeUnchanged: true }).allowed === false
  && A.canAdvanceAdoption('DECK_READY', 'ON_SCREEN_ADOPTED',
    { routeUnchanged: true }).allowed === false
  && A.canAdvanceAdoption('DECK_READY', 'ON_SCREEN_ADOPTED',
    { deckRenderedOnScreen: true, routeUnchanged: false }).allowed === false
  && A.canAdvanceAdoption('DECK_READY', 'ON_SCREEN_ADOPTED',
    { deckRenderedOnScreen: true, routeUnchanged: true }).allowed === true
  && A.canAdvanceAdoption('ON_SCREEN_ADOPTED', 'VERIFIED_CLEAN',
    { routeUnchanged: true }).allowed === false
  && A.canAdvanceAdoption('ON_SCREEN_ADOPTED', 'VERIFIED_CLEAN',
    { ownerPreviewVerified360: true, routeUnchanged: true }).allowed === true
  && A.canAdvanceAdoption('SETTINGS_HOSTED', 'ON_SCREEN_ADOPTED',
    { deckRenderedOnScreen: true, routeUnchanged: true }).allowed === false);
check('locked execution controls stay locked in source decks',
  C.SCREEN_CONTROL_DECKS.flatMap((d) => d.controls)
    .filter((c) => /execute|send \/ swap|move money|force push/i.test(c.label))
    .every((c) => c.state === 'LOCKED_GATE' && !c.defaultOn));
const doc = readFileSync(
  path.join(WORKTREE, 'docs/SCREENS-CLEAN-ADOPTION.md'), 'utf8');
check('doc: honest states, routes unchanged, appearance law',
  /DECK_READY/.test(doc) && /VERIFIED_CLEAN/.test(doc)
  && /routes unchanged/i.test(doc)
  && /never canonical/i.test(doc)
  && /360px/.test(doc) && /execution stays DISABLED/i.test(doc));
finish(report);
