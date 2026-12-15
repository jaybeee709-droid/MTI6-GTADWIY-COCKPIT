/* API Tier 1 (Slice 3, 2026-12-13) — governed keyless fetchers:
 * Beefy, Open-Meteo Air Quality / Marine / Flood, NASA EONET,
 * Blockchair.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 before any parser was written; all six
 * answered HTTP 200 with Access-Control-Allow-Origin: * (browser-
 * callable, no proxy, no key, no secret anywhere in this layer).
 * Probe evidence per provider is recorded in TIER1_PROVIDERS.
 *
 * Cost classes are EXACT (Resource Acquisition addendum) — never a
 * blanket "FREE KEYLESS": the Open-Meteo family and Blockchair are
 * FREE_WITH_LIMITS (rate-limited free tiers; Open-Meteo probe
 * headers showed a 600-request/60s window, EONET showed a limit of
 * 60), Beefy showed no rate-limit headers (limit UNKNOWN, not
 * assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation: source + fetchedAt provenance
 *   from governed(); source-reported observation times are carried
 *   in the value itself (observedAt / dates / bestBlockTime).
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never backfilled or derived from another field.
 * - Beefy APY is source-reported and the live feed contains
 *   garbage extremes (nulls, 0, values like 1e21 — probed
 *   2026-12-13). Rows whose APY is null / non-finite / negative /
 *   above the sanity cap are EXCLUDED and counted, never clamped
 *   into a plausible-looking number. APY is variable, not a
 *   promise of yield, and nothing here prepares or executes a
 *   deposit — observation only.
 * - Beefy vault metadata (name/status) lives in a 4.2 MB /vaults
 *   payload (probed); this slice deliberately joins the lighter
 *   /apy + /tvl maps instead, so rows carry the vault id and the
 *   TVL map's chain id, and vault status is UNKNOWN (an end-of-
 *   life vault with residual TVL can appear). Labelled as such.
 * - Answered-but-empty (EONET/Beefy) returns an empty value, not
 *   null, so stale rows cannot persist past one TTL (the borrow
 *   fetcher pattern, live-data-borrow.ts). A failed fetch follows
 *   the governor: STALE-labelled last-known, or NO_DATA.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';
// Provider metadata single home: packages/knowledge-data/src/
// api-tier-metadata.ts (shared web + mobile, Dec 15, 2026).
import { TIER1_PROVIDERS as SHARED_TIER1_PROVIDERS, type ApiTierProvider, type ApiTierCostClass } from '../packages/knowledge-data/src/api-tier-metadata';
export type Tier1CostClass = ApiTierCostClass;
export type Tier1Provider = ApiTierProvider;
export const TIER1_PROVIDERS: Tier1Provider[] = SHARED_TIER1_PROVIDERS;

const provider = (id: string): Tier1Provider => {
  const p = TIER1_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 1 provider ${id}`);
  return p;
};

/* ---------------- Beefy vaults (APY × TVL join) ---------------- */

/** APY sanity cap as a decimal (5 = 500%). Above this the source
 * figure is treated as garbage and the row is excluded+counted —
 * never clamped. Probed feed extremes reach ~1e218. */
export const BEEFY_APY_SANITY_CAP = 5;

export interface BeefyVaultRow {
  vaultId: string;
  /** Chain id as keyed in the TVL map (e.g. "1", "8453"). The
   * chain NAME is not in either payload — UNKNOWN, not guessed. */
  chainId: string | null;
  /** Source-reported APY in percent (decimal × 100). */
  apyPercent: number;
  /** Source-reported TVL in USD; null = UNKNOWN (never 0). */
  tvlUsd: number | null;
}

export interface BeefyVaultsValue {
  rows: BeefyVaultRow[];
  /** Vaults in the APY map at fetch time. */
  apyEntries: number;
  /** Rows excluded for null/non-finite/negative/over-cap APY. */
  excludedGarbageApy: number;
}

/** Pure parser: join /apy {vaultId: decimal|null} with
 * /tvl {chainId: {vaultId: usd}}. Top rows by TVL (UNKNOWN TVL
 * sorts last and is kept only if the list is short). */
