import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';
const { CW6_DEPTH, CW6_WORKSPACE_IDS, cw6DepthFor, cw6Summary, cw6HonestyViolations } =
  await loadBundled('src/cw6-routing-derivatives.ts', 'cw6-routing-derivatives');
const { check, report } = makeChecks('CW-6 Routing + Derivatives');

check('exactly seven CW-6 workspaces', CW6_WORKSPACE_IDS.length === 7);
check('routing group is cross-chain-routing + bridge',
  ['cross-chain-routing', 'bridge'].every((id) => cw6DepthFor(id)?.group === 'routing'));
check('derivatives group is the five registry workspaces',
  ['perpetuals', 'futures', 'options', 'synthetics-cdp', 'margin-leverage']
    .every((id) => cw6DepthFor(id)?.group === 'derivatives'));
check('unknown workspace returns null, never invented depth', cw6DepthFor('nope') === null);
const s = cw6Summary();
check('summary counts measured legs', s.workspaces === 7 && s.liveCapable === 8 && s.localRecords === 2 && s.notConnected >= 5 && s.notImplemented === 1);
check('every leg names a source or honest reason',
  Object.values(CW6_DEPTH).every((d) => d.legs.every((l) => l.source.trim().length > 0)));
check('no execution/APY/return claim anywhere', cw6HonestyViolations().length === 0);
check('every checklist stops at prepare/simulate',
  Object.values(CW6_DEPTH).every((d) => d.prepareChecklist.some((x) => x.startsWith('STOP'))));
check('futures feed honestly NOT_CONNECTED; options chain live, positions not',
  cw6DepthFor('futures').legs.every((l) => l.state === 'NOT_CONNECTED') &&
  cw6DepthFor('options').legs.find((l) => l.id === 'options-chain')?.state === 'LIVE_CAPABLE' &&
  cw6DepthFor('options').legs.find((l) => l.id === 'options-chain')?.source.includes('Deribit') &&
  cw6DepthFor('options').legs.find((l) => l.id === 'options-positions')?.state === 'NOT_CONNECTED');
check('perp funding leg names Hyperliquid, bridge fee names Across',
  cw6DepthFor('perpetuals').legs[0].source.includes('Hyperliquid') &&
  cw6DepthFor('bridge').legs[0].source.includes('Across'));
check('deBridge quote leg live-capable + quote-only on both routing workspaces',
  ['cross-chain-routing', 'bridge'].every((id) => {
    const leg = cw6DepthFor(id).legs.find((l) => l.id === 'debridge-quote');
    return leg?.state === 'LIVE_CAPABLE' && /quote-only/.test(leg.source)
      && /discarded unread/.test(leg.note);
  }));
check('route comparison still NOT_CONNECTED, no best-route claim',
  cw6DepthFor('cross-chain-routing').legs.find((l) => l.id === 'route-comparison')?.state === 'NOT_CONNECTED');
report();
