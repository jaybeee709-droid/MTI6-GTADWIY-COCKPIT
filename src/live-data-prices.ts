/* Split from live-data.ts (v261) — move-only refactor, no behaviour change. See the barrel src/live-data.ts. */
/* Price chain (PRICE_SOURCES / PRICE_CHAIN / COINGECKO_IDS) +
 * fetchPrice / fetchHistory + DEX pair intel + Bitcoin tip.
 * The P9 keyed-proxy CoinGecko leg lives here (gatewayPost).
 * COINGECKO_IDS stays module-internal, as in the original. */
import { gatewayPost, StarError } from './star-client';
import { governed, governedCoinGecko, COINGECKO_TTL, fetchJson, fetchText, isRecord, noData, num, type Observation } from './live-data-core';
import { fetchPlanFor } from './timeframe-selector';

/* ---------------- prices ---------------- */

export interface PriceValue {
  price: number;
  change24h: number | null;
}

export const PRICE_CHAIN = [
  'CoinGecko', 'DefiLlama Coins', 'Coinbase', 'CoinPaprika',
  'Kraken', 'OKX', 'KuCoin', 'Binance US', 'CoinLore',
  'Bitstamp', 'Bitfinex', 'Gemini', 'Gate.io', 'MEXC', 'Bitget',
  'Blockchain.com',
];

const COINGECKO_IDS: Record<string, string> = {
  BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', DOGE: 'dogecoin',
  XRP: 'ripple', LTC: 'litecoin', ADA: 'cardano',
  /* coin catalog expansion Dec 25: identity anchors unlock the
   * keyed CoinGecko leg AND keyless DefiLlama Coins leg. */
  USDT: 'tether', USDC: 'usd-coin', BNB: 'binancecoin', TRX: 'tron',
  HYPE: 'hyperliquid', ZEC: 'zcash', XMR: 'monero', LINK: 'chainlink',
  XLM: 'stellar', BCH: 'bitcoin-cash', NEAR: 'near', UNI: 'uniswap',
  AVAX: 'avalanche-2', SUI: 'sui', HBAR: 'hedera-hashgraph',
  TAO: 'bittensor', SHIB: 'shiba-inu', PEPE: 'pepe', DOT: 'polkadot',
  ALGO: 'algorand', ICP: 'internet-computer', ETC: 'ethereum-classic',
  ATOM: 'cosmos', APT: 'aptos', ARB: 'arbitrum', OP: 'optimism',
  POL: 'polygon-ecosystem-token', AAVE: 'aave', DAI: 'dai',
  WLD: 'worldcoin-wld', RENDER: 'render-token', IMX: 'immutable-x',
  PAXG: 'pax-gold', XAUT: 'tether-gold', ONDO: 'ondo-finance',
  QNT: 'quant-network', ENA: 'ethena', CRO: 'crypto-com-chain',
  OKB: 'okb', VET: 'vechain', FIL: 'filecoin', INJ: 'injective-protocol',
  STX: 'blockstack', KAS: 'kaspa', BONK: 'bonk', WIF: 'dogwifcoin',
  JUP: 'jupiter-exchange-solana', PYTH: 'pyth-network',
};

const COINPAPRIKA_IDS: Record<string, string> = {
  BTC: 'btc-bitcoin',
  ETH: 'eth-ethereum',
  SOL: 'sol-solana',
  DOGE: 'doge-dogecoin',
  XRP: 'xrp-xrp',
  LTC: 'ltc-litecoin',
  ADA: 'ada-cardano',
};

/* CoinGecko leg — the keyed proxy ONLY (P9, U2). The browser never
 * calls CoinGecko directly and there is no keyless fallback:
 * gatewayPost throws StarError (AUTH_REQUIRED when no
 * MTI6_COINGECKO_API_KEY / COINGECKO_API_KEY is configured on the server) and the
 * fetchPrice fetcher turns that into an honest observation note
 * while the chain continues to the next provider. */
