/* Lane09 Arena/scorecard P1 tests — PAPER ONLY, fake prices, no network.
 * Covers arena-lane16 P1-1 persisted tamper, P1-2 oracle fail-open,
 * P1-3 pre-trade risk caps. Run: node scripts/lane09-arena-p1-test.mjs */
import assert from 'node:assert/strict';
import * as A from '../packages/knowledge-data/src/paper-dex-arena.ts';
import * as S from '../src/session-policy.ts';
import { validateSessionPolicy } from '../netlify/functions/mti6-proxy-session-policy.mjs';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const NOW = new Date('2026-12-18T18:00:00Z');
const live = (symbol, price) => ({ [symbol]: { symbol, price, source: 'Coinbase', status: 'LIVE', fetchedAt: NOW.getTime() } });
const roundTrip = (a) => A.parsePaperArena(JSON.stringify(a));
const fresh13 = (a) => a.bots.length === 13 && a.trades.length === 0
  && a.bots.every((b) => b.cashUsd === 50 && b.startUsd === 50 && b.arena === 'A');

/* ---------- P1-1 persisted-state tamper ---------- */
check('P1-1 lane16 probe: startUsd=1 cashUsd=500 cannot rank, resets fresh', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const t = JSON.parse(JSON.stringify(a));
  t.bots[0].startUsd = 1; t.bots[0].cashUsd = 500;
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))));
});
check('P1-1 cash inflated with startUsd=50 fails trade-log reconcile', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const t = JSON.parse(JSON.stringify(a)); t.bots[0].cashUsd = 500;
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))));
  const u = JSON.parse(JSON.stringify(a)); u.bots[0].cashUsd = -5;
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(u))));
  const v = JSON.parse(JSON.stringify(a)); v.bots[0].positions[0].qty = 99; // free qty, cost unchanged
  // qty is not in cash reconcile; position cost cap + qty*? bounded by cost via fill check below
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(v))), 'qty tamper');
});
check('P1-1 legit buy+sell season round-trips unchanged (reconcile tolerance)', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99, clientId: 'j1' }, live('ETH', 100), NOW);
  A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_SELL', usd: 4, reason: '', expectedMovePct: 99, clientId: 'j2' }, live('ETH', 130), NOW);
  A.paperTrade(a, { bot: 'GAD', symbol: 'SOL', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, live('SOL', 20), NOW);
  A.spawnPaperWorker(a, NOW, 'JUDAH');
  A.paperLeaderboard(a, { ...live('ETH', 130), ...live('SOL', 18) }, NOW);
  const b = roundTrip(a);
  assert.equal(b.bots.length, 14); assert.equal(b.trades.length, 3);
  assert.equal(b.bots.find((x) => x.name === 'JUDAH').cashUsd,
    a.bots.find((x) => x.name === 'JUDAH').cashUsd);
  assert.equal(b.bots[13].arena, 'B'); assert.equal(b.bots[13].startUsd, 0);
});
check('P1-1 dup clientId / tradeSeq collision / unknown-bot trade / dup trade id reset', () => {
  const mk = () => {
    const a = A.newPaperArena(NOW);
    A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99, clientId: 'tap-1' }, live('ETH', 100), NOW);
    A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99, clientId: 'tap-2' }, live('ETH', 100), NOW);
    return JSON.parse(JSON.stringify(a));
  };
  let t = mk(); t.trades[0].clientId = 'tap-1'; // same bot? trades[0]=JUDAH dup of STAR id is bot-scoped ok
  assert.equal(A.parsePaperArena(JSON.stringify(t)).trades.length, 2, 'bot-scoped clientId ok');
  t = mk(); t.trades.push({ ...t.trades[1] }); // dup id+clientId same bot
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'dup trade');
  t = mk(); t.tradeSeq = 0; // seq behind ids
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'tradeSeq collision');
  t = mk(); t.trades[0].bot = 'DAN';
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'unknown bot trade');
  t = mk(); t.workerSeq = -1;
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'negative workerSeq');
  t = mk(); t.bots.push({ ...t.bots[0], name: 'WORKER-1', kind: 'WORKER', arena: 'B', startUsd: 50, cashUsd: 50 });
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'worker fresh $50');
  t = mk(); t.bots[0].peakEquityUsd = 10; // peak below start impossible
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'peak below start');
  t = mk(); t.bots[0].maxDrawdownUsd = 5; // drawdown is <=0 by construction
  assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))), 'positive drawdown');
});
check('P1-1 filled trade over $10 / bad symbol / negative costs in log reset', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  for (const mut of [(t) => { t.trades[0].usd = 500; }, (t) => { t.trades[0].symbol = 'SCAM'; },
    (t) => { t.trades[0].feeUsd = -1; }, (t) => { t.trades[0].fillPrice = 0; },
    (t) => { t.trades[0].netPnlUsd = 999; }]) {
    const t = JSON.parse(JSON.stringify(a)); mut(t);
    assert.ok(fresh13(A.parsePaperArena(JSON.stringify(t))));
  }
});

