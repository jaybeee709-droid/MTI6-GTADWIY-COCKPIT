/* Lane L method fetchers (Dec 30, 2026) — lawful keyless method
 * seams/fetchers that were MISSING as pure parsers/validators.
 * Base 5c00fee (Lane J method registry, 29 methods).
 *
 * Repo-first audit — already in, cited, NOT rebuilt:
 *  - SSE client + chunk parser: src/hooks-lane-a-sse.ts
 *    (SseClient, parseSseChunk, sseUrlProblems).
 *  - GTFS-RT protobuf wire inspection: src/guardian-keyless-world.ts
 *    inspectGtfsRt (entity count + header timestamp only).
 *  - HLS/still/live taxonomy: src/live-video.ts classifyLive
 *    (LIVE only playing or check <=60s; a still is a still).
 *  - GitHub repo SEARCH parser: src/live-data-tier11.ts
 *    parseGithubRepoSearch (single-repo metadata was missing).
 *  - RSS catalog (no parser): src/local-news.ts LOCAL_RSS_CATALOG.
 *  - GeoJSON ad-hoc reads (no validator): src/live-feeds-keyless.ts.
 *  - STAC registry rows (no parser): src/discovery-stac-registry.ts.
 *  - IndexedDB v3 read-only probe: src/hooks/useCockpitDb.ts.
 *  - Manual JSON preset import only: src/worlds/
 *    OtherWorlds-appearance.tsx (image/* + preset .json inputs).
 *
 * Built here, pure + fetch-injected (no network in this module,
 * none in tests): RSS/Atom, GeoJSON, OGC WMS/WMTS/WFS
 * capabilities + request builder, GTFS static bundle validator,
 * GTFS-RT JSON validator, STAC, HLS playlist, MJPEG boundary/
 * frame sniff, CSV (RFC 4180) / JSON dataset, GitHub repo
 * metadata, manual file import classifier, local record
 * envelope. RTSP/device/LAN: authorized-owner seam only,
 * NOT_CONNECTED — no connect function exists here.
 *
 * Honesty: a parser never mints LIVE. Freshness is an age label
 * against a declared window; UNKNOWN licence blocks display;
 * attribution is carried, never dropped. Execution DISABLED. */

export const METHOD_FETCHERS_EXECUTION = 'DISABLED' as const;
export const MAX_TEXT_BYTES = 5_000_000;

/* ---------------- shared guards: licence/attribution/freshness -- */
export type LicenceClass =
  | 'PUBLIC_DOMAIN' | 'OPEN_ATTRIBUTION' | 'OPEN_SHAREALIKE'
  | 'PROVIDER_TERMS' | 'OWNER_OWNED' | 'UNKNOWN';