async function priceFromCoinGecko(sym: string): Promise<PriceValue | null> {
  const id = COINGECKO_IDS[sym];
  if (!id) return null;
  const data = (await gatewayPost('crypto.simplePrice', { ids: [id] })) as {
    prices?: Record<string, { usd?: unknown; change24h?: unknown }>;
  } | null;
  if (!isRecord(data) || !isRecord(data.prices) || !isRecord(data.prices[id])) return null;
  const price = num(data.prices[id].usd);
  if (price === null) return null;
  return { price, change24h: num(data.prices[id].change24h) };
}

/* DefiLlama Coins leg (2026-12-12 outage-proofing): keyless,
 * directly after CoinGecko. A SEPARATE provider (its own
 * aggregation), never a CoinGecko keyless fallback. Carries
 * price only — no 24h change is derived or invented. */
async function priceFromDefiLlamaCoins(sym: string): Promise<PriceValue | null> {
  const id = COINGECKO_IDS[sym];
  if (!id) return null;
  const key = `coingecko:${id}`;
  const data = await fetchJson(`https://coins.llama.fi/prices/current/${key}`);
  if (!isRecord(data) || !isRecord(data.coins) || !isRecord(data.coins[key])) return null;
  const price = num(data.coins[key].price);
  if (price === null || price <= 0) return null;
  return { price, change24h: null };
}

async function priceFromCoinbase(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(
    `https://api.exchange.coinbase.com/products/${sym}-USD/stats`,
  );
  if (!isRecord(data)) return null;
  const last = num(typeof data.last === 'string' ? Number(data.last) : data.last);
  const open = num(typeof data.open === 'string' ? Number(data.open) : data.open);
  if (last === null) return null;
  return {
    price: last,
    change24h: open !== null && open > 0 ? ((last - open) / open) * 100 : null,
  };
}

async function priceFromCoinPaprika(sym: string): Promise<PriceValue | null> {
  const id = COINPAPRIKA_IDS[sym];
  if (!id) return null;
  const data = await fetchJson(`https://api.coinpaprika.com/v1/tickers/${id}`);
  if (!isRecord(data) || !isRecord(data.quotes) || !isRecord(data.quotes.USD)) return null;
  const price = num(data.quotes.USD.price);
  if (price === null) return null;
  return { price, change24h: num(data.quotes.USD.percent_change_24h) };
}

/* ---- keyless exchange price leg (v220) ----
 * Web-searched and probed live 2026-11-25 from the build host.
 * Every fetcher below answered its public market endpoint with
 * NO key, NO account, NO sign-in. Two famous names did NOT:
 * Binance (global) returns 451 to US IPs and Bybit 403s behind
 * CloudFront geo-blocking — both recorded in the keyless paper,
 * neither wired. Each fetcher returns null for symbols it does
 * not list, so the chain falls through to the next source. */
function pctFromOpen(last: number | null, open: number | null): number | null {
  if (last === null || open === null || open <= 0) return null;
  return ((last - open) / open) * 100;
}

const KRAKEN_PAIRS: Record<string, string> = {
  BTC: 'XBTUSD', ETH: 'ETHUSD', SOL: 'SOLUSD', XRP: 'XRPUSD',
  DOGE: 'DOGEUSD', LTC: 'LTCUSD', ADA: 'ADAUSD',
  LINK: 'LINKUSD', AVAX: 'AVAXUSD', DOT: 'DOTUSD', UNI: 'UNIUSD',
  NEAR: 'NEARUSD', ATOM: 'ATOMUSD', XLM: 'XLMUSD', BCH: 'BCHUSD',
  ETC: 'ETCUSD', ALGO: 'ALGOUSD', FIL: 'FILUSD', AAVE: 'AAVEUSD',
  SHIB: 'SHIBUSD', PEPE: 'PEPEUSD', TAO: 'TAOUSD', SUI: 'SUIUSD',
  HBAR: 'HBARUSD', ZEC: 'ZECUSD', DASH: 'DASHUSD',
};

