/* API Tier 4 (2026-12-13) — governed keyless fetchers, fourth wave:
 * Crossref scholarly works, Wikimedia Wikipedia pageviews,
 * iNaturalist recent observations near a point, Open Food Facts
 * product by barcode, Internet Archive search, Open Library search.
 *
 * Every endpoint below was LIVE-PROBED keyless from the build
 * environment on 2026-12-13 (with an Origin header, as a browser
 * sends) before any parser was written; all six answered HTTP 200
 * with a browser-usable Access-Control-Allow-Origin. Probe
 * evidence per provider is recorded in TIER4_PROVIDERS.
 *
 * Probed and EXCLUDED the same day (never wired, never claimed):
 * OpenAlex (keyless shared daily budget on the probe network was
 * exhausted — it now effectively needs its own free key, so it is
 * not keyless-usable), USGS Water Services instantaneous values
 * (timed out at probe), Europe PMC search (answered 200 once,
 * then timed out on re-probe — too flaky to wire), HN Algolia
 * (already wired as an earnings source; not duplicated), Wikidata
 * entity search (answered 200; held as a spare, already named in
 * the sovereign registry).
 *
 * Selection rule: official/keyless first, no duplication of a
 * capability already wired (Tier 1/2/3, weather, FX, price chain,
 * earnings sources, globe layers). iNaturalist observer identity
 * and observation coordinates are deliberately NOT parsed or
 * carried — what species was reported near a reference point is
 * the observation; who reported it and exactly where is not.
 * Open Food Facts grades (Nutri-Score/NOVA) are deliberately not
 * requested or carried: MTI6 shows no scores, even a source's.
 *
 * Cost classes are EXACT — never a blanket "FREE KEYLESS": all
 * six are FREE_WITH_LIMITS (fair-use / polite-pool limits apply
 * by policy; no rate-limit headers were returned at probe, so
 * the exact limit is UNKNOWN, not assumed unlimited).
 *
 * Truthfulness rules (platform law):
 * - Every value rides an Observation from governed(); source
 *   times/periods are carried in the value itself.
 * - UNKNOWN is never zero: a field the source did not report is
 *   null, never 0, never derived. Pageview window totals sum
 *   only days the source actually reported, and say how many.
 * - Answered-but-empty (zero search hits, barcode not found) is
 *   a value, not null, so stale rows cannot persist past one
 *   TTL. A failed fetch follows the governor: STALE-labelled
 *   last-known, or NO_DATA.
 * - Observation only: nothing here prepares, signs, or executes.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type Tier4CostClass = 'FREE_WITH_LIMITS';

export interface Tier4Provider {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  costClass: Tier4CostClass;
  credentialState: 'NONE_REQUIRED';
  probedAt: string;
  probeResult: string;
  ttlMs: number;
}

export const TIER4_PROVIDERS: Tier4Provider[] = [
  {
    id: 'crossref-works',
    name: 'Crossref — scholarly works search (DOI metadata)',
    provider: 'Crossref',
    endpoint: 'https://api.crossref.org/works?query={topic}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (polite-pool fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered total-results plus DOI/title rows.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'wikimedia-pageviews',
    name: 'Wikimedia — English Wikipedia daily pageviews per article',
    provider: 'Wikimedia Foundation',
    endpoint: 'https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/{article}/daily/{start}/{end}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (Wikimedia fair-use limits apply by policy; exact limit UNKNOWN from probe). Article "Bitcoin" answered daily view counts.',
    ttlMs: 12 * 60 * 60_000,
  },
  {
    id: 'inaturalist-observations-near',
    name: 'iNaturalist — recent species observations near a point (5 km)',
    provider: 'iNaturalist (California Academy of Sciences / National Geographic)',
    endpoint: 'https://api.inaturalist.org/v1/observations?lat={lat}&lng={lon}&radius=5',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (iNaturalist rate-limits by policy; exact limit UNKNOWN from probe). Observer identity and observation coordinates are not parsed or carried.',
    ttlMs: 60 * 60_000,
  },
  {
    id: 'openfoodfacts-product',
    name: 'Open Food Facts — product record by barcode',
    provider: 'Open Food Facts',
    endpoint: 'https://world.openfoodfacts.org/api/v2/product/{barcode}.json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Barcode 3017620422003 answered a product record; source grades are not requested or carried.',
    ttlMs: 24 * 60 * 60_000,
  },
  {
    id: 'internet-archive-search',
    name: 'Internet Archive — advanced search (item metadata)',
    provider: 'Internet Archive',
    endpoint: 'https://archive.org/advancedsearch.php?q={topic}&output=json',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered numFound plus identifier/title rows.',
    ttlMs: 6 * 60 * 60_000,
  },
  {
    id: 'openlibrary-search',
    name: 'Open Library — book search',
    provider: 'Open Library (Internet Archive)',
    endpoint: 'https://openlibrary.org/search.json?q={topic}',
    costClass: 'FREE_WITH_LIMITS',
    credentialState: 'NONE_REQUIRED',
    probedAt: '2026-12-13',
    probeResult:
      'HTTP 200, CORS *, no rate-limit headers at probe (fair-use limits apply by policy; exact limit UNKNOWN from probe). Query "bitcoin" answered numFound plus title/author/year rows.',
    ttlMs: 6 * 60 * 60_000,
  },
];

const provider = (id: string): Tier4Provider => {
  const p = TIER4_PROVIDERS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Tier 4 provider ${id}`);
  return p;
};

const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const firstStr = (v: unknown): string | null =>
  Array.isArray(v) ? str(v.find((x) => typeof x === 'string' && x !== '')) : str(v);
/** Bounded free-text query: trimmed, 1..80 chars, else null. */
const cleanQuery = (q: string): string | null => {
  const t = q.trim().slice(0, 80);
  return t === '' ? null : t;
};