export interface SourceDeclaration {
  licence: LicenceClass;
  attribution: string;          // shown wherever the data is shown
  sourceUrl?: string;
  maxAgeMs?: number;            // declared freshness window
}
export function sourceProblems(s: SourceDeclaration): string[] {
  const p: string[] = [];
  if (!s || typeof s !== 'object') return ['source-declaration-missing'];
  if (s.licence === 'UNKNOWN') p.push('licence-unknown-display-blocked');
  if (!s.attribution || !s.attribution.trim())
    p.push('attribution-missing');
  if (s.sourceUrl !== undefined && !/^https:\/\//.test(s.sourceUrl))
    p.push('source-url-not-https');
  if (s.maxAgeMs !== undefined && !(s.maxAgeMs > 0))
    p.push('max-age-not-positive');
  return p;
}
export type FreshnessLabel =
  | 'WITHIN_DECLARED_WINDOW' | 'STALE' | 'UNKNOWN_AGE';
/** Age label only — NEVER 'LIVE'. Live claims belong to measured
 * checks (src/live-video.ts), not to a parser. */
export function freshnessLabel(
  dataAtMs: number | null, maxAgeMs: number | undefined,
  nowMs: number,
): { label: FreshnessLabel; ageMs: number | null; words: string } {
  if (dataAtMs === null || !Number.isFinite(dataAtMs))
    return { label: 'UNKNOWN_AGE', ageMs: null,
      words: 'age UNKNOWN — not live, not zero' };
  const ageMs = Math.max(0, nowMs - dataAtMs);
  if (maxAgeMs !== undefined && ageMs > maxAgeMs)
    return { label: 'STALE', ageMs,
      words: `STALE — data ${Math.round(ageMs / 1000)}s old, `
        + 'past its declared window; not current conditions' };
  return { label: 'WITHIN_DECLARED_WINDOW', ageMs,
    words: `dated ${new Date(dataAtMs).toISOString()} `
      + `(${Math.round(ageMs / 1000)}s old) — within declared window, `
      + 'still not a LIVE claim' };
}

/* ---------------- injected keyless fetch (no network here) ----- */
export interface FetchResponseLike {
  status: number;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
}
export type FetchLike = (url: string, init: {
  method: 'GET'; headers: Record<string, string>;
}) => Promise<FetchResponseLike>;
export type FetchOutcome =
  | { state: 'OK'; text: string; contentType: string | null }
  | { state: 'HARD_STOP_429'; detail: string }
  | { state: 'REFUSED' | 'NO_DATA'; detail: string };
/** Keyless GET through an INJECTED fetch. Refuses non-HTTPS,
 * credentials-in-URL, and auth-shaped query params (keys never
 * ride in a URL from here); 429 is a hard stop, never retried. */
export async function fetchKeylessText(
  url: string, fetchFn: FetchLike,
  opts: { accept?: string; maxBytes?: number } = {},
): Promise<FetchOutcome> {
  let u: URL;
  try { u = new URL(url); } catch {
    return { state: 'REFUSED', detail: 'unparseable URL' };
  }
  if (u.protocol !== 'https:')
    return { state: 'REFUSED', detail: 'keyless fetch is HTTPS only' };
  if (u.username || u.password)
    return { state: 'REFUSED', detail: 'credentials in URL refused' };
  for (const k of u.searchParams.keys())
    if (/^(api[-_]?key|apikey|token|access[-_]?token|key|auth)$/i.test(k))
      return { state: 'REFUSED',
        detail: `key-shaped query param "${k}" refused — keyless only` };
  let res: FetchResponseLike;
  try {
    res = await fetchFn(u.toString(), { method: 'GET',
      headers: { accept: opts.accept ?? '*/*' } });
  } catch {
    return { state: 'NO_DATA', detail: 'fetch failed — NO_DATA' };
  }
  if (res.status === 429)
    return { state: 'HARD_STOP_429',
      detail: '429 — hard stop for this provider, no retry' };
  if (res.status < 200 || res.status >= 300)
    return { state: 'NO_DATA', detail: `HTTP ${res.status} — NO_DATA` };
  const text = await res.text();
  const cap = opts.maxBytes ?? MAX_TEXT_BYTES;
  if (text.length > cap)
    return { state: 'REFUSED',
      detail: `body ${text.length} chars over cap ${cap}` };
  return { state: 'OK', text,
    contentType: res.headers.get('content-type') };
}

/* ---------------- tiny XML helpers (no DOMParser; XXE-safe) ---- */
export function xmlProblems(xml: string): string[] {
  const p: string[] = [];
  if (typeof xml !== 'string' || !xml.trim()) p.push('empty-xml');
  else if (xml.length > MAX_TEXT_BYTES) p.push('xml-over-size-cap');
  if (/<!ENTITY/i.test(xml)) p.push('xml-entity-declaration-refused');
  if (/<!DOCTYPE[^>]*\[/i.test(xml)) p.push('xml-doctype-subset-refused');
  return p;
}
export function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g,
      (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&').trim();
}
/** CDATA content may contain literal tags — escape it first so
 * tag-stripping cannot eat it, then decodeXml restores it. */
function protectCdata(xml: string): string {
  return xml.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, inner) =>
    inner.replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;'));
}
/** Text of first <tag>…</tag>, namespace-prefix tolerant. */
export function xmlTagText(xml: string, tag: string): string | null {
  const re = new RegExp(
    `<(?:[\\w.-]+:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.-]+:)?${tag}>`);
  const m = protectCdata(xml).match(re);
  return m ? decodeXml(m[1].replace(/<[^>]+>/g, ' ')) : null;
}
export function xmlBlocks(xml: string, tag: string): string[] {
  const re = new RegExp(
    `<(?:[\\w.-]+:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.-]+:)?${tag}>`,
    'g');
  return [...xml.matchAll(re)].map((m) => m[1]);
}
export function xmlAttr(tagText: string, attr: string): string | null {
  const m = tagText.match(new RegExp(`${attr}\\s*=\\s*"([^"]*)"`))
    ?? tagText.match(new RegExp(`${attr}\\s*=\\s*'([^']*)'`));
  return m ? decodeXml(m[1]) : null;
}
const parseDateMs = (s: string | null): number | null => {
  if (!s) return null;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : null;
};

/* ---------------- RSS / Atom ----------------------------------- */
export interface FeedItem {
  title: string; link: string | null; guid: string | null;
  publishedAtMs: number | null; summary: string | null;
}
export interface ParsedFeed {
  kind: 'RSS' | 'ATOM' | 'UNKNOWN';
  title: string | null; items: FeedItem[]; problems: string[];
}
export function parseRssAtom(xml: string): ParsedFeed {
  const problems = xmlProblems(xml);
  if (problems.length)
    return { kind: 'UNKNOWN', title: null, items: [], problems };
  if (/<feed[\s>]/i.test(xml) && /atom/i.test(xml.slice(0, 2000))) {
    const items = xmlBlocks(xml, 'entry').map((e) => {
      const linkTag = e.match(/<link[^>]*>/i)?.[0] ?? '';
      return {
        title: xmlTagText(e, 'title') ?? '(untitled)',
        link: xmlAttr(linkTag, 'href'),
        guid: xmlTagText(e, 'id'),
        publishedAtMs: parseDateMs(
          xmlTagText(e, 'published') ?? xmlTagText(e, 'updated')),
        summary: xmlTagText(e, 'summary'),
      };
    });
    return { kind: 'ATOM',
      title: xmlTagText(xml.split(/<entry[\s>]/i)[0], 'title'),
      items, problems: items.length ? [] : ['atom-no-entries'] };
  }
  if (/<rss[\s>]|<channel[\s>]|<rdf:RDF/i.test(xml)) {
    const head = xml.split(/<item[\s>]/i)[0];
    const items = xmlBlocks(xml, 'item').map((e) => ({
      title: xmlTagText(e, 'title') ?? '(untitled)',
      link: xmlTagText(e, 'link'),
      guid: xmlTagText(e, 'guid'),
      publishedAtMs: parseDateMs(
        xmlTagText(e, 'pubDate') ?? xmlTagText(e, 'date')),
      summary: xmlTagText(e, 'description'),
    }));
    return { kind: 'RSS', title: xmlTagText(head, 'title'), items,
      problems: items.length ? [] : ['rss-no-items'] };
  }
  return { kind: 'UNKNOWN', title: null, items: [],
    problems: ['not-rss-or-atom'] };
}

/* ---------------- GeoJSON -------------------------------------- */
const GEOMETRY_TYPES = new Set(['Point', 'MultiPoint', 'LineString',
  'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection']);
export interface ParsedGeoJson {
  kind: 'FeatureCollection' | 'Feature' | 'Geometry' | 'UNKNOWN';
  featureCount: number; geometryTypes: string[];
  bbox: [number, number, number, number] | null; problems: string[];
}
function walkCoords(c: unknown, acc: number[][], p: string[]): void {
  if (!Array.isArray(c)) { p.push('coordinates-not-array'); return; }
  if (typeof c[0] === 'number') {
    const [lon, lat] = c as number[];
    if (!Number.isFinite(lon) || !Number.isFinite(lat)
      || lon < -180 || lon > 180 || lat < -90 || lat > 90)
      p.push('coordinate-out-of-range');
    else acc.push([lon, lat]);
    return;
  }
  for (const child of c) walkCoords(child, acc, p);
}
export function parseGeoJson(input: unknown): ParsedGeoJson {
  let doc: unknown = input;
  if (typeof input === 'string') {
    if (input.length > MAX_TEXT_BYTES)
      return { kind: 'UNKNOWN', featureCount: 0, geometryTypes: [],
        bbox: null, problems: ['geojson-over-size-cap'] };
    try { doc = JSON.parse(input); } catch {
      return { kind: 'UNKNOWN', featureCount: 0, geometryTypes: [],
        bbox: null, problems: ['geojson-not-json'] };
    }
  }
  const problems: string[] = [];
  const coords: number[][] = [];
  const types = new Set<string>();
  let featureCount = 0;
  const checkGeometry = (g: unknown): void => {
    if (g === null) return;               // null geometry is legal
    const geo = g as { type?: unknown; coordinates?: unknown;
      geometries?: unknown };
    if (typeof geo?.type !== 'string' || !GEOMETRY_TYPES.has(geo.type)) {
      problems.push('geometry-type-unknown'); return;
    }
    types.add(geo.type);
    if (geo.type === 'GeometryCollection') {
      if (Array.isArray(geo.geometries)) geo.geometries.forEach(checkGeometry);
      else problems.push('geometrycollection-without-geometries');
    } else walkCoords(geo.coordinates, coords, problems);
  };
  const d = doc as { type?: unknown; features?: unknown;
    geometry?: unknown };
  let kind: ParsedGeoJson['kind'] = 'UNKNOWN';
  if (d?.type === 'FeatureCollection') {
    kind = 'FeatureCollection';
    if (!Array.isArray(d.features)) problems.push('features-not-array');
    else {
      featureCount = d.features.length;
      for (const f of d.features as { type?: unknown; geometry?: unknown }[]) {
        if (f?.type !== 'Feature') problems.push('feature-type-wrong');
        checkGeometry(f?.geometry ?? null);
      }
    }
  } else if (d?.type === 'Feature') {
    kind = 'Feature'; featureCount = 1; checkGeometry(d.geometry ?? null);
  } else if (typeof d?.type === 'string' && GEOMETRY_TYPES.has(d.type)) {
    kind = 'Geometry'; checkGeometry(d);
  } else problems.push('geojson-type-unknown');
  let bbox: ParsedGeoJson['bbox'] = null;
  if (coords.length) {
    const lons = coords.map((c) => c[0]); const lats = coords.map((c) => c[1]);
    bbox = [Math.min(...lons), Math.min(...lats),
      Math.max(...lons), Math.max(...lats)];
  }
  return { kind, featureCount, geometryTypes: [...types].sort(),
    bbox, problems: [...new Set(problems)] };
}

/* ---------------- OGC WMS / WMTS / WFS capabilities ------------ */
export interface OgcCapabilities {
  service: 'WMS' | 'WMTS' | 'WFS' | 'UNKNOWN';
  version: string | null; title: string | null;
  layers: string[];          // WMS Layer / WMTS Layer names
  featureTypes: string[];    // WFS
  tileMatrixSets: string[];  // WMTS
  formats: string[]; problems: string[];
}
export function parseOgcCapabilities(xml: string): OgcCapabilities {
  const problems = xmlProblems(xml);
  const out: OgcCapabilities = { service: 'UNKNOWN', version: null,
    title: null, layers: [], featureTypes: [], tileMatrixSets: [],
    formats: [], problems };
  if (problems.length) return out;
  if (/ExceptionReport|ServiceException/i.test(xml)) {
    out.problems.push('ogc-exception-report-not-capabilities');
    out.title = xmlTagText(xml, 'ExceptionText')
      ?? xmlTagText(xml, 'ServiceException');
    return out;
  }
  const root = xml.match(/<([A-Za-z][\w:.-]*)[^>]*>/)?.[0] ?? '';
  out.version = xmlAttr(root, 'version');
  if (/WMS_Capabilities|WMT_MS_Capabilities/i.test(xml)) out.service = 'WMS';
  else if (/Capabilities/i.test(root) && /TileMatrixSet/i.test(xml)
    && /WMTS/i.test(xml.slice(0, 4000))) out.service = 'WMTS';
  else if (/WFS_Capabilities/i.test(xml)
    || /FeatureTypeList/i.test(xml)) out.service = 'WFS';
  else if (/Capabilities/i.test(root) && /<Layer[\s>]/i.test(xml))
    out.service = 'WMTS';
  if (out.service === 'UNKNOWN') out.problems.push('ogc-service-unknown');
  out.title = xmlTagText(xml, 'Title');
  const namesIn = (blocks: string[]) => blocks
    .map((b) => xmlTagText(b, 'Name') ?? xmlTagText(b, 'Identifier'))
    .filter((n): n is string => !!n);
  if (out.service === 'WMS' || out.service === 'WMTS') {
    // Layers nest in WMS — take the first Name/Identifier after
    // each <Layer> opening, before the next nested <Layer>.
    const parts = xml.split(/<(?:[\w.-]+:)?Layer(?:\s[^>]*)?>/).slice(1);
    out.layers = [...new Set(parts
      .map((seg) => xmlTagText(seg, 'Name')
        ?? xmlTagText(seg, 'Identifier'))
      .filter((n): n is string => !!n))];
  }
  if (out.service === 'WFS')
    out.featureTypes = [...new Set(namesIn(xmlBlocks(xml, 'FeatureType')))];
  if (out.service === 'WMTS')
    out.tileMatrixSets = [...new Set(
      namesIn(xmlBlocks(xml, 'TileMatrixSet')))];
  out.formats = [...new Set(xmlBlocks(xml, 'Format')
    .map((f) => decodeXml(f.replace(/<[^>]+>/g, '')))
    .filter(Boolean))];
  if (out.service !== 'UNKNOWN' && !out.layers.length
    && !out.featureTypes.length)
    out.problems.push('ogc-no-layers-or-feature-types');
  return out;
}
/** Pure keyless OGC request URL builder (validates, never fetches). */
export function ogcRequestUrl(base: string, params: {
  service: 'WMS' | 'WMTS' | 'WFS'; request: string;
  version?: string; layers?: string; bbox?: [number, number, number, number];
  format?: string; typeName?: string; count?: number;
}): { url: string | null; problems: string[] } {
  const problems: string[] = [];
  let u: URL;
  try { u = new URL(base); } catch {
    return { url: null, problems: ['ogc-base-unparseable'] };
  }
  if (u.protocol !== 'https:') problems.push('ogc-base-not-https');
  if (!params.request) problems.push('ogc-request-missing');
  if (params.bbox) {
    const [a, b, c, d] = params.bbox;
    if (!(a < c && b < d)) problems.push('ogc-bbox-inverted');
  }
  if (params.count !== undefined
    && !(Number.isInteger(params.count) && params.count > 0
      && params.count <= 10000)) problems.push('ogc-count-out-of-range');
  if (problems.length) return { url: null, problems };
  u.searchParams.set('service', params.service);
  u.searchParams.set('request', params.request);
  if (params.version) u.searchParams.set('version', params.version);
  if (params.layers) u.searchParams.set('layers', params.layers);
  if (params.typeName) u.searchParams.set('typeName', params.typeName);
  if (params.bbox) u.searchParams.set('bbox', params.bbox.join(','));
  if (params.format) u.searchParams.set('format', params.format);
  if (params.count !== undefined)
    u.searchParams.set('count', String(params.count));
  return { url: u.toString(), problems: [] };
}

/* ---------------- CSV (RFC 4180) / JSON dataset ---------------- */
export interface ParsedTable {
  headers: string[]; rows: Record<string, string>[]; problems: string[];
}
export function parseCsv(text: string): ParsedTable {
  if (typeof text !== 'string' || !text.trim())
    return { headers: [], rows: [], problems: ['csv-empty'] };
  if (text.length > MAX_TEXT_BYTES)
    return { headers: [], rows: [], problems: ['csv-over-size-cap'] };
  const records: string[][] = [];
  let field = ''; let record: string[] = []; let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === ',') { record.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      record.push(field); field = '';
      if (record.some((f) => f !== '')) records.push(record);
      record = [];
    } else field += ch;
  }
  record.push(field);
  if (record.some((f) => f !== '')) records.push(record);
  if (quoted) return { headers: [], rows: [],
    problems: ['csv-unterminated-quote'] };
  if (!records.length)
    return { headers: [], rows: [], problems: ['csv-no-records'] };
  const headers = records[0].map((h) => h.trim());
  const problems: string[] = [];
  if (headers.some((h) => !h)) problems.push('csv-blank-header');
  if (new Set(headers).size !== headers.length)
    problems.push('csv-duplicate-header');
  const rows: Record<string, string>[] = [];
  for (const rec of records.slice(1)) {
    if (rec.length !== headers.length) {
      problems.push('csv-ragged-row'); continue;
    }
    rows.push(Object.fromEntries(headers.map((h, i) => [h, rec[i]])));
  }
  return { headers, rows, problems: [...new Set(problems)] };
}
export function parseJsonDataset(input: unknown): {
  columns: string[]; rows: Record<string, unknown>[];
  problems: string[];
} {
  let doc: unknown = input;
  if (typeof input === 'string') {
    try { doc = JSON.parse(input); } catch {
      return { columns: [], rows: [], problems: ['json-not-json'] };
    }
  }
  const arr = Array.isArray(doc) ? doc
    : Array.isArray((doc as { data?: unknown })?.data)
      ? (doc as { data: unknown[] }).data : null;
  if (!arr) return { columns: [], rows: [],
    problems: ['json-dataset-not-array-or-data'] };
  const problems: string[] = [];
  const columns = new Set<string>();
  const rows: Record<string, unknown>[] = [];
  for (const r of arr) {
    if (!r || typeof r !== 'object' || Array.isArray(r)) {
      problems.push('json-row-not-object'); continue;
    }
    Object.keys(r).forEach((k) => columns.add(k));
    rows.push(r as Record<string, unknown>);
  }
  return { columns: [...columns], rows,
    problems: [...new Set(problems)] };
}