export function parseBeefyVaults(
  apyRaw: unknown,
  tvlRaw: unknown,
  limit = 25,
): BeefyVaultsValue | null {
  if (!isRecord(apyRaw)) return null;
  const tvlByVault = new Map<string, { chainId: string; tvlUsd: number | null }>();
  if (isRecord(tvlRaw)) {
    for (const [chainId, perChain] of Object.entries(tvlRaw)) {
      if (!isRecord(perChain)) continue;
      for (const [vaultId, tvl] of Object.entries(perChain)) {
        tvlByVault.set(vaultId, { chainId, tvlUsd: num(tvl) });
      }
    }
  }
  const rows: BeefyVaultRow[] = [];
  let excluded = 0;
  const entries = Object.entries(apyRaw);
  for (const [vaultId, apy] of entries) {
    const a = num(apy);
    if (a === null || a < 0 || a > BEEFY_APY_SANITY_CAP) {
      excluded++;
      continue;
    }
    const t = tvlByVault.get(vaultId);
    rows.push({
      vaultId,
      chainId: t?.chainId ?? null,
      apyPercent: a * 100,
      tvlUsd: t?.tvlUsd ?? null,
    });
  }
  rows.sort((x, y) => (y.tvlUsd ?? -1) - (x.tvlUsd ?? -1));
  return { rows: rows.slice(0, limit), apyEntries: entries.length, excludedGarbageApy: excluded };
}

export function fetchBeefyVaults(): Promise<Observation<BeefyVaultsValue>> {
  const p = provider('beefy-apy-tvl');
  return governed<BeefyVaultsValue>('yield:beefy-vaults', p.ttlMs, ['Beefy APY+TVL'], async () => {
    const [apy, tvl] = await Promise.all([
      fetchJson('https://api.beefy.finance/apy'),
      fetchJson('https://api.beefy.finance/tvl'),
    ]);
    const value = parseBeefyVaults(apy, tvl);
    if (!value) return null;
    return {
      value,
      source: 'Beefy APY+TVL',
      note: `Source-reported APY/TVL, variable — not a promise of yield. ${value.excludedGarbageApy} of ${value.apyEntries} APY entries excluded as null/negative/over the 500% sanity cap. Vault name/status not fetched (status UNKNOWN). Observation only; nothing is prepared or executed.`,
    };
  });
}

/* ---------------- Open-Meteo Air Quality ---------------- */

export interface AirQualityNow {
  /** Source observation time (ISO, as reported). */
  observedAt: string | null;
  /** Grid point the model actually answered for. */
  gridLat: number | null;
  gridLon: number | null;
  pm25: number | null; // µg/m³
  pm10: number | null; // µg/m³
  usAqi: number | null;
  europeanAqi: number | null;
  carbonMonoxide: number | null; // µg/m³
  nitrogenDioxide: number | null; // µg/m³
  ozone: number | null; // µg/m³
}

export function parseAirQuality(raw: unknown): AirQualityNow | null {
  if (!isRecord(raw) || !isRecord(raw.current)) return null;
  const c = raw.current;
  const value: AirQualityNow = {
    observedAt: typeof c.time === 'string' ? c.time : null,
    gridLat: num(raw.latitude),
    gridLon: num(raw.longitude),
    pm25: num(c.pm2_5),
    pm10: num(c.pm10),
    usAqi: num(c.us_aqi),
    europeanAqi: num(c.european_aqi),
    carbonMonoxide: num(c.carbon_monoxide),
    nitrogenDioxide: num(c.nitrogen_dioxide),
    ozone: num(c.ozone),
  };
  // Answered but carried no measurement at all -> not a value.
  if ([value.pm25, value.pm10, value.usAqi, value.europeanAqi].every((v) => v === null)) return null;
  return value;
}

