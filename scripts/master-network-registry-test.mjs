/* Master Network Registry 35 categories. Catalog/pure queries. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/master-network-registry.ts', 'master-network-registry');
const { check, report } = makeChecks('Master network registry');
const R = M.MASTER_NETWORK_REGISTRY;
check('validator clean', M.masterRegistryProblems().length === 0);
check('35 categories, all populated', M.MASTER_NETWORK_CATEGORIES.length === 35
  && M.MASTER_NETWORK_CATEGORIES.every((c) => R.some((r) => r.category === c.id)));
check('all 7 statuses used', M.NETWORK_STATUSES.every((s) => M.networksByStatus(s).length > 0));
check('no duplicate ids or canonical name+provider', new Set(R.map((r) => r.id)).size === R.length
  && new Set(R.map((r) => `${r.name}|${r.provider}`.toLowerCase())).size === R.length);
check('every record full fields, execution DISABLED, $0 budget', R.every((r) =>
  r.provider && r.networkType && r.connectionMethod && r.accessRequirements && r.securityLevel
  && r.globeLayer && r.capabilities.length && r.supportedDevices.length && r.roles.length
  && r.execution === 'DISABLED' && r.cost.budgetUsd === 0 && r.freshness && r.health));
check('LIVE_VERIFIED only with dated probe + measured health', M.networksByStatus('LIVE_VERIFIED')
  .every((r) => r.freshness.lastVerifiedAt && r.health.state === 'MEASURED_LIVE_RECORD'));
check('rpc reconciliation 53=48 live rows, canonical chains fewer (no dup rows)',
  M.REGISTRY_RECONCILIATION_2026_12_16.rpcFederationRows === 53
  && M.REGISTRY_RECONCILIATION_2026_12_16.rpcLiveRows === 48
  && M.REGISTRY_RECONCILIATION_2026_12_16.canonicalLiveChains === 45);
check('Blast/Moonbeam ERROR, Alchemy/Helius CONFIGURED_UNTESTED, VPS PLANNED',
  R.find((r) => r.id === 'chain.blast').status === 'ERROR'
  && R.find((r) => r.id === 'chain.moonbeam').status === 'ERROR'
  && R.find((r) => r.id === 'rpc.alchemy-keyed').status === 'CONFIGURED_UNTESTED'
  && R.find((r) => r.id === 'rpc.helius-keyed').status === 'CONFIGURED_UNTESTED'
  && R.find((r) => r.id === 'cloud.daniel-vps').status === 'PLANNED');
check('NASA FIRMS LIVE_VERIFIED, env name matches code exactly',
  R.find((r) => r.id === 'data.nasa-firms').status === 'LIVE_VERIFIED'
  && M.REGISTRY_RECONCILIATION_2026_12_16.nasaFirms.envNameInCode === 'MTI6_NASA_FIRMS_MAP_KEY'
  && M.REGISTRY_RECONCILIATION_2026_12_16.nasaFirms.gatewayAfterAcaDeploy === true);
check('Tailscale private-virtual primary, wireless subcategory (not radio duplicate)',
  R.find((r) => r.id === 'wireless.tailscale').category === 'private-virtual'
  && M.networksByCategory('wireless-radio').length > 0);
check('multi-attribute: DePIN record spans blockchain/wireless/ai subcategories, one record',
  R.filter((r) => r.id === 'depin.helium-render-akash').length === 1
  && R.find((r) => r.id === 'depin.helium-render-akash').subcategories.length === 3
  && M.networksByAttribute('EVM').length > 10);
check('sensitive owner-only explicit, never silent', R.filter((r) => r.sensitive)
  .every((r) => r.activation === 'OWNER_ONLY_EXPLICIT'));
check('counts derived sum to records', (() => { const c = M.MASTER_REGISTRY_COUNTS;
  return c.categories === 35 && c.records === R.length
    && c.liveVerified + c.configuredUntested + c.partiallyConnected + c.notConnected
      + c.planned + c.error + c.disabled === c.records; })());
check('DeepSeek absent', !R.some((r) => /deepseek/i.test(r.id + r.name + r.provider)));
const src = readFileSync(path.join(WORKTREE, 'src/master-network-registry.ts'), 'utf8');
check('no network/env/key value in module',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src) && !/\bsk-[A-Za-z0-9]{8,}/.test(src));
const roadmap = readFileSync(path.join(WORKTREE, 'src/settings-roadmap.ts'), 'utf8');
check('settings-roadmap literal counts, no registry import (bundle trim)',
  !roadmap.includes("from './master-network-registry'")
  && roadmap.includes(`records:${M.MASTER_REGISTRY_COUNTS.records}`)
  && roadmap.includes(`liveVerified:${M.MASTER_REGISTRY_COUNTS.liveVerified}`)
  && roadmap.includes(`notConnected:${M.MASTER_REGISTRY_COUNTS.notConnected}`));
finish(report);
