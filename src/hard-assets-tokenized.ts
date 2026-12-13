/* Hard Assets — tokenized metals + spot/price fetch + bot
 * functions (2026-12-13, Daniel Hard Assets parallel slice).
 *
 * PROBE EVIDENCE (live, keyless, from the build environment
 * 2026-12-13, with an Origin header as a browser sends):
 * - gold-api.com /price/{XAU,XAG,XPT,XPD,HG}: HTTP 200,
 *   Access-Control-Allow-Origin *, JSON {currency USD, name,
 *   price, symbol, updatedAt}. /symbols HTTP 200 CORS * lists
 *   BTC ETH XPD HG XPT XAG XAU. Official FAQ
 *   (https://gold-api.com/faqs, fetched 2026-12-13): /price
 *   and /symbols need no key or sign up; real-time prices free,
 *   limited to 6 requests/second (429 over the limit); prices
 *   update every 30 seconds, cache 30 seconds; gold, silver,
 *   platinum and palladium are USD per troy ounce; spot price
 *   for immediate delivery; CORS enabled for frontend calls.
 *   The FAQ does NOT state copper's unit, so HG carries unit
 *   UNKNOWN — its price is carried as reported, never labelled
 *   per pound or per ounce from assumption.
 * - DefiLlama Coins coins.llama.fi/prices/current/
 *   coingecko:pax-gold,coingecko:tether-gold,
 *   coingecko:kinesis-gold: HTTP 200 CORS *, symbols PAXG /
 *   XAUT / KAU with price+timestamp+confidence; and
 *   coingecko:kinesis-silver: HTTP 200 CORS *, symbol KAG.
 *   This verifies the CoinGecko ids pax-gold / tether-gold /
 *   kinesis-silver resolve; KAU is Kinesis gold (1 gram), KAG
 *   is Kinesis silver — never conflated.
 * - Coinbase Exchange PAXG-USD stats: HTTP 200 CORS *, last /
 *   open / high / low as strings.
 * - Kraken public Ticker PAXGUSD: HTTP 200, CORS reflected the
 *   request Origin, ask/bid/last arrays as strings.
 * - OKX public ticker XAUT-USDT: HTTP 200, CORS reflected the
 *   request Origin, last/bidPx/askPx as strings.
 *
 * PROBED AND EXCLUDED (never wired, never claimed):
 * - api.metals.live/v1/spot/gold: empty reply from server
 *   (curl exit 52) — NOT_CONNECTED, not retried into a claim.
 * - stooq.com CSV (q/l and q/d/l, s=xauusd): 404, then a
 *   JavaScript browser-verification page — that is a bot
 *   check; MTI6 does not bypass it. Excluded, NOT_CONNECTED.
 * - gold-api.com /history and /ohlc: official FAQ says they
 *   require an API key — not keyless, not wired, no key is
 *   created or placed by this slice.
 *
 * IDENTITY ANCHORS (standing anchor rule: verified from an
 * authoritative source fetched 2026-12-13, or UNKNOWN):
 * - PAXG Ethereum 0x45804880De22913dAFE09f4980848ECE6EcbAf78,
 *   Base 0xe904AEA5E1b110c9174728fA2efFc8aeD19E98Ef, Solana
 *   5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW — Paxos
 *   official docs (docs.paxos.com/guides/stablecoin/paxg/
 *   mainnet). Backing: "Each PAXG token is equal to one fine
 *   troy ounce of London Good Delivery gold" — Paxos PAX Gold
 *   Terms (paxos.com, last modified 2026-12-07). Redemption:
 *   verified Paxos Customers only; convert to USD, Unallocated
 *   Gold or Allocated Gold; any minimum is UNKNOWN here.
 * - XAUT Ethereum 0x68749665FF8D2d112Fa859AA293F07A622782F38,
 *   BNB Chain 0x21cAef8A43163Eea865baeE23b9C2E327696A3bf —
 *   Tether official supported-protocols page (tether.to).
 *   Backing: 1 fine troy ounce per token (gold.tether.to
 *   reserves reports / FAQ). Minimum purchase on the Tether
 *   Gold platform 50 XAUT per its FAQ; physical redemption
 *   requirements beyond that are UNKNOWN here.
 * - KAG: native Kinesis Blockchain asset; NO contract address
 *   was verified from an authoritative source in this slice,
 *   so the contract anchor is IDENTITY ANCHOR UNKNOWN — never
 *   filled from memory or a third-party listing. Backing:
 *   "each KAG (one ounce of silver) directly allocated 1:1"
 *   (kinesis.money trust overview, fetched 2026-12-13). The
 *   fetched official page says "ounce" without "troy", so the
 *   troy-ounce equivalence is UNKNOWN and KAG premium-to-spot
 *   arithmetic stays gated off until that is sourced.
 *   Redemption (official): minimum 200 ounces of silver, fee
 *   0.45% + $100 USD + delivery.
 * Identity confirmation is provenance only; it does not
 * promote any record to VERIFIED.
 *
 * LAW: observation and preparation only. Nothing here signs,
 * broadcasts, settles, holds keys, or moves funds. Bots
 * prepare; Daniel signs in his own wallet. UNKNOWN is never
 * zero. No fake prices, yields, dealer listings, or bot
 * activity: unmeasured reads UNKNOWN / NOT_CONNECTED /
 * UNASSIGNED. Premium/discount arithmetic runs only when the
 * token price, the spot price, AND the sourced backing ratio
 * are all present. Cross-venue differences are observations,
 * never claimed arbitrage profit (fees, transfer time and
 * withdrawal state are UNKNOWN unless separately sourced).
 * Cost classes are EXACT, never a blanket "FREE KEYLESS".
 */
import { gatewayPost, StarError } from './star-client';
import {
  governed, governedCoinGecko, COINGECKO_TTL, fetchJson, isRecord, num,
  type Observation,
} from './live-data-core';
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ROLE_LABELS, type RoleLabel } from './principal-assignments';