async function priceFromKraken(sym: string): Promise<PriceValue | null> {
  const pair = KRAKEN_PAIRS[sym];
  if (!pair) return null;
  const data = await fetchJson(`https://api.kraken.com/0/public/Ticker?pair=${pair}`);
  if (!isRecord(data) || !isRecord(data.result)) return null;
  const first = Object.values(data.result)[0];
  if (!isRecord(first) || !Array.isArray(first.c)) return null;
  const last = num(typeof first.c[0] === 'string' ? Number(first.c[0]) : first.c[0]);
  const open = num(typeof first.o === 'string' ? Number(first.o) : first.o);
  if (last === null) return null;
  return { price: last, change24h: pctFromOpen(last, open) };
}

async function priceFromOkx(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://www.okx.com/api/v5/market/ticker?instId=${sym}-USDT`);
  if (!isRecord(data) || !Array.isArray(data.data) || !isRecord(data.data[0])) return null;
  const row = data.data[0];
  const last = num(typeof row.last === 'string' ? Number(row.last) : row.last);
  const open = num(typeof row.open24h === 'string' ? Number(row.open24h) : row.open24h);
  if (last === null) return null;
  return { price: last, change24h: pctFromOpen(last, open) };
}

async function priceFromKuCoin(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api.kucoin.com/api/v1/market/stats?symbol=${sym}-USDT`);
  if (isRecord(data) && isRecord(data.data)) {
    const row = data.data;
    const last = num(typeof row.last === 'string' ? Number(row.last) : row.last);
    const rate = num(typeof row.changeRate === 'string' ? Number(row.changeRate) : row.changeRate);
    if (last !== null) return { price: last, change24h: rate === null ? null : rate * 100 };
  }
  /* Stats is the strictest endpoint in the chain (it 429s under
   * load); the lighter level-1 book answers the same price when
   * stats is throttled, with no 24h change attached. */
  const book = await fetchJson(`https://api.kucoin.com/api/v1/market/orderbook/level1?symbol=${sym}-USDT`);
  if (!isRecord(book) || !isRecord(book.data)) return null;
  const price = num(typeof book.data.price === 'string' ? Number(book.data.price) : book.data.price);
  if (price === null) return null;
  return { price, change24h: null };
}

async function priceFromBinanceUs(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api.binance.us/api/v3/ticker/24hr?symbol=${sym}USDT`);
  if (!isRecord(data)) return null;
  const last = num(typeof data.lastPrice === 'string' ? Number(data.lastPrice) : data.lastPrice);
  const pct = num(typeof data.priceChangePercent === 'string' ? Number(data.priceChangePercent) : data.priceChangePercent);
  if (last === null) return null;
  return { price: last, change24h: pct };
}

const COINLORE_IDS: Record<string, string> = {
  BTC: '90', ETH: '80', SOL: '48543', XRP: '58', DOGE: '2', ADA: '257',
};

async function priceFromCoinLore(sym: string): Promise<PriceValue | null> {
  const id = COINLORE_IDS[sym];
  if (!id) return null;
  const data = await fetchJson(`https://api.coinlore.net/api/ticker/?id=${id}`);
  if (!Array.isArray(data) || !isRecord(data[0])) return null;
  const row = data[0];
  const price = num(typeof row.price_usd === 'string' ? Number(row.price_usd) : row.price_usd);
  const pct = num(typeof row.percent_change_24h === 'string' ? Number(row.percent_change_24h) : row.percent_change_24h);
  if (price === null) return null;
  return { price, change24h: pct };
}

async function priceFromBitstamp(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://www.bitstamp.net/api/v2/ticker/${sym.toLowerCase()}usd`);
  if (!isRecord(data)) return null;
  const last = num(typeof data.last === 'string' ? Number(data.last) : data.last);
  const open = num(typeof data.open === 'string' ? Number(data.open) : data.open);
  if (last === null) return null;
  return { price: last, change24h: pctFromOpen(last, open) };
}

