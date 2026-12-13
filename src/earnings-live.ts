/* Earnings World keyless live listings (2026-12-13, track C;
 * depth wave same day).
 * Only sources probed live AND browser-fetchable on 2026-12-13
 * are wired: Remotive, Jobicy, Arbeitnow, Remote OK,
 * RemoteJobs.org, We Work Remotely (official RSS feed), Hacker
 * News "Who is hiring?" threads via the Algolia HN API (jobs)
 * and Grants.gov search2 (federal grant opportunities).
 * Himalayas and Working Nomads answered 200 but send no
 * Access-Control-Allow-Origin (browser-blocked), The Muse
 * answered 403, SBIR solicitations 404/403, World Bank
 * procurement notices and UK Contracts Finder answered 200
 * without CORS, USAspending/TED timed out — all stay
 * NOT_CONNECTED below, never scraped, never proxied around.
 * HN depth is thread-level only: individual hiring posts (and
 * the "Who wants to be hired?" people thread) are never parsed.
 * Gig/rental marketplaces have no keyless public listing API;
 * they are NOT_CONNECTED by design (no scraping, lawful only).
 *
 * Location honesty (D4): a fetched listing NEVER pins. Remote-job
 * geography ("Worldwide", "USA") is an eligibility constraint,
 * not a place the opportunity resides; grant listings carry no
 * place at all. Listings therefore have no lat/lon field, and
 * pinEligible is hard-false. A pin is born only from a specific
 * recorded opportunity with a real recorded location
 * (earnings-world.ts). Salary/award figures are shown only when
 * the source states them, labelled source-stated + UNVERIFIED;
 * absent pay is UNKNOWN, never zero, never an earnings claim. */

export type EarningsSourceId =
  | 'remotive' | 'jobicy' | 'arbeitnow' | 'remoteok' | 'grants-gov'
  | 'remotejobs' | 'weworkremotely' | 'hn-hiring';

export interface EarningsLiveSource {
  id: EarningsSourceId;
  label: string;
  kind: 'JOB' | 'GRANT';
  /** Public API endpoint (keyless). Grants.gov is a POST search. */
  endpoint: string;
  method: 'GET' | 'POST';
  /** Payload format; RSS sources are fetched as text, not JSON. */
  format?: 'JSON' | 'RSS';
  attribution: string;
  probedAt: string;
}

export const EARNINGS_LIVE_SOURCES: EarningsLiveSource[] = [
  { id: 'remotive', label: 'Remotive', kind: 'JOB', method: 'GET',
    endpoint: 'https://remotive.com/api/remote-jobs?limit=12',
    attribution: 'Listings via Remotive — link back to the source listing.',
    probedAt: '2026-12-13' },
  { id: 'jobicy', label: 'Jobicy', kind: 'JOB', method: 'GET',
    endpoint: 'https://jobicy.com/api/v2/remote-jobs?count=12',
    attribution: 'Listings via Jobicy — link back to the source listing.',
    probedAt: '2026-12-13' },
  { id: 'arbeitnow', label: 'Arbeitnow', kind: 'JOB', method: 'GET',
    endpoint: 'https://www.arbeitnow.com/api/job-board-api',
    attribution: 'Listings via Arbeitnow — link back to the source listing.',
    probedAt: '2026-12-13' },
  { id: 'remoteok', label: 'Remote OK', kind: 'JOB', method: 'GET',
    endpoint: 'https://remoteok.com/api',
    attribution: 'Listings via Remote OK — source linked per its API terms.',
    probedAt: '2026-12-13' },
  { id: 'grants-gov', label: 'Grants.gov', kind: 'GRANT', method: 'POST',
    endpoint: 'https://api.grants.gov/v1/api/search2',
    attribution: 'Federal grant opportunities via Grants.gov (official U.S. source).',
    probedAt: '2026-12-13' },
  { id: 'remotejobs', label: 'RemoteJobs.org', kind: 'JOB', method: 'GET',
    endpoint: 'https://remotejobs.org/api/v1/jobs?limit=12',
    attribution: 'Listings via RemoteJobs.org — link back to the source listing.',
    probedAt: '2026-12-13' },
  { id: 'weworkremotely', label: 'We Work Remotely', kind: 'JOB', method: 'GET', format: 'RSS',
    endpoint: 'https://weworkremotely.com/remote-jobs.rss',
    attribution: 'Listings via the We Work Remotely RSS feed — link back to the source listing.',
    probedAt: '2026-12-13' },
  { id: 'hn-hiring', label: 'HN Who is hiring?', kind: 'JOB', method: 'GET',
    endpoint: 'https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=6',
    attribution: 'Monthly hiring threads via Hacker News search (Algolia) — read and apply in the thread.',
    probedAt: '2026-12-13' },
];