export type HardAssetCostClass =
  | 'FREE_WITH_LIMITS'
  | 'FREE_KEY_REQUIRED'
  | 'UNKNOWN';

export interface HardAssetProvider {
  id: string;
  name: string;
  endpoint: string;
  costClass: HardAssetCostClass;
  credentialState: 'NONE_REQUIRED' | 'SERVER_KEY_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const HARD_ASSET_PROVIDERS: HardAssetProvider[] = [
  {
    id: 'gold-api-spot',
    name: 'Gold API — spot price (XAU/XAG/XPT/XPD/HG)',
    provider: 'gold-api.com',
    endpoint: 'https://api.gold-api.com/price/{symbol}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200 CORS * for XAU, XAG, XPT, XPD and HG, each with USD price and updatedAt. Official FAQ: no key for /price, free limited to 6 requests/second, 30-second updates, Au/Ag/Pt/Pd USD per troy ounce, copper unit not stated (UNKNOWN). Governor TTL 60s stays inside the documented limit.',
    ttlMs: 60_000,
  } as HardAssetProvider & { provider: string },
  {
    id: 'defillama-coins-metals',
    name: 'DefiLlama Coins — tokenized metal prices',
    provider: 'DefiLlama Coins',
    endpoint: 'https://coins.llama.fi/prices/current/coingecko:{id}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200 CORS * for coingecko:pax-gold (PAXG), coingecko:tether-gold (XAUT), coingecko:kinesis-gold (KAU) and coingecko:kinesis-silver (KAG), each price+timestamp+confidence. A separate provider, never a CoinGecko keyless fallback.',
    ttlMs: 120_000,
  } as HardAssetProvider & { provider: string },
  {
    id: 'coingecko-gateway-metals',
    name: 'CoinGecko — tokenized metal prices via keyed gateway',
    provider: 'CoinGecko (MTI6 gateway crypto.simplePrice)',
    endpoint: '/api/mti6 crypto.simplePrice ids=[pax-gold,tether-gold,kinesis-silver]',
    costClass: 'FREE_KEY_REQUIRED',
    credentialState: 'SERVER_KEY_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'Existing gateway leg inspected in-repo: validateSimplePrice accepts 1-25 ids matching the id pattern, key only from server env, AUTH_REQUIRED when unconfigured. Ids verified resolving via the DefiLlama Coins probe above. The browser never calls CoinGecko directly.',
    ttlMs: COINGECKO_TTL.prices,
  } as HardAssetProvider & { provider: string },
  {
    id: 'coinbase-paxg',
    name: 'Coinbase Exchange — PAXG-USD stats',
    provider: 'Coinbase Exchange public API',
    endpoint: 'https://api.exchange.coinbase.com/products/PAXG-USD/stats',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult: 'HTTP 200 CORS *, last/open/high/low/volume as strings. Public market data only; no account, no order surface.',
    ttlMs: 60_000,
  } as HardAssetProvider & { provider: string },
  {
    id: 'kraken-paxg',
    name: 'Kraken — PAXGUSD public ticker',
    provider: 'Kraken public API',
    endpoint: 'https://api.kraken.com/0/public/Ticker?pair=PAXGUSD',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult: 'HTTP 200, CORS reflected the request Origin, ask/bid/last arrays as strings. Public market data only.',
    ttlMs: 60_000,
  } as HardAssetProvider & { provider: string },
  {
    id: 'okx-xaut',
    name: 'OKX — XAUT-USDT public ticker',
    provider: 'OKX public API',
    endpoint: 'https://www.okx.com/api/v5/market/ticker?instId=XAUT-USDT',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult: 'HTTP 200, CORS reflected the request Origin, last/bidPx/askPx as strings. Public market data only; USDT-quoted, labelled as such, never silently treated as USD.',
    ttlMs: 60_000,
  } as HardAssetProvider & { provider: string },
];

/** Documented exclusions — probed, not wired, NOT_CONNECTED. */
export const HARD_ASSET_EXCLUSIONS = [
  { id: 'metals-live', name: 'metals.live spot', state: 'NOT_CONNECTED', reason: 'Probed 2026-12-13: empty reply from server (curl exit 52). Not wired, not claimed.' },
  { id: 'stooq-metals', name: 'Stooq metal CSV', state: 'NOT_CONNECTED', reason: 'Probed 2026-12-13: 404, then a JavaScript browser-verification page. A bot check is never bypassed. Not wired.' },
  { id: 'gold-api-history', name: 'Gold API history/OHLC', state: 'NOT_CONNECTED', reason: 'Official FAQ: /history and /ohlc require an API key. Not keyless; no key created or placed by this slice.' },
  { id: 'dealer-listings', name: 'Physical dealer listings', state: 'UNKNOWN', reason: 'No dealer price source was probe-verified in this slice. Dealer premiums and listings read UNKNOWN until sourced lawfully.' },
] as const;

/* ---------------- spot metals ---------------- */

export type SpotMetalSymbol = 'XAU' | 'XAG' | 'XPT' | 'XPD' | 'HG';

export interface SpotMetal {
  symbol: SpotMetalSymbol;
  metal: string;
  /** Sourced unit, or null = UNKNOWN (copper). */
  unit: 'USD_PER_TROY_OUNCE' | null;
  unitNote: string;
}