export function fetchAirQuality(lat: number, lon: number): Promise<Observation<AirQualityNow>> {
  const p = provider('open-meteo-air-quality');
  return governed<AirQualityNow>(`airquality:openmeteo:${lat},${lon}`, p.ttlMs, ['Open-Meteo Air Quality (CAMS)'], async () => {
    const raw = await fetchJson(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,us_aqi,european_aqi,carbon_monoxide,nitrogen_dioxide,ozone`,
    );
    const value = parseAirQuality(raw);
    return value
      ? { value, source: 'Open-Meteo Air Quality (CAMS)', note: 'Modelled air quality (Copernicus CAMS via Open-Meteo), not a local sensor reading. Missing fields are UNKNOWN, never zero.' }
      : null;
  });
}

/* ---------------- Open-Meteo Marine ---------------- */

export interface MarineNow {
  observedAt: string | null;
  gridLat: number | null;
  gridLon: number | null;
  waveHeightM: number | null;
  waveDirectionDeg: number | null;
  wavePeriodS: number | null;
  seaSurfaceTempC: number | null;
  seaLevelHeightMslM: number | null;
}

export function parseMarine(raw: unknown): MarineNow | null {
  if (!isRecord(raw) || !isRecord(raw.current)) return null;
  const c = raw.current;
  const value: MarineNow = {
    observedAt: typeof c.time === 'string' ? c.time : null,
    gridLat: num(raw.latitude),
    gridLon: num(raw.longitude),
    waveHeightM: num(c.wave_height),
    waveDirectionDeg: num(c.wave_direction),
    wavePeriodS: num(c.wave_period),
    seaSurfaceTempC: num(c.sea_surface_temperature),
    seaLevelHeightMslM: num(c.sea_level_height_msl),
  };
  if ([value.waveHeightM, value.seaSurfaceTempC, value.seaLevelHeightMslM].every((v) => v === null)) return null;
  return value;
}

export function fetchMarine(lat: number, lon: number): Promise<Observation<MarineNow>> {
  const p = provider('open-meteo-marine');
  return governed<MarineNow>(`marine:openmeteo:${lat},${lon}`, p.ttlMs, ['Open-Meteo Marine'], async () => {
    const raw = await fetchJson(
      `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&current=wave_height,wave_direction,wave_period,sea_surface_temperature,sea_level_height_msl`,
    );
    const value = parseMarine(raw);
    return value
      ? { value, source: 'Open-Meteo Marine', note: 'Modelled marine conditions at the returned grid point, not a buoy measurement. Not for navigation. Missing fields are UNKNOWN, never zero.' }
      : null;
  });
}

/* ---------------- Open-Meteo Flood (GloFAS) ---------------- */

export interface FloodDay {
  date: string;
  /** Modelled river discharge m³/s; null = UNKNOWN (never 0). */
  riverDischargeM3s: number | null;
  riverDischargeMeanM3s: number | null;
  riverDischargeMaxM3s: number | null;
}

export interface FloodForecast {
  gridLat: number | null;
  gridLon: number | null;
  days: FloodDay[];
}

export function parseFlood(raw: unknown): FloodForecast | null {
  if (!isRecord(raw) || !isRecord(raw.daily) || !Array.isArray(raw.daily.time)) return null;
  const d = raw.daily;
  const at = (arr: unknown, i: number): number | null =>
    Array.isArray(arr) ? num(arr[i]) : null;
  const days: FloodDay[] = [];
  (d.time as unknown[]).forEach((t, i) => {
    if (typeof t !== 'string') return;
    days.push({
      date: t,
      riverDischargeM3s: at(d.river_discharge, i),
      riverDischargeMeanM3s: at(d.river_discharge_mean, i),
      riverDischargeMaxM3s: at(d.river_discharge_max, i),
    });
  });
  return days.length > 0 ? { gridLat: num(raw.latitude), gridLon: num(raw.longitude), days } : null;
}

export function fetchFlood(lat: number, lon: number): Promise<Observation<FloodForecast>> {
  const p = provider('open-meteo-flood');
  return governed<FloodForecast>(`flood:openmeteo:${lat},${lon}`, p.ttlMs, ['Open-Meteo Flood (GloFAS)'], async () => {
    const raw = await fetchJson(
      `https://flood-api.open-meteo.com/v1/flood?latitude=${lat}&longitude=${lon}&daily=river_discharge,river_discharge_mean,river_discharge_max&forecast_days=7`,
    );
    const value = parseFlood(raw);
    return value
      ? { value, source: 'Open-Meteo Flood (GloFAS)', note: 'Modelled river-discharge forecast (Copernicus GloFAS via Open-Meteo), not a gauge measurement and not a flood warning. Missing values are UNKNOWN, never zero.' }
      : null;
  });
}

/* ---------------- NASA EONET natural events ---------------- */

export interface EonetEvent {
  id: string;
  title: string;
  categories: string[];
  /** Latest geometry date (ISO, as reported); null = UNKNOWN. */
  latestAt: string | null;
  lat: number | null;
  lon: number | null;
  magnitudeValue: number | null;
  magnitudeUnit: string | null;
  sourceIds: string[];
  link: string | null;
}

