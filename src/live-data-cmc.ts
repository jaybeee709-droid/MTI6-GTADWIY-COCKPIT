/* CoinMarketCap Basic read via gateway cmc.quotesLatest
 * (2026-12-13). Key lives only in Netlify env MTI6_CMC_API_KEY;
 * the client sends symbols only. NOT_CONFIGURED (key placement
 * pending) and AUTH_REJECTED both surface as NO_DATA here with
 * the gateway code in the note — never a zero price. */
import { governed, type Observation } from './live-data-core';

export interface CmcQuote {
  id: number | null;
  name: string | null;
  symbol: string | null;
  slug: string | null;
  cmcRank: number | null;
  priceUsd: number | null;
  change24hPct: number | null;
  change7dPct: number | null;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
  lastUpdated: string | null;
}

export interface CmcQuotesRead {
  quotes: CmcQuote[];
  missing: string[];
}

export function fetchCmcQuotes(symbols: string[] = ['BTC', 'ETH', 'SOL']): Promise<Observation<CmcQuotesRead>> {
  const wanted = [...new Set(symbols)].slice(0, 25);
  return governed<CmcQuotesRead>(`cmc-quotes:${wanted.join(',')}`, 120_000,
    ['MTI6 gateway cmc.quotesLatest (CoinMarketCap Basic)'], async () => {
      const res = await fetch('/api/mti6', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cmc.quotesLatest', payload: { symbols: wanted } }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.ok || !body.data || !Array.isArray(body.data.quotes)) return null;
      return {
        value: { quotes: body.data.quotes as CmcQuote[], missing: (body.data.missing ?? []) as string[] },
        source: 'MTI6 gateway cmc.quotesLatest',
        note: 'CoinMarketCap Basic observation only. Missing symbol = UNKNOWN, never zero. Not a tradable quote.',
      };
    });
}
