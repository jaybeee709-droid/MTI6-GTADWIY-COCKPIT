/* Earnings World map + recorded progress (2026-12-12, package 3;
 * moved to the shared single home 2026-12-13 for mobile/tablet
 * parity — web src/earnings-world.ts is now a shim, mobile
 * imports this same contract, no copy).
 * D4 location law (owner, 2026-11-23) is enforced here, in code:
 *  - PLACE_BOUND (Gig Economy / Local Money-Making / Rental):
 *    place-bound by nature, but a pin still needs a specific
 *    recorded opportunity with a real recorded location.
 *  - PIN_FROM_RECORD (Freelance / Side Hustles / Commerce /
 *    Content Creation / AI Service): a pin ONLY from a specific
 *    recorded opportunity's real location.
 *  - NEVER (the other 12 canonical categories): never carries
 *    location — a record in one of these can exist, its location
 *    fields are stripped at write time and it can never pin.
 * No invented pins, opportunities, or earnings: the recorded
 * store starts empty, so the map honestly shows zero pins until
 * discovery records a real opportunity. Gamified progress (XP /
 * level / missions) derives ONLY from recorded category visits
 * and recorded opportunity records — XP is a progress marker,
 * never earnings, and no amount/rate/APY field exists here.
 * Storage note: the load/record helpers below use web
 * localStorage and are
 * guarded; mobile must NOT call them — it persists through its
 * Lane B session store and uses validate/compute/pin helpers. */
import { EARNINGS_CATEGORIES } from './worlds-data';
import { levelForXp } from './level-curve';

/* Earnings location rules — owner decision D4 (2026-11-23),
 * moved here from src/world-data.ts so the rule table has one
 * home shared by web + mobile; world-data re-exports it. */
export type EarningsLocationRule = 'PLACE_BOUND' | 'PIN_FROM_RECORD' | 'NEVER';

export const EARNINGS_LOCATION_RULES: Record<string, EarningsLocationRule> = {
  'Gig Economy Opportunities': 'PLACE_BOUND',
  'Local Money-Making Opportunities': 'PLACE_BOUND',
  'Rental Opportunities': 'PLACE_BOUND',
  'Freelance Opportunities': 'PIN_FROM_RECORD',
  'Side Hustles': 'PIN_FROM_RECORD',
  'Commerce Opportunities': 'PIN_FROM_RECORD',
  'Content Creation Earnings': 'PIN_FROM_RECORD',
  'AI Service Opportunities': 'PIN_FROM_RECORD',
  Cashback: 'NEVER',
  'Reward Programs': 'NEVER',
  'Loyalty Points': 'NEVER',
  'Gift Cards': 'NEVER',
  Rebates: 'NEVER',
  Coupons: 'NEVER',
  'Referral Programs': 'NEVER',
  'Affiliate Programs': 'NEVER',
  'Survey Opportunities': 'NEVER',
  'Banking Bonuses': 'NEVER',
  'Savings Rewards': 'NEVER',
  'Promotional Offers': 'NEVER',
};

export function earningsLocationFor(category: string): EarningsLocationRule {
  return EARNINGS_LOCATION_RULES[category] ?? 'NEVER';
}

export const EARNINGS_OPP_STORE_KEY = 'mti6_earnings_opportunities_v1';
export const EARNINGS_PROGRESS_STORE_KEY = 'mti6_earnings_progress_v1';
export const XP_PER_CATEGORY_DISCOVERY = 10;
export const XP_PER_RECORDED_OPPORTUNITY = 15;

export interface EarningsOpportunity {
  id: string;
  category: string;
  title: string;
  /** Where it was found (source name / note) — provenance, required. */
  source: string;
  recordedAt: string;
  /** UNVERIFIED until a separate owner verification process. */
  truthState: 'UNVERIFIED';
  placeLabel?: string;
  lat?: number;
  lon?: number;
}

export interface EarningsVisit { count: number; firstAt: string; lastAt: string }

const isCategory = (c: string) => EARNINGS_CATEGORIES.includes(c);
const validLat = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= -90 && v <= 90;
const validLon = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= -180 && v <= 180;

