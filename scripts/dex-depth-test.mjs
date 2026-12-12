// DEX depth (2026-12-12): keyless depth kinds mounted across the
// 58, CW-6 perp/futures/margin depth, honesty guard clean.
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { WORKSPACE_LIVE_MOUNTS, workspaceLiveHonestyViolations } =
  await loadBundled('src/workspace-live-panels.ts', 'workspace-live-panels');
const { DEXDEPTH_KINDS, DEXDEPTH_CW6 } =
  await loadBundled('src/live-data-dexdepth.ts', 'live-data-dexdepth');
const { CRYPTO_WORKSPACES } = await loadBundled(
  'src/crypto-workspaces-data.ts', 'crypto-workspaces-data');

const { check, report } = makeChecks('DEX depth');

check('8 depth kinds', DEXDEPTH_KINDS.length === 8, DEXDEPTH_KINDS.join(','));
const mounts = Object.values(WORKSPACE_LIVE_MOUNTS)
  .flatMap((m) => m.panels.filter((p) => p.kind === 'dexdepth')
    .map((p) => ({ ws: m.workspaceId, kind: p.dexdepth })));
check('17 dexdepth mounts', mounts.length === 17, JSON.stringify(mounts));
check('every mount kind is a real depth kind',
  mounts.every((m) => DEXDEPTH_KINDS.includes(m.kind)));
check('depth on 14 distinct screens',
  new Set(mounts.map((m) => m.ws)).size === 14);
check('quotes compared on aggregation/arbitrage/swap/bot-ops',
  ['dex-aggregation', 'arbitrage', 'swap', 'bot-ops'].every((id) =>
    mounts.some((m) => m.ws === id && m.kind === 'quotes')));
check('pairs+pools on liquidity',
  ['pairs', 'pools'].every((k) => mounts.some((m) => m.ws === 'liquidity' && m.kind === k)));
check('CW-6 depth: perpetuals/futures/margin get dydx',
  ['perpetuals', 'futures', 'margin-leverage'].every((id) => DEXDEPTH_CW6[id] === 'dydx'));
check('CW-6 depth ids exist in registry',
  Object.keys(DEXDEPTH_CW6).every((id) => CRYPTO_WORKSPACES.some((w) => w.id === id)));
check('no depth mount on gated-A seats',
  !mounts.some((m) => ['identity', 'gamefi', 'socialfi'].includes(m.ws)));
check('honesty guard clean', workspaceLiveHonestyViolations().length === 0,
  workspaceLiveHonestyViolations().join(','));

report();
