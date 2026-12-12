// Mobile + tablet parity (Daniel 2026-12-12: "Make sure the
// mobile part is getting the same set up to tablet too").
// Proves: responsive bands phone/compact/tablet/large, shared
// single-home contracts (modes 31 suitable 7/21/3, Living World
// 2.0 themes/forms/twin layers, Conversational v3), Expo wiring
// (edge tabs, mode buttons on the 58, council in STAR panel,
// tablet left rail + right sheet), orientation unlocked.
// On-device proof (Galaxy/tablet render, EAS build) remains
// Daniel's pending step and is NOT claimed here.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
import { readFileSync } from 'node:fs';

const { check, report } = makeChecks('mobile-tablet-parity');
const read = (f) => readFileSync(f, 'utf8');

// --- Responsive bands ---
const resp = await loadBundled('mobile/src/theme/responsive.ts', 'parity-responsive');
check('phone band 390dp bottom tabs + bottom sheet',
  resp.layoutFor(390, 844).band === 'phone' &&
  resp.layoutFor(390, 844).tabPosition === 'bottom' &&
  resp.layoutFor(390, 844).starSheet === 'bottom' &&
  resp.layoutFor(390, 844).columns === 1);
check('phone landscape 844x390 is tablet band, landscape flagged',
  resp.layoutFor(844, 390).band === 'tablet' && resp.layoutFor(844, 390).isLandscape);
check('compact 700dp 2 columns', resp.layoutFor(700, 1000).columns === 2);
check('tablet 1024dp left rail + right STAR sheet + edge rails',
  resp.layoutFor(1024, 1366).tabPosition === 'left' &&
  resp.layoutFor(1024, 1366).starSheet === 'right' &&
  resp.layoutFor(1024, 1366).edgeTabs === 'rails' &&
  resp.layoutFor(1024, 1366).columns === 3);
check('large 1366dp 4 columns, content capped',
  resp.layoutFor(1366, 1024).band === 'large' &&
  resp.layoutFor(1366, 1024).columns === 4 &&
  resp.layoutFor(1366, 1024).contentMaxWidth === 1180);
check('globe grows phone -> tablet, never exceeds viewport',
  resp.layoutFor(390, 844).globeSize < resp.layoutFor(1024, 1366).globeSize &&
  resp.layoutFor(320, 640).globeSize <= 320);
check('cell width positive in every band',
  [390, 700, 1024, 1366].every((w) => resp.cellWidth(resp.layoutFor(w, 900), 12) > 0));

// --- Shared contracts: single home, web shims re-export ---
for (const name of ['workspace-modes', 'living-world-2', 'conversational-v3']) {
  check(`web src/${name} is a shim to packages single home`,
    read(`src/${name}.ts`).includes(`packages/knowledge-data/src/${name}`));
}
const modes = await loadBundled('packages/knowledge-data/src/workspace-modes.ts', 'parity-modes');
check('modes: 31 suitable screens', modes.MODE_SUITABLE_IDS.length === 31);
const byMode = { AUTOMATIC: 0, MANUAL: 0, MANUAL_BOT_ASSIST: 0 };
for (const id of modes.MODE_SUITABLE_IDS) byMode[modes.assignedMode(id)] += 1;
check('modes assigned 7 automatic / 21 bot-assist / 3 manual',
  byMode.AUTOMATIC === 7 && byMode.MANUAL_BOT_ASSIST === 21 && byMode.MANUAL === 3,
  JSON.stringify(byMode));
check('mode violations empty', modes.workspaceModeViolations().length === 0);
check('bot-assist plan ends OWNER APPROVAL, never EXECUTE step',
  modes.botAssistPlan('swap', 'MANUAL_BOT_ASSIST').at(-1).startsWith('OWNER APPROVAL') &&
  !modes.botAssistPlan('swap', 'AUTOMATIC').some((s) => /^EXECUTE/.test(s)));
check('gated/record screens get no modes',
  ['identity', 'gamefi', 'socialfi', 'encyclopedia', 'globe'].every((id) => !modes.modeSuitable(id)));