async function priceFromBitfinex(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api-pub.bitfinex.com/v2/ticker/t${sym}USD`);
  if (!Array.isArray(data) || data.length < 7) return null;
  const last = num(data[6]);
  const dailyFrac = num(data[5]);
  if (last === null) return null;
  return { price: last, change24h: dailyFrac === null ? null : dailyFrac * 100 };
}

async function priceFromGemini(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api.gemini.com/v1/pubticker/${sym.toLowerCase()}usd`);
  if (!isRecord(data)) return null;
  const last = num(typeof data.last === 'string' ? Number(data.last) : data.last);
  if (last === null) return null;
  return { price: last, change24h: null };
}

async function priceFromGateIo(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${sym}_USDT`);
  if (!Array.isArray(data) || !isRecord(data[0])) return null;
  const row = data[0];
  const last = num(typeof row.last === 'string' ? Number(row.last) : row.last);
  const pct = num(typeof row.change_percentage === 'string' ? Number(row.change_percentage) : row.change_percentage);
  if (last === null) return null;
  return { price: last, change24h: pct };
}

async function priceFromMexc(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api.mexc.com/api/v3/ticker/24hr?symbol=${sym}USDT`);
  if (!isRecord(data)) return null;
  const last = num(typeof data.lastPrice === 'string' ? Number(data.lastPrice) : data.lastPrice);
  const pct = num(typeof data.priceChangePercent === 'string' ? Number(data.priceChangePercent) : data.priceChangePercent);
  if (last === null) return null;
  return { price: last, change24h: pct };
}

async function priceFromBitget(sym: string): Promise<PriceValue | null> {
  const data = await fetchJson(`https://api.bitget.com/api/v2/spot/market/tickers?symbol=${sym}USDT`);
  if (!isRecord(data) || !Array.isArray(data.data) || !isRecord(data.data[0])) return null;
  const row = data.data[0];
  const last = num(typeof row.lastPr === 'string' ? Number(row.lastPr) : row.lastPr);
  const open = num(typeof row.open === 'string' ? Number(row.open) : row.open);
  if (last === null) return null;
  return { price: last, change24h: pctFromOpen(last, open) };
}

async function priceFromBlockchainCom(sym: string): Promise<PriceValue | null> {
  if (sym !== 'BTC') return null;
  const data = await fetchJson('https://blockchain.info/ticker');
  if (!isRecord(data) || !isRecord(data.USD)) return null;
  const last = num(data.USD.last);
  if (last === null) return null;
  return { price: last, change24h: null };
}

/* Testable map of the whole price leg. The CoinGecko entry is the
 * keyed-proxy leg (gatewayPost); every other entry is a keyless
 * public endpoint. No node probe imports this map at v255
 * (scripts/route-smoke-test.mjs renders screens only), so the
 * CoinGecko leg is exercised through the live gateway, not a probe
 * — and a CoinGecko AUTH_REQUIRED is an expected honest outcome
 * when the key is absent, not a failure. */
export const PRICE_SOURCES: Record<string, (sym: string) => Promise<PriceValue | null>> = {
  CoinGecko: priceFromCoinGecko,
  'DefiLlama Coins': priceFromDefiLlamaCoins,
  Coinbase: priceFromCoinbase,
  CoinPaprika: priceFromCoinPaprika,
  Kraken: priceFromKraken,
  OKX: priceFromOkx,
  KuCoin: priceFromKuCoin,
  'Binance US': priceFromBinanceUs,
  CoinLore: priceFromCoinLore,
  Bitstamp: priceFromBitstamp,
  Bitfinex: priceFromBitfinex,
  Gemini: priceFromGemini,
  'Gate.io': priceFromGateIo,
  MEXC: priceFromMexc,
  Bitget: priceFromBitget,
  'Blockchain.com': priceFromBlockchainCom,
};

