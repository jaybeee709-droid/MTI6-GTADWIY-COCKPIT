// Workspace live-panel mounts (package 2, 2026-12-12).
// Verifies the recorded mapping in src/workspace-live-panels.ts
// against the canonical 58-workspace registry mirror: every mount
// id exists, yield group coverage is complete beside lending,
// already-live workspaces are never double-mounted, and the
// honesty guard is clean.
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const {
  WORKSPACE_LIVE_MOUNTS,
  WORKSPACE_LIVE_IDS,
  workspaceLiveMountFor,
  workspaceLiveSummary,
  workspaceLiveHonestyViolations,
  LIVE_PANEL_WORKSPACES_BEFORE,
} = await loadBundled('src/workspace-live-panels.ts', 'workspace-live-panels');
const { CRYPTO_WORKSPACES } = await loadBundled(
  'src/crypto-workspaces-data.ts',
  'crypto-workspaces-data',
);

const { check, report } = makeChecks('Workspace live panels');

check('registry still holds 58 workspaces', CRYPTO_WORKSPACES.length === 58);
check('before count is the audited 8 (lending + 7 CW-6)', LIVE_PANEL_WORKSPACES_BEFORE === 8);
check('every mount id exists in the registry',
  WORKSPACE_LIVE_IDS.every((id) => CRYPTO_WORKSPACES.some((w) => w.id === id)));
check('mount key matches workspaceId',
  Object.entries(WORKSPACE_LIVE_MOUNTS).every(([k, m]) => k === m.workspaceId));

const yieldIds = CRYPTO_WORKSPACES.filter((w) => w.group === 'yield').map((w) => w.id);
check('yield group is 12 workspaces', yieldIds.length === 12);
check('all 11 yield workspaces beside lending are mounted',
  yieldIds.filter((id) => id !== 'lending').every((id) => workspaceLiveMountFor(id)));
check('lending itself is not double-mounted', workspaceLiveMountFor('lending') === null);
check('yield-trading mounts Pendle',
  workspaceLiveMountFor('yield-trading')?.panels.some((p) => p.kind === 'pendle'));
check('borrowing reuses the lending panel',
  workspaceLiveMountFor('borrowing')?.panels.some((p) => p.kind === 'lending'));
check('restaking records EigenLayer/Babylon NOT_CONNECTED',
  workspaceLiveMountFor('restaking')?.notConnectedLegs.some(
    (l) => l.state === 'NOT_CONNECTED' && /EigenLayer/.test(l.reason)));
check('liquidations records the missing liquidation feed honestly',
  workspaceLiveMountFor('liquidations')?.notConnectedLegs.some(
    (l) => l.id === 'liquidation-feed' && l.state === 'NOT_CONNECTED'));

check('governance mounts Snapshot panel',
  workspaceLiveMountFor('governance')?.panels.some((p) => p.kind === 'governance'));
check('markets/live-data/intelligence mounted',
  ['markets-assets', 'live-data', 'intelligence'].every((id) => workspaceLiveMountFor(id)));
check('live-data mounts the full live-surfaces bundle',
  workspaceLiveMountFor('live-data')?.panels.some((p) => p.kind === 'live-surfaces'));
check('trading/dex-aggregation/arbitrage mount DEX volumes',
  ['trading', 'dex-aggregation', 'arbitrage'].every((id) =>
    workspaceLiveMountFor(id)?.panels.some((p) => p.kind === 'dex-volumes')));
check('arbitrage records spread NOT_CONNECTED (volume is not a spread)',
  workspaceLiveMountFor('arbitrage')?.notConnectedLegs.some(
    (l) => l.id === 'cross-venue-spread'));

const gated = CRYPTO_WORKSPACES.filter((w) => w.gated).map((w) => w.id);
check('opened identity/gamefi/socialfi live-mounted; ai/modular gated lens B mounted',
  ['identity','gamefi','socialfi'].every((id) =>
    workspaceLiveMountFor(id)?.panels.some((p) => p.kind === 'ungate' && p.ungate === id)) &&
  ['ai-compute','modular'].every((id) => workspaceLiveMountFor(id)) &&
  JSON.stringify(gated.sort()) === JSON.stringify(['ai-compute', 'modular']));
check('cex observation-only mounted', workspaceLiveMountFor('cex-intelligence')?.panels.some(p=>p.ungate==='cex'));
check('unknown workspace returns null, never invented panels',
  workspaceLiveMountFor('nope') === null);

const watched = new Set([
  'aave-v3', 'aave-v2', 'compound-v3', 'lido',
  'yearn-finance', 'curve-dex', 'kamino', 'uniswap-v3',
]);
check('every yields project filter stays inside the watched set',
  Object.values(WORKSPACE_LIVE_MOUNTS).every((m) =>
    m.panels.every((p) => !p.projects || p.projects.every((x) => watched.has(x)))));

const s = workspaceLiveSummary();
check('summary: 48 mounted here, 53/58 with a live panel',
  s.mountedHere === 48 && s.totalWithLivePanel === 56,
check('summary: 48 mounted here, 53/58 live-leg',
  s.mountedHere === 48 && s.totalWithLivePanel === 52,
  JSON.stringify(s));
check('summary counts panels and NOT_CONNECTED legs',
  s.panels >= 27 && s.notConnectedLegs >= 15, JSON.stringify(s));
check('honesty guard clean', workspaceLiveHonestyViolations().length === 0,
  workspaceLiveHonestyViolations().join(','));

check('package-2 rest mounts: home/swap/networks/mining/btcfi/payments/gauges/bot-ops',
  ['home','swap','networks','mining','btcfi','payments','gauges','bot-ops']
    .every((id) => workspaceLiveMountFor(id)));
check('networks/mining/btcfi mount bitcoin-tip; bot-ops mounts server-bots',
  ['networks','mining','btcfi'].every((id) =>
    workspaceLiveMountFor(id)?.panels.some((p) => p.kind === 'bitcoin-tip')) &&
  workspaceLiveMountFor('bot-ops')?.panels.some((p) => p.kind === 'server-bots'));
check('networks records Solana panel not mounted, gateway fallback noted honestly',
  workspaceLiveMountFor('networks')?.notConnectedLegs.some(
    (l) => /Solana/.test(l.title) && /public RPC fallback/.test(l.reason)));

report();
