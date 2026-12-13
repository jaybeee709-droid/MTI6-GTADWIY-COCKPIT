/* API Tier 5 (2026-12-13) — governed keyless fetchers, fifth wave:
 * Stellar Horizon latest ledger, Hedera Mirror Node network supply,
 * GLEIF LEI entity search, NOAA/NWS active weather alerts by area,
 * Nager.Date next public holidays, Wikidata entity search.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with a browser-usable Access-Control-Allow-Origin. Probe
 * evidence per provider is recorded in TIER5_PROVIDERS.
 *
 * Probed and EXCLUDED the same day (never wired, never claimed):
 * - GDELT Doc API: re-probed once — answered HTTP 200 this time
 *   (prior wave: 429) but took ~14.3 s, beyond the governor's
 *   12 s fetch timeout, so it would land NO_DATA in the panel.
 *   Still excluded on measured latency, not on the old 429.
 * - OpenAlex: re-probed once — HTTP 429 again (anonymous search
 *   rate-limited; the response itself points at a free API key),
 *   so not keyless-usable. Hard stop respected, no retry.
 * - USGS Water Services: re-probed once — fetch failed again.
 * - Europe PMC: re-probed once — timed out again (15 s probe cap).
 * - Himalayas jobs: re-probed once — HTTP 200 but still no
 *   Access-Control-Allow-Origin, so a browser cannot read it;
 *   job listings are also out of scope for this panel.
 * - The Muse jobs: re-probed once — connection terminated again
 *   (prior wave: 403); listings out of scope regardless.
 * - Koios (Cardano): HTTP 200 but no CORS header — browser cannot
 *   read it keyless. CISA KEV catalog: HTTP 200 but no CORS
 *   header — same. Semantic Scholar: HTTP 429 keyless (hard stop).
 *   Launch Library 2: HTTP 429 throttled keyless (hard stop).
 *   MusicBrainz: HTTP 503 "server busy" at probe. REST Countries
 *   v3.1/v5 paths: answered a deprecation error, not data.
 *   Met Museum v1 search: HTTP 410 retired (v1.1 answered, held
 *   as a spare). DataUSA: population-by-year answered sanely, but
 *   its "Household Income" measure returned household-count-scale
 *   values (129,227,496 for 2024), not a median income — wiring
 *   it under an income label would mislead, so it is excluded
 *   until the measure semantics are verified. GeckoTerminal,
 *   DexScreener, CoinPaprika and Frankfurter already wired
 *   elsewhere — not duplicated. openFDA, ClinicalTrials.gov,
 *   PubChem, OBIS and the npm registry answered 200 with CORS and
 *   are held as spares, not wired this wave.
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tier 1/2/3/4, weather, FX, price
 * chain, DEX depth, earnings sources, globe layers). Privacy
 * drops: GLEIF street-address lines / postal code / headquarters
 * address are not parsed or carried (legal name, LEI, country and
 * region are the identity anchor); NWS alert geometry is not
 * parsed or carried (the named area is the observation).
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (public-instance / fair-use rate
 * limits apply by policy; no rate-limit headers were returned at
 * probe, so the exact limit is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. Hedera supply stays the raw
 *   tinybar string the source reports (it exceeds JS safe-integer
 *   range) — no unit conversion is invented here.
 * - Answered-but-empty (no active alerts in an area, no LEI
 *   match, no Wikidata match) is a value, not null, so stale rows
 *   cannot persist past one TTL. A failed fetch follows the
 *   governor: STALE-labelled last-known, or NO_DATA.
 * - Observation only: nothing here prepares, signs, or executes.
 *   Chain reads are public ledger observation, never a wallet,
 *   balance, or transaction capability.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier5CostClass = 'FREE_WITH_LIMITS';

export interface Tier5Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier5CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER5_PROVIDERS: Tier5Provider[] = [
  {
    id: 'stellar-horizon-ledger',
    name: 'Stellar Horizon — latest closed ledger',
    provider: 'Stellar Development Foundation (Horizon public instance)',
    endpoint: 'https://horizon.stellar.org/ledgers?order=desc&limit=1',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS echoes the request Origin, no rate-limit headers at probe (public Horizon instance is rate-limited by policy; exact limit UNKNOWN from probe). Answered the latest ledger sequence, close time and transaction counts.',
    ttlMs: 60_000,
  },
  {
    id: 'hedera-mirror-supply',
    name: 'Hedera Mirror Node — network HBAR supply (raw tinybar)',
    provider: 'Hedera (public mirror node)',
    endpoint: 'https://mainnet-public.mirrornode.hedera.com/api/v1/network/supply',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (public mirror node is rate-limited by policy; exact limit UNKNOWN from probe). Answered released/total supply as raw tinybar strings with a source timestamp.',
    ttlMs: 5 * 60_000,
  },
  {
    id: 'gleif-lei-search',
    name: 'GLEIF — LEI legal-entity search by legal name',
    provider: 'Global Legal Entity Identifier Foundation (GLEIF)',
    endpoint: 'https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]={name}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "Coinbase" answered a pagination total plus LEI/legal-name rows; a no-match query answered total 0. Street-address lines and postal codes are not parsed or carried.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'nws-active-alerts',
    name: 'NOAA/NWS — active weather alerts by US area code',
    provider: 'National Weather Service (api.weather.gov)',
    endpoint: 'https://api.weather.gov/alerts/active?area={state}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (NWS fair-use limits apply by policy; exact limit UNKNOWN from probe). Area NY answered an empty FeatureCollection with title/updated; the unfiltered feed answered 375 active features. Alert geometry is not parsed or carried.',
    ttlMs: 10 * 60_000,
  },
  {
    id: 'nager-next-holidays',
    name: 'Nager.Date — next public holidays by country (ISO2)',
    provider: 'Nager.Date',
    endpoint: 'https://date.nager.at/api/v3/NextPublicHolidays/{countryCode}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Country US answered the upcoming holiday list with dates and local/English names; an unknown country code answered HTTP 500, which the governor surfaces as NO_DATA/STALE, never as an empty list.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'wikidata-entity-search',
    name: 'Wikidata — entity search (QID identity anchors)',
    provider: 'Wikidata (Wikimedia Foundation)',
    endpoint: 'https://www.wikidata.org/w/api.php?action=wbsearchentities&search={topic}&language=en&format=json&origin=*',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (Wikimedia fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered QID/label/description rows (Bitcoin = Q131723). A QID is an identity anchor only — it never promotes a record to VERIFIED.',
    ttlMs: 24 * 60 * 60_000,
  },
];

const provider = (id: string): Tier5Provider => {
  const p = TIER5_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 5 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
/** Raw integer string as reported (supply figures exceed JS
 * safe-integer range); anything else is UNKNOWN, never 0. */
