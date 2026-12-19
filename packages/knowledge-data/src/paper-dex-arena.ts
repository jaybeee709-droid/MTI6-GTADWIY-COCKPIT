/* MTI6 Paper DEX Arena — PAPER ONLY.
 * STAR + 12 Tribes + spawned task-worker seats, Arena A $50 PAPER, workers B $0.
 * Live prices come from the existing read-only price chain
 * (fetchPrice); fees/slippage/gas are PAPER estimates, always
 * labeled. NO real money, NO signing, NO orders, NO wallet.
 * Financial execution stays DISABLED; this module cannot move
 * funds — it only mutates a local paper ledger.
 * Rules: paper-dex-rules (2026-12-18). Roster source:
 * packages/knowledge-data/src/principal-registry.ts. */

export const PAPER_LABEL = 'PAPER';
export const PAPER_START_USD = 50;
export const PAPER_RULES = {
  startUsd: 50,
  maxTradeUsd: 10, // 20% of bot capital
  maxOpenPositions: 3,
  maxTokenExposureUsd: 15,
  stopLossPct: -8,
  takeProfitReviewPct: [12, 25],
  dailyLossCapUsd: -5, // hit = bot stops for the day
  drawdownCapUsd: -15, // hit = bot paused, report to Daniel
  dexFeePct: 0.3, // PAPER estimate, pool default
  slippageBasePct: 0.1, // PAPER estimate
  slippagePer10UsdPct: 0.02, // PAPER estimate, size impact
  slippageCapPct: 1.5, // reject above
  gasEstimateUsd: 0.05, // PAPER estimate
  minEdgeMultiple: 2, // expected move must beat costs 2x
  priceMaxAgeMs: 120000, // mark/fill freshness, else NO_DATA
  leverage: 0, // banned
  shorting: false, // banned
} as const;

export const PAPER_BOTS = [
  'STAR', 'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
] as const;

export const PAPER_SYMBOLS = ['BTC', 'ETH', 'SOL', 'DOGE', 'XRP', 'LTC', 'ADA'] as const;
/** Only sources the real fetchPrice chain can return (PRICE_CHAIN in
 *  live-data-prices.ts) plus mobile's gated proxy read, whose exact
 *  attestation string is 'CoinGecko via preview proxy'
 *  (mobile/src/data/moneyRadar.ts). An invented source labelled LIVE
 *  never fills or marks — fairness P1 (lane16): symbol/source allowlist. */
export const PAPER_PRICE_SOURCES = [
  'CoinGecko', 'CoinGecko via preview proxy', 'DefiLlama Coins', 'Coinbase', 'CoinPaprika', 'Kraken',
  'OKX', 'KuCoin', 'Binance US', 'CoinLore', 'Bitstamp', 'Bitfinex',
  'Gemini', 'Gate.io', 'MEXC', 'Bitget', 'Blockchain.com',
] as const;

export interface PaperPrice {
  symbol: string;
  price: number | null;
  source: string | null;
  status: string; // LIVE | CACHED | STALE | NO_DATA
  fetchedAt: number | null;
}

export interface PaperPosition {
  symbol: string;
  qty: number;
  costUsd: number; // incl. PAPER fees/slippage/gas paid
}

export interface PaperTrade {
  id: string; // PAPER-ID, never a tx hash
  at: string;
  bot: string;
  symbol: string;
  side: 'PAPER_BUY' | 'PAPER_SELL';
  usd: number;
  fillPrice: number;
  priceSource: string;
  feeUsd: number;
  slippageUsd: number;
  gasUsd: number;
  netPnlUsd: number | null; // sells only, net of all PAPER costs
  reason: string;
  status: 'PAPER_FILLED' | 'PAPER_REJECTED';
  rejectReason?: string;
  arena: 'A' | 'B';
  clientId?: string;
  expectedMovePct?: number; // BUY edge claim, audited in the log
}

