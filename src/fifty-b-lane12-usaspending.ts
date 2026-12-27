/* Fifty lane 12 (Dec 27): USAspending depth over lanes5-8-lane5
 * (agencies + basic awards parse). New here: spending_by_award POST
 * body builder with allowlisted fields/filters, extended award parse,
 * fiscal-year helper, recipient-search plan. Keyless public API, but
 * it timed out on the 2026-12-13 probe — NOT_CONNECTED, never claimed
 * live. Truth discipline: award amount = obligated total to date,
 * NOT outlays/cash paid; federal data lags and is restated; a missing
 * amount is NO_DATA, never $0. Observation only, no execution. */
import { isRec, str, num, cap } from './lanes5-8-core';

export const USASPENDING_STATE = 'NOT_CONNECTED' as const;
export const USASPENDING_CAN_EXECUTE = false as const;
export const USASPENDING_BASE = 'https://api.usaspending.gov/api/v2';

/** Federal fiscal year: Oct 1 start. FY2027 = 2026-10-01..2027-09-30. */
export function federalFiscalYear(dateIso: string): number | null {
  const m = dateIso.match(/^(\d{4})-(\d{2})-\d{2}/);
  if (!m) return null;
  const y = Number(m[1]); const mo = Number(m[2]);
  return mo >= 10 ? y + 1 : y;
}
export const AWARD_TYPE_CODES = {
  contracts: ['A', 'B', 'C', 'D'], grants: ['02', '03', '04', '05'],
  loans: ['07', '08'], directPayments: ['06', '10'], other: ['09', '11'],
} as const;
export type AwardGroup = keyof typeof AWARD_TYPE_CODES;
const AWARD_FIELDS = ['Award ID', 'Recipient Name', 'Award Amount', 'Awarding Agency',
  'Start Date', 'End Date', 'Award Type', 'generated_internal_id'] as const;

export interface AwardSearchPlan {
  url: string; method: 'POST'; body: Record<string, unknown>;
  state: 'NOT_CONNECTED'; truth: string;
}
/** Build (never send) a spending_by_award request. Page/limit capped,
 * keyword bounded, date window required so no unbounded scan is built. */
export function awardSearchPlan(opts: {
  group: AwardGroup; startDate: string; endDate: string;
  keyword?: string; agency?: string; page?: number; limit?: number;
}): AwardSearchPlan | { error: string } {
  const d = /^\d{4}-\d{2}-\d{2}$/;
  if (!d.test(opts.startDate) || !d.test(opts.endDate) || opts.startDate > opts.endDate)
    return { error: 'bounded start<=end date window required' };
  const filters: Record<string, unknown> = {
    award_type_codes: [...AWARD_TYPE_CODES[opts.group]],
    time_period: [{ start_date: opts.startDate, end_date: opts.endDate }],
  };
  const kw = opts.keyword?.trim().slice(0, 80);
  if (kw) filters.keywords = [kw];
  const agency = opts.agency?.trim().slice(0, 120);
  if (agency) filters.agencies = [{ type: 'awarding', tier: 'toptier', name: agency }];
  return {
    url: `${USASPENDING_BASE}/search/spending_by_award/`, method: 'POST',
    body: { filters, fields: [...AWARD_FIELDS], page: cap(opts.page ?? 1, 20),
      limit: cap(opts.limit ?? 25, 100), sort: 'Award Amount', order: 'desc', subawards: false },
    state: 'NOT_CONNECTED',
    truth: 'Plan only; amount = obligated to date, not outlays/cash; probe owed (2026-12-13 timeout on record)',
  };
}
export interface UsaAward {
  awardId: string | null; recipient: string | null; amount: number | null;
  agency: string | null; startDate: string | null; endDate: string | null;
  awardType: string | null; internalId: string | null; truth: string;
}
export function parseUsaAwardsExtended(raw: unknown, limit = 25):
  { awards: UsaAward[]; hasNext: boolean | null } | null {
  if (!isRec(raw) || !Array.isArray(raw.results)) return null;
  const awards = (raw.results as unknown[]).filter(isRec).slice(0, cap(limit, 100)).map((a) => ({
    awardId: str(a['Award ID']), recipient: str(a['Recipient Name']),
    amount: num(a['Award Amount']), agency: str(a['Awarding Agency']),
    startDate: str(a['Start Date']), endDate: str(a['End Date']),
    awardType: str(a['Award Type']), internalId: str(a.generated_internal_id),
    truth: 'Obligated amount as reported; not cash paid; null amount = NO_DATA',
  }));
  const meta = isRec(raw.page_metadata) ? raw.page_metadata : null;
  return { awards, hasNext: meta && typeof meta.hasNext === 'boolean' ? meta.hasNext : null };
}
/** Recipient autocomplete plan (POST). Names are as-reported by
 * agencies; similar names are not merged or identity-resolved here. */
export function recipientSearchPlan(name: string): AwardSearchPlan | { error: string } {
  const n = name.trim().slice(0, 100);
  if (n.length < 3) return { error: 'recipient name too short' };
  return { url: `${USASPENDING_BASE}/recipient/`, method: 'POST',
    body: { keyword: n, limit: 10, page: 1 }, state: 'NOT_CONNECTED',
    truth: 'Plan only; recipient names as-reported, no identity merge' };
}
export const USASPENDING_TRUTH = 'US federal spending as reported to USAspending; NOT_CONNECTED until dated probe; obligations != outlays; observation only';
