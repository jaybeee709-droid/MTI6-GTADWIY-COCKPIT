/* api-registry-types.ts — registry types, fallback chains and
 * shared notes (USAGE_UNKNOWN_NOTE / NO_FALLBACK). The registry
 * documentation comment from the original file heads this file;
 * the entries live in api-registry-catalog-1/2/3, the combined
 * array and accessors in api-registry-core.ts, and the public
 * API is re-exported by the api-registry.ts barrel.
 */
/* API REGISTRY — v247 part 2 (2026-11-25).
 *
 * One entry per API the platform needs, grouped by the bot that
 * owns the work that uses it. This file DOCUMENTS the registry;
 * it does not wire, rewire, or call anything, and it carries NO
 * key values anywhere — key NAMES only.
 *
 * SOURCES (read 2026-11-25, development HEAD v245):
 * - KEYS-NEEDED-2026-11-25.md — the keys list + the Nov 25
 *   5:37 PM Netlify dashboard check (names only, no values).
 * - src/resource-catalog-data.ts + src/source-registry-data.ts —
 *   cost classes and the catalogued provider records.
 * - netlify/functions/mti6-proxy.mjs — the gateway's
 *   providersConfigured list (transitland, star, coingecko,
 *   geoapify, locationiq, adsb, nycdot, gdacs, caltrans,
 *   maryland, louisiana, utah) and the env names it reads.
 * - src/live-data.ts — the wired fallback chains (PRICE_CHAIN,
 *   HISTORY_CHAIN, the swap-quote chain).
 *
 * KEY STATUS RULE: CONFIGURED means the exact env name the code
 * reads is present in Netlify per the Nov 25 dashboard check.
 * A key present under a DIFFERENT name counts only when the code
 * explicitly reads that name — CoinGecko reads
 * MTI6_COINGECKO_API_KEY first, then COINGECKO_API_KEY.
 *
 * USAGE RULE: usage is 'UNKNOWN' on every entry. There is no
 * usage metering anywhere in the app — no call counter, no
 * quota tracker, no request log was found in src/ (grep for
 * usage / metering / callCount / requestCount returns nothing
 * but a tile-policy note). Never invent a usage count.
 *
 * MONTHLY LIMIT RULE: a number only with a named source. Where
 * sources conflict, the CONSERVATIVE figure wins (LocationIQ
 * 5,000/month, not 5,000/day). Where no monthly figure could be
 * sourced, the limit is 'UNKNOWN' and the note says what IS
 * known (e.g. a daily rate) instead of guessing a monthly one.
 *
 * FALLBACK RULE: fallbackOrder lists the real chain where one
 * is WIRED (live-data.ts or the proxy) or DOCUMENTED as in
 * flight. fallbackWired=false means the chain is only
 * documented/planned — do not read it as wired. Where no chain
 * exists the entry says so honestly: fallbackNote
 * 'NO FALLBACK — single source'.
 *
 * PRINCIPAL RULE: where src/web-harvest.ts seeds name a
 * principal for that exact source, the seed is followed
 * (CoinGecko→JUDAH, Coinbase→REUBEN, DefiLlama yields→
 * ISSACHAR, DexScreener→ZEBULUN, DefiLlama protocols→GAD,
 * chains→ASHER, stablecoins→NAPHTALI, fees→MANASSEH,
 * Pendle→SIMEON, Hacker News→LEVI, Alternative.me→JOSEPH,
 * Honeypot.is→BENJAMIN, ArcGIS camera discovery→JUDAH /
 * REUBEN / GAD / ASHER). STAR provider keys go to 'star'
 * (STAR is not a Tribe principal). Everything else follows
 * the domain-owner table below — a registry bookkeeping
 * assignment by the work that uses the API, NOT a change to
 * any principal's identity or standing assignment (roles are
 * assignments, and assignments live in principal-assignments).
 *   prices → tribe-judah · yields → tribe-issachar ·
 *   dex pairs / swap quotes → tribe-zebulun ·
 *   on-chain data → tribe-naphtali ·
 *   transit / routing → tribe-gad ·
 *   geocoding / maps → tribe-asher ·
 *   weather / atmosphere / disasters → tribe-manasseh ·
 *   cameras / live feeds → tribe-reuben ·
 *   news / social / knowledge → tribe-levi ·
 *   sentiment → tribe-joseph · security checks → tribe-benjamin
 */

export type ApiKeyStatus = 'CONFIGURED' | 'NOT_CONFIGURED';

/** Cost classes exactly as recorded in the Resource Engine
 *  catalog (FREE_OAUTH and SELF_HOSTABLE are catalog classes
 *  too — Mobility Database is OAuth, OSRM is self-hostable). */