export const SPOT_METALS: SpotMetal[] = [
  { symbol: 'XAU', metal: 'Gold', unit: 'USD_PER_TROY_OUNCE', unitNote: 'USD per troy ounce (gold-api.com official FAQ).' },
  { symbol: 'XAG', metal: 'Silver', unit: 'USD_PER_TROY_OUNCE', unitNote: 'USD per troy ounce (gold-api.com official FAQ).' },
  { symbol: 'XPT', metal: 'Platinum', unit: 'USD_PER_TROY_OUNCE', unitNote: 'USD per troy ounce (gold-api.com official FAQ).' },
  { symbol: 'XPD', metal: 'Palladium', unit: 'USD_PER_TROY_OUNCE', unitNote: 'USD per troy ounce (gold-api.com official FAQ).' },
  { symbol: 'HG', metal: 'Copper', unit: null, unitNote: 'Unit UNKNOWN: the official FAQ states per-troy-ounce for Au/Ag/Pt/Pd and does not state copper\u2019s unit. Price carried as reported.' },
];

export interface MetalSpot {
  symbol: string;
  name: string | null;
  /** Spot price as reported; null = UNKNOWN, never 0. */
  priceUsd: number | null;
  currency: string | null;
  unit: 'USD_PER_TROY_OUNCE' | null;
  /** Source updatedAt (UTC) as reported; null = UNKNOWN. */
  updatedAt: string | null;
}

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const numStr = (v: unknown): number | null =>
  num(typeof v === 'string' ? Number(v) : v);

/** Pure parser for the gold-api.com /price shape. A non-positive
 *  or missing price is UNKNOWN (null), never zero. */
export function parseMetalSpot(symbol: SpotMetalSymbol, raw: unknown): MetalSpot | null {
  if (!isRecord(raw) || !('price' in raw)) return null;
  const meta = SPOT_METALS.find((m) => m.symbol === symbol);
  const price = num(raw.price);
  return {
    symbol: str(raw.symbol) ?? symbol,
    name: str(raw.name),
    priceUsd: price !== null && price > 0 ? price : null,
    currency: str(raw.currency),
    unit: meta?.unit ?? null,
    updatedAt: str(raw.updatedAt),
  };
}

export function fetchMetalSpot(symbol: SpotMetalSymbol): Promise<Observation<MetalSpot>> {
  return governed<MetalSpot>(`hardassets:spot:${symbol}`, 60_000, ['Gold API'], async () => {
    const raw = await fetchJson(`https://api.gold-api.com/price/${symbol}`);
    const value = parseMetalSpot(symbol, raw);
    return value && value.priceUsd !== null
      ? {
          value,
          source: 'Gold API',
          note: `Spot ${symbol} as gold-api.com reports it (keyless /price, 30-second updates per official FAQ). ${SPOT_METALS.find((m) => m.symbol === symbol)?.unitNote ?? ''} Dealer prices usually carry a premium over spot; no dealer price is claimed here.`,
        }
      : null;
  });
}

export function fetchAllMetalSpot(): Promise<Observation<MetalSpot>[]> {
  return Promise.all(SPOT_METALS.map((m) => fetchMetalSpot(m.symbol)));
}

/* ---------------- tokenized metals registry ---------------- */

export interface TokenAnchor {
  network: string;
  /** Contract/mint address, or null = IDENTITY ANCHOR UNKNOWN. */
  address: string | null;
  decimals: number | null;
  provenance: string;
}

export interface TokenizedMetal {
  id: string;
  symbol: string;
  name: string;
  issuer: string;
  metal: 'gold' | 'silver' | 'platinum' | 'palladium' | 'gem' | 'commodity';
  spotSymbol: SpotMetalSymbol | null;
  status: 'REGISTERED' | 'PLANNED';
  coingeckoId: string | null;
  anchors: TokenAnchor[];
  /** Issuer-stated backing, verbatim scope; null = UNKNOWN. */
  backingNote: string | null;
  /** Sourced troy ounces per token; null = UNKNOWN, which
   *  gates premium arithmetic off for this token. */
  backingTroyOzPerToken: number | null;
  redemptionNote: string | null;
  truthState: 'UNVERIFIED';
}