/** Deliberately unwired: no keyless lawful listing API, or the
 *  probe failed the browser test. Never scraped. */
export const EARNINGS_NOT_CONNECTED: { label: string; lane: string; reason: string }[] = [
  { label: 'Himalayas', lane: 'Jobs', reason: 'API answered 200 on 2026-12-13 but sends no CORS header — browser fetch blocked; not proxied around.' },
  { label: 'The Muse', lane: 'Jobs', reason: 'Public API answered 403 on 2026-12-13 probe — not wired.' },
  { label: 'Upwork / Fiverr / TaskRabbit', lane: 'Gig Economy Opportunities', reason: 'No keyless public listing API. Scraping is not used. NOT_CONNECTED.' },
  { label: 'Airbnb / Turo / rental marketplaces', lane: 'Rental Opportunities', reason: 'No keyless public listing API. Scraping is not used. NOT_CONNECTED.' },
  { label: 'USAJobs / Adzuna', lane: 'Jobs', reason: 'Require a registered API key — keyed phase only, with owner approval.' },
  { label: 'Working Nomads', lane: 'Jobs', reason: 'API answered 200 on 2026-12-13 but sends no CORS header — browser fetch blocked; not proxied around.' },
  { label: 'SBIR.gov solicitations', lane: 'Grants', reason: 'Solicitations API answered 404/403 on 2026-12-13 probes — not wired.' },
  { label: 'World Bank procurement / UK Contracts Finder', lane: 'Grants', reason: 'Both answered 200 on 2026-12-13 but send no CORS header — browser fetch blocked; not proxied around.' },
  { label: 'USAspending / EU TED', lane: 'Grants', reason: 'Both timed out on the 2026-12-13 probe — excluded honestly, not claimed.' },
];

export interface EarningsListing {
  id: string;
  sourceId: EarningsSourceId;
  sourceLabel: string;
  kind: 'JOB' | 'GRANT';
  title: string;
  organization: string;
  url: string;
  /** Eligibility geography exactly as the source states it
   *  ("Worldwide", "USA", a city for on-site roles). This is an
   *  eligibility label, NEVER a pin location. */
  eligibilityLabel: string;
  eligibilityState: 'SOURCE_STATED' | 'UNKNOWN';
  /** Source-stated pay text, or null = UNKNOWN (never zero). */
  payLabel: string | null;
  postedAt: string | null;
  closeDate: string | null;
  tags: string[];
  truthState: 'UNVERIFIED';
  /** Hard false: fetched listings never pin (D4). */
  pinEligible: false;
}

export interface EarningsSourceResult {
  sourceId: EarningsSourceId;
  state: 'LIVE' | 'NO_DATA' | 'ERROR';
  listings: EarningsListing[];
  /** Source-reported total when it publishes one, else null. */
  reportedTotal: number | null;
  fetchedAt: string;
  error?: string;
}

const s = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const n = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;
const strArr = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 6) : [];
const httpsUrl = (v: unknown): string => {
  const u = s(v);
  return /^https:\/\//i.test(u) ? u : '';
};

function listing(p: Omit<EarningsListing, 'truthState' | 'pinEligible'>): EarningsListing | null {
  if (!p.title || !p.url) return null; // unnamed or unlinkable = not a listing
  return { ...p, truthState: 'UNVERIFIED', pinEligible: false };
}