export interface PaperBot {
  name: string;
  kind: 'STAR' | 'TRIBE' | 'WORKER';
  arena: 'A' | 'B'; // A=$50 competition; B=worker exhibition, unranked
  parent: string | null;
  startUsd: number;
  cashUsd: number;
  positions: PaperPosition[];
  peakEquityUsd: number;
  troughEquityUsd: number;
  maxDrawdownUsd: number; // <=0, true max peak-to-trough mark
  dayKey: string;
  dayStartEquityUsd: number;
  paused: boolean;
  pauseReason: string | null;
}

export interface PaperArena {
  version: 1;
  label: 'PAPER';
  bots: PaperBot[];
  trades: PaperTrade[];
  workerSeq: number;
  tradeSeq: number;
}

const dayKey = (now: Date) => now.toISOString().slice(0, 10);
const r2 = (n: number) => Math.round(n * 100) / 100;

function newBot(name: string, kind: PaperBot['kind'], now: Date,
  arena: 'A' | 'B' = 'A', parent: string | null = null): PaperBot {
  const start = arena === 'A' ? PAPER_START_USD : 0; // late worker: NO fresh $50
  return {
    name, kind, arena, parent, startUsd: start, cashUsd: start, positions: [],
    peakEquityUsd: start, troughEquityUsd: start, maxDrawdownUsd: 0,
    dayKey: dayKey(now), dayStartEquityUsd: start, paused: false, pauseReason: null,
  };
}

export function newPaperArena(now = new Date()): PaperArena {
  return {
    version: 1, label: 'PAPER', trades: [], workerSeq: 0, tradeSeq: 0,
    bots: PAPER_BOTS.map((n) => newBot(n, n === 'STAR' ? 'STAR' : 'TRIBE', now)),
  };
}

/** Late worker seat: Arena B exhibition, $0, unranked — never a fresh
 *  ranked $50 mid-season. Parent attribution kept for audit. */
export function spawnPaperWorker(arena: PaperArena, now = new Date(),
  parent = 'STAR'): PaperBot {
  arena.workerSeq += 1;
  const bot = newBot(`WORKER-${arena.workerSeq}`, 'WORKER', now, 'B',
    PAPER_BOTS.includes(parent as typeof PAPER_BOTS[number]) ? parent : 'STAR');
  arena.bots.push(bot);
  return bot;
}

export function paperCosts(usd: number) {
  if (!Number.isFinite(usd) || usd < 0) return { feeUsd: 0, slippagePct: 0, slippageUsd: 0, gasUsd: 0 };
  const slippagePct = PAPER_RULES.slippageBasePct
    + (usd / 10) * PAPER_RULES.slippagePer10UsdPct;
  return {
    feeUsd: r2((usd * PAPER_RULES.dexFeePct) / 100),
    slippagePct,
    slippageUsd: r2((usd * slippagePct) / 100),
    gasUsd: PAPER_RULES.gasEstimateUsd,
  };
}

export function freshPrice(px: PaperPrice | undefined, now = new Date(),
  symbol?: string): number | null {
  if (!px || px.status !== 'LIVE' || !Number.isFinite(px.price) || !px.price
    || px.price <= 0 || !Number.isFinite(px.fetchedAt)
    || (symbol !== undefined && px.symbol !== symbol)
    || !PAPER_PRICE_SOURCES.includes(px.source as typeof PAPER_PRICE_SOURCES[number]))
    return null;
  const age = now.getTime() - (px.fetchedAt as number);
  return age >= -5000 && age <= PAPER_RULES.priceMaxAgeMs ? px.price : null;
}
/** Liquidation equity: cash + positions at fresh LIVE mark minus exit
 *  fee/slippage/gas. Stale/missing/NaN mark => null (NO_DATA), never at-cost. */
