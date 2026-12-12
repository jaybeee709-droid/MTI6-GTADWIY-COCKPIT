// Workspace modes (2026-12-12): Automatic/Manual/Manual+Bot Assist,
// persisted per workspace, bot assist prepare-only, no execution.
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const {
  WORKSPACE_MODES, MODE_SUITABLE_IDS, DEFAULT_MODE,
  modeSuitable, modeFor, setMode, loadModes, botAssistPlan, assignedMode, resetMode, MODE_DEFAULTS,
  workspaceModeViolations,
} = await loadBundled('src/workspace-modes.ts', 'workspace-modes');

const { check, report } = makeChecks('Workspace modes');

check('three modes in Daniel order',
  WORKSPACE_MODES.map((m) => m.label).join('|') === 'Automatic|Manual|Manual + Bot Assist');
check('fallback default is MANUAL (safest)', DEFAULT_MODE === 'MANUAL');
check('assigned: observation screens AUTOMATIC',
  ['live-data','markets-assets','bot-ops','arbitrage','dex-aggregation','prediction','home']
    .every((id) => assignedMode(id) === 'AUTOMATIC'));
check('assigned: prepare-heavy screens BOT ASSIST',
  ['swap','trading','liquidity','lending','perpetuals','bridge','portfolio']
    .every((id) => assignedMode(id) === 'MANUAL_BOT_ASSIST'));
check('assigned: highest-risk screens MANUAL',
  ['margin-leverage','flash-loans','liquidations']
    .every((id) => assignedMode(id) === 'MANUAL'));
check('every suitable screen assigned with rationale',
  MODE_SUITABLE_IDS.every((id) => MODE_DEFAULTS[id]?.rationale.trim()));
check('assigned counts 7 auto / 21 assist / 3 manual',
  MODE_SUITABLE_IDS.filter((id) => assignedMode(id) === 'AUTOMATIC').length === 7 &&
  MODE_SUITABLE_IDS.filter((id) => assignedMode(id) === 'MANUAL_BOT_ASSIST').length === 21 &&
  MODE_SUITABLE_IDS.filter((id) => assignedMode(id) === 'MANUAL').length === 3);
check('31 suitable screens', MODE_SUITABLE_IDS.length === 31, String(MODE_SUITABLE_IDS.length));
check('suitable: swap/trading/perpetuals/bridge/bot-ops',
  ['swap', 'trading', 'perpetuals', 'bridge', 'bot-ops'].every(modeSuitable));
check('not suitable: gated/record screens',
  ['identity', 'gamefi', 'socialfi', 'encyclopedia', 'globe', 'risk'].every((id) => !modeSuitable(id)));

setMode('swap', 'MANUAL_BOT_ASSIST');
check('persisted per workspace', modeFor('swap', loadModes()) === 'MANUAL_BOT_ASSIST');
check('other workspace keeps assigned default', modeFor('trading', loadModes()) === 'MANUAL_BOT_ASSIST');
setMode('swap', 'AUTOMATIC');
check('mode switch persists', modeFor('swap', loadModes()) === 'AUTOMATIC');
setMode('identity', 'AUTOMATIC');
check('gated seat cannot take a mode', modeFor('identity', loadModes()) === 'MANUAL');
resetMode('swap');
check('reset returns to assigned default', modeFor('swap', loadModes()) === 'MANUAL_BOT_ASSIST');

const assist = botAssistPlan('swap', 'MANUAL_BOT_ASSIST');
check('bot assist ends at OWNER APPROVAL',
  assist[assist.length - 1].startsWith('OWNER APPROVAL'));
check('bot assist is prepare-only, bots never execute',
  assist.some((s) => s.startsWith('PREPARE')) &&
  assist.join(' ').includes('bots never execute'));
const auto = botAssistPlan('swap', 'AUTOMATIC').join(' ');
check('automatic = practice/research, never trades',
  /automatic practice\/research/.test(auto) && /never execute/.test(auto));
check('manual plan is one honest line', botAssistPlan('swap', 'MANUAL').length === 1);
check('no plan for unsuitable screen', botAssistPlan('encyclopedia', 'AUTOMATIC').length === 0);
check('violations clean', workspaceModeViolations().length === 0,
  workspaceModeViolations().join(','));

report();