/* ---------------- Crossref works ---------------- */

export interface CrossrefWorkRow {
  doi: string | null;
  title: string | null;
  /** Publication year as reported; null = UNKNOWN. */
  year: number | null;
  containerTitle: string | null;
}

export interface CrossrefWorks {
  query: string;
  /** Total matches the source reports; null = UNKNOWN. */
  reportedTotal: number | null;
  rows: CrossrefWorkRow[];
}

/** Pure parser. Answered-but-empty (total 0, no rows) is a value. */
export function parseCrossrefWorks(query: string, raw: unknown): CrossrefWorks | null {
  if (!isRecord(raw) || !isRecord(raw.message) || !Array.isArray(raw.message.items)) return null;
  const rows: CrossrefWorkRow[] = [];
  for (const item of raw.message.items as unknown[]) {
    if (!isRecord(item)) continue;
    let year: number | null = null;
    if (isRecord(item.published) && Array.isArray(item.published['date-parts'])) {
      const first = (item.published['date-parts'] as unknown[])[0];
      if (Array.isArray(first)) year = num(first[0]);
    }
    rows.push({
      doi: str(item.DOI),
      title: firstStr(item.title),
      year,
      containerTitle: firstStr(item['container-title']),
    });
  }
  return { query, reportedTotal: num(raw.message['total-results']), rows };
}