export function botEquity(bot: PaperBot, prices: Record<string, PaperPrice>,
  now = new Date()): number | null {
  if (!Number.isFinite(bot.cashUsd)) return null;
  let eq = bot.cashUsd;
  for (const p of bot.positions) {
    const px = freshPrice(prices[p.symbol], now, p.symbol);
    if (px === null || !Number.isFinite(p.qty) || p.qty < 0) return null;
    const gross = p.qty * px;
    const exit = paperCosts(gross);
    eq += gross - exit.feeUsd - exit.slippageUsd - (gross > 0 ? exit.gasUsd : 0);
  }
  return Number.isFinite(eq) ? r2(eq) : null;
}
export function exitCostsUsd(bot: PaperBot, prices: Record<string, PaperPrice>,
  now = new Date()): number | null {
  let total = 0;
  for (const p of bot.positions) {
    const px = freshPrice(prices[p.symbol], now, p.symbol);
    if (px === null) return null;
    const c = paperCosts(p.qty * px);
    total += c.feeUsd + c.slippageUsd + (p.qty * px > 0 ? c.gasUsd : 0);
  }
  return r2(total);
}
/** Update peak/trough/true-max-drawdown from a fresh mark. */
export function markBot(bot: PaperBot, prices: Record<string, PaperPrice>,
  now = new Date()): number | null {
  const eq = botEquity(bot, prices, now);
  if (eq === null) return null;
  bot.peakEquityUsd = Math.max(bot.peakEquityUsd, eq);
  bot.troughEquityUsd = Math.min(bot.troughEquityUsd ?? eq, eq);
  bot.maxDrawdownUsd = Math.min(bot.maxDrawdownUsd ?? 0, r2(eq - bot.peakEquityUsd));
  return eq;
}

/** Equal-cadence mark: every bot marked on the SAME price snapshot.
 *  Leaderboard reads are pure (below); peak/trough/max-drawdown only
 *  move here or on a bot's own trade, never because a board was viewed
 *  more often for one bot (lane16 observation-frequency fairness). */
export function markPaperArena(arena: PaperArena,
  prices: Record<string, PaperPrice>, now = new Date()): void {
  for (const bot of arena.bots) markBot(bot, prices, now);
}

function rollDay(bot: PaperBot, prices: Record<string, PaperPrice>, now: Date) {
  if (bot.dayKey !== dayKey(now)) {
    const eq = botEquity(bot, prices, now);
    // NO_DATA mark: do not roll or clear a daily-cap pause on a guess —
    // stale prices at midnight used to unpause with a stale day-start.
    // Cap-paused SELL exit stays allowed once prices are fresh again.
    if (eq === null) return;
    bot.dayKey = dayKey(now);
    bot.dayStartEquityUsd = eq;
    if (bot.pauseReason === 'DAILY_LOSS_CAP') { bot.paused = false; bot.pauseReason = null; }
  }
}

export interface PaperOrder {
  bot: string;
  symbol: string;
  side: 'PAPER_BUY' | 'PAPER_SELL';
  usd: number;
  reason: string;
  expectedMovePct?: number;
  clientId?: string; // idempotency: repeat click returns same trade
}

