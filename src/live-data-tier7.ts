/* API Tier 7 (2026-12-13) — governed keyless fetchers, seventh wave:
 * FEMA disaster declarations, UK Carbon Intensity (NESO), ClinicalTrials.gov
 * study search, Federal Register document search, TfL Tube line status,
 * Lido stETH staking APR (simple moving average as reported).
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with Access-Control-Allow-Origin *. A second shape-verification
 * request per provider confirmed the exact nested fields parsed
 * here. Probe evidence per provider is recorded in TIER7_PROVIDERS.
 *
 * Probed and EXCLUDED the same day (never wired, never claimed;
 * a 429 is a hard stop for that provider — no retry was made):
 * US Census ACS 2024 (HTTP 200 but an HTML "Missing Key" page —
 * FREE_KEY_REQUIRED now, not keyless), OpenAlex works (HTTP 429,
 * keyless shared daily budget on the build IP exhausted,
 * Retry-After 19009), GDELT DOC (HTTP 429, one request per 5 s),
 * Hugging Face models / OSV vulnerability query / RDAP domain
 * (read timeouts), catalog.data.gov CKAN package_search (404),
 * WHO Global Health Observatory (200 but no CORS header),
 * SoilGrids pH at the New York reference point (200 + CORS but
 * mean null — not wired as an always-UNKNOWN card), TzKT Tezos
 * statistics (200 + CORS but a genesis-first 100-row list whose
 * payload does not contain the latest level — not wired on a
 * guess), Cloudflare DNS-over-HTTPS (200 + CORS only probed with
 * an application/dns-json Accept header the governed fetchJson
 * does not send — not wired on an unprobed header variant).
 *
 * Probed OK but NOT selected this wave (reserve candidates for a
 * later tier, not claimed as wired): CityBikes networks (200 +
 * CORS, x-ratelimit-limit 300, but a ~230 KB / 815-network
 * payload), NASA Image Library search, npm package downloads,
 * PubChem compound properties, NASA POWER daily solar resource,
 * ROR organization search, Aptos mainnet ledger info (CORS
 * reflected the Origin rather than *).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-6, weather, FX, price chain,
 * earnings sources, globe layers). Privacy/identity fields are
 * deliberately NOT parsed or carried: ClinicalTrials contacts,
 * facility locations and sponsor module; Federal Register
 * abstracts/excerpts/URLs; TfL disruption reason text (it can
 * mention an ill passenger), numeric severity codes and crowding;
 * Lido contract address in meta. FEMA rows arrive one per
 * designated area, so identical disaster+state rows are deduped
 * and both counts are carried. Lido APR is a variable rate the
 * source reports — never a promised or guaranteed return, and
 * nothing here stakes, prepares, signs, or executes anything.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (fair-use / polite-pool limits apply
 * by policy; Lido returned an x-ratelimit-limit of 100 at probe,
 * the others returned no rate-limit headers, so their exact limit
 * is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. Carbon Intensity "actual" is
 *   null until the half-hour settles and renders UNKNOWN.
 * - Answered-but-empty (zero search hits) is a value, not null,
 *   so stale rows cannot persist past one TTL. A failed fetch
 *   follows the governor: STALE-labelled last-known, or NO_DATA.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier7CostClass = 'FREE_WITH_LIMITS';

export interface Tier7Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier7CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER7_PROVIDERS: Tier7Provider[] = [
  {
    id: 'fema-disaster-declarations',
    name: 'FEMA — disaster declarations summaries, most recent',
    provider: 'US Federal Emergency Management Agency (OpenFEMA)',
    endpoint: 'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries?$top=20&$orderby=declarationDate desc',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Rows arrive one per designated area — the same disasterNumber+state repeated — so the parser dedupes and carries both counts.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'carbon-intensity-uk',
    name: 'UK Carbon Intensity — current half-hour grid intensity (NESO)',
    provider: 'National Energy System Operator (NESO), Great Britain',
    endpoint: 'https://api.carbonintensity.org.uk/intensity',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered forecast 168 gCO2/kWh, actual null (half-hour not settled), index "moderate" — actual renders UNKNOWN, never zero.',
    ttlMs: 30 * 60_000,
  },
  {
    id: 'clinicaltrials-search',
    name: 'ClinicalTrials.gov — study search (NLM)',
    provider: 'US National Library of Medicine / NIH',
    endpoint: 'https://clinicaltrials.gov/api/v2/studies?query.term={topic}&pageSize=5&format=json&countTotal=true',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Term "bitcoin" answered totalCount 1; contacts, facility locations and sponsor module are not parsed or carried.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'federal-register-documents',
    name: 'Federal Register — document search (OFR/NARA)',
    provider: 'Office of the Federal Register / National Archives',
    endpoint: 'https://www.federalregister.gov/api/v1/documents.json?per_page=5&order=newest&conditions[term]={topic}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Term "bitcoin" answered count 746 plus title/type/document_number/publication_date/agencies rows; abstracts and excerpts are not carried.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'tfl-tube-status',
    name: 'TfL — London Underground line status',
    provider: 'Transport for London (Unified API)',
    endpoint: 'https://api.tfl.gov.uk/Line/Mode/tube/Status',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Answered 11 Tube lines with statusSeverityDescription per line; disruption reason text, numeric severity codes and crowding are not parsed or carried.',
    ttlMs: 5 * 60_000,
  },
  {
    id: 'lido-steth-apr',
    name: 'Lido — stETH staking APR, simple moving average as reported',
    provider: 'Lido (eth-api)',
    endpoint: 'https://eth-api.lido.fi/v1/protocol/steth/apr/sma',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, x-ratelimit-limit 100 at probe. Answered smaApr plus 7 daily apr points and meta symbol stETH; the contract address in meta is not carried. APR is variable as reported, never a guaranteed return.',
    ttlMs: 60 * 60_000,
  },
];

const provider = (id: string): Tier7Provider => {
  const p = TIER7_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 7 provider ${id}`);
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

/* ---------------- FEMA disaster declarations ---------------- */

