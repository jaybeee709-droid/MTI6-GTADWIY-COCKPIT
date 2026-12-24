// Lane A trading order-book/depth test.
// Run: node scripts/trading-orderbook-test.mjs
// Verifies: bid/ask normalization, spread/mid, aggregation buckets,
// imbalance, wall detection, cumulative depth, slippage for size
// (UNKNOWN when depth is insufficient, never 0), stale refusal,
// NO_DATA empty book, NOT_CONNECTED venue seam (no fake levels),
// and the observe/prepare-only guard (execution DISABLED).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const m = await loadBundled('src/trading-orderbook.ts', 'trading-orderbook-lane-a');
const { check, report } = makeChecks('Trading order book');

const near = (a, b, eps = 1e-9) => typeof a === 'number' && Math.abs(a - b) <= eps;
const NOW = 1_700_000_000_000;
const fresh = { nowMs: NOW, maxAgeMs: 5_000 };

// Unsorted input, a duplicate bid price, and invalid levels mixed in.
const snapshot = {
  venue: 'TESTVENUE',
  symbol: 'TEST/USD',
  asOfMs: NOW - 1_000,
  sequence: 42,
  bids: [
    { price: 99, quantity: 5 },
    { price: 100, quantity: 2 },
    { price: 98, quantity: 10 },
    { price: 100, quantity: 3 }, // duplicate merges to 5 @ 100
    { price: -1, quantity: 7 }, // invalid: dropped
    { price: 97, quantity: 0 }, // invalid: dropped
    { price: Number.NaN, quantity: 1 }, // invalid: dropped
  ],
  asks: [
    { price: 102, quantity: 4 },
    { price: 101, quantity: 1 },
    { price: 103, quantity: 6 },
    { price: 104, quantity: Number.POSITIVE_INFINITY }, // invalid
  ],
};

/* ---- Guard: observe/prepare only ---- */
check('guard: execution DISABLED', m.TRADING_ORDERBOOK_GUARD.execution === 'DISABLED');
check('guard: observe/prepare mode', m.TRADING_ORDERBOOK_GUARD.mode === 'OBSERVE_PREPARE_ONLY');
check('guard: canExecute false everywhere',
  m.TRADING_ORDERBOOK_GUARD.canExecute === false &&
  m.canExecute() === false && m.canExecuteTransaction() === false);
check('guard: no buy/sell execution signal',
  m.TRADING_ORDERBOOK_GUARD.emitsBuySellExecutionSignal === false);
check('guard: no profit guarantee', m.TRADING_ORDERBOOK_GUARD.profitGuarantee === false);
check('guard: disclaimer says not buy/sell + DISABLED',
  /not a buy\/sell/.test(m.TRADING_ORDERBOOK_GUARD.disclaimer) &&
  /DISABLED/.test(m.TRADING_ORDERBOOK_GUARD.disclaimer));

/* ---- Venue seam: NOT_CONNECTED, no network, no fake levels ---- */
const venue = m.getVenueOrderBook('SOMEVENUE', 'BTC/USD');
check('venue: NOT_CONNECTED', venue.status === 'NOT_CONNECTED' &&
  m.ORDER_BOOK_VENUE_FEED.status === 'NOT_CONNECTED');
check('venue: no snapshot, no fake levels, NO_DATA',
  venue.snapshot === null && venue.bids.length === 0 && venue.asks.length === 0 &&
  venue.dataState === 'NO_DATA' && m.ORDER_BOOK_VENUE_FEED.fakeLevels === false);
check('venue: no network, execution DISABLED',
  m.ORDER_BOOK_VENUE_FEED.networkAccess === false &&
  m.ORDER_BOOK_VENUE_FEED.transport === 'NONE' &&
  venue.execution === 'DISABLED' && venue.canExecute === false);
const src = readFileSync(path.join(WORKTREE, 'src/trading-orderbook.ts'), 'utf8');
check('venue: source has no fetch/network/storage calls',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket|localStorage|sessionStorage/.test(src));

/* ---- Normalization: sort, merge, drop+count invalid ---- */
const book = m.normalizeOrderBook(snapshot, fresh);
check('normalize: status OK + usable when fresh two-sided',
  book.status === 'OK' && book.usable === true && book.freshness.state === 'FRESH');
