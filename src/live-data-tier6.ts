/* API Tier 6 (2026-12-13) — governed keyless fetchers, fifth wave:
 * PubMed (NCBI E-utilities) literature search, openFDA drug
 * enforcement reports, Stack Exchange question search, DEV
 * articles by tag, HDX humanitarian dataset search, Eurostat
 * monthly unemployment.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with Access-Control-Allow-Origin *. Probe evidence per provider
 * is recorded in TIER6_PROVIDERS.
 *
 * Probed and EXCLUDED the same day (never wired, never claimed):
 * REST Countries (v3.1 and the probed v5 path both answer a
 * legacy-version-deprecated error body), Semantic Scholar (HTTP
 * 429 on the keyless shared pool — effectively needs its own free
 * key), arXiv API (200 but no CORS header), SEC EDGAR (200 but no
 * CORS header), Himalayas jobs + Working Nomads jobs (200 but no
 * CORS header), IMF DataMapper (403), ECB Data API (400 on the
 * probed series key — not wired on a guess), ReliefWeb (410 Gone
 * on v1), DefiLlama bridges (503), wheretheiss.at (timeout),
 * The Muse jobs (connection closed), FRED (400 without its key —
 * FREE_KEY_REQUIRED, a signup step, not keyless), OpenAQ (401
 * without X-API-Key — FREE_KEY_REQUIRED; gateway leg wired
 * server-side, key placement is Daniel's step).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tiers 1-4, weather, FX, price chain,
 * earnings sources, globe layers). Stack Exchange owner identity
 * and DEV author identity are deliberately NOT parsed or carried.
 * openFDA rows carry the public recall record only (status,
 * classification, report date, recalling firm, product) — never a
 * medical judgement; openFDA's own disclaimer says do not rely on
 * it for medical decisions, and the note repeats that.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (fair-use / polite-pool limits apply
 * by policy; PubMed returned an x-ratelimit-limit of 3 at probe,
 * the others returned no rate-limit headers, so their exact limit
 * is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. Eurostat months the source did
 *   not report are absent, never zero-filled.
 * - Answered-but-empty (zero search hits) is a value, not null,
 *   so stale rows cannot persist past one TTL. A failed fetch
 *   follows the governor: STALE-labelled last-known, or NO_DATA.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier6CostClass = 'FREE_WITH_LIMITS';

export interface Tier6Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier6CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER6_PROVIDERS: Tier6Provider[] = [
  {
    id: 'pubmed-esearch',
    name: 'PubMed — biomedical literature search (NCBI E-utilities)',
    provider: 'NCBI / National Library of Medicine',
    endpoint: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term={topic}&retmode=json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, x-ratelimit-limit 3 at probe (keyless E-utilities ceiling). Term "bitcoin" answered count 474 plus PubMed IDs.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'openfda-drug-enforcement',
    name: 'openFDA — drug enforcement (recall) reports, most recent',
    provider: 'US Food and Drug Administration',
    endpoint: 'https://api.fda.gov/drug/enforcement.json?limit={n}&sort=report_date:desc',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (openFDA keyless limits apply by policy; exact limit UNKNOWN from probe). Answered meta total plus status/classification/report_date rows.',
    ttlMs: 12 * 60 * 60_000,
  },
  {
    id: 'stackexchange-search',
    name: 'Stack Exchange — Stack Overflow question search',
    provider: 'Stack Exchange',
    endpoint: 'https://api.stackexchange.com/2.3/search/advanced?q={topic}&site=stackoverflow',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (keyless daily quota applies by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered question rows; owner identity is not parsed or carried.',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'devto-articles',
    name: 'DEV Community — published articles by tag',
    provider: 'DEV Community (Forem)',
    endpoint: 'https://dev.to/api/articles?tag={tag}&per_page={n}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Tag "bitcoin" answered article rows; author identity is not parsed or carried.',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'hdx-datasets',
    name: 'HDX — humanitarian dataset search (CKAN)',
    provider: 'Humanitarian Data Exchange (UN OCHA)',
    endpoint: 'https://data.humdata.org/api/3/action/package_search?q={topic}&rows={n}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "population" answered count plus dataset rows.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'eurostat-unemployment',
    name: 'Eurostat — monthly unemployment rate by country (une_rt_m)',
    provider: 'Eurostat (European Commission)',
    endpoint: 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_m?geo={geo}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Geo DE answered the last 3 monthly values; geo EA20 answered an empty value set, so only country geos are requested.',
    ttlMs: 24 * 60 * 60_000,
  },
];

const provider = (id: string): Tier6Provider => {
  const p = TIER6_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 6 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};
/** NCBI/openFDA report counts arrive as numeric strings. */
const numStr = (v: unknown): number | null =>
  typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : num(v);

