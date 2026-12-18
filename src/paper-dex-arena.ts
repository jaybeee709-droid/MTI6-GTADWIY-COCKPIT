/* MTI6 Paper DEX Arena — PAPER ONLY.
 * STAR + 12 Tribes + spawned task-worker seats, $50 PAPER each.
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
  leverage: 0, // banned
  shorting: false, // banned
} as const;

export const PAPER_BOTS = [
  'STAR', 'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
] as const;

export const PAPER_SYMBOLS = ['BTC', 'ETH', 'SOL', 'DOGE', 'XRP', 'LTC', 'ADA'] as const;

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
}

export interface PaperBot {
  name: string;
  kind: 'STAR' | 'TRIBE' | 'WORKER';
  cashUsd: number;
  positions: PaperPosition[];
  peakEquityUsd: number;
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

function newBot(name: string, kind: PaperBot['kind'], now: Date): PaperBot {
  return {
    name, kind, cashUsd: PAPER_START_USD, positions: [],
    peakEquityUsd: PAPER_START_USD, dayKey: dayKey(now),
    dayStartEquityUsd: PAPER_START_USD, paused: false, pauseReason: null,
  };
}

export function newPaperArena(now = new Date()): PaperArena {
  return {
    version: 1, label: 'PAPER', trades: [], workerSeq: 0, tradeSeq: 0,
    bots: PAPER_BOTS.map((n) => newBot(n, n === 'STAR' ? 'STAR' : 'TRIBE', now)),
  };
}

/** Spawn a task-worker PAPER seat with its own $50 PAPER. */
export function spawnPaperWorker(arena: PaperArena, now = new Date()): PaperBot {
  arena.workerSeq += 1;
  const bot = newBot(`WORKER-${arena.workerSeq}`, 'WORKER', now);
  arena.bots.push(bot);
  return bot;
}

export function paperCosts(usd: number) {
  const slippagePct = PAPER_RULES.slippageBasePct
    + (usd / 10) * PAPER_RULES.slippagePer10UsdPct;
  return {
    feeUsd: r2((usd * PAPER_RULES.dexFeePct) / 100),
    slippagePct,
    slippageUsd: r2((usd * slippagePct) / 100),
    gasUsd: PAPER_RULES.gasEstimateUsd,
  };
}

export function botEquity(bot: PaperBot, prices: Record<string, PaperPrice>): number {
  let eq = bot.cashUsd;
  for (const p of bot.positions) {
    const px = prices[p.symbol]?.price;
    eq += px && px > 0 ? p.qty * px : p.costUsd; // unpriced = at cost, never invented
  }
  return r2(eq);
}

