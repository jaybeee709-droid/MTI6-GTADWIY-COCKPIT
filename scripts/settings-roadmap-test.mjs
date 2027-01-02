/* Settings Roadmap phases 0-12 + 35 categories. Catalog only. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/settings-roadmap.ts', 'settings-roadmap');
const S = await loadBundled('src/payment-money-wallet-summary.ts', 'payment-money-wallet-summary');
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
check('wallet EXECUTE + main/PR gated, push/save-at-95 present, no save.90',
  items.find((i) => i.id === 'wal.execute').state === 'GATED'
  && !items.find((i) => i.id === 'wal.execute').toggleable
  && items.find((i) => i.id === 'gate.main').state === 'GATED'
  && !items.find((i) => i.id === 'gate.main').toggleable
  && items.find((i) => i.id === 'save.95').state === 'IN_PROGRESS'
  && !items.find((i) => i.id === 'save.90')
  && M.PUSH_SAVE_RULE.pushAtPercent === 95
  && M.PUSH_SAVE_RULE.saveAtPercent === 95
  && M.PUSH_SAVE_RULE.saveBefore95 === false
  && M.PUSH_SAVE_RULE.pushRequiresOwnerTap === true
  && M.ROADMAP_COUNTS.saveAt95Reached === false);
check('snapshot efa9b50 unpushed/unsaved, derived counts pinned',
  M.ROADMAP_SNAPSHOT.base === 'efa9b50'
  && M.ROADMAP_SNAPSHOT.pushed === false
  && M.ROADMAP_SNAPSHOT.saved === false
  && M.ROADMAP_COUNTS.items === 50 && M.ROADMAP_COUNTS.done === 22
  && M.ROADMAP_COUNTS.inProgress === 7 && M.ROADMAP_COUNTS.next === 5
  && M.ROADMAP_COUNTS.waitingOwner === 6 && M.ROADMAP_COUNTS.gated === 7
  && M.ROADMAP_COUNTS.planned === 3);
check('free-signup queue Dec 26: 3 live, 2 key-stored, SerpApi phone-blocked',
  M.FREE_SIGNUP_PROGRESS.map((q) => q.provider).join(',')
    === 'Groq,OpenWeather,DexPaprika,Finnhub,SerpApi,OpenAQ'
  && M.FREE_SIGNUP_PROGRESS.filter((q) => q.state === 'LIVE_VERIFIED').length === 3
  && M.FREE_SIGNUP_PROGRESS.filter((q) => q.state === 'KEY_STORED'
    && q.keyInNetlify === true).length === 2
  && M.FREE_SIGNUP_PROGRESS.find((q) => q.provider === 'SerpApi').state === 'BLOCKED_PHONE'
  && items.find((i) => i.id === 'api.free-signup').state === 'IN_PROGRESS'
  && /keys stored in Netlify/.test(items.find((i) => i.id === 'api.free-signup').detail));
check('wallet API keys yes, seed/private never',
  M.WALLET_KEY_RULE.walletApiKeys === 'YES_DASHBOARD_TO_NETLIFY_SECRET_ONLY'
  && M.WALLET_KEY_RULE.seedPhrase === 'NEVER'
  && M.WALLET_KEY_RULE.privateKey === 'NEVER'
  && /seed phrase and private key NEVER/.test(
    items.find((i) => i.id === 'wal.api-keys').detail));
check('next steps list present, ends gated, mentions 95 push-then-save',
  M.ROADMAP_NEXT_STEPS.length === 7
  && /re-verified 2026-12-26/.test(M.ROADMAP_NEXT_STEPS[0])
  && /At 95%: push with Daniel tap, then save/.test(M.ROADMAP_NEXT_STEPS[5])
  && /Keep gated/.test(M.ROADMAP_NEXT_STEPS[6]));
check('every phase has honest states only, gated never toggleable anywhere',
  items.every((i) => ['DONE', 'IN_PROGRESS', 'NEXT', 'WAITING_OWNER', 'GATED', 'PLANNED']
    .includes(i.state))
  && items.filter((i) => i.state === 'GATED')
    .every((i) => i.toggleable === false && !!i.gate));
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
check('Settings: Roadmap first tab, Screen Settings default, scrollable selector, toggles',
  settings.includes("'Roadmap',") && settings.includes("useState<SettingsTab>('Screen Settings')")
  && settings.includes('ScrollSelector') && settings.includes('ToggleSwitch')
  && settings.includes('SettingsRoadmapPanel'));
check('panel: progress ring, phase selector, disabled gated toggles, 95/95 text',
  panel.includes('ProgressRing') && panel.includes('ScrollSelector')
  && panel.includes('disabled={!item.toggleable}')
  && panel.includes('Push at 95% (Daniel tap), then save at 95%')
  && panel.includes('saveAt95Reached') && !panel.includes('saveAt90'));
check('shared primitives exported for all screens',
  ['ToggleSwitch', 'ScrollSelector', 'ProgressRing', 'Badge']
    .every((n) => shared.includes(`export const ${n}`)));
check('no fixed width >360 in new UI (360px structure)',
  !/w-\[(3[7-9]\d|[4-9]\d\d|\d{4,})px\]/.test(panel + settings));
check('payment/money/wallet summary derived, honest, wired in Settings Roadmap',
  S.paymentMoneyWalletSummaryProblems().length === 0
  && S.paymentMoneyWalletSummary().rows.length === 4
  && S.paymentMoneyWalletSummary().balances === 'NO_DATA'
  && S.paymentMoneyWalletSummary().fundsMoved === false
  && S.paymentMoneyWalletSummary().rows.every((r) => r.execution === 'DISABLED')
  && items.find((i) => i.id === 'wal.stack-plan').state === 'DONE'
  && items.find((i) => i.id === 'wal.payment-engine').state === 'DONE'
  && items.find((i) => i.id === 'wal.money-movement').state === 'DONE'
  && settings.includes('PaymentMoneyWalletSummaryPanel'));
check('DeepSeek absent', !items.some((i) => /deepseek/i.test(i.label + i.detail)));
finish(report);
