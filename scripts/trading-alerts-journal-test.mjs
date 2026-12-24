// Trading alerts + journal test — lane B.
// Run: node scripts/trading-alerts-journal-test.mjs
// Verifies: alert rules (price cross, % move, volume spike,
// indicator cross, risk/drawdown, stale data) fire ONLY on
// measured inputs (UNMEASURED/UNKNOWN/NO_DATA/missing never
// fires, never faked), cooldown + dedupe suppression, severity
// escalation, journal plan/observe/prepare-only entries with
// UNKNOWN outcomes until a measured close (fees/slippage
// recorded, lesson tags whitelisted), stats only from closed
// measured entries (win rate null/NO_DATA when none, never a
// win-every-trade claim), and a localStorage sanitizer that can
// never enable execution. Execution DISABLED throughout.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const m = await loadBundled('src/trading-alerts-journal.ts', 'trading-alerts-journal-lane-b');
const { check, report } = makeChecks('Trading alerts + journal');

const NOW = 1_700_000_000_000;
const M = (v, at = NOW - 1000) => m.measured(v, at, 'test-source');

/* Truth / execution gate */
check('truth: execution DISABLED', m.TRADING_ALERTS_JOURNAL_TRUTH.execution === 'DISABLED');
check('truth: canExecute false', m.TRADING_ALERTS_JOURNAL_TRUTH.canExecute === false);
check('truth: mode observe/plan/prepare only', m.TRADING_ALERTS_JOURNAL_TRUTH.mode === 'OBSERVE_PLAN_PREPARE_ONLY');
check('truth: guaranteed profit false', m.TRADING_ALERTS_JOURNAL_TRUTH.guaranteedProfit === false);
check('truth: win-every-trade impossible', m.TRADING_ALERTS_JOURNAL_TRUTH.winEveryTradePossible === false);
check('gate: canExecuteTransaction() false', m.canExecuteTransaction() === false);

/* Catalog completeness */
check('catalog: 6 kinds', m.ALERT_KIND_CATALOG.length === 6);
for (const kind of ['PRICE_CROSS', 'PERCENT_MOVE', 'VOLUME_SPIKE', 'INDICATOR_CROSS', 'RISK_DRAWDOWN', 'STALE_DATA']) {
  const info = m.ALERT_KIND_CATALOG.find((c) => c.kind === kind);
  check(`catalog: ${kind} present with inputs`, !!info && info.requiredMeasuredInputs.length > 0 && info.plainName.length > 0);
}

/* Measured inputs */
check('measured: finite+source is measured', m.isMeasured(M(10)));
check('measured: NaN degrades to UNMEASURED', m.measured(NaN, NOW, 's').state === 'UNMEASURED');
check('measured: empty source degrades', m.measured(10, NOW, '  ').state === 'UNMEASURED');
check('measured: unmeasured() not measured', !m.isMeasured(m.unmeasured()));
check('measured: forged MEASURED without source rejected', !m.isMeasured({ state: 'MEASURED', value: 5, at: NOW, source: null }));
check('measured: forged MEASURED null value rejected', !m.isMeasured({ state: 'MEASURED', value: null, at: NOW, source: 's' }));

const rule = (input) => m.createAlertRule({ enabled: true, cooldownMs: 60_000, ...input }, NOW);
const ev = (r, inputs, state) => m.evaluateAlertRule(r, inputs, NOW, state);

/* PRICE_CROSS */
const pc = rule({ id: 'pc', kind: 'PRICE_CROSS', symbol: 'btc', level: 100, direction: 'ABOVE' });
check('price cross: symbol uppercased', pc.symbol === 'BTC');
check('price cross: fires on measured cross up', ev(pc, { previousPrice: M(99), currentPrice: M(101) }).outcome === 'FIRED');
check('price cross: no fire staying above', ev(pc, { previousPrice: M(101), currentPrice: M(102) }).outcome === 'NOT_TRIGGERED');
check('price cross: no fire staying below', ev(pc, { previousPrice: M(98), currentPrice: M(99) }).outcome === 'NOT_TRIGGERED');
const pcDown = rule({ id: 'pcd', kind: 'PRICE_CROSS', symbol: 'BTC', level: 100, direction: 'BELOW' });
check('price cross: fires on measured cross down', ev(pcDown, { previousPrice: M(101), currentPrice: M(99) }).outcome === 'FIRED');
check('price cross: UNMEASURED current never fires', ev(pc, { previousPrice: M(99), currentPrice: m.unmeasured() }).outcome === 'UNMEASURED');
check('price cross: UNKNOWN previous never fires', ev(pc, { previousPrice: m.unmeasured('UNKNOWN'), currentPrice: M(101) }).outcome === 'UNMEASURED');
check('price cross: missing inputs never fire', ev(pc, {}).outcome === 'UNMEASURED');
const firedPc = ev(pc, { previousPrice: M(99), currentPrice: M(101) });
check('fired: magnitude is measured current price', firedPc.magnitude === 101);
check('fired: sources recorded', firedPc.sources.includes('test-source'));
check('fired: canExecute false', firedPc.canExecute === false);
check('unmeasured: magnitude null, never invented', ev(pc, {}).magnitude === null && ev(pc, {}).measuredAt === null);

