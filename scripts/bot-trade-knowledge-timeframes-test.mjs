/* Bot trade knowledge timeframes test — plain node, no deps, NO network.
 * Run: node scripts/bot-trade-knowledge-timeframes-test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as T from '../src/bot-trade-knowledge-timeframes.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };

check('truth: observe/prepare only, execution disabled, no profit promise', () => {
  assert.equal(T.TIMEFRAME_TRUTH.mode, 'OBSERVE_PREPARE_ONLY');
  assert.equal(T.TIMEFRAME_TRUTH.execution, 'DISABLED');
  assert.equal(T.TIMEFRAME_TRUTH.canExecute, false);
  assert.equal(T.TIMEFRAME_TRUTH.guaranteedProfit, false);
  assert.equal(T.TIMEFRAME_TRUTH.winRate100Possible, false);
  assert.match(T.TIMEFRAME_TRUTH.winRateNote, /100% win rate is impossible/);
  assert.equal(T.canExecuteTransaction(), false);
});

check('ladder: milliseconds to years, every field present, valid', () => {
  assert.deepEqual(T.TIMEFRAME_LADDER.map((t) => t.unit),
    ['milliseconds', 'seconds', 'minutes', 'hours',
      'days', 'weeks', 'months', 'years']);
  assert.deepEqual(T.validateTimeframeLadder(), []);
  for (const t of T.TIMEFRAME_LADDER) {
    for (const f of ['purpose', 'candleNeeds', 'tickNeeds', 'latencyNote',
      'minEdgeAfterFees', 'typicalBars', 'label']) {
      assert.ok(t[f].trim().length > 0, `${t.unit}.${f}`);
    }
    assert.ok(t.risks.length >= 2, `${t.unit} risks`);
    assert.ok(['SCAN', 'CONFIRM', 'TREND', 'CONTEXT'].includes(t.botRole));
    assert.ok(t.dataSourceType.length > 0);
  }
  // Variable calendar units are UNKNOWN (null), never a fake fixed ms.
  assert.equal(T.timeframeKnowledge('months').unitMs, null);
  assert.equal(T.timeframeKnowledge('years').unitMs, null);
  assert.equal(T.timeframeKnowledge('nope'), null);
});

check('ladder physics: noise falls, latency budget loosens as it slows', () => {
  const L = T.TIMEFRAME_LADDER;
  for (let i = 1; i < L.length; i++) {
    assert.ok(L[i].noiseRank < L[i - 1].noiseRank, L[i].unit);
  }
  assert.equal(L[0].noiseLevel, 'EXTREME');
  assert.ok(L[0].latencyBudgetMs < L[1].latencyBudgetMs);
  assert.ok(L[1].latencyBudgetMs < L[2].latencyBudgetMs);
  assert.ok(L[2].latencyBudgetMs < L[3].latencyBudgetMs);
  assert.equal(T.timeframeKnowledge('days').latencyBudgetMs, null);
  // Role stack: scan fast, confirm minutes, trend hours, context slow.
  assert.equal(T.timeframeKnowledge('seconds').botRole, 'SCAN');
  assert.equal(T.timeframeKnowledge('minutes').botRole, 'CONFIRM');
  assert.equal(T.timeframeKnowledge('hours').botRole, 'TREND');
  for (const u of ['days', 'weeks', 'months', 'years']) {
    assert.equal(T.timeframeKnowledge(u).botRole, 'CONTEXT', u);
  }
  const s = T.summarizeTimeframes();
  assert.equal(s.total, 8);
  assert.equal(s.fastest, 'milliseconds');
  assert.equal(s.slowest, 'years');
  assert.equal(s.ladderValid, true);
  assert.equal(s.canExecute, false);
  assert.equal(s.guaranteedProfit, false);
});

check('validation catches a broken ladder', () => {
  const broken = T.TIMEFRAME_LADDER.map((t) => ({ ...t }));
  broken[1] = { ...broken[1], noiseRank: 99, risks: [] };
  const bad = T.validateTimeframeLadder(broken);
  assert.ok(bad.some((x) => x.startsWith('noise-not-falling')));
  assert.ok(bad.some((x) => x.startsWith('no-risks-seconds')));
  assert.ok(T.validateTimeframeLadder([...T.TIMEFRAME_LADDER].reverse())
    .includes('ladder-order-not-ms-to-years'));
});

check('min edge after fees: hurdle sums friction, unknown stays unknown', () => {
  const h = T.requiredEdgeBps({
    roundTripFeeBps: 20, spreadBps: 5, slippageBps: 5, safetyMarginBps: 10,
  });
  assert.equal(h.state, 'KNOWN');
  assert.equal(h.requiredBps, 40);
  assert.equal(h.canExecute, false);
  assert.equal(h.guaranteedProfit, false);
  assert.match(h.reason, /does not guarantee profit/);
  assert.equal(T.edgeClearsHurdle(41, h), true);
  assert.equal(T.edgeClearsHurdle(40, h), false); // must exceed, not equal
  assert.equal(T.edgeClearsHurdle(null, h), null); // UNKNOWN is not a pass
  for (const patch of [{ roundTripFeeBps: null }, { spreadBps: null },
    { slippageBps: -1 }, { safetyMarginBps: NaN }]) {
    const u = T.requiredEdgeBps({
      roundTripFeeBps: 20, spreadBps: 5, slippageBps: 5, ...patch,
    });
    assert.equal(u.state, 'UNKNOWN', JSON.stringify(patch));
    assert.equal(u.requiredBps, null); // never folded into 0
    assert.equal(T.edgeClearsHurdle(10_000, u), null);
  }
});

const liquid = {
  assetClass: 'CRYPTO', liquidity: 'HIGH',
  hasTickFeed: true, feedLatencyMs: 250, marketOpen: true,
};

check('auto selection baseline: seconds/minutes/hours/days-months', () => {
  const s = T.selectTimeframesForAsset(liquid);
  assert.equal(s.state, 'PREPARED_OBSERVE_ONLY');
  assert.equal(s.scan, 'seconds');
  assert.equal(s.confirm, 'minutes');
  assert.equal(s.trend, 'hours');
  assert.ok(s.context.includes('days') && s.context.includes('months'));
  assert.equal(s.canExecute, false);
  assert.equal(s.guaranteedProfit, false);
  assert.equal(s.winRate100Possible, false);
  // Pure function: same input, same output, input untouched.
  assert.deepEqual(T.selectTimeframesForAsset(liquid), s);
  assert.deepEqual(liquid, {
    assetClass: 'CRYPTO', liquidity: 'HIGH',
    hasTickFeed: true, feedLatencyMs: 250, marketOpen: true,
  });
});

check('auto selection slows down honestly, never into milliseconds', () => {
  const low = T.selectTimeframesForAsset({ ...liquid, liquidity: 'LOW' });
  assert.equal(low.scan, 'minutes');
  assert.equal(low.confirm, 'hours');
  assert.equal(low.trend, 'days');
  assert.ok(low.context.includes('months'));

  const noTick = T.selectTimeframesForAsset({ ...liquid, hasTickFeed: false });
  assert.equal(noTick.scan, 'minutes');

  const slowFeed = T.selectTimeframesForAsset({ ...liquid, feedLatencyMs: 5_000 });
  assert.equal(slowFeed.scan, 'minutes');

  for (const input of [liquid, { ...liquid, liquidity: 'LOW' }, {}]) {
    const s = T.selectTimeframesForAsset(input);
    assert.notEqual(s.scan, 'milliseconds');
    assert.equal(s.canExecute, false);
  }
});

check('unknown inputs degrade, never silently claim the fast stack', () => {
  const s = T.selectTimeframesForAsset({});
  assert.equal(s.state, 'DEGRADED_UNKNOWN_INPUTS');
  assert.equal(s.scan, 'minutes'); // liquidity UNKNOWN: no seconds claim
  assert.ok(s.warnings.length > 0);
  const unmeasured = T.selectTimeframesForAsset({
    assetClass: 'STOCK', liquidity: 'HIGH', marketOpen: false,
  });
  assert.equal(unmeasured.state, 'DEGRADED_UNKNOWN_INPUTS');
  assert.ok(unmeasured.warnings.some((w) => /UNMEASURED/.test(w)));
  assert.ok(unmeasured.warnings.some((w) => /market closed/.test(w)));
  const badLatency = T.selectTimeframesForAsset({ ...liquid, feedLatencyMs: -5 });
  assert.equal(badLatency.state, 'DEGRADED_UNKNOWN_INPUTS');
});

check('seam purity: no fetch, no keys, no order placement in the module', () => {
  const src = readFileSync('src/bot-trade-knowledge-timeframes.ts', 'utf8');
  assert.ok(!/\bfetch\(|XMLHttpRequest|WebSocket/.test(src));
  assert.ok(!/process\.env|localStorage|api[_-]?key/i.test(src));
  assert.ok(!/placeOrder|submitOrder|signTransaction/.test(src));
  assert.ok(src.includes('guaranteedProfit: false'));
  assert.ok(src.includes('canExecute: false'));
});

console.log(`bot-trade-knowledge-timeframes ${n}/${n}`);
