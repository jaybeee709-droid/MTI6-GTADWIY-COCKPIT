/* Fifty lane 14 (Dec 27): NYC Socrata depth over lanes5-8-lane7
 * (allowlisted $limit/$order/$select + catalog). New here: safe $where
 * builder (field allowlist, escaped literals, no raw SoQL passthrough),
 * dataset metadata/licence gate, freshness from rowsUpdatedAt, and
 * typed summaries for the three lane-7 datasets. Anonymous keyless;
 * shared throttle pool, app token optional and none stored. Licence
 * varies per dataset and is often unstated — unstated = hold for
 * reuse beyond display with attribution, never assumed CC. $limit
 * capped 100, offset capped — no scraping/bulk export. */
import { isRec, str, num, cap } from './lanes5-8-core';

export const NYC_SOCRATA_STATE = 'NOT_CONNECTED' as const;
export const NYC_SOCRATA_CAN_EXECUTE = false as const;
const DATASET_RE = /^[a-z0-9]{4}-[a-z0-9]{4}$/;
const FIELD_RE = /^[a-z][a-z0-9_]{0,60}$/;
export const NYC_MAX_LIMIT = 100;
export const NYC_MAX_OFFSET = 1000;

export type WhereOp = '=' | '!=' | '>' | '<' | '>=' | '<=';
export interface WhereClause { field: string; op: WhereOp; value: string | number }
/** Build $where from structured clauses only. String literals are
 * single-quoted with '' escaping; anything else is refused. */
export function buildWhere(clauses: WhereClause[]): string | null {
  if (!clauses.length || clauses.length > 6) return null;
  const parts: string[] = [];
  for (const c of clauses) {
    if (!FIELD_RE.test(c.field)) return null;
    if (typeof c.value === 'number') {
      if (!Number.isFinite(c.value)) return null;
      parts.push(`${c.field} ${c.op} ${c.value}`);
    } else {
      const v = c.value.slice(0, 100);
      if (/[\0-\x1f]/.test(v)) return null;
      parts.push(`${c.field} ${c.op} '${v.replace(/'/g, "''")}'`);
    }
  }
  return parts.join(' AND ');
}
export function nycSodaQueryUrl(dataset: string, opts: {
  limit?: number; offset?: number; orderField?: string;
  select?: string[]; where?: WhereClause[];
} = {}): string | null {
  if (!DATASET_RE.test(dataset)) return null;
  const p = new URLSearchParams({ $limit: String(cap(opts.limit ?? 25, NYC_MAX_LIMIT)) });
  if (opts.offset) p.set('$offset', String(Math.min(Math.max(0, Math.floor(opts.offset)), NYC_MAX_OFFSET)));
  if (opts.orderField && FIELD_RE.test(opts.orderField)) p.set('$order', `${opts.orderField} DESC`);
  if (opts.select?.length && opts.select.every((f) => FIELD_RE.test(f)))
    p.set('$select', opts.select.slice(0, 12).join(','));
  if (opts.where?.length) {
    const w = buildWhere(opts.where);
    if (!w) return null;
    p.set('$where', w);
  }
  return `https://data.cityofnewyork.us/resource/${dataset}.json?${p.toString()}`;
}
export const nycMetadataUrl = (dataset: string): string | null =>
  DATASET_RE.test(dataset) ? `https://data.cityofnewyork.us/api/1/metastore/schemas/dataset/items/${dataset}` : null;

export interface NycDatasetGate {
  id: string | null; name: string | null; licence: string | null;
  reuse: 'LICENCE_STATED' | 'HOLD_LICENCE_UNSTATED';
  rowsUpdatedAt: string | null; attribution: string; truth: string;
}
/** Metadata gate: no stated licence => display-with-attribution only,
 * no bulk reuse claim. Freshness is rowsUpdatedAt or UNKNOWN. */
export function parseNycMetadata(raw: unknown): NycDatasetGate | null {
  if (!isRec(raw)) return null;
  const licence = str(raw.license) ?? (isRec(raw.metadata) ? str(raw.metadata.license) : null);
  const updated = num(raw.rowsUpdatedAt);
  return { id: str(raw.id), name: str(raw.name), licence,
    reuse: licence ? 'LICENCE_STATED' : 'HOLD_LICENCE_UNSTATED',
    rowsUpdatedAt: updated ? new Date(updated * 1000).toISOString() : null,
    attribution: 'NYC Open Data / dataset owner as named in metadata',
    truth: licence ? `Licence as stated: ${licence}` : 'Licence unstated — HOLD, do not assume CC' };
}
/** Collision rows (h9gi-nx95): counts as reported; nulls stay null —
 * a missing injury count is UNKNOWN, never 0. No person-level data. */
export function summarizeCollisions(rows: unknown, limit = 100):
  { rows: number; withInjuries: number; injuriesUnknown: number; boroughs: Record<string, number> } | null {
  if (!Array.isArray(rows)) return null;
  let withInjuries = 0, injuriesUnknown = 0; const boroughs: Record<string, number> = {};
  const slice = rows.filter(isRec).slice(0, cap(limit, NYC_MAX_LIMIT));
  for (const r of slice) {
    const inj = num(r.number_of_persons_injured);
    if (inj === null) injuriesUnknown++; else if (inj > 0) withInjuries++;
    const b = str(r.borough);
    if (b) boroughs[b] = (boroughs[b] ?? 0) + 1;
  }
  return { rows: slice.length, withInjuries, injuriesUnknown, boroughs };
}
export const NYC_SOCRATA_TRUTH = 'NYC Open Data via Socrata SODA, anonymous keyless; NOT_CONNECTED until dated per-dataset probe; licence per dataset, unstated = hold';
