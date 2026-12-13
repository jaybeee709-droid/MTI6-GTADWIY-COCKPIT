/* API Tier 8 (2026-12-13) — governed keyless fetchers, eighth wave:
 * Aptos mainnet ledger info, npm package downloads (last week),
 * ROR organization search, PubChem compound properties, NASA Image
 * Library search, NASA POWER daily solar resource + temperature.
 * Five were Tier 7 probed-OK reserve candidates, re-probed fresh
 * this wave before wiring; CityBikes stayed reserve (below).
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200.
 * Five returned Access-Control-Allow-Origin *; Aptos reflected the
 * request Origin (valid CORS for the browser fetch). A shape-
 * verification request confirmed the exact nested fields parsed
 * here (ROR names/locations, NASA POWER parameter maps).
 * Probe evidence per provider is recorded in TIER8_PROVIDERS.
 *
 * Probed and EXCLUDED / not selected this wave (never wired, never
 * claimed; a 429 is a hard stop for that provider — no retry):
 * SEC company_tickers.json (HTTP 403, no CORS header — not keyless
 * browser-reachable as probed), CityBikes Citi Bike NYC network
 * (HTTP 200 + CORS *, ratelimit-limit 300, but the single-network
 * payload exceeded 600 KB of station rows — not wired as a heavy
 * card; stays a documented reserve), Open Library author search
 * (HTTP 200 + CORS * but duplicates the Tier 4 Open Library
 * capability — not duplicated). Earlier-wave exclusions stand and
 * were NOT re-probed: OpenAlex / GDELT (429 hard stop, Tier 7),
 * US Census ACS (Missing Key page, Tier 7).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-7, weather, FX, price chain,
 * earnings sources, globe layers). Privacy/identity fields are
 * deliberately NOT parsed or carried: Aptos encryption_key and
 * git_hash; ROR domains, external_ids, links, relationships and
 * lat/lng (city/country only); NASA Images descriptions, keywords,
 * secondary creator and asset hrefs. npm downloads are a usage
 * count as reported — never earnings, revenue, or a signal.
 * NASA POWER fill value -999 is UNKNOWN, never a measurement.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (fair-use limits apply by policy; no
 * rate-limit headers were returned at probe, so each exact limit
 * is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. Aptos integer fields arrive as
 *   strings and are carried raw, never float-rounded.
 * - Answered-but-empty (zero search hits) is a value, not null,
 *   so stale rows cannot persist past one TTL. A failed fetch
 *   follows the governor: STALE-labelled last-known, or NO_DATA.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier8CostClass = 'FREE_WITH_LIMITS';

export interface Tier8Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier8CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER8_PROVIDERS: Tier8Provider[] = [
  {
    id: 'aptos-ledger-info',
    name: 'Aptos — mainnet ledger info (fullnode)',
    provider: 'Aptos Labs public fullnode',
    endpoint: 'https://fullnode.mainnet.aptoslabs.com/v1/',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS reflected the request Origin (not *), no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered chain_id 1, epoch/ledger_version/block_height as strings — carried raw; encryption_key and git_hash are not carried.',
    ttlMs: 60_000,
  },
  {
    id: 'npm-downloads',
    name: 'npm — package downloads, last week',
    provider: 'npm registry download counts API',
    endpoint: 'https://api.npmjs.org/downloads/point/last-week/{package}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Package "react" answered downloads plus start/end dates. A download count is usage as reported — never earnings or revenue.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'ror-organizations',
    name: 'ROR — research organization search',
    provider: 'Research Organization Registry (ROR)',
    endpoint: 'https://api.ror.org/v2/organizations?query={organization}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). "Harvard University" answered number_of_results plus items with ror_display names; domains, external_ids, links, relationships and lat/lng are not carried. Search is fuzzy — the reported total is the source count, not exact matches.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'pubchem-compound',
    name: 'PubChem — compound properties by name (NIH)',
    provider: 'US National Library of Medicine / NIH (PubChem PUG REST)',
    endpoint: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{compound}/property/MolecularFormula,MolecularWeight,IUPACName/JSON',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). "aspirin" answered CID 2244, formula C9H8O4, molecular weight as a string, IUPAC name. Registry metadata only — not medical or safety advice.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'nasa-image-library',
    name: 'NASA Image Library — image search',
    provider: 'NASA (images-api.nasa.gov)',
    endpoint: 'https://images-api.nasa.gov/search?q={topic}&media_type=image&page_size=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Topic "moon" answered collection items with title/date_created/center/nasa_id; descriptions, keywords, secondary creator and asset hrefs are not carried.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'nasa-power-daily',
    name: 'NASA POWER — daily solar resource + temperature at a point',
    provider: 'NASA POWER (Prediction Of Worldwide Energy Resources)',
    endpoint: 'https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,T2M&community=RE&longitude={lon}&latitude={lat}&start={yyyymmdd}&end={yyyymmdd}&format=JSON',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). New York reference point answered 7 daily ALLSKY_SFC_SW_DWN (kW-hr/m^2/day) and T2M (C) values with header fill_value -999 — fill reads UNKNOWN, never a measurement. Modelled resource data, not a site survey or a yield promise.',
    ttlMs: 12 * 60 * 60_000,
  },
];

const provider = (id: string): Tier8Provider => {
  const p = TIER8_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 8 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};
const strList = (v: unknown, cap: number): string[] =>
  Array.isArray(v) ? (v as unknown[]).filter((x): x is string => typeof x === 'string' && x !== '').slice(0, cap) : [];

/* ---------------- Aptos ledger info ---------------- */

