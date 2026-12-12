/* FX reference rates via the gateway fx.rates action
 * (Frankfurter keyless, ECB daily reference). Daily reference
 * only — not a tradable quote, no bid/ask, never invented:
 * currencies outside the ECB set read NO_DATA, a failed read
 * reads DATA_UNAVAILABLE. Cached locally 6 hours (the source
 * publishes once per business day). */
export interface FxReference {
  state: 'REFERENCE' | 'NO_DATA' | 'DATA_UNAVAILABLE';
  base: string;
  rates: Record<string, number>;
  date: string | null;
  unsupported: string[];
  source: string;
}

const CACHE_KEY = 'mti6_fx_reference_v1';
const CACHE_MS = 6 * 60 * 60 * 1000;

export async function loadFxReference(symbols: string[]): Promise<FxReference> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as { at: number; data: FxReference };
      if (Date.now() - cached.at < CACHE_MS && cached.data?.state === 'REFERENCE') {
        return cached.data;
      }
    }
  } catch { /* cache is best-effort */ }

  try {
    const res = await fetch('/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'fx.rates', payload: { base: 'USD', symbols } }),
    });
    const body = await res.json();
    if (!res.ok || !body?.ok || !body.data) throw new Error('fx gateway failed');
    const data = body.data as FxReference;
    if (data.state === 'REFERENCE') {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* ignore */ }
    }
    return data;
  } catch {
    return { state: 'DATA_UNAVAILABLE', base: 'USD', rates: {}, date: null, unsupported: [], source: 'frankfurter' };
  }
}

export function formatFxRate(rate: number): string {
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  return rate.toPrecision(4);
}
