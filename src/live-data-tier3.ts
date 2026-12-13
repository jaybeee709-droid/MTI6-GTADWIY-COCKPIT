/* API Tier 3 (2026-12-13) — governed keyless fetchers, third wave:
 * BLS CPI + unemployment, World Bank GDP indicator, RIPEstat
 * network-info, NOAA CO-OPS tide level, Sunrise-Sunset sun times,
 * GBIF species occurrences near a point.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with a browser-usable Access-Control-Allow-Origin. Probe
 * evidence per provider is recorded in TIER3_PROVIDERS.
 *
 * Probed and EXCLUDED the same day (never wired, never claimed):
 * REST Countries v3.1 (answered success:false, version deprecated),
 * Census ACS (answered a "Missing Key" HTML page, not data),
 * USAspending award search and EU TED notice search (both timed
 * out at probe). GDELT stays excluded from Tier 2 (HTTP 429).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tier 1/2, weather, FX, price chain,
 * USGS/NWS globe layers). NOAA CO-OPS already appears in the
 * server bot harvester registry as a probe target; this slice is
 * its first governed client fetcher + panel surface, not a second
 * registry. GBIF occurrence coordinates are deliberately NOT
 * parsed or carried — a species record's precise location is not
 * needed to show what was observed near a reference point.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": BLS
 * unregistered, RIPEstat fair-use, Sunrise-Sunset (attribution)
 * and GBIF are FREE_WITH_LIMITS; World Bank and CO-OPS showed no
 * rate-limit headers (limit UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. World Bank rows with a null
 *   value are skipped for the "latest reported" reading, and the
 *   year shown is the year that value actually belongs to.
 * - Answered-but-empty (GBIF count 0) is a value, not null, so
 *   stale rows cannot persist past one TTL. A failed fetch
 *   follows the governor: STALE-labelled last-known, or NO_DATA.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier3CostClass = 'FREE_KEYLESS' | 'FREE_WITH_LIMITS';

export interface Tier3Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier3CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER3_PROVIDERS: Tier3Provider[] = [
  {
    id: 'bls-cpi-unemployment',
    name: 'US Bureau of Labor Statistics — CPI + unemployment (public API v2)',
    provider: 'US Bureau of Labor Statistics',
    endpoint: 'https://api.bls.gov/publicAPI/v2/timeseries/data/{series}?latest=true',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe. Unregistered BLS tier is query-limited by policy; exact limit UNKNOWN from probe. CPI series CUSR0000SA0 and unemployment LNS14000000 both answered with latest values.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'worldbank-gdp',
    name: 'World Bank — GDP (current US$) indicator NY.GDP.MKTP.CD',
    provider: 'World Bank',
    endpoint: 'https://api.worldbank.org/v2/country/{ISO3}/indicator/NY.GDP.MKTP.CD',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers (limit UNKNOWN). Latest reported year can lag the calendar year; null-value years are skipped, never zero-filled.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'ripestat-network-info',
    name: 'RIPEstat — network-info (ASN + prefix for an IP/host)',
    provider: 'RIPE NCC (RIPEstat)',
    endpoint: 'https://stat.ripe.net/data/network-info/data.json?resource={ip}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe).',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'noaa-coops-tide-level',
    name: 'NOAA CO-OPS — observed water level at a tide station',
    provider: 'NOAA Center for Operational Oceanographic Products and Services',
    endpoint: 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter',
    costClass: 'FREE_KEYLESS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers (limit UNKNOWN). Station 8518750 (The Battery) answered a preliminary (q=p) water level in feet MLLW. Already a server harvester probe target; first client fetcher here.',
    ttlMs: 15 * 60_000,
  },
  {
    id: 'sunrise-sunset',
    name: 'Sunrise-Sunset — sun times for a point',
    provider: 'Sunrise-Sunset.org',
    endpoint: 'https://api.sunrise-sunset.org/json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe. Attribution required by the provider; carried in the observation note and panel copy.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'gbif-occurrences-near',
    name: 'GBIF — species occurrence records near a point (5 km)',
    provider: 'GBIF (Global Biodiversity Information Facility)',
    endpoint: 'https://api.gbif.org/v1/occurrence/search',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (GBIF rate-limits by policy; exact limit UNKNOWN from probe). Occurrence coordinates are not parsed or carried.',
    ttlMs: 24 * 60 * 60_000,
  },
];

const provider = (id: string): Tier3Provider => {
  const p = TIER3_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 3 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const numStr = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v !== 'string' || v.trim() === '') return null;
  const parsed = Number(v);
  return Number.isFinite(parsed) ? parsed : null;
};

/* ---------------- BLS CPI + unemployment ---------------- */