export type ApiCostClass =
  | 'FREE_KEYLESS'
  | 'FREE_KEY_REQUIRED'
  | 'FREE_WITH_LIMITS'
  | 'FREE_OAUTH'
  | 'FREEMIUM'
  | 'PAID'
  | 'SELF_HOSTABLE'
  | 'UNKNOWN';

/** 'star' for STAR provider keys; otherwise a Tribe principal id
 *  from TRIBE_PRINCIPALS in worlds-data.ts. */
export type ApiAssignedPrincipal = string;

export interface ApiRegistryEntry {
  id: string;
  name: string;
  provider: string;
  /** Work domain, e.g. 'prices', 'transit', 'cameras'. */
  category: string;
  assignedPrincipal: ApiAssignedPrincipal;
  /** Env variable NAME only, or null when no key exists / the
   *  API is keyless. Never a value. */
  keyName: string | null;
  keyStatus: ApiKeyStatus;
  keyNote?: string;
  /** Monthly call cap as a number with a source, or 'UNKNOWN'. */
  monthlyLimit: number | 'UNKNOWN';
  /** Where the monthly figure came from; null when UNKNOWN. */
  monthlyLimitSource: string | null;
  monthlyLimitNote?: string;
  /** Fallback chain in order (provider names). Empty when none. */
  fallbackOrder: string[];
  /** True only when the chain is WIRED in code today. */
  fallbackWired: boolean;
  /** 'NO FALLBACK — single source' when fallbackOrder is empty,
   *  or a note on a documented-but-unwired chain. */
  fallbackNote?: string;
  /** Always 'UNKNOWN' — no usage metering exists in the app. */
  usage: 'UNKNOWN';
  usageNote: string;
  costClass: ApiCostClass;
  costNote?: string;
  /** Wired into the app or the proxy today (vs listed/planned). */
  wired: boolean;
  wiredNote?: string;
}

export const USAGE_UNKNOWN_NOTE =
  'UNKNOWN — no usage metering exists in the app (no call counter, quota tracker or request log was found in src/), so no measured count can be reported.';

export const NO_FALLBACK = 'NO FALLBACK — single source';

/* The wired price chain, verbatim from PRICE_CHAIN in
 * src/live-data.ts (first success wins, every failure falls
 * through, governed by the TTL/dedupe governor). */
export const PRICE_CHAIN: string[] = [
  'CoinGecko', 'DefiLlama Coins', 'Coinbase', 'CoinPaprika',
  'Kraken', 'OKX', 'KuCoin', 'Binance US', 'CoinLore',
  'Bitstamp', 'Bitfinex', 'Gemini', 'Gate.io', 'MEXC', 'Bitget',
  'Blockchain.com',
];

/* The wired swap-quote chain, verbatim from fetchSwapQuote in
 * src/live-data-dex.ts (probed live 2026-11-24/25; OpenOcean
 * joined as the 5th lane 2026-12-12). */
export const SWAP_QUOTE_CHAIN: string[] = [
  'Paraswap', 'KyberSwap Aggregator', 'CoW Swap', 'Velora', 'OpenOcean',
];

/* The wired geocoding chain in the proxy (geo.geocode:
 * Geoapify first, LocationIQ second). */
export const GEOCODE_CHAIN: string[] = ['Geoapify', 'LocationIQ'];

/* The STAR provider chain — WIRED in v246 (proxy star.chat:
 * OpenRouter first, then Anthropic Claude, then Google Gemini).
 * The live fallback trigger is still unproven — it is only
 * proven when OpenRouter actually fails. */
export const STAR_CHAIN: string[] = [
  'OpenRouter', 'Anthropic Claude', 'Google Gemini',
];


/* The wired bridge-quote availability chain, verbatim from
 * BRIDGE_QUOTE_CHAIN in src/live-data-bridge.ts (fetchBridgeQuote:
 * Across suggested-fees first, deBridge DLN estimation second;
 * first success wins). Availability fallback only — NOT a route
 * comparison or best-route selection; each provider's unreported
 * figures stay null. Both lanes probed live keyless 2026-12-13. */
export const BRIDGE_QUOTE_CHAIN: string[] = ['Across', 'deBridge DLN'];

/* The wired Bitcoin-tip chain, verbatim from BTC_TIP_CHAIN in
 * src/live-data-prices.ts (fetchBitcoinTip: Blockstream Esplora
 * first, mempool.space second; identical tip-height semantics).
 * Both probed live keyless 2026-12-13 (height 979940 from each). */
export const BTC_TIP_CHAIN: string[] = ['Blockstream Esplora', 'mempool.space'];