export function fetchCrossrefWorks(query = 'bitcoin'): Promise<Observation<CrossrefWorks>> {
  const p = provider('crossref-works');
  const q = cleanQuery(query);
  return governed<CrossrefWorks>(`research:crossref:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Crossref'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://api.crossref.org/works?query=${encodeURIComponent(q)}&rows=5&select=DOI,title,published,container-title`,
    );
    const value = parseCrossrefWorks(q, raw);
    return value
      ? {
          value,
          source: 'Crossref',
          note: 'Scholarly works Crossref reports for the topic — DOI metadata as registered by publishers, not a quality or relevance judgement. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Wikimedia pageviews ---------------- */

export interface Pageviews {
  article: string;
  /** Days the source actually reported in the window. */
  daysReported: number;
  /** Sum of views over reported days only; null = UNKNOWN. */
  windowViews: number | null;
  /** Most recent reported day (YYYYMMDDHH as reported); null = UNKNOWN. */
  latestDay: string | null;
  latestDayViews: number | null;
}

/** Pure parser. A day the source did not report is absent, never
 * counted as zero views; the window total says how many days it
 * actually sums. */
export function parsePageviews(article: string, raw: unknown): Pageviews | null {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return null;
  let days = 0;
  let total: number | null = null;
  let latestDay: string | null = null;
  let latestDayViews: number | null = null;
  for (const item of raw.items as unknown[]) {
    if (!isRecord(item)) continue;
    const views = num(item.views);
    const stamp = str(item.timestamp);
    if (views === null) continue;
    days += 1;
    total = (total ?? 0) + views;
    if (stamp !== null && (latestDay === null || stamp > latestDay)) {
      latestDay = stamp;
      latestDayViews = views;
    }
  }
  if (days === 0) return null;
  return { article, daysReported: days, windowViews: total, latestDay, latestDayViews };
}

const yyyymmdd = (d: Date): string =>
  `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}00`;

export function fetchWikipediaPageviews(article = 'Bitcoin'): Promise<Observation<Pageviews>> {
  const p = provider('wikimedia-pageviews');
  const title = cleanQuery(article)?.replace(/\s+/g, '_') ?? null;
  return governed<Pageviews>(`attention:wikimedia-pageviews:${(title ?? '').toLowerCase()}`, p.ttlMs, ['Wikimedia Foundation'], async () => {
    if (!title || /[/?#]/.test(title)) return null;
    // Pageviews publish with a lag; ask for the last 10 full days
    // ending yesterday UTC and report only days actually returned.
    const end = new Date(Date.now() - 24 * 60 * 60_000);
    const start = new Date(end.getTime() - 9 * 24 * 60 * 60_000);
    const raw = await fetchJson(
      `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/${encodeURIComponent(title)}/daily/${yyyymmdd(start)}/${yyyymmdd(end)}`,
    );
    const value = parsePageviews(title, raw);
    return value
      ? {
          value,
          source: 'Wikimedia Foundation',
          note: 'English Wikipedia daily pageviews (all access, all agents) as reported by Wikimedia for the days shown — an attention observation, not a sentiment or price signal. Unreported days are absent, never zero.',
        }
      : null;
  });
}

/* ---------------- iNaturalist observations near ---------------- */

export interface INaturalistRow {
  taxonName: string | null;
  commonName: string | null;
  /** Observation date as reported; null = UNKNOWN. */
  observedOn: string | null;
  qualityGrade: string | null;
}

export interface INaturalistNear {
  /** Total records the source reports within 5 km; null = UNKNOWN. */
  reportedTotal: number | null;
  rows: INaturalistRow[];
}

/** Pure parser. Answered-but-empty is a value. Observer identity
 * and observation coordinates in the payload are dropped. */
export function parseINaturalistNear(raw: unknown): INaturalistNear | null {
  if (!isRecord(raw) || !Array.isArray(raw.results)) return null;
  const rows: INaturalistRow[] = [];
  for (const r of raw.results as unknown[]) {
    if (!isRecord(r)) continue;
    const taxon = isRecord(r.taxon) ? r.taxon : {};
    rows.push({
      taxonName: str(taxon.name) ?? str(r.species_guess),
      commonName: str(taxon.preferred_common_name),
      observedOn: str(r.observed_on),
      qualityGrade: str(r.quality_grade),
    });
  }
  return { reportedTotal: num(raw.total_results), rows };
}

export function fetchINaturalistNear(lat: number, lon: number): Promise<Observation<INaturalistNear>> {
  const p = provider('inaturalist-observations-near');
  return governed<INaturalistNear>(`biodiversity:inaturalist:${lat},${lon}`, p.ttlMs, ['iNaturalist'], async () => {
    const raw = await fetchJson(
      `https://api.inaturalist.org/v1/observations?lat=${lat}&lng=${lon}&radius=5&per_page=5&order_by=observed_on&order=desc`,
    );
    const value = parseINaturalistNear(raw);
    return value
      ? {
          value,
          source: 'iNaturalist',
          note: 'Recent species observations iNaturalist reports within 5 km of the reference point — community observations, not verified presence. Observer identity and precise coordinates are not carried. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Open Food Facts product ---------------- */

export interface FoodProduct {
  barcode: string;
  /** True only when the source answered status 1 (product found). */
  found: boolean;
  productName: string | null;
  brands: string | null;
  quantity: string | null;
}

/** Pure parser. Answered-but-not-found (status 0) is a value with
 * found=false; source grades are never read. */
export function parseFoodProduct(barcode: string, raw: unknown): FoodProduct | null {
  if (!isRecord(raw) || typeof raw.status !== 'number') return null;
  const product = isRecord(raw.product) ? raw.product : {};
  return {
    barcode,
    found: raw.status === 1,
    productName: raw.status === 1 ? str(product.product_name) : null,
    brands: raw.status === 1 ? str(product.brands) : null,
    quantity: raw.status === 1 ? str(product.quantity) : null,
  };
}

export function fetchOpenFoodFactsProduct(barcode = '3017620422003'): Promise<Observation<FoodProduct>> {
  const p = provider('openfoodfacts-product');
  const code = barcode.trim();
  return governed<FoodProduct>(`food:openfoodfacts:${code}`, p.ttlMs, ['Open Food Facts'], async () => {
    if (!/^\d{8,14}$/.test(code)) return null;
    const raw = await fetchJson(
      `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,quantity`,
    );
    const value = parseFoodProduct(code, raw);
    return value
      ? {
          value,
          source: 'Open Food Facts',
          note: 'Community-contributed product record for the barcode as reported by Open Food Facts — not a safety, nutrition, or authenticity judgement, and no source grade is shown. Missing fields are UNKNOWN.',
        }
      : null;
  });
}

/* ---------------- Internet Archive search ---------------- */

export interface ArchiveRow {
  identifier: string | null;
  title: string | null;
}

export interface ArchiveSearch {
  query: string;
  reportedTotal: number | null;
  rows: ArchiveRow[];
}

export function parseArchiveSearch(query: string, raw: unknown): ArchiveSearch | null {
  if (!isRecord(raw) || !isRecord(raw.response) || !Array.isArray(raw.response.docs)) return null;
  const rows: ArchiveRow[] = [];
  for (const doc of raw.response.docs as unknown[]) {
    if (!isRecord(doc)) continue;
    rows.push({ identifier: str(doc.identifier), title: firstStr(doc.title) });
  }
  return { query, reportedTotal: num(raw.response.numFound), rows };
}

export function fetchInternetArchiveSearch(query = 'bitcoin'): Promise<Observation<ArchiveSearch>> {
  const p = provider('internet-archive-search');
  const q = cleanQuery(query);
  return governed<ArchiveSearch>(`archive:internet-archive:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Internet Archive'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}&fl%5B%5D=identifier&fl%5B%5D=title&rows=5&page=1&output=json`,
    );
    const value = parseArchiveSearch(q, raw);
    return value
      ? {
          value,
          source: 'Internet Archive',
          note: 'Items the Internet Archive reports for the topic — catalogue metadata as contributed, not a rights or accuracy judgement. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}

/* ---------------- Open Library search ---------------- */

export interface OpenLibraryRow {
  title: string | null;
  firstAuthor: string | null;
  firstPublishYear: number | null;
}

export interface OpenLibrarySearch {
  query: string;
  reportedTotal: number | null;
  rows: OpenLibraryRow[];
}

export function parseOpenLibrarySearch(query: string, raw: unknown): OpenLibrarySearch | null {
  if (!isRecord(raw) || !Array.isArray(raw.docs)) return null;
  const rows: OpenLibraryRow[] = [];
  for (const doc of raw.docs as unknown[]) {
    if (!isRecord(doc)) continue;
    rows.push({
      title: str(doc.title),
      firstAuthor: firstStr(doc.author_name),
      firstPublishYear: num(doc.first_publish_year),
    });
  }
  return { query, reportedTotal: num(raw.numFound), rows };
}

export function fetchOpenLibrarySearch(query = 'bitcoin'): Promise<Observation<OpenLibrarySearch>> {
  const p = provider('openlibrary-search');
  const q = cleanQuery(query);
  return governed<OpenLibrarySearch>(`books:openlibrary:${(q ?? '').toLowerCase()}`, p.ttlMs, ['Open Library'], async () => {
    if (!q) return null;
    const raw = await fetchJson(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=5&fields=title,author_name,first_publish_year`,
    );
    const value = parseOpenLibrarySearch(q, raw);
    return value
      ? {
          value,
          source: 'Open Library',
          note: 'Books Open Library reports for the topic — catalogue metadata as contributed. Missing fields are UNKNOWN, never zero.',
        }
      : null;
  });
}
