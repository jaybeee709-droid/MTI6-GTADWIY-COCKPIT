/* API Tier 14 (2026-12-15) — governed keyless fetchers, fourteenth
 * wave: Bright Sky current weather (DWD open data) and Swiss
 * transport stationboard (weather/transport), TON Center
 * masterchain info (chain observation), RCSB PDB entry lookup
 * (research), ipwho.is explicit-IP lookup (network identity),
 * ECB EXR euro reference rate (macro).
 *
 * Panel count discipline: tiers 1-13 = 78 governed keyless
 * providers; this wave makes 84. That panel count is NOT the
 * 91-entry registry / 82-wired count — different surfaces,
 * never conflated, and the 7 keyed seams stay outside it.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-15 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP
 * 200 with CORS * and no rate-limit headers, so each exact limit
 * is UNKNOWN, not assumed unlimited. A shape-verification request
 * confirmed the exact nested fields parsed here (Swiss fields[]
 * filter: ~37 KB unfiltered -> ~1.2 KB filtered).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired. Privacy/identity/score fields are
 * deliberately NOT parsed or carried: Bright Sky source ids,
 * Swiss station/trip ids, TON root/file/state hashes, RCSB
 * author names and citation details, ipwho flag/postal/calling
 * fields. ipwho.is is explicit-IP only: the bare endpoint (which
 * would geolocate the caller's own IP) is never called, and an
 * input that is not a literal IP address fetches nothing.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS with exact limits UNKNOWN from probe.
 * TON Center offers an optional API key upstream; it is never
 * used, fetched, or needed for this leg.
 *
 * Intel-fabric relevance: provider metadata (discoveryLane
 * WEATHER / TRANSPORT / CHAIN_OBSERVATION / RESEARCH /
 * NETWORK_IDENTITY / MACRO) lives in the shared registry home
 * below, so panel, mobile parity, and discovery review read one
 * registry — discovery is not verification.
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/dates are carried in the value itself. Fallback is the
 *   governor: STALE-labelled last-known, or NO_DATA.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. The ECB rate is the published
 *   daily reference as reported — never a tradable quote and
 *   never inverted/derived here. IP geolocation is approximate
 *   registry data, never a person-location claim.
 * - Answered-but-empty (zero rows) is a value, not null, so
 *   stale rows cannot persist past one TTL.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';
// Provider metadata single home: packages/knowledge-data/src/
// api-tier-metadata.ts (shared web + mobile, Dec 15, 2026).
import { TIER14_PROVIDERS as SHARED_TIER14_PROVIDERS, type ApiTierProvider, type ApiTierCostClass } from '../packages/knowledge-data/src/api-tier-metadata';
export type Tier14CostClass = ApiTierCostClass;
export type Tier14Provider = ApiTierProvider;
export const TIER14_PROVIDERS: Tier14Provider[] = SHARED_TIER14_PROVIDERS;

const provider = (id: string): Tier14Provider => {
  const p = TIER14_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 14 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);

/* ---------------- Bright Sky current weather ---------------- */

export interface BrightSkyWeather {
  timestamp: string | null;
  condition: string | null;
  icon: string | null;
  temperatureC: number | null;
  dewPointC: number | null;
  relativeHumidityPct: number | null;
  pressureMslHpa: number | null;
  cloudCoverPct: number | null;
  visibilityM: number | null;
  windSpeed10Kmh: number | null;
  windDirection10Deg: number | null;
  precipitation60Mm: number | null;
  /** Reporting DWD station name as answered; null = UNKNOWN. */
  stationName: string | null;
}

/** Pure parser. Source ids dropped; station name carried. */
export function parseBrightSkyWeather(raw: unknown): BrightSkyWeather | null {
  if (!isRecord(raw) || !isRecord(raw.weather)) return null;
  const w = raw.weather;
  const firstSource = Array.isArray(raw.sources) && isRecord(raw.sources[0]) ? raw.sources[0] : {};
  return {
    timestamp: str(w.timestamp),
    condition: str(w.condition),
    icon: str(w.icon),
    temperatureC: num(w.temperature),
    dewPointC: num(w.dew_point),
    relativeHumidityPct: num(w.relative_humidity),
    pressureMslHpa: num(w.pressure_msl),
    cloudCoverPct: num(w.cloud_cover),
    visibilityM: num(w.visibility),
    windSpeed10Kmh: num(w.wind_speed_10),
    windDirection10Deg: num(w.wind_direction_10),
    precipitation60Mm: num(w.precipitation_60),
    stationName: str(firstSource.station_name),
  };
}