const rawIntStr = (v: unknown): string | null =>
  typeof v === 'string' && /^\d+$/.test(v) ? v : null;
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};

/* ---------------- Stellar Horizon latest ledger ---------------- */

export interface StellarLedger {
  /** Ledger sequence as reported; null = UNKNOWN. */
  sequence: number | null;
  closedAt: string | null;
  successfulTransactions: number | null;
  failedTransactions: number | null;
  operationCount: number | null;
  /** Total coins as the raw string Horizon reports; null = UNKNOWN. */
  totalCoinsRaw: string | null;
  baseFeeStroops: number | null;
  protocolVersion: number | null;
}

/** Pure parser. No records = malformed for a latest-ledger read. */
export function parseStellarLedger(raw: unknown): StellarLedger | null {
  if (!isRecord(raw) || !isRecord(raw._embedded) || !Array.isArray(raw._embedded.records)) return null;
  const first = (raw._embedded.records as unknown[])[0];
  if (!isRecord(first)) return null;
  return {
    sequence: num(first.sequence),
    closedAt: str(first.closed_at),
    successfulTransactions: num(first.successful_transaction_count),
    failedTransactions: num(first.failed_transaction_count),
    operationCount: num(first.operation_count),
    totalCoinsRaw: str(first.total_coins),
    baseFeeStroops: num(first.base_fee_in_stroops),
    protocolVersion: num(first.protocol_version),
  };
}