/** THE pin provenance gate (D5, one gate every surface shares):
 *  a named source AND a parseable recordedAt, on the record
 *  itself. Beacon evidence, engine pins, immersive pins, the
 *  earnings map and the universal dashboard all call this —
 *  no surface invents its own provenance rule. A surface may
 *  add a stricter requirement (e.g. canonical found-by), never
 *  a weaker one. */
export function hasRecordProvenance(
  rec: { source?: string; recordedAt?: string } | null | undefined,
): boolean {
  return !!rec && typeof rec.source === 'string' && rec.source.trim().length > 0
    && typeof rec.recordedAt === 'string' && !Number.isNaN(Date.parse(rec.recordedAt));
}

/** A record pins ONLY when D4 allows its category to carry
 *  geography, the record passes the provenance gate, AND it
 *  carries a real recorded location. */
export function pinForRecord(rec: EarningsOpportunity): { lat: number; lon: number } | null {
  if (earningsLocationFor(rec.category) === 'NEVER') return null;
  if (!hasRecordProvenance(rec)) return null;
  if (!validLat(rec.lat) || !validLon(rec.lon)) return null;
  return { lat: rec.lat, lon: rec.lon };
}

export function pinRefusalReason(rec: EarningsOpportunity): string | null {
  if (pinForRecord(rec)) return null;
  if (earningsLocationFor(rec.category) === 'NEVER')
    return `D4: ${rec.category} NEVER carries location — no pin, ever.`;
  if (!hasRecordProvenance(rec))
    return 'Provenance gate (D5): no named source + recordedAt on this record — no pin until provenance is recorded.';
  return 'No real location recorded on this opportunity — no pin until discovery records one.';
}

export interface RecordOpportunityInput {
  category: string;
  title: string;
  source: string;
  placeLabel?: string;
  lat?: number;
  lon?: number;
}

