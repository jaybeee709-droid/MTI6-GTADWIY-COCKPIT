/* Lane 5 — keyless FRED CSV / SEC EDGAR / USAspending.
 * Audit 2026-12-27: keyed FRED already in api-fallback-lanes/lane-20-fred
 * + api-keys; SEC/USAspending only registry rows / timed-out notes.
 * Missing slice built here: fredgraph.csv parser, EDGAR submissions
 * parser, USAspending agencies/awards parsers + URL builders.
 * SEC fair access needs a declared User-Agent (browsers cannot set it,
 * and no CORS) => gateway-owed; never put a personal email in code.
 * FRED series licences vary per series (some copyrighted, citation
 * required) — carry series id, check its FRED page before reuse. */
import { isRec, str, num, cap, type LaneSource } from './lanes5-8-core';

export const LANE5_SOURCES: LaneSource[] = [
  { id: 'fred-csv', lane: 5, name: 'FRED public CSV (fredgraph)', endpoint: 'https://fred.stlouisfed.org/graph/fredgraph.csv', auth: 'none', licence: 'Per-series; many public-domain/citation-requested, some copyrighted', fallback: 'Existing keyed FRED lane-20 (named, not duplicated), then NO_DATA', status: 'NOT_CONNECTED', probeOwed: 'Dated anonymous CSV probe + CORS check' },
  { id: 'sec-edgar', lane: 5, name: 'SEC EDGAR submissions', endpoint: 'https://data.sec.gov/submissions/', auth: 'none-gateway-ua', licence: 'US government filings, public; fair-access 10 req/s max', fallback: 'company_tickers.json map, then EDGAR search link-out, then NO_DATA', status: 'NOT_CONNECTED', probeOwed: 'Gateway probe with declared User-Agent; browser-direct expected blocked' },
  { id: 'usaspending', lane: 5, name: 'USAspending.gov API v2', endpoint: 'https://api.usaspending.gov/api/v2/', auth: 'none', licence: 'US federal spending data, public', fallback: 'toptier_agencies -> spending_by_award, then NO_DATA', status: 'NOT_CONNECTED', probeOwed: 'Dated probe (timed out 2026-12-13, do not claim live)' },
];

export function fredCsvUrl(series: string, cosd?: string, coed?: string): string | null {
  if (!/^[A-Za-z0-9_.\-]{1,40}$/.test(series)) return null;
  const d = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
  let u = `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${encodeURIComponent(series)}`;
  if (d(cosd)) u += `&cosd=${cosd}`;
  if (d(coed)) u += `&coed=${coed}`;
  return u;
}
export interface FredPoint { date: string; value: number | null }
export function parseFredCsv(csv: string): { series: string | null; points: FredPoint[]; latest: FredPoint | null } | null {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return null;
  const head = lines[0].split(',').map((s) => s.trim());
  if (!/date/i.test(head[0]) || head.length < 2) return null;
  const points: FredPoint[] = [];
  for (const line of lines.slice(1)) {
    const [date, raw] = line.split(',');
    if (!/^\d{4}-\d{2}-\d{2}$/.test((date ?? '').trim())) continue;
    const v = (raw ?? '').trim();
    points.push({ date: date.trim(), value: v === '.' || v === '' ? null : num(v) }); // '.' = not reported, never 0
  }
  const reported = points.filter((p) => p.value !== null);
  return { series: head[1] || null, points, latest: reported.length ? reported[reported.length - 1] : null };
}

export function secSubmissionsUrl(cik: string | number): string | null {
  const s = String(cik).replace(/\D/g, '');
  if (!s || s.length > 10) return null;
  return `https://data.sec.gov/submissions/CIK${s.padStart(10, '0')}.json`;
}
export interface SecFiling { form: string | null; filed: string | null; accession: string | null; primaryDocument: string | null }
export function parseSecSubmissions(raw: unknown, limit = 10): { name: string | null; cik: string | null; filings: SecFiling[] } | null {
  if (!isRec(raw) || !isRec(raw.filings) || !isRec(raw.filings.recent)) return null;
  const r = raw.filings.recent;
  const col = (k: string): unknown[] => (Array.isArray(r[k]) ? (r[k] as unknown[]) : []);
  const forms = col('form');
  const filings: SecFiling[] = [];
  for (let i = 0; i < Math.min(forms.length, cap(limit, 50)); i++) {
    filings.push({ form: str(forms[i]), filed: str(col('filingDate')[i]), accession: str(col('accessionNumber')[i]), primaryDocument: str(col('primaryDocument')[i]) });
  }
  return { name: str(raw.name), cik: raw.cik != null ? String(raw.cik) : null, filings };
}

export const usaSpendingAgenciesUrl = (): string => 'https://api.usaspending.gov/api/v2/references/toptier_agencies/';
export function parseUsaSpendingAgencies(raw: unknown, limit = 10): Array<{ name: string | null; code: string | null; budgetAuthority: number | null }> | null {
  if (!isRec(raw) || !Array.isArray(raw.results)) return null;
  return (raw.results as unknown[]).filter(isRec).slice(0, cap(limit, 50)).map((a) => ({
    name: str(a.agency_name), code: str(a.toptier_code), budgetAuthority: num(a.budget_authority_amount),
  }));
}
export function parseUsaSpendingAwards(raw: unknown, limit = 10): Array<{ awardId: string | null; recipient: string | null; amount: number | null; agency: string | null }> | null {
  if (!isRec(raw) || !Array.isArray(raw.results)) return null;
  return (raw.results as unknown[]).filter(isRec).slice(0, cap(limit, 50)).map((a) => ({
    awardId: str(a['Award ID']), recipient: str(a['Recipient Name']),
    amount: num(a['Award Amount']), agency: str(a['Awarding Agency']),
  }));
}
