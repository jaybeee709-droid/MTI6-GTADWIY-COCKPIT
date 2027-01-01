/* REPLAY 2027-01-01 onto c27e294: 15 leg designs absent from c27 census (207 actions/140 families); reconcile action names before wiring, no parallel registry. */
/* K gateway handlers (Bot16/30, 2026-12-30): handler DESIGN
 * for 15 keyless legs across 14 named providers —
 * WorldBank / UNESCO / WHO / CDC / GDELT / Panoramax /
 * Overture / Copernicus / Digitraffic / Wikivoyage /
 * CelesTrak / DexScreener / GeckoTerminal / RSS. RSS is two
 * legs (rss.feed allowlisted fetch-spec + rss.parse pure
 * XML normalizer), which is how 14 providers make 15 legs.
 *
 * Design only: this module builds validated upstream request
 * specs and normalizes already-fetched payloads. It performs
 * NO fetch, reads no env/key, and wires no route. A future
 * Netlify proxy leg executes a spec server-side; the browser
 * never calls an upstream directly through this contract.
 *
 * Honesty: every leg is CONFIGURED_UNTESTED. Nothing here is
 * LIVE, CONNECTION_TESTED, or STAR-routing authorized; each
 * leg carries the dated probe still owed. Absent data is
 * NO_DATA, never zero, never fabricated. Read/quote only —
 * execution DISABLED on every leg (DEX legs observe prices;
 * they never swap, sign, or route an order).
 *
 * Fail-closed guards: params are allowlist/regex validated
 * and clamped; CDC datasets and RSS feeds must be named in a
 * caller-supplied allowlist (default empty = denied), so no
 * arbitrary Socrata dataset or feed URL (SSRF) can pass.
 * 429 is a hard stop: no retry, no fallback hop, no evasion. */

export type KAccessMode = 'READ_ONLY' | 'QUOTE_ONLY';
export type KLegState = 'CONFIGURED_UNTESTED';
export type KResultState = 'OK' | 'NO_DATA' | 'UPSTREAM_ERROR';

export interface KHandlerSpec {
  /** Gateway action name, e.g. 'worldbank.indicator'. */
  action: string;
  provider: string;
  family: string;
  /** Exact upstream host the proxy may contact for this leg. */
  upstreamHost: string;
  method: 'GET' | 'POST' | 'NONE'; // NONE = pure local leg
  auth: 'KEYLESS';
  accessMode: KAccessMode;
  state: KLegState;
  execution: 'DISABLED';
  /** Accepted params, each validated/clamped in buildKRequest. */
  params: string[];
  maxRows: number;
  cacheTtlSec: number;
  timeoutMs: number;
  /** Self-imposed guard, far below any published free limit. */
  rateGuardPerMin: number;
  attribution: string;
  licence: string;
  /** Fallback chain; always ends in honest NO_DATA. */
  fallback: string[];
  probeOwed: string;
  truth: string;
}

export interface KRequestSpec {
  action: string;
  method: 'GET' | 'POST';
  url: string;
  headers: Record<string, string>;
  body?: string;
  timeoutMs: number;
  cacheTtlSec: number;
}

export type KBuildResult =
  | { ok: true; request: KRequestSpec }
  | { ok: false; error: 'UNKNOWN_ACTION' | 'BAD_PARAMS'
      | 'NOT_ALLOWLISTED'; detail: string };

export interface KNormalized {
  action: string;
  state: KResultState;
  rows: unknown[];
  rowCount: number;
  truncated: boolean;
}

const UA = 'MTI6-gateway/1.0 (keyless read-only; contact via app)';
const PROBE = 'Dated Deploy Preview probe owed before any '
  + 'CONNECTION_TESTED claim; until then CONFIGURED_UNTESTED';

type Row = Omit<KHandlerSpec, 'auth' | 'state' | 'execution'
  | 'probeOwed'> & { probeOwed?: string };
const L = (r: Row): KHandlerSpec => ({
  ...r, auth: 'KEYLESS', state: 'CONFIGURED_UNTESTED',
  execution: 'DISABLED', probeOwed: r.probeOwed ?? PROBE,
});