export const TOKENIZED_METALS: TokenizedMetal[] = [
  {
    id: 'paxg', symbol: 'PAXG', name: 'PAX Gold', issuer: 'Paxos Trust Company, NA',
    metal: 'gold', spotSymbol: 'XAU', status: 'REGISTERED', coingeckoId: 'pax-gold',
    anchors: [
      { network: 'ethereum', address: '0x45804880De22913dAFE09f4980848ECE6EcbAf78', decimals: 18, provenance: 'Paxos official docs, PAXG on Main Networks (docs.paxos.com), fetched 2026-12-13.' },
      { network: 'base', address: '0xe904AEA5E1b110c9174728fA2efFc8aeD19E98Ef', decimals: 18, provenance: 'Paxos official docs, PAXG on Main Networks (docs.paxos.com), fetched 2026-12-13.' },
      { network: 'solana', address: '5GgRAEmv8ZxF2PR5hY72Qs5x1bnQ6UK2RbTPoqJ3wSwW', decimals: 6, provenance: 'Paxos official docs, Supported Assets and Networks (docs.paxos.com), fetched 2026-12-13.' },
    ],
    backingNote: 'Each PAXG token is equal to one fine troy ounce of London Good Delivery gold (Paxos PAX Gold Terms, paxos.com, last modified 2026-12-07).',
    backingTroyOzPerToken: 1,
    redemptionNote: 'Verified Paxos Customers only; convert to USD, Unallocated Gold or Allocated Gold (Paxos terms). Any minimum is UNKNOWN in this record. MTI6 never redeems; Daniel acts in his own accounts.',
    truthState: 'UNVERIFIED',
  },
  {
    id: 'xaut', symbol: 'XAUT', name: 'Tether Gold', issuer: 'TG Commodities S.A. de C.V. (Tether group)',
    metal: 'gold', spotSymbol: 'XAU', status: 'REGISTERED', coingeckoId: 'tether-gold',
    anchors: [
      { network: 'ethereum', address: '0x68749665FF8D2d112Fa859AA293F07A622782F38', decimals: null, provenance: 'Tether official supported-protocols page (tether.to), fetched 2026-12-13. Decimals not stated there: UNKNOWN.' },
      { network: 'bnb-chain', address: '0x21cAef8A43163Eea865baeE23b9C2E327696A3bf', decimals: null, provenance: 'Tether official supported-protocols page (tether.to), fetched 2026-12-13. Decimals UNKNOWN.' },
    ],
    backingNote: 'One fine troy ounce of gold per token (gold.tether.to reserves reports and FAQ, fetched 2026-12-13).',
    backingTroyOzPerToken: 1,
    redemptionNote: 'Minimum purchase on the Tether Gold platform is 50 XAUT per the official FAQ; physical redemption requirements beyond that are UNKNOWN in this record. MTI6 never redeems.',
    truthState: 'UNVERIFIED',
  },
  {
    id: 'kag', symbol: 'KAG', name: 'Kinesis Silver', issuer: 'Kinesis Money',
    metal: 'silver', spotSymbol: 'XAG', status: 'REGISTERED', coingeckoId: 'kinesis-silver',
    anchors: [
      { network: 'kinesis-blockchain', address: null, decimals: null, provenance: 'IDENTITY ANCHOR UNKNOWN: native Kinesis Blockchain asset per kinesis.money (fetched 2026-12-13); no contract address verified from an authoritative source in this slice. Never filled from memory or third-party listings.' },
    ],
    backingNote: 'Each KAG is one ounce of silver, directly allocated 1:1 (kinesis.money trust overview, fetched 2026-12-13). The fetched official page does not say "troy", so troy-ounce equivalence is UNKNOWN.',
    backingTroyOzPerToken: null,
    redemptionNote: 'Physical redemption minimum 200 ounces of silver; fee 0.45% + $100 USD + delivery (kinesis.money, fetched 2026-12-13). MTI6 never redeems.',
    truthState: 'UNVERIFIED',
  },
  {
    id: 'planned-platinum-token', symbol: 'UNKNOWN', name: 'Tokenized platinum (future)', issuer: 'UNKNOWN',
    metal: 'platinum', spotSymbol: 'XPT', status: 'PLANNED', coingeckoId: null,
    anchors: [{ network: 'UNKNOWN', address: null, decimals: null, provenance: 'IDENTITY ANCHOR UNKNOWN: PLANNED slot only; no issuer or contract sourced yet.' }],
    backingNote: null, backingTroyOzPerToken: null, redemptionNote: null, truthState: 'UNVERIFIED',
  },
  {
    id: 'planned-palladium-token', symbol: 'UNKNOWN', name: 'Tokenized palladium (future)', issuer: 'UNKNOWN',
    metal: 'palladium', spotSymbol: 'XPD', status: 'PLANNED', coingeckoId: null,
    anchors: [{ network: 'UNKNOWN', address: null, decimals: null, provenance: 'IDENTITY ANCHOR UNKNOWN: PLANNED slot only; no issuer or contract sourced yet.' }],
    backingNote: null, backingTroyOzPerToken: null, redemptionNote: null, truthState: 'UNVERIFIED',
  },
  {
    id: 'planned-gem-rwa', symbol: 'UNKNOWN', name: 'Tokenized gem / diamond RWA (future)', issuer: 'UNKNOWN',
    metal: 'gem', spotSymbol: null, status: 'PLANNED', coingeckoId: null,
    anchors: [{ network: 'UNKNOWN', address: null, decimals: null, provenance: 'IDENTITY ANCHOR UNKNOWN: PLANNED slot only; gems have no fungible spot price — valuation stays UNKNOWN until a sourced appraisal method exists.' }],
    backingNote: null, backingTroyOzPerToken: null, redemptionNote: null, truthState: 'UNVERIFIED',
  },
  {
    id: 'planned-commodity-rwa', symbol: 'UNKNOWN', name: 'Tokenized commodity RWA (future)', issuer: 'UNKNOWN',
    metal: 'commodity', spotSymbol: 'HG', status: 'PLANNED', coingeckoId: null,
    anchors: [{ network: 'UNKNOWN', address: null, decimals: null, provenance: 'IDENTITY ANCHOR UNKNOWN: PLANNED slot only; no issuer or contract sourced yet. Copper spot unit is itself UNKNOWN (see HG).' }],
    backingNote: null, backingTroyOzPerToken: null, redemptionNote: null, truthState: 'UNVERIFIED',
  },
];

export const tokenizedMetalById = (id: string): TokenizedMetal | null =>
  TOKENIZED_METALS.find((t) => t.id === id) ?? null;

/* ---------------- token prices (gateway -> DefiLlama) ---------------- */

export interface TokenMetalPrice {
  tokenId: string;
  symbol: string;
  priceUsd: number | null;
  change24hPct: number | null;
}

export const TOKEN_PRICE_CHAIN = ['CoinGecko', 'DefiLlama Coins'];

const REGISTERED = TOKENIZED_METALS.filter((t) => t.status === 'REGISTERED' && t.coingeckoId);

/** Pure parser: DefiLlama Coins shape. Missing coin = UNKNOWN. */
export function parseDefiLlamaMetalPrices(raw: unknown): TokenMetalPrice[] | null {
  if (!isRecord(raw) || !isRecord(raw.coins)) return null;
  return REGISTERED.map((t) => {
    const row = (raw.coins as Record<string, unknown>)[`coingecko:${t.coingeckoId}`];
    const price = isRecord(row) ? num(row.price) : null;
    return {
      tokenId: t.id, symbol: t.symbol,
      priceUsd: price !== null && price > 0 ? price : null,
      change24hPct: null, // DefiLlama Coins carries no 24h change; never derived.
    };
  });
}

