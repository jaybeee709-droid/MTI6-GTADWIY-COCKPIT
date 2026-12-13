/* API Tier 2 (2026-12-13) — governed keyless fetchers, second wave:
 * NOAA SWPC planetary K-index, Open-Meteo Geocoding, Open-Meteo
 * Elevation, mempool.space recommended fees, Blockscout (Ethereum)
 * chain stats, US Treasury FiscalData Debt-to-the-Penny.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with Access-Control-Allow-Origin: * (browser-callable, no proxy,
 * no key, no secret anywhere in this layer). Probe evidence per
 * provider is recorded in TIER2_PROVIDERS. GDELT DOC 2.0 was also
 * probed and EXCLUDED: it answered HTTP 429 at probe time, so no
 * fetcher is claimed for it.
 *
 * Selection rule: official/keyless only, and no duplication of a
 * capability already wired elsewhere (USGS quakes, NWS alerts,
 * Frankfurter FX, DefiLlama, price chain already exist — none is
 * re-fetched here). Blockscout's coin_price field is deliberately
 * NOT parsed: prices belong to the governed price chain, not to a
 * chain-stats payload.
 *
 * Cost classes are EXACT (Resource Acquisition addendum) — never a
 * blanket "FREE KEYLESS": Open-Meteo is FREE_WITH_LIMITS (probe
 * headers showed a 600-request/60s window), Blockscout is
 * FREE_WITH_LIMITS (x-ratelimit-limit: 10 at probe, window as
 * reported by the provider), mempool.space is FREE_WITH_LIMITS
 * (public read API, rate-limited by policy; exact limit UNKNOWN
 * from probe, no headers). SWPC and Treasury showed no rate-limit
 * headers (limit UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation: source + fetchedAt provenance
 *   from governed(); source-reported times are carried in the
 *   value itself (observedAt / recordDate / gasPriceUpdatedAt).
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never backfilled or derived. String amounts
 *   that exceed safe float precision (Treasury debt, Blockscout
 *   totals) are kept as the exact raw strings the source sent.
 * - Answered-but-empty (geocoding with no match) returns an empty
 *   value, not null, so stale rows cannot persist past one TTL.
 *   A failed fetch follows the governor: STALE-labelled
 *   last-known, or NO_DATA. Nothing here prepares, signs, or
 *   executes anything — observation only; mempool/Blockscout are
 *   read-only and no broadcast capability is exposed.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier2CostClass = 'FREE_KEYLESS' | 'FREE_WITH_LIMITS';

export interface Tier2Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier2CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER2_PROVIDERS: Tier2Provider[] = [
  {
    id: 'noaa-swpc-kp',
    name: 'NOAA Space Weather Prediction Center — Planetary K-index',
    provider: 'NOAA SWPC',
    endpoint: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, ~4.6 KB array of 3-hourly Kp entries, no rate-limit headers (limit UNKNOWN).',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'open-meteo-geocoding',
    name: 'Open-Meteo Geocoding API',
    provider: 'Open-Meteo (data: GeoNames)',
    endpoint: 'https://geocoding-api.open-meteo.com/v1/search',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS * with Origin header. Free tier is non-commercial with attribution; exact quota beyond the Open-Meteo family probe headers is not claimed.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'open-meteo-elevation',
    name: 'Open-Meteo Elevation API',
    provider: 'Open-Meteo',
    endpoint: 'https://api.open-meteo.com/v1/elevation',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, rate-limit headers present (600 per 60s window at probe). Elevation is from a digital elevation model, not a survey.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'mempool-fees',
    name: 'mempool.space — recommended Bitcoin fees',
    provider: 'mempool.space',
    endpoint: 'https://mempool.space/api/v1/fees/recommended',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, 74-byte payload, no rate-limit headers at probe (public read API is rate-limited by policy; exact limit UNKNOWN from probe). Read-only; no broadcast capability is exposed.',
    ttlMs: 2 * 60_000,
  },
  {
    id: 'blockscout-eth-stats',
    name: 'Blockscout — Ethereum chain stats',
    provider: 'Blockscout',
    endpoint: 'https://eth.blockscout.com/api/v2/stats',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, x-ratelimit-limit: 10 at probe (window as reported by provider). coin_price in the payload is deliberately not parsed — prices belong to the governed price chain.',
    ttlMs: 5 * 60_000,
  },
  {
    id: 'treasury-debt-to-penny',
    name: 'US Treasury FiscalData — Debt to the Penny',
    provider: 'US Department of the Treasury (FiscalData)',
    endpoint:
      'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers (limit UNKNOWN). Amounts arrive as decimal strings and are kept raw — float conversion would lose cents at this magnitude.',
    ttlMs: 6 * 60 * 60_000,
  },
];

const provider = (id: string): Tier2Provider => {
  const p = TIER2_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 2 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);

/* ---------------- NOAA SWPC planetary K-index ---------------- */