/* PERCENT_MOVE */
const pm = rule({ id: 'pm', kind: 'PERCENT_MOVE', symbol: 'ETH', thresholdPct: 5, direction: 'EITHER', severity: 'LOW' });
check('pct move: +6% fires', ev(pm, { referencePrice: M(100), currentPrice: M(106) }).outcome === 'FIRED');
check('pct move: -6% fires EITHER', ev(pm, { referencePrice: M(100), currentPrice: M(94) }).outcome === 'FIRED');
check('pct move: +2% does not fire', ev(pm, { referencePrice: M(100), currentPrice: M(102) }).outcome === 'NOT_TRIGGERED');
const pmUp = rule({ id: 'pmu', kind: 'PERCENT_MOVE', symbol: 'ETH', thresholdPct: 5, direction: 'UP' });
check('pct move: UP ignores -6%', ev(pmUp, { referencePrice: M(100), currentPrice: M(94) }).outcome === 'NOT_TRIGGERED');
check('pct move: NO_DATA reference never fires', ev(pm, { referencePrice: m.unmeasured('NO_DATA'), currentPrice: M(200) }).outcome === 'UNMEASURED');
check('pct move: zero reference undefined, no fire', ev(pm, { referencePrice: M(0), currentPrice: M(200) }).outcome === 'UNMEASURED');
check('pct move: >=2x breach escalates severity', ev(pm, { referencePrice: M(100), currentPrice: M(112) }).severity === 'MEDIUM');
check('pct move: 1x breach keeps severity', ev(pm, { referencePrice: M(100), currentPrice: M(106) }).severity === 'LOW');

/* VOLUME_SPIKE */
const vs = rule({ id: 'vs', kind: 'VOLUME_SPIKE', symbol: 'SOL', multiplier: 3 });
check('volume: 4x baseline fires', ev(vs, { currentVolume: M(400), baselineVolume: M(100) }).outcome === 'FIRED');
check('volume: 2x baseline does not fire', ev(vs, { currentVolume: M(200), baselineVolume: M(100) }).outcome === 'NOT_TRIGGERED');
check('volume: UNMEASURED baseline never fires', ev(vs, { currentVolume: M(99999), baselineVolume: m.unmeasured() }).outcome === 'UNMEASURED');
check('volume: zero baseline undefined, no fire', ev(vs, { currentVolume: M(400), baselineVolume: M(0) }).outcome === 'UNMEASURED');

/* INDICATOR_CROSS */
const ic = rule({ id: 'ic', kind: 'INDICATOR_CROSS', symbol: 'BTC', level: 70, direction: 'ABOVE', indicatorName: 'RSI(14)' });
check('indicator: level cross fires', ev(ic, { previousIndicator: M(68), currentIndicator: M(72) }).outcome === 'FIRED');
check('indicator: no cross, no fire', ev(ic, { previousIndicator: M(72), currentIndicator: M(75) }).outcome === 'NOT_TRIGGERED');
const icSig = rule({ id: 'ics', kind: 'INDICATOR_CROSS', symbol: 'BTC', direction: 'ABOVE', indicatorMode: 'SIGNAL', indicatorName: 'MACD' });
check('indicator: signal cross fires', ev(icSig, {
  previousIndicator: M(1), currentIndicator: M(3), previousSignal: M(2), currentSignal: M(2),
}).outcome === 'FIRED');
check('indicator: UNMEASURED signal never fires', ev(icSig, {
  previousIndicator: M(1), currentIndicator: M(3), previousSignal: M(2), currentSignal: m.unmeasured(),
}).outcome === 'UNMEASURED');