/** Pure parser: gateway crypto.simplePrice shape. */
export function parseGatewayMetalPrices(raw: unknown): TokenMetalPrice[] | null {
  if (!isRecord(raw) || !isRecord(raw.prices)) return null;
  return REGISTERED.map((t) => {
    const row = (raw.prices as Record<string, unknown>)[t.coingeckoId as string];
    const price = isRecord(row) ? num(row.usd) : null;
    return {
      tokenId: t.id, symbol: t.symbol,
      priceUsd: price !== null && price > 0 ? price : null,
      change24hPct: isRecord(row) ? num(row.change24h) : null,
    };
  });
}

const anyPriced = (rows: TokenMetalPrice[] | null): rows is TokenMetalPrice[] =>
  !!rows && rows.some((r) => r.priceUsd !== null);

/** Token prices: CoinGecko keyed gateway first (existing lane),
 *  DefiLlama Coins second (separate provider). AUTH_REQUIRED is
 *  surfaced honestly in the note, never hidden. */
export function fetchTokenizedMetalPrices(): Promise<Observation<TokenMetalPrice[]>> {
  return governedCoinGecko<TokenMetalPrice[]>(
    'hardassets:token-prices', COINGECKO_TTL.prices, TOKEN_PRICE_CHAIN,
    async () => {
      let authRequired = false;
      try {
        const data = await gatewayPost('crypto.simplePrice', {
          ids: REGISTERED.map((t) => t.coingeckoId),
        });
        const rows = parseGatewayMetalPrices(data);
        if (anyPriced(rows)) {
          return { value: rows, source: 'CoinGecko', note: 'Tokenized metal prices from CoinGecko via the keyed gateway. Powered by CoinGecko. A token price is not spot and not a dealer price.' };
        }
      } catch (err) {
        if (err instanceof StarError && err.code === 'AUTH_REQUIRED') authRequired = true;
      }
      try {
        const keys = REGISTERED.map((t) => `coingecko:${t.coingeckoId}`).join(',');
        const raw = await fetchJson(`https://coins.llama.fi/prices/current/${keys}`);
        const rows = parseDefiLlamaMetalPrices(raw);
        if (anyPriced(rows)) {
          return {
            value: rows, source: 'DefiLlama Coins',
            note: authRequired
              ? 'CoinGecko (keyed gateway) answered AUTH_REQUIRED — no server key configured. Prices continued via DefiLlama Coins (a separate provider, not a CoinGecko fallback).'
              : 'Tokenized metal prices from DefiLlama Coins (keyless). A token price is not spot and not a dealer price.',
          };
        }
      } catch { /* fall through to NO_DATA */ }
      return null;
    },
  );
}

/* ---------------- venue quotes + spreads ---------------- */

export interface VenueQuote {
  venue: string;
  pair: string;
  quoteCurrency: 'USD' | 'USDT';
  last: number | null;
  bid: number | null;
  ask: number | null;
  /** (ask-bid)/mid %, only when bid and ask are both sourced. */
  spreadPct: number | null;
}

export function spreadPct(bid: number | null, ask: number | null): number | null {
  if (bid === null || ask === null || bid <= 0 || ask <= 0 || ask < bid) return null;
  const mid = (bid + ask) / 2;
  return mid > 0 ? ((ask - bid) / mid) * 100 : null;
}

const venue = (
  venueName: string, pair: string, quoteCurrency: 'USD' | 'USDT',
  last: number | null, bid: number | null, ask: number | null,
): VenueQuote => ({
  venue: venueName, pair, quoteCurrency,
  last: last !== null && last > 0 ? last : null,
  bid: bid !== null && bid > 0 ? bid : null,
  ask: ask !== null && ask > 0 ? ask : null,
  spreadPct: spreadPct(bid, ask),
});

/** Pure parsers, shapes from the 2026-12-13 live probes. */
export function parseCoinbasePaxg(raw: unknown): VenueQuote | null {
  if (!isRecord(raw) || !('last' in raw)) return null;
  // Coinbase stats carries no bid/ask: spread stays UNKNOWN.
  return venue('Coinbase Exchange', 'PAXG-USD', 'USD', numStr(raw.last), null, null);
}

export function parseKrakenPaxg(raw: unknown): VenueQuote | null {
  if (!isRecord(raw) || !isRecord(raw.result)) return null;
  const row = Object.values(raw.result)[0];
  if (!isRecord(row)) return null;
  const first = (v: unknown): number | null =>
    Array.isArray(v) ? numStr(v[0]) : null;
  return venue('Kraken', 'PAXG/USD', 'USD', first(row.c), first(row.b), first(row.a));
}

export function parseOkxXaut(raw: unknown): VenueQuote | null {
  if (!isRecord(raw) || !Array.isArray(raw.data) || !isRecord(raw.data[0])) return null;
  const row = raw.data[0];
  return venue('OKX', 'XAUT-USDT', 'USDT', numStr(row.last), numStr(row.bidPx), numStr(row.askPx));
}

export const VENUE_QUOTE_CHAIN = ['Coinbase Exchange', 'Kraken', 'OKX'];

/** All three probed venue lanes, fetched on demand. A lane that
 *  fails is omitted and named in the note — never zero-filled.
 *  These are public market observations (read-only); MTI6 has
 *  no account or order surface on any of them. */