export function fetchBrightSkyWeather(lat = 52.52, lon = 13.405): Promise<Observation<BrightSkyWeather>> {
  const p = provider('brightsky-current-weather');
  const pointOk = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  return governed<BrightSkyWeather>(
    `weather:brightsky:${lat},${lon}`, p.ttlMs, ['Bright Sky (DWD)', 'NO_DATA'], async () => {
      if (!pointOk) return null;
      const raw = await fetchJson(
        `https://api.brightsky.dev/current_weather?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}`,
      );
      const value = parseBrightSkyWeather(raw);
      return value
        ? {
            value,
            source: 'Bright Sky (DWD)',
            note: 'Current weather at the Berlin reference point as Bright Sky reports DWD open data — Germany coverage only, never a global claim. Missing fields are UNKNOWN.',
          }
        : null;
    },
  );
}

/* ---------------- Swiss transport stationboard ---------------- */

export interface SwissDepartureRow {
  category: string | null;
  number: string | null;
  operator: string | null;
  destination: string | null;
  departure: string | null;
  platform: string | null;
  /** Delay minutes as reported; null = UNKNOWN, never assumed 0. */
  delayMinutes: number | null;
}

export interface SwissStationboard {
  stationName: string | null;
  rows: SwissDepartureRow[];
}

/** Pure parser. Station/trip ids dropped. */
export function parseSwissStationboard(raw: unknown): SwissStationboard | null {
  if (!isRecord(raw) || !Array.isArray(raw.stationboard)) return null;
  const station = isRecord(raw.station) ? raw.station : {};
  const rows: SwissDepartureRow[] = [];
  for (const item of raw.stationboard as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const stop = isRecord(item.stop) ? item.stop : {};
    rows.push({
      category: str(item.category),
      number: str(item.number),
      operator: str(item.operator),
      destination: str(item.to),
      departure: str(stop.departure),
      platform: str(stop.platform),
      delayMinutes: num(stop.delay),
    });
  }
  return { stationName: str(station.name), rows };
}

export function fetchSwissStationboard(station = 'Zürich HB'): Promise<Observation<SwissStationboard>> {
  const p = provider('swiss-transport-stationboard');
  const q = station.trim().slice(0, 80);
  return governed<SwissStationboard>(
    `transport:swiss:${q.toLowerCase()}`, p.ttlMs, ['transport.opendata.ch', 'NO_DATA'], async () => {
      if (q === '') return null;
      const fields = [
        'stationboard/name', 'stationboard/category', 'stationboard/number',
        'stationboard/operator', 'stationboard/to', 'stationboard/stop/departure',
        'stationboard/stop/platform', 'stationboard/stop/delay', 'station/name',
      ].map((f) => `fields%5B%5D=${encodeURIComponent(f)}`).join('&');
      const raw = await fetchJson(
        `https://transport.opendata.ch/v1/stationboard?station=${encodeURIComponent(q)}&limit=5&${fields}`,
      );
      const value = parseSwissStationboard(raw);
      return value
        ? {
            value,
            source: 'transport.opendata.ch',
            note: 'Next departures as Swiss transport open data reports them; delay is as reported, UNKNOWN when absent. Switzerland timetable only. Missing fields are UNKNOWN.',
          }
        : null;
    },
  );
}

/* ---------------- TON Center masterchain info ---------------- */

export interface TonMasterchainInfo {
  workchain: number | null;
  shard: string | null;
  seqno: number | null;
}

/** Pure parser. Root/file/state hashes dropped. */
export function parseTonMasterchainInfo(raw: unknown): TonMasterchainInfo | null {
  if (!isRecord(raw) || raw.ok !== true || !isRecord(raw.result) || !isRecord(raw.result.last)) return null;
  const last = raw.result.last;
  return {
    workchain: num(last.workchain),
    shard: str(last.shard),
    seqno: num(last.seqno),
  };
}

