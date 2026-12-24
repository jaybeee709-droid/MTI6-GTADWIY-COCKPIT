// Bot trade-knowledge scanner. Pins: simultaneous multi-asset tick,
// OBSERVE->PREPARE->PREPARED_GATED->COOLDOWN, strict edge filter
// (fees+spread+slippage+buffer), unmeasured != 0, risk caps, cooldown,
// proposal-only output, execution DISABLED, no guaranteed profit.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('bot-trade-knowledge-scanner');
const m = await loadBundled('src/bot-trade-knowledge-scanner.ts', 'bot-trade-knowledge-scanner');

const NOW = 1_700_000_000_000;
// Measured fixture: costs 10+20+5 + buffer 15 = 50bps hurdle.
const asset = (extra = {}) => ({
  assetId: 'AAA', expectedMoveBps: 80, feesBps: 10, spreadBps: 20,
  slippageBps: 5, proposedNotionalUsd: 100, observedAtMs: NOW - 100,
  source: 'measured-test-feed', ...extra,
});
const config = (extra = {}) => ({
  caps: { perAssetCapUsd: 500, totalCapUsd: 1000, dailyLossCapUsd: 200 },
  bufferBps: 15, cooldownMs: 60_000, maxInputAgeMs: 5_000, ...extra,
});
const ledger = (extra = {}) => ({
  preparedExposureByAssetUsd: {}, dailyRealizedLossUsd: 0, ...extra,
});
const tick = (inputs, cfg = config(), led = ledger(), states = {}, now = NOW) =>
  m.scanAssets(inputs, cfg, led, states, now);
const one = (inputs, ...rest) => tick(inputs, ...rest).results[0];

// Gate / cadence
check('execution DISABLED, canExecuteTransaction() always false, no profit guarantee',
  m.SCANNER_EXECUTION === 'DISABLED' && m.canExecuteTransaction() === false
  && m.scannerGate().placesTrades === false && m.scannerGate().guaranteedProfit === false
  && m.scannerGate().unmeasuredCostsTreatedAsZero === false);
check('per-second cadence: first tick due, 999ms not due, 1000ms due, backwards not due',
  m.SCAN_INTERVAL_MS === 1000 && m.isScanDue(null, NOW) === true
  && m.isScanDue(NOW, NOW + 999) === false && m.isScanDue(NOW, NOW + 1000) === true
  && m.isScanDue(NOW, NOW - 5000) === false);

// Happy path + state machine
const good = tick([asset()]);
check('edge 80 > costs+buffer 50 -> PREPARED_PROPOSAL_ONLY, net edge 30bps',
  good.results[0].outcome === 'PREPARED_PROPOSAL_ONLY'
  && good.results[0].netEdgeBps === 30 && good.results[0].totalCostBps === 50
  && good.proposals.length === 1 && good.assetsScanned === 1);
check('transitions OBSERVE->PREPARE->PREPARED_GATED->COOLDOWN, next state rests',
  JSON.stringify(good.results[0].transitions)
    === JSON.stringify(['OBSERVE', 'PREPARE', 'PREPARED_GATED', 'COOLDOWN'])
  && good.results[0].nextState.phase === 'COOLDOWN'
  && good.results[0].nextState.cooldownUntilMs === NOW + 60_000
  && good.results[0].nextState.prepareCount === 1);
check('proposal is gated, unplaced, execution DISABLED, guaranteedProfit false',
  (() => { const p = good.proposals[0];
    return p.status === 'PREPARED_PROPOSAL_ONLY' && p.phase === 'PREPARED_GATED'
      && p.placed === false && p.execution === 'DISABLED'
      && p.canExecuteTransaction === false && p.guaranteedProfit === false
      && good.canExecuteTransaction === false && good.guaranteedProfit === false; })());

// Edge filter: strict exceed
check('expected move below hurdle -> SKIP_EDGE, stays OBSERVE, no proposal',
  (() => { const r = one([asset({ expectedMoveBps: 49 })]);
    return r.outcome === 'SKIP_EDGE' && r.proposal === null
      && r.nextState.phase === 'OBSERVE' && r.netEdgeBps === -1; })());
check('expected move exactly equal to hurdle -> SKIP_EDGE (break-even is not edge)',
  one([asset({ expectedMoveBps: 50 })]).outcome === 'SKIP_EDGE');
check('one bp above hurdle prepares',
  one([asset({ expectedMoveBps: 51 })]).outcome === 'PREPARED_PROPOSAL_ONLY');
check('buffer counts: raising buffer past the move flips prepare to skip',
  one([asset()], config({ bufferBps: 46 })).outcome === 'SKIP_EDGE');

// Unmeasured is rejected, never zero
for (const field of ['expectedMoveBps', 'feesBps', 'spreadBps', 'slippageBps',
  'proposedNotionalUsd', 'observedAtMs', 'source']) {
  check(`null ${field} -> REJECT_UNMEASURED with named reason, net edge null not 0`,
    (() => { const r = one([asset({ [field]: null })]);
      return r.outcome === 'REJECT_UNMEASURED' && r.netEdgeBps === null
        && r.proposal === null && r.reasons.join(' ').includes(field); })());
}
check('NaN fee and negative spread are invalid measurements, not free/negative costs',
  one([asset({ feesBps: NaN })]).outcome === 'REJECT_UNMEASURED'
  && one([asset({ spreadBps: -5 })]).outcome === 'REJECT_UNMEASURED');
check('unmeasured daily loss blocks prepare (unknown loss is not zero loss)',
  (() => { const t = tick([asset()], config(), ledger({ dailyRealizedLossUsd: null }));
    const daily = t.capRecords.find((c) => c.scope === 'DAILY_LOSS');
    return t.results[0].outcome === 'REJECT_UNMEASURED' && t.proposals.length === 0
      && Number.isNaN(daily.usedUsd); })());