export function fetchMetalVenueQuotes(): Promise<Observation<VenueQuote[]>> {
  return governed<VenueQuote[]>('hardassets:venue-quotes', 60_000, VENUE_QUOTE_CHAIN, async () => {
    const lanes: [string, string, (raw: unknown) => VenueQuote | null][] = [
      ['Coinbase Exchange', 'https://api.exchange.coinbase.com/products/PAXG-USD/stats', parseCoinbasePaxg],
      ['Kraken', 'https://api.kraken.com/0/public/Ticker?pair=PAXGUSD', parseKrakenPaxg],
      ['OKX', 'https://www.okx.com/api/v5/market/ticker?instId=XAUT-USDT', parseOkxXaut],
    ];
    const rows: VenueQuote[] = [];
    const failed: string[] = [];
    for (const [name, url, parse] of lanes) {
      try {
        const row = parse(await fetchJson(url));
        if (row && (row.last !== null || row.bid !== null)) rows.push(row);
        else failed.push(name);
      } catch { failed.push(name); }
    }
    if (rows.length === 0) return null;
    return {
      value: rows,
      source: rows.map((r) => r.venue).join(' + '),
      note: `Public venue quotes as reported (read-only observation; no account, no orders). USDT-quoted rows are labelled USDT, never treated as USD.${failed.length ? ` Lanes that did not answer: ${failed.join(', ')} (UNKNOWN, not zero).` : ''}`,
    };
  });
}

/* ---------------- premium / comparison arithmetic ---------------- */

export interface PremiumToSpot {
  premiumUsdPerToken: number;
  premiumPct: number;
  label: 'PREMIUM' | 'DISCOUNT' | 'AT_SPOT';
}

/** Premium/discount arithmetic ONLY when token price, spot
 *  price and the sourced backing ratio are all present and
 *  positive. Any gap returns null (UNKNOWN) — never an assumed
 *  1:1 backing, never a zero. */
export function premiumToSpot(
  tokenPriceUsd: number | null,
  spotPriceUsdPerTroyOz: number | null,
  backingTroyOzPerToken: number | null,
): PremiumToSpot | null {
  if (
    tokenPriceUsd === null || spotPriceUsdPerTroyOz === null ||
    backingTroyOzPerToken === null ||
    tokenPriceUsd <= 0 || spotPriceUsdPerTroyOz <= 0 || backingTroyOzPerToken <= 0
  ) return null;
  const spotValue = spotPriceUsdPerTroyOz * backingTroyOzPerToken;
  const premiumUsdPerToken = tokenPriceUsd - spotValue;
  const premiumPct = (premiumUsdPerToken / spotValue) * 100;
  return {
    premiumUsdPerToken, premiumPct,
    label: premiumPct > 0 ? 'PREMIUM' : premiumPct < 0 ? 'DISCOUNT' : 'AT_SPOT',
  };
}

export interface VenueComparison {
  bestBid: { venue: string; bid: number } | null;
  bestAsk: { venue: string; ask: number } | null;
  /** Gross best-bid minus best-ask across venues, USD rows only.
   *  An OBSERVATION, never claimed profit: fees, transfer time,
   *  withdrawal state and quote staleness are UNKNOWN here. */
  grossCrossVenueDiffUsd: number | null;
  note: string;
}

export function compareVenues(rows: VenueQuote[]): VenueComparison {
  const usd = rows.filter((r) => r.quoteCurrency === 'USD');
  let bestBid: VenueComparison['bestBid'] = null;
  let bestAsk: VenueComparison['bestAsk'] = null;
  for (const r of usd) {
    if (r.bid !== null && (bestBid === null || r.bid > bestBid.bid)) bestBid = { venue: r.venue, bid: r.bid };
    if (r.ask !== null && (bestAsk === null || r.ask < bestAsk.ask)) bestAsk = { venue: r.venue, ask: r.ask };
  }
  const gross = bestBid && bestAsk && bestBid.venue !== bestAsk.venue
    ? bestBid.bid - bestAsk.ask
    : null;
  return {
    bestBid, bestAsk, grossCrossVenueDiffUsd: gross,
    note: 'Cross-venue difference is an observation only, never claimed arbitrage profit: fees, transfer time, withdrawal state and staleness are UNKNOWN unless separately sourced. USDT rows are excluded from USD comparison.',
  };
}

/** Premium alert evaluation: pure, threshold is owner-set.
 *  Unknown premium or threshold never alerts. */
export function evaluatePremiumAlert(
  premiumPct: number | null,
  thresholdAbsPct: number | null,
): { alert: boolean; reason: string } {
  if (premiumPct === null) return { alert: false, reason: 'Premium UNKNOWN (a sourced input is missing); no alert is invented.' };
  if (thresholdAbsPct === null || thresholdAbsPct < 0) return { alert: false, reason: 'No owner-set threshold recorded; alerting stays off.' };
  return Math.abs(premiumPct) >= thresholdAbsPct
    ? { alert: true, reason: `|premium| ${Math.abs(premiumPct).toFixed(3)}% meets the owner threshold ${thresholdAbsPct}%. Observation only; nothing executes.` }
    : { alert: false, reason: `|premium| ${Math.abs(premiumPct).toFixed(3)}% is below the owner threshold ${thresholdAbsPct}%.` };
}

/* ---------------- bot functions (assignment roles) ---------------- */

export interface HardAssetBotFunction {
  id: string;
  label: string;
  /** Assignment role label from the closed ROLE_LABELS list —
   *  a role, never a bot name. */
  roleLabel: RoleLabel;
  description: string;
  /** What the function may use; honest connection state. */
  lane: string;
  state: 'OBSERVATION_READY' | 'PREPARE_ONLY' | 'NOT_CONNECTED';
}