export const K_GATEWAY_HANDLERS: KHandlerSpec[] = [
  L({ action: 'worldbank.indicator', provider: 'World Bank',
    family: 'global-indicators', upstreamHost: 'api.worldbank.org',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['country', 'indicator', 'perPage'],
    maxRows: 100, cacheTtlSec: 86400, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'World Bank Open Data',
    licence: 'CC BY 4.0 (most indicators); per-indicator terms apply',
    fallback: ['UNESCO UIS leg (education only)', 'NO_DATA'],
    truth: 'Annual series lag years; null value = not reported, never 0' }),
  L({ action: 'unesco.indicator', provider: 'UNESCO UIS',
    family: 'education-stats', upstreamHost: 'api.uis.unesco.org',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['indicator', 'geoUnit'],
    maxRows: 100, cacheTtlSec: 86400, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'UNESCO Institute for Statistics',
    licence: 'UIS terms; attribution required, verify at probe',
    fallback: ['World Bank leg (overlapping series)', 'NO_DATA'],
    probeOwed: `${PROBE}; verify public data path shape on probe`,
    truth: 'Missing geoUnit/indicator rows are NO_DATA, not zero enrolment' }),
  L({ action: 'who.indicator', provider: 'WHO GHO',
    family: 'health-stats', upstreamHost: 'ghoapi.azureedge.net',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['indicator', 'country'],
    maxRows: 100, cacheTtlSec: 86400, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'World Health Organization, Global Health Observatory',
    licence: 'WHO data terms; attribution required',
    fallback: ['CDC leg (US only, different data)', 'NO_DATA'],
    truth: 'Estimates with uncertainty ranges; never medical advice' }),
  L({ action: 'cdc.dataset', provider: 'CDC Socrata',
    family: 'health-stats', upstreamHost: 'data.cdc.gov',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['dataset', 'limit', 'allowlist'],
    maxRows: 100, cacheTtlSec: 3600, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'Centers for Disease Control and Prevention',
    licence: 'Per-dataset terms/methodology; recorded per allowlist entry',
    fallback: ['NO_DATA'],
    probeOwed: `${PROBE}; name+verify each allowlisted dataset first`,
    truth: 'Anonymous SODA; suppressed cells stay absent, never imputed' }),
  L({ action: 'gdelt.articles', provider: 'GDELT',
    family: 'news-signals', upstreamHost: 'api.gdeltproject.org',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['query', 'maxRecords'],
    maxRows: 50, cacheTtlSec: 900, timeoutMs: 8000,
    rateGuardPerMin: 6,
    attribution: 'GDELT Project + each article publisher',
    licence: 'GDELT terms; article rights stay with publishers',
    fallback: ['RSS legs (allowlisted feeds)', 'NO_DATA'],
    truth: 'Machine-indexed mentions, not verified facts or sentiment truth' }),
  L({ action: 'panoramax.search', provider: 'Panoramax',
    family: 'street-imagery', upstreamHost: 'api.panoramax.xyz',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['bbox', 'limit'],
    maxRows: 50, cacheTtlSec: 3600, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'Panoramax contributors (per picture)',
    licence: 'Per-picture licence as reported; null = UNKNOWN',
    fallback: ['NO_DATA imagery rows'],
    truth: 'Crowdsourced coverage is patchy; empty bbox = no pictures, '
      + 'not proof a place looks any particular way' }),
  L({ action: 'overture.catalog', provider: 'Overture Maps',
    family: 'map-data', upstreamHost: 'stac.overturemaps.org',
    method: 'GET', accessMode: 'READ_ONLY',
    params: [],
    maxRows: 100, cacheTtlSec: 86400, timeoutMs: 8000,
    rateGuardPerMin: 4,
    attribution: 'Overture Maps Foundation + source contributors',
    licence: 'Per-theme (ODbL/CDLA etc.); catalog names the licence',
    fallback: ['NO_DATA catalog rows'],
    truth: 'Catalog discovery only; bulk GeoParquet themes are a '
      + 'server batch job, never gateway-fetched whole' }),
  L({ action: 'copernicus.stac', provider: 'Copernicus Data Space',
    family: 'earth-observation',
    upstreamHost: 'stac.dataspace.copernicus.eu',
    method: 'POST', accessMode: 'READ_ONLY',
    params: ['collection', 'bbox', 'limit'],
    maxRows: 50, cacheTtlSec: 3600, timeoutMs: 10000,
    rateGuardPerMin: 6,
    attribution: 'Copernicus / ESA / EU (per collection)',
    licence: 'Copernicus free/open data terms; attribution required',
    fallback: ['NO_DATA scene rows'],
    truth: 'Scene metadata only, no imagery bytes; a scene existing '
      + 'is not a live view and cloud cover may hide the ground' }),
  L({ action: 'digitraffic.trains', provider: 'Digitraffic (FI)',
    family: 'transport', upstreamHost: 'rata.digitraffic.fi',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['station'],
    maxRows: 100, cacheTtlSec: 60, timeoutMs: 8000,
    rateGuardPerMin: 20,
    attribution: 'Fintraffic / Digitraffic, CC BY 4.0',
    licence: 'CC BY 4.0; Digitraffic-User header required upstream',
    fallback: ['NO_DATA train rows'],
    truth: 'Finland rail only; empty = no trains listed, not a delay claim' }),
  L({ action: 'wikivoyage.search', provider: 'Wikivoyage',
    family: 'travel-knowledge', upstreamHost: 'en.wikivoyage.org',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['query', 'limit'],
    maxRows: 20, cacheTtlSec: 3600, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'Wikivoyage contributors',
    licence: 'CC BY-SA 3.0; share-alike on reuse',
    fallback: ['NO_DATA guide rows'],
    truth: 'Community travel guides; prices/hours may be stale' }),
  L({ action: 'celestrak.group', provider: 'CelesTrak',
    family: 'orbital', upstreamHost: 'celestrak.org',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['group'],
    maxRows: 100, cacheTtlSec: 7200, timeoutMs: 8000,
    rateGuardPerMin: 4,
    attribution: 'CelesTrak / NORAD GP data',
    licence: 'Free with attribution; do not hammer (guard 4/min)',
    fallback: ['NO_DATA orbital rows'],
    truth: 'GP elements epoch-dated; position needs propagation, '
      + 'elements alone are not a live location' }),
  L({ action: 'dexscreener.search', provider: 'DexScreener',
    family: 'dex-observation', upstreamHost: 'api.dexscreener.com',
    method: 'GET', accessMode: 'QUOTE_ONLY',
    params: ['query'],
    maxRows: 30, cacheTtlSec: 60, timeoutMs: 8000,
    rateGuardPerMin: 20,
    attribution: 'DexScreener',
    licence: 'DexScreener API terms; observation only',
    fallback: ['GeckoTerminal leg', 'NO_DATA pair rows'],
    truth: 'Thin/manipulable pools exist; a quoted price is an '
      + 'observation, never an instruction to transact' }),
  L({ action: 'geckoterminal.trending', provider: 'GeckoTerminal',
    family: 'dex-observation', upstreamHost: 'api.geckoterminal.com',
    method: 'GET', accessMode: 'QUOTE_ONLY',
    params: ['network'],
    maxRows: 20, cacheTtlSec: 60, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'GeckoTerminal / CoinGecko',
    licence: 'GeckoTerminal API terms; observation only',
    fallback: ['DexScreener leg', 'NO_DATA pool rows'],
    truth: 'Trending = activity ranking, not quality or safety' }),
  L({ action: 'rss.feed', provider: 'RSS (allowlisted)',
    family: 'news-signals', upstreamHost: '(allowlist host only)',
    method: 'GET', accessMode: 'READ_ONLY',
    params: ['feedId', 'allowlist'],
    maxRows: 50, cacheTtlSec: 900, timeoutMs: 8000,
    rateGuardPerMin: 10,
    attribution: 'Each feed publisher',
    licence: 'Per-publisher; headlines/links only, no full-text scrape',
    fallback: ['GDELT leg', 'NO_DATA headline rows'],
    truth: 'Feed id must resolve through the allowlist; arbitrary '
      + 'URLs are denied (SSRF), redirects re-checked by the proxy' }),
  L({ action: 'rss.parse', provider: 'RSS (parser)',
    family: 'news-signals', upstreamHost: '(none — pure local)',
    method: 'NONE', accessMode: 'READ_ONLY',
    params: ['xml'],
    maxRows: 50, cacheTtlSec: 0, timeoutMs: 0,
    rateGuardPerMin: 0,
    attribution: 'Each feed publisher',
    licence: 'Per-publisher; headlines/links only',
    fallback: ['NO_DATA headline rows'],
    truth: 'Pure XML->items normalizer for rss.feed bytes; strips '
      + 'markup, decodes entities, never executes feed content' }),
];