export function fetchStellarLedger(): Promise<Observation<StellarLedger>> {
  const p = provider('stellar-horizon-ledger');
  return governed<StellarLedger>('chain:stellar-horizon:latest-ledger', p.ttlMs, ['Stellar Horizon'], async () => {
    const raw = await fetchJson('https://horizon.stellar.org/ledgers?order=desc&limit=1');
    const value = parseStellarLedger(raw);
    return value
      ? {
          value,
          source: 'Stellar Horizon',
          note: 'Latest closed Stellar ledger as reported by the public Horizon instance — public ledger observation only, not a balance or transaction capability. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Hedera Mirror Node supply ---------------- */

export interface HederaSupply {
  /** Released supply, raw tinybar string as reported; null = UNKNOWN. */
  releasedSupplyRaw: string | null;
  /** Total supply, raw tinybar string as reported; null = UNKNOWN. */
  totalSupplyRaw: string | null;
  /** Source timestamp string as reported; null = UNKNOWN. */
  sourceTimestampRaw: string | null;
}

/** Pure parser. Supply stays raw tinybar — no conversion invented. */
export function parseHederaSupply(raw: unknown): HederaSupply | null {
  if (!isRecord(raw)) return null;
  const value: HederaSupply = {
    releasedSupplyRaw: rawIntStr(raw.released_supply),
    totalSupplyRaw: rawIntStr(raw.total_supply),
    sourceTimestampRaw: str(raw.timestamp),
  };
  if (value.releasedSupplyRaw === null && value.totalSupplyRaw === null) return null;
  return value;
}

export function fetchHederaSupply(): Promise<Observation<HederaSupply>> {
  const p = provider('hedera-mirror-supply');
  return governed<HederaSupply>('chain:hedera-mirror:supply', p.ttlMs, ['Hedera Mirror Node'], async () => {
    const raw = await fetchJson('https://mainnet-public.mirrornode.hedera.com/api/v1/network/supply');
    const value = parseHederaSupply(raw);
    return value
      ? {
          value,
          source: 'Hedera Mirror Node',
          note: 'Hedera network supply as reported by the public mirror node, in raw tinybar exactly as served (1 HBAR = 100,000,000 tinybar; no conversion applied here). Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- GLEIF LEI search ---------------- */

export interface GleifRow {
  lei: string | null;
  legalName: string | null;
  /** Legal-address country / region only — street lines dropped. */
  country: string | null;
  region: string | null;
  entityStatus: string | null;
  registrationStatus: string | null;
}

export interface GleifSearch {
  query: string;
  /** Total matches the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  rows: GleifRow[];
}

/** Pure parser. Answered-but-empty (total 0) is a value. Street
 * address lines, postal code and headquarters address dropped. */
export function parseGleifSearch(query: string, raw: unknown): GleifSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  const pagination = isRecord(raw.meta) && isRecord(raw.meta.pagination) ? raw.meta.pagination : {};
  const rows: GleifRow[] = [];
  for (const item of raw.data as unknown[]) {
    if (!isRecord(item) || !isRecord(item.attributes)) continue;
    const a = item.attributes;
    const entity = isRecord(a.entity) ? a.entity : {};
    const legalName = isRecord(entity.legalName) ? entity.legalName : {};
    const legalAddress = isRecord(entity.legalAddress) ? entity.legalAddress : {};
    const registration = isRecord(a.registration) ? a.registration : {};
    rows.push({
      lei: str(a.lei) ?? str(item.id),
      legalName: str(legalName.name),
      country: str(legalAddress.country),
      region: str(legalAddress.region),
      entityStatus: str(entity.status),
      registrationStatus: str(registration.status),
    });
  }
  return { query, reportedTotal: num(pagination.total), rows };
}

export function fetchGleifSearch(query = 'Coinbase'): Promise<Observation<GleifSearch>> {
  const p = provider('gleif-lei-search');
  const q = cleanQuery(query);
  return governed<GleifSearch>(`entity:gleif:${(q ?? '').toLowerCase()}`, p.ttlMs, ['GLEIF'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://api.gleif.org/api/v1/lei-records?filter%5Bentity.legalName%5D=${encodeURIComponent(q)}&page%5Bsize%5D=5`,
    );
    const value = parseGleifSearch(q, raw);
    return value
      ? {
          value,
          source: 'GLEIF',
          note: 'Legal entities GLEIF reports for the name — an LEI is an identity anchor with provenance, not a verification of any MTI6 record. Street addresses are not carried. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- NWS active alerts ---------------- */

export interface NwsAlertRow {
  event: string | null;
  severity: string | null;
  certainty: string | null;
  urgency: string | null;
  areaDesc: string | null;
  effective: string | null;
  expires: string | null;
  senderName: string | null;
}

export interface NwsAlerts {
  area: string;
  title: string | null;
  updated: string | null;
  /** Active features the source returned for the area. */
  activeCount: number;
  /** First rows only (capped); activeCount is the full count. */
  rows: NwsAlertRow[];
}

/** Pure parser. Answered-but-empty (no active alerts) is a value.
 * Alert geometry/coordinates in the payload are dropped. */
export function parseNwsAlerts(area: string, raw: unknown): NwsAlerts | null {
  if (!isRecord(raw) || !Array.isArray(raw.features)) return null;
  const rows: NwsAlertRow[] = [];
  for (const feature of raw.features as unknown[]) {
    if (rows.length >= 5) break;
    if (!isRecord(feature) || !isRecord(feature.properties)) continue;
    const pr = feature.properties;
    rows.push({
      event: str(pr.event),
      severity: str(pr.severity),
      certainty: str(pr.certainty),
      urgency: str(pr.urgency),
      areaDesc: str(pr.areaDesc),
      effective: str(pr.effective),
      expires: str(pr.expires),
      senderName: str(pr.senderName),
    });
  }
  return {
    area,
    title: str(raw.title),
    updated: str(raw.updated),
    activeCount: (raw.features as unknown[]).length,
    rows,
  };
}

export function fetchNwsAlerts(area = 'NY'): Promise<Observation<NwsAlerts>> {
  const p = provider('nws-active-alerts');
  const code = area.trim().toUpperCase();
  return governed<NwsAlerts>(`alerts:nws:${code}`, p.ttlMs, ['National Weather Service'], async () => {
    if (!/^[A-Z]{2}$/.test(code)) return null;
    const raw = await fetchJson(`https://api.weather.gov/alerts/active?area=${code}`);
    const value = parseNwsAlerts(code, raw);
    return value
      ? {
          value,
          source: 'National Weather Service',
          note: 'Active NWS watches/warnings/advisories for the area code as reported by api.weather.gov (US areas only) — severity/certainty/urgency are the source\'s own words, not an MTI6 score. Alert geometry is not carried.',
        }
      : null;
  });
}

/* ---------------- Nager.Date next holidays ---------------- */

export interface HolidayRow {
  date: string | null;
  localName: string | null;
  name: string | null;
  global: boolean | null;
  types: string[];
}

export interface NextHolidays {
  countryCode: string;
  rows: HolidayRow[];
}

/** Pure parser. An answered empty list is a value; a non-array
 * payload is malformed (unknown country codes error upstream and
 * surface as NO_DATA through the governor, never as empty). */
export function parseNextHolidays(countryCode: string, raw: unknown): NextHolidays | null {
  if (!Array.isArray(raw)) return null;
  const rows: HolidayRow[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item)) continue;
    rows.push({
      date: str(item.date),
      localName: str(item.localName),
      name: str(item.name),
      global: typeof item.global === 'boolean' ? item.global : null,
      types: Array.isArray(item.types)
        ? (item.types as unknown[]).filter((t): t is string => typeof t === 'string')
        : [],
    });
  }
  return { countryCode, rows };
}

export function fetchNextHolidays(countryCode = 'US'): Promise<Observation<NextHolidays>> {
  const p = provider('nager-next-holidays');
  const code = countryCode.trim().toUpperCase();
  return governed<NextHolidays>(`holidays:nager:${code}`, p.ttlMs, ['Nager.Date'], async () => {
    if (!/^[A-Z]{2}$/.test(code)) return null;
    const raw = await fetchJson(`https://date.nager.at/api/v3/NextPublicHolidays/${code}`);
    const value = parseNextHolidays(code, raw);
    return value
      ? {
          value,
          source: 'Nager.Date',
          note: 'Upcoming public holidays Nager.Date reports for the country — planning context only, not an official gazette. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Wikidata entity search ---------------- */

export interface WikidataRow {
  /** QID identity anchor, e.g. Q131723; null = UNKNOWN. */
  qid: string | null;
  label: string | null;
  description: string | null;
}

export interface WikidataSearch {
  query: string;
  rows: WikidataRow[];
}

/** Pure parser. Answered-but-empty is a value. */
export function parseWikidataSearch(query: string, raw: unknown): WikidataSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.search)) return null;
  const rows: WikidataRow[] = [];
  for (const item of raw.search as unknown[]) {
    if (!isRecord(item)) continue;
    rows.push({
      qid: str(item.id),
      label: str(item.label),
      description: str(item.description),
    });
  }
  return { query, rows };
}

export function fetchWikidataSearch(query = 'bitcoin'): Promise<Observation<WikidataSearch>> {
  const p = provider('wikidata-entity-search');
  const q = cleanQuery(query);
  return governed<WikidataSearch>(`entity:wikidata:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Wikidata'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(q)}&language=en&format=json&limit=5&origin=*`,
    );
    const value = parseWikidataSearch(q, raw);
    return value
      ? {
          value,
          source: 'Wikidata',
          note: 'Wikidata entities matching the topic — a QID is an identity anchor with provenance only; it never promotes an MTI6 record to VERIFIED. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