export function fetchTonMasterchainInfo(): Promise<Observation<TonMasterchainInfo>> {
  const p = provider('toncenter-masterchain-info');
  return governed<TonMasterchainInfo>('crypto:ton-masterchain', p.ttlMs, ['TON Center', 'NO_DATA'], async () => {
    const raw = await fetchJson('https://toncenter.com/api/v2/getMasterchainInfo');
    const value = parseTonMasterchainInfo(raw);
    return value
      ? {
          value,
          source: 'TON Center',
          note: 'TON masterchain head as TON Center reports it at fetch time, keyless. Observation only; block hashes are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- RCSB PDB entry lookup ---------------- */

export interface RcsbPdbEntry {
  pdbId: string;
  title: string | null;
  experimentalMethod: string | null;
  /** Combined resolution in angstrom as reported; null = UNKNOWN. */
  resolutionAngstrom: number | null;
  polymerEntityCount: number | null;
  depositDate: string | null;
  initialReleaseDate: string | null;
}

/** Pure parser. Author names / citation details dropped. */
export function parseRcsbPdbEntry(pdbId: string, raw: unknown): RcsbPdbEntry | null {
  if (!isRecord(raw) || !isRecord(raw.struct)) return null;
  const info = isRecord(raw.rcsb_entry_info) ? raw.rcsb_entry_info : {};
  const accession = isRecord(raw.rcsb_accession_info) ? raw.rcsb_accession_info : {};
  const exptl = Array.isArray(raw.exptl) && isRecord(raw.exptl[0]) ? raw.exptl[0] : {};
  const resolution = Array.isArray(info.resolution_combined) ? num(info.resolution_combined[0]) : null;
  return {
    pdbId,
    title: str(raw.struct.title),
    experimentalMethod: str(exptl.method),
    resolutionAngstrom: resolution,
    polymerEntityCount: num(info.polymer_entity_count),
    depositDate: str(accession.deposit_date),
    initialReleaseDate: str(accession.initial_release_date),
  };
}

export function fetchRcsbPdbEntry(pdbId = '4HHB'): Promise<Observation<RcsbPdbEntry>> {
  const p = provider('rcsb-pdb-entry');
  const q = pdbId.trim().toUpperCase();
  const idOk = /^[A-Z0-9]{4}$/.test(q);
  return governed<RcsbPdbEntry>(
    `research:rcsb:${q.toLowerCase()}`, p.ttlMs, ['RCSB PDB', 'NO_DATA'], async () => {
      if (!idOk) return null;
      const raw = await fetchJson(`https://data.rcsb.org/rest/v1/core/entry/${encodeURIComponent(q)}`);
      const value = parseRcsbPdbEntry(q, raw);
      return value
        ? {
            value,
            source: 'RCSB PDB',
            note: 'Protein Data Bank entry as RCSB reports it for the PDB id — catalogue metadata only, never a clinical claim. Missing fields are UNKNOWN.',
          }
        : null;
    },
  );
}

/* ---------------- ipwho.is explicit-IP lookup ---------------- */

/** Literal IPv4/IPv6 only — hostnames and empty input fetch nothing. */
export function isExplicitIpLiteral(v: string): boolean {
  const t = v.trim();
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(t)) {
    return t.split('.').every((part) => Number(part) <= 255 && (part === '0' || !part.startsWith('0')));
  }
  return /^[0-9a-fA-F:]+$/.test(t) && t.includes(':') && t.length <= 45;
}

export interface IpWhoLookup {
  /** The explicitly entered IP, echoed as queried. */
  ip: string;
  type: string | null;
  country: string | null;
  countryCode: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  asn: number | null;
  org: string | null;
  isp: string | null;
  timezoneId: string | null;
}

/** Pure parser. Flag/postal/calling fields dropped. */
export function parseIpWhoLookup(ip: string, raw: unknown): IpWhoLookup | null {
  if (!isRecord(raw) || raw.success !== true) return null;
  const connection = isRecord(raw.connection) ? raw.connection : {};
  const timezone = isRecord(raw.timezone) ? raw.timezone : {};
  return {
    ip,
    type: str(raw.type),
    country: str(raw.country),
    countryCode: str(raw.country_code),
    region: str(raw.region),
    city: str(raw.city),
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    asn: num(connection.asn),
    org: str(connection.org),
    isp: str(connection.isp),
    timezoneId: str(timezone.id),
  };
}

export function fetchIpWhoLookup(ip = '8.8.8.8'): Promise<Observation<IpWhoLookup>> {
  const p = provider('ipwho-explicit-ip-lookup');
  const q = ip.trim();
  return governed<IpWhoLookup>(
    `network:ipwho:${q.toLowerCase()}`, p.ttlMs, ['ipwho.is', 'NO_DATA'], async () => {
      /* Explicit-IP only: never the bare endpoint, never the
       * user's own IP, never a hostname. */
      if (!isExplicitIpLiteral(q)) return null;
      const raw = await fetchJson(`https://ipwho.is/${encodeURIComponent(q)}`);
      const value = parseIpWhoLookup(q, raw);
      return value
        ? {
            value,
            source: 'ipwho.is',
            note: 'Approximate registry geolocation for the explicitly entered IP only — never the user own IP, never a person-location claim. Missing fields are UNKNOWN.',
          }
        : null;
    },
  );
}

/* ---------------- ECB EXR reference rate ---------------- */

export interface EcbExrObservation {
  /** Observation date as published (YYYY-MM-DD). */
  date: string | null;
  /** Reference rate as published; null = UNKNOWN, never 0. */
  rate: number | null;
}

export interface EcbExrRate {
  currency: string | null;
  currencyDenom: string | null;
  frequency: string | null;
  observations: EcbExrObservation[];
}

/** Pure SDMX-JSON parser. Header id dropped. */
export function parseEcbExrRate(raw: unknown): EcbExrRate | null {
  if (!isRecord(raw) || !Array.isArray(raw.dataSets) || !isRecord(raw.dataSets[0])) return null;
  const seriesMap = isRecord(raw.dataSets[0].series) ? raw.dataSets[0].series : null;
  if (!seriesMap) return null;
  const firstKey = Object.keys(seriesMap)[0];
  const series = firstKey !== undefined && isRecord(seriesMap[firstKey]) ? seriesMap[firstKey] : null;
  if (!series || !isRecord(series.observations)) return null;
  const structure = isRecord(raw.structure) ? raw.structure : {};
  const dimensions = isRecord(structure.dimensions) ? structure.dimensions : {};
  const seriesDims = Array.isArray(dimensions.series) ? dimensions.series : [];
  const obsDims = Array.isArray(dimensions.observation) ? dimensions.observation : [];
  const dimValue = (dims: unknown[], id: string): string | null => {
    for (const d of dims) {
      if (isRecord(d) && d.id === id && Array.isArray(d.values) && isRecord(d.values[0])) {
        return str(d.values[0].id);
      }
    }
    return null;
  };
  const timeValues = (() => {
    for (const d of obsDims) {
      if (isRecord(d) && d.id === 'TIME_PERIOD' && Array.isArray(d.values)) return d.values;
    }
    return [];
  })();
  const observations: EcbExrObservation[] = Object.keys(series.observations)
    .sort((a, b) => Number(a) - Number(b))
    .slice(-5)
    .map((k) => {
      const cell = (series.observations as Record<string, unknown>)[k];
      const timeCell = timeValues[Number(k)];
      return {
        date: isRecord(timeCell) ? str(timeCell.id) : null,
        rate: Array.isArray(cell) ? num(cell[0]) : null,
      };
    });
  return {
    currency: dimValue(seriesDims, 'CURRENCY'),
    currencyDenom: dimValue(seriesDims, 'CURRENCY_DENOM'),
    frequency: dimValue(seriesDims, 'FREQ'),
    observations,
  };
}

export function fetchEcbExrRate(): Promise<Observation<EcbExrRate>> {
  const p = provider('ecb-exr-reference-rate');
  return governed<EcbExrRate>('macro:ecb-exr-usd-eur', p.ttlMs, ['ECB Data Portal', 'NO_DATA'], async () => {
    const raw = await fetchJson(
      'https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?format=jsondata&lastNObservations=5',
    );
    const value = parseEcbExrRate(raw);
    return value
      ? {
          value,
          source: 'ECB Data Portal',
          note: 'ECB daily euro reference rate (USD per EUR) as published — never a tradable quote, never inverted or derived here. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