export const K_GATEWAY_COUNT = K_GATEWAY_HANDLERS.length;
export const kHandlerByAction = (action: string) =>
  K_GATEWAY_HANDLERS.find((h) => h.action === action) ?? null;

/* ---------- param guards ---------- */
const bad = (detail: string): KBuildResult =>
  ({ ok: false, error: 'BAD_PARAMS', detail });
const denied = (detail: string): KBuildResult =>
  ({ ok: false, error: 'NOT_ALLOWLISTED', detail });
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const clampInt = (v: unknown, lo: number, hi: number, dflt: number) => {
  const n = typeof v === 'number' ? Math.trunc(v) : Number.NaN;
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};
/** bbox = [west, south, east, north] finite, ordered, on Earth. */
const bbox = (v: unknown): number[] | null => {
  if (!Array.isArray(v) || v.length !== 4) return null;
  const b = v.map(Number);
  if (b.some((n) => !Number.isFinite(n))) return null;
  const [w, s, e, n] = b;
  if (w < -180 || e > 180 || s < -90 || n > 90 || w >= e || s >= n)
    return null;
  return b;
};
const query = (v: unknown, max = 120) => {
  const q = str(v);
  return q.length >= 2 && q.length <= max && !/[<>\n\r]/.test(q)
    ? q : null;
};