/* RISK_DRAWDOWN */
const dd = rule({ id: 'dd', kind: 'RISK_DRAWDOWN', symbol: 'PORTFOLIO', thresholdPct: 10 });
check('drawdown: -12% from peak fires', ev(dd, { peakEquity: M(1000), currentEquity: M(880) }).outcome === 'FIRED');
check('drawdown: -5% does not fire', ev(dd, { peakEquity: M(1000), currentEquity: M(950) }).outcome === 'NOT_TRIGGERED');
check('drawdown: UNMEASURED equity never fires', ev(dd, { peakEquity: M(1000), currentEquity: m.unmeasured() }).outcome === 'UNMEASURED');
check('drawdown: default severity HIGH', m.createAlertRule({ id: 'x', kind: 'RISK_DRAWDOWN', symbol: 'P', thresholdPct: 5 }, NOW).severity === 'HIGH');

/* STALE_DATA */
const sd = rule({ id: 'sd', kind: 'STALE_DATA', symbol: 'BTC', maxAgeMs: 60_000 });
check('stale: old measured data fires', ev(sd, { lastDataAt: M(1, NOW - 120_000) }).outcome === 'FIRED');
check('stale: fresh measured data does not fire', ev(sd, { lastDataAt: M(1, NOW - 10_000) }).outcome === 'NOT_TRIGGERED');
check('stale: never-measured does NOT fire (UNMEASURED)', ev(sd, { lastDataAt: m.unmeasured() }).outcome === 'UNMEASURED');
check('stale: future timestamp is clock skew, no fire', ev(sd, { lastDataAt: M(1, NOW + 60_000) }).outcome === 'UNMEASURED');

/* Disabled / invalid rules */
const off = m.createAlertRule({ id: 'off', kind: 'PRICE_CROSS', symbol: 'BTC', level: 100, direction: 'ABOVE' }, NOW);
check('disabled: new rules default disabled', off.enabled === false);
check('disabled: never evaluated/fired', ev(off, { previousPrice: M(99), currentPrice: M(101) }).outcome === 'DISABLED');
const bad = rule({ id: 'bad', kind: 'PERCENT_MOVE', symbol: 'BTC', direction: 'UP' }); // no thresholdPct
check('invalid: missing threshold is INVALID_RULE', ev(bad, { referencePrice: M(100), currentPrice: M(200) }).outcome === 'INVALID_RULE');
check('invalid: problem named', typeof m.alertRuleProblem(bad) === 'string' && m.alertRuleProblem(pc) === null);

/* Cooldown + dedupe via batch */
const batch1 = m.evaluateAlerts([pc], { pc: { previousPrice: M(99, NOW - 2000), currentPrice: M(101, NOW - 1000) } }, NOW);
check('batch: first cross fires', batch1.fired.length === 1);
const batch2 = m.evaluateAlerts([pc], { pc: { previousPrice: M(99, NOW - 2000), currentPrice: M(101, NOW - 1000) } }, NOW + 1000, batch1.nextFiringState);
check('dedupe: same measurement suppressed as duplicate', batch2.evaluations[0].outcome === 'SUPPRESSED_DUPLICATE' && batch2.fired.length === 0);
const batch3 = m.evaluateAlerts([pc], { pc: { previousPrice: M(99, NOW + 4000), currentPrice: M(102, NOW + 5000) } }, NOW + 5000, batch1.nextFiringState);
check('cooldown: new cross inside cooldown suppressed', batch3.evaluations[0].outcome === 'SUPPRESSED_COOLDOWN');
const batch4 = m.evaluateAlerts([pc], { pc: { previousPrice: M(99, NOW + 60_000), currentPrice: M(103, NOW + 61_000) } }, NOW + 61_000, batch1.nextFiringState);
check('cooldown: fires again after cooldown', batch4.fired.length === 1);

/* Journal entries */
const e1 = m.createJournalEntry({ id: 'e1', symbol: 'btc', stage: 'PLAN', side: 'LONG_PLAN', thesis: 'breakout plan', plannedEntry: 100, plannedStop: 95, plannedTarget: 115 }, NOW);
check('journal: stage PLAN kept', e1.stage === 'PLAN' && e1.symbol === 'BTC');
check('journal: outcome UNKNOWN at creation', e1.outcome.state === 'UNKNOWN');
check('journal: outcome amounts null, never zero', e1.outcome.netPnl === null && e1.outcome.fees === null && e1.outcome.slippage === null);
check('journal: canExecute false', e1.canExecute === false);
const eBadStage = m.createJournalEntry({ id: 'e2', symbol: 'BTC', stage: 'EXECUTED' }, NOW);
check('journal: non plan/observe/prepare stage coerced to OBSERVE', eBadStage.stage === 'OBSERVE');
check('journal: stages are exactly plan/observe/prepare', JSON.stringify(m.JOURNAL_STAGES) === JSON.stringify(['PLAN', 'OBSERVE', 'PREPARE']));