export interface FemaDeclarationRow {
  /** FEMA disaster number as reported; null = UNKNOWN. */
  disasterNumber: number | null;
  declarationTitle: string | null;
  incidentType: string | null;
  state: string | null;
  declarationDate: string | null;
}

export interface FemaDeclarations {
  /** Rows the source returned before dedupe (one per designated area). */
  reportedRows: number;
  /** Distinct disaster+state declarations after dedupe. */
  rows: FemaDeclarationRow[];
}

/** Pure parser. Answered-but-empty is a value. */
export function parseFemaDeclarations(raw: unknown): FemaDeclarations | null {
  if (!isRecord(raw) || !Array.isArray(raw.DisasterDeclarationsSummaries)) return null;
  const seen = new Set<string>();
  const rows: FemaDeclarationRow[] = [];
  for (const r of raw.DisasterDeclarationsSummaries as unknown[]) {
    if (!isRecord(r)) continue;
    const row: FemaDeclarationRow = {
      disasterNumber: num(r.disasterNumber),
      declarationTitle: str(r.declarationTitle),
      incidentType: str(r.incidentType),
      state: str(r.state),
      declarationDate: str(r.declarationDate),
    };
    const key = `${row.disasterNumber}|${row.state}|${row.declarationDate}|${row.declarationTitle}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rows.push(row);
  }
  return { reportedRows: (raw.DisasterDeclarationsSummaries as unknown[]).length, rows };
}

export function fetchFemaDeclarations(): Promise<Observation<FemaDeclarations>> {
  const p = provider('fema-disaster-declarations');
  return governed<FemaDeclarations>('disaster:fema-declarations', p.ttlMs, ['OpenFEMA'], async () => {
    const raw = await fetchJson(
      'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries?$top=20&$orderby=declarationDate%20desc&$select=disasterNumber,declarationTitle,incidentType,state,declarationDate',
    );
    const value = parseFemaDeclarations(raw);
    return value
      ? {
          value,
          source: 'OpenFEMA',
          note: 'Most recent FEMA disaster declarations as OpenFEMA publishes them, deduped from one row per designated area to one per disaster+state. Declaration records only — not a live incident feed. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- UK Carbon Intensity ---------------- */

export interface CarbonIntensity {
  /** Half-hour window start/end as reported; null = UNKNOWN. */
  from: string | null;
  to: string | null;
  /** Forecast intensity gCO2/kWh; null = UNKNOWN. */
  forecastGco2PerKwh: number | null;
  /** Settled actual gCO2/kWh; null until reported — UNKNOWN, never zero. */
  actualGco2PerKwh: number | null;
  /** Source index label (e.g. "moderate"); null = UNKNOWN. */
  index: string | null;
}

export function parseCarbonIntensity(raw: unknown): CarbonIntensity | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  const first = (raw.data as unknown[]).find(isRecord);
  if (!first) return { from: null, to: null, forecastGco2PerKwh: null, actualGco2PerKwh: null, index: null };
  const intensity = isRecord(first.intensity) ? first.intensity : {};
  return {
    from: str(first.from),
    to: str(first.to),
    forecastGco2PerKwh: num(intensity.forecast),
    actualGco2PerKwh: num(intensity.actual),
    index: str(intensity.index),
  };
}

export function fetchCarbonIntensity(): Promise<Observation<CarbonIntensity>> {
  const p = provider('carbon-intensity-uk');
  return governed<CarbonIntensity>('energy:carbon-intensity-uk', p.ttlMs, ['NESO Carbon Intensity'], async () => {
    const raw = await fetchJson('https://api.carbonintensity.org.uk/intensity');
    const value = parseCarbonIntensity(raw);
    return value
      ? {
          value,
          source: 'NESO Carbon Intensity',
          note: 'Great Britain grid carbon intensity for the current half-hour as NESO reports it. Actual is UNKNOWN until the half-hour settles — never zero-filled.',
        }
      : null;
  });
}

/* ---------------- ClinicalTrials.gov search ---------------- */

export interface ClinicalTrialRow {
  nctId: string | null;
  title: string | null;
  overallStatus: string | null;
  phases: string[];
  conditions: string[];
  /** Study start date as reported (YYYY-MM-DD or YYYY-MM); null = UNKNOWN. */
  startDate: string | null;
}

export interface ClinicalTrialsSearch {
  query: string;
  /** Total matches the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  rows: ClinicalTrialRow[];
}

/** Pure parser. Contacts, facility locations and sponsor dropped. */
export function parseClinicalTrialsSearch(query: string, raw: unknown): ClinicalTrialsSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.studies)) return null;
  const rows: ClinicalTrialRow[] = [];
  for (const s of raw.studies as unknown[]) {
    if (!isRecord(s) || !isRecord(s.protocolSection)) continue;
    const proto = s.protocolSection;
    const ident = isRecord(proto.identificationModule) ? proto.identificationModule : {};
    const status = isRecord(proto.statusModule) ? proto.statusModule : {};
    const start = isRecord(status.startDateStruct) ? status.startDateStruct : {};
    const design = isRecord(proto.designModule) ? proto.designModule : {};
    const conditions = isRecord(proto.conditionsModule) ? proto.conditionsModule : {};
    rows.push({
      nctId: str(ident.nctId),
      title: str(ident.briefTitle),
      overallStatus: str(status.overallStatus),
      phases: strList(design.phases, 4),
      conditions: strList(conditions.conditions, 3),
      startDate: str(start.date),
    });
  }
  return { query, reportedTotal: num(raw.totalCount), rows };
}

export function fetchClinicalTrialsSearch(query = 'bitcoin'): Promise<Observation<ClinicalTrialsSearch>> {
  const p = provider('clinicaltrials-search');
  const q = cleanQuery(query);
  return governed<ClinicalTrialsSearch>(`health:clinicaltrials:${(q ?? '').toLowerCase()}`, p.ttlMs, ['ClinicalTrials.gov'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://clinicaltrials.gov/api/v2/studies?query.term=${encodeURIComponent(q)}&pageSize=5&format=json&countTotal=true`,
    );
    const value = parseClinicalTrialsSearch(q, raw);
    return value
      ? {
          value,
          source: 'ClinicalTrials.gov',
          note: 'Registered studies ClinicalTrials.gov reports for the topic — registry metadata only, not a safety, efficacy, or eligibility judgement. Contacts and facility locations are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Federal Register search ---------------- */

export interface FederalRegisterRow {
  title: string | null;
  type: string | null;
  documentNumber: string | null;
  publicationDate: string | null;
  /** Agency names as reported; URLs/ids dropped. */
  agencies: string[];
}

export interface FederalRegisterSearch {
  query: string;
  reportedTotal: number | null;
  rows: FederalRegisterRow[];
}

/** Pure parser. Abstracts/excerpts/URLs dropped. */
export function parseFederalRegisterSearch(query: string, raw: unknown): FederalRegisterSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.results)) return null;
  const rows: FederalRegisterRow[] = [];
  for (const r of raw.results as unknown[]) {
    if (!isRecord(r)) continue;
    const agencies: string[] = [];
    if (Array.isArray(r.agencies)) {
      for (const a of r.agencies as unknown[]) {
        if (isRecord(a)) {
          const name = str(a.name) ?? str(a.raw_name);
          if (name && agencies.length < 3) agencies.push(name);
        }
      }
    }
    rows.push({
      title: str(r.title),
      type: str(r.type),
      documentNumber: str(r.document_number),
      publicationDate: str(r.publication_date),
      agencies,
    });
  }
  return { query, reportedTotal: num(raw.count), rows };
}