export interface KRssFeed { id: string; url: string; publisher: string }

/** Build the validated upstream request spec for a leg.
 *  Pure: no fetch. `allowlist` entries are registry-owned —
 *  CDC dataset ids (string[]) / RSS feeds (KRssFeed[]). */
export function buildKRequest(
  action: string,
  params: Record<string, unknown> = {},
): KBuildResult {
  const spec = kHandlerByAction(action);
  if (!spec) return { ok: false, error: 'UNKNOWN_ACTION',
    detail: `no K leg named ${action}` };
  const headers: Record<string, string> = {
    'User-Agent': UA, Accept: 'application/json',
  };
  const get = (url: string): KBuildResult => ({ ok: true, request: {
    action, method: 'GET', url, headers,
    timeoutMs: spec.timeoutMs, cacheTtlSec: spec.cacheTtlSec } });
  const enc = encodeURIComponent;

  switch (action) {
    case 'worldbank.indicator': {
      const c = str(params.country).toUpperCase();
      const i = str(params.indicator).toUpperCase();
      if (!/^[A-Z]{2,3}$/.test(c)) return bad('country ISO2/3');
      if (!/^[A-Z0-9.]{3,40}$/.test(i)) return bad('indicator code');
      const per = clampInt(params.perPage, 1, spec.maxRows, 20);
      return get(`https://api.worldbank.org/v2/country/${c}`
        + `/indicator/${i}?format=json&per_page=${per}`);
    }
    case 'unesco.indicator': {
      const i = str(params.indicator).toUpperCase();
      const g = str(params.geoUnit).toUpperCase();
      if (!/^[A-Z0-9._-]{2,40}$/.test(i)) return bad('indicator code');
      if (g && !/^[A-Z]{2,3}$/.test(g)) return bad('geoUnit ISO');
      return get('https://api.uis.unesco.org/api/public/data/indicators'
        + `?indicator=${enc(i)}${g ? `&geoUnit=${g}` : ''}`);
    }
    case 'who.indicator': {
      const i = str(params.indicator).toUpperCase();
      const c = str(params.country).toUpperCase();
      if (!/^[A-Z0-9_]{3,60}$/.test(i)) return bad('indicator code');
      if (c && !/^[A-Z]{3}$/.test(c)) return bad('country ISO3');
      const filter = c
        ? `?$filter=${enc(`SpatialDimension eq '${c}'`)}` : '';
      return get(`https://ghoapi.azureedge.net/api/${i}${filter}`);
    }
    case 'cdc.dataset': {
      const d = str(params.dataset).toLowerCase();
      const allow = Array.isArray(params.allowlist)
        ? params.allowlist.map((x) => str(x).toLowerCase()) : [];
      if (!/^[a-z0-9]{4}-[a-z0-9]{4}$/.test(d))
        return bad('dataset id shape xxxx-xxxx');
      if (!allow.includes(d))
        return denied(`CDC dataset ${d} not in registry allowlist`);
      const limit = clampInt(params.limit, 1, spec.maxRows, 20);
      return get(`https://data.cdc.gov/resource/${d}.json`
        + `?$limit=${limit}`);
    }
    case 'gdelt.articles': {
      const q = query(params.query);
      if (!q) return bad('query 2-120 chars, no markup');
      const max = clampInt(params.maxRecords, 1, spec.maxRows, 10);
      return get('https://api.gdeltproject.org/api/v2/doc/doc'
        + `?query=${enc(q)}&mode=artlist&maxrecords=${max}&format=json`);
    }
    case 'panoramax.search': {
      const b = bbox(params.bbox);
      if (!b) return bad('bbox [w,s,e,n] ordered, on Earth');
      const limit = clampInt(params.limit, 1, spec.maxRows, 20);
      return get('https://api.panoramax.xyz/api/search'
        + `?bbox=${b.join(',')}&limit=${limit}`);
    }
    case 'overture.catalog':
      return get('https://stac.overturemaps.org/catalog.json');
    case 'copernicus.stac': {
      const col = str(params.collection).toLowerCase();
      const b = bbox(params.bbox);
      if (!/^[a-z0-9-]{3,60}$/.test(col)) return bad('collection id');
      if (!b) return bad('bbox [w,s,e,n] ordered, on Earth');
      const limit = clampInt(params.limit, 1, spec.maxRows, 10);
      return { ok: true, request: { action, method: 'POST',
        url: 'https://stac.dataspace.copernicus.eu/v1/search',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ collections: [col], bbox: b, limit }),
        timeoutMs: spec.timeoutMs, cacheTtlSec: spec.cacheTtlSec } };
    }
    case 'digitraffic.trains': {
      const s = str(params.station).toUpperCase();
      if (!/^[A-ZÅÄÖ]{2,6}$/.test(s)) return bad('station code');
      headers['Digitraffic-User'] = 'MTI6-gateway';
      return get('https://rata.digitraffic.fi/api/v1/live-trains'
        + `/station/${enc(s)}`);
    }
    case 'wikivoyage.search': {
      const q = query(params.query);
      if (!q) return bad('query 2-120 chars, no markup');
      const limit = clampInt(params.limit, 1, spec.maxRows, 10);
      return get('https://en.wikivoyage.org/w/api.php?action=query'
        + `&list=search&srsearch=${enc(q)}&srlimit=${limit}&format=json`);
    }
    case 'celestrak.group': {
      const g = str(params.group).toLowerCase();
      if (!/^[a-z0-9-]{2,30}$/.test(g)) return bad('group name');
      return get('https://celestrak.org/NORAD/elements/gp.php'
        + `?GROUP=${enc(g)}&FORMAT=json`);
    }
    case 'dexscreener.search': {
      const q = query(params.query, 64);
      if (!q) return bad('query 2-64 chars, no markup');
      return get('https://api.dexscreener.com/latest/dex/search'
        + `?q=${enc(q)}`);
    }
    case 'geckoterminal.trending': {
      const n = str(params.network).toLowerCase();
      if (!/^[a-z0-9-]{2,30}$/.test(n)) return bad('network id');
      return get('https://api.geckoterminal.com/api/v2/networks/'
        + `${enc(n)}/trending_pools?page=1`);
    }
    case 'rss.feed': {
      const id = str(params.feedId);
      const feeds = (Array.isArray(params.allowlist)
        ? params.allowlist : []) as KRssFeed[];
      const feed = feeds.find((f) => f && f.id === id);
      if (!feed) return denied(`RSS feed ${id || '(none)'} not allowlisted`);
      let u: URL;
      try { u = new URL(feed.url); } catch { return bad('feed url'); }
      if (u.protocol !== 'https:' || u.username || u.password
        || /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/
          .test(u.hostname))
        return denied('feed url must be public https, no credentials');
      headers.Accept = 'application/rss+xml, application/atom+xml, text/xml';
      return get(u.toString());
    }
    case 'rss.parse':
      return bad('rss.parse is local: call parseRssItems(xml), no request');
    default:
      return { ok: false, error: 'UNKNOWN_ACTION', detail: action };
  }
}

