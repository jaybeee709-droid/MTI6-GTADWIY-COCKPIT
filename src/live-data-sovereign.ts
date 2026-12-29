/* Sovereign Data Federation gateway reads (2026-12-13):
 * super-fallback prices + measured health + cache state.
 * Client sends symbols/category only; keys stay in Netlify env,
 * routing/cache/health decisions are measured server-side. */
import { governed, parseRetryAfterMs, type GovernedResult, type Observation } from './live-data-core';

export interface SovereignPrice {
  priceUsd: number;
  change24hPct: number | null;
}

export interface SovereignAttempt {
  provider: string;
  state: string;
  latencyMs?: number | null;
  detail?: string;
}

export interface SovereignPricesRead {
  prices: Record<string, SovereignPrice>;
  missing: string[];
  lane: string;
  cacheState: string;
  attempts: SovereignAttempt[];
}

async function gatewayPost(action: string, payload: Record<string, unknown>) {
  const res = await fetch('/api/mti6', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  });
  const body = await res.json().catch(() => null);
  return { res, body };
}

/* Name the negative state for governed()'s short-TTL negative
 * cache: NO_DATA / NOT_CONFIGURED keep their code; a 429 holds
 * for its Retry-After (seconds or HTTP-date) as NO_DATA. Other
 * failures stay a plain null (generic NO_DATA negative cache). */
function negativeFrom<T>(res: Response, body: any): GovernedResult<T> {
  const code = body?.error?.code;
  if (code === 'NOT_CONFIGURED') return { negative: 'NOT_CONFIGURED', note: 'gateway answered NOT_CONFIGURED; no key placed server-side.' };
  if (code === 'NO_DATA') return { negative: 'NO_DATA', note: 'gateway answered NO_DATA; every lane failed, nothing invented.' };
  if (res.status === 429 || code === 'RATE_LIMITED') {
    const ms = parseRetryAfterMs(res.headers.get('retry-after'))
      ?? (typeof body?.error?.retryAfterMs === 'number' ? body.error.retryAfterMs : null)
      ?? parseRetryAfterMs(body?.error?.retryAfter != null ? String(body.error.retryAfter) : null);
    return { negative: 'NO_DATA', note: 'gateway RATE_LIMITED (429 hard stop); holding for Retry-After.',
      ...(ms !== null && ms > 0 ? { negativeTtlMs: ms } : {}) };
  }
  return null;
}

export function fetchSovereignPrices(symbols: string[] = ['BTC', 'ETH', 'SOL']): Promise<Observation<SovereignPricesRead>> {
  const wanted = [...new Set(symbols)].slice(0, 7);
  return governed<SovereignPricesRead>(`sovereign-prices:${wanted.join(',')}`, 30_000,
    ['MTI6 gateway sovereign.prices (super fallback)'], async () => {
      const { res, body } = await gatewayPost('sovereign.prices', { symbols: wanted });
      if (!res.ok || !body?.ok || !body.data?.prices) return negativeFrom<SovereignPricesRead>(res, body);
      return {
        value: {
          prices: body.data.prices as Record<string, SovereignPrice>,
          missing: (body.data.missing ?? []) as string[],
          lane: String(body.data.lane ?? 'UNKNOWN'),
          cacheState: String(body.data.cache?.state ?? 'UNKNOWN'),
          attempts: (body.data.attempts ?? []) as SovereignAttempt[],
        },
        source: `MTI6 gateway sovereign.prices via ${body.data.lane}`,
        note:'Super fallback: CoinGecko → CMC → DefiLlama → CoinPaprika → labelled stale cache → NO_DATA.',
      };
    });
}

export interface SovereignHealthRead {
  rows: { provider: string; state: string; latencyMs: number | null; at: string; detail: string }[];
  measured: number;
}

export function fetchSovereignHealth(): Promise<Observation<SovereignHealthRead>> {
  return governed<SovereignHealthRead>('sovereign-health', 30_000,
    ['MTI6 gateway sovereign.health'], async () => {
      const { res, body } = await gatewayPost('sovereign.health', {});
      if (!res.ok || !body?.ok || !Array.isArray(body.data?.rows)) return negativeFrom<SovereignHealthRead>(res, body);
      return {
        value: { rows: body.data.rows, measured: Number(body.data.measured ?? 0) },
        source: 'MTI6 gateway sovereign.health',
        note: 'Last measured lane health, dimensions only, no score. Unlisted = UNMEASURED.',
      };
    });
}
