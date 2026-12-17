/* Settings Roadmap phases 0-12 + 35 categories. Catalog only. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/settings-roadmap.ts', 'settings-roadmap');
const R = await loadBundled('src/master-network-registry.ts', 'master-network-registry');
const { check, report } = makeChecks('Settings roadmap');
check('validator clean', M.roadmapProblems().length === 0);
check('phases exactly 0-12 in bot order',
  M.SETTINGS_ROADMAP.map((p) => p.phaseNumber).join(',') === '0,1,2,3,4,5,6,7,8,9,10,11,12');
check('workflow DISCOVER..MONITOR 10 steps',
  M.ROADMAP_WORKFLOW.join('>') ===
  'DISCOVER>RESEARCH>VERIFY>COMPARE>CLASSIFY>PROPOSE>APPROVE>INTEGRATE>TEST>MONITOR');
check('boundary: no auto-activate accounts/paid/permissions/credentials/execution/production',
  /not auto-activate accounts\/paid\/permissions\/credentials\/execution\/production/
    .test(M.ROADMAP_BOUNDARY));
const items = M.SETTINGS_ROADMAP.flatMap((p) => p.items);
check('gated items never toggleable, gate reason shown',
  items.filter((i) => i.state === 'GATED').every((i) => !i.toggleable && i.gate));
check('wallet EXECUTE + main/PR gated, save-at-90 present',
  items.find((i) => i.id === 'wal.execute').state === 'GATED'
  && items.find((i) => i.id === 'gate.main').state === 'GATED'
  && !!items.find((i) => i.id === 'save.90'));
check('counts derived sum + percent derived',
  M.ROADMAP_COUNTS.done + M.ROADMAP_COUNTS.inProgress + M.ROADMAP_COUNTS.next
    + M.ROADMAP_COUNTS.waitingOwner + M.ROADMAP_COUNTS.gated
    + M.ROADMAP_COUNTS.planned === M.ROADMAP_COUNTS.items
  && M.ROADMAP_COUNTS.percentDone ===
    Math.round((M.ROADMAP_COUNTS.done / M.ROADMAP_COUNTS.items) * 100));
check('35 categories, 26-35 present and populated',
  R.MASTER_NETWORK_CATEGORIES.length === 35
  && ['telecom', 'edge-cdn', 'decentralized-ai', 'privacy', 'sensor-environmental',
    'healthcare', 'education', 'agriculture', 'manufacturing-supply', 'discovery-interop']
    .every((id) => R.MASTER_NETWORK_REGISTRY.some((r) => r.category === id)));
check('registry validator clean at 35 categories', R.masterRegistryProblems().length === 0);
check('new category records catalog-only: none LIVE_VERIFIED, execution DISABLED',
  R.MASTER_NETWORK_REGISTRY
    .filter((r) => ['telecom', 'edge-cdn', 'decentralized-ai', 'privacy',
      'sensor-environmental', 'healthcare', 'education', 'agriculture',
      'manufacturing-supply', 'discovery-interop'].includes(r.category))
    .every((r) => r.status !== 'LIVE_VERIFIED' && r.execution === 'DISABLED'
      && r.cost.budgetUsd === 0));
check('health/privacy sensitive owner-only',
  R.MASTER_NETWORK_REGISTRY.filter((r) => r.sensitive)
    .every((r) => r.activation === 'OWNER_ONLY_EXPLICIT'));
const settings = readFileSync(path.join(WORKTREE, 'src/worlds/OtherWorlds-settings.tsx'), 'utf8');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/SettingsRoadmapPanel.tsx'), 'utf8');
const shared = readFileSync(path.join(WORKTREE, 'src/screens/shared.tsx'), 'utf8');
check('Settings: Roadmap first/default tab, scrollable selector, toggles',
  settings.includes("'Roadmap',") && settings.includes("useState<SettingsTab>('Roadmap')")
  && settings.includes('ScrollSelector') && settings.includes('ToggleSwitch')
  && settings.includes('SettingsRoadmapPanel'));
check('panel: progress ring, phase selector, disabled gated toggles',
  panel.includes('ProgressRing') && panel.includes('ScrollSelector')
  && panel.includes('disabled={!item.toggleable}'));
check('shared primitives exported for all screens',
  ['ToggleSwitch', 'ScrollSelector', 'ProgressRing', 'Badge']
    .every((n) => shared.includes(`export const ${n}`)));
check('no fixed width >360 in new UI (360px structure)',
  !/w-\[(3[7-9]\d|[4-9]\d\d|\d{4,})px\]/.test(panel + settings));
check('DeepSeek absent', !items.some((i) => /deepseek/i.test(i.label + i.detail)));
finish(report);