/** Validate + apply one PAPER trade. Rejections are logged, never filled. */
export function paperTrade(
  arena: PaperArena, order: PaperOrder,
  prices: Record<string, PaperPrice>, now = new Date(),
): PaperTrade {
  if (order.clientId) {
    // Bot-scoped idempotency: another bot reusing a clientId is its own
    // order, never handed the first bot's trade (lane16 P2-4).
    const dup = arena.trades.find((t) => t.bot === order.bot
      && t.clientId === order.clientId);
    if (dup && dup.symbol === order.symbol && dup.side === order.side
      && dup.usd === r2(order.usd)) return dup; // anti repeat-click
    if (dup) return { ...dup, status: 'PAPER_REJECTED',
      rejectReason: 'CLIENT_ID_CONFLICT' }; // key reused for a different
    // order: no fill, no second log row (parse forbids dup clientId)
  }
  arena.tradeSeq += 1;
  const px = prices[order.symbol];
  const owner = arena.bots.find((b) => b.name === order.bot);
  const base: PaperTrade = {
    id: `PAPER-${arena.tradeSeq}`, at: now.toISOString(), bot: order.bot,
    symbol: order.symbol, side: order.side, usd: r2(order.usd),
    expectedMovePct: order.expectedMovePct,
    fillPrice: px?.price ?? 0, priceSource: px?.source ?? 'NONE',
    feeUsd: 0, slippageUsd: 0, gasUsd: 0, netPnlUsd: null,
    reason: order.reason || 'no reason recorded', status: 'PAPER_REJECTED',
    arena: owner?.arena ?? 'A', clientId: order.clientId,
  };
  const reject = (why: string): PaperTrade => {
    const t = { ...base, rejectReason: why };
    arena.trades.unshift(t);
    return t;
  };
  const bot = owner;
  if (!bot) return reject('UNKNOWN_BOT');
  rollDay(bot, prices, now);
  // Cap-paused bots may still PAPER_SELL to exit (de-risk only); every
  // other paused order is rejected. Integrator/Daniel ruling flagged
  // in lane09-arena.md if strict stop-all is preferred.
  const capPause = bot.pauseReason === 'DAILY_LOSS_CAP'
    || bot.pauseReason === 'DRAWDOWN_CAP_REPORT_DANIEL';
  if (bot.paused && !(capPause && order.side === 'PAPER_SELL'))
    return reject(`BOT_PAUSED:${bot.pauseReason}`);
  if (order.side !== 'PAPER_BUY' && order.side !== 'PAPER_SELL') return reject('BAD_SIDE');
  if (!PAPER_SYMBOLS.includes(order.symbol as typeof PAPER_SYMBOLS[number]))
    return reject('UNKNOWN_SYMBOL');
  const livePx = freshPrice(px, now, order.symbol);
  if (livePx === null)
    return reject(`PRICE_NOT_LIVE:${px?.status ?? 'NO_DATA'}:${px?.source ?? 'NONE'}`);
  // P1 (lane16-3): risk caps are checked PRE-trade on a fresh mark, so a
  // price-move breach pauses the bot before its next BUY fills — caps
  // were post-trade only. Unmarkable open position => equity NO_DATA =>
  // BUY fails closed rather than guessing the cap state.
  if (order.side === 'PAPER_BUY') {
    const equity = markBot(bot, prices, now);
    if (equity === null) return reject('RISK_MARK_NO_DATA');
    if (equity - bot.startUsd <= PAPER_RULES.drawdownCapUsd) {
      bot.paused = true; bot.pauseReason = 'DRAWDOWN_CAP_REPORT_DANIEL';
      return reject('BOT_PAUSED:DRAWDOWN_CAP_REPORT_DANIEL');
    }
    if (equity - bot.dayStartEquityUsd <= PAPER_RULES.dailyLossCapUsd) {
      bot.paused = true; bot.pauseReason = 'DAILY_LOSS_CAP';
      return reject('BOT_PAUSED:DAILY_LOSS_CAP');
    }
  }
  const orderUsd = r2(order.usd);
  if (!Number.isFinite(order.usd) || !(orderUsd > 0) || orderUsd > PAPER_RULES.maxTradeUsd)
    return reject(`SIZE_OVER_MAX_$${PAPER_RULES.maxTradeUsd}`);
  base.usd = orderUsd;
  let costs = paperCosts(orderUsd);
  if (costs.slippagePct > PAPER_RULES.slippageCapPct) return reject('SLIPPAGE_OVER_CAP');
  // Edge rule is mandatory on BUY: omitting expectedMovePct used to
  // bypass the 2x-costs rule entirely (lane16 P2-5). SELL is exit /
  // de-risk and stays exempt so a bot is never trapped in a position.
  if (order.side === 'PAPER_BUY') {
    const costPct = PAPER_RULES.dexFeePct + costs.slippagePct
      + (costs.gasUsd / orderUsd) * 100;
    if (!Number.isFinite(order.expectedMovePct)
      || (order.expectedMovePct as number) < costPct * PAPER_RULES.minEdgeMultiple)
      return reject('EDGE_UNDER_2X_COSTS');
  }

  const pos = bot.positions.find((p) => p.symbol === order.symbol);
  if (order.side === 'PAPER_BUY') {
    const total = orderUsd + costs.feeUsd + costs.slippageUsd + costs.gasUsd;
    if (total > bot.cashUsd) return reject('INSUFFICIENT_PAPER_CASH');
    if (!pos && bot.positions.length >= PAPER_RULES.maxOpenPositions)
      return reject('MAX_3_OPEN_POSITIONS');
    if (pos && pos.costUsd + total > PAPER_RULES.maxTokenExposureUsd) // incl. costs, as costUsd is stored
      return reject('TOKEN_EXPOSURE_OVER_$15');
    if (pos && pos.qty * livePx < pos.costUsd) return reject('NO_DOUBLING_DOWN_ON_LOSER');
    bot.cashUsd = r2(bot.cashUsd - total);
    const qty = orderUsd / livePx;
    if (pos) { pos.qty += qty; pos.costUsd = r2(pos.costUsd + total); }
    else bot.positions.push({ symbol: order.symbol, qty, costUsd: r2(total) });
  } else {
    if (!pos) return reject('NO_POSITION_TO_SELL_NO_SHORTING');
    const sellUsd = r2(Math.min(orderUsd, pos.qty * livePx));
    if (!(sellUsd > 0)) return reject('SELL_TOO_SMALL');
    costs = paperCosts(sellUsd); // costs on FILLED $, not order $ (lane16)
    if (sellUsd - costs.feeUsd - costs.slippageUsd - costs.gasUsd < 0)
      return reject('SELL_TOO_SMALL_NET_OF_COSTS');
    const frac = Math.min(1, sellUsd / (pos.qty * livePx)); // r2 must not oversell
    const costBasis = pos.costUsd * frac;
    const proceeds = sellUsd - costs.feeUsd - costs.slippageUsd - costs.gasUsd;
    base.netPnlUsd = r2(proceeds - costBasis);
    base.usd = sellUsd;
    bot.cashUsd = r2(bot.cashUsd + proceeds);
    pos.qty *= 1 - frac;
    pos.costUsd = r2(pos.costUsd - costBasis);
    if (pos.qty <= 1e-12 || pos.costUsd <= 0.005)
      bot.positions = bot.positions.filter((p) => p !== pos);
  }

  // Post-trade cap check only on a real mark: cash alone understates
  // equity while positions are open and would false-pause (NO_DATA).
  const equity = markBot(bot, prices, now);
  if (equity !== null && equity - bot.startUsd <= PAPER_RULES.drawdownCapUsd) {
    bot.paused = true; bot.pauseReason = 'DRAWDOWN_CAP_REPORT_DANIEL';
  } else if (equity !== null && equity - bot.dayStartEquityUsd <= PAPER_RULES.dailyLossCapUsd) {
    bot.paused = true; bot.pauseReason = 'DAILY_LOSS_CAP';
  }
  const t: PaperTrade = {
    ...base, status: 'PAPER_FILLED',
    feeUsd: costs.feeUsd, slippageUsd: costs.slippageUsd, gasUsd: costs.gasUsd,
  };
  arena.trades.unshift(t);
  return t;
}