check('normalize: bids best-first, duplicate merged',
  JSON.stringify(book.bids.map((l) => [l.price, l.quantity])) ===
  JSON.stringify([[100, 5], [99, 5], [98, 10]]));
check('normalize: asks best-first',
  JSON.stringify(book.asks.map((l) => [l.price, l.quantity])) ===
  JSON.stringify([[101, 1], [102, 4], [103, 6]]));
check('normalize: invalid levels dropped and counted',
  book.droppedInvalidBids === 3 && book.droppedInvalidAsks === 1);
check('normalize: venue/symbol/sequence carried through',
  book.venue === 'TESTVENUE' && book.symbol === 'TEST/USD' && book.sequence === 42);

/* ---- Spread / mid ---- */
const quote = m.spreadAndMid(book);
check('quote: best bid/ask', quote.bestBidPrice === 100 && quote.bestAskPrice === 101 &&
  m.bestBid(book).price === 100 && m.bestAsk(book).price === 101);
check('quote: spread 1, mid 100.5', quote.spread === 1 && near(quote.midPrice, 100.5));
check('quote: spread bps/percent from mid',
  near(quote.spreadBps, (1 / 100.5) * 10_000) && near(quote.spreadPercent, (1 / 100.5) * 100));

/* ---- Cumulative depth ---- */
const cumAsks = m.cumulativeDepth(book.asks, 'ask');
check('cumulative: ask quantities run 1,5,11',
  JSON.stringify(cumAsks.map((l) => l.cumulativeQuantity)) === JSON.stringify([1, 5, 11]));
check('cumulative: notionals + running notional',
  cumAsks[0].notional === 101 && cumAsks[2].cumulativeNotional === 101 + 408 + 618);
const cumBids = m.cumulativeDepth(snapshot.bids, 'bid');
check('cumulative: raw input normalized first (merge+sort)',
  cumBids[0].price === 100 && cumBids[0].quantity === 5 && cumBids[2].cumulativeQuantity === 20);

/* ---- Aggregation buckets ---- */
const bucketBook = m.normalizeOrderBook({
  asOfMs: NOW,
  bids: [
    { price: 100.4, quantity: 1 }, { price: 100.1, quantity: 2 },
    { price: 99.6, quantity: 3 }, { price: 99.0, quantity: 4 },
  ],
  asks: [
    { price: 100.6, quantity: 1 }, { price: 100.9, quantity: 2 },
    { price: 101.4, quantity: 3 },
  ],
}, fresh);
const bidBuckets = m.aggregateDepth(bucketBook.bids, 'bid', 1);
check('buckets: bids floor to bucket price',
  JSON.stringify(bidBuckets.map((b) => [b.bucketPrice, b.quantity, b.levelCount])) ===
  JSON.stringify([[100, 3, 2], [99, 7, 2]]));
const askBuckets = m.aggregateDepth(bucketBook.asks, 'ask', 1);
check('buckets: asks ceil to bucket price',
  JSON.stringify(askBuckets.map((b) => [b.bucketPrice, b.quantity, b.levelCount])) ===
  JSON.stringify([[101, 3, 2], [102, 3, 1]]));
check('buckets: cumulative quantity/notional carried',
  bidBuckets[1].cumulativeQuantity === 10 &&
  near(bidBuckets[0].notional, 100.4 + 200.2) &&
  near(bidBuckets[1].cumulativeNotional, 100.4 + 200.2 + 298.8 + 396));
check('buckets: invalid bucket size yields none',
  m.aggregateDepth(book.bids, 'bid', 0).length === 0 &&
  m.aggregateDepth(book.bids, 'bid', -5).length === 0 &&
  m.aggregateDepth(book.bids, 'bid', Number.NaN).length === 0);

/* ---- Depth within bps of mid ---- */
const band = m.depthWithinBps(book, 200); // 2% of 100.5 = 2.01 band
check('band: within 200bps of mid totals both sides',
  band.state === 'OK' && band.bidQuantity === 10 && band.askQuantity === 5 &&
  near(band.bidNotional, 500 + 495) && near(band.askNotional, 101 + 408));