export interface BlsReading {
  seriesId: string;
  /** e.g. "2026" — as reported; null = UNKNOWN. */
  year: string | null;
  /** e.g. "November" — as reported; null = UNKNOWN. */
  periodName: string | null;
  /** Index value / percent as reported; null = UNKNOWN (never 0). */
  value: number | null;
}

export interface BlsValue {
  cpi: BlsReading | null;
  unemployment: BlsReading | null;
}

/** Pure parser for one BLS series payload. The latest data row
 * wins; a row whose value does not parse is UNKNOWN, not zero. */
export function parseBlsSeries(seriesId: string, raw: unknown): BlsReading | null {
  if (!isRecord(raw) || !isRecord(raw.Results) || !Array.isArray(raw.Results.series)) return null;
  const series = (raw.Results.series as unknown[]).find(
    (x) => isRecord(x) && x.seriesID === seriesId,
  );
  if (!isRecord(series) || !Array.isArray(series.data) || series.data.length === 0) return null;
  const latest =
    (series.data as unknown[]).find((d) => isRecord(d) && d.latest === 'true') ?? series.data[0];
  if (!isRecord(latest)) return null;
  return {
    seriesId,
    year: str(latest.year),
    periodName: str(latest.periodName),
    value: numStr(latest.value),
  };
}

export function fetchBlsLatest(): Promise<Observation<BlsValue>> {
  const p = provider('bls-cpi-unemployment');
  return governed<BlsValue>('macro:bls-cpi-unemployment', p.ttlMs, ['US Bureau of Labor Statistics'], async () => {
    const [cpiRaw, unempRaw] = await Promise.all([
      fetchJson('https://api.bls.gov/publicAPI/v2/timeseries/data/CUSR0000SA0?latest=true'),
      fetchJson('https://api.bls.gov/publicAPI/v2/timeseries/data/LNS14000000?latest=true'),
    ]);
    const value: BlsValue = {
      cpi: parseBlsSeries('CUSR0000SA0', cpiRaw),
      unemployment: parseBlsSeries('LNS14000000', unempRaw),
    };
    if (!value.cpi && !value.unemployment) return null;
    return {
      value,
      source: 'US Bureau of Labor Statistics',
      note: 'Latest BLS CPI (CUSR0000SA0, index) and unemployment rate (LNS14000000, percent) as reported, with their own reference periods. Missing readings are UNKNOWN, never zero.',
    };
  });
}

/* ---------------- World Bank GDP ---------------- */

export interface WorldBankGdp {
  countryIso3: string;
  countryName: string | null;
  /** Year the latest reported value belongs to; null = UNKNOWN. */
  year: string | null;
  /** GDP current US$ as reported; null = UNKNOWN (never 0). */
  gdpUsd: number | null;
  /** Source "lastupdated" stamp from the payload meta, if any. */
  sourceUpdatedAt: string | null;
}

/** Pure parser: payload is [meta, rows]. The newest row with a
 * non-null value wins; null-value years are skipped so a lagging
 * series never reads as $0 GDP. */
export function parseWorldBankGdp(countryIso3: string, raw: unknown): WorldBankGdp | null {
  if (!Array.isArray(raw) || raw.length < 2 || !Array.isArray(raw[1])) return null;
  const meta = isRecord(raw[0]) ? raw[0] : {};
  let best: WorldBankGdp | null = null;
  for (const row of raw[1] as unknown[]) {
    if (!isRecord(row)) continue;
    const value = num(row.value);
    if (value === null) continue;
    const year = str(row.date);
    if (best && year !== null && best.year !== null && year <= best.year) continue;
    best = {
      countryIso3,
      countryName: isRecord(row.country) ? str(row.country.value) : null,
      year,
      gdpUsd: value,
      sourceUpdatedAt: str(meta.lastupdated),
    };
  }
  return best;
}