/** Stop-loss / take-profit-review flags from live marks. PAPER only. */
export function paperAlerts(bot: PaperBot, prices: Record<string, PaperPrice>,
  now = new Date()): string[] {
  const out: string[] = [];
  for (const p of bot.positions) {
    const px = freshPrice(prices[p.symbol], now, p.symbol);
    if (px === null || p.costUsd <= 0) continue; // stale = NO_DATA, no false alert
    const pct = ((p.qty * px - p.costUsd) / p.costUsd) * 100;
    if (pct <= PAPER_RULES.stopLossPct) out.push(`${p.symbol} STOP-LOSS ${pct.toFixed(1)}% PAPER`);
    else if (pct >= PAPER_RULES.takeProfitReviewPct[1]) out.push(`${p.symbol} TAKE-PROFIT REVIEW +${pct.toFixed(1)}% PAPER`);
    else if (pct >= PAPER_RULES.takeProfitReviewPct[0]) out.push(`${p.symbol} TAKE-PROFIT REVIEW +${pct.toFixed(1)}% PAPER`);
  }
  return out;
}

export interface PaperLeaderRow {
  rank: number | null; bot: string; kind: PaperBot['kind'];
  arena: 'A' | 'B'; parent: string | null;
  status: 'SCORED' | 'NO_DATA' | 'ARENA_B';
  equityUsd: number | null; pnlUsd: number | null; pnlPct: number | null;
  exitCostsUsd: number | null;
  cashUsd: number; openPositions: number; trades: number;
  wins: number; sells: number; winPct: number | null;
  maxDrawdownUsd: number; paused: boolean; pauseReason: string | null;
}