/* ---------------- PubMed esearch ---------------- */

export interface PubMedSearch {
  query: string;
  /** Total matches the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  /** PubMed IDs of the most recent matches, as reported. */
  ids: string[];
}

/** Pure parser. Answered-but-empty (count 0, no ids) is a value. */
export function parsePubMedSearch(query: string, raw: unknown): PubMedSearch | null {
  if (!isRecord(raw) || !isRecord(raw.esearchresult) || !Array.isArray(raw.esearchresult.idlist)) return null;
  const ids = (raw.esearchresult.idlist as unknown[]).filter(
    (x): x is string => typeof x === 'string' && /^\d+$/.test(x),
  );
  return { query, reportedTotal: numStr(raw.esearchresult.count), ids };
}

export function fetchPubMedSearch(query = 'bitcoin'): Promise<Observation<PubMedSearch>> {
  const p = provider('pubmed-esearch');
  const q = cleanQuery(query);
  return governed<PubMedSearch>(`research:pubmed:${(q ?? '').toLowerCase()}`, p.ttlMs, ['NCBI PubMed'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(q)}&retmode=json&retmax=5&sort=date`,
    );
    const value = parsePubMedSearch(q, raw);
    return value
      ? {
          value,
          source: 'NCBI PubMed',
          note: 'PubMed records NCBI reports for the topic — index metadata only, not a medical or quality judgement. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- openFDA drug enforcement ---------------- */

export interface FdaEnforcementRow {
  status: string | null;
  classification: string | null;
  /** Report date YYYYMMDD as reported; null = UNKNOWN. */
  reportDate: string | null;
  recallingFirm: string | null;
  productDescription: string | null;
}

export interface FdaEnforcement {
  /** Total reports the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  /** Source last_updated stamp; null = UNKNOWN. */
  lastUpdated: string | null;
  rows: FdaEnforcementRow[];
}

export function parseFdaEnforcement(raw: unknown): FdaEnforcement | null {
  if (!isRecord(raw) || !Array.isArray(raw.results)) return null;
  const meta = isRecord(raw.meta) ? raw.meta : {};
  const resultsMeta = isRecord(meta.results) ? meta.results : {};
  const rows: FdaEnforcementRow[] = [];
  for (const r of raw.results as unknown[]) {
    if (!isRecord(r)) continue;
    const desc = str(r.product_description);
    rows.push({
      status: str(r.status),
      classification: str(r.classification),
      reportDate: str(r.report_date),
      recallingFirm: str(r.recalling_firm),
      productDescription: desc === null ? null : desc.slice(0, 140),
    });
  }
  return { reportedTotal: num(resultsMeta.total), lastUpdated: str(meta.last_updated), rows };
}

export function fetchFdaEnforcement(): Promise<Observation<FdaEnforcement>> {
  const p = provider('openfda-drug-enforcement');
  return governed<FdaEnforcement>('safety:openfda-enforcement', p.ttlMs, ['openFDA'], async () => {
    const raw = await fetchJson(
      'https://api.fda.gov/drug/enforcement.json?limit=5&sort=report_date:desc',
    );
    const value = parseFdaEnforcement(raw);
    return value
      ? {
          value,
          source: 'openFDA',
          note: 'Most recent drug enforcement reports as openFDA publishes them. openFDA states: do not rely on openFDA to make decisions regarding medical care; assume results are unvalidated. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Stack Exchange search ---------------- */

export interface StackExchangeRow {
  title: string | null;
  tags: string[];
  /** Answer count as reported; null = UNKNOWN. */
  answerCount: number | null;
  isAnswered: boolean | null;
}

export interface StackExchangeSearch {
  query: string;
  /** Remaining keyless quota the source reports; null = UNKNOWN. */
  quotaRemaining: number | null;
  rows: StackExchangeRow[];
}

/** Pure parser. Owner identity in the payload is dropped. */
export function parseStackExchangeSearch(query: string, raw: unknown): StackExchangeSearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return null;
  const rows: StackExchangeRow[] = [];
  for (const item of raw.items as unknown[]) {
    if (!isRecord(item)) continue;
    rows.push({
      title: str(item.title),
      tags: Array.isArray(item.tags)
        ? (item.tags as unknown[]).filter((t): t is string => typeof t === 'string').slice(0, 6)
        : [],
      answerCount: num(item.answer_count),
      isAnswered: typeof item.is_answered === 'boolean' ? item.is_answered : null,
    });
  }
  return { query, quotaRemaining: num(raw.quota_remaining), rows };
}

export function fetchStackExchangeSearch(query = 'bitcoin'): Promise<Observation<StackExchangeSearch>> {
  const p = provider('stackexchange-search');
  const q = cleanQuery(query);
  return governed<StackExchangeSearch>(`dev:stackexchange:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Stack Exchange'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=activity&q=${encodeURIComponent(q)}&site=stackoverflow&pagesize=5`,
    );
    const value = parseStackExchangeSearch(q, raw);
    return value
      ? {
          value,
          source: 'Stack Exchange',
          note: 'Stack Overflow questions Stack Exchange reports for the topic, most recently active first — community content, not a correctness judgement. Asker identity is not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- DEV articles by tag ---------------- */

export interface DevArticleRow {
  title: string | null;
  publishedAt: string | null;
  /** Reaction count as reported; null = UNKNOWN. Attention only. */
  reactions: number | null;
  readingMinutes: number | null;
}

export interface DevArticles {
  tag: string;
  rows: DevArticleRow[];
}

/** Pure parser. Author identity in the payload is dropped. */
export function parseDevArticles(tag: string, raw: unknown): DevArticles | null {
  if (!Array.isArray(raw)) return null;
  const rows: DevArticleRow[] = [];
  for (const a of raw as unknown[]) {
    if (!isRecord(a)) continue;
    rows.push({
      title: str(a.title),
      publishedAt: str(a.published_at),
      reactions: num(a.public_reactions_count),
      readingMinutes: num(a.reading_time_minutes),
    });
  }
  return { tag, rows };
}

export function fetchDevArticles(tag = 'bitcoin'): Promise<Observation<DevArticles>> {
  const p = provider('devto-articles');
  const t = cleanQuery(tag)?.toLowerCase().replace(/[^a-z0-9]/g, '') ?? null;
  return governed<DevArticles>(`dev:devto:${t ?? ''}`, p.ttlMs, ['DEV Community'], async () => {
    if (!t) return null;
    const raw = await fetchJson(`https://dev.to/api/articles?tag=${encodeURIComponent(t)}&per_page=5`);
    const value = parseDevArticles(t, raw);
    return value
      ? {
          value,
          source: 'DEV Community',
          note: 'Published DEV articles for the tag as the source reports them — community writing, not an endorsement. Author identity is not carried; reactions are attention only. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- HDX dataset search ---------------- */

export interface HdxDatasetRow {
  title: string | null;
  organization: string | null;
  /** Dataset last-modified stamp; null = UNKNOWN. */
  lastModified: string | null;
}

export interface HdxDatasets {
  query: string;
  reportedTotal: number | null;
  rows: HdxDatasetRow[];
}

export function parseHdxDatasets(query: string, raw: unknown): HdxDatasets | null {
  if (!isRecord(raw) || raw.success !== true || !isRecord(raw.result) || !Array.isArray(raw.result.results)) return null;
  const rows: HdxDatasetRow[] = [];
  for (const r of raw.result.results as unknown[]) {
    if (!isRecord(r)) continue;
    const org = isRecord(r.organization) ? r.organization : {};
    rows.push({
      title: str(r.title),
      organization: str(org.title) ?? str(org.name),
      lastModified: str(r.metadata_modified),
    });
  }
  return { query, reportedTotal: num(raw.result.count), rows };
}

export function fetchHdxDatasets(query = 'population'): Promise<Observation<HdxDatasets>> {
  const p = provider('hdx-datasets');
  const q = cleanQuery(query);
  return governed<HdxDatasets>(`humanitarian:hdx:${(q ?? '').toLowerCase()}`, p.ttlMs, ['HDX (UN OCHA)'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://data.humdata.org/api/3/action/package_search?q=${encodeURIComponent(q)}&rows=5`,
    );
    const value = parseHdxDatasets(q, raw);
    return value
      ? {
          value,
          source: 'HDX (UN OCHA)',
          note: 'Humanitarian datasets HDX reports for the topic — catalogue metadata as contributed by each organization, not a completeness judgement. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Eurostat unemployment ---------------- */

export interface EurostatMonth {
  /** Month label YYYY-MM as reported. */
  month: string;
  /** Seasonally adjusted unemployment % of labour force; null = UNKNOWN. */
  ratePct: number | null;
}

export interface EurostatUnemployment {
  geo: string;
  geoLabel: string | null;
  /** Source dataset updated stamp; null = UNKNOWN. */
  updated: string | null;
  months: EurostatMonth[];
}

/** Pure parser for the JSON-stat shape Eurostat returns: values are
 * keyed by flattened index; only months with a reported value are
 * carried (an unreported month is absent, never 0). */
export function parseEurostatUnemployment(geo: string, raw: unknown): EurostatUnemployment | null {
  if (!isRecord(raw) || !isRecord(raw.value) || !isRecord(raw.dimension)) return null;
  const time = isRecord(raw.dimension.time) ? raw.dimension.time : {};
  const timeCat = isRecord(time.category) ? time.category : {};
  const timeIndex = isRecord(timeCat.index) ? timeCat.index : {};
  const geoDim = isRecord(raw.dimension.geo) ? raw.dimension.geo : {};
  const geoCat = isRecord(geoDim.category) ? geoDim.category : {};
  const geoLabels = isRecord(geoCat.label) ? geoCat.label : {};
  const months: EurostatMonth[] = [];
  for (const [month, idx] of Object.entries(timeIndex)) {
    if (typeof idx !== 'number') continue;
    const rate = num((raw.value as Record<string, unknown>)[String(idx)]);
    if (rate === null) continue;
    months.push({ month, ratePct: rate });
  }
  months.sort((a, b) => a.month.localeCompare(b.month));
  if (months.length === 0) return null;
  return { geo, geoLabel: str(geoLabels[geo]), updated: str(raw.updated), months };
}

export function fetchEurostatUnemployment(geo = 'DE'): Promise<Observation<EurostatUnemployment>> {
  const p = provider('eurostat-unemployment');
  const g = geo.trim().toUpperCase();
  return governed<EurostatUnemployment>(`economy:eurostat-unemployment:${g}`, p.ttlMs, ['Eurostat'], async () => {
    if (!/^[A-Z]{2}$/.test(g)) return null;
    const raw = await fetchJson(
      `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/une_rt_m?format=JSON&lang=en&geo=${g}&s_adj=SA&age=TOTAL&unit=PC_ACT&sex=T&lastTimePeriod=3`,
    );
    const value = parseEurostatUnemployment(g, raw);
    return value
      ? {
          value,
          source: 'Eurostat',
          note: 'Eurostat monthly unemployment (seasonally adjusted, % of labour force, all ages/sexes) for the months actually reported — unreported months are absent, never zero.',
        }
      : null;
  });
}