/* ---------- normalization (payload already fetched) ---------- */
const asArray = (v: unknown): unknown[] | null =>
  Array.isArray(v) ? v : null;
const field = (v: unknown, k: string): unknown =>
  v && typeof v === 'object' ? (v as Record<string, unknown>)[k]
    : undefined;

/** Row array per leg shape; null = shape unrecognized. */
function extractRows(action: string, payload: unknown): unknown[] | null {
  switch (action) {
    case 'worldbank.indicator': { // [meta, rows|null]
      const tuple = asArray(payload);
      return tuple ? asArray(tuple[1]) ?? [] : null;
    }
    case 'unesco.indicator':
      return asArray(payload) ?? asArray(field(payload, 'records'))
        ?? asArray(field(payload, 'results'));
    case 'who.indicator': return asArray(field(payload, 'value'));
    case 'cdc.dataset': case 'digitraffic.trains':
    case 'celestrak.group': return asArray(payload);
    case 'gdelt.articles': return asArray(field(payload, 'articles'));
    case 'panoramax.search': case 'copernicus.stac':
      return asArray(field(payload, 'features'));
    case 'overture.catalog': return asArray(field(payload, 'links'));
    case 'wikivoyage.search':
      return asArray(field(field(payload, 'query'), 'search'));
    case 'dexscreener.search':
      return asArray(field(payload, 'pairs')) ?? [];
    case 'geckoterminal.trending':
      return asArray(field(payload, 'data'));
    default: return null;
  }
}

