/**
 * trading-orderbook.ts — order-book / market-depth pure logic.
 *
 * Bid/ask levels, spread, mid, depth aggregation buckets, imbalance,
 * wall detection, cumulative depth, and a slippage estimate for a
 * given size. Pure math over a snapshot the caller supplies.
 *
 * Self-contained: no imports, no DOM, no React, no fetching, no
 * storage, no network. The venue feed is a NOT_CONNECTED seam: it
 * returns no snapshot and NO fake levels, ever. Callers own any
 * future governed connection, provenance, and freshness labels.
 *
 * Truth / safety rules baked in:
 *  - OBSERVE / PREPARE ONLY. Depth describes a book at one instant;
 *    it is not a buy/sell instruction and carries NO profit
 *    guarantee. Execution stays DISABLED/gated (see
 *    TRADING_ORDERBOOK_GUARD); canExecute() and
 *    canExecuteTransaction() always return false. Nothing here can
 *    place, sign, or move anything.
 *  - Empty book => NO_DATA with null metrics, never a fabricated 0.
 *    A genuine measured 0 stays 0 (e.g. slippage when a size fills
 *    entirely at the best level, a locked book's spread). NO_DATA,
 *    UNKNOWN, STALE, and 0 are four different states.
 *  - Slippage for a size the visible depth cannot fill => UNKNOWN
 *    (the string, on every slippage field), never 0 and never a
 *    partial-fill average dressed up as the full-size estimate.
 *    Only the honestly-known facts (available quantity, shortfall)
 *    are reported in that case.
 *  - A stale snapshot is REFUSED: analysis returns status STALE
 *    with null metrics instead of presenting old levels as current.
 *    Freshness that cannot be proven (missing timestamp/clock)
 *    reads UNKNOWN and the book is not usable, though the math is
 *    still shown for observation.
 *  - Invalid levels (non-finite, price <= 0, quantity <= 0) are
 *    dropped and counted, never silently repaired. Duplicate
 *    prices merge. A crossed book (best bid > best ask) is flagged
 *    CROSSED and unusable; a locked book (equal) is flagged too.
 *  - Walls and imbalance describe resting size only. A wall can be
 *    pulled or spoofed; neither is a signal and neither predicts
 *    direction or profit.
 */

// ---------------------------------------------------------------------------
// Guard: observe/prepare only, execution disabled, no profit guarantee
// ---------------------------------------------------------------------------

export const TRADING_ORDERBOOK_GUARD = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  /** Depth math never emits an order; a human/bot ruling is separate. */
  emitsBuySellExecutionSignal: false,
  profitGuarantee: false,
  disclaimer:
    'Order-book depth describes resting bids/asks at one instant only. It is not a buy/sell instruction, not a promise of profit, and execution is DISABLED — observe and prepare only.',
} as const;

/** Owner gate: financial execution is disabled by design. */
export function canExecute(): false {
  return false;
}

/** Owner gate (repo-wide name): always false. */
export function canExecuteTransaction(): false {
  return false;
}

export const NO_DATA = 'NO_DATA' as const;
export const UNKNOWN = 'UNKNOWN' as const;
export const NOT_CONNECTED = 'NOT_CONNECTED' as const;

/** Default freshness window for a snapshot, in milliseconds. */
export const DEFAULT_MAX_SNAPSHOT_AGE_MS = 5_000;

// ---------------------------------------------------------------------------
// Venue feed seam: NOT_CONNECTED, no network, no fake levels
// ---------------------------------------------------------------------------

export const ORDER_BOOK_VENUE_FEED = {
  status: NOT_CONNECTED,
  transport: 'NONE',
  networkAccess: false,
  /** The seam never invents levels to look alive. */
  fakeLevels: false,
  execution: 'DISABLED',
  reason:
    'No venue order-book feed is connected. Connecting one is a separate governed ruling; until then every venue/symbol reads NOT_CONNECTED with NO_DATA levels.',
} as const;

export interface VenueOrderBookResult {
  status: typeof NOT_CONNECTED;
  venue: string | null;
  symbol: string | null;
  /** Always null: there is no snapshot until a feed is connected. */
  snapshot: null;
  /** Always empty: no fake levels are ever fabricated. */
  bids: readonly OrderBookLevel[];
  asks: readonly OrderBookLevel[];
  dataState: typeof NO_DATA;
  execution: 'DISABLED';
  canExecute: false;
  reason: string;
}

