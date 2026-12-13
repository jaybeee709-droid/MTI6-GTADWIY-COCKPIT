/* Sovereign Data Federation gateway reads (2026-12-13):
 * super-fallback prices + measured health + cache state.
 * Client sends symbols/category only; keys stay in Netlify env,
 * routing/cache/health decisions are measured server-side. */
import { governed, type Observation } from './live-data-core';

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

export function fetchSovereignPrices(symbols: string[] = ['BTC', 'ETH', 'SOL']): Promise<Observation<SovereignPricesRead>> {
  const wanted = [...new Set(symbols)].slice(0, 7);
  return governed<SovereignPricesRead>(`sovereign-prices:${wanted.join(',')}`, 30_000,
    ['MTI6 gateway sovereign.prices (super fallback)'], async () => {
      const { res, body } = await gatewayPost('sovereign.prices', { symbols: wanted });
      if (!res.ok || !body?.ok || !body.data?.prices) return null;
      return {
        value: {
          prices: body.data.prices as Record<string, SovereignPrice>,
          missing: (body.data.missing ?? []) as string[],
          lane: String(body.data.lane ?? 'UNKNOWN'),
          cacheState: String(body.data.cache?.state ?? 'UNKNOWN'),
          attempts: (body.data.attempts ?? []) as SovereignAttempt[],
        },
        source: `MTI6 gateway sovereign.prices via ${body.data.lane}`,
        note: 'Super fallback: CoinGecko → CMC → DefiLlama → CoinPaprika → labelled stale cache → NO_DATA. Observation only.',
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
      if (!res.ok || !body?.ok || !Array.isArray(body.data?.rows)) return null;
      return {
        value: { rows: body.data.rows, measured: Number(body.data.measured ?? 0) },
        source: 'MTI6 gateway sovereign.health',
        note: 'Last measured lane health, dimensions only, no score. Unlisted = UNMEASURED.',
      };
    });
}