/* Measured close */
const closed = m.closeJournalEntryMeasured(e1, { exitPrice: 112, grossPnl: 120, fees: 8, slippage: 2, closedAt: NOW + 1000, source: 'manual record' }, NOW + 1000);
check('close: measured close ok', closed.ok === true);
check('close: net = gross - fees - slippage', closed.entry.outcome.netPnl === 110);
check('close: fees/slippage recorded', closed.entry.outcome.fees === 8 && closed.entry.outcome.slippage === 2);
const partial = m.closeJournalEntryMeasured(e1, { exitPrice: 112, grossPnl: 120, closedAt: NOW, source: 'x' }, NOW);
check('close: missing fees/slippage refused, stays UNKNOWN', partial.ok === false && partial.entry.outcome.state === 'UNKNOWN');
const noSource = m.closeJournalEntryMeasured(e1, { exitPrice: 112, grossPnl: 120, fees: 8, slippage: 2, closedAt: NOW }, NOW);
check('close: missing source refused', noSource.ok === false);
const negFees = m.closeJournalEntryMeasured(e1, { exitPrice: 112, grossPnl: 120, fees: -8, slippage: 2, closedAt: NOW, source: 'x' }, NOW);
check('close: negative fees refused', negFees.ok === false);
const reclose = m.closeJournalEntryMeasured(closed.entry, { exitPrice: 1, grossPnl: 999, fees: 0, slippage: 0, closedAt: NOW, source: 'x' }, NOW);
check('close: measured outcome cannot be rewritten', reclose.ok === false && reclose.entry.outcome.netPnl === 110);

/* Lesson tags */
const tagged = m.addLessonTags(e1, ['FOLLOWED_PLAN', 'FOLLOWED_PLAN', 'MOON_SOON', 'FEES_ATE_EDGE'], NOW);
check('tags: whitelisted + deduped, unknown dropped', JSON.stringify(tagged.lessonTags) === JSON.stringify(['FOLLOWED_PLAN', 'FEES_ATE_EDGE']));

/* Stats */
const empty = m.journalStats([]);
check('stats: no entries -> winRate null NO_DATA', empty.winRate === null && empty.winRateState === 'NO_DATA');
check('stats: no entries -> totals null, never zero', empty.totalNetPnl === null && empty.totalFees === null);
const unknownOnly = m.journalStats([e1, eBadStage]);
check('stats: UNKNOWN outcomes excluded', unknownOnly.closedMeasuredCount === 0 && unknownOnly.unknownOutcomeCount === 2 && unknownOnly.winRate === null);
const mkClosed = (id, gross, fees, slip) => m.closeJournalEntryMeasured(
  m.createJournalEntry({ id, symbol: 'BTC', stage: 'OBSERVE' }, NOW),
  { exitPrice: 100, grossPnl: gross, fees, slippage: slip, closedAt: NOW, source: 'test' }, NOW,
).entry;
const stats = m.journalStats([mkClosed('a', 120, 8, 2), mkClosed('b', -50, 5, 5), mkClosed('c', 10, 10, 0), e1]);
check('stats: closed measured counted, unknown excluded', stats.closedMeasuredCount === 3 && stats.unknownOutcomeCount === 1);
check('stats: wins/losses/breakevens', stats.wins === 1 && stats.losses === 1 && stats.breakevens === 1);
check('stats: winRate wins/(wins+losses)', stats.winRate === 0.5 && stats.winRateState === 'MEASURED');
check('stats: totals net of fees/slippage', stats.totalNetPnl === 50 && stats.totalFees === 23 && stats.totalSlippage === 7);
check('stats: best/worst/average', stats.bestNetPnl === 110 && stats.worstNetPnl === -60 && Math.abs(stats.averageNetPnl - 50 / 3) < 1e-9);
check('stats: guaranteedWinRate false', stats.guaranteedWinRate === false);
const allWin = m.journalStats([mkClosed('w1', 10, 1, 0), mkClosed('w2', 20, 1, 0)]);
check('stats: all-win sample still no guarantee claim', allWin.guaranteedWinRate === false && /do not guarantee/.test(allWin.winRateLabel));
check('stats: label never claims winning every trade', !/100%\s*win|win rate of 100|guaranteed/i.test(allWin.winRateLabel) || /do not guarantee/.test(allWin.winRateLabel));
const breakevenOnly = m.journalStats([mkClosed('be', 10, 10, 0)]);
check('stats: breakeven-only winRate null NO_DATA', breakevenOnly.winRate === null && breakevenOnly.winRateState === 'NO_DATA');