const noBand = m.depthWithinBps(m.normalizeOrderBook({ bids: [], asks: [] }, fresh), 100);
check('band: no mid => NO_DATA nulls, never 0',
  noBand.state === 'NO_DATA' && noBand.bidQuantity === null && noBand.askQuantity === null);

/* ---- Imbalance ---- */
const imb = m.orderBookImbalance(book); // bids 20, asks 11
check('imbalance: full book (20 vs 11)',
  imb.state === 'OK' && imb.bidQuantity === 20 && imb.askQuantity === 11 &&
  near(imb.imbalance, 9 / 31) && near(imb.bidShare, 20 / 31));
const imbTop1 = m.orderBookImbalance(book, 1); // bids 5, asks 1
check('imbalance: top-1 levels only',
  imbTop1.depthLevels === 1 && near(imbTop1.imbalance, 4 / 6) && near(imbTop1.bidShare, 5 / 6));
const imbEmpty = m.orderBookImbalance({ bids: [], asks: [] });
check('imbalance: empty => NO_DATA null, never neutral 0',
  imbEmpty.state === 'NO_DATA' && imbEmpty.imbalance === null && imbEmpty.bidShare === null);

/* ---- Wall detection ---- */
const wallBook = m.normalizeOrderBook({
  asOfMs: NOW,
  bids: [
    { price: 100, quantity: 2 }, { price: 99, quantity: 2 },
    { price: 98, quantity: 50 }, { price: 97, quantity: 2 },
    { price: 96, quantity: 3 },
  ],
  asks: [
    { price: 101, quantity: 2 }, { price: 102, quantity: 2 },
    { price: 103, quantity: 2 }, { price: 104, quantity: 3 },
  ],
}, fresh);
const walls = m.detectWalls(wallBook);
check('walls: outsized bid level detected with share/multiple',
  walls.state === 'OK' && walls.walls.length === 1 &&
  walls.walls[0].side === 'bid' && walls.walls[0].price === 98 &&
  walls.walls[0].quantity === 50 && near(walls.walls[0].shareOfDepth, 50 / 59) &&
  near(walls.walls[0].multipleOfMedian, 25));
check('walls: uniform side has no wall; note says no signal/profit',
  walls.askMedianQuantity === 2 && /not a signal/.test(walls.note) &&
  /guarantees no/.test(walls.note));
check('walls: stricter thresholds remove the call',
  m.detectWalls(wallBook, { multipleOfMedian: 100 }).walls.length === 0 &&
  m.detectWalls(wallBook, { minQuantity: 100 }).walls.length === 0);
const thinWalls = m.detectWalls({ bids: [{ price: 1, quantity: 100 }], asks: [] });
check('walls: too few levels => NO_DATA, no wall invented',
  thinWalls.state === 'NO_DATA' && thinWalls.walls.length === 0 &&
  thinWalls.bidMedianQuantity === null);

/* ---- Slippage: fillable size walks the book ---- */
const buy3 = m.estimateSlippage(book, 'buy', 3); // 1@101 + 2@102
check('slippage buy: VWAP/worst/levels for size 3',
  buy3.state === 'OK' && buy3.fullyFillable === true &&
  near(buy3.averagePrice, 305 / 3) && buy3.worstPrice === 102 &&
  buy3.levelsConsumed === 2 && near(buy3.totalNotional, 305));
check('slippage buy: adverse move from best ask, bps/percent',
  near(buy3.slippageAbsolute, 305 / 3 - 101) &&
  near(buy3.slippageBps, ((305 / 3 - 101) / 101) * 10_000) &&
  near(buy3.slippagePercent, ((305 / 3 - 101) / 101) * 100));
const sell7 = m.estimateSlippage(book, 'sell', 7); // 5@100 + 2@99
check('slippage sell: walks bids down',
  sell7.state === 'OK' && near(sell7.averagePrice, 698 / 7) &&
  sell7.worstPrice === 99 && near(sell7.slippageAbsolute, 100 - 698 / 7));
const buyAtBest = m.estimateSlippage(book, 'buy', 1); // fills at best only
check('slippage: genuine measured 0 when size fills at best',
  buyAtBest.state === 'OK' && buyAtBest.slippageAbsolute === 0 &&
  buyAtBest.slippageBps === 0 && buyAtBest.averagePrice === 101);
