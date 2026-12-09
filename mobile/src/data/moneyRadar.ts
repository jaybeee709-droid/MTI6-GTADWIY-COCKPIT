/**
 * Mobile Money Radar Layer 3, Slice A — observation-only prices.
 *
 * Mobile never calls CoinGecko (or any provider) directly and
 * holds no key: one transport posts {action, payload} to the
 * Deploy Preview /api/mti6 proxy, action restricted to the six
 * already-allowlisted price actions. The CoinGecko key lives
 * server-side (MTI6_COINGECKO_API_KEY); until Daniel creates that
 * exact Netlify variable, AUTH_REQUIRED -> NO_DATA is the honest
 * outcome, never a fabricated or zero price.
 *
 * Freshness vocabulary mirrors web: LIVE / CACHED / STALE /
 * NO_DATA, with fetched-at attestation on every value. Cache and
 * quota counters go through the Lane B adapter seam: the price
 * cache (records) persists natively where expo-sqlite opened,
 * quota counters (kv) stay SESSION_ONLY_NOT_PERSISTED until
 * MMKV lands in slice 2, so quota counts are this-session
 * estimates, not a
 * monthly ledger — the CoinGecko dashboard stays authoritative.
 * Manual/visible-screen fetch only; no background polling.
 *
 * Observation only: no scan/signals (Slice B), no balances
 * (prices are not balances), no returns/APY, no execution path.
 * Proxy gate is OFF and mobile has no session yet, so nothing
 * here is presented as authenticated.
 */
import {
  STAR_ACTOR,
  checkAccess,
  denialNote,
} from '../../../packages/knowledge-data/src/knowledge-gate';
import { layerStatus, storageDelete, storageGet, storageSet } from '../storage/adapter';

export const MONEY_RADAR_PROXY_URL =
  'https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app/api/mti6';

export const PRICE_ACTIONS = [
  'market.prices',
  'crypto.simplePrice',
  'crypto.coinMarkets',
  'crypto.coin',
  'crypto.marketChart',
  'crypto.search',
] as const;
export type PriceAction = (typeof PRICE_ACTIONS)[number];

export const ATTRIBUTION = 'Powered by CoinGecko';
export const PRICE_TTL_MS = 5 * 60 * 1000;
/** Ruled CoinGecko governor (web quota-config): 8,000 credits/mo
 * internal budget, 50/min. Mobile counts are session estimates. */
export const QUOTA = { monthlyBudget: 8000, perMinute: 50 } as const;

export const WATCHED_ASSETS = [
  { symbol: 'BTC', id: 'bitcoin' },
  { symbol: 'ETH', id: 'ethereum' },
  { symbol: 'SOL', id: 'solana' },
  { symbol: 'DOGE', id: 'dogecoin' },
  { symbol: 'XRP', id: 'ripple' },
  { symbol: 'LTC', id: 'litecoin' },
  { symbol: 'ADA', id: 'cardano' },
] as const;

export type Freshness = 'LIVE' | 'CACHED' | 'STALE' | 'NO_DATA';

export interface PriceObservation {
  symbol: string;
  priceUsd: number;
  change24h: number | null;
}

export interface MoneyRadarRead {
  freshness: Freshness;
  prices: PriceObservation[];
  source: string | null;
  fetchedAt: number | null;
  /** Machine code for honest failure states, e.g. AUTH_REQUIRED. */
  code: string | null;
  note: string;
  attribution: string;
  storageState: string;
  execution: 'DISABLED';
}

type Fetcher = (url: string, init: {
  method: string;
  headers: Record<string, string>;
  body: string;
}) => Promise<{ json: () => Promise<unknown> }>;

const CACHE_KEY = 'money-radar:prices:v1';
const QUOTA_KEY = 'money-radar:quota:v1';

interface CacheEntry {
  fetchedAt: number;
  prices: PriceObservation[];
}
interface QuotaState {
  month: string;
  monthCount: number;
  recent: number[];
}

