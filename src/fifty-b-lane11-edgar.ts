/* Fifty lane 11 (Dec 27): SEC EDGAR depth over lanes5-8-lane5 (which
 * has submissions parser + CIK URL). New here: ticker->CIK map parse,
 * XBRL company-concept URL+parse, frames URL, filing document URL,
 * full-text search LINK_OUT, fair-access plan. Keyless but gateway-owed:
 * SEC fair access requires a declared User-Agent with contact and
 * <=10 req/s; browsers cannot set UA and data.sec.gov has no CORS.
 * No personal email is hardcoded — the gateway supplies its own UA.
 * Filings are issuer-reported, NOT SEC-verified truth, and nothing
 * here is investment advice or a trading/execution surface. */
import { isRec, str, num, cap } from './lanes5-8-core';

export const EDGAR_STATE = 'NOT_CONNECTED' as const;
export const EDGAR_CAN_EXECUTE = false as const;
export const EDGAR_FAIR_ACCESS = {
  maxRequestsPerSecond: 10, userAgent: 'GATEWAY_DECLARED_WITH_CONTACT',
  browserDirect: false, truth: 'Gateway probe owed; 403/429 = stop, do not retry in loop',
} as const;

export function cikPadded(cik: string | number): string | null {
  const s = String(cik).replace(/\D/g, '');
  return s && s.length <= 10 ? s.padStart(10, '0') : null;
}
/** company_tickers.json: { "0": {cik_str, ticker, title}, ... } */
export function parseTickerMap(raw: unknown, limit = 50):
  Array<{ ticker: string; cik: string; title: string | null }> | null {
  if (!isRec(raw)) return null;
  const out: Array<{ ticker: string; cik: string; title: string | null }> = [];
  for (const v of Object.values(raw)) {
    if (!isRec(v)) continue;
    const ticker = str(v.ticker); const cik = cikPadded(String(v.cik_str ?? ''));
    if (!ticker || !cik) continue;
    out.push({ ticker: ticker.toUpperCase(), cik, title: str(v.title) });
    if (out.length >= cap(limit, 200)) break;
  }
  return out;
}
export const TICKER_MAP_URL = 'https://www.sec.gov/files/company_tickers.json';

/** XBRL company concept, e.g. taxonomy us-gaap, concept Revenues.
 * Allowlisted shapes only — no free-form path injection. */
export function edgarConceptUrl(cik: string | number, taxonomy: string, concept: string): string | null {
  const c = cikPadded(cik);
  if (!c || !/^[a-z][a-z0-9-]{1,30}$/.test(taxonomy) || !/^[A-Za-z][A-Za-z0-9]{1,80}$/.test(concept)) return null;
  return `https://data.sec.gov/api/xbrl/companyconcept/CIK${c}/${taxonomy}/${concept}.json`;
}
export interface EdgarConceptPoint {
  end: string; value: number; form: string | null; filed: string | null;
  frame: string | null; fiscalYear: number | null; fiscalPeriod: string | null;
}
/** Parse one unit series. Restatements: same end+frame filed later wins
 * is NOT assumed — all points kept, caller sees filed dates. Values are
 * as-reported; missing stays absent, never 0. */
export function parseEdgarConcept(raw: unknown, unit = 'USD', limit = 50):
  { entity: string | null; concept: string | null; unit: string; points: EdgarConceptPoint[] } | null {
  if (!isRec(raw) || !isRec(raw.units)) return null;
  const series = raw.units[unit];
  if (!Array.isArray(series)) return null;
  const points: EdgarConceptPoint[] = [];
  for (const p of series) {
    if (!isRec(p)) continue;
    const end = str(p.end); const value = num(p.val);
    if (!end || !/^\d{4}-\d{2}-\d{2}$/.test(end) || value === null) continue;
    points.push({ end, value, form: str(p.form), filed: str(p.filed),
      frame: str(p.frame), fiscalYear: num(p.fy), fiscalPeriod: str(p.fp) });
  }
  points.sort((a, b) => a.end.localeCompare(b.end));
  return { entity: str(raw.entityName), concept: str(raw.concept) ?? str(raw.label),
    unit, points: points.slice(-cap(limit, 200)) };
}
/** Frames: one concept across all filers for a period, e.g. CY2025Q3I.
 * Instant (I) vs duration frames differ — never mix them in one chart. */
export function edgarFramesUrl(taxonomy: string, concept: string, unit: string, frame: string): string | null {
  if (!/^[a-z][a-z0-9-]{1,30}$/.test(taxonomy) || !/^[A-Za-z][A-Za-z0-9]{1,80}$/.test(concept)
    || !/^[A-Za-z]{2,10}$/.test(unit) || !/^CY\d{4}(Q[1-4])?I?$/.test(frame)) return null;
  return `https://data.sec.gov/api/xbrl/frames/${taxonomy}/${concept}/${unit}/${frame}.json`;
}
/** Filing document on www.sec.gov Archives. Accession dashes stripped
 * for the folder; document name allowlisted (no path traversal). */
export function edgarDocumentUrl(cik: string | number, accession: string, document: string): string | null {
  const c = String(cik).replace(/\D/g, '');
  if (!c || c.length > 10 || !/^\d{10}-\d{2}-\d{6}$/.test(accession)
    || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/.test(document) || document.includes('..')) return null;
  return `https://www.sec.gov/Archives/edgar/data/${Number(c)}/${accession.replace(/-/g, '')}/${document}`;
}
/** Full-text search stays LINK_OUT to the official UI; the internal
 * efts endpoint is not a documented public API, so it is not wired. */
export function edgarFullTextLink(query: string): string | null {
  const q = query.trim().slice(0, 120);
  return q ? `https://www.sec.gov/edgar/search/#/q=${encodeURIComponent(q)}` : null;
}
export const EDGAR_TRUTH = 'Issuer-reported filings via SEC EDGAR; NOT_CONNECTED until gateway probe with declared UA; observation only, no advice, no execution';