/* ---------------- GTFS static + GTFS-RT (JSON form) ------------ */
const GTFS_REQUIRED = ['agency.txt', 'routes.txt', 'stops.txt',
  'trips.txt', 'stop_times.txt'];
export interface GtfsStaticReport {
  files: string[]; counts: Record<string, number>;
  problems: string[]; label: string;
}
/** Validates an UNZIPPED GTFS static bundle (name → text). Zip
 * extraction is a separate seam; schedule data is SCHEDULED,
 * never live positions. */
export function validateGtfsStatic(
  files: Record<string, string>,
): GtfsStaticReport {
  const names = Object.keys(files ?? {}).map((n) => n.toLowerCase());
  const get = (n: string) => {
    const k = Object.keys(files).find((x) => x.toLowerCase() === n);
    return k ? files[k] : undefined;
  };
  const problems: string[] = [];
  for (const req of GTFS_REQUIRED)
    if (!names.includes(req)) problems.push(`gtfs-missing-${req}`);
  if (!names.includes('calendar.txt')
    && !names.includes('calendar_dates.txt'))
    problems.push('gtfs-missing-calendar');
  const counts: Record<string, number> = {};
  const tables: Record<string, ParsedTable> = {};
  for (const n of names.filter((x) => x.endsWith('.txt'))) {
    const t = parseCsv(get(n) ?? '');
    tables[n] = t; counts[n] = t.rows.length;
    for (const p of t.problems) problems.push(`${n}:${p}`);
  }
  const ids = (file: string, col: string) => new Set(
    (tables[file]?.rows ?? []).map((r) => r[col]).filter(Boolean));
  const tripIds = ids('trips.txt', 'trip_id');
  const stopIds = ids('stops.txt', 'stop_id');
  for (const r of tables['stop_times.txt']?.rows ?? []) {
    if (r.trip_id && tripIds.size && !tripIds.has(r.trip_id))
      problems.push('gtfs-stop-time-unknown-trip');
    if (r.stop_id && stopIds.size && !stopIds.has(r.stop_id))
      problems.push('gtfs-stop-time-unknown-stop');
  }
  for (const r of tables['stops.txt']?.rows ?? []) {
    const lat = Number(r.stop_lat); const lon = Number(r.stop_lon);
    if (r.stop_lat && (!Number.isFinite(lat) || lat < -90 || lat > 90))
      problems.push('gtfs-stop-lat-out-of-range');
    if (r.stop_lon && (!Number.isFinite(lon) || lon < -180 || lon > 180))
      problems.push('gtfs-stop-lon-out-of-range');
  }
  return { files: names.sort(), counts,
    problems: [...new Set(problems)],
    label: 'GTFS static = SCHEDULED service, not live positions' };
}
export interface GtfsRtJsonReport {
  version: string | null; headerTimestampMs: number | null;
  entities: number; tripUpdates: number; vehicles: number;
  alerts: number; problems: string[]; label: string;
}
/** GTFS-RT in its JSON transcoding. Protobuf bytes stay with the
 * already-in inspectGtfsRt (guardian-keyless-world.ts). */