export function fetchFederalRegisterSearch(query = 'bitcoin'): Promise<Observation<FederalRegisterSearch>> {
  const p = provider('federal-register-documents');
  const q = cleanQuery(query);
  return governed<FederalRegisterSearch>(`gov:federal-register:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Federal Register'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://www.federalregister.gov/api/v1/documents.json?per_page=5&order=newest&conditions%5Bterm%5D=${encodeURIComponent(q)}`,
    );
    const value = parseFederalRegisterSearch(q, raw);
    return value
      ? {
          value,
          source: 'Federal Register',
          note: 'Federal Register documents matching the topic, newest first, as the Office of the Federal Register publishes them — document metadata only, not legal advice. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- TfL Tube status ---------------- */

export interface TflLineRow {
  name: string | null;
  /** Distinct status descriptions as reported (e.g. "Good Service"). */
  statuses: string[];
}

export interface TflTubeStatus {
  linesReported: number;
  /** Lines whose every reported status is "Good Service" (measured count). */
  goodServiceLines: number;
  lines: TflLineRow[];
}

/** Pure parser. Reason text, numeric severity, crowding dropped. */
export function parseTflTubeStatus(raw: unknown): TflTubeStatus | null {
  if (!Array.isArray(raw)) return null;
  const lines: TflLineRow[] = [];
  let goodServiceLines = 0;
  for (const line of raw as unknown[]) {
    if (!isRecord(line)) continue;
    const statuses: string[] = [];
    if (Array.isArray(line.lineStatuses)) {
      for (const s of line.lineStatuses as unknown[]) {
        if (isRecord(s)) {
          const desc = str(s.statusSeverityDescription);
          if (desc && !statuses.includes(desc)) statuses.push(desc);
        }
      }
    }
    if (statuses.length > 0 && statuses.every((s) => s === 'Good Service')) goodServiceLines += 1;
    lines.push({ name: str(line.name), statuses });
  }
  return { linesReported: lines.length, goodServiceLines, lines };
}

export function fetchTflTubeStatus(): Promise<Observation<TflTubeStatus>> {
  const p = provider('tfl-tube-status');
  return governed<TflTubeStatus>('transport:tfl-tube-status', p.ttlMs, ['Transport for London'], async () => {
    const raw = await fetchJson('https://api.tfl.gov.uk/Line/Mode/tube/Status');
    const value = parseTflTubeStatus(raw);
    return value
      ? {
          value,
          source: 'Transport for London',
          note: 'London Underground line status as TfL reports it at fetch time — status descriptions only, disruption reason text is not carried. A line with no reported status is UNKNOWN, never assumed good.',
        }
      : null;
  });
}

/* ---------------- Lido stETH APR ---------------- */

export interface LidoStethApr {
  symbol: string | null;
  /** Simple-moving-average APR % as reported; null = UNKNOWN. Variable, not guaranteed. */
  smaAprPct: number | null;
  /** Most recent daily APR % point as reported; null = UNKNOWN. */
  latestAprPct: number | null;
  /** Unix seconds of that point as reported; null = UNKNOWN. */
  latestAtUnix: number | null;
  aprPoints: number;
}

/** Pure parser. Contract address in meta dropped. */
export function parseLidoStethApr(raw: unknown): LidoStethApr | null {
  if (!isRecord(raw) || !isRecord(raw.data)) return null;
  const meta = isRecord(raw.meta) ? raw.meta : {};
  const aprs = Array.isArray(raw.data.aprs) ? (raw.data.aprs as unknown[]).filter(isRecord) : [];
  let latestAprPct: number | null = null;
  let latestAtUnix: number | null = null;
  for (const point of aprs) {
    const t = num(point.timeUnix);
    if (t !== null && (latestAtUnix === null || t > latestAtUnix)) {
      latestAtUnix = t;
      latestAprPct = num(point.apr);
    }
  }
  return {
    symbol: str(meta.symbol),
    smaAprPct: num(raw.data.smaApr),
    latestAprPct,
    latestAtUnix,
    aprPoints: aprs.length,
  };
}

export function fetchLidoStethApr(): Promise<Observation<LidoStethApr>> {
  const p = provider('lido-steth-apr');
  return governed<LidoStethApr>('crypto:lido-steth-apr', p.ttlMs, ['Lido'], async () => {
    const raw = await fetchJson('https://eth-api.lido.fi/v1/protocol/steth/apr/sma');
    const value = parseLidoStethApr(raw);
    return value
      ? {
          value,
          source: 'Lido',
          note: 'stETH staking APR as Lido reports it (simple moving average plus the latest daily point). Variable rate — not a promised, guaranteed, or earned return. Observation only; nothing is staked. Missing fields are UNKNOWN.',
        }
      : null;
  });
}
