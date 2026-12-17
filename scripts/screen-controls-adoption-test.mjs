/* Controls into screens: decks adopted ON real screens, not
 * only hosted in Settings Roadmap. Honest states held:
 * LOCAL_PREF / LOCKED_GATE / NOT_CONNECTED, execution DISABLED,
 * no canonical/financial change, routes/ids unchanged, red
 * reserved for genuine alerts (none used here). */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const C = await loadBundled('src/screen-controls.ts', 'screen-controls');
const A = await loadBundled('src/screens-clean-adoption.ts', 'screens-clean-adoption');
const { check, report } = makeChecks('Screen controls adoption');
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');

/* screenId -> the real screen component file that renders it */
const WIRED = {
  'cockpit-status': 'src/screens/CockpitStatusScreen.tsx',
  knowledge: 'src/screens/KnowledgeScreen.tsx',
  'mission-tasks': 'src/screens/MissionControlTasksScreen.tsx',
  'mission-projects': 'src/screens/MissionControlProjectsScreen.tsx',
  'resource-tracker': 'src/screens/ResourceTrackerScreen.tsx',
  'crypto-market': 'src/screens/CryptoMarketScreen.tsx',
  'bot-profile': 'src/screens/BotProfileScreen.tsx',
  operations: 'src/screens/OperationsScreen.tsx',
  'accounts-finance': 'src/screens/AccountsFinanceScreen.tsx',
  'web-bot-work': 'src/screens/WebBotWorkScreen.tsx',
  'data-analytics': 'src/screens/DataAnalyticsScreen.tsx',
};

check('registry validator clean incl. on-screen ids', C.screenControlsProblems().length === 0,
  C.screenControlsProblems().join('; '));
check('on-screen registry matches wired screen map exactly',
  JSON.stringify([...C.ON_SCREEN_CONTROL_SCREEN_IDS].sort())
    === JSON.stringify(Object.keys(WIRED).sort())
  && C.ON_SCREEN_CONTROL_SCREEN_IDS.length >= 8
  && !C.ON_SCREEN_CONTROL_SCREEN_IDS.includes('settings'));
check('every wired screen renders its own deck strip, id unchanged',
  Object.entries(WIRED).every(([id, file]) => {
    const src = read(file);
    return src.includes("from './ScreenControlDeckStrip'")
      && src.includes(`<ScreenControlDeckStrip screenId="${id}" />`)
      && !!C.screenControlDeckFor(id);
  }));
check('unwired decks stay DECK_READY, settings stays host, none verified',
  A.SCREENS_CLEAN_COUNTS.screens === 25
  && A.SCREENS_CLEAN_COUNTS.settingsHosted === 1
  && A.SCREENS_CLEAN_COUNTS.onScreenAdopted === Object.keys(WIRED).length
  && A.SCREENS_CLEAN_COUNTS.deckReady === 25 - 1 - Object.keys(WIRED).length
  && A.SCREENS_CLEAN_COUNTS.verifiedClean === 0
  && A.screensCleanAdoptionProblems().length === 0);
check('routes unchanged for adopted screens (routeId === screenId)',
  A.SCREENS_CLEAN_ADOPTION.filter((r) => r.adoption === 'ON_SCREEN_ADOPTED')
    .every((r) => r.routeId === r.screenId && r.routeUnchanged === true
      && r.appearance.affectsCanonical === false));

const strip = read('src/screens/ScreenControlDeckStrip.tsx');
check('strip reuses ToggleSwitch + ScrollSelector + sound cues + zoom focus',
  strip.includes('ToggleSwitch') && strip.includes('ScrollSelector')
  && strip.includes('armSoundEngine') && strip.includes("'zoom-in'")
  && strip.includes("'zoom-out'") && strip.includes('Zoom focus'));
check('strip honest states: LOCAL_PREF, LOCKED_GATE disabled, NOT_CONNECTED',
  strip.includes('LOCAL_PREF') && strip.includes('LOCKED_GATE')
  && strip.includes('NOT_CONNECTED') && strip.includes('disabled={locked}')
  && strip.includes('Locked — disabled'));
check('strip: execution DISABLED, canonical/financial untouched, no red',
  strip.includes('execution DISABLED')
  && strip.includes('canonical and')
  && !/#FF3B30|text-red|bg-red|border-red/.test(strip));
check('wired decks: execution/money controls locked, never on, affectsCanonical false',
  C.ON_SCREEN_CONTROL_SCREEN_IDS
    .flatMap((id) => C.screenControlDeckFor(id).controls)
    .every((c) => c.affectsCanonical === false
      && (c.state !== 'LOCKED_GATE' || (!c.defaultOn && !!c.gate)))
  && C.ON_SCREEN_CONTROL_SCREEN_IDS
    .flatMap((id) => C.screenControlDeckFor(id).controls)
    .filter((c) => /execute|place order|move money|force push|live fetch|sign-in by bots|spend credits|promote bot|archive project|write access/i.test(c.label))
    .every((c) => c.state === 'LOCKED_GATE' && !c.defaultOn));
check('Settings every-screen host still wired (Roadmap panel kept)',
  read('src/worlds/OtherWorlds-settings.tsx').includes('ScreenControlsPanel'));
check('crypto-market: execution boundary still first, strip after it',
  (() => {
    const src = read(WIRED['crypto-market']);
    return src.indexOf('EXECUTION BOUNDARY') < src.indexOf('<ScreenControlDeckStrip');
  })());
check('DeepSeek absent from strip + registries',
  !/deepseek/i.test(strip + read('src/screen-controls.ts')
    + read('src/screens-clean-adoption.ts')));
finish(report);