export function parseGtfsRtJson(input: unknown): GtfsRtJsonReport {
  let doc: unknown = input;
  if (typeof input === 'string') {
    try { doc = JSON.parse(input); } catch {
      return { version: null, headerTimestampMs: null, entities: 0,
        tripUpdates: 0, vehicles: 0, alerts: 0,
        problems: ['gtfs-rt-not-json'],
        label: 'NO_DATA — unparseable GTFS-RT' };
    }
  }
  const d = doc as { header?: { gtfsRealtimeVersion?: unknown;
    timestamp?: unknown }; entity?: unknown };
  const problems: string[] = [];
  const version = typeof d?.header?.gtfsRealtimeVersion === 'string'
    ? d.header.gtfsRealtimeVersion : null;
  if (!version) problems.push('gtfs-rt-header-version-missing');
  const tsRaw = Number(d?.header?.timestamp);
  const headerTimestampMs = Number.isFinite(tsRaw) && tsRaw > 0
    ? tsRaw * 1000 : null;
  if (headerTimestampMs === null)
    problems.push('gtfs-rt-header-timestamp-missing');
  const entities = Array.isArray(d?.entity) ? d.entity : [];
  if (!Array.isArray(d?.entity)) problems.push('gtfs-rt-entity-not-array');
  let tripUpdates = 0; let vehicles = 0; let alerts = 0;
  for (const e of entities as Record<string, unknown>[]) {
    if (e.tripUpdate) tripUpdates++;
    if (e.vehicle) vehicles++;
    if (e.alert) alerts++;
  }
  return { version, headerTimestampMs, entities: entities.length,
    tripUpdates, vehicles, alerts, problems,
    label: 'GTFS-RT = PREDICTED/REPORTED by agency feed at header '
      + 'timestamp — label age, never pose as exact live position' };
}