function rollDay(bot: PaperBot, prices: Record<string, PaperPrice>, now: Date) {
  if (bot.dayKey !== dayKey(now)) {
    bot.dayKey = dayKey(now);
    bot.dayStartEquityUsd = botEquity(bot, prices);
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
}

/** Validate + apply one PAPER trade. Rejections are logged, never filled. */
export function paperTrade(
  arena: PaperArena, order: PaperOrder,
  prices: Record<string, PaperPrice>, now = new Date(),
): PaperTrade {
  arena.tradeSeq += 1;
  const px = prices[order.symbol];
  const base: PaperTrade = {
    id: `PAPER-${arena.tradeSeq}`, at: now.toISOString(), bot: order.bot,
    symbol: order.symbol, side: order.side, usd: r2(order.usd),
    fillPrice: px?.price ?? 0, priceSource: px?.source ?? 'NONE',
    feeUsd: 0, slippageUsd: 0, gasUsd: 0, netPnlUsd: null,
    reason: order.reason || 'no reason recorded', status: 'PAPER_REJECTED',
  };
  const reject = (why: string): PaperTrade => {
    const t = { ...base, rejectReason: why };
    arena.trades.unshift(t);
    return t;
  };
  const bot = arena.bots.find((b) => b.name === order.bot);
  if (!bot) return reject('UNKNOWN_BOT');
  rollDay(bot, prices, now);
  if (bot.paused) return reject(`BOT_PAUSED:${bot.pauseReason}`);
  if (!px || px.status !== 'LIVE' || !px.price || px.price <= 0)
    return reject(`PRICE_NOT_LIVE:${px?.status ?? 'NO_DATA'}`);
  if (!(order.usd > 0) || order.usd > PAPER_RULES.maxTradeUsd)
    return reject(`SIZE_OVER_MAX_$${PAPER_RULES.maxTradeUsd}`);
  const costs = paperCosts(order.usd);
  if (costs.slippagePct > PAPER_RULES.slippageCapPct) return reject('SLIPPAGE_OVER_CAP');
  const costPct = PAPER_RULES.dexFeePct + costs.slippagePct
    + (costs.gasUsd / order.usd) * 100;
  if (order.expectedMovePct !== undefined
    && order.expectedMovePct < costPct * PAPER_RULES.minEdgeMultiple)
    return reject('EDGE_UNDER_2X_COSTS');

  const pos = bot.positions.find((p) => p.symbol === order.symbol);
  if (order.side === 'PAPER_BUY') {
    const total = order.usd + costs.feeUsd + costs.slippageUsd + costs.gasUsd;
    if (total > bot.cashUsd) return reject('INSUFFICIENT_PAPER_CASH');
    if (!pos && bot.positions.length >= PAPER_RULES.maxOpenPositions)
      return reject('MAX_3_OPEN_POSITIONS');
    if (pos && pos.costUsd + order.usd > PAPER_RULES.maxTokenExposureUsd)
      return reject('TOKEN_EXPOSURE_OVER_$15');
    if (pos && pos.qty * px.price < pos.costUsd) return reject('NO_DOUBLING_DOWN_ON_LOSER');
    bot.cashUsd = r2(bot.cashUsd - total);
    const qty = order.usd / px.price;
    if (pos) { pos.qty += qty; pos.costUsd = r2(pos.costUsd + total); }
    else bot.positions.push({ symbol: order.symbol, qty, costUsd: r2(total) });
  } else {
    if (!pos) return reject('NO_POSITION_TO_SELL_NO_SHORTING');
    const sellUsd = Math.min(order.usd, pos.qty * px.price);
    const frac = sellUsd / (pos.qty * px.price);
    const costBasis = pos.costUsd * frac;
    const proceeds = sellUsd - costs.feeUsd - costs.slippageUsd - costs.gasUsd;
    base.netPnlUsd = r2(proceeds - costBasis);
    base.usd = r2(sellUsd);
    bot.cashUsd = r2(bot.cashUsd + proceeds);
    pos.qty *= 1 - frac;
    pos.costUsd = r2(pos.costUsd - costBasis);
    if (pos.qty <= 1e-12 || pos.costUsd <= 0.005)
      bot.positions = bot.positions.filter((p) => p !== pos);
  }

  const equity = botEquity(bot, prices);
  bot.peakEquityUsd = Math.max(bot.peakEquityUsd, equity);
  if (equity - PAPER_START_USD <= PAPER_RULES.drawdownCapUsd) {
    bot.paused = true; bot.pauseReason = 'DRAWDOWN_CAP_REPORT_DANIEL';
  } else if (equity - bot.dayStartEquityUsd <= PAPER_RULES.dailyLossCapUsd) {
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
export function paperAlerts(bot: PaperBot, prices: Record<string, PaperPrice>): string[] {
  const out: string[] = [];
  for (const p of bot.positions) {
    const px = prices[p.symbol]?.price;
    if (!px || px <= 0 || p.costUsd <= 0) continue;
    const pct = ((p.qty * px - p.costUsd) / p.costUsd) * 100;
    if (pct <= PAPER_RULES.stopLossPct) out.push(`${p.symbol} STOP-LOSS ${pct.toFixed(1)}% PAPER`);
    else if (pct >= PAPER_RULES.takeProfitReviewPct[1]) out.push(`${p.symbol} TAKE-PROFIT REVIEW +${pct.toFixed(1)}% PAPER`);
    else if (pct >= PAPER_RULES.takeProfitReviewPct[0]) out.push(`${p.symbol} TAKE-PROFIT REVIEW +${pct.toFixed(1)}% PAPER`);
  }
  return out;
}

export interface PaperLeaderRow {
  rank: number; bot: string; kind: PaperBot['kind'];
  equityUsd: number; pnlUsd: number; pnlPct: number;
  cashUsd: number; openPositions: number; trades: number;
  wins: number; sells: number; winPct: number | null;
  maxDrawdownUsd: number; paused: boolean; pauseReason: string | null;
}

export function paperLeaderboard(
  arena: PaperArena, prices: Record<string, PaperPrice>,
): PaperLeaderRow[] {
  const rows = arena.bots.map((bot) => {
    const equity = botEquity(bot, prices);
    const mine = arena.trades.filter((t) => t.bot === bot.name && t.status === 'PAPER_FILLED');
    const sells = mine.filter((t) => t.side === 'PAPER_SELL');
    const wins = sells.filter((t) => (t.netPnlUsd ?? 0) > 0).length;
    return {
      rank: 0, bot: bot.name, kind: bot.kind, equityUsd: equity,
      pnlUsd: r2(equity - PAPER_START_USD),
      pnlPct: r2(((equity - PAPER_START_USD) / PAPER_START_USD) * 100),
      cashUsd: bot.cashUsd, openPositions: bot.positions.length,
      trades: mine.length, wins, sells: sells.length,
      winPct: sells.length ? r2((wins / sells.length) * 100) : null,
      maxDrawdownUsd: r2(Math.min(0, equity - bot.peakEquityUsd)),
      paused: bot.paused, pauseReason: bot.pauseReason,
    };
  });
  rows.sort((a, b) => b.pnlUsd - a.pnlUsd || a.bot.localeCompare(b.bot));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}

export function parsePaperArena(raw: string | null): PaperArena {
  if (!raw) return newPaperArena();
  try {
    const a = JSON.parse(raw) as PaperArena;
    if (a.version !== 1 || a.label !== 'PAPER' || !Array.isArray(a.bots)
      || !PAPER_BOTS.every((n) => a.bots.some((b) => b.name === n)))
      return newPaperArena();
    return a;
  } catch { return newPaperArena(); }
}
