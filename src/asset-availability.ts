/* Asset availability law (owner Dec 26 02:29-02:30 EST):
 * No exchange/feed hooked up = the asset does not work on the
 * platform, for crypto, stocks, bonds, whatever. Bright name =
 * wired exchange/feed, full operations (paper, alerts, bots,
 * analysis). Faded name = not wired yet, fully inert: no paper
 * trade, no alerts, no bots, no analysis actions — tap only
 * explains what is needed to turn it on. Real-money execution
 * stays CAN_EXECUTE=false for every asset regardless. */
import type { CSSProperties } from 'react';
import { COIN_CATALOG } from './coin-catalog-data';

export interface Availability { wired: boolean; reason: string }

export const fadedStyle: CSSProperties = {
  opacity: 0.72, color: '#C9D4E3', borderColor: '#5B6B82',
};
export const brightStyle: CSSProperties = {
  opacity: 1, color: '#FFFFFF', borderColor: '#57E389',
};
export const availabilityStyle = (wired: boolean): CSSProperties =>
  wired ? brightStyle : fadedStyle;

/* Fixed-time / generic feed tags: only a wired price leg is bright. */
export const feedWired = (feed: string): boolean =>
  feed === 'crypto-chain' || feed === 'finnhub';

export function feedAvailability(symbol: string, feed: string): Availability {
  if (feedWired(feed)) {
    return {
      wired: true,
      reason: `✅ ${symbol} is wired in (${feed === 'crypto-chain' ? 'keyless crypto price chain' : 'Finnhub gateway'}) — full operations work now (paper, alerts, bots, analysis). Real money stays prepare-only until you sign a licensed exchange yourself.`,
    };
  }
  return {
    wired: false,
    reason: `◐ ${symbol} is faded and OFF: no exchange or price feed is hooked up for it yet (${feed}), so it can do nothing on the platform — no paper trade, no alerts, no bots, no analysis. To turn it on: connect a lawful feed, or sign a licensed exchange yourself (email-only-or-nothing; KYC venues stay parked until you rule).`,
  };
}

/* Coins: bright only when catalogued AND a keyless price leg exists.
 * DISCOVERED_UNVERIFIED / DISTRESSED / AVOID_SCAM / NO_DATA = faded inert. */
export function coinAvailability(symbol: string): Availability {
  const c = COIN_CATALOG.find((x) => x.symbol === symbol);
  if (!c) {
    return { wired: false, reason: `◐ ${symbol} is faded and OFF: it is not in the coin catalog and no exchange/feed is hooked up for it, so it can do nothing on the platform. Research queue first, then a lawful feed turns it on.` };
  }
  if (c.status === 'CATALOGUED' && c.priceLeg === 'keyless-chain') {
    return { wired: true, reason: `✅ ${c.symbol} ${c.name} is wired in (keyless price chain) — full operations work now (paper, alerts, bots, analysis). ${c.flags}` };
  }
  const why = c.status === 'AVOID_SCAM'
    ? 'flagged AVOID_SCAM — warning only, never routed, never traded'
    : c.priceLeg === 'NO_DATA'
      ? 'no price feed is hooked up for it yet (NO_DATA leg)'
      : `status ${c.status} — not verified yet (DISCOVERED is not VERIFIED)`;
  return {
    wired: false,
    reason: `◐ ${c.symbol} ${c.name} is faded and OFF: ${why}, so it can do nothing on the platform — no paper trade, no alerts, no bots, no analysis. ${c.flags} To turn it on: a lawful wired feed/exchange and verification first.`,
  };
}

/* Stocks/ETFs/bonds: bright only for symbols on the wired Finnhub
 * gateway list; any other ticker is faded inert until wired. */
/* One wired list everywhere (fixed-time Finnhub set = Markets/
 * Stocks set, W5 consistency fix): 7 stocks + 24 ETFs. */
export const WIRED_STOCK_SYMBOLS = new Set([
  'AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'TSLA',
  'SPY', 'QQQ', 'DIA', 'IWM', 'VTI', 'XLK', 'XLF', 'XLE', 'XLV',
  'SMH', 'AGG', 'TLT', 'SGOV', 'HYG', 'GLD', 'SLV', 'USO',
  'IBIT', 'FBTC', 'ETHA', 'FETH', 'SCHD', 'VEA', 'VWO',
]);
export function stockAvailability(symbol: string): Availability {
  const s = symbol.trim().toUpperCase();
  if (WIRED_STOCK_SYMBOLS.has(s)) {
    return { wired: true, reason: `✅ ${s} is wired in (Finnhub gateway) — full operations work now (paper, alerts, bots, analysis). Real money stays prepare-only until you sign a licensed brokerage/exchange yourself.` };
  }
  return { wired: false, reason: `◐ ${s || 'That ticker'} is faded and OFF: no exchange/feed is hooked up for it yet, so it can do nothing on the platform — no paper trade, no alerts, no bots, no analysis. To turn it on: wire its feed or sign a licensed exchange yourself (email-only-or-nothing; KYC venues stay parked until you rule).` };
}

export function assetAvailability(symbol: string, kind: 'crypto' | 'stock'): Availability {
  return kind === 'crypto' ? coinAvailability(symbol) : stockAvailability(symbol);
}
