/* Paper DEX Arena test — plain node, fake prices only, no network.
 * PAPER ONLY: asserts $50 PAPER seats, risk caps, LIVE-only fills,
 * net-of-cost PnL, leaderboard/log, and no execution surface. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../packages/knowledge-data/src/paper-dex-arena.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const NOW = new Date('2026-12-18T18:00:00Z');
const live = (symbol, price) => ({ [symbol]: { symbol, price, source: 'Coinbase', status: 'LIVE', fetchedAt: NOW.getTime() } });

check('roster = STAR + 12 Tribes, matches principal registry', () => {
  const reg = readFileSync(new URL('../packages/knowledge-data/src/principal-registry.ts', import.meta.url), 'utf8');
  assert.equal(A.PAPER_BOTS.length, 13);
  assert.equal(A.PAPER_BOTS[0], 'STAR');
  for (const b of A.PAPER_BOTS.slice(1)) assert.ok(reg.includes(`'${b}'`), b);
});

check('every Arena A bot starts $50 PAPER, NO_DATA unranked, no trades invented', () => {
  const a = A.newPaperArena(NOW);
  assert.equal(a.bots.length, 13);
  assert.ok(a.bots.every((b) => b.cashUsd === 50 && b.arena === 'A' && b.positions.length === 0));
  assert.equal(a.trades.length, 0);
  const board = A.paperLeaderboard(a, {}, NOW);
  assert.ok(board.every((r) => r.rank === null && r.status === 'NO_DATA'));
  assert.equal(board.reduce((s, r) => s + r.equityUsd, 0), 650);
});

check('late worker: Arena B $0 exhibition, parent kept, never ranked fresh $50', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const w = A.spawnPaperWorker(a, NOW, 'JUDAH');
  assert.equal(w.cashUsd, 0); assert.equal(w.arena, 'B'); assert.equal(w.parent, 'JUDAH');
  const row = A.paperLeaderboard(a, live('ETH', 100), NOW).find((r) => r.bot === w.name);
  assert.equal(row.rank, null); assert.equal(row.status, 'ARENA_B');
});

check('PAPER buy fills on LIVE price, costs charged, PAPER-ID not tx', () => {
  const a = A.newPaperArena(NOW);
  const t = A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: 'test', expectedMovePct: 99 }, live('ETH', 100), NOW);
  assert.equal(t.status, 'PAPER_FILLED');
  assert.match(t.id, /^PAPER-\d+$/);
  assert.ok(t.feeUsd > 0 && t.slippageUsd > 0 && t.gasUsd > 0);
  const star = a.bots[0];
  assert.ok(star.cashUsd < 40 && star.positions[0].qty === 0.1);
});

check('rejects: non-LIVE price, size >$10, unknown bot, short sell', () => {
  const a = A.newPaperArena(NOW);
  const stale = { ETH: { symbol: 'ETH', price: 100, source: 'Coinbase', status: 'STALE', fetchedAt: 0 } };
  assert.match(A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, stale, NOW).rejectReason, /PRICE_NOT_LIVE/);
  assert.match(A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 11, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW).rejectReason, /SIZE_OVER_MAX/);
  assert.match(A.paperTrade(a, { bot: 'DAN', symbol: 'ETH', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW).rejectReason, /UNKNOWN_BOT/);
  assert.match(A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_SELL', usd: 5, reason: '' }, live('ETH', 100), NOW).rejectReason, /NO_SHORTING/);
  assert.ok(a.trades.every((t) => t.status === 'PAPER_REJECTED'));
});

check('sell PnL is net of PAPER fee+slippage+gas both sides', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const t = A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_SELL', usd: 10, reason: '' }, live('ETH', 110), NOW);
  assert.equal(t.status, 'PAPER_FILLED');
  assert.ok(t.netPnlUsd > 0 && t.netPnlUsd < 1, `net ${t.netPnlUsd} < gross $1`);
  const row = A.paperLeaderboard(a, live('ETH', 110), NOW).find((r) => r.bot === 'JUDAH');
  assert.equal(row.sells, 1); assert.equal(row.winPct, 100);
});

check('caps: 3 open max, $15/token, no doubling down, edge 2x', () => {
  const a = A.newPaperArena(NOW);
  const px = { ...live('ETH', 100), ...live('BTC', 100), ...live('SOL', 100), ...live('ADA', 100) };
  for (const s of ['ETH', 'BTC', 'SOL'])
    A.paperTrade(a, { bot: 'GAD', symbol: s, side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, px, NOW);
  assert.match(A.paperTrade(a, { bot: 'GAD', symbol: 'ADA', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99 }, px, NOW).rejectReason, /MAX_3/);
  const b = A.newPaperArena(NOW);
  A.paperTrade(b, { bot: 'GAD', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  assert.match(A.paperTrade(b, { bot: 'GAD', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW).rejectReason, /EXPOSURE/);
  assert.match(A.paperTrade(b, { bot: 'GAD', symbol: 'ETH', side: 'PAPER_BUY', usd: 4, reason: '', expectedMovePct: 99 }, live('ETH', 90), NOW).rejectReason, /DOUBLING/);
  assert.match(A.paperTrade(b, { bot: 'LEVI', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 0.5 }, live('ETH', 100), NOW).rejectReason, /EDGE/);
});

check('stop-loss alert + daily/drawdown pause rules exist', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'ASHER', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const alerts = A.paperAlerts(a.bots.find((x) => x.name === 'ASHER'), live('ETH', 90), NOW);
  assert.ok(alerts.some((s) => /STOP-LOSS/.test(s)), alerts.join());
  assert.equal(A.PAPER_RULES.dailyLossCapUsd, -5);
  assert.equal(A.PAPER_RULES.drawdownCapUsd, -15);
  assert.equal(A.PAPER_RULES.leverage, 0);
  assert.equal(A.PAPER_RULES.shorting, false);
});

check('leaderboard: only real decisions rank, ties share rank', () => {
  const a = A.newPaperArena(NOW);
  for (const bot of ['BENJAMIN', 'JUDAH'])
    A.paperTrade(a, { bot, symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const board = A.paperLeaderboard(a, live('ETH', 120), NOW);
  assert.equal(board[0].rank, 1); assert.equal(board[1].rank, 1); // tie
  assert.ok(board.slice(2).every((r) => r.rank === null && r.status === 'NO_DATA'));
});

check('no execution surface in engine or panel', () => {
  for (const f of ['../packages/knowledge-data/src/paper-dex-arena.ts', '../src/worlds/PaperDexArenaPanel.tsx']) {
    const s = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /signTransaction|sendTransaction|eth_send|privateKey|mnemonic|walletconnect/i, f);
    assert.match(s, /PAPER ONLY|PAPER only/, f);
  }
  const panel = readFileSync(new URL('../src/worlds/PaperDexArenaPanel.tsx', import.meta.url), 'utf8');
  assert.match(panel, /fetchPrice/);
  assert.match(panel, /PAPER LEADERBOARD/);
  assert.match(panel, /PAPER TRADES LOG/);
  const core = readFileSync(new URL('../src/worlds/CryptoWorld-core.tsx', import.meta.url), 'utf8');
  assert.match(core, /PaperDexArenaPanel/);
});

check('persist parse: garbage or wrong label resets to $50 PAPER', () => {
  assert.equal(A.parsePaperArena('junk').bots[0].cashUsd, 50);
  assert.equal(A.parsePaperArena(null).bots.length, 13);
  const a = A.newPaperArena(NOW);
  assert.equal(A.parsePaperArena(JSON.stringify(a)).bots.length, 13);
  const corrupt = JSON.parse(JSON.stringify(a)); corrupt.bots[0].cashUsd = '9999';
  assert.equal(A.parsePaperArena(JSON.stringify(corrupt)).bots[0].cashUsd, 50);
  assert.equal(A.parsePaperArena(JSON.stringify(a).replace('"cashUsd":50', '"cashUsd":1e999')).bots[0].cashUsd, 50);
});

check('stale/missing/NaN/Infinity marks = NO_DATA, exit costs in equity', () => {
  const a = A.newPaperArena(NOW);
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('ETH', 100), NOW);
  const star = a.bots[0];
  assert.ok(A.botEquity(star, live('ETH', 100), NOW) < 49.91); // exit costs deducted
  for (const bad of [{ ETH: { symbol: 'ETH', price: 200, source: 'Coinbase', status: 'STALE', fetchedAt: NOW.getTime() } },
    { ETH: { symbol: 'ETH', price: 200, source: 'Coinbase', status: 'LIVE', fetchedAt: 0 } },
    { ETH: { symbol: 'ETH', price: NaN, source: 'Coinbase', status: 'LIVE', fetchedAt: NOW.getTime() } }, {}])
    assert.equal(A.botEquity(star, bad, NOW), null);
  const row = A.paperLeaderboard(a, {}, NOW).find((r) => r.bot === 'STAR');
  assert.equal(row.rank, null); assert.equal(row.pnlUsd, null); assert.equal(row.status, 'NO_DATA');
  assert.match(A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 },
    { ETH: { symbol: 'ETH', price: Infinity, source: 'Coinbase', status: 'LIVE', fetchedAt: NOW.getTime() } }, NOW).rejectReason, /PRICE_NOT_LIVE/);
  assert.match(A.paperTrade(a, { bot: 'JUDAH', symbol: 'ETH', side: 'PAPER_BUY', usd: NaN, reason: '', expectedMovePct: 99 },
    live('ETH', 100), NOW).rejectReason, /SIZE/);
});
check('anti repeat-click clientId + drawdown marks monotonic', () => {
  const a = A.newPaperArena(NOW);
  const order = { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99, clientId: 'tap-1' };
  const t1 = A.paperTrade(a, order, live('ETH', 100), NOW);
  const t2 = A.paperTrade(a, order, live('ETH', 100), NOW);
  assert.equal(t1.id, t2.id); assert.equal(a.trades.length, 1);
  A.paperLeaderboard(a, live('ETH', 200), NOW); // pure read: no mark
  assert.equal(a.bots[0].peakEquityUsd, 50);
  A.markPaperArena(a, live('ETH', 200), NOW); // equal-cadence mark
  const peak = a.bots[0].peakEquityUsd;
  A.markPaperArena(a, live('ETH', 50), NOW);
  const row = A.paperLeaderboard(a, live('ETH', 50), NOW).find((r) => r.bot === 'STAR');
  assert.ok(peak > 55 && row.maxDrawdownUsd < -5);
  const row2 = A.paperLeaderboard(a, live('ETH', 200), NOW).find((r) => r.bot === 'STAR');
  assert.equal(row2.maxDrawdownUsd, row.maxDrawdownUsd); // recovery does not erase max
});
console.log(`paper-dex-arena: ${n}/${n} passed`);