export interface AptosLedger {
  chainId: number | null;
  /** Integer fields as reported (strings) — raw, never float-rounded. */
  epochRaw: string | null;
  ledgerVersionRaw: string | null;
  blockHeightRaw: string | null;
  /** Ledger timestamp microseconds as reported; null = UNKNOWN. */
  ledgerTimestampRaw: string | null;
  nodeRole: string | null;
}

/** Pure parser. encryption_key / git_hash dropped. */
export function parseAptosLedger(raw: unknown): AptosLedger | null {
  if (!isRecord(raw) || !('chain_id' in raw)) return null;
  return {
    chainId: num(raw.chain_id),
    epochRaw: str(raw.epoch),
    ledgerVersionRaw: str(raw.ledger_version),
    blockHeightRaw: str(raw.block_height),
    ledgerTimestampRaw: str(raw.ledger_timestamp),
    nodeRole: str(raw.node_role),
  };
}

export function fetchAptosLedger(): Promise<Observation<AptosLedger>> {
  const p = provider('aptos-ledger-info');
  return governed<AptosLedger>('crypto:aptos-ledger', p.ttlMs, ['Aptos fullnode'], async () => {
    const raw = await fetchJson('https://fullnode.mainnet.aptoslabs.com/v1/');
    const value = parseAptosLedger(raw);
    return value
      ? {
          value,
          source: 'Aptos fullnode',
          note: 'Aptos mainnet ledger info as the public fullnode reports it at fetch time — integer fields carried raw as reported. Observation only; nothing is prepared, signed, or sent. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- npm downloads ---------------- */

export interface NpmDownloads {
  packageName: string | null;
  /** Downloads in the reported window; null = UNKNOWN. Usage, not earnings. */
  downloads: number | null;
  start: string | null;
  end: string | null;
}

export function parseNpmDownloads(raw: unknown): NpmDownloads | null {
  if (!isRecord(raw) || !('downloads' in raw)) return null;
  return {
    packageName: str(raw.package),
    downloads: num(raw.downloads),
    start: str(raw.start),
    end: str(raw.end),
  };
}

export function fetchNpmDownloads(packageName = 'react'): Promise<Observation<NpmDownloads>> {
  const p = provider('npm-downloads');
  const q = cleanQuery(packageName);
  return governed<NpmDownloads>(`dev:npm-downloads:${(q ?? '').toLowerCase()}`, p.ttlMs, ['npm'], async () => {
    if (!q) return null;
    const raw = await fetchJson(`https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(q)}`);
    const value = parseNpmDownloads(raw);
    return value
      ? {
          value,
          source: 'npm',
          note: 'npm download count for the last-week window as npm reports it — a usage count only, never earnings, revenue, or a demand signal. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- ROR organization search ---------------- */

export interface RorRow {
  /** ROR id URL as reported; null = UNKNOWN. */
  rorId: string | null;
  displayName: string | null;
  status: string | null;
  established: number | null;
  types: string[];
  city: string | null;
  country: string | null;
}

export interface RorSearch {
  query: string;
  /** Fuzzy total the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  rows: RorRow[];
}

/** Pure parser. Domains/external_ids/links/relationships/lat-lng dropped. */
export function parseRorSearch(query: string, raw: unknown): RorSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return null;
  const rows: RorRow[] = [];
  for (const item of raw.items as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    let displayName: string | null = null;
    if (Array.isArray(item.names)) {
      for (const n of item.names as unknown[]) {
        if (!isRecord(n)) continue;
        const types = strList(n.types, 4);
        if (types.includes('ror_display')) { displayName = str(n.value); break; }
        if (displayName === null) displayName = str(n.value);
      }
    }
    let city: string | null = null;
    let country: string | null = null;
    if (Array.isArray(item.locations)) {
      const first = (item.locations as unknown[]).find(isRecord);
      const details = first && isRecord(first.geonames_details) ? first.geonames_details : {};
      city = str(details.name);
      country = str(details.country_name);
    }
    rows.push({
      rorId: str(item.id),
      displayName,
      status: str(item.status),
      established: num(item.established),
      types: strList(item.types, 4),
      city,
      country,
    });
  }
  return { query, reportedTotal: num(raw.number_of_results), rows };
}

export function fetchRorSearch(query = 'Harvard University'): Promise<Observation<RorSearch>> {
  const p = provider('ror-organizations');
  const q = cleanQuery(query);
  return governed<RorSearch>(`org:ror:${(q ?? '').toLowerCase()}`, p.ttlMs, ['ROR'], async () => {
    if (!q) return null;
    const raw = await fetchJson(`https://api.ror.org/v2/organizations?query=${encodeURIComponent(q)}`);
    const value = parseRorSearch(q, raw);
    return value
      ? {
          value,
          source: 'ROR',
          note: 'Research organizations ROR reports for the query (fuzzy search — the total is the source count, not exact matches). Identity anchor only, not verification. Domains, external ids and coordinates are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- PubChem compound ---------------- */

export interface PubChemCompound {
  query: string;
  cid: number | null;
  molecularFormula: string | null;
  /** Molecular weight as reported (string); null = UNKNOWN. */
  molecularWeightRaw: string | null;
  iupacName: string | null;
  /** Property rows the source returned. */
  rowsReported: number;
}

export function parsePubChemCompound(query: string, raw: unknown): PubChemCompound | null {
  if (!isRecord(raw) || !isRecord(raw.PropertyTable) || !Array.isArray(raw.PropertyTable.Properties)) return null;
  const props = (raw.PropertyTable.Properties as unknown[]).filter(isRecord);
  const first = props[0] ?? {};
  return {
    query,
    cid: num(first.CID),
    molecularFormula: str(first.MolecularFormula),
    molecularWeightRaw: str(first.MolecularWeight),
    iupacName: str(first.IUPACName),
    rowsReported: props.length,
  };
}

export function fetchPubChemCompound(compound = 'aspirin'): Promise<Observation<PubChemCompound>> {
  const p = provider('pubchem-compound');
  const q = cleanQuery(compound);
  return governed<PubChemCompound>(`science:pubchem:${(q ?? '').toLowerCase()}`, p.ttlMs, ['PubChem'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(q)}/property/MolecularFormula,MolecularWeight,IUPACName/JSON`,
    );
    const value = parsePubChemCompound(q, raw);
    return value
      ? {
          value,
          source: 'PubChem',
          note: 'Compound properties as PubChem reports them for the name — registry metadata only, not medical, safety, or handling advice. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- NASA Image Library ---------------- */

export interface NasaImageRow {
  nasaId: string | null;
  title: string | null;
  dateCreated: string | null;
  center: string | null;
}

export interface NasaImageSearch {
  query: string;
  /** Total hits the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  rows: NasaImageRow[];
}

/** Pure parser. Descriptions/keywords/creator/asset hrefs dropped. */
export function parseNasaImageSearch(query: string, raw: unknown): NasaImageSearch | null {
  if (!isRecord(raw) || !isRecord(raw.collection) || !Array.isArray(raw.collection.items)) return null;
  const metadata = isRecord(raw.collection.metadata) ? raw.collection.metadata : {};
  const rows: NasaImageRow[] = [];
  for (const item of raw.collection.items as unknown[]) {
    if (!isRecord(item) || rows.length >= 5) continue;
    const data = Array.isArray(item.data) ? (item.data as unknown[]).find(isRecord) : undefined;
    const d = data ?? {};
    rows.push({
      nasaId: str(d.nasa_id),
      title: str(d.title),
      dateCreated: str(d.date_created),
      center: str(d.center),
    });
  }
  return { query, reportedTotal: num(metadata.total_hits), rows };
}

export function fetchNasaImageSearch(query = 'moon'): Promise<Observation<NasaImageSearch>> {
  const p = provider('nasa-image-library');
  const q = cleanQuery(query);
  return governed<NasaImageSearch>(`space:nasa-images:${(q ?? '').toLowerCase()}`, p.ttlMs, ['NASA Image Library'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=image&page_size=5`,
    );
    const value = parseNasaImageSearch(q, raw);
    return value
      ? {
          value,
          source: 'NASA Image Library',
          note: 'NASA Image Library image records matching the topic — catalogue metadata only; descriptions and asset links are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- NASA POWER daily ---------------- */

export interface NasaPowerDay {
  /** YYYYMMDD as reported. */
  date: string;
  /** All-sky surface shortwave downward irradiance kW-hr/m^2/day; null = UNKNOWN (fill). */
  solarKwhM2Day: number | null;
  /** Temperature at 2 m, C; null = UNKNOWN (fill). */
  temp2mC: number | null;
}

export interface NasaPowerDaily {
  lat: number;
  lon: number;
  days: NasaPowerDay[];
}

const powerValue = (v: unknown): number | null => {
  const n = num(v);
  return n === null || n <= -999 ? null : n;
};

/** Pure parser. Fill value -999 (or below) reads UNKNOWN. */
export function parseNasaPowerDaily(lat: number, lon: number, raw: unknown): NasaPowerDaily | null {
  if (!isRecord(raw) || !isRecord(raw.properties) || !isRecord(raw.properties.parameter)) return null;
  const params = raw.properties.parameter;
  const solar = isRecord(params.ALLSKY_SFC_SW_DWN) ? params.ALLSKY_SFC_SW_DWN : {};
  const temp = isRecord(params.T2M) ? params.T2M : {};
  const dates = [...new Set([...Object.keys(solar), ...Object.keys(temp)])].sort();
  return {
    lat,
    lon,
    days: dates.map((date) => ({
      date,
      solarKwhM2Day: powerValue(solar[date]),
      temp2mC: powerValue(temp[date]),
    })),
  };
}

const yyyymmdd = (d: Date): string =>
  `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;

export function fetchNasaPowerDaily(lat: number, lon: number): Promise<Observation<NasaPowerDaily>> {
  const p = provider('nasa-power-daily');
  // POWER daily data lags real time; end the 7-day window a week ago
  // so the window is settled rather than fill-valued.
  const end = new Date(Date.now() - 7 * 24 * 60 * 60_000);
  const start = new Date(end.getTime() - 6 * 24 * 60 * 60_000);
  const key = `energy:nasa-power:${lat.toFixed(3)},${lon.toFixed(3)}:${yyyymmdd(end)}`;
  return governed<NasaPowerDaily>(key, p.ttlMs, ['NASA POWER'], async () => {
    const raw = await fetchJson(
      `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,T2M&community=RE&longitude=${lon}&latitude=${lat}&start=${yyyymmdd(start)}&end=${yyyymmdd(end)}&format=JSON`,
    );
    const value = parseNasaPowerDaily(lat, lon, raw);
    return value
      ? {
          value,
          source: 'NASA POWER',
          note: 'Modelled daily solar resource and 2 m temperature at the reference point as NASA POWER reports them (window ends a week ago; data lags real time). Fill values read UNKNOWN. Not a site survey or a yield promise.',
        }
      : null;
  });
}