/**
 * The venue seam. Synchronous and network-free by construction: it
 * cannot fetch, so it honestly reports NOT_CONNECTED for any
 * venue/symbol instead of returning invented depth.
 */
export function getVenueOrderBook(
  venue?: string | null,
  symbol?: string | null,
): VenueOrderBookResult {
  return {
    status: NOT_CONNECTED,
    venue: venue ?? null,
    symbol: symbol ?? null,
    snapshot: null,
    bids: [],
    asks: [],
    dataState: NO_DATA,
    execution: 'DISABLED',
    canExecute: false,
    reason: ORDER_BOOK_VENUE_FEED.reason,
  };
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type OrderBookSide = 'bid' | 'ask';
/** Direction of a hypothetical size whose slippage is estimated. */
export type SlippageSide = 'buy' | 'sell';

export interface OrderBookLevel {
  price: number;
  quantity: number;
  /** Optional resting-order count at this price, if the venue gives it. */
  orderCount?: number;
}

export interface OrderBookSnapshot {
  venue?: string | null;
  symbol?: string | null;
  bids: readonly OrderBookLevel[];
  asks: readonly OrderBookLevel[];
  /** Snapshot time, epoch ms. `timestampMs` is accepted as an alias. */
  asOfMs?: number | null;
  timestampMs?: number | null;
  /** Venue sequence number, carried through untouched if present. */
  sequence?: number | null;
}

export type FreshnessState = 'FRESH' | 'STALE' | 'UNKNOWN';

export interface FreshnessAssessment {
  state: FreshnessState;
  /** now - asOf, or null when it cannot be measured. */
  ageMs: number | null;
  maxAgeMs: number;
  reason: string;
}

export type OrderBookStatus =
  | 'OK'
  | 'NO_DATA'
  | 'ONE_SIDED'
  | 'CROSSED'
  | 'LOCKED'
  | 'STALE';

export interface NormalizedOrderBook {
  status: OrderBookStatus;
  /** True only for a two-sided, uncrossed, provably fresh book. */
  usable: boolean;
  venue: string | null;
  symbol: string | null;
  /** Bids sorted best (highest) first, duplicates merged. */
  bids: OrderBookLevel[];
  /** Asks sorted best (lowest) first, duplicates merged. */
  asks: OrderBookLevel[];
  asOfMs: number | null;
  sequence: number | null;
  freshness: FreshnessAssessment;
  /** Levels dropped as invalid, per side — counted, never repaired. */
  droppedInvalidBids: number;
  droppedInvalidAsks: number;
}

export interface FreshnessOptions {
  /** Caller's clock, epoch ms. Without it freshness is UNKNOWN. */
  nowMs?: number | null;
  maxAgeMs?: number;
  /** Tolerated future timestamp (clock skew), epoch ms. Default 0. */
  maxFutureSkewMs?: number;
}

// ---------------------------------------------------------------------------
// Normalization + freshness
// ---------------------------------------------------------------------------

function isValidLevel(level: OrderBookLevel): boolean {
  return (
    level != null &&
    Number.isFinite(level.price) &&
    level.price > 0 &&
    Number.isFinite(level.quantity) &&
    level.quantity > 0
  );
}

/**
 * Sort one side best-first and merge duplicate prices. Invalid
 * levels are dropped; use normalizeOrderBook to see the drop count.
 */
export function normalizeLevels(
  levels: readonly OrderBookLevel[],
  side: OrderBookSide,
): OrderBookLevel[] {
  const byPrice = new Map<number, OrderBookLevel>();
  for (const level of levels ?? []) {
    if (!isValidLevel(level)) continue;
    const existing = byPrice.get(level.price);
    if (existing) {
      existing.quantity += level.quantity;
      if (Number.isFinite(level.orderCount)) {
        existing.orderCount = (existing.orderCount ?? 0) + (level.orderCount as number);
      }
    } else {
      const copy: OrderBookLevel = { price: level.price, quantity: level.quantity };
      if (Number.isFinite(level.orderCount)) copy.orderCount = level.orderCount;
      byPrice.set(level.price, copy);
    }
  }
  const sorted = [...byPrice.values()];
  sorted.sort((a, b) => (side === 'bid' ? b.price - a.price : a.price - b.price));
  return sorted;
}

function countInvalid(levels: readonly OrderBookLevel[]): number {
  let n = 0;
  for (const level of levels ?? []) if (!isValidLevel(level)) n += 1;
  return n;
}

/** Assess snapshot freshness. Missing proof => UNKNOWN, never FRESH. */
export function assessFreshness(
  snapshot: Pick<OrderBookSnapshot, 'asOfMs' | 'timestampMs'>,
  options: FreshnessOptions = {},
): FreshnessAssessment {
  const maxAgeMs =
    options.maxAgeMs != null && Number.isFinite(options.maxAgeMs) && options.maxAgeMs >= 0
      ? options.maxAgeMs
      : DEFAULT_MAX_SNAPSHOT_AGE_MS;
  const maxFutureSkewMs =
    options.maxFutureSkewMs != null &&
    Number.isFinite(options.maxFutureSkewMs) &&
    options.maxFutureSkewMs >= 0
      ? options.maxFutureSkewMs
      : 0;
  const asOf = snapshot?.asOfMs ?? snapshot?.timestampMs ?? null;
  const now = options.nowMs ?? null;
  if (asOf == null || !Number.isFinite(asOf)) {
    return { state: 'UNKNOWN', ageMs: null, maxAgeMs, reason: 'Snapshot has no usable timestamp; freshness is UNKNOWN.' };
  }
  if (now == null || !Number.isFinite(now)) {
    return { state: 'UNKNOWN', ageMs: null, maxAgeMs, reason: 'No caller clock supplied; freshness is UNKNOWN.' };
  }
  const ageMs = now - asOf;
  if (ageMs < -maxFutureSkewMs) {
    return { state: 'UNKNOWN', ageMs, maxAgeMs, reason: 'Snapshot timestamp is in the future beyond tolerated skew; freshness is UNKNOWN.' };
  }
  if (ageMs > maxAgeMs) {
    return { state: 'STALE', ageMs, maxAgeMs, reason: `Snapshot age ${ageMs}ms exceeds the ${maxAgeMs}ms freshness window.` };
  }
  return { state: 'FRESH', ageMs: Math.max(ageMs, 0), maxAgeMs, reason: 'Snapshot is inside the freshness window.' };
}

/**
 * Normalize a raw snapshot: sort/merge/drop-invalid, classify the
 * book (OK / NO_DATA / ONE_SIDED / CROSSED / LOCKED / STALE), and
 * assess freshness. Levels are retained for diagnosis even when
 * stale, but `usable` is false and analyzeOrderBook refuses them.
 */
export function normalizeOrderBook(
  snapshot: OrderBookSnapshot,
  options: FreshnessOptions = {},
): NormalizedOrderBook {
  const bids = normalizeLevels(snapshot?.bids ?? [], 'bid');
  const asks = normalizeLevels(snapshot?.asks ?? [], 'ask');
  const freshness = assessFreshness(snapshot ?? { bids: [], asks: [] }, options);

  let status: OrderBookStatus;
  if (freshness.state === 'STALE') status = 'STALE';
  else if (bids.length === 0 && asks.length === 0) status = 'NO_DATA';
  else if (bids.length === 0 || asks.length === 0) status = 'ONE_SIDED';
  else if (bids[0].price > asks[0].price) status = 'CROSSED';
  else if (bids[0].price === asks[0].price) status = 'LOCKED';
  else status = 'OK';

  return {
    status,
    usable: status === 'OK' && freshness.state === 'FRESH',
    venue: snapshot?.venue ?? null,
    symbol: snapshot?.symbol ?? null,
    bids,
    asks,
    asOfMs: snapshot?.asOfMs ?? snapshot?.timestampMs ?? null,
    sequence: snapshot?.sequence ?? null,
    freshness,
    droppedInvalidBids: countInvalid(snapshot?.bids ?? []),
    droppedInvalidAsks: countInvalid(snapshot?.asks ?? []),
  };
}

// ---------------------------------------------------------------------------
// Top of book: best bid/ask, spread, mid
// ---------------------------------------------------------------------------

export function bestBid(book: Pick<NormalizedOrderBook, 'bids'>): OrderBookLevel | null {
  return book.bids[0] ?? null;
}

export function bestAsk(book: Pick<NormalizedOrderBook, 'asks'>): OrderBookLevel | null {
  return book.asks[0] ?? null;
}

export interface SpreadQuote {
  /** NO_DATA when either side is empty. */
  state: 'OK' | 'CROSSED' | 'LOCKED' | typeof NO_DATA;
  bestBidPrice: number | null;
  bestAskPrice: number | null;
  /** ask - bid. Negative on a crossed book; 0 is a genuine locked 0. */
  spread: number | null;
  midPrice: number | null;
  /** Spread relative to mid, in basis points / percent. */
  spreadBps: number | null;
  spreadPercent: number | null;
}

/** Spread + mid. One-sided/empty => NO_DATA with nulls, never 0. */
export function spreadAndMid(book: Pick<NormalizedOrderBook, 'bids' | 'asks'>): SpreadQuote {
  const bid = book.bids[0]?.price ?? null;
  const ask = book.asks[0]?.price ?? null;
  if (bid == null || ask == null) {
    return {
      state: NO_DATA,
      bestBidPrice: bid,
      bestAskPrice: ask,
      spread: null,
      midPrice: null,
      spreadBps: null,
      spreadPercent: null,
    };
  }
  const spread = ask - bid;
  const midPrice = (ask + bid) / 2;
  return {
    state: spread < 0 ? 'CROSSED' : spread === 0 ? 'LOCKED' : 'OK',
    bestBidPrice: bid,
    bestAskPrice: ask,
    spread,
    midPrice,
    spreadBps: (spread / midPrice) * 10_000,
    spreadPercent: (spread / midPrice) * 100,
  };
}

// ---------------------------------------------------------------------------
// Cumulative depth + aggregation buckets
// ---------------------------------------------------------------------------

export interface CumulativeLevel extends OrderBookLevel {
  cumulativeQuantity: number;
  /** price * quantity at this level. */
  notional: number;
  cumulativeNotional: number;
}

/** Running totals down one side, best level first. */
export function cumulativeDepth(
  levels: readonly OrderBookLevel[],
  side: OrderBookSide,
): CumulativeLevel[] {
  const normalized = normalizeLevels(levels, side);
  let cumulativeQuantity = 0;
  let cumulativeNotional = 0;
  return normalized.map((level) => {
    const notional = level.price * level.quantity;
    cumulativeQuantity += level.quantity;
    cumulativeNotional += notional;
    return { ...level, cumulativeQuantity, notional, cumulativeNotional };
  });
}

export interface DepthBucket {
  /** Bucket boundary price (bids floor to it, asks ceil to it). */
  bucketPrice: number;
  quantity: number;
  notional: number;
  levelCount: number;
  cumulativeQuantity: number;
  cumulativeNotional: number;
}

function cleanFloat(value: number): number {
  // Kill binary-float dust (0.30000000000000004) without rounding
  // away real precision at ordinary price scales.
  return Math.round(value * 1e10) / 1e10;
}

/**
 * Aggregate one side into fixed-size price buckets. Bids bucket
 * down (floor) and asks bucket up (ceil), so a bucket price never
 * claims a better price than the levels inside it. An invalid
 * bucket size (non-finite / <= 0) yields no buckets.
 */
export function aggregateDepth(
  levels: readonly OrderBookLevel[],
  side: OrderBookSide,
  bucketSize: number,
): DepthBucket[] {
  if (!Number.isFinite(bucketSize) || bucketSize <= 0) return [];
  const normalized = normalizeLevels(levels, side);
  const buckets = new Map<number, DepthBucket>();
  for (const level of normalized) {
    const units = level.price / bucketSize;
    const bucketPrice = cleanFloat(
      (side === 'bid' ? Math.floor(units + 1e-9) : Math.ceil(units - 1e-9)) * bucketSize,
    );
    const existing = buckets.get(bucketPrice);
    if (existing) {
      existing.quantity += level.quantity;
      existing.notional += level.price * level.quantity;
      existing.levelCount += 1;
    } else {
      buckets.set(bucketPrice, {
        bucketPrice,
        quantity: level.quantity,
        notional: level.price * level.quantity,
        levelCount: 1,
        cumulativeQuantity: 0,
        cumulativeNotional: 0,
      });
    }
  }
  const sorted = [...buckets.values()].sort((a, b) =>
    side === 'bid' ? b.bucketPrice - a.bucketPrice : a.bucketPrice - b.bucketPrice,
  );
  let cumulativeQuantity = 0;
  let cumulativeNotional = 0;
  for (const bucket of sorted) {
    cumulativeQuantity += bucket.quantity;
    cumulativeNotional += bucket.notional;
    bucket.cumulativeQuantity = cumulativeQuantity;
    bucket.cumulativeNotional = cumulativeNotional;
  }
  return sorted;
}

export interface DepthWithinBand {
  state: 'OK' | typeof NO_DATA;
  /** Band width from mid, in basis points. */
  bps: number;
  midPrice: number | null;
  bidQuantity: number | null;
  askQuantity: number | null;
  bidNotional: number | null;
  askNotional: number | null;
}

/**
 * Resting quantity/notional within `bps` of mid on each side.
 * No mid (empty/one-sided book) or an invalid band => NO_DATA
 * nulls, never 0: the band itself does not exist.
 */
export function depthWithinBps(
  book: Pick<NormalizedOrderBook, 'bids' | 'asks'>,
  bps: number,
): DepthWithinBand {
  const { midPrice } = spreadAndMid(book);
  if (midPrice == null || !Number.isFinite(bps) || bps < 0) {
    return {
      state: NO_DATA,
      bps,
      midPrice,
      bidQuantity: null,
      askQuantity: null,
      bidNotional: null,
      askNotional: null,
    };
  }
  const band = (midPrice * bps) / 10_000;
  const sum = (levels: OrderBookLevel[], inside: (price: number) => boolean) => {
    let quantity = 0;
    let notional = 0;
    for (const level of levels) {
      if (!inside(level.price)) continue;
      quantity += level.quantity;
      notional += level.price * level.quantity;
    }
    return { quantity, notional };
  };
  const bids = sum(book.bids, (price) => price >= midPrice - band);
  const asks = sum(book.asks, (price) => price <= midPrice + band);
  return {
    state: 'OK',
    bps,
    midPrice,
    bidQuantity: bids.quantity,
    askQuantity: asks.quantity,
    bidNotional: bids.notional,
    askNotional: asks.notional,
  };
}

// ---------------------------------------------------------------------------
// Imbalance
// ---------------------------------------------------------------------------

export interface ImbalanceQuote {
  state: 'OK' | 'ONE_SIDED' | typeof NO_DATA;
  /** Levels per side included (all of them when depthLevels omitted). */
  depthLevels: number | null;
  bidQuantity: number | null;
  askQuantity: number | null;
  /**
   * (bid - ask) / (bid + ask), in [-1, 1]. Positive = more bid
   * size. Null on an empty book — never a fabricated neutral 0.
   */
  imbalance: number | null;
  /** bid / (bid + ask), in [0, 1]. */
  bidShare: number | null;
}

/** Bid-vs-ask size imbalance over the top `depthLevels` per side. */
export function orderBookImbalance(
  book: Pick<NormalizedOrderBook, 'bids' | 'asks'>,
  depthLevels?: number,
): ImbalanceQuote {
  const limit =
    depthLevels != null && Number.isFinite(depthLevels) && depthLevels > 0
      ? Math.floor(depthLevels)
      : null;
  const take = (levels: OrderBookLevel[]) => (limit == null ? levels : levels.slice(0, limit));
  const bidQuantity = take(book.bids).reduce((sum, l) => sum + l.quantity, 0);
  const askQuantity = take(book.asks).reduce((sum, l) => sum + l.quantity, 0);
  const total = bidQuantity + askQuantity;
  if (total <= 0) {
    return {
      state: NO_DATA,
      depthLevels: limit,
      bidQuantity: null,
      askQuantity: null,
      imbalance: null,
      bidShare: null,
    };
  }
  return {
    state: bidQuantity === 0 || askQuantity === 0 ? 'ONE_SIDED' : 'OK',
    depthLevels: limit,
    bidQuantity,
    askQuantity,
    imbalance: (bidQuantity - askQuantity) / total,
    bidShare: bidQuantity / total,
  };
}

// ---------------------------------------------------------------------------
// Wall detection
// ---------------------------------------------------------------------------

export interface WallOptions {
  /** A level must be at least this multiple of the median level. Default 3. */
  multipleOfMedian?: number;
  /** ...and at least this share of its side's total depth. Default 0.1. */
  minShareOfDepth?: number;
  /** Optional absolute floor on quantity. */
  minQuantity?: number;
}

export interface DetectedWall {
  side: OrderBookSide;
  price: number;
  quantity: number;
  notional: number;
  /** quantity / median level quantity on that side. */
  multipleOfMedian: number;
  /** quantity / total quantity on that side, in [0, 1]. */
  shareOfDepth: number;
}

export interface WallReport {
  /** NO_DATA when neither side has enough levels to judge a median. */
  state: 'OK' | typeof NO_DATA;
  walls: DetectedWall[];
  bidMedianQuantity: number | null;
  askMedianQuantity: number | null;
  note: string;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function wallsOnSide(
  levels: OrderBookLevel[],
  side: OrderBookSide,
  multipleOfMedian: number,
  minShareOfDepth: number,
  minQuantity: number,
): { walls: DetectedWall[]; medianQuantity: number | null } {
  // Fewer than 3 levels: no honest median baseline, no wall call.
  if (levels.length < 3) return { walls: [], medianQuantity: null };
  const medianQuantity = median(levels.map((l) => l.quantity));
  const total = levels.reduce((sum, l) => sum + l.quantity, 0);
  if (medianQuantity == null || medianQuantity <= 0 || total <= 0) {
    return { walls: [], medianQuantity };
  }
  const walls: DetectedWall[] = [];
  for (const level of levels) {
    const multiple = level.quantity / medianQuantity;
    const share = level.quantity / total;
    if (multiple >= multipleOfMedian && share >= minShareOfDepth && level.quantity >= minQuantity) {
      walls.push({
        side,
        price: level.price,
        quantity: level.quantity,
        notional: level.price * level.quantity,
        multipleOfMedian: multiple,
        shareOfDepth: share,
      });
    }
  }
  walls.sort((a, b) => b.quantity - a.quantity);
  return { walls, medianQuantity };
}

/**
 * Detect outsized resting levels ("walls") on each side: at least
 * `multipleOfMedian`x the side's median level AND at least
 * `minShareOfDepth` of the side's depth. Descriptive only — a wall
 * can be pulled or spoofed and predicts nothing.
 */
export function detectWalls(
  book: Pick<NormalizedOrderBook, 'bids' | 'asks'>,
  options: WallOptions = {},
): WallReport {
  const multipleOfMedian =
    options.multipleOfMedian != null && Number.isFinite(options.multipleOfMedian) && options.multipleOfMedian > 0
      ? options.multipleOfMedian
      : 3;
  const minShareOfDepth =
    options.minShareOfDepth != null && Number.isFinite(options.minShareOfDepth) && options.minShareOfDepth >= 0
      ? options.minShareOfDepth
      : 0.1;
  const minQuantity =
    options.minQuantity != null && Number.isFinite(options.minQuantity) && options.minQuantity > 0
      ? options.minQuantity
      : 0;
  const bids = wallsOnSide(book.bids, 'bid', multipleOfMedian, minShareOfDepth, minQuantity);
  const asks = wallsOnSide(book.asks, 'ask', multipleOfMedian, minShareOfDepth, minQuantity);
  const judged = bids.medianQuantity != null || asks.medianQuantity != null;
  return {
    state: judged ? 'OK' : NO_DATA,
    walls: [...bids.walls, ...asks.walls],
    bidMedianQuantity: bids.medianQuantity,
    askMedianQuantity: asks.medianQuantity,
    note: 'A wall is outsized resting size only. It can be pulled or spoofed, is not a signal, and guarantees no direction or profit.',
  };
}

// ---------------------------------------------------------------------------
// Slippage estimate for a size
// ---------------------------------------------------------------------------

export type SlippageState =
  | 'OK'
  | typeof UNKNOWN
  | typeof NO_DATA
  | 'STALE'
  | 'INVALID';

export interface SlippageEstimate {
  state: SlippageState;
  side: SlippageSide;
  requestedQuantity: number;
  /** Visible quantity on the side the size would consume. */
  availableQuantity: number;
  /** requested - available when depth is insufficient, else 0. */
  shortfallQuantity: number;
  fullyFillable: boolean;
  /** Best price on the consumed side; null when that side is empty. */
  referencePrice: number | null;
  /**
   * Volume-weighted average price for the FULL size, or UNKNOWN
   * when visible depth cannot fill it. Never a partial average.
   */
  averagePrice: number | typeof UNKNOWN;
  /** Worst (last) level price the full size would reach, or UNKNOWN. */
  worstPrice: number | typeof UNKNOWN;
  totalNotional: number | typeof UNKNOWN;
  /** Adverse move from reference to average, >= 0, or UNKNOWN. */
  slippageAbsolute: number | typeof UNKNOWN;
  slippageBps: number | typeof UNKNOWN;
  slippagePercent: number | typeof UNKNOWN;
  levelsConsumed: number | typeof UNKNOWN;
  execution: 'DISABLED';
  canExecute: false;
  note: string;
}

function unknownSlippage(
  state: SlippageState,
  side: SlippageSide,
  requestedQuantity: number,
  availableQuantity: number,
  referencePrice: number | null,
  note: string,
): SlippageEstimate {
  return {
    state,
    side,
    requestedQuantity,
    availableQuantity,
    shortfallQuantity: Math.max(requestedQuantity - availableQuantity, 0),
    fullyFillable: false,
    referencePrice,
    averagePrice: UNKNOWN,
    worstPrice: UNKNOWN,
    totalNotional: UNKNOWN,
    slippageAbsolute: UNKNOWN,
    slippageBps: UNKNOWN,
    slippagePercent: UNKNOWN,
    levelsConsumed: UNKNOWN,
    execution: 'DISABLED',
    canExecute: false,
    note,
  };
}

/**
 * Estimate slippage for a hypothetical size by walking the book:
 * a buy consumes asks best-first, a sell consumes bids best-first.
 * If visible depth cannot fill the full size the estimate is
 * UNKNOWN on every slippage field — never 0, never extrapolated
 * past the last visible level. This prepares an estimate only;
 * execution is DISABLED and nothing is placed.
 *
 * Pass a normalized book (freshness enforced: STALE is refused)
 * or a raw snapshot plus freshness options.
 */
export function estimateSlippage(
  book: NormalizedOrderBook | OrderBookSnapshot,
  side: SlippageSide,
  quantity: number,
  options: FreshnessOptions = {},
): SlippageEstimate {
  const normalized: NormalizedOrderBook =
    'status' in book && 'freshness' in book
      ? (book as NormalizedOrderBook)
      : normalizeOrderBook(book as OrderBookSnapshot, options);
  const levels = side === 'buy' ? normalized.asks : normalized.bids;
  const availableQuantity = levels.reduce((sum, l) => sum + l.quantity, 0);
  const referencePrice = levels[0]?.price ?? null;

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return unknownSlippage(
      'INVALID', side, quantity, availableQuantity, referencePrice,
      'Requested quantity must be a positive finite number; slippage is UNKNOWN.',
    );
  }
  if (normalized.freshness.state === 'STALE' || normalized.status === 'STALE') {
    return unknownSlippage(
      'STALE', side, quantity, availableQuantity, referencePrice,
      'Snapshot is stale and refused; slippage is UNKNOWN, never estimated from old levels.',
    );
  }
  if (levels.length === 0) {
    return unknownSlippage(
      NO_DATA, side, quantity, 0, null,
      `No visible ${side === 'buy' ? 'ask' : 'bid'} depth (NO_DATA); slippage is UNKNOWN, never 0.`,
    );
  }
  if (availableQuantity < quantity) {
    return unknownSlippage(
      UNKNOWN, side, quantity, availableQuantity, referencePrice,
      'Visible depth cannot fill the full size; slippage beyond the last level is UNKNOWN, never 0 and never extrapolated.',
    );
  }

  let remaining = quantity;
  let totalNotional = 0;
  let worstPrice = referencePrice as number;
  let levelsConsumed = 0;
  for (const level of levels) {
    if (remaining <= 0) break;
    const taken = Math.min(level.quantity, remaining);
    totalNotional += taken * level.price;
    remaining -= taken;
    worstPrice = level.price;
    levelsConsumed += 1;
  }
  const averagePrice = totalNotional / quantity;
  const reference = referencePrice as number;
  const slippageAbsolute =
    side === 'buy' ? averagePrice - reference : reference - averagePrice;
  return {
    state: 'OK',
    side,
    requestedQuantity: quantity,
    availableQuantity,
    shortfallQuantity: 0,
    fullyFillable: true,
    referencePrice: reference,
    averagePrice,
    worstPrice,
    totalNotional,
    slippageAbsolute,
    slippageBps: (slippageAbsolute / reference) * 10_000,
    slippagePercent: (slippageAbsolute / reference) * 100,
    levelsConsumed,
    execution: 'DISABLED',
    canExecute: false,
    note: 'Estimate from visible depth only, before fees. It is not an execution, not a fill promise, and guarantees no profit.',
  };
}

// ---------------------------------------------------------------------------
// Full analysis
// ---------------------------------------------------------------------------

export interface AnalyzeOptions extends FreshnessOptions {
  /** Levels per side for imbalance. Default: all levels. */
  depthLevels?: number;
  /** When set (> 0), include aggregation buckets at this size. */
  bucketSize?: number;
  wallOptions?: WallOptions;
  /** Bands (bps from mid) to total depth within. Default [10, 50, 100]. */
  depthBandsBps?: readonly number[];
}

export interface OrderBookAnalysis {
  status: OrderBookStatus;
  usable: boolean;
  venue: string | null;
  symbol: string | null;
  asOfMs: number | null;
  freshness: FreshnessAssessment;
  bidLevelCount: number;
  askLevelCount: number;
  droppedInvalidBids: number;
  droppedInvalidAsks: number;
  /** Null metrics when refused (STALE) or NO_DATA — never fake 0. */
  quote: SpreadQuote;
  totalBidQuantity: number | null;
  totalAskQuantity: number | null;
  totalBidNotional: number | null;
  totalAskNotional: number | null;
  imbalance: ImbalanceQuote;
  cumulativeBids: CumulativeLevel[];
  cumulativeAsks: CumulativeLevel[];
  bidBuckets: DepthBucket[];
  askBuckets: DepthBucket[];
  depthBands: DepthWithinBand[];
  walls: WallReport;
  execution: 'DISABLED';
  canExecute: false;
  profitGuarantee: false;
}

const NO_DATA_QUOTE: SpreadQuote = {
  state: NO_DATA,
  bestBidPrice: null,
  bestAskPrice: null,
  spread: null,
  midPrice: null,
  spreadBps: null,
  spreadPercent: null,
};

const NO_DATA_IMBALANCE: ImbalanceQuote = {
  state: NO_DATA,
  depthLevels: null,
  bidQuantity: null,
  askQuantity: null,
  imbalance: null,
  bidShare: null,
};

/**
 * Analyze a snapshot end to end. A stale snapshot is REFUSED:
 * status STALE, null metrics, empty depth series — old levels are
 * never presented as current. An empty book reads NO_DATA the
 * same way. Freshness UNKNOWN still shows the math for observation
 * but `usable` stays false.
 */
export function analyzeOrderBook(
  snapshot: OrderBookSnapshot,
  options: AnalyzeOptions = {},
): OrderBookAnalysis {
  const book = normalizeOrderBook(snapshot, options);
  const base = {
    status: book.status,
    usable: book.usable,
    venue: book.venue,
    symbol: book.symbol,
    asOfMs: book.asOfMs,
    freshness: book.freshness,
    bidLevelCount: book.bids.length,
    askLevelCount: book.asks.length,
    droppedInvalidBids: book.droppedInvalidBids,
    droppedInvalidAsks: book.droppedInvalidAsks,
    execution: 'DISABLED' as const,
    canExecute: false as const,
    profitGuarantee: false as const,
  };

  if (book.status === 'STALE' || book.status === 'NO_DATA') {
    return {
      ...base,
      quote: NO_DATA_QUOTE,
      totalBidQuantity: null,
      totalAskQuantity: null,
      totalBidNotional: null,
      totalAskNotional: null,
      imbalance: NO_DATA_IMBALANCE,
      cumulativeBids: [],
      cumulativeAsks: [],
      bidBuckets: [],
      askBuckets: [],
      depthBands: [],
      walls: {
        state: NO_DATA,
        walls: [],
        bidMedianQuantity: null,
        askMedianQuantity: null,
        note: book.status === 'STALE'
          ? 'Stale snapshot refused; no wall call is made from old levels.'
          : 'Empty book (NO_DATA); no wall call is possible.',
      },
    };
  }

  const total = (levels: OrderBookLevel[]) => ({
    quantity: levels.reduce((sum, l) => sum + l.quantity, 0),
    notional: levels.reduce((sum, l) => sum + l.price * l.quantity, 0),
  });
  const bidTotals = total(book.bids);
  const askTotals = total(book.asks);
  const bands = options.depthBandsBps ?? [10, 50, 100];

  return {
    ...base,
    quote: spreadAndMid(book),
    totalBidQuantity: bidTotals.quantity,
    totalAskQuantity: askTotals.quantity,
    totalBidNotional: bidTotals.notional,
    totalAskNotional: askTotals.notional,
    imbalance: orderBookImbalance(book, options.depthLevels),
    cumulativeBids: cumulativeDepth(book.bids, 'bid'),
    cumulativeAsks: cumulativeDepth(book.asks, 'ask'),
    bidBuckets:
      options.bucketSize != null ? aggregateDepth(book.bids, 'bid', options.bucketSize) : [],
    askBuckets:
      options.bucketSize != null ? aggregateDepth(book.asks, 'ask', options.bucketSize) : [],
    depthBands: bands.map((bps) => depthWithinBps(book, bps)),
    walls: detectWalls(book, options.wallOptions),
  };
}