/* ---------------- STAC ----------------------------------------- */
export interface StacReport {
  kind: 'Catalog' | 'Collection' | 'Feature' | 'FeatureCollection'
    | 'UNKNOWN';
  id: string | null; title: string | null; licence: string | null;
  itemCount: number; assetKeys: string[]; linkRels: string[];
  datetimeMs: number | null; problems: string[];
}
export function parseStac(input: unknown): StacReport {
  let doc: unknown = input;
  if (typeof input === 'string') {
    try { doc = JSON.parse(input); } catch {
      return { kind: 'UNKNOWN', id: null, title: null, licence: null,
        itemCount: 0, assetKeys: [], linkRels: [], datetimeMs: null,
        problems: ['stac-not-json'] };
    }
  }
  const d = doc as Record<string, unknown>;
  const problems: string[] = [];
  const type = typeof d?.type === 'string' ? d.type : '';
  const kind: StacReport['kind'] =
    type === 'Catalog' || type === 'Collection' ? type
    : type === 'Feature' ? 'Feature'
    : type === 'FeatureCollection' ? 'FeatureCollection' : 'UNKNOWN';
  if (kind === 'UNKNOWN') problems.push('stac-type-unknown');
  if (kind !== 'FeatureCollection' && !d?.id)
    problems.push('stac-id-missing');
  const links = Array.isArray(d?.links) ? d.links as
    { rel?: unknown }[] : [];
  if ((kind === 'Catalog' || kind === 'Collection') && !links.length)
    problems.push('stac-no-links');
  const features = Array.isArray(d?.features)
    ? d.features as Record<string, unknown>[] : [];
  const assets = (d?.assets && typeof d.assets === 'object')
    ? Object.keys(d.assets as object)
    : features.flatMap((f) => f.assets && typeof f.assets === 'object'
      ? Object.keys(f.assets as object) : []);
  const props = (d?.properties ?? {}) as { datetime?: unknown };
  const licence = typeof d?.license === 'string' ? d.license
    : typeof d?.licence === 'string' ? d.licence : null;
  if ((kind === 'Collection' || kind === 'Feature') && !licence)
    problems.push('stac-licence-missing-display-blocked');
  return { kind,
    id: typeof d?.id === 'string' ? d.id : null,
    title: typeof d?.title === 'string' ? d.title : null,
    licence,
    itemCount: kind === 'FeatureCollection' ? features.length
      : kind === 'Feature' ? 1 : 0,
    assetKeys: [...new Set(assets)],
    linkRels: [...new Set(links.map((l) => String(l.rel ?? ''))
      .filter(Boolean))],
    datetimeMs: parseDateMs(
      typeof props.datetime === 'string' ? props.datetime : null),
    problems };
}