export function parseEonetEvents(raw: unknown): EonetEvent[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.events)) return null;
  const out: EonetEvent[] = [];
  for (const e of raw.events as unknown[]) {
    if (!isRecord(e) || typeof e.id !== 'string' || typeof e.title !== 'string') continue;
    const categories = Array.isArray(e.categories)
      ? (e.categories as unknown[]).flatMap((c) =>
          isRecord(c) && typeof c.title === 'string' ? [c.title] : [],
        )
      : [];
    const sourceIds = Array.isArray(e.sources)
      ? (e.sources as unknown[]).flatMap((s) =>
          isRecord(s) && typeof s.id === 'string' ? [s.id] : [],
        )
      : [];
    // Latest geometry point wins; Polygon coordinates are not a
    // point — lat/lon stay UNKNOWN rather than inventing a centre.
    let latestAt: string | null = null;
    let lat: number | null = null;
    let lon: number | null = null;
    let magnitudeValue: number | null = null;
    let magnitudeUnit: string | null = null;
    if (Array.isArray(e.geometry)) {
      for (const g of e.geometry as unknown[]) {
        if (!isRecord(g) || typeof g.date !== 'string') continue;
        if (latestAt !== null && g.date <= latestAt) continue;
        latestAt = g.date;
        magnitudeValue = num(g.magnitudeValue);
        magnitudeUnit = typeof g.magnitudeUnit === 'string' ? g.magnitudeUnit : null;
        if (g.type === 'Point' && Array.isArray(g.coordinates)) {
          lon = num(g.coordinates[0]);
          lat = num(g.coordinates[1]);
        } else {
          lat = null;
          lon = null;
        }
      }
    }
    out.push({
      id: e.id,
      title: e.title,
      categories,
      latestAt,
      lat,
      lon,
      magnitudeValue,
      magnitudeUnit,
      sourceIds,
      link: typeof e.link === 'string' ? e.link : null,
    });
  }
  return out;
}

export function fetchEonetEvents(limit = 25): Promise<Observation<EonetEvent[]>> {
  const p = provider('nasa-eonet');
  const bounded = Math.min(Math.max(Math.trunc(limit) || 25, 1), 100);
  return governed<EonetEvent[]>(`events:eonet:open:${bounded}`, p.ttlMs, ['NASA EONET'], async () => {
    const raw = await fetchJson(
      `https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=${bounded}`,
    );
    const value = parseEonetEvents(raw);
    // Answered-but-empty is a value (see header), not null.
    return value
      ? { value, source: 'NASA EONET', note: 'Curated open natural events (NASA EONET v3). Event position/magnitude are as reported by the named sources; missing fields are UNKNOWN, never zero.' }
      : null;
  });
}

/* ---------------- Blockchair chain stats ---------------- */

export const BLOCKCHAIR_CHAINS = ['bitcoin', 'ethereum'] as const;
export type BlockchairChain = (typeof BLOCKCHAIR_CHAINS)[number];

export interface BlockchairStats {
  chain: BlockchairChain;
  blocks: number | null;
  transactions: number | null;
  transactions24h: number | null;
  blocks24h: number | null;
  mempoolTransactions: number | null;
  mempoolTps: number | null;
  bestBlockHeight: number | null;
  bestBlockHash: string | null;
  /** As reported (UTC string); null = UNKNOWN. */
  bestBlockTime: string | null;
  /** Circulation exactly as reported: satoshis (BTC, number) or
   * wei string (ETH, *_approximate). Kept raw — no float
   * conversion of a value that exceeds safe-integer range. */
  circulationRaw: string | null;
  circulationUnit: string;
}

export function parseBlockchairStats(chain: BlockchairChain, raw: unknown): BlockchairStats | null {
  if (!isRecord(raw) || !isRecord(raw.data)) return null;
  const d = raw.data;
  const circulation =
    typeof d.circulation === 'number'
      ? String(d.circulation)
      : typeof d.circulation_approximate === 'string'
        ? d.circulation_approximate
        : null;
  const value: BlockchairStats = {
    chain,
    blocks: num(d.blocks),
    transactions: num(d.transactions),
    transactions24h: num(d.transactions_24h),
    blocks24h: num(d.blocks_24h),
    mempoolTransactions: num(d.mempool_transactions),
    mempoolTps: num(d.mempool_tps),
    bestBlockHeight: num(d.best_block_height),
    bestBlockHash: typeof d.best_block_hash === 'string' ? d.best_block_hash : null,
    bestBlockTime: typeof d.best_block_time === 'string' ? d.best_block_time : null,
    circulationRaw: circulation,
    circulationUnit: chain === 'bitcoin' ? 'satoshis' : 'wei (approximate, as reported)',
  };
  if (value.blocks === null && value.bestBlockHeight === null) return null;
  return value;
}

export function fetchBlockchairStats(
  chain: BlockchairChain,
): Promise<Observation<BlockchairStats>> {
  const p = provider('blockchair-stats');
  return governed<BlockchairStats>(`chain-stats:blockchair:${chain}`, p.ttlMs, ['Blockchair'], async () => {
    const raw = await fetchJson(`https://api.blockchair.com/${chain}/stats`);
    const value = parseBlockchairStats(chain, raw);
    return value
      ? { value, source: 'Blockchair', note: 'Chain statistics as reported by Blockchair (read-only observation; no broadcast). Missing fields are UNKNOWN, never zero.' }
      : null;
  });
}