/** Normalize a fetched payload. Rows pass through untouched
 *  (nulls preserved), capped at maxRows. Empty = NO_DATA;
 *  unrecognized shape = UPSTREAM_ERROR, never invented rows. */
export function normalizeKResponse(
  action: string, payload: unknown,
): KNormalized {
  const spec = kHandlerByAction(action);
  if (!spec || action === 'rss.feed' || action === 'rss.parse')
    return { action, state: 'UPSTREAM_ERROR', rows: [],
      rowCount: 0, truncated: false };
  const rows = extractRows(action, payload);
  if (rows === null)
    return { action, state: 'UPSTREAM_ERROR', rows: [],
      rowCount: 0, truncated: false };
  const capped = rows.slice(0, spec.maxRows);
  return { action, state: capped.length ? 'OK' : 'NO_DATA',
    rows: capped, rowCount: capped.length,
    truncated: rows.length > capped.length };
}

/* ---------- RSS parser leg ---------- */
export interface KRssItem {
  title: string; link: string | null; published: string | null;
}
const decodeEntities = (s: string) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&amp;/g, '&');
const cleanText = (s: string) => decodeEntities(
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const tagText = (block: string, tag: string): string | null => {
  const m = block.match(new RegExp(
    `<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
  return m ? cleanText(m[1]) || null : null;
};

/** Parse RSS 2.0 <item> / Atom <entry> blocks. Pure string
 *  work: no DOM, no script execution, items capped. */
export function parseRssItems(xml: unknown, maxItems = 50): KRssItem[] {
  if (typeof xml !== 'string' || !xml) return [];
  const cap = clampInt(maxItems, 1, 50, 50);
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) ?? [];
  const items: KRssItem[] = [];
  for (const block of blocks.slice(0, cap)) {
    const title = tagText(block, 'title');
    if (!title) continue;
    let link = tagText(block, 'link');
    if (!link) { // Atom: <link href="..."/>
      const m = block.match(/<link[^>]*href="([^"]+)"/i);
      link = m ? decodeEntities(m[1]) : null;
    }
    if (link && !/^https:\/\//i.test(link)) link = null;
    items.push({ title, link,
      published: tagText(block, 'pubDate')
        ?? tagText(block, 'published') ?? tagText(block, 'updated') });
  }
  return items;
}

/* ---------- upstream error mapping ---------- */
/** 429 = hard stop (no retry/hop). 404/410 = NO_DATA.
 *  Other 4xx = caller error surfaced as UPSTREAM_ERROR with
 *  retry=false; 5xx/network = UPSTREAM_ERROR, dated recheck. */
export function kUpstreamError(status: number): {
  state: KResultState; retry: false; hardStop: boolean; detail: string;
} {
  if (status === 429) return { state: 'UPSTREAM_ERROR', retry: false,
    hardStop: true, detail: '429 rate limited: hard stop, no retry, '
      + 'no fallback hop, no evasion account' };
  if (status === 404 || status === 410) return { state: 'NO_DATA',
    retry: false, hardStop: false,
    detail: `${status}: upstream has no such resource` };
  return { state: 'UPSTREAM_ERROR', retry: false, hardStop: false,
    detail: `upstream ${status}: NO_DATA rows, dated recheck only` };
}

export const K_CAN_EXECUTE = false as const;

/** Contract validator; clean catalog returns []. */
export function kGatewayProblems(
  legs: KHandlerSpec[] = K_GATEWAY_HANDLERS,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const h of legs) {
    if (seen.has(h.action)) problems.push(`duplicate ${h.action}`);
    seen.add(h.action);
    if (h.auth !== 'KEYLESS') problems.push(`${h.action} not keyless`);
    if (h.state !== 'CONFIGURED_UNTESTED')
      problems.push(`${h.action} promoted without dated probe`);
    if (h.execution !== 'DISABLED')
      problems.push(`${h.action} execution not DISABLED`);
    if (!h.attribution || !h.licence || !h.truth || !h.probeOwed)
      problems.push(`${h.action} missing attribution/licence/truth/probe`);
    if (h.fallback[h.fallback.length - 1] !== 'NO_DATA'
      && !/NO_DATA/.test(h.fallback[h.fallback.length - 1] ?? ''))
      problems.push(`${h.action} fallback must end in NO_DATA`);
    if (h.maxRows < 1 || h.maxRows > 100)
      problems.push(`${h.action} maxRows out of bounds`);
    if ((h.family === 'dex-observation') !== (h.accessMode === 'QUOTE_ONLY'))
      problems.push(`${h.action} DEX legs must be QUOTE_ONLY, others READ_ONLY`);
    if (/deepseek/i.test(h.action + h.provider))
      problems.push('deepseek excluded');
  }
  if (legs.length !== 15)
    problems.push(`expected 15 legs, got ${legs.length}`);
  return problems;
}

export const K_GATEWAY_COUNTS = {
  total: K_GATEWAY_HANDLERS.length,
  providers: new Set(K_GATEWAY_HANDLERS.map((h) => h.provider
    .replace(/ \(.*\)$/, ''))).size,
  readOnly: K_GATEWAY_HANDLERS
    .filter((h) => h.accessMode === 'READ_ONLY').length,
  quoteOnly: K_GATEWAY_HANDLERS
    .filter((h) => h.accessMode === 'QUOTE_ONLY').length,
  configuredUntested: K_GATEWAY_HANDLERS
    .filter((h) => h.state === 'CONFIGURED_UNTESTED').length,
  liveClaims: 0, starRoutingAuthorized: 0,
  execution: 'DISABLED' as const,
};
