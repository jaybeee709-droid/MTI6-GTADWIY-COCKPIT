/* Lanes 5-8 (2026-12-27) shared core — keyless observation seams only.
 * Every source stays NOT_CONNECTED until a dated live probe is recorded
 * by the integrator; parsers/builders here do not claim connectivity.
 * HTTP 429 is a hard stop: no retry, no fallback hop in the same call.
 * No secrets, accounts, credits, scraping, or execution surface. */
export type LaneStatus = 'NOT_CONNECTED';
export interface LaneSource {
  id: string; lane: 5 | 6 | 7 | 8; name: string; endpoint: string;
  auth: 'none' | 'none-gateway-ua' | 'optional-mailto' | 'optional-app-token';
  licence: string; fallback: string; status: LaneStatus;
  probeOwed: string;
}
export class RateLimitStop extends Error {
  readonly status = 429;
  constructor(url: string) { super(`429 hard stop, no retry: ${url}`); this.name = 'RateLimitStop'; }
}
export type FetchLike = (url: string, init?: { headers?: Record<string, string> }) =>
  Promise<{ status: number; text: () => Promise<string> }>;
/** One anonymous GET. 429 throws RateLimitStop; other non-200 returns null. */
export async function fetchTextOnce(fetchImpl: FetchLike, url: string): Promise<string | null> {
  const r = await fetchImpl(url, { headers: { Accept: 'application/json, text/csv, application/atom+xml' } });
  if (r.status === 429) throw new RateLimitStop(url);
  if (r.status !== 200) return null;
  return r.text();
}
/** Try builders in order; a 429 anywhere stops the whole chain. */
export async function tryChain<T>(steps: Array<() => Promise<T | null>>): Promise<T | null> {
  for (const s of steps) { const v = await s(); if (v !== null) return v; }
  return null;
}
export const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
export const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v : null);
export const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v
  : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null;
export const cap = (n: number, max: number): number => Math.max(1, Math.min(max, Math.floor(n) || 1));