export const HARD_ASSET_BOT_FUNCTIONS: HardAssetBotFunction[] = [
  { id: 'watch-spot', label: 'Watch spot metals', roleLabel: 'Monitoring', description: 'Fetch-on-demand spot for XAU/XAG/XPT/XPD/HG via the governed Gold API lane; stale reads stay labelled STALE.', lane: 'gold-api.com /price (FREE_WITH_LIMITS)', state: 'OBSERVATION_READY' },
  { id: 'watch-tokens', label: 'Watch tokenized metals', roleLabel: 'Monitoring', description: 'PAXG/XAUT/KAG prices via CoinGecko gateway, then DefiLlama Coins; AUTH_REQUIRED surfaced, never hidden.', lane: 'crypto.simplePrice gateway -> DefiLlama Coins', state: 'OBSERVATION_READY' },
  { id: 'monitor-premiums', label: 'Monitor premiums to spot', roleLabel: 'Intelligence', description: 'Premium/discount arithmetic only when token price, spot and sourced backing ratio are all present; KAG stays UNKNOWN until troy equivalence is sourced.', lane: 'premiumToSpot arithmetic on sourced observations', state: 'OBSERVATION_READY' },
  { id: 'compare-venues', label: 'Compare dealers and on-chain venues', roleLabel: 'Research', description: 'Public venue quotes (Coinbase/Kraken/OKX) compared like-for-like; dealer listings UNKNOWN until a lawful dealer source is probe-verified.', lane: 'Public tickers; dealer lane NOT_CONNECTED', state: 'OBSERVATION_READY' },
  { id: 'quote-swaps', label: 'Quote swaps', roleLabel: 'Routing', description: 'DEX quotes through the existing governed quote chain (fetchSwapQuote) using verified anchors only; a quote is an observation, never a trade.', lane: 'Existing Swap Desk quote chain (Paraswap/KyberSwap/CoW/Velora/OpenOcean)', state: 'PREPARE_ONLY' },
  { id: 'prepare-dex-trades', label: 'Prepare DEX trades (unsigned intent)', roleLabel: 'Operations', description: 'Record an unsigned PREPARED intent with the quote observed at preparation time. No calldata, no signing, no broadcast; Daniel signs in his own wallet after approval.', lane: 'prepareTokenizedMetalIntent record only', state: 'PREPARE_ONLY' },
  { id: 'alerts', label: 'Premium and spread alerts', roleLabel: 'Monitoring', description: 'Alert only against an owner-set threshold on a fully sourced premium; unknown inputs never alert.', lane: 'evaluatePremiumAlert on sourced observations', state: 'OBSERVATION_READY' },
  { id: 'spreads-arbitrage-observation', label: 'Spreads and arbitrage observation', roleLabel: 'Intelligence', description: 'Bid/ask spreads and gross cross-venue differences as observations; fees/transfer/withdrawal UNKNOWN, so profit is never claimed.', lane: 'compareVenues arithmetic on public tickers', state: 'OBSERVATION_READY' },
];

/** Recorded assignments: function id -> canonical principal id.
 *  Default is UNASSIGNED (null) for every function — an
 *  assignment is a record, never activity, and no principal is
 *  shown working a function they were not recorded on. STAR
 *  sits above the Tribe and is not assignable here; Angels are
 *  a separate registry and are refused. */
export interface HardAssetAssignment {
  functionId: string;
  principalId: string | null;
  history: { at: string; by: string; change: string }[];
}

export type HardAssetAssignmentMap = Record<string, HardAssetAssignment>;

export const HARD_ASSET_ASSIGNMENT_STORE_KEY = 'mti6_hard_asset_assignments_v1';

const canonicalPrincipalIds = new Set(TRIBE_PRINCIPALS.map((p) => p.id));
const functionIds = new Set(HARD_ASSET_BOT_FUNCTIONS.map((f) => f.id));

export function emptyHardAssetAssignments(): HardAssetAssignmentMap {
  const map: HardAssetAssignmentMap = {};
  for (const f of HARD_ASSET_BOT_FUNCTIONS) {
    map[f.id] = { functionId: f.id, principalId: null, history: [] };
  }
  return map;
}

export function loadHardAssetAssignments(): HardAssetAssignmentMap {
  const map = emptyHardAssetAssignments();
  try {
    const raw = localStorage.getItem(HARD_ASSET_ASSIGNMENT_STORE_KEY);
    if (!raw) return map;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return map;
    for (const saved of parsed) {
      if (!saved || typeof saved !== 'object' || !functionIds.has(saved.functionId)) continue;
      map[saved.functionId] = {
        functionId: saved.functionId,
        principalId: canonicalPrincipalIds.has(saved.principalId) ? saved.principalId : null,
        history: Array.isArray(saved.history)
          ? saved.history.filter((h: unknown) =>
              !!h && typeof h === 'object' &&
              typeof (h as { at?: unknown }).at === 'string' &&
              typeof (h as { change?: unknown }).change === 'string').slice(-100)
          : [],
      };
    }
  } catch { /* storage unavailable: UNASSIGNED defaults stand */ }
  return map;
}

export function saveHardAssetAssignments(map: HardAssetAssignmentMap): void {
  try {
    const snapshot = Object.values(map).filter((a) => a.principalId !== null || a.history.length > 0);
    localStorage.setItem(HARD_ASSET_ASSIGNMENT_STORE_KEY, JSON.stringify(snapshot));
  } catch { /* session-only */ }
}

/** Assign a function to a canonical Tribe principal (or null to
 *  unassign). Non-canonical ids — STAR, Angels, invented names —
 *  are refused and the map is returned unchanged. */
export function assignHardAssetFunction(
  map: HardAssetAssignmentMap,
  functionId: string,
  principalId: string | null,
  by: 'owner' | 'star' | 'system' = 'owner',
): HardAssetAssignmentMap {
  if (!functionIds.has(functionId)) return map;
  if (principalId !== null && !canonicalPrincipalIds.has(principalId)) return map;
  const current = map[functionId] ?? { functionId, principalId: null, history: [] };
  const name = principalId
    ? TRIBE_PRINCIPALS.find((p) => p.id === principalId)?.displayName ?? principalId
    : 'UNASSIGNED';
  const next: HardAssetAssignment = {
    functionId,
    principalId,
    history: [...current.history, {
      at: new Date().toISOString(), by,
      change: `ASSIGNED → ${name}`,
    }].slice(-100),
  };
  const out = { ...map, [functionId]: next };
  saveHardAssetAssignments(out);
  return out;
}