export function fetchWorldBankGdp(countryIso3 = 'USA'): Promise<Observation<WorldBankGdp>> {
  const p = provider('worldbank-gdp');
  const code = countryIso3.trim().toUpperCase();
  return governed<WorldBankGdp>(`macro:worldbank-gdp:${code}`, p.ttlMs, ['World Bank'], async () => {
    if (!/^[A-Z]{3}$/.test(code)) return null;
    const raw = await fetchJson(
      `https://api.worldbank.org/v2/country/${code}/indicator/NY.GDP.MKTP.CD?format=json&per_page=10`,
    );
    const value = parseWorldBankGdp(code, raw);
    return value
      ? {
          value,
          source: 'World Bank',
          note: 'GDP (current US$, indicator NY.GDP.MKTP.CD) as reported by the World Bank for the year shown — the latest reported year, which can lag the calendar year. Missing values are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- RIPEstat network-info ---------------- */

export interface RipeNetworkInfo {
  resource: string;
  /** Announcing ASN(s) as reported (strings); empty = UNKNOWN. */
  asns: string[];
  /** Announced prefix as reported; null = UNKNOWN. */
  prefix: string | null;
  /** RIPEstat response time stamp; null = UNKNOWN. */
  reportedAt: string | null;
}

export function parseRipeNetworkInfo(resource: string, raw: unknown): RipeNetworkInfo | null {
  if (!isRecord(raw) || !isRecord(raw.data)) return null;
  const asns = Array.isArray(raw.data.asns)
    ? (raw.data.asns as unknown[]).flatMap((a) =>
        typeof a === 'string' && a !== '' ? [a] : typeof a === 'number' ? [String(a)] : [],
      )
    : [];
  const value: RipeNetworkInfo = {
    resource,
    asns,
    prefix: str(raw.data.prefix),
    reportedAt: str(raw.time),
  };
  if (value.asns.length === 0 && value.prefix === null) return null;
  return value;
}

export function fetchRipeNetworkInfo(resource = '8.8.8.8'): Promise<Observation<RipeNetworkInfo>> {
  const p = provider('ripestat-network-info');
  const res = resource.trim().slice(0, 64);
  return governed<RipeNetworkInfo>(`network:ripestat:${res.toLowerCase()}`, p.ttlMs, ['RIPEstat'], async () => {
    // IP literal or hostname characters only — nothing else is sent.
    if (!/^[A-Za-z0-9.:-]+$/.test(res)) return null;
    const raw = await fetchJson(
      `https://stat.ripe.net/data/network-info/data.json?resource=${encodeURIComponent(res)}`,
    );
    const value = parseRipeNetworkInfo(res, raw);
    return value
      ? {
          value,
          source: 'RIPEstat',
          note: 'Announcing ASN and prefix for the queried resource as reported by RIPEstat (RIPE NCC). This identifies the network, not a person or a precise location. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- NOAA CO-OPS tide level ---------------- */

export interface TideLevel {
  stationId: string;
  stationName: string | null;
  /** Observation time (GMT, as reported); null = UNKNOWN. */
  observedAt: string | null;
  /** Water level in feet, MLLW datum; null = UNKNOWN (never 0). */
  waterLevelFt: number | null;
  /** Quality flag as reported ("p" = preliminary); null = UNKNOWN. */
  quality: string | null;
}

export function parseTideLevel(stationId: string, raw: unknown): TideLevel | null {
  if (!isRecord(raw) || !Array.isArray(raw.data) || raw.data.length === 0) return null;
  const first = raw.data[0];
  if (!isRecord(first)) return null;
  const value: TideLevel = {
    stationId,
    stationName: isRecord(raw.metadata) ? str(raw.metadata.name) : null,
    observedAt: str(first.t),
    waterLevelFt: numStr(first.v),
    quality: str(first.q),
  };
  if (value.waterLevelFt === null && value.observedAt === null) return null;
  return value;
}

export function fetchTideLevel(stationId = '8518750'): Promise<Observation<TideLevel>> {
  const p = provider('noaa-coops-tide-level');
  const station = stationId.trim();
  return governed<TideLevel>(`tides:coops:${station}`, p.ttlMs, ['NOAA CO-OPS'], async () => {
    if (!/^\d{7}$/.test(station)) return null;
    const raw = await fetchJson(
      `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=${station}&product=water_level&datum=MLLW&time_zone=gmt&units=english&format=json&application=MTI6`,
    );
    const value = parseTideLevel(station, raw);
    return value
      ? {
          value,
          source: 'NOAA CO-OPS',
          note: 'Observed water level (feet, MLLW) at the named NOAA CO-OPS station; quality "p" means preliminary. Not a flood warning. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Sunrise-Sunset ---------------- */

export interface SunTimes {
  lat: number;
  lon: number;
  sunriseUtc: string | null;
  sunsetUtc: string | null;
  solarNoonUtc: string | null;
  /** Day length in seconds as reported; null = UNKNOWN. */
  dayLengthSeconds: number | null;
}

export function parseSunTimes(lat: number, lon: number, raw: unknown): SunTimes | null {
  if (!isRecord(raw) || !isRecord(raw.results)) return null;
  const r = raw.results;
  const value: SunTimes = {
    lat,
    lon,
    sunriseUtc: str(r.sunrise),
    sunsetUtc: str(r.sunset),
    solarNoonUtc: str(r.solar_noon),
    dayLengthSeconds: num(r.day_length),
  };
  if (!value.sunriseUtc && !value.sunsetUtc) return null;
  return value;
}

export function fetchSunTimes(lat: number, lon: number): Promise<Observation<SunTimes>> {
  const p = provider('sunrise-sunset');
  return governed<SunTimes>(`sun:sunrise-sunset:${lat},${lon}`, p.ttlMs, ['Sunrise-Sunset.org'], async () => {
    const raw = await fetchJson(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lon}&formatted=0`,
    );
    const value = parseSunTimes(lat, lon, raw);
    return value
      ? {
          value,
          source: 'Sunrise-Sunset.org',
          note: 'Sun times (UTC) for the reference point, data via Sunrise-Sunset.org with attribution. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- GBIF occurrences near a point ---------------- */

export interface GbifOccurrenceRow {
  key: number | null;
  scientificName: string | null;
  /** Event date as reported; null = UNKNOWN. */
  eventDate: string | null;
  basisOfRecord: string | null;
}

export interface GbifOccurrences {
  /** Total records the source reports within 5 km; null = UNKNOWN. */
  reportedCount: number | null;
  rows: GbifOccurrenceRow[];
}

/** Pure parser. Answered-but-empty (count 0, no rows) is a value.
 * Occurrence coordinates in the payload are deliberately dropped. */
export function parseGbifOccurrences(raw: unknown): GbifOccurrences | null {
  if (!isRecord(raw) || !Array.isArray(raw.results)) return null;
  const rows: GbifOccurrenceRow[] = [];
  for (const r of raw.results as unknown[]) {
    if (!isRecord(r)) continue;
    rows.push({
      key: num(r.key),
      scientificName: str(r.scientificName),
      eventDate: str(r.eventDate),
      basisOfRecord: str(r.basisOfRecord),
    });
  }
  return { reportedCount: num(raw.count), rows };
}

export function fetchGbifOccurrences(lat: number, lon: number): Promise<Observation<GbifOccurrences>> {
  const p = provider('gbif-occurrences-near');
  return governed<GbifOccurrences>(`biodiversity:gbif:${lat},${lon}`, p.ttlMs, ['GBIF'], async () => {
    const raw = await fetchJson(
      `https://api.gbif.org/v1/occurrence/search?decimalLatitude=${lat}&decimalLongitude=${lon}&radius=5km&limit=5`,
    );
    const value = parseGbifOccurrences(raw);
    return value
      ? {
          value,
          source: 'GBIF',
          note: 'Species occurrence records GBIF reports within 5 km of the reference point — historical observations, not a live presence claim. Precise occurrence coordinates are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
