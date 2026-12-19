/* Lane16 arena/scorecard fairness P1 (next slice after lane09 P1-1/2/3).
 * PAPER only, fake prices, no network. Covers lane16 audit P2-5 fill
 * surface, P2-7 scorecard integrity, P3 observation-frequency marks. */
import assert from 'node:assert/strict';
import * as A from '../packages/knowledge-data/src/paper-dex-arena.ts';
import { fairScore, rankScores } from '../packages/knowledge-data/src/fair-scorecard.ts';
let n = 0; const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const NOW = new Date('2026-12-19T06:00:00Z');
const live = (s, p, src = 'Coinbase') => ({ [s]: { symbol: s, price: p, source: src, status: 'LIVE', fetchedAt: NOW.getTime() } });
const buy = (a, bot = 'STAR', symbol = 'ETH', usd = 10, extra = {}) =>
  A.paperTrade(a, { bot, symbol, side: 'PAPER_BUY', usd, reason: '', expectedMovePct: 99, ...extra }, live(symbol, 100), NOW);

check('unknown symbol never fills (was: filled, then parse reset season)', () => {
  const a = A.newPaperArena(NOW);
  const t = A.paperTrade(a, { bot: 'STAR', symbol: 'FAKE', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 }, live('FAKE', 1), NOW);
  assert.equal(t.status, 'PAPER_REJECTED'); assert.equal(t.rejectReason, 'UNKNOWN_SYMBOL');
  assert.equal(a.bots[0].cashUsd, 50); assert.equal(a.bots[0].positions.length, 0);
});
check('invented LIVE source / symbol-mismatched price never fills or marks', () => {
  const a = A.newPaperArena(NOW);
  assert.match(A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 },
    live('ETH', 100, 'made-up'), NOW).rejectReason, /PRICE_NOT_LIVE/);
  assert.match(A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '', expectedMovePct: 99 },
    { ETH: { symbol: 'BTC', price: 100, source: 'Coinbase', status: 'LIVE', fetchedAt: NOW.getTime() } }, NOW).rejectReason, /PRICE_NOT_LIVE/);
  buy(a);
  assert.equal(A.botEquity(a.bots[0], live('ETH', 10000, 'made-up'), NOW), null); // fake mark = NO_DATA
  const row = A.paperLeaderboard(a, live('ETH', 10000, 'made-up'), NOW).find((r) => r.bot === 'STAR');
  assert.equal(row.rank, null); assert.equal(row.status, 'NO_DATA');
  for (const src of A.PAPER_PRICE_SOURCES) assert.ok(A.freshPrice(live('ETH', 1, src).ETH, NOW, 'ETH'));
});
check('BUY edge mandatory: omitting expectedMovePct no longer bypasses 2x costs; SELL exempt', () => {
  const a = A.newPaperArena(NOW);
  assert.equal(A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_BUY', usd: 10, reason: '' },
    live('ETH', 100), NOW).rejectReason, 'EDGE_UNDER_2X_COSTS');
  assert.equal(buy(a).status, 'PAPER_FILLED');
  const sell = A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_SELL', usd: 5, reason: '' }, live('ETH', 100), NOW);
  assert.equal(sell.status, 'PAPER_FILLED'); // exit never trapped by edge rule
  assert.equal(a.trades.find((t) => t.side === 'PAPER_BUY').expectedMovePct, 99); // audited in log
});
check('sell costs charged on filled $, not order $; dust sell rejected', () => {
  const a = A.newPaperArena(NOW); buy(a, 'STAR', 'ETH', 1);
  const t = A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_SELL', usd: 10, reason: '' }, live('ETH', 100), NOW);
  assert.equal(t.usd, 1); assert.equal(t.feeUsd, A.paperCosts(1).feeUsd);
  assert.equal(t.slippageUsd, A.paperCosts(1).slippageUsd); assert.equal(t.netPnlUsd, -0.1);
  const b = A.newPaperArena(NOW); buy(b, 'STAR', 'ETH', 10);
  assert.match(A.paperTrade(b, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_SELL', usd: 0.01, reason: '' },
    live('ETH', 100), NOW).rejectReason, /SELL_TOO_SMALL/);
});
check('clientId reused for a different order = conflict, no fill/log; same order idempotent', () => {
  const a = A.newPaperArena(NOW); buy(a, 'STAR', 'ETH', 10, { clientId: 'x' });
  const t = A.paperTrade(a, { bot: 'STAR', symbol: 'BTC', side: 'PAPER_BUY', usd: 5, reason: '', expectedMovePct: 99, clientId: 'x' },
    live('BTC', 100), NOW);
  assert.equal(t.status, 'PAPER_REJECTED'); assert.equal(t.rejectReason, 'CLIENT_ID_CONFLICT');
  assert.equal(a.trades.length, 1); assert.equal(a.bots[0].positions.length, 1);
  assert.equal(buy(a, 'STAR', 'ETH', 10, { clientId: 'x' }).id, 'PAPER-1'); assert.equal(a.trades.length, 1);
});
check('leaderboard is pure; markPaperArena marks all bots on one snapshot', () => {
  const a = A.newPaperArena(NOW); buy(a); buy(a, 'JUDAH');
  A.paperLeaderboard(a, live('ETH', 200), NOW); A.paperLeaderboard(a, live('ETH', 200), NOW);
  assert.equal(a.bots[0].peakEquityUsd, 50); // viewing never moves peak/DD
  A.markPaperArena(a, live('ETH', 200), NOW);
  assert.ok(a.bots[0].peakEquityUsd > 55 && a.bots[1].peakEquityUsd > 55); // same cadence
});
check('parse: fake-source / zero-cost filled log resets; legit season round-trips', () => {
  const a = A.newPaperArena(NOW); buy(a);
  A.paperTrade(a, { bot: 'STAR', symbol: 'ETH', side: 'PAPER_SELL', usd: 10, reason: '' }, live('ETH', 110), NOW);
  assert.equal(A.parsePaperArena(JSON.stringify(a)).trades.length, 2);
  const raw = JSON.parse(JSON.stringify(a));
  raw.trades[1].priceSource = 'made-up'; raw.trades[1].feeUsd = 0; raw.trades[1].gasUsd = 0;
  assert.equal(A.parsePaperArena(JSON.stringify(raw)).trades.length, 0);
});
check('parse: no-trade dayStart/peak tamper resets (daily cap cannot be disabled)', () => {
  const raw = JSON.parse(JSON.stringify(A.newPaperArena(NOW)));
  raw.bots[0].dayStartEquityUsd = 0; raw.bots[0].peakEquityUsd = 999;
  const p = A.parsePaperArena(JSON.stringify(raw));
  assert.equal(p.bots[0].dayStartEquityUsd, 50); assert.equal(p.bots[0].peakEquityUsd, 50);
});
const mk = (name, arena = 'A', extra = {}) => fairScore({ name, arena, grossUsd: 5, feesUsd: 0, gasUsd: 0,
  slippageUsd: 0, peakUsd: 55, troughUsd: 50, decisions: 2, goodDecisions: 1, capitalUsedUsd: 50,
  activitiesCovered: 6, ...extra });
check('scorecard: duplicate name never ranks twice; caller rows unmutated', () => {
  const rows = [mk('STAR'), mk('STAR'), mk('JUDAH')];
  const ranked = rankScores(rows);
  assert.ok(ranked.filter((x) => x.name === 'STAR').every((x) => x.rank === null && x.status === 'NO_DATA'));
  assert.equal(ranked.find((x) => x.name === 'JUDAH').rank, 1);
  assert.ok(rows.every((x) => x.rank === null)); // inputs untouched
});
check('scorecard: bad arena / blank name / invented peak-trough = NO_DATA', () => {
  assert.equal(mk('X', 'C').status, 'NO_DATA');
  assert.equal(mk('  ').status, 'NO_DATA');
  assert.equal(mk('X', 'A', { peakUsd: 10, troughUsd: 10 }).status, 'NO_DATA'); // end equity 55 > peak
  assert.equal(mk('X', 'A', { peakUsd: 60, troughUsd: 56 }).status, 'NO_DATA'); // trough above end 55
  assert.equal(mk('X').status, 'SCORED');
});
console.log(`lane16-fairness-p1: ${n}/${n} passed`);