export function fetchPrice(sym: string): Promise<Observation<PriceValue>> {
  // Wired to the ruled CoinGecko governor in P9 (P3 promise):
  // monthly budget, 50/min window and 1200 ms min-interval apply
  // to the CoinGecko leg; on exhaustion it serves cache / STALE /
  // NO_DATA with the QUOTA_EXHAUSTED note and makes zero network
  // attempts. The 5-min TTL is the PROPOSED U10 price TTL.
  const runChain = async (skipCoinGecko: boolean) => {
    let coinGeckoAuthRequired = false;
    for (const [source, fn] of Object.entries(PRICE_SOURCES)) {
      if (skipCoinGecko && source === 'CoinGecko') continue;
      try {
        const value = await fn(sym);
        if (value) {
          if (source === 'CoinGecko') {
            return {
              value,
              source,
              note: 'Fetched just now from CoinGecko via the keyed proxy. Powered by CoinGecko.',
            };
          }
          if (coinGeckoAuthRequired) {
            return {
              value,
              source,
              note: `CoinGecko (keyed proxy) answered AUTH_REQUIRED — no MTI6_COINGECKO_API_KEY / COINGECKO_API_KEY on the server. Prices continued via ${source} (a separate provider, not a CoinGecko fallback).`,
            };
          }
          return { value, source };
        }
      } catch (err) {
        // The CoinGecko rung reports AUTH_REQUIRED honestly and the
        // chain continues to the next provider — a SEPARATE provider,
        // never a CoinGecko keyless fallback. Remember it and surface
        // it in the observation note.
        if (source === 'CoinGecko' && err instanceof StarError && err.code === 'AUTH_REQUIRED') {
          coinGeckoAuthRequired = true;
        }
        /* fall through the chain */
      }
    }
    return null;
  };
  return governedCoinGecko<PriceValue>(`price:${sym}`, COINGECKO_TTL.prices, PRICE_CHAIN,
    () => runChain(false), () => runChain(true));
}

/* ------------- DEX pair intel + Bitcoin chain (keyless — v220) --------
 * DexScreener (pair discovery: top pool by liquidity, pair count)
 * and GeckoTerminal (independent token-price cross-check) both
 * answer keyless, probed live 2026-11-25. Blockstream Esplora
 * answers the Bitcoin tip height as plain text — hence the
 * fetchText helper next to fetchJson. These are intelligence
 * observations: the executor attaches pair intel to its dry-run
 * decisions, and the radar reads the tip as chain health. */
export interface DexPairIntel {
  chainId: string;
  dexId: string;
  pairAddress: string;
  priceUsd: number | null;
  liquidityUsd: number | null;
  volume24h: number | null;
  pairCount: number;
}

export function fetchDexPairIntel(address: string): Promise<Observation<DexPairIntel>> {
  return governed<DexPairIntel>(`pairintel:dexscreener:${address.toLowerCase()}`, 120_000, ['DexScreener'], async () => {
    const data = await fetchJson(`https://api.dexscreener.com/latest/dex/tokens/${address}`);
    if (!isRecord(data) || !Array.isArray(data.pairs) || data.pairs.length === 0) return null;
    const rows = (data.pairs as Record<string, unknown>[]).filter((r) => isRecord(r));
    rows.sort((a, b) => {
      const la = isRecord(a.liquidity) ? num(a.liquidity.usd) ?? 0 : 0;
      const lb = isRecord(b.liquidity) ? num(b.liquidity.usd) ?? 0 : 0;
      return lb - la;
    });
    const top = rows[0];
    if (!isRecord(top)) return null;
    const vol = isRecord(top.volume) ? num(top.volume.h24) : null;
    const liq = isRecord(top.liquidity) ? num(top.liquidity.usd) : null;
    const price = num(typeof top.priceUsd === 'string' ? Number(top.priceUsd) : top.priceUsd);
    return {
      value: {
        chainId: typeof top.chainId === 'string' ? top.chainId : 'unknown',
        dexId: typeof top.dexId === 'string' ? top.dexId : 'unknown',
        pairAddress: typeof top.pairAddress === 'string' ? top.pairAddress : '',
        priceUsd: price,
        liquidityUsd: liq,
        volume24h: vol,
        pairCount: rows.length,
      },
      source: 'DexScreener',
    };
  });
}