/* ---------- P1-2 oracle fail-open ---------- */
const ses = S.newSession('STAR', 'STR-ARB-XDEX-001', 'A', 1000);
const okIn = { oracle: { provider: 'chainlink', ageSec: 5, devBps: 10, confBps: 10, heartbeatSec: 60 },
  costUsd: 1, slipBps: 10, impactBps: 10, liquidityUsd: 100000, oracleAgeSec: 5,
  approval: 'L0', signed: false, now: 2000 };
check('P1-2 chainlink LIVE_READ good numbers still ok (PAPER, executed:false)', () => {
  const r = S.validateSessionTrade(ses, okIn);
  assert.equal(r.ok, true, r.reasons.join()); assert.equal(r.executed, false);
});
check('P1-2 NOT_CONNECTED oracles rejected even with perfect numbers', () => {
  for (const p of ['pyth', 'redstone', 'api3', 'made-up']) {
    const r = S.validateOracle('major', { provider: p, ageSec: 1, devBps: 0, confBps: 0, heartbeatSec: 60 });
    assert.equal(r.ok, false, p);
    assert.ok(r.reasons.some((x) => /ORACLE_(NOT_CONNECTED|REQUIRED)/.test(x)), `${p}: ${r.reasons}`);
    assert.equal(S.validateSessionTrade(ses,
      { ...okIn, oracle: { ...okIn.oracle, provider: p } }).ok, false, p);
  }
});
check('P1-2 negative slip/impact/oracle-age/conf/heartbeat/liquidity rejected', () => {
  assert.equal(S.validateSessionTrade(ses, { ...okIn, slipBps: -999 }).ok, false);
  assert.equal(S.validateSessionTrade(ses, { ...okIn, impactBps: -1 }).ok, false);
  assert.equal(S.validateSessionTrade(ses, { ...okIn, oracleAgeSec: -5 }).ok, false);
  assert.equal(S.validateSessionTrade(ses, { ...okIn, liquidityUsd: -1 }).ok, false);
  for (const o of [{ ageSec: -1 }, { confBps: -1 }, { heartbeatSec: -1 }, { heartbeatSec: 0 }])
    assert.equal(S.validateOracle('major', { ...okIn.oracle, ...o }).ok, false, JSON.stringify(o));
  // devBps is signed: -10 within shield stays ok
  assert.equal(S.validateOracle('major', { ...okIn.oracle, devBps: -10 }).ok, true);
});
check('P1-2 server mirror: NOT_CONNECTED + negatives rejected, chainlink ok', () => {
  const base = { sessionId: 'SES-1', strategyId: 'STR-ARB-XDEX-001', arena: 'A', mode: 'PAPER',
    kind: 'arb', tier: 'major', trigger: { human: 'spread', value: 80 },
    oracle: { provider: 'chainlink', ageSec: 5, devBps: 10, confBps: 10, heartbeatSec: 60 },
    caps: { perTradeUsd: 2, sessionUsd: 4, dayUsd: 5, totalUsd: 10 }, // lane10 ceilings
    slipBps: 10, impactBps: 10, liquidityUsd: 100000, oracleAgeSec: 5, costUsd: 1,
    spentSessionUsd: 0, spentDayUsd: 0, spentTotalUsd: 0, approval: 'L0',
    now: 2000, expiresAt: 9999999, trades: 0, maxTrades: 5, cooldownSec: 300, lastTradeAt: 0 };
  assert.equal(validateSessionPolicy(base).ok, true);
  for (const p of ['pyth', 'redstone', 'api3'])
    assert.equal(validateSessionPolicy({ ...base, oracle: { ...base.oracle, provider: p } }).ok, false, p);
  assert.equal(validateSessionPolicy({ ...base, slipBps: -999 }).ok, false);
  assert.equal(validateSessionPolicy({ ...base, oracleAgeSec: -5 }).ok, false);
  assert.equal(validateSessionPolicy({ ...base, oracle: { ...base.oracle, confBps: -1 } }).ok, false);
  assert.equal(validateSessionPolicy({ ...base, spentTotalUsd: -100 }).ok, false);
});