const living = await loadBundled('packages/knowledge-data/src/living-world-2.ts', 'parity-living2');
check('living 2.0: 6 themes / 4 bot forms / 10 twin layers',
  living.WORLD_THEMES.length === 6 && living.BOT_FORMS.length === 4 && living.TWIN_LAYERS.length === 10);
check('living 2.0: STAR + 12 canonical Tribe, no invented bots',
  living.BOT_NAMES.length === 13 && living.BOT_NAMES[0] === 'STAR');
check('voice mimic consent-gated NOT_CONNECTED by default',
  living.voiceIdentityStatus(living.defaultPrefs().identity).mimic.includes('OWNER CONSENT REQUIRED'));
check('deliveries twin layer off + NOT_CONNECTED labelled',
  living.defaultPrefs().twinLayers.deliveries === false &&
  living.TWIN_LAYERS.find((l) => l.id === 'deliveries').source.includes('NOT_CONNECTED'));

const conv = await loadBundled('packages/knowledge-data/src/conversational-v3.ts', 'parity-conv3');
check('conversational: 4 levels / 4 layouts / 4 entry-exit styles',
  conv.PARTICIPATION_LEVELS.length === 4 && conv.CONVERSATION_LAYOUTS.length === 4 &&
  conv.ENTRY_EXIT_STYLES.length === 4);
check('observer/muted never speak, lead speaks next',
  !conv.canSpeak('observer') && !conv.canSpeak('muted') &&
  conv.responseQueue([
    { name: 'A', level: 'active', rank: 0, joinedAt: 0, urgentAlert: false },
    { name: 'STAR', level: 'lead', rank: 9, joinedAt: 1, urgentAlert: false },
    { name: 'B', level: 'muted', rank: 0, joinedAt: 2, urgentAlert: false },
  ]).map((c) => c.name).join(',') === 'STAR,A');

// --- Expo wiring ---
const app = JSON.parse(read('mobile/app.json')).expo;
check('orientation unlocked for phone landscape + tablet', app.orientation === 'default');
check('tablet support declared', app.ios.supportsTablet === true);
const globe = read('mobile/src/screens/GlobeScreen.tsx');
check('GlobeScreen responsive + Living World mounted',
  globe.includes('useResponsive') && globe.includes('LivingWorldPanel') && globe.includes('cellWidth'));
const panel = read('mobile/src/components/LivingWorldPanel.tsx');
for (const label of ['Layers', 'Intelligence', 'Earnings', 'Bot Activity', 'Alerts',
  'Data Sources', 'Filters', 'View Modes', 'Analytics', 'Missions']) {
  check(`edge tab parity: ${label}`, panel.includes(`label: '${label}'`));
}
check('LivingWorldPanel uses shared contract, rails on tablet',
  panel.includes('packages/knowledge-data/src/living-world-2') && panel.includes("edgeTabs === 'rails'"));
const crypto = read('mobile/src/screens/CryptoWorldScreen.tsx');
check('Crypto 58 selectable + mode buttons + reset + checklist',
  crypto.includes('tap one of the 58') && crypto.includes('WORKSPACE_MODES.map') &&
  crypto.includes('RESET TO RECOMMENDED') && crypto.includes('botAssistPlan'));
const star = read('mobile/src/components/StarPanel.tsx');
check('STAR council: participants, single-lead demotion, layouts, tablet right sheet',
  star.includes('BOT_NAMES.map') && star.includes("levels[k] = 'active'") &&
  star.includes('CONVERSATION_LAYOUTS.map') && star.includes("starSheet === 'right'"));
const nav = read('mobile/src/navigation/RootNavigator.tsx');
check('navigator left rail on tablet', nav.includes('tabBarPosition: layout.tabPosition'));
const shell = read('mobile/src/components/SectionShell.tsx');
check('section shell content capped + centered on tablet',
  shell.includes('contentMaxWidth') && shell.includes('useResponsive'));

// --- Web responsive ---
check('web living panel widens on tablet, grid collapses on tiny phone',
  read('src/worlds/LivingWorldLayer.tsx').includes('md:w-[min(440px,54vw)]') &&
  read('src/worlds/LivingWorldLayer.tsx').includes('min-[420px]:grid-cols-2'));
check('web talk stage widens on tablet',
  read('src/worlds/BotTalkFullScreen.tsx').includes('md:max-w-3xl'));

finish(report());