/** Fair board: Arena A only ranked, only with >=1 filled trade and a
 *  fresh liquidation mark. NO_DATA / Arena B unranked. Ties share rank. */
export function paperLeaderboard(
  arena: PaperArena, prices: Record<string, PaperPrice>, now = new Date(),
): PaperLeaderRow[] {
  const rows = arena.bots.map((bot) => {
    const equity = botEquity(bot, prices, now); // pure read, no mark mutation
    const mine = arena.trades.filter((t) => t.bot === bot.name && t.status === 'PAPER_FILLED');
    const sells = mine.filter((t) => t.side === 'PAPER_SELL');
    const wins = sells.filter((t) => (t.netPnlUsd ?? 0) > 0).length;
    const scored = bot.arena === 'A' && equity !== null && mine.length > 0;
    return {
      rank: null as number | null, bot: bot.name, kind: bot.kind,
      arena: bot.arena, parent: bot.parent,
      status: (bot.arena === 'B' ? 'ARENA_B' : scored ? 'SCORED' : 'NO_DATA') as PaperLeaderRow['status'],
      equityUsd: equity,
      pnlUsd: equity === null ? null : r2(equity - bot.startUsd),
      pnlPct: equity === null || bot.startUsd <= 0 ? null
        : r2(((equity - bot.startUsd) / bot.startUsd) * 100),
      exitCostsUsd: exitCostsUsd(bot, prices, now),
      cashUsd: bot.cashUsd, openPositions: bot.positions.length,
      trades: mine.length, wins, sells: sells.length,
      winPct: sells.length ? r2((wins / sells.length) * 100) : null,
      maxDrawdownUsd: r2(Math.min(bot.maxDrawdownUsd ?? 0,
        equity === null ? 0 : equity - bot.peakEquityUsd)),
      paused: bot.paused, pauseReason: bot.pauseReason,
    };
  });
  const ranked = rows.filter((x) => x.status === 'SCORED')
    .sort((a, b) => (b.pnlUsd ?? 0) - (a.pnlUsd ?? 0)
      || b.maxDrawdownUsd - a.maxDrawdownUsd || a.bot.localeCompare(b.bot));
  const rest = rows.filter((x) => x.status !== 'SCORED')
    .sort((a, b) => a.bot.localeCompare(b.bot));
  ranked.forEach((x, i) => {
    x.rank = i > 0 && x.pnlUsd === ranked[i - 1].pnlUsd ? ranked[i - 1].rank : i + 1;
  });
  return [...ranked, ...rest];
}

const fin = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
/** Validate + migrate persisted PAPER state. Corrupt/NaN/Infinity/string
 *  numerics, dup names, missing arrays => fresh season, never a crash or
 *  invented balance. Legacy workers (fresh-$50 era) become Arena B.
 *  P1 (lane16-1): persisted balances are NOT trusted — Arena A startUsd
 *  must be exactly $50, Arena B exactly $0, cash/positions must reconcile
 *  against the filled trade log (cash + position cost - realized net PnL
 *  == startUsd; position qty == buys - sells at fill prices), trade ids /
 *  clientIds / seq counters must be collision-free. Any mismatch resets
 *  to a fresh $50 PAPER season instead of ranking a tampered ledger. */
