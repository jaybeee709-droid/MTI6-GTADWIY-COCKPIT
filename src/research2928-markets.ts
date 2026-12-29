/* Research Dec 28-29 lane A (2026-12-29): markets keyless legs.
 * Registry only — fetches nothing. CONFIGURED_UNTESTED until
 * a dated Deploy Preview probe; wired is not connected, never
 * LIVE, never STAR-routing authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-research2928-markets.mjs.
 * Detail: docs/RESEARCH2928-MARKETS-2026-12-29.md.
 * Endpoint shapes verified from provider docs 2026-12-29
 * (Trifecta /api, BIS SDMX v1, Commodity Origins developers,
 * FxTrusts news API, Waypoint market-status terms).
 * Waypoint Quant is catalog-only: terms bar republishing or
 * commercially exploiting the dataset, so NO gateway action;
 * internal SCHEDULE check only, never LIVE. */

export const RESEARCH2928_MARKETS_STATE = 'CONFIGURED_UNTESTED' as const;
export const RESEARCH2928_MARKETS_CAN_EXECUTE = false as const;

export type Research2928Freshness =
  | 'DELAYED' | 'REFERENCE_DELAYED' | 'MONTHLY_REFERENCE' | 'CACHED_HEADLINES';

export interface Research2928MarketsLeg {
  action: string; provider: string; upstream: string;
  auth: 'KEYLESS'; freshness: Research2928Freshness;
  attribution: string; licence: string;
  fallback: string; state: typeof RESEARCH2928_MARKETS_STATE;
  probeOwed: string; truth: string;
}
const L = (l: Omit<Research2928MarketsLeg, 'auth' | 'state'>): Research2928MarketsLeg =>
  ({ ...l, auth: 'KEYLESS', state: RESEARCH2928_MARKETS_STATE });

export const RESEARCH2928_MARKETS_LEGS: Research2928MarketsLeg[] = [
  L({ action: 'trifecta.sentiment', provider: 'Trifecta Signals Fear Gauge',
    upstream: 'https://trifectasignals.com/fear-gauge.json',
    freshness: 'DELAYED',
    attribution: 'Trifecta Signals (trifectasignals.com) — credit link https://trifectasignals.com/api',
    licence: 'Free to use with a credit link back to Trifecta Signals',
    fallback: 'NO_DATA sentiment row; no substitute gauge invented (cross-check CBOE/Fed separately)',
    probeOwed: 'Dated Deploy Preview probe (no params); confirm asOf is a past close',
    truth: 'DELAYED daily-close 0-100 gauge, settles at close, never LIVE; as-of date always carried; research queue reports 60/min 2,000/day, guard far below; proprietary single-source' }),
  L({ action: 'bis.rates', provider: 'BIS Data Portal (WS_XRU / WS_EER)',
    upstream: 'https://stats.bis.org/api/v1/data/{WS_XRU|WS_EER}/{key}?lastNObservations=&format=csv',
    freshness: 'REFERENCE_DELAYED',
    attribution: 'Source: Bank for International Settlements (BIS), data.bis.org',
    licence: 'BIS statistics open with citation of the BIS as source (BIS terms of permitted use)',
    fallback: 'fx.rates Frankfurter ECB reference (different source/vintage), then NO_DATA rate rows; no auto-hop on 429',
    probeOwed: 'Dated Deploy Preview probe (WS_XRU D.JP.JPY.A limit 3; WS_EER M.N.B.US limit 3); confirm CSV header names',
    truth: 'Official central-bank REFERENCE/DELAYED rates with release lag, never LIVE/tradable; WS_XRU units-per-USD incl EUR/GBP; WS_EER index levels; SDMX key parts allowlisted only' }),
  L({ action: 'commodityorigins.index', provider: 'Commodity Origins',
    upstream: 'https://commodityorigins.com/data/index.json',
    freshness: 'MONTHLY_REFERENCE',
    attribution: 'Commodity Origins (commodityorigins.com); underlying source per price sourceId',
    licence: 'Derived tables/prose CC BY 4.0; upstream rows keep per-source licence (commodity file sources map), preserved never relicensed',
    fallback: 'NO_DATA commodity rows; no substitute production/price invented',
    probeOwed: 'Dated Deploy Preview probe (slug coffee); confirm generated_at vintage + price latestDate',
    truth: 'Keyless static JSON, 120 commodities, monthly at most, 24h CDN cache — cache, never poll; aggregator not primary feed/independent confirmation; per-source licence not in index = null, not invented; price vintage always carried' }),
  L({ action: 'fxtrusts.headlines', provider: 'FxTrusts Market News',
    upstream: 'https://fxtrusts.com/api/v1/market-news',
    freshness: 'CACHED_HEADLINES',
    attribution: 'FxTrusts aggregated headlines; articles belong to their publishers (publisher + link carried)',
    licence: 'Headline/link-only; article body/images are publishers\u2019 — link back, never republish full copy',
    fallback: 'gnews.topHeadlines / guardian.search keyed legs (different terms), then NO_DATA headlines; no auto-hop on 429',
    probeOwed: 'Dated Deploy Preview probe (category forex, limit 3); confirm summary/insights dropped',
    truth: 'Keyless, 30/min 500/day, 5-minute cache; headline/link only, summary/image/AI reasoning dropped; AI sentiment tag is not price and not a signal; never LIVE' }),
];

/* Catalog-only: deliberately NO gateway action. */
export const RESEARCH2928_MARKETS_CATALOG_ONLY = [
  { provider: 'Waypoint Quant Market Status',
    url: 'https://waypointquant.com/data/market-status-api',
    label: 'SCHEDULE',
    terms: 'Free to read; brief quotes with attribution allowed; reselling, republishing or commercially exploiting the dataset (whole or substantial part) is NOT allowed — internal schedule check only, no dataset republishing in MTI6.',
    truth: 'Keyless schedule-derived open/closed/unknown for US stocks, US bonds (SIFMA/TRACE clock) and 8 futures groups; not exchange-connected, halts/outages invisible; label SCHEDULE never LIVE; custom User-Agent required; unknown (hours not on file) is not closed.' },
] as const;

export function research2928MarketsProblems(
  legs: Research2928MarketsLeg[] = RESEARCH2928_MARKETS_LEGS,
): string[] {
  const problems: string[] = []; const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONFIGURED_UNTESTED') problems.push(`${l.action} state promoted`);
    if ((l.freshness as string) === 'LIVE') problems.push(`${l.action} freshness LIVE`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/waypoint/i.test(l.action + l.provider))
      problems.push('waypoint must stay catalog-only, no gateway action');
    if (/deepseek/i.test(l.action + l.provider)) problems.push('deepseek excluded');
  }
  if (legs.length !== 4) problems.push(`expected 4 legs, got ${legs.length}`);
  if (RESEARCH2928_MARKETS_CAN_EXECUTE !== false) problems.push('CAN_EXECUTE must be false');
  for (const c of RESEARCH2928_MARKETS_CATALOG_ONLY) {
    if (c.label !== 'SCHEDULE') problems.push(`${c.provider} label must be SCHEDULE`);
    if (!/not allowed|internal/i.test(c.terms)) problems.push(`${c.provider} terms missing`);
  }
  return problems;
}