export function validateOpportunityInput(
  input: RecordOpportunityInput,
): { ok: boolean; errors: string[]; record?: EarningsOpportunity } {
  const errors: string[] = [];
  if (!isCategory(input.category)) errors.push(`Unknown Earnings category: ${input.category}`);
  if (!input.title?.trim()) errors.push('Title is required — an unnamed opportunity is not a record.');
  if (!input.source?.trim()) errors.push('Source is required — provenance before pins.');
  const rule = earningsLocationFor(input.category);
  const hasLat = input.lat !== undefined && input.lat !== null && String(input.lat) !== '';
  const hasLon = input.lon !== undefined && input.lon !== null && String(input.lon) !== '';
  if (hasLat !== hasLon) errors.push('Latitude and longitude must be recorded together, or neither.');
  if (hasLat && !validLat(Number(input.lat))) errors.push('Latitude must be a number between -90 and 90.');
  if (hasLon && !validLon(Number(input.lon))) errors.push('Longitude must be a number between -180 and 180.');
  if (errors.length) return { ok: false, errors };
  const record: EarningsOpportunity = {
    id: `earn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    category: input.category,
    title: input.title.trim(),
    source: input.source.trim(),
    recordedAt: new Date().toISOString(),
    truthState: 'UNVERIFIED',
  };
  // D4: NEVER categories have location stripped at the write path.
  if (rule !== 'NEVER') {
    if (input.placeLabel?.trim()) record.placeLabel = input.placeLabel.trim();
    if (hasLat && hasLon) { record.lat = Number(input.lat); record.lon = Number(input.lon); }
  }
  return { ok: true, errors: [], record };
}

export function loadOpportunities(): EarningsOpportunity[] {
  try {
    const raw = localStorage.getItem(EARNINGS_OPP_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is EarningsOpportunity =>
        !!r && typeof r === 'object' &&
        isCategory((r as EarningsOpportunity).category) &&
        typeof (r as EarningsOpportunity).title === 'string' &&
        typeof (r as EarningsOpportunity).source === 'string',
    ).map((r) => ({ ...r, truthState: 'UNVERIFIED' as const }));
  } catch { return []; }
}

export function recordOpportunity(
  input: RecordOpportunityInput,
): { ok: boolean; errors: string[]; records: EarningsOpportunity[] } {
  const v = validateOpportunityInput(input);
  const existing = loadOpportunities();
  if (!v.ok || !v.record) return { ok: false, errors: v.errors, records: existing };
  const records = [v.record, ...existing].slice(0, 500);
  try { localStorage.setItem(EARNINGS_OPP_STORE_KEY, JSON.stringify(records)); } catch { /* in-memory */ }
  return { ok: true, errors: [], records };
}

export function loadEarningsVisits(): Record<string, EarningsVisit> {
  try {
    const raw = localStorage.getItem(EARNINGS_PROGRESS_STORE_KEY);
    if (!raw) return {};
    const p = JSON.parse(raw) as { visits?: Record<string, EarningsVisit> };
    if (!p?.visits || typeof p.visits !== 'object') return {};
    const out: Record<string, EarningsVisit> = {};
    for (const [k, v] of Object.entries(p.visits))
      if (isCategory(k) && v && Number.isFinite(v.count)) out[k] = v;
    return out;
  } catch { return {}; }
}

export function recordCategoryVisit(category: string, now = new Date()): Record<string, EarningsVisit> {
  const visits = loadEarningsVisits();
  if (!isCategory(category)) return visits;
  const at = now.toISOString();
  const prev = visits[category];
  visits[category] = prev
    ? { count: prev.count + 1, firstAt: prev.firstAt, lastAt: at }
    : { count: 1, firstAt: at, lastAt: at };
  try {
    localStorage.setItem(EARNINGS_PROGRESS_STORE_KEY, JSON.stringify({ version: 1, visits }));
  } catch { /* in-memory only */ }
  return visits;
}

export interface CategorySummary {
  category: string;
  rule: EarningsLocationRule;
  records: number;
  pins: number;
  visits: number;
  state: 'NO_DATA' | 'RECORDED';
}

export interface EarningsSummary {
  categories: CategorySummary[];
  totalRecords: number;
  totalPins: number;
  discovered: number;
  total: number;
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  missions: { id: string; label: string; done: boolean; progress: string }[];
}

export function computeEarningsSummary(
  records: EarningsOpportunity[],
  visits: Record<string, EarningsVisit>,
): EarningsSummary {
  const categories: CategorySummary[] = EARNINGS_CATEGORIES.map((category) => {
    const mine = records.filter((r) => r.category === category);
    return {
      category,
      rule: earningsLocationFor(category),
      records: mine.length,
      pins: mine.filter((r) => pinForRecord(r)).length,
      visits: visits[category]?.count ?? 0,
      state: mine.length > 0 ? 'RECORDED' : 'NO_DATA',
    };
  });
  const discovered = categories.filter((c) => c.visits > 0).length;
  const xp = discovered * XP_PER_CATEGORY_DISCOVERY + records.length * XP_PER_RECORDED_OPPORTUNITY;
  const placeBound = categories.filter((c) => c.rule === 'PLACE_BOUND');
  const pinCats = categories.filter((c) => c.rule !== 'NEVER');
  return {
    categories,
    totalRecords: records.length,
    totalPins: categories.reduce((n, c) => n + c.pins, 0),
    discovered,
    total: EARNINGS_CATEGORIES.length,
    xp,
    ...levelForXp(xp),
    missions: [
      { id: 'discover-5', label: 'Discover 5 of 20 Earnings categories', done: discovered >= 5, progress: `${discovered}/5 recorded visits` },
      { id: 'discover-20', label: 'Discover all 20 Earnings categories', done: discovered >= 20, progress: `${discovered}/20 recorded visits` },
      { id: 'first-record', label: 'Record the first discovered opportunity', done: records.length >= 1, progress: `${records.length} recorded opportunit${records.length === 1 ? 'y' : 'ies'}` },
      { id: 'first-pin', label: 'First honest map pin (real recorded location)', done: categories.some((c) => c.pins > 0), progress: `${categories.reduce((n, c) => n + c.pins, 0)} pin(s) from recorded locations` },
      { id: 'place-bound', label: 'Record an opportunity in each place-bound lane', done: placeBound.every((c) => c.records > 0), progress: `${placeBound.filter((c) => c.records > 0).length}/3 place-bound lanes recorded` },
      { id: 'pin-lanes', label: 'Record an opportunity in every pin-eligible lane', done: pinCats.every((c) => c.records > 0), progress: `${pinCats.filter((c) => c.records > 0).length}/8 pin-eligible lanes recorded` },
    ],
  };
}

export function earningsHonestyViolations(): string[] {
  const bad: string[] = [];
  const zero = computeEarningsSummary([], {});
  if (zero.xp !== 0 || zero.level !== 1 || zero.totalPins !== 0 || zero.totalRecords !== 0)
    bad.push('zero-state-not-zero');
  if (zero.categories.length !== 20) bad.push('not-20-categories');
  const counts = { PLACE_BOUND: 0, PIN_FROM_RECORD: 0, NEVER: 0 } as Record<EarningsLocationRule, number>;
  for (const c of zero.categories) counts[c.rule] += 1;
  if (counts.PLACE_BOUND !== 3 || counts.PIN_FROM_RECORD !== 5 || counts.NEVER !== 12)
    bad.push(`d4-counts-${counts.PLACE_BOUND}-${counts.PIN_FROM_RECORD}-${counts.NEVER}`);
  // A NEVER record with coordinates must never pin, and its
  // location must be stripped by validation.
  const never = validateOpportunityInput({
    category: 'Cashback', title: 'x', source: 'y', placeLabel: 'Somewhere', lat: 40, lon: -73,
  });
  if (!never.ok || !never.record || never.record.lat !== undefined || pinForRecord(never.record))
    bad.push('never-category-pinned-or-kept-location');
  const noLoc = validateOpportunityInput({ category: 'Gig Economy Opportunities', title: 'x', source: 'y' });
  if (!noLoc.ok || !noLoc.record || pinForRecord(noLoc.record)) bad.push('pin-without-location');
  // D5: coordinates without provenance never pin, on any surface.
  const bare: EarningsOpportunity = {
    id: 'bare', category: 'Gig Economy Opportunities', title: 'x', source: ' ',
    recordedAt: 'not-a-date', truthState: 'UNVERIFIED', lat: 40, lon: -73,
  };
  if (pinForRecord(bare) || hasRecordProvenance(bare)) bad.push('provenance-free-record-pinned');
  if (!pinRefusalReason(bare)?.includes('Provenance gate')) bad.push('provenance-refusal-unnamed');
  const text = JSON.stringify(zero.missions);
  if (/guaranteed|win ?rate|apy|expected return/i.test(text)) bad.push('forbidden-claim');
  return bad;
}

/** STAR earnings line — recorded records only; no amount, rate, or
 *  earnings is ever claimed. Zero records reads NO_DATA honestly. */
export function earningsStarLine(): string {
  const s = computeEarningsSummary(loadOpportunities(), loadEarningsVisits());
  const placeBound = s.categories.filter((c) => c.rule === 'PLACE_BOUND').length;
  const pinFromRecord = s.categories.filter((c) => c.rule === 'PIN_FROM_RECORD').length;
  const never = s.categories.filter((c) => c.rule === 'NEVER').length;
  return `Earnings World: ${s.total} categories (D4 location law: ${placeBound} place-bound, ${pinFromRecord} pin only from a specific recorded opportunity, ${never} never carry location). Recorded on this device: ${s.totalRecords} opportunit${s.totalRecords === 1 ? 'y' : 'ies'} (UNVERIFIED), ${s.totalPins} honest map pin(s), ${s.discovered}/${s.total} categories discovered${s.totalRecords === 0 ? ' — NO_DATA until a real opportunity is recorded' : ''}. Opportunity/Jobs/Cashback harvest lanes rotate among the Tribe under STAR, lawful feeds only. No earnings amount, rate, or payout is claimed — bots discover and record, Daniel decides and acts; execution is DISABLED.`;
}