/* ---------------- HLS playlist + MJPEG still-vs-live ----------- */
export interface HlsReport {
  kind: 'MASTER' | 'MEDIA' | 'UNKNOWN';
  variants: { bandwidth: number | null; resolution: string | null;
    uri: string }[];
  segments: number; targetDurationSec: number | null;
  hasEndList: boolean; problems: string[]; label: string;
}
/** Playlist parsing NEVER proves live: label says so. Playing /
 * checked-live evidence belongs to src/live-video.ts classifyLive. */
export function parseHlsPlaylist(text: string): HlsReport {
  const problems: string[] = [];
  const lines = (text ?? '').split(/\r?\n/).map((l) => l.trim());
  if (lines[0] !== '#EXTM3U') problems.push('hls-missing-extm3u');
  const variants: HlsReport['variants'] = [];
  let segments = 0; let target: number | null = null;
  let endList = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith('#EXT-X-STREAM-INF:')) {
      const bw = l.match(/BANDWIDTH=(\d+)/);
      const res = l.match(/RESOLUTION=([\dx]+)/);
      const uri = lines.slice(i + 1).find((x) => x && !x.startsWith('#'));
      variants.push({ bandwidth: bw ? Number(bw[1]) : null,
        resolution: res ? res[1] : null, uri: uri ?? '' });
      if (!uri) problems.push('hls-variant-without-uri');
    } else if (l.startsWith('#EXTINF:')) segments++;
    else if (l.startsWith('#EXT-X-TARGETDURATION:'))
      target = Number(l.split(':')[1]) || null;
    else if (l === '#EXT-X-ENDLIST') endList = true;
  }
  const kind = variants.length ? 'MASTER'
    : segments ? 'MEDIA' : 'UNKNOWN';
  if (kind === 'UNKNOWN') problems.push('hls-no-variants-or-segments');
  return { kind, variants, segments, targetDurationSec: target,
    hasEndList: endList, problems,
    label: endList
      ? 'HLS VOD playlist (ENDLIST) — recorded, not live'
      : 'HLS playlist parsed — live-edge CANDIDATE only; LIVE '
        + 'requires playing/checked evidence, never the playlist alone' };
}
export function mjpegBoundary(contentType: string | null): string | null {
  if (!contentType || !/multipart\/x-mixed-replace/i.test(contentType))
    return null;
  const m = contentType.match(/boundary="?([^";]+)"?/i);
  return m ? m[1] : null;
}
/** Sniff one JPEG frame (SOI…EOI). A single frame is a STILL. */
export function sniffJpegFrame(bytes: Uint8Array): {
  isJpeg: boolean; complete: boolean; label: string;
} {
  const isJpeg = !!bytes && bytes.length >= 4
    && bytes[0] === 0xff && bytes[1] === 0xd8;
  const complete = isJpeg
    && bytes[bytes.length - 2] === 0xff
    && bytes[bytes.length - 1] === 0xd9;
  return { isJpeg, complete,
    label: !isJpeg ? 'not a JPEG frame — NO_DATA'
      : complete ? 'one JPEG frame = STILL image, not live video'
      : 'truncated JPEG frame — STILL at best, label incomplete' };
}

/* ---------------- GitHub repo metadata (not a live substitute) - */
export interface GithubRepoMetadata {
  fullName: string | null; description: string | null;
  stars: number | null; forks: number | null;
  openIssues: number | null; language: string | null;
  licenceSpdx: string | null; archived: boolean | null;
  pushedAtMs: number | null; defaultBranch: string | null;
  problems: string[]; label: string;
}
/** Single-repo metadata (search already-in: live-data-tier11.ts).
 * Metadata describes a repo; it is NEVER a substitute for live
 * data about the world, and counts are as-of fetch time. */
export function parseGithubRepoMetadata(raw: unknown): GithubRepoMetadata {
  const d = (raw ?? {}) as Record<string, unknown>;
  const problems: string[] = [];
  const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
    ? v : null;
  const str = (v: unknown) => typeof v === 'string' && v ? v : null;
  if (!str(d.full_name)) problems.push('github-full-name-missing');
  const lic = d.license as { spdx_id?: unknown } | null;
  return {
    fullName: str(d.full_name), description: str(d.description),
    stars: num(d.stargazers_count), forks: num(d.forks_count),
    openIssues: num(d.open_issues_count), language: str(d.language),
    licenceSpdx: lic ? str(lic.spdx_id) : null,
    archived: typeof d.archived === 'boolean' ? d.archived : null,
    pushedAtMs: parseDateMs(str(d.pushed_at)),
    defaultBranch: str(d.default_branch), problems,
    label: 'GitHub repo METADATA as of fetch — not live world data, '
      + 'not a fallback for a dead feed; unauthenticated rate limits apply',
  };
}