/* ---------- P1-3 pre-trade risk caps ---------- */
check('P1-3 price-move daily breach blocks next BUY pre-trade and pauses', () => {
  const a = A.newPaperArena(NOW);
  // 3 x $10 positions, then -60% mark: equity ~50-18-costs << dayStart-5
  const px = { ...live('ETH', 100), ...live('BTC', 100), ...live('SOL', 100) };
  for (const s of ['ETH', 'BTC', 'SOL'])
    A.paperTrade(a, { bot: 'ASHER', symbol: s, side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, px, NOW);
  const crashed = { ...live('ETH', 40), ...live('BTC', 40), ...live('SOL', 40), ...live('ADA', 100) };
  const bot = a.bots.find((b) => b.name === 'ASHER');
  assert.ok(A.botEquity(bot, crashed, NOW) < 45, `equity ${A.botEquity(bot, crashed, NOW)}`);
  assert.equal(bot.paused, false); // breach by price move only, no trade since
  const t = A.paperTrade(a, { bot: 'ASHER', symbol: 'ADA', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, crashed, NOW);
  assert.equal(t.status, 'PAPER_REJECTED');
  assert.match(t.rejectReason, /DAILY_LOSS_CAP|DRAWDOWN_CAP/);
  assert.equal(bot.paused, true);
});
check('P1-3 drawdown breach (equity<=start-15) blocks BUY pre-trade', () => {
  const a = A.newPaperArena(NOW);
  const bot = a.bots[0];
  bot.dayStartEquityUsd = 30; // isolate drawdown from daily
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  bot.dayStartEquityUsd = 30;
  // cash ~39.9 + 0.1*10 - exit = ~40.8 > 35, need deeper: add positions first at par
  const b = A.newPaperArena(NOW);
  const px = { ...live('ETH', 100), ...live('BTC', 100), ...live('SOL', 100) };
  for (const s of ['ETH', 'BTC', 'SOL'])
    A.paperTrade(b, { bot: 'STAR', symbol: s, side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, px, NOW);
  const star = b.bots[0]; star.dayStartEquityUsd = 30; // daily not breached, drawdown is
  const crashed = { ...live('ETH', 10), ...live('BTC', 10), ...live('SOL', 10), ...live('ADA', 100) };
  assert.ok(A.botEquity(star, crashed, NOW) <= 35);
  const t = A.paperTrade(b, { bot: 'STAR', symbol: 'ADA', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, crashed, NOW);
  assert.equal(t.status, 'PAPER_REJECTED'); assert.match(t.rejectReason, /DRAWDOWN/);
  assert.equal(star.pauseReason, 'DRAWDOWN_CAP_REPORT_DANIEL');
});
check('P1-3 exit SELL still allowed when cap breached (de-risk only)', () => {
  const a = A.newPaperArena(NOW);
  const px = { ...live('ETH', 100), ...live('BTC', 100), ...live('SOL', 100) };
  for (const s of ['ETH', 'BTC', 'SOL'])
    A.paperTrade(a, { bot: 'ASHER', symbol: s, side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, px, NOW);
  const crashed = { ...live('ETH', 40), ...live('BTC', 40), ...live('SOL', 40) };
  const buy = A.paperTrade(a, { bot: 'ASHER', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, crashed, NOW);
  assert.equal(buy.status, 'PAPER_REJECTED');
  const sell = A.paperTrade(a, { bot: 'ASHER', symbol: 'ETH', side: 'PAPER_SELL', usd: 4, reason: 'exit' }, crashed, NOW);
  assert.equal(sell.status, 'PAPER_FILLED', sell.rejectReason);
});
check('P1-3 BUY with unmarkable open position = NO_DATA reject, no cap guess', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'LEVI', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  // ETH mark missing, ADA live: equity unknown -> buy must not fill blind
  const t = A.paperTrade(a, { bot: 'LEVI', symbol: 'ADA', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, live('ADA', 100), NOW);
  assert.equal(t.status, 'PAPER_REJECTED'); assert.match(t.rejectReason, /NO_DATA|NOT_LIVE/);
});
check('P1-3 healthy bot unaffected; bot-scoped clientId (P2-4 bonus)', () => {
  const a = A.newPaperArena(NOW);
  const t1 = A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99, clientId: 'tap-1' }, live('ETH', 100), NOW);
  const t2 = A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99, clientId: 'tap-1' }, live('ETH', 100), NOW);
  assert.equal(t1.status, 'PAPER_FILLED'); assert.equal(t2.status, 'PAPER_FILLED');
  assert.notEqual(t1.id, t2.id); assert.equal(t2.bot, 'JUDAH');
  const dup = A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99, clientId: 'tap-1' }, live('ETH', 100), NOW);
  assert.equal(dup.id, t1.id); // same bot+clientId still deduped
});
console.log(`lane09-arena-p1: ${n}/${n} passed`);