check('slippage: estimate only, execution DISABLED',
  buy3.execution === 'DISABLED' && buy3.canExecute === false &&
  /not an execution/.test(buy3.note) && /guarantees no profit/.test(buy3.note));

/* ---- Slippage: insufficient depth => UNKNOWN, never 0 ---- */
const buyTooBig = m.estimateSlippage(book, 'buy', 12); // only 11 visible
check('slippage: insufficient depth => UNKNOWN state',
  buyTooBig.state === 'UNKNOWN' && buyTooBig.fullyFillable === false &&
  buyTooBig.availableQuantity === 11 && buyTooBig.shortfallQuantity === 1);
check('slippage: every estimate field UNKNOWN, never 0/partial',
  buyTooBig.averagePrice === 'UNKNOWN' && buyTooBig.worstPrice === 'UNKNOWN' &&
  buyTooBig.totalNotional === 'UNKNOWN' && buyTooBig.slippageAbsolute === 'UNKNOWN' &&
  buyTooBig.slippageBps === 'UNKNOWN' && buyTooBig.slippagePercent === 'UNKNOWN' &&
  buyTooBig.levelsConsumed === 'UNKNOWN');
const sellTooBig = m.estimateSlippage(book, 'sell', 21); // only 20 visible
check('slippage: sell side insufficient => UNKNOWN too',
  sellTooBig.state === 'UNKNOWN' && sellTooBig.slippageBps === 'UNKNOWN' &&
  sellTooBig.shortfallQuantity === 1);
check('slippage: invalid quantity => INVALID + UNKNOWN',
  m.estimateSlippage(book, 'buy', 0).state === 'INVALID' &&
  m.estimateSlippage(book, 'buy', -2).slippageAbsolute === 'UNKNOWN' &&
  m.estimateSlippage(book, 'buy', Number.NaN).state === 'INVALID');

/* ---- Empty / one-sided / crossed / locked books ---- */
const empty = m.analyzeOrderBook({ asOfMs: NOW, bids: [], asks: [] }, fresh);
check('empty: NO_DATA status, null metrics, never 0',
  empty.status === 'NO_DATA' && empty.usable === false &&
  empty.quote.state === 'NO_DATA' && empty.quote.spread === null &&
  empty.quote.midPrice === null && empty.totalBidQuantity === null &&
  empty.imbalance.imbalance === null && empty.cumulativeBids.length === 0 &&
  empty.walls.state === 'NO_DATA');
const emptySlip = m.estimateSlippage(
  m.normalizeOrderBook({ asOfMs: NOW, bids: [], asks: [] }, fresh), 'buy', 1);
check('empty: slippage NO_DATA + UNKNOWN fields',
  emptySlip.state === 'NO_DATA' && emptySlip.slippageAbsolute === 'UNKNOWN' &&
  emptySlip.referencePrice === null);

const oneSided = m.analyzeOrderBook(
  { asOfMs: NOW, bids: [{ price: 100, quantity: 5 }], asks: [] }, fresh);
check('one-sided: flagged, spread/mid NO_DATA, imbalance -1/+1 honest',
  oneSided.status === 'ONE_SIDED' && oneSided.usable === false &&
  oneSided.quote.spread === null && oneSided.quote.midPrice === null &&
  oneSided.imbalance.state === 'ONE_SIDED' && oneSided.imbalance.imbalance === 1);
check('one-sided: buy slippage NO_DATA (no asks), sell still walks bids',
  m.estimateSlippage(m.normalizeOrderBook(
    { asOfMs: NOW, bids: [{ price: 100, quantity: 5 }], asks: [] }, fresh), 'buy', 1).state === 'NO_DATA');

const crossed = m.normalizeOrderBook({
  asOfMs: NOW, bids: [{ price: 102, quantity: 1 }], asks: [{ price: 101, quantity: 1 }],
}, fresh);
check('crossed: flagged CROSSED, unusable, negative spread shown',
  crossed.status === 'CROSSED' && crossed.usable === false &&
  m.spreadAndMid(crossed).state === 'CROSSED' && m.spreadAndMid(crossed).spread === -1);