export function fetchGeckoTerminalPrice(address: string): Promise<Observation<{ priceUsd: number }>> {
  return governed<{ priceUsd: number }>(`geckoterminal:${address.toLowerCase()}`, 120_000, ['GeckoTerminal'], async () => {
    const data = await fetchJson(
      `https://api.geckoterminal.com/api/v2/simple/networks/eth/token_price/${address.toLowerCase()}`,
    );
    if (!isRecord(data) || !isRecord(data.data) || !isRecord(data.data.attributes)) return null;
    const prices = data.data.attributes.token_prices;
    if (!isRecord(prices)) return null;
    const raw = prices[address.toLowerCase()];
    const price = num(typeof raw === 'string' ? Number(raw) : raw);
    if (price === null) return null;
    return { value: { priceUsd: price }, source: 'GeckoTerminal' };
  });
}

/** Bitcoin tip-height availability chain (Track 5, 2026-12-13):
 *  Blockstream Esplora first, mempool.space second — identical
 *  bare-height semantics, both keyless public read APIs, both
 *  probed live 2026-12-13 returning height 979940. First success
 *  wins; both down = NO_DATA. Read-only observation only —
 *  broadcasting is never exposed as an MTI6 capability. */
export const BTC_TIP_CHAIN = ['Blockstream Esplora', 'mempool.space'];

const BTC_TIP_LANES: [string, string][] = [
  ['Blockstream Esplora', 'https://blockstream.info/api/blocks/tip/height'],
  ['mempool.space', 'https://mempool.space/api/blocks/tip/height'],
];

export function fetchBitcoinTip(): Promise<Observation<{ height: number }>> {
  return governed<{ height: number }>('btc:tip', 120_000, BTC_TIP_CHAIN, async () => {
    for (const [source, url] of BTC_TIP_LANES) {
      try {
        const height = Number((await fetchText(url)).trim());
        if (Number.isInteger(height) && height > 0) {
          return {
            value: { height },
            source,
            note: source === 'mempool.space'
              ? 'Blockstream Esplora lane failed; tip height served by the mempool.space fallback (keyless, read-only).'
              : 'Tip height from Blockstream Esplora (keyless, read-only); mempool.space is the wired fallback.',
          };
        }
      } catch {
        /* lane unreachable — fall through to the next */
      }
    }
    return null;
  });
}

/* ---------------- price history (chart) ---------------- */

export interface HistoryValue {
  points: { t: number; p: number; o?: number; h?: number; l?: number; v?: number }[];
}

export const HISTORY_CHAIN = ['CoinGecko', 'Coinbase'];