check('stale and future-dated inputs -> REJECT_STALE',
  one([asset({ observedAtMs: NOW - 5_001 })]).outcome === 'REJECT_STALE'
  && one([asset({ observedAtMs: NOW + 1 })]).outcome === 'REJECT_STALE');

// Simultaneous multi-asset tick + total-cap allocation by net edge
const multi = tick([
  asset({ assetId: 'WEAK', expectedMoveBps: 60, proposedNotionalUsd: 600 }),
  asset({ assetId: 'STRONG', expectedMoveBps: 120, proposedNotionalUsd: 600 }),
  asset({ assetId: 'FLAT', expectedMoveBps: 10 }),
  asset({ assetId: 'DARK', feesBps: null }),
], config({ caps: { perAssetCapUsd: 1000, totalCapUsd: 1000, dailyLossCapUsd: 200 } }));
check('one tick scans all 4 assets simultaneously, results in input order',
  multi.assetsScanned === 4
  && multi.results.map((r) => r.assetId).join() === 'WEAK,STRONG,FLAT,DARK');
check('total cap: strongest edge wins shared headroom, weaker SKIP_RISK_CAP',
  multi.results[1].outcome === 'PREPARED_PROPOSAL_ONLY'
  && multi.results[0].outcome === 'SKIP_RISK_CAP'
  && multi.results[0].reasons.join(' ').includes('total cap')
  && multi.proposals.length === 1);
check('mixed tick: flat SKIP_EDGE, unmeasured REJECT_UNMEASURED, others unaffected',
  multi.results[2].outcome === 'SKIP_EDGE'
  && multi.results[3].outcome === 'REJECT_UNMEASURED');
check('cap records report per-asset, total, daily-loss usage and headroom',
  (() => { const total = multi.capRecords.find((c) => c.scope === 'TOTAL');
    const per = multi.capRecords.find((c) => c.scope === 'PER_ASSET');
    const daily = multi.capRecords.find((c) => c.scope === 'DAILY_LOSS');
    return total.usedUsd === 600 && total.remainingUsd === 400 && total.breached === false
      && per.assetId === 'STRONG' && per.usedUsd === 600
      && daily.usedUsd === 0 && daily.remainingUsd === 200; })());
check('duplicate assetId in one tick rejected, never double-prepared',
  (() => { const t = tick([asset(), asset()]);
    return t.results[0].outcome === 'PREPARED_PROPOSAL_ONLY'
      && t.results[1].outcome === 'REJECT_DUPLICATE_ASSET' && t.proposals.length === 1; })());

// Risk caps
check('per-asset cap counts existing prepared exposure',
  one([asset({ proposedNotionalUsd: 100 })], config(),
    ledger({ preparedExposureByAssetUsd: { AAA: 450 } })).outcome === 'SKIP_RISK_CAP');
check('total cap counts existing exposure on other assets',
  one([asset({ proposedNotionalUsd: 100 })], config(),
    ledger({ preparedExposureByAssetUsd: { OTHER: 950 } })).outcome === 'SKIP_RISK_CAP');
check('daily loss at cap blocks all prepares; just below cap allows',
  one([asset()], config(), ledger({ dailyRealizedLossUsd: 200 })).outcome === 'SKIP_RISK_CAP'
  && one([asset()], config(), ledger({ dailyRealizedLossUsd: 199 })).outcome === 'PREPARED_PROPOSAL_ONLY');
check('invalid config (negative cap / NaN buffer) -> REJECT_INVALID_CONFIG, nothing prepares',
  one([asset()], config({ caps: { perAssetCapUsd: -1, totalCapUsd: 1000, dailyLossCapUsd: 200 } }))
    .outcome === 'REJECT_INVALID_CONFIG'
  && one([asset()], config({ bufferBps: NaN })).outcome === 'REJECT_INVALID_CONFIG'
  && m.validateScannerConfig(config()).length === 0);

// Cooldown across ticks
const statesAfterPrepare = { AAA: good.results[0].nextState };
check('during cooldown even a huge edge -> SKIP_COOLDOWN, count unchanged',
  (() => { const r = one([asset({ expectedMoveBps: 500, observedAtMs: NOW + 999 })],
      config(), ledger(), statesAfterPrepare, NOW + 1000);
    return r.outcome === 'SKIP_COOLDOWN' && r.proposal === null
      && r.nextState.phase === 'COOLDOWN' && r.nextState.prepareCount === 1; })());
check('after cooldown expiry asset returns via OBSERVE and may prepare again',
  (() => { const at = NOW + 60_000;
    const r = one([asset({ observedAtMs: at - 100 })], config(), ledger(), statesAfterPrepare, at);
    return r.outcome === 'PREPARED_PROPOSAL_ONLY' && r.nextState.prepareCount === 2; })());

// Purity: inputs / ledger / prior states not mutated
check('tick is pure: inputs, ledger, prior states unmutated',
  (() => { const inputs = [asset()]; const led = ledger();
    const states = { AAA: m.initialAssetState('AAA') };
    const snapshot = JSON.stringify({ inputs, led, states });
    tick(inputs, config(), led, states);
    return JSON.stringify({ inputs, led, states }) === snapshot; })());

const src = readFileSync(path.join(WORKTREE, 'src/bot-trade-knowledge-scanner.ts'), 'utf8');
check('source: no network/order/price path, execution gate present',
  !/fetch\(|WebSocket|placeOrder|submitOrder|signTransaction|priceUsd/.test(src)
  && src.includes('canExecuteTransaction') && src.includes("SCANNER_EXECUTION = 'DISABLED'"));
check('no fetch calls made', fetchCalls === 0);

report();
finish('bot-trade-knowledge-scanner');
