/* Lane 15 — public-apis provider triage toward 2,100
 * (Dec 27, 2026).
 *
 * The 760-seed registry already names 'public-apis community
 * list' as an import lane (distinct API provider; auth column
 * recorded; free tier verified on provider site). This lane is
 * that triage consumer: a pure parser for the community
 * README markdown tables (### Category, then
 * | API | Description | Auth | HTTPS | CORS |) supplied by
 * the caller, plus the evidence gate from the triage core.
 *
 * Honesty rules: the list calling itself "free APIs" is a
 * LIST claim, not per-provider evidence. Every imported row
 * therefore starts UNKNOWN_TRIAGE with licence/quota/cost
 * UNKNOWN; only the Auth/HTTPS/CORS columns are recorded, as
 * list-reported values. VERIFIED_FREE is reachable only via
 * assessEvidence() with licence+quota+cost+auth each sourced
 * and dated. Rows already in the 760 seed, in-list duplicates
 * and the excluded provider are counted separately and never
 * counted as new providers toward 2,100. No bulk scraping:
 * one README plan, parser works on supplied text.
 */
import {
  alreadyInSeed760, assessEvidence, normProviderName, PLAN_GUARD,
  type FetchPlan, type ProviderEvidence, type TriageAssessment,
} from './lanes13-16-triage-core.ts';

export type PublicApisAuth =
  | 'NONE_LISTED' | 'API_KEY' | 'OAUTH' | 'OTHER' | 'UNKNOWN';

export interface PublicApisRow {
  name: string;
  url: string | null;
  description: string;
  category: string;
  /** List-reported auth column, not provider-verified. */
  authListed: PublicApisAuth;
  httpsListed: 'YES' | 'NO' | 'UNKNOWN';
  corsListed: 'YES' | 'NO' | 'UNKNOWN';
  licence: 'UNKNOWN_TRIAGE';
  quota: 'UNKNOWN_TRIAGE';
  cost: 'UNKNOWN_TRIAGE';
  freeStatus: 'UNKNOWN_TRIAGE';
  inSeed760: boolean;
  duplicate: boolean;
  excluded: boolean;
  /** Counts toward 2,100 only after evidence + dedupe pass. */
  countsToward2100Now: false;
  execution: 'DISABLED';
}

export interface PublicApisParseResult {
  rows: PublicApisRow[];
  counts: {
    total: number;
    byAuth: Record<PublicApisAuth, number>;
    httpsYes: number; httpsNo: number; httpsUnknown: number;
    inSeed760: number; duplicates: number; excluded: number;
    newCandidatesUnknownTriage: number;
    verifiedFree: 0;
    categories: number;
  };
  problems: string[];
  status: 'NOT_CONNECTED';
}