/* Sanitizer / persistence */
const hostile = {
  version: 99,
  execution: 'ENABLED',
  canExecute: true,
  executeOrders: true,
  rules: [
    { id: 'r1', kind: 'PRICE_CROSS', symbol: 'btc', enabled: true, level: 100, direction: 'ABOVE', cooldownMs: 1000, canExecute: true },
    { id: 'r1', kind: 'PRICE_CROSS', symbol: 'BTC', enabled: true, level: 100, direction: 'ABOVE' }, // duplicate id
    { id: 'r2', kind: 'TELEPORT', symbol: 'BTC' }, // unknown kind
    { id: 'r3', kind: 'PERCENT_MOVE', symbol: 'BTC', direction: 'UP' }, // invalid params
    'garbage',
  ],
  entries: [
    { id: 'j1', symbol: 'btc', stage: 'PLAN', canExecute: true, outcome: { state: 'MEASURED_CLOSED', exitPrice: 110, grossPnl: 100, fees: 10, slippage: 5, netPnl: 999999, closedAt: NOW, source: 'rec' }, lessonTags: ['FOLLOWED_PLAN', 'HACK'] },
    { id: 'j2', symbol: 'BTC', stage: 'EXECUTED', outcome: { state: 'MEASURED_CLOSED', grossPnl: 5 } },
    { id: 'j3', symbol: 'ETH', stage: 'OBSERVE', outcome: { state: 'MEASURED_CLOSED', exitPrice: 1, grossPnl: 50 } }, // partial close
    { id: 'j1', symbol: 'BTC', stage: 'PLAN' }, // duplicate id
  ],
  firingState: { lastFiredAtByRule: { r1: NOW, bad: 'soon' }, recentDedupeKeys: ['k1', 42] },
};
const sanitized = m.sanitizeAlertsJournalState(hostile);
check('sanitize: execution forced DISABLED', sanitized.state.execution === 'DISABLED' && sanitized.state.canExecute === false);
check('sanitize: only valid unique rules kept', sanitized.state.rules.length === 1 && sanitized.droppedRules === 4);
check('sanitize: EXECUTED-stage + duplicate entries dropped', sanitized.state.entries.length === 2 && sanitized.droppedEntries === 2);
const j1 = sanitized.state.entries.find((e) => e.id === 'j1');
check('sanitize: netPnl recomputed, storage value ignored', j1.outcome.netPnl === 85);
check('sanitize: entry canExecute false, bad tag dropped', j1.canExecute === false && JSON.stringify(j1.lessonTags) === JSON.stringify(['FOLLOWED_PLAN']));
const j3 = sanitized.state.entries.find((e) => e.id === 'j3');
check('sanitize: partial close falls back to UNKNOWN nulls', j3.outcome.state === 'UNKNOWN' && j3.outcome.netPnl === null);
check('sanitize: firing state cleaned', sanitized.state.firingState.lastFiredAtByRule.r1 === NOW && !('bad' in sanitized.state.firingState.lastFiredAtByRule));
check('sanitize: garbage input -> empty disabled state', m.sanitizeAlertsJournalState('nope').state.execution === 'DISABLED' && m.sanitizeAlertsJournalState(null).state.rules.length === 0);

/* localStorage round-trip */
const store = new Map();
const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
const toSave = { ...sanitized.state, execution: 'ENABLED', canExecute: true };
const saved = m.saveAlertsJournalState(toSave, storage);
check('storage: save succeeds through sanitizer', saved.saved === true && saved.state.execution === 'DISABLED');
check('storage: stored JSON carries no enabled execution', !/"execution":"ENABLED"|"canExecute":true/.test(store.get(m.ALERTS_JOURNAL_STORAGE_KEY)));
const loaded = m.loadAlertsJournalState(storage);
check('storage: round-trip keeps rule + entries', loaded.state.rules.length === 1 && loaded.state.entries.length === 2);
store.set(m.ALERTS_JOURNAL_STORAGE_KEY, '{corrupt json');
check('storage: corrupt JSON -> empty disabled state', m.loadAlertsJournalState(storage).state.rules.length === 0);
check('storage: no storage -> empty disabled state, save reports false',
  m.loadAlertsJournalState(null).state.execution === 'DISABLED' && m.saveAlertsJournalState(sanitized.state, null).saved === false);

/* Source hygiene: no fetch, no keys, no order placement */
const src = readFileSync(path.join(WORKTREE, 'src/trading-alerts-journal.ts'), 'utf8');
check('source: no fetch/network', !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src));
check('source: no secret shapes', !/api[_-]?key|seed phrase|private key/i.test(src));
check('source: no order placement calls', !/placeOrder|submitOrder|sendTransaction|signTransaction/.test(src));

report();
