/* Settings-first hierarchy from Daniel screenshots 2026-12-16. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/settings-first.ts', 'settings-first');
const { check, report } = makeChecks('Settings first');
check('validator clean', M.settingsFirstProblems().length === 0);
const groups = M.SETTINGS_FIRST;
const controls = groups.flatMap((g) => g.controls);
const byId = (id) => controls.find((c) => c.id === id);
check('7 hierarchical groups incl core-interface + map-display',
  groups.length === 7
  && ['bot-roadmap-missions', 'appearance-studio', 'safety-bot-rules',
    'display-view', 'alerts-milestones', 'core-interface', 'map-display']
    .every((id) => groups.some((g) => g.id === id)));
check('missions 01-04 XP/bot/toggle screenshot states',
  byId('mission.01-sync-guardrail').xp === 100 && byId('mission.01-sync-guardrail').defaultOn
  && byId('mission.02-settings-schema').xp === 150
  && byId('mission.03-selectors-presets').xp === 200
  && byId('mission.04-badges-export').xp === 250
  && byId('mission.04-badges-export').defaultOn === false
  && M.SETTINGS_FIRST_COUNTS.xpEnabled === 450
  && M.SETTINGS_FIRST_COUNTS.xpPaused === 250
  && M.SETTINGS_FIRST_COUNTS.xpTotal === 700);
check('appearance selectors exact screenshot options/defaults',
  byId('appearance.theme-preset').options.join('|') ===
    'Starlight|Electric Blue|Silver Pro|Emerald|Obsidian'
  && byId('appearance.theme-preset').defaultOption === 'Starlight'
  && byId('appearance.card-finish').options.join('|') ===
    'Frosted Slate|Crisp Paper|Matte Graphite'
  && byId('appearance.card-finish').defaultOption === 'Frosted Slate');
check('safety: guardrail locked ON, order selector, auto-pause ON, execution locked OFF',
  byId('safety.read-only-guardrail').state === 'LOCKED_GATE'
  && byId('safety.read-only-guardrail').defaultOn === true
  && byId('safety.bot-order').options.join('|') ===
    'Strict Top-to-Bottom|Priority XP|Manual Step'
  && byId('safety.auto-pause').defaultOn === true
  && byId('safety.execution').state === 'LOCKED_GATE'
  && byId('safety.execution').defaultOn === false);
check('display + alerts screenshot toggles, push honestly NOT_CONNECTED',
  byId('display.compact-density').defaultOn
  && byId('display.declutter-secondary').defaultOn
  && byId('alerts.xp-rank-badges').defaultOn
  && byId('alerts.milestone-chimes').defaultOn
  && byId('alerts.push').state === 'NOT_CONNECTED'
  && byId('alerts.push').defaultOn === false);
check('map rules: layer filters, data sync observe, red-alerts locked',
  !!byId('map.layer-filters') && !!byId('map.view-behaviour')
  && byId('map.data-sync').state === 'RECORD_ONLY'
  && byId('map.red-alerts-only').state === 'LOCKED_GATE');
check('no control affects canonical; locked/not-connected carry reasons',
  controls.every((c) => c.affectsCanonical === false)
  && controls.filter((c) => c.state === 'LOCKED_GATE' || c.state === 'NOT_CONNECTED')
    .every((c) => !!c.gate));
const panel = readFileSync(path.join(WORKTREE, 'src/components/settings/SettingsFirstPanel.tsx'), 'utf8');
const settings = readFileSync(path.join(WORKTREE, 'src/worlds/OtherWorlds-settings.tsx'), 'utf8');
check('panel wired in Settings Roadmap, toggles/selectors/ring, locked disabled',
  settings.includes('SettingsFirstPanel')
  && panel.includes('ToggleSwitch') && panel.includes('ScrollSelector')
  && panel.includes('ProgressRing') && panel.includes('disabled={locked}'));
check('no fixed width >360 in new UI', !/w-\[(3[7-9]\d|[4-9]\d\d|\d{4,})px\]/.test(panel));
check('DeepSeek absent', !controls.some((c) => /deepseek/i.test(c.label + c.detail)));
finish(report);