const cell = (s: string): string => s.replace(/`/g, '').trim();

function authOf(raw: string): PublicApisAuth {
  const v = cell(raw).toLowerCase();
  if (v === 'no' || v === 'none' || v === '') return 'NONE_LISTED';
  if (v === 'apikey') return 'API_KEY';
  if (v === 'oauth') return 'OAUTH';
  if (/mashape|user-agent|basic|bearer/.test(v)) return 'OTHER';
  return 'UNKNOWN';
}

const yesNo = (raw: string): 'YES' | 'NO' | 'UNKNOWN' => {
  const v = cell(raw).toLowerCase();
  return v === 'yes' ? 'YES' : v === 'no' ? 'NO' : 'UNKNOWN';
};

/** Parse public-apis README markdown supplied by the caller. */
export function parsePublicApisReadme(markdown: string): PublicApisParseResult {
  const rows: PublicApisRow[] = [];
  const problems: string[] = [];
  const seen = new Set<string>();
  const categories = new Set<string>();
  let category = 'UNCATEGORIZED';
  for (const line of markdown.split('\n')) {
    const heading = line.match(/^###\s+(.+?)\s*$/);
    if (heading) { category = heading[1].trim(); categories.add(category); continue; }
    if (!line.trim().startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 5) continue;
    if (/^:?-{3,}:?$/.test(cell(cells[0])) || /^api$/i.test(cell(cells[0])))
      continue; // separator / header row
    const link = cells[0].match(/\[([^\]]+)\]\(([^)]+)\)/);
    const name = cell(link ? link[1] : cells[0]);
    if (!name) { problems.push('public-apis row without name skipped'); continue; }
    const url = link ? link[2].trim() : null;
    const host = url?.match(/^https?:\/\/([^/]+)/)?.[1] ?? '';
    const dedupeKey = `${normProviderName(name)}|${host.toLowerCase()}`;
    const duplicate = seen.has(dedupeKey);
    seen.add(dedupeKey);
    rows.push({
      name, url, description: cell(cells[1]), category,
      authListed: authOf(cells[2]),
      httpsListed: yesNo(cells[3]), corsListed: yesNo(cells[4]),
      licence: 'UNKNOWN_TRIAGE', quota: 'UNKNOWN_TRIAGE',
      cost: 'UNKNOWN_TRIAGE', freeStatus: 'UNKNOWN_TRIAGE',
      inSeed760: alreadyInSeed760(name), duplicate,
      excluded: /deepseek/i.test(name),
      countsToward2100Now: false, execution: 'DISABLED',
    });
  }
  const byAuth: Record<PublicApisAuth, number> = {
    NONE_LISTED: 0, API_KEY: 0, OAUTH: 0, OTHER: 0, UNKNOWN: 0,
  };
  for (const r of rows) byAuth[r.authListed]++;
  const inSeed760 = rows.filter((r) => r.inSeed760 && !r.duplicate).length;
  const duplicates = rows.filter((r) => r.duplicate).length;
  const excluded = rows.filter((r) => r.excluded && !r.duplicate).length;
  return {
    rows,
    counts: {
      total: rows.length, byAuth,
      httpsYes: rows.filter((r) => r.httpsListed === 'YES').length,
      httpsNo: rows.filter((r) => r.httpsListed === 'NO').length,
      httpsUnknown: rows.filter((r) => r.httpsListed === 'UNKNOWN').length,
      inSeed760, duplicates, excluded,
      newCandidatesUnknownTriage:
        rows.length - inSeed760 - duplicates - excluded,
      verifiedFree: 0, categories: categories.size,
    },
    problems, status: 'NOT_CONNECTED',
  };
}

/**
 * The only path from a public-apis row to VERIFIED_FREE:
 * complete per-provider evidence. Returns the assessment;
 * the row itself is never mutated into a free claim.
 */
export function triagePublicApisRow(
  row: PublicApisRow, evidence: ProviderEvidence | undefined,
): TriageAssessment {
  if (row.excluded) {
    return {
      freeStatus: 'REJECTED_EXCLUDED', missing: [],
      verifiedFree: false, note: 'Excluded provider, never imported.',
    };
  }
  if (row.duplicate || row.inSeed760) {
    return {
      freeStatus: 'UNKNOWN_TRIAGE', missing: [],
      verifiedFree: false,
      note: row.duplicate
        ? 'In-list duplicate; counted once, never as a new provider.'
        : 'Already in the audited 760 seed; not a new provider.',
    };
  }
  return assessEvidence(evidence);
}

export const PUBLIC_APIS_PLANS: FetchPlan[] = [
  {
    lane: 15, purpose: 'Fetch the single public-apis README for offline triage parsing',
    method: 'GET',
    url: 'https://raw.githubusercontent.com/public-apis/public-apis/master/README.md',
    auth: 'KEYLESS', envVarName: null,
    licence: 'List licence does not cover listed APIs; per-provider licence UNKNOWN_TRIAGE until evidenced',
    quota: 'UNKNOWN', status: 'NOT_CONNECTED', executed: false,
    guard: `${PLAN_GUARD} One file only; never crawl listed provider sites in bulk — evidence is gathered per provider, bounded.`,
  },
];

export function publicApisProblems(r: PublicApisParseResult): string[] {
  const out = [...r.problems];
  const c = r.counts;
  if (Object.values(c.byAuth).reduce((a, b) => a + b, 0) !== c.total)
    out.push('auth counts do not sum');
  if (c.httpsYes + c.httpsNo + c.httpsUnknown !== c.total)
    out.push('https counts do not sum');
  if (c.inSeed760 + c.duplicates + c.excluded
    + c.newCandidatesUnknownTriage !== c.total)
    out.push('dedupe counts do not sum');
  if (r.rows.some((row) => row.freeStatus !== 'UNKNOWN_TRIAGE'
    || row.countsToward2100Now !== false))
    out.push('imported row claimed free/countable without evidence');
  return out;
}

export function publicApisCanExecute(): false { return false; }