export const hardAssetRoleLabelsValid = (): boolean =>
  HARD_ASSET_BOT_FUNCTIONS.every((f) => (ROLE_LABELS as readonly string[]).includes(f.roleLabel));

/* ---------------- prepared unsigned intent ---------------- */

export interface TokenizedMetalIntent {
  id: string;
  tokenId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  /** Token amount as entered (decimal string); never priced
   *  into a promise. */
  amountToken: string;
  /** Quote observed at preparation time, if sourced; else null. */
  observedPriceUsd: number | null;
  observedSource: string | null;
  state: 'PREPARED';
  execution: 'DISABLED';
  signer: 'DANIEL_OWN_WALLET';
  note: string;
  preparedAt: string;
}

/** Prepare an unsigned intent record. Refuses PLANNED tokens,
 *  unknown tokens and non-positive amounts. Carries no
 *  calldata and no signature surface; a fresh quote must be
 *  fetched at owner-approval time because quotes expire. */
export function prepareTokenizedMetalIntent(input: {
  tokenId: string;
  side: 'BUY' | 'SELL';
  amountToken: string;
  observedPriceUsd?: number | null;
  observedSource?: string | null;
}): TokenizedMetalIntent | null {
  const token = tokenizedMetalById(input.tokenId);
  if (!token || token.status !== 'REGISTERED') return null;
  const amount = Number(input.amountToken);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  const price = input.observedPriceUsd ?? null;
  return {
    id: `hardasset-intent-${Date.now().toString(36)}`,
    tokenId: token.id,
    symbol: token.symbol,
    side: input.side,
    amountToken: input.amountToken.trim(),
    observedPriceUsd: price !== null && price > 0 ? price : null,
    observedSource: price !== null && price > 0 ? (input.observedSource ?? null) : null,
    state: 'PREPARED',
    execution: 'DISABLED',
    signer: 'DANIEL_OWN_WALLET',
    note: 'Unsigned intent only. MTI6 prepares and records; it never signs, broadcasts, or holds keys or funds. Daniel approves and signs in his own wallet, on a fresh quote.',
    preparedAt: new Date().toISOString(),
  };
}

/* ---------------- physical desks ---------------- */

export interface PhysicalDesk {
  id: string;
  metal: string;
  spotSymbol: SpotMetalSymbol | null;
  tokenIds: string[];
  /** Dealer listings: empty until a lawful dealer source is
   *  probe-verified. Empty reads UNKNOWN, never "no dealers". */
  dealers: { name: string; premiumNote: string; provenance: string }[];
  dealerState: 'UNKNOWN';
  note: string;
}

export const PHYSICAL_DESKS: PhysicalDesk[] = [
  { id: 'desk-gold', metal: 'Gold', spotSymbol: 'XAU', tokenIds: ['paxg', 'xaut'], dealers: [], dealerState: 'UNKNOWN', note: 'Spot via Gold API; tokenized leg PAXG/XAUT. Dealer coins/bars and their premiums are UNKNOWN until sourced — spot is never presented as a dealer price.' },
  { id: 'desk-silver', metal: 'Silver', spotSymbol: 'XAG', tokenIds: ['kag'], dealers: [], dealerState: 'UNKNOWN', note: 'Spot via Gold API; tokenized leg KAG (premium gated until troy equivalence is sourced). Dealer listings UNKNOWN until sourced.' },
  { id: 'desk-platinum', metal: 'Platinum', spotSymbol: 'XPT', tokenIds: ['planned-platinum-token'], dealers: [], dealerState: 'UNKNOWN', note: 'Spot via Gold API; tokenized platinum is a PLANNED slot with IDENTITY ANCHOR UNKNOWN. Dealer listings UNKNOWN until sourced.' },
  { id: 'desk-diamond', metal: 'Diamond', spotSymbol: null, tokenIds: ['planned-gem-rwa'], dealers: [], dealerState: 'UNKNOWN', note: 'Diamonds have no fungible spot price; valuation is UNKNOWN until a sourced appraisal method exists. No price is invented for this desk.' },
];

/* ---------------- profits-only distribution ---------------- */

export const HARD_ASSET_PROFITS_ONLY_NOTE =
  'Physical metal goes to Daniel only from verified profits. ' +
  'Principal, unrealized gains, paper/practice results and ' +
  'unverified figures never fund a physical distribution. ' +
  'An unmeasured profit is UNKNOWN, never zero and never ' +
  'assumed available.';

export interface DistributionGate {
  state: 'ALLOWED_FROM_VERIFIED_PROFITS' | 'BLOCKED_EXCEEDS_VERIFIED_PROFITS' | 'UNKNOWN';
  reason: string;
}

/** Gate a physical-metal distribution on verified profits.
 *  Null (unmeasured) verified profit reads UNKNOWN and blocks;
 *  it is never treated as zero available or as permission. */
export function evaluatePhysicalDistribution(input: {
  verifiedProfitUsd: number | null;
  requestedUsd: number | null;
}): DistributionGate {
  const { verifiedProfitUsd, requestedUsd } = input;
  if (verifiedProfitUsd === null || requestedUsd === null) {
    return { state: 'UNKNOWN', reason: 'Verified profit or requested amount is UNKNOWN (unmeasured). No distribution is prepared from an unknown.' };
  }
  if (requestedUsd <= 0) {
    return { state: 'UNKNOWN', reason: 'Requested amount is not positive; nothing to distribute.' };
  }
  if (verifiedProfitUsd < requestedUsd) {
    return { state: 'BLOCKED_EXCEEDS_VERIFIED_PROFITS', reason: 'Requested amount exceeds verified profits. Physical metal is funded from verified profits only — never principal or unrealized gains.' };
  }
  return { state: 'ALLOWED_FROM_VERIFIED_PROFITS', reason: 'Requested amount is within verified profits. Preparation only: Daniel approves and executes any purchase/redemption himself.' };
}