export function fetchHistory(
  sym: string,
  range: string,
): Promise<Observation<HistoryValue>> {
  // ALL timeframes (Daniel 2026-12-24): 1s..max via the registry in
  // src/timeframe-selector.ts. Sub-minute has NO tick feed connected:
  // honest NO_DATA, no made-up points, no network call. Observe-only;
  // execution stays DISABLED at every timeframe.
  const plan = fetchPlanFor(range);
  if (!plan) {
    return Promise.resolve(noData(HISTORY_CHAIN, `Unknown timeframe "${range}" — NO_DATA, not zero.`));
  }
  if (plan.state === 'NOT_CONNECTED' || plan.granularity === null) {
    return Promise.resolve(noData(HISTORY_CHAIN,
      `${range} needs a tick feed — NOT_CONNECTED. No chart is drawn from made-up data. Fastest honest chart is 1m.`));
  }
  const granularity = plan.granularity;
  const windowSec = plan.windowSeconds;
  // A chart needs enough bars to read: span at least 24 candles, and
  // at most the selected window when the window already has >=24.
  // 'max' (window null) spans 10 years of daily candles, chunked.
  const spanSec = windowSec === null
    ? 10 * 365 * 86400
    : Math.max(windowSec, 24 * granularity);
  const runHistory = async (skipCoinGecko: boolean) => {
    const endMs = Date.now();
    const startMs = endMs - spanSec * 1000;
    const trim = (pts: { t: number; p: number }[]) =>
      pts.filter((pt) => pt.t >= startMs).sort((a, b) => a.t - b.t);
    // CoinGecko market_chart first — keyed proxy, no keyless fallback.
    // Only where the gateway days value can cover the window (>=1d).
    try {
      const id = COINGECKO_IDS[sym];
      if (!skipCoinGecko && id && plan.coinGeckoDays !== null && windowSec !== null && windowSec >= 86400) {
        const data = (await gatewayPost('crypto.marketChart', { id, days: plan.coinGeckoDays })) as {
          points?: unknown;
        } | null;
        if (isRecord(data) && Array.isArray(data.points)) {
          const points = trim(data.points
            .filter((pt): pt is { t: number; p: number } => isRecord(pt) && typeof pt.t === 'number' && typeof pt.p === 'number')
            .map(({ t, p }) => ({ t, p })));
          if (points.length > 1) {
            return {
              value: { points },
              source: 'CoinGecko',
              note: `Fetched just now from CoinGecko via the keyed proxy (${range} window). Powered by CoinGecko.`,
            };
          }
        }
      }
    } catch {
      /* fall through to Coinbase */
    }
    // Coinbase candles, chunked at the venue's 300-candle cap so
    // months/years/max windows are real daily history, not a stub.
    try {
      const chunkSec = 300 * granularity;
      const all: HistoryValue['points'] = [];
      for (let chunkEnd = endMs; chunkEnd > startMs; chunkEnd -= chunkSec * 1000) {
        const chunkStart = Math.max(startMs, chunkEnd - chunkSec * 1000);
        const url = `https://api.exchange.coinbase.com/products/${sym}-USD/candles?granularity=${granularity}` +
          `&start=${encodeURIComponent(new Date(chunkStart).toISOString())}` +
          `&end=${encodeURIComponent(new Date(chunkEnd).toISOString())}`;
        const data = await fetchJson(url);
        if (!Array.isArray(data)) break;
        for (const c of data) {
          if (Array.isArray(c) && typeof c[0] === 'number' && typeof c[4] === 'number') {
            /* Coinbase candle: [time, low, high, open, close, volume] — retain OHLCV (Dec 26). */
            all.push({ t: c[0] * 1000, p: c[4],
              ...(typeof c[3] === 'number' ? { o: c[3] } : {}),
              ...(typeof c[2] === 'number' ? { h: c[2] } : {}),
              ...(typeof c[1] === 'number' ? { l: c[1] } : {}),
              ...(typeof c[5] === 'number' ? { v: c[5] } : {}) });
          }
        }
        if (data.length === 0) break;
      }
      const seen = new Set<number>();
      const points = trim(all).filter((pt) => (seen.has(pt.t) ? false : (seen.add(pt.t), true)));
      if (points.length > 1) {
        return {
          value: { points },
          source: 'Coinbase',
          note: plan.state === 'DERIVED'
            ? `Coinbase daily candles aggregated for the ${range} window (derived, labelled). Observe-only.`
            : `Coinbase ${granularity}s candles for the ${range} timeframe. Observe-only.`,
        };
      }
    } catch {
      /* fall through */
    }
    return null;
  };
  return governedCoinGecko<HistoryValue>(`history:${sym}:${plan.timeframeId}`, COINGECKO_TTL.charts, HISTORY_CHAIN,
    () => runHistory(false), () => runHistory(true));
}
