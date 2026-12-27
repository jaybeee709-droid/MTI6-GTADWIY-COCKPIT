/* Lane 7 — NYC Open Data (Socrata SODA), keyless anonymous.
 * Audit: 311 (erm2-nwe9) already in live-local-dashboard and DOT speeds
 * (i4gi-tjb9) in ultra-hd-earth — not duplicated. Missing slice: generic
 * allowlisted SoQL builder + catalog discovery + row parser for other
 * datasets. Anonymous calls share a throttling pool; app token optional
 * (never required, none stored here). Licence VARIES per dataset and
 * most carry no licence statement — check dataset metadata, attribute
 * NYC Open Data, do not assume CC. $limit capped at 100 (no scraping). */
import { isRec, cap, type LaneSource } from './lanes5-8-core';

export const LANE7_SOURCES: LaneSource[] = [
  { id: 'nyc-socrata', lane: 7, name: 'NYC Open Data SODA', endpoint: 'https://data.cityofnewyork.us/resource/', auth: 'optional-app-token', licence: 'Varies per dataset; verify in catalog metadata before reuse', fallback: 'Catalog discovery -> same dataset CSV -> NO_DATA', status: 'NOT_CONNECTED', probeOwed: 'Dated anonymous probe per dataset id used' },
];
/** Datasets not already wired elsewhere; ids are Socrata 4x4. */
export const NYC_DATASETS = [
  { id: 'h9gi-nx95', name: 'Motor Vehicle Collisions - Crashes' },
  { id: '43nn-pn8j', name: 'DOHMH Restaurant Inspection Results' },
  { id: 'kpav-sd4t', name: 'NYPD Complaint Data Current (Year To Date)' },
] as const;
const DATASET_RE = /^[a-z0-9]{4}-[a-z0-9]{4}$/;
const FIELD_RE = /^[a-z][a-z0-9_]{0,60}$/;
export function nycSodaUrl(dataset: string, opts: { limit?: number; orderField?: string; select?: string[] } = {}): string | null {
  if (!DATASET_RE.test(dataset)) return null;
  const p = new URLSearchParams({ $limit: String(cap(opts.limit ?? 25, 100)) });
  if (opts.orderField && FIELD_RE.test(opts.orderField)) p.set('$order', `${opts.orderField} DESC`);
  if (opts.select?.length && opts.select.every((f) => FIELD_RE.test(f))) p.set('$select', opts.select.slice(0, 12).join(','));
  return `https://data.cityofnewyork.us/resource/${dataset}.json?${p.toString()}`;
}
export function nycCatalogUrl(query: string): string | null {
  const q = query.trim().slice(0, 80); if (!q) return null;
  return `https://api.us.socrata.com/api/catalog/v1?domains=data.cityofnewyork.us&q=${encodeURIComponent(q)}&only=datasets&limit=10`;
}
export function parseSocrataRows(raw: unknown): Array<Record<string, string | number | null>> | null {
  if (!Array.isArray(raw)) return null;
  return raw.filter(isRec).map((row) => {
    const out: Record<string, string | number | null> = {};
    for (const [k, v] of Object.entries(row)) {
      if (k.startsWith(':')) continue; // Socrata internal fields dropped
      out[k] = typeof v === 'string' || typeof v === 'number' ? v : null; // nested = UNKNOWN, not stringified
    }
    return out;
  });
}
export function parseSocrataCatalog(raw: unknown): Array<{ id: string | null; name: string | null; licence: string | null }> | null {
  if (!isRec(raw) || !Array.isArray(raw.results)) return null;
  return (raw.results as unknown[]).filter(isRec).map((r) => {
    const res = isRec(r.resource) ? r.resource : {};
    const meta = isRec(r.metadata) ? r.metadata : {};
    const id = typeof res.id === 'string' ? res.id : null;
    return { id, name: typeof res.name === 'string' ? res.name : null, licence: typeof meta.license === 'string' && meta.license ? meta.license : null };
  });
}