function readJson<T>(ns: 'kv' | 'records', key: string): T | null {
  try {
    const raw = storageGet(ns, key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function baseRead(partial: Partial<MoneyRadarRead>): MoneyRadarRead {
  return {
    freshness: 'NO_DATA',
    prices: [],
    source: null,
    fetchedAt: null,
    code: null,
    note: '',
    attribution: ATTRIBUTION,
    storageState: layerStatus('records').state,
    execution: 'DISABLED',
    ...partial,
  };
}

export class ProxyError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

/** The single mobile transport. Rejects any non-price action
 * before any network attempt; one POST, no retry loop. */
export async function proxyPost(
  action: string,
  payload: unknown,
  fetcher: Fetcher = fetch as unknown as Fetcher,
): Promise<unknown> {
  if (!(PRICE_ACTIONS as readonly string[]).includes(action)) {
    throw new ProxyError('UNSUPPORTED_ACTION', `Action "${action}" is not a mobile price action.`);
  }
  let env: { ok?: boolean; data?: unknown; error?: { code?: string; message?: string } } | null;
  try {
    const res = await fetcher(MONEY_RADAR_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    env = (await res.json().catch(() => null)) as typeof env;
  } catch {
    throw new ProxyError('UNREACHABLE', 'The preview proxy could not be reached.');
  }
  if (!env || !env.ok) {
    throw new ProxyError(env?.error?.code ?? 'UPSTREAM_ERROR', env?.error?.message ?? 'The proxy request failed.');
  }
  return env.data;
}

export interface FetchPricesOptions {
  fetcher?: Fetcher;
  now?: number;
  forceRefresh?: boolean;
  limits?: { monthlyBudget: number; perMinute: number };
}

/** Clear session cache/quota (also the harness reset seam). */
export function clearMoneyRadarSession(): void {
  storageDelete('records', CACHE_KEY);
  storageDelete('kv', QUOTA_KEY);
}

export async function fetchPrices(options: FetchPricesOptions = {}): Promise<MoneyRadarRead> {
  const now = options.now ?? Date.now();
  const limits = options.limits ?? QUOTA;

  const verdict = checkAccess(
    { actor: STAR_ACTOR, domain: 'encyclopedia', query: { kind: 'counts' }, by: 'owner' },
    {},
  );
  if (verdict.verdict !== 'ALLOWED') {
    return baseRead({
      code: 'GATE_REFUSED',
      note:
        verdict.verdict === 'DENIED'
          ? denialNote(verdict.deniedFor, verdict.axis, 'encyclopedia')
          : verdict.reason,
    });
  }

  const cache = readJson<CacheEntry>('records', CACHE_KEY);
  const cacheAge = cache ? now - cache.fetchedAt : null;
  if (cache && cacheAge !== null && cacheAge <= PRICE_TTL_MS && !options.forceRefresh) {
    return baseRead({
      freshness: 'CACHED',
      prices: cache.prices,
      source: 'CoinGecko via preview proxy',
      fetchedAt: cache.fetchedAt,
      note: 'Served from session cache within the 5-minute price TTL; no network attempt.',
    });
  }

  const month = new Date(now).toISOString().slice(0, 7);
  const quota: QuotaState = readJson<QuotaState>('kv', QUOTA_KEY) ?? { month, monthCount: 0, recent: [] };
  if (quota.month !== month) {
    quota.month = month;
    quota.monthCount = 0;
  }
  quota.recent = quota.recent.filter((t) => now - t < 60_000);
  if (quota.monthCount >= limits.monthlyBudget || quota.recent.length >= limits.perMinute) {
    if (cache) {
      return baseRead({
        freshness: cacheAge !== null && cacheAge <= PRICE_TTL_MS ? 'CACHED' : 'STALE',
        prices: cache.prices,
        source: 'CoinGecko via preview proxy',
        fetchedAt: cache.fetchedAt,
        code: 'QUOTA_EXHAUSTED',
        note: 'Session quota guard reached (QUOTA_EXHAUSTED) — serving last known value, no network attempt. Counts are session estimates; the CoinGecko dashboard is authoritative.',
      });
    }
    return baseRead({
      code: 'QUOTA_EXHAUSTED',
      note: 'Session quota guard reached (QUOTA_EXHAUSTED) — no network attempt was made.',
    });
  }

  try {
    const data = (await proxyPost(
      'crypto.simplePrice',
      { ids: WATCHED_ASSETS.map((a) => a.id) },
      options.fetcher,
    )) as { prices?: Record<string, { usd?: unknown; change24h?: unknown }> } | null;
    const prices: PriceObservation[] = [];
    for (const asset of WATCHED_ASSETS) {
      const row = data?.prices?.[asset.id];
      if (row && typeof row.usd === 'number' && Number.isFinite(row.usd) && row.usd > 0) {
        prices.push({
          symbol: asset.symbol,
          priceUsd: row.usd,
          change24h:
            typeof row.change24h === 'number' && Number.isFinite(row.change24h) ? row.change24h : null,
        });
      }
    }
    quota.monthCount += 1;
    quota.recent.push(now);
    storageSet('kv', QUOTA_KEY, JSON.stringify(quota));
    if (prices.length === 0) {
      return baseRead({ code: 'NO_DATA', note: 'Proxy answered with no usable prices — NO_DATA, never zero.' });
    }
    storageSet('records', CACHE_KEY, JSON.stringify({ fetchedAt: now, prices } satisfies CacheEntry));
    return baseRead({
      freshness: 'LIVE',
      prices,
      source: 'CoinGecko via preview proxy',
      fetchedAt: now,
      note: 'Fetched just now through the keyed proxy. Observation only — prices are not balances.',
    });
  } catch (err) {
    const code = err instanceof ProxyError ? err.code : 'UPSTREAM_ERROR';
    const message = err instanceof Error ? err.message : 'Price read failed.';
    if (cache) {
      return baseRead({
        freshness: 'STALE',
        prices: cache.prices,
        source: 'CoinGecko via preview proxy',
        fetchedAt: cache.fetchedAt,
        code,
        note: `${message} Serving last known value as STALE, never relabelled live.`,
      });
    }
    return baseRead({
      code,
      note:
        code === 'AUTH_REQUIRED'
          ? 'AUTH_REQUIRED — no MTI6_COINGECKO_API_KEY configured on the server yet. NO_DATA until Daniel completes that Netlify step.'
          : `${message} NO_DATA.`,
    });
  }
}