export interface KpReading {
  /** Source time tag (UTC, as reported); null = UNKNOWN. */
  observedAt: string | null;
  /** Source-reported Kp index for the 3-hour window. */
  kp: number | null;
  aRunning: number | null;
  stationCount: number | null;
}

export interface KpValue {
  latest: KpReading;
  /** Entries in the feed at fetch time. */
  entries: number;
}

/** Pure parser: the feed is an array of 3-hourly entries; the
 * latest entry by time_tag wins. Entries without a numeric Kp
 * are skipped, never zero-filled. */
export function parseKpIndex(raw: unknown): KpValue | null {
  if (!Array.isArray(raw)) return null;
  let latest: KpReading | null = null;
  for (const e of raw as unknown[]) {
    if (!isRecord(e)) continue;
    const kp = num(e.Kp);
    if (kp === null) continue;
    const reading: KpReading = {
      observedAt: str(e.time_tag),
      kp,
      aRunning: num(e.a_running),
      stationCount: num(e.station_count),
    };
    if (
      latest === null ||
      (reading.observedAt !== null &&
        (latest.observedAt === null || reading.observedAt > latest.observedAt))
    ) {
      latest = reading;
    }
  }
  return latest ? { latest, entries: raw.length } : null;
}

export function fetchKpIndex(): Promise<Observation<KpValue>> {
  const p = provider('noaa-swpc-kp');
  return governed<KpValue>('spaceweather:swpc-kp', p.ttlMs, ['NOAA SWPC'], async () => {
    const raw = await fetchJson('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');
    const value = parseKpIndex(raw);
    return value
      ? {
          value,
          source: 'NOAA SWPC',
          note: 'Planetary K-index (geomagnetic activity, 3-hour window) as reported by NOAA SWPC. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Open-Meteo Geocoding ---------------- */

export interface GeocodeResult {
  id: number | null;
  name: string;
  lat: number | null;
  lon: number | null;
  elevationM: number | null;
  countryCode: string | null;
  admin1: string | null;
  timezone: string | null;
  population: number | null;
}

export function parseGeocode(raw: unknown): GeocodeResult[] | null {
  if (!isRecord(raw)) return null;
  // Answered with no match: the API omits `results` entirely.
  // That is an empty value, not a failure (see header).
  if (raw.results === undefined) return [];
  if (!Array.isArray(raw.results)) return null;
  const out: GeocodeResult[] = [];
  for (const r of raw.results as unknown[]) {
    if (!isRecord(r) || typeof r.name !== 'string') continue;
    out.push({
      id: num(r.id),
      name: r.name,
      lat: num(r.latitude),
      lon: num(r.longitude),
      elevationM: num(r.elevation),
      countryCode: str(r.country_code),
      admin1: str(r.admin1),
      timezone: str(r.timezone),
      population: num(r.population),
    });
  }
  return out;
}

export function fetchGeocode(query: string, count = 5): Promise<Observation<GeocodeResult[]>> {
  const p = provider('open-meteo-geocoding');
  const q = query.trim().slice(0, 80);
  const bounded = Math.min(Math.max(Math.trunc(count) || 5, 1), 10);
  return governed<GeocodeResult[]>(
    `geocode:openmeteo:${q.toLowerCase()}:${bounded}`,
    p.ttlMs,
    ['Open-Meteo Geocoding (GeoNames)'],
    async () => {
      if (!q) return null;
      const raw = await fetchJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=${bounded}&language=en&format=json`,
      );
      const value = parseGeocode(raw);
      return value
        ? {
            value,
            source: 'Open-Meteo Geocoding (GeoNames)',
            note: 'Place matches from GeoNames via Open-Meteo. Missing fields are UNKNOWN, never zero. An empty list means the source answered with no match.',
          }
        : null;
    },
  );
}

/* ---------------- Open-Meteo Elevation ---------------- */

export interface ElevationValue {
  lat: number;
  lon: number;
  /** Modelled elevation in metres; null = UNKNOWN (never 0). */
  elevationM: number | null;
}

export function parseElevation(lat: number, lon: number, raw: unknown): ElevationValue | null {
  if (!isRecord(raw) || !Array.isArray(raw.elevation) || raw.elevation.length === 0) return null;
  return { lat, lon, elevationM: num(raw.elevation[0]) };
}

export function fetchElevation(lat: number, lon: number): Promise<Observation<ElevationValue>> {
  const p = provider('open-meteo-elevation');
  return governed<ElevationValue>(`elevation:openmeteo:${lat},${lon}`, p.ttlMs, ['Open-Meteo Elevation'], async () => {
    const raw = await fetchJson(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`);
    const value = parseElevation(lat, lon, raw);
    return value
      ? {
          value,
          source: 'Open-Meteo Elevation',
          note: 'Elevation from a digital elevation model via Open-Meteo, not a survey measurement. UNKNOWN is shown as such, never zero.',
        }
      : null;
  });
}

/* ---------------- mempool.space recommended fees ---------------- */

export interface MempoolFees {
  /** sat/vB, as reported; null = UNKNOWN (never 0). */
  fastestFee: number | null;
  halfHourFee: number | null;
  hourFee: number | null;
  economyFee: number | null;
  minimumFee: number | null;
}

export function parseMempoolFees(raw: unknown): MempoolFees | null {
  if (!isRecord(raw)) return null;
  const value: MempoolFees = {
    fastestFee: num(raw.fastestFee),
    halfHourFee: num(raw.halfHourFee),
    hourFee: num(raw.hourFee),
    economyFee: num(raw.economyFee),
    minimumFee: num(raw.minimumFee),
  };
  if (Object.values(value).every((v) => v === null)) return null;
  return value;
}

export function fetchMempoolFees(): Promise<Observation<MempoolFees>> {
  const p = provider('mempool-fees');
  return governed<MempoolFees>('btc-fees:mempool', p.ttlMs, ['mempool.space'], async () => {
    const raw = await fetchJson('https://mempool.space/api/v1/fees/recommended');
    const value = parseMempoolFees(raw);
    return value
      ? {
          value,
          source: 'mempool.space',
          note: 'Recommended Bitcoin fee rates (sat/vB) as reported by mempool.space — read-only observation, no transaction is prepared or broadcast. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Blockscout Ethereum stats ---------------- */

export interface BlockscoutStats {
  averageBlockTimeMs: number | null;
  gasSlowGwei: number | null;
  gasAverageGwei: number | null;
  gasFastGwei: number | null;
  gasPriceUpdatedAt: string | null;
  /** Totals kept as exact raw strings (exceed safe float range). */
  totalBlocksRaw: string | null;
  totalTransactionsRaw: string | null;
  totalAddressesRaw: string | null;
  transactionsTodayRaw: string | null;
  networkUtilizationPercent: number | null;
}

export function parseBlockscoutStats(raw: unknown): BlockscoutStats | null {
  if (!isRecord(raw)) return null;
  const gas = isRecord(raw.gas_prices) ? raw.gas_prices : {};
  const value: BlockscoutStats = {
    averageBlockTimeMs: num(raw.average_block_time),
    gasSlowGwei: num(gas.slow),
    gasAverageGwei: num(gas.average),
    gasFastGwei: num(gas.fast),
    gasPriceUpdatedAt: str(raw.gas_price_updated_at),
    totalBlocksRaw: str(raw.total_blocks),
    totalTransactionsRaw: str(raw.total_transactions),
    totalAddressesRaw: str(raw.total_addresses),
    transactionsTodayRaw: str(raw.transactions_today),
    networkUtilizationPercent: num(raw.network_utilization_percentage),
  };
  if (value.totalBlocksRaw === null && value.gasAverageGwei === null) return null;
  return value;
}

export function fetchBlockscoutStats(): Promise<Observation<BlockscoutStats>> {
  const p = provider('blockscout-eth-stats');
  return governed<BlockscoutStats>('chain-stats:blockscout:ethereum', p.ttlMs, ['Blockscout'], async () => {
    const raw = await fetchJson('https://eth.blockscout.com/api/v2/stats');
    const value = parseBlockscoutStats(raw);
    return value
      ? {
          value,
          source: 'Blockscout',
          note: 'Ethereum chain statistics as reported by Blockscout (read-only observation). The payload coin price is not used — prices belong to the governed price chain. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Treasury Debt to the Penny ---------------- */

export interface TreasuryDebt {
  /** Record date (as reported); null = UNKNOWN. */
  recordDate: string | null;
  /** Exact decimal strings as reported — never float-converted. */
  debtHeldByPublicRaw: string | null;
  intragovernmentalRaw: string | null;
  totalPublicDebtRaw: string | null;
}

export function parseTreasuryDebt(raw: unknown): TreasuryDebt | null {
  if (!isRecord(raw) || !Array.isArray(raw.data) || raw.data.length === 0) return null;
  const d = raw.data[0];
  if (!isRecord(d)) return null;
  const value: TreasuryDebt = {
    recordDate: str(d.record_date),
    debtHeldByPublicRaw: str(d.debt_held_public_amt),
    intragovernmentalRaw: str(d.intragov_hold_amt),
    totalPublicDebtRaw: str(d.tot_pub_debt_out_amt),
  };
  if (value.totalPublicDebtRaw === null && value.recordDate === null) return null;
  return value;
}

export function fetchTreasuryDebt(): Promise<Observation<TreasuryDebt>> {
  const p = provider('treasury-debt-to-penny');
  return governed<TreasuryDebt>('macro:treasury-debt-to-penny', p.ttlMs, ['US Treasury FiscalData'], async () => {
    const raw = await fetchJson(
      'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny?sort=-record_date&page[size]=1',
    );
    const value = parseTreasuryDebt(raw);
    return value
      ? {
          value,
          source: 'US Treasury FiscalData',
          note: 'Total US public debt outstanding as reported by Treasury FiscalData (Debt to the Penny), amounts kept as exact source strings. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}