export function parseRemotive(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const root = (json ?? {}) as { jobs?: unknown[]; 'job-count'?: unknown };
  const jobs = Array.isArray(root.jobs) ? root.jobs : [];
  const listings = jobs.flatMap((raw) => {
    const j = raw as Record<string, unknown>;
    const geo = s(j.candidate_required_location);
    const one = listing({
      id: `remotive:${s(j.id) || s(j.url)}`, sourceId: 'remotive', sourceLabel: 'Remotive',
      kind: 'JOB', title: s(j.title), organization: s(j.company_name) || 'UNKNOWN',
      url: httpsUrl(j.url),
      eligibilityLabel: geo || 'Eligibility geography not stated by source',
      eligibilityState: geo ? 'SOURCE_STATED' : 'UNKNOWN',
      payLabel: s(j.salary) || null,
      postedAt: s(j.publication_date) || null, closeDate: null,
      tags: strArr(j.tags),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: n(root['job-count']) };
}

export function parseJobicy(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const root = (json ?? {}) as { jobs?: unknown[]; jobCount?: unknown };
  const jobs = Array.isArray(root.jobs) ? root.jobs : [];
  const listings = jobs.flatMap((raw) => {
    const j = raw as Record<string, unknown>;
    const geo = s(j.jobGeo);
    const one = listing({
      id: `jobicy:${s(j.id) || s(j.url)}`, sourceId: 'jobicy', sourceLabel: 'Jobicy',
      kind: 'JOB', title: s(j.jobTitle), organization: s(j.companyName) || 'UNKNOWN',
      url: httpsUrl(j.url),
      eligibilityLabel: geo || 'Eligibility geography not stated by source',
      eligibilityState: geo ? 'SOURCE_STATED' : 'UNKNOWN',
      payLabel: null, // Jobicy payload carries no pay field — UNKNOWN
      postedAt: s(j.pubDate) || null, closeDate: s(j.expiryDate) || null,
      tags: [...strArr(j.jobIndustry), ...strArr(j.jobType)].slice(0, 6),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: n(root.jobCount) };
}

export function parseArbeitnow(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const root = (json ?? {}) as { data?: unknown[] };
  const jobs = Array.isArray(root.data) ? root.data : [];
  const listings = jobs.slice(0, 12).flatMap((raw) => {
    const j = raw as Record<string, unknown>;
    const place = s(j.location);
    const remote = j.remote === true;
    const geo = remote ? (place ? `Remote · listed place: ${place}` : 'Remote')
      : place ? `On-site / listed place: ${place}` : '';
    const created = n(j.created_at);
    const one = listing({
      id: `arbeitnow:${s(j.slug) || s(j.url)}`, sourceId: 'arbeitnow', sourceLabel: 'Arbeitnow',
      kind: 'JOB', title: s(j.title), organization: s(j.company_name) || 'UNKNOWN',
      url: httpsUrl(j.url),
      eligibilityLabel: geo || 'Eligibility geography not stated by source',
      eligibilityState: geo ? 'SOURCE_STATED' : 'UNKNOWN',
      payLabel: null,
      postedAt: created ? new Date(created * 1000).toISOString() : null, closeDate: null,
      tags: strArr(j.tags),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: null };
}

export function parseRemoteOk(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const rows = Array.isArray(json) ? json : [];
  // First element is the API terms/legal notice, not a job.
  const jobs = rows.filter((r) => r && typeof r === 'object' && !('legal' in (r as object)));
  const listings = jobs.slice(0, 12).flatMap((raw) => {
    const j = raw as Record<string, unknown>;
    const geo = s(j.location);
    const lo = n(j.salary_min); const hi = n(j.salary_max);
    // 0 in this feed means "not stated" — UNKNOWN, never $0 pay.
    const pay = lo && hi && lo > 0 && hi >= lo
      ? `$${lo.toLocaleString('en-US')}–$${hi.toLocaleString('en-US')} (source-stated)`
      : null;
    const one = listing({
      id: `remoteok:${s(j.id) || s(j.slug)}`, sourceId: 'remoteok', sourceLabel: 'Remote OK',
      kind: 'JOB', title: s(j.position), organization: s(j.company) || 'UNKNOWN',
      url: httpsUrl(j.url) || httpsUrl(j.apply_url),
      eligibilityLabel: geo || 'Eligibility geography not stated by source',
      eligibilityState: geo ? 'SOURCE_STATED' : 'UNKNOWN',
      payLabel: pay,
      postedAt: s(j.date) || null, closeDate: null,
      tags: strArr(j.tags),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: jobs.length || null };
}

export function parseGrantsGov(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const root = (json ?? {}) as { data?: { oppHits?: unknown[]; hitCount?: unknown } };
  const hits = Array.isArray(root.data?.oppHits) ? root.data.oppHits : [];
  const listings = hits.flatMap((raw) => {
    const g = raw as Record<string, unknown>;
    const id = s(g.id);
    const one = listing({
      id: `grants-gov:${id || s(g.number)}`, sourceId: 'grants-gov', sourceLabel: 'Grants.gov',
      kind: 'GRANT', title: s(g.title), organization: s(g.agency) || 'UNKNOWN',
      url: id ? `https://www.grants.gov/search-results-detail/${encodeURIComponent(id)}` : '',
      // search2 hits carry no per-opportunity eligibility — UNKNOWN,
      // verify on the official listing. Never inferred, never pinned.
      eligibilityLabel: 'Eligibility not in search result — verify on Grants.gov',
      eligibilityState: 'UNKNOWN',
      payLabel: null, // award amounts are not in search2 hits
      postedAt: s(g.openDate) || null, closeDate: s(g.closeDate) || null,
      tags: [s(g.oppStatus), s(g.number)].filter(Boolean),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: n(root.data?.hitCount) };
}


export function parseRemoteJobs(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const root = (json ?? {}) as { data?: unknown[]; pagination?: { total?: unknown } };
  const jobs = Array.isArray(root.data) ? root.data : [];
  const listings = jobs.slice(0, 12).flatMap((raw) => {
    const j = raw as Record<string, unknown>;
    const company = (j.company ?? {}) as Record<string, unknown>;
    const category = (j.category ?? {}) as Record<string, unknown>;
    const geo = s(j.applicant_location_requirements) || s(j.location);
    const lo = n(j.salary_min); const hi = n(j.salary_max);
    // Source-stated salary text wins; bare 0/null means not stated.
    const pay = s(j.salary_text) || (lo && hi && lo > 0 && hi >= lo
      ? `${s(j.salary_currency) || 'USD'} ${lo.toLocaleString('en-US')}–${hi.toLocaleString('en-US')}${s(j.salary_period) ? `/${s(j.salary_period)}` : ''} (source-stated)`
      : null);
    const one = listing({
      id: `remotejobs:${s(j.id) || s(j.url)}`, sourceId: 'remotejobs', sourceLabel: 'RemoteJobs.org',
      kind: 'JOB', title: s(j.title), organization: s(company.name) || 'UNKNOWN',
      url: httpsUrl(j.url),
      eligibilityLabel: geo || 'Eligibility geography not stated by source',
      eligibilityState: geo ? 'SOURCE_STATED' : 'UNKNOWN',
      payLabel: pay,
      postedAt: s(j.posted_at) || null, closeDate: null,
      tags: [s(category.name), s(j.type)].filter(Boolean).slice(0, 6),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: n(root.pagination?.total) };
}

const decodeXml = (v: string): string => v
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();

export function parseWeWorkRemotelyRss(xml: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  if (typeof xml !== 'string') return { listings: [], reportedTotal: null };
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const tag = (item: string, name: string): string => {
    const m = item.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
    return m ? decodeXml(m[1]) : '';
  };
  const listings = items.slice(0, 12).flatMap((item) => {
    const rawTitle = tag(item, 'title');
    // Feed titles are "Company: Role"; no colon = company UNKNOWN.
    const colon = rawTitle.indexOf(':');
    const organization = colon > 0 ? rawTitle.slice(0, colon).trim() : 'UNKNOWN';
    const title = colon > 0 ? rawTitle.slice(colon + 1).trim() : rawTitle;
    const url = httpsUrl(tag(item, 'guid')) || httpsUrl(tag(item, 'link'));
    const region = tag(item, 'region');
    const pub = tag(item, 'pubDate');
    const pubMs = pub ? Date.parse(pub) : NaN;
    const one = listing({
      id: `weworkremotely:${url}`, sourceId: 'weworkremotely', sourceLabel: 'We Work Remotely',
      kind: 'JOB', title, organization, url,
      eligibilityLabel: region || 'Eligibility geography not stated by source',
      eligibilityState: region ? 'SOURCE_STATED' : 'UNKNOWN',
      payLabel: null, // RSS feed carries no pay field — UNKNOWN
      postedAt: Number.isFinite(pubMs) ? new Date(pubMs).toISOString() : null,
      closeDate: null,
      tags: [tag(item, 'category'), tag(item, 'type')].filter(Boolean).slice(0, 6),
    });
    return one ? [one] : [];
  });
  return { listings, reportedTotal: items.length || null };
}

export function parseHnHiring(json: unknown): { listings: EarningsListing[]; reportedTotal: number | null } {
  const root = (json ?? {}) as { hits?: unknown[] };
  const hits = Array.isArray(root.hits) ? root.hits : [];
  const listings = hits.flatMap((raw) => {
    const h = raw as Record<string, unknown>;
    const title = s(h.title);
    // Hiring threads only — the "Who wants to be hired?" people
    // thread is deliberately excluded, never parsed for people.
    if (!/who is hiring\?/i.test(title)) return [];
    const objectId = s(h.objectID);
    const comments = n(h.num_comments);
    const one = listing({
      id: `hn-hiring:${objectId}`, sourceId: 'hn-hiring', sourceLabel: 'HN Who is hiring?',
      kind: 'JOB', title, organization: 'Hacker News (whoishiring thread)',
      url: objectId ? `https://news.ycombinator.com/item?id=${encodeURIComponent(objectId)}` : '',
      // Per-post location lives inside the thread and is not
      // parsed — eligibility is UNKNOWN until read at source.
      eligibilityLabel: 'Per-post location in thread — not parsed, verify at source',
      eligibilityState: 'UNKNOWN',
      payLabel: null,
      postedAt: s(h.created_at) || null, closeDate: null,
      tags: comments !== null ? [`${comments} posts in thread`] : [],
    });
    return one ? [one] : [];
  });
  // Thread count is not a job count — reportedTotal stays UNKNOWN.
  return { listings, reportedTotal: null };
}

const PARSERS: Record<EarningsSourceId, (j: unknown) => { listings: EarningsListing[]; reportedTotal: number | null }> = {
  remotive: parseRemotive, jobicy: parseJobicy, arbeitnow: parseArbeitnow,
  remoteok: parseRemoteOk, 'grants-gov': parseGrantsGov,
  remotejobs: parseRemoteJobs, weworkremotely: parseWeWorkRemotelyRss,
  'hn-hiring': parseHnHiring,
};

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** Fetch one source. Failure is an honest ERROR/NO_DATA result,
 *  never fabricated listings and never a thrown UI crash. */
export async function fetchEarningsSource(
  source: EarningsLiveSource,
  opts: { keyword?: string; fetchImpl?: FetchLike; timeoutMs?: number } = {},
): Promise<EarningsSourceResult> {
  const fetchedAt = new Date().toISOString();
  const doFetch = opts.fetchImpl ?? ((u, i) => fetch(u, i));
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), opts.timeoutMs ?? 15000);
  try {
    const init: RequestInit = source.method === 'POST'
      ? { method: 'POST', signal: ctl.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ keyword: (opts.keyword ?? '').slice(0, 80), rows: 12, oppStatuses: 'posted' }) }
      : { method: 'GET', signal: ctl.signal, headers: { Accept: 'application/json' } };
    const res = await doFetch(source.endpoint, init);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = source.format === 'RSS' ? await res.text() : await res.json();
    const { listings, reportedTotal } = PARSERS[source.id](payload);
    return {
      sourceId: source.id, listings, reportedTotal, fetchedAt,
      state: listings.length > 0 ? 'LIVE' : 'NO_DATA',
    };
  } catch (e) {
    return {
      sourceId: source.id, listings: [], reportedTotal: null, fetchedAt,
      state: 'ERROR', error: e instanceof Error ? e.message : 'fetch failed',
    };
  } finally { clearTimeout(timer); }
}

/** All wired sources in parallel; one failure never hides others. */
export async function fetchAllEarningsListings(
  opts: { keyword?: string; fetchImpl?: FetchLike } = {},
): Promise<EarningsSourceResult[]> {
  return Promise.all(EARNINGS_LIVE_SOURCES.map((src) => fetchEarningsSource(src, opts)));
}

export function earningsLiveHonestyViolations(): string[] {
  const bad: string[] = [];
  const sample = [
    ...parseRemotive({ 'job-count': 1, jobs: [{ id: '1', title: 'T', company_name: 'C', url: 'https://remotive.com/x', candidate_required_location: 'Worldwide', salary: '' }] }).listings,
    ...parseRemoteOk([{ legal: 'terms' }, { id: '2', position: 'P', company: 'C', url: 'https://remoteok.com/x', location: 'US Only', salary_min: 0, salary_max: 0 }]).listings,
    ...parseGrantsGov({ data: { hitCount: 1, oppHits: [{ id: '9', title: 'G', agency: 'A', oppStatus: 'posted' }] } }).listings,
  ];
  if (sample.length !== 3) bad.push('sample-parse-count');
  for (const l of sample) {
    if (l.pinEligible !== false) bad.push('listing-pin-eligible');
    if ('lat' in l || 'lon' in l) bad.push('listing-carries-coordinates');
    if (l.truthState !== 'UNVERIFIED') bad.push('listing-not-unverified');
  }
  if (sample[0]?.payLabel !== null) bad.push('empty-pay-not-unknown');
  if (sample[1]?.payLabel !== null) bad.push('zero-pay-not-unknown');
  if (sample[2]?.eligibilityState !== 'UNKNOWN') bad.push('grant-eligibility-inferred');
  const wired = new Set(EARNINGS_LIVE_SOURCES.map((x) => x.id));
  if (wired.size !== 8) bad.push('wired-source-count');
  if (!EARNINGS_NOT_CONNECTED.some((x) => /TaskRabbit/.test(x.label))) bad.push('gig-marketplace-not-listed');
  if (!EARNINGS_NOT_CONNECTED.some((x) => /Airbnb/.test(x.label))) bad.push('rental-marketplace-not-listed');
  return bad;
}

/* --- Depth wave (2026-12-13): listing triage + record bridge.
 * Pure derivation over already-fetched listings: dedupe, filter,
 * sort, census. No new source is claimed, nothing is scraped,
 * pay stays source-stated-or-UNKNOWN, and a listing still never
 * pins — recording one writes provenance only, no location. --- */

const normKey = (v: string): string =>
  v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export interface DedupedListings {
  listings: EarningsListing[];
  duplicatesRemoved: number;
}

/** Same listing republished across boards collapses on exact URL
 *  or identical normalized title+organization. First occurrence
 *  (source order as fetched) wins; nothing is merged or enriched
 *  from the duplicate — pay/eligibility stay as first stated. */
export function dedupeListings(listings: EarningsListing[]): DedupedListings {
  const seenUrl = new Set<string>();
  const seenTitleOrg = new Set<string>();
  const out: EarningsListing[] = [];
  for (const l of listings) {
    const urlKey = l.url.replace(/\/+$/, '').toLowerCase();
    const titleOrgKey = `${normKey(l.title)}|${normKey(l.organization)}`;
    if (seenUrl.has(urlKey) || (normKey(l.title) && seenTitleOrg.has(titleOrgKey))) continue;
    seenUrl.add(urlKey);
    if (normKey(l.title)) seenTitleOrg.add(titleOrgKey);
    out.push(l);
  }
  return { listings: out, duplicatesRemoved: listings.length - out.length };
}

export type EarningsListingSort = 'SOURCE_ORDER' | 'NEWEST' | 'CLOSING_SOON' | 'TITLE';

export interface EarningsListingFilter {
  query?: string;
  kind?: 'ALL' | 'JOB' | 'GRANT';
  pay?: 'ALL' | 'STATED' | 'UNKNOWN';
  eligibility?: 'ALL' | 'SOURCE_STATED' | 'UNKNOWN';
  sourceId?: EarningsSourceId | 'ALL';
  /** Only listings whose source-stated close date falls within
   *  this many days from `now`. No close date = excluded, never
   *  treated as closing soon or as open-ended. */
  closingWithinDays?: number;
  now?: Date;
}

const dateMs = (v: string | null): number | null => {
  if (!v) return null;
  const ms = Date.parse(v);
  return Number.isFinite(ms) ? ms : null;
};

export function filterListings(
  listings: EarningsListing[],
  filter: EarningsListingFilter = {},
): EarningsListing[] {
  const tokens = (filter.query ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const nowMs = (filter.now ?? new Date()).getTime();
  return listings.filter((l) => {
    if (filter.kind && filter.kind !== 'ALL' && l.kind !== filter.kind) return false;
    if (filter.pay === 'STATED' && l.payLabel === null) return false;
    if (filter.pay === 'UNKNOWN' && l.payLabel !== null) return false;
    if (filter.eligibility && filter.eligibility !== 'ALL' &&
        l.eligibilityState !== filter.eligibility) return false;
    if (filter.sourceId && filter.sourceId !== 'ALL' && l.sourceId !== filter.sourceId) return false;
    if (filter.closingWithinDays !== undefined) {
      const close = dateMs(l.closeDate);
      if (close === null) return false;
      const days = (close - nowMs) / 86_400_000;
      if (days < 0 || days > filter.closingWithinDays) return false;
    }
    if (tokens.length > 0) {
      const hay = `${l.title} ${l.organization} ${l.eligibilityLabel} ${l.tags.join(' ')}`.toLowerCase();
      if (!tokens.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
}

/** Undated listings sort last in date orders — an unknown date is
 *  never treated as new, old, or closing. Stable otherwise. */
export function sortListings(
  listings: EarningsListing[],
  sort: EarningsListingSort,
): EarningsListing[] {
  const out = [...listings];
  if (sort === 'TITLE') {
    out.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  } else if (sort === 'NEWEST' || sort === 'CLOSING_SOON') {
    const key = (l: EarningsListing) => dateMs(sort === 'NEWEST' ? l.postedAt : l.closeDate);
    out.sort((a, b) => {
      const ka = key(a);
      const kb = key(b);
      if (ka === null && kb === null) return a.title.localeCompare(b.title);
      if (ka === null) return 1;
      if (kb === null) return -1;
      return sort === 'NEWEST' ? kb - ka : ka - kb;
    });
  }
  return out;
}

export interface EarningsListingCensus {
  total: number;
  duplicatesRemoved: number;
  jobs: number;
  grants: number;
  payStated: number;
  payUnknown: number;
  eligibilityStated: number;
  eligibilityUnknown: number;
  withCloseDate: number;
  closingWithin14Days: number;
  bySource: Record<string, number>;
}

/** Measured counts only — no score, no earnings estimate. Pay
 *  UNKNOWN is counted as unknown, never as zero pay. */
export function listingCensus(
  results: EarningsSourceResult[],
  now = new Date(),
): EarningsListingCensus {
  const raw = results.flatMap((r) => r.listings);
  const { listings, duplicatesRemoved } = dedupeListings(raw);
  const bySource: Record<string, number> = {};
  for (const l of listings) bySource[l.sourceLabel] = (bySource[l.sourceLabel] ?? 0) + 1;
  return {
    total: listings.length,
    duplicatesRemoved,
    jobs: listings.filter((l) => l.kind === 'JOB').length,
    grants: listings.filter((l) => l.kind === 'GRANT').length,
    payStated: listings.filter((l) => l.payLabel !== null).length,
    payUnknown: listings.filter((l) => l.payLabel === null).length,
    eligibilityStated: listings.filter((l) => l.eligibilityState === 'SOURCE_STATED').length,
    eligibilityUnknown: listings.filter((l) => l.eligibilityState === 'UNKNOWN').length,
    withCloseDate: listings.filter((l) => dateMs(l.closeDate) !== null).length,
    closingWithin14Days: filterListings(listings, { closingWithinDays: 14, now }).length,
    bySource,
  };
}

/** Bridge a fetched listing into the recorded-opportunity store.
 *  The category is the owner's choice — a job listing is not
 *  auto-labelled freelance/gig and a grant fits no Earnings lane
 *  by default. Location fields are never produced: eligibility
 *  geography is not a place the opportunity resides (D4), so the
 *  recorded opportunity cannot pin from a listing. Pay is carried
 *  as provenance text only (source-stated or UNKNOWN). */
export function listingToRecordInput(
  listing: EarningsListing,
  category: string,
): { category: string; title: string; source: string } {
  return {
    category,
    title: `${listing.title} — ${listing.organization}`.slice(0, 200),
    source:
      `${listing.sourceLabel} listing ${listing.url} · ${listing.kind} · ` +
      `eligibility: ${listing.eligibilityLabel} · ` +
      `pay: ${listing.payLabel ?? 'UNKNOWN (not stated by source)'} · ` +
      'fetched keyless listing, UNVERIFIED, no map pin (D4)',
  };
}

export function earningsTriageHonestyViolations(): string[] {
  const bad: string[] = [];
  const mk = (p: Partial<EarningsListing>): EarningsListing => ({
    id: 'x', sourceId: 'remotive', sourceLabel: 'Remotive', kind: 'JOB',
    title: 'Role', organization: 'Org', url: 'https://example.com/1',
    eligibilityLabel: 'Worldwide', eligibilityState: 'SOURCE_STATED',
    payLabel: null, postedAt: null, closeDate: null, tags: [],
    truthState: 'UNVERIFIED', pinEligible: false, ...p,
  });
  const dup = dedupeListings([
    mk({ id: 'a' }),
    mk({ id: 'b', url: 'https://other.example/2' }),
    mk({ id: 'c', title: 'Other', url: 'https://example.com/1/' }),
  ]);
  if (dup.listings.length !== 1 || dup.duplicatesRemoved !== 2) bad.push('dedupe-failed');
  const sorted = sortListings(
    [mk({ id: 'undated' }), mk({ id: 'dated', postedAt: '2026-12-01' })],
    'NEWEST',
  );
  if (sorted[0]?.id !== 'dated') bad.push('undated-not-last-in-newest');
  const closing = filterListings(
    [mk({ id: 'soon', closeDate: '2026-12-20' }), mk({ id: 'nodate' })],
    { closingWithinDays: 14, now: new Date('2026-12-13T00:00:00Z') },
  );
  if (closing.length !== 1 || closing[0]?.id !== 'soon') bad.push('closing-filter-invents-date');
  const input = listingToRecordInput(mk({}), 'Freelance Opportunities');
  if ('lat' in input || 'lon' in input || 'placeLabel' in input) {
    bad.push('record-input-carries-location');
  }
  if (!/UNKNOWN/.test(input.source) || !/UNVERIFIED/.test(input.source)) {
    bad.push('record-input-provenance-incomplete');
  }
  const census = listingCensus([]);
  if (census.total !== 0 || census.payUnknown !== 0) bad.push('empty-census-not-zero');
  return bad;
}