/* ---------------- manual file import --------------------------- */
export type ManualImportKind = 'CSV' | 'JSON' | 'GEOJSON' | 'RSS_ATOM'
  | 'GTFS_ZIP_RECOGNIZED' | 'IMAGE_STILL' | 'UNKNOWN';
export interface ManualImportReport {
  kind: ManualImportKind; problems: string[]; nextStep: string;
}
export const MANUAL_IMPORT_MAX_BYTES = 25_000_000;
/** Classifies an owner-picked file by name + head bytes/text.
 * Pure: reading the file stays with the owner's file picker;
 * nothing is uploaded anywhere by this seam. */
export function classifyManualImport(input: {
  name: string; sizeBytes: number; headText?: string;
}): ManualImportReport {
  const problems: string[] = [];
  const name = (input.name ?? '').toLowerCase();
  if (!(input.sizeBytes > 0)) problems.push('file-empty');
  if (input.sizeBytes > MANUAL_IMPORT_MAX_BYTES)
    problems.push('file-over-manual-import-cap');
  const head = (input.headText ?? '').slice(0, 2000);
  let kind: ManualImportKind = 'UNKNOWN';
  if (name.endsWith('.csv') || name.endsWith('.tsv')) kind = 'CSV';
  else if (name.endsWith('.geojson')) kind = 'GEOJSON';
  else if (name.endsWith('.json')) kind = /"FeatureCollection"|"Feature"/
    .test(head) ? 'GEOJSON' : 'JSON';
  else if (/\.(rss|atom|xml)$/.test(name)) kind = 'RSS_ATOM';
  else if (name.endsWith('.zip')) kind = 'GTFS_ZIP_RECOGNIZED';
  else if (/\.(jpe?g|png|webp)$/.test(name)) kind = 'IMAGE_STILL';
  if (kind === 'CSV' && head && !head.includes(','))
    problems.push('extension-content-mismatch-csv');
  if ((kind === 'JSON' || kind === 'GEOJSON') && head
    && !/^\s*[[{]/.test(head))
    problems.push('extension-content-mismatch-json');
  if (kind === 'UNKNOWN') problems.push('file-kind-unrecognized');
  const nextStep = kind === 'GTFS_ZIP_RECOGNIZED'
    ? 'zip recognized only — unzip seam + validateGtfsStatic still owed; '
      + 'never auto-extract untrusted archives'
    : kind === 'IMAGE_STILL'
      ? 'still image — label STILL with file date, never live'
      : kind === 'UNKNOWN'
        ? 'refuse import; ask owner for CSV/JSON/GeoJSON/feed file'
        : 'parse locally with the matching pure parser; licence + '
          + 'attribution declaration required before display';
  return { kind, problems, nextStep };
}

/* ---------------- local IndexedDB / file seam ------------------ */
/** Existing store stays v3 (useCockpitDb read-only probe). This
 * lane adds NO database, NO version bump, NO new store — only
 * the record envelope a local import must carry. */
export const LOCAL_STORE_SEAM = {
  status: 'SEAM_PARTIAL_EXISTING_V3',
  indexedDbVersion: 3,
  versionBump: 'FORBIDDEN_WITHOUT_OWNER_V4_PROPOSAL',
  existingProbe: 'src/hooks/useCockpitDb.ts',
  canExecute: false,
} as const;
export interface LocalRecordEnvelope {
  id: string; savedAtMs: number; source: SourceDeclaration;
  payloadKind: string;
}
export function localRecordProblems(r: LocalRecordEnvelope): string[] {
  const p: string[] = [];
  if (!r?.id) p.push('local-record-id-missing');
  if (!Number.isFinite(r?.savedAtMs)) p.push('local-record-saved-at-missing');
  if (!r?.payloadKind) p.push('local-record-kind-missing');
  return [...p, ...sourceProblems(r?.source)];
}

/* ---------------- RTSP / device / LAN: owner seam only --------- */
/** Authorized-owner seam, NOT_CONNECTED. There is deliberately
 * no connect/scan function: LAN scanning and third-party device
 * access are refused by design; owner's own device + explicit
 * ruling + gateway transcode would be a future lane. */
export const OWNER_DEVICE_SEAM = {
  status: 'NOT_CONNECTED',
  methods: ['rtsp', 'lan-device', 'usb-serial', 'modbus', 'opc-ua',
    'zigbee', 'matter'],
  canExecute: false,
  gate: 'owner-owned device + explicit owner ruling per device '
    + 'class + gateway transcode (RTSP→HLS); never LAN scanning, '
    + 'never third-party cameras, never tracking people',
} as const;
export function ownerDeviceRequestProblems(input: {
  method: string; ownerOwned: boolean; ownerRuled: boolean;
}): string[] {
  const p: string[] = ['not-connected-no-connect-function-exists'];
  if (!OWNER_DEVICE_SEAM.methods.includes(
    input.method as typeof OWNER_DEVICE_SEAM.methods[number]))
    p.push('device-method-unrecognized');
  if (!input.ownerOwned) p.push('not-owner-owned-device-refused');
  if (!input.ownerRuled) p.push('owner-ruling-missing');
  return p;
}

/* ---------------- registry: counts per method ------------------ */
export type FetcherStatus = 'WIRED_EVIDENCED' | 'SEAM_PARSER_BUILT'
  | 'SEAM_PARTIAL_EXISTING' | 'RECOGNIZED_ONLY' | 'NOT_CONNECTED';
export interface MethodFetcherRecord {
  id: string; status: FetcherStatus; evidence: string[];
  gate: string;
}
const F = (r: MethodFetcherRecord): MethodFetcherRecord => r;
export const METHOD_FETCHERS: MethodFetcherRecord[] = [
  F({ id: 'rss', status: 'SEAM_PARSER_BUILT',
    evidence: ['src/local-news.ts catalog (already-in)',
      'parseRssAtom here'],
    gate: 'official feeds only; measured leg + licence per feed' }),
  F({ id: 'atom', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseRssAtom here'],
    gate: 'measure an Atom leg; licence per feed' }),
  F({ id: 'geojson', status: 'WIRED_EVIDENCED',
    evidence: ['src/live-feeds-keyless.ts USGS feed (already-in)',
      'parseGeoJson validator here'],
    gate: 'per-source licence + freshness declared' }),
  F({ id: 'ogc-wms', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseOgcCapabilities + ogcRequestUrl here'],
    gate: 'measured provider leg; licence by product' }),
  F({ id: 'ogc-wmts', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseOgcCapabilities here',
      'src/keyless-satellite-sectors.ts GIBS note (already-in)'],
    gate: 'read exact layer id from capabilities, then measured leg' }),
  F({ id: 'ogc-wfs', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseOgcCapabilities + ogcRequestUrl here'],
    gate: 'gateway leg + measured provider; count capped' }),
  F({ id: 'gtfs-static', status: 'SEAM_PARSER_BUILT',
    evidence: ['validateGtfsStatic here (unzipped bundle)'],
    gate: 'zip-extraction seam + agency licence; SCHEDULED label' }),
  F({ id: 'gtfs-rt', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseGtfsRtJson here',
      'src/guardian-keyless-world.ts inspectGtfsRt protobuf (already-in)'],
    gate: 'measured agency leg; PREDICTED label + header age' }),
  F({ id: 'stac', status: 'SEAM_PARSER_BUILT',
    evidence: ['src/discovery-stac-registry.ts rows (already-in)',
      'parseStac here'],
    gate: 'measured catalog search leg; licence required' }),
  F({ id: 'sse', status: 'SEAM_PARTIAL_EXISTING',
    evidence: ['src/hooks-lane-a-sse.ts SseClient/parseSseChunk (already-in)'],
    gate: 'measured keyless stream leg; reconnect/backoff honoured' }),
  F({ id: 'hls', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseHlsPlaylist here',
      'src/live-video.ts classifyLive (already-in)'],
    gate: 'official stream + embedding licence; LIVE only via classifyLive' }),
  F({ id: 'mjpeg', status: 'SEAM_PARSER_BUILT',
    evidence: ['mjpegBoundary/sniffJpegFrame here',
      'src/provider-hookups.ts Caltrans listing (already-in)'],
    gate: 'per-camera licence; frames labelled STILL' }),
  F({ id: 'csv-dataset', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseCsv RFC4180 here'],
    gate: 'source licence + attribution declared' }),
  F({ id: 'json-dataset', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseJsonDataset here'],
    gate: 'source licence + attribution declared' }),
  F({ id: 'github-repo-metadata', status: 'SEAM_PARSER_BUILT',
    evidence: ['parseGithubRepoMetadata here',
      'src/live-data-tier11.ts search parser (already-in)'],
    gate: 'keyless rate limits; metadata never a live substitute' }),
  F({ id: 'manual-file-import', status: 'SEAM_PARSER_BUILT',
    evidence: ['classifyManualImport here',
      'appearance preset/image inputs (already-in, narrow)'],
    gate: 'owner file pick only; declaration before display' }),
  F({ id: 'local-indexeddb-file', status: 'SEAM_PARTIAL_EXISTING',
    evidence: ['src/hooks/useCockpitDb.ts v3 probe (already-in)',
      'LOCAL_STORE_SEAM + envelope here'],
    gate: 'IndexedDB stays v3; v4 needs separate owner proposal' }),
  F({ id: 'gtfs-zip', status: 'RECOGNIZED_ONLY',
    evidence: ['classifyManualImport recognizes .zip here'],
    gate: 'safe unzip seam (size/entry caps) before static validator' }),
  F({ id: 'rtsp-device-lan', status: 'NOT_CONNECTED',
    evidence: [],
    gate: OWNER_DEVICE_SEAM.gate }),
];
export function methodFetcherCounts() {
  const by = (s: FetcherStatus) =>
    METHOD_FETCHERS.filter((m) => m.status === s).length;
  return {
    methods: METHOD_FETCHERS.length,
    wiredEvidenced: by('WIRED_EVIDENCED'),
    seamParserBuilt: by('SEAM_PARSER_BUILT'),
    seamPartialExisting: by('SEAM_PARTIAL_EXISTING'),
    recognizedOnly: by('RECOGNIZED_ONLY'),
    notConnected: by('NOT_CONNECTED'),
  };
}
export function methodFetcherProblems(): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const m of METHOD_FETCHERS) {
    if (ids.has(m.id)) p.push(`duplicate:${m.id}`);
    ids.add(m.id);
    if (!m.gate) p.push(`gate-missing:${m.id}`);
    if (m.status !== 'NOT_CONNECTED' && !m.evidence.length)
      p.push(`evidence-missing:${m.id}`);
    if (m.status === 'NOT_CONNECTED' && m.evidence.length)
      p.push(`not-connected-claims-evidence:${m.id}`);
  }
  const c = methodFetcherCounts();
  if (c.wiredEvidenced + c.seamParserBuilt + c.seamPartialExisting
    + c.recognizedOnly + c.notConnected !== c.methods)
    p.push('counts-do-not-sum');
  if (LOCAL_STORE_SEAM.indexedDbVersion !== 3)
    p.push('indexeddb-not-v3');
  return p;
}