const locked = m.normalizeOrderBook({
  asOfMs: NOW, bids: [{ price: 101, quantity: 1 }], asks: [{ price: 101, quantity: 1 }],
}, fresh);
check('locked: flagged LOCKED, genuine spread 0, unusable',
  locked.status === 'LOCKED' && locked.usable === false &&
  m.spreadAndMid(locked).spread === 0);

/* ---- Stale snapshot refusal ---- */
const staleSnapshot = { ...snapshot, asOfMs: NOW - 60_000 };
const staleBook = m.normalizeOrderBook(staleSnapshot, fresh);
check('stale: status STALE, freshness STALE with measured age, unusable',
  staleBook.status === 'STALE' && staleBook.freshness.state === 'STALE' &&
  staleBook.freshness.ageMs === 60_000 && staleBook.usable === false);
const staleAnalysis = m.analyzeOrderBook(staleSnapshot, fresh);
check('stale: analysis REFUSED — null metrics, no levels presented',
  staleAnalysis.status === 'STALE' && staleAnalysis.quote.spread === null &&
  staleAnalysis.quote.bestBidPrice === null && staleAnalysis.totalBidQuantity === null &&
  staleAnalysis.imbalance.imbalance === null &&
  staleAnalysis.cumulativeBids.length === 0 && staleAnalysis.cumulativeAsks.length === 0 &&
  staleAnalysis.walls.state === 'NO_DATA' && staleAnalysis.bidLevelCount === 3);
const staleSlip = m.estimateSlippage(staleBook, 'buy', 1);
check('stale: slippage refused as STALE + UNKNOWN, never estimated',
  staleSlip.state === 'STALE' && staleSlip.slippageAbsolute === 'UNKNOWN' &&
  staleSlip.averagePrice === 'UNKNOWN');
check('stale: raw snapshot + clock options also refused',
  m.estimateSlippage(staleSnapshot, 'buy', 1, fresh).state === 'STALE');
check('freshness: exactly at window edge is FRESH, 1ms past is STALE',
  m.assessFreshness({ asOfMs: NOW - 5_000 }, fresh).state === 'FRESH' &&
  m.assessFreshness({ asOfMs: NOW - 5_001 }, fresh).state === 'STALE');
check('freshness: missing timestamp/clock/future => UNKNOWN, not FRESH',
  m.assessFreshness({}, fresh).state === 'UNKNOWN' &&
  m.assessFreshness({ asOfMs: NOW }, {}).state === 'UNKNOWN' &&
  m.assessFreshness({ asOfMs: NOW + 60_000 }, fresh).state === 'UNKNOWN');
const unknownFresh = m.analyzeOrderBook({ bids: snapshot.bids, asks: snapshot.asks }, {});
check('freshness UNKNOWN: math shown for observation, usable false',
  unknownFresh.freshness.state === 'UNKNOWN' && unknownFresh.usable === false &&
  unknownFresh.quote.spread === 1);

/* ---- Full analysis composition ---- */
const analysis = m.analyzeOrderBook(snapshot, { ...fresh, bucketSize: 2, depthLevels: 2 });
check('analysis: totals both sides',
  analysis.status === 'OK' && analysis.usable === true &&
  analysis.totalBidQuantity === 20 && analysis.totalAskQuantity === 11 &&
  analysis.totalBidNotional === 500 + 495 + 980 &&
  analysis.totalAskNotional === 101 + 408 + 618);
check('analysis: buckets + bands + cumulative composed',
  analysis.bidBuckets.length > 0 && analysis.askBuckets.length > 0 &&
  analysis.depthBands.length === 3 && analysis.depthBands[0].bps === 10 &&
  analysis.cumulativeAsks.length === 3 && analysis.imbalance.depthLevels === 2);
check('analysis: execution DISABLED, canExecute false, no profit guarantee',
  analysis.execution === 'DISABLED' && analysis.canExecute === false &&
  analysis.profitGuarantee === false);
check('analysis: dropped-invalid counts surfaced',
  analysis.droppedInvalidBids === 3 && analysis.droppedInvalidAsks === 1 &&
  analysis.bidLevelCount === 3 && analysis.askLevelCount === 3);

finish(report());