export function parsePaperArena(raw: string | null): PaperArena {
  if (!raw) return newPaperArena();
  try {
    const a = JSON.parse(raw) as PaperArena;
    if (a.version !== 1 || a.label !== 'PAPER' || !Array.isArray(a.bots)
      || !Array.isArray(a.trades) || !fin(a.workerSeq) || !fin(a.tradeSeq)
      || !Number.isInteger(a.workerSeq) || !Number.isInteger(a.tradeSeq)
      || a.workerSeq < 0 || a.tradeSeq < 0
      || !PAPER_BOTS.every((n) => a.bots.some((b) => b?.name === n))) return newPaperArena();
    const names = new Set<string>();
    for (const b of a.bots) {
      const worker = b?.kind === 'WORKER'
        || !PAPER_BOTS.includes(b?.name as typeof PAPER_BOTS[number]);
      const start = worker ? 0 : PAPER_START_USD; // B $0 exhibition, A $50
      if (!b || typeof b.name !== 'string' || names.has(b.name)
        || (worker && !/^WORKER-\d+$/.test(b.name))
        || (!worker && b.kind !== (b.name === 'STAR' ? 'STAR' : 'TRIBE'))
        || !fin(b.cashUsd) || b.cashUsd < 0
        || (b.startUsd !== undefined && b.startUsd !== start)
        || !Array.isArray(b.positions)
        || b.positions.length > PAPER_RULES.maxOpenPositions
        || !fin(b.peakEquityUsd) || b.peakEquityUsd < start
        || !fin(b.dayStartEquityUsd) || b.dayStartEquityUsd < 0
        || typeof b.dayKey !== 'string'
        || (b.troughEquityUsd !== undefined
          && (!fin(b.troughEquityUsd) || b.troughEquityUsd < 0
            || b.troughEquityUsd > start || b.troughEquityUsd > b.peakEquityUsd))
        || (b.maxDrawdownUsd !== undefined
          && (!fin(b.maxDrawdownUsd) || b.maxDrawdownUsd > 0
            || b.maxDrawdownUsd < -b.peakEquityUsd))
        || b.positions.some((x) => !x
          || !PAPER_SYMBOLS.includes(x.symbol as typeof PAPER_SYMBOLS[number])
          || !fin(x.qty) || x.qty <= 0 || !fin(x.costUsd) || x.costUsd <= 0
          || x.costUsd > PAPER_RULES.maxTokenExposureUsd + 1)
        || new Set(b.positions.map((x) => x.symbol)).size !== b.positions.length)
        return newPaperArena();
      names.add(b.name);
      b.kind = worker ? 'WORKER' : b.name === 'STAR' ? 'STAR' : 'TRIBE';
      b.arena = worker ? 'B' : 'A';
      b.parent = typeof b.parent === 'string'
        && PAPER_BOTS.includes(b.parent as typeof PAPER_BOTS[number])
        ? b.parent : worker ? 'STAR' : null;
      b.startUsd = start;
      b.troughEquityUsd = fin(b.troughEquityUsd) ? b.troughEquityUsd : start;
      b.maxDrawdownUsd = fin(b.maxDrawdownUsd) ? b.maxDrawdownUsd : 0;
      b.paused = b.paused === true;
      b.pauseReason = typeof b.pauseReason === 'string' ? b.pauseReason : null;
    }
    if (a.workerSeq < a.bots.filter((b) => b.arena === 'B').length)
      return newPaperArena();
    // Trade log integrity: known bot, unique PAPER id + bot-scoped
    // clientId, seq counter ahead of every id, filled rows inside rules.
    const tradeIds = new Set<string>(); const clientIds = new Set<string>();
    for (const t of a.trades) {
      const seq = typeof t?.id === 'string' ? /^PAPER-(\d+)$/.exec(t.id) : null;
      if (!t || !names.has(t.bot) || !seq || tradeIds.has(t.id)
        || Number(seq[1]) > a.tradeSeq
        || (t.clientId !== undefined
          && (typeof t.clientId !== 'string' || clientIds.has(`${t.bot}|${t.clientId}`)))
        || (t.side !== 'PAPER_BUY' && t.side !== 'PAPER_SELL')
        || (t.status !== 'PAPER_FILLED' && t.status !== 'PAPER_REJECTED')
        || typeof t.symbol !== 'string' || !fin(t.usd) || !fin(t.fillPrice)
        || !fin(t.feeUsd) || t.feeUsd < 0 || !fin(t.slippageUsd) || t.slippageUsd < 0
        || !fin(t.gasUsd) || t.gasUsd < 0
        || (t.netPnlUsd !== null && !fin(t.netPnlUsd))
        || (t.status === 'PAPER_FILLED' && (t.usd <= 0
          || t.usd > PAPER_RULES.maxTradeUsd || t.fillPrice <= 0
          || !PAPER_SYMBOLS.includes(t.symbol as typeof PAPER_SYMBOLS[number])
          || !PAPER_PRICE_SOURCES.includes(t.priceSource as typeof PAPER_PRICE_SOURCES[number])
          || t.feeUsd !== paperCosts(t.usd).feeUsd
          || t.slippageUsd !== paperCosts(t.usd).slippageUsd
          || t.gasUsd !== paperCosts(t.usd).gasUsd
          // Filled BUY must carry its audited edge claim at >=2x costs,
          // as paperTrade requires today; a stripped claim resets.
          || (t.side === 'PAPER_BUY' && (!fin(t.expectedMovePct)
            || (t.expectedMovePct as number) < (PAPER_RULES.dexFeePct
              + paperCosts(t.usd).slippagePct
              + (paperCosts(t.usd).gasUsd / t.usd) * 100) * PAPER_RULES.minEdgeMultiple))
          || (t.expectedMovePct !== undefined
            && (!fin(t.expectedMovePct) || t.expectedMovePct < 0))
          || (t.side === 'PAPER_BUY') !== (t.netPnlUsd === null))))
        return newPaperArena();
      tradeIds.add(t.id);
      if (t.clientId !== undefined) clientIds.add(`${t.bot}|${t.clientId}`);
      t.arena = a.bots.find((b) => b.name === t.bot)?.arena ?? 'A';
    }
    // Reconcile every bot against its filled trades (r2 rounding slack).
    for (const b of a.bots) {
      const mine = a.trades.filter((t) => t.bot === b.name && t.status === 'PAPER_FILLED');
      const realized = mine.reduce((s, t) => s + (t.netPnlUsd ?? 0), 0);
      const held = b.cashUsd + b.positions.reduce((s, p) => s + p.costUsd, 0);
      if (Math.abs(held - realized - b.startUsd) > 0.05 + 0.02 * mine.length)
        return newPaperArena();
      for (const p of b.positions) {
        const legs = mine.filter((t) => t.symbol === p.symbol);
        const qty = legs.reduce((s, t) => s
          + (t.side === 'PAPER_BUY' ? 1 : -1) * (t.usd / t.fillPrice), 0);
        const tol = legs.reduce((s, t) => s + 0.01 / t.fillPrice, 0) + 1e-9;
        if (Math.abs(qty - p.qty) > tol) return newPaperArena();
      }
      // No filled trades => equity never moved: peak/trough/day-start
      // must equal start (dayStart=0 tamper would disable daily cap).
      if (mine.length === 0 && (b.cashUsd !== b.startUsd
        || b.positions.length > 0 || b.peakEquityUsd !== b.startUsd
        || b.troughEquityUsd !== b.startUsd
        || b.dayStartEquityUsd !== b.startUsd || b.maxDrawdownUsd !== 0))
        return newPaperArena();
      // A held symbol with no filled buys is invented inventory.
      if (b.positions.some((p) => !mine.some((t) => t.symbol === p.symbol
        && t.side === 'PAPER_BUY'))) return newPaperArena();
    }
    return a;
  } catch { return newPaperArena(); }
}
