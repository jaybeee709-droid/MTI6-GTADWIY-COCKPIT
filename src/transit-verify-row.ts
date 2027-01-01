/* Bot20/30 transit verify — rest of world, 2026-12-30 (retry).
 *
 * REPO-FIRST, not duplicated: src/world-reality-transit.ts already
 * registers 1 index leg + 55 authorities (NA 13, Europe 17, Asia
 * 11, Oceania 4, South America 5, Africa 5), every rest-of-world
 * row faded with auth/licence UNKNOWN and endpoint NO_DATA, plus
 * 6 coverage gap scopes and a 55-item tap queue. This file adds
 * ONLY the per-row verification record for the rest of world
 * (Asia + Oceania + South America + Africa = 25 named rows, plus
 * the 4 rest-of-world gap scopes), derived from that registry so
 * counts can never drift from it. North America, Europe and the
 * Mobility Database index leg are out of scope here.
 *
 * HONESTY: a verify row is a checklist, not evidence. Verdict
 * UNVERIFIED_FADED means feed/auth/licence are still unread —
 * UNKNOWN is never guessed keyless or keyed, no endpoint is
 * invented, nothing paints, predicted arrivals would never be
 * labelled positions, schedule would be labelled SCHEDULED.
 * Fetches nothing, scrapes nothing, signs up for nothing; a key,
 * if terms require one, is the owner's secure-box tap only, then
 * a dated probe. Execution DISABLED. */
import {
  TRANSIT_AUTHORITIES, transitCoverageRegister,
  type TransitAuthority, type TransitRegion,
} from './world-reality-transit';

export const TRANSIT_VERIFY_ROW_CAN_EXECUTE = false as const;
export const TRANSIT_VERIFY_ROW_DATE = '2026-12-30' as const;
export const TRANSIT_VERIFY_ROW_BOT = 'Bot20/30' as const;

/** Rest of world for this lane: everything named outside NA/EU. */
export const TRANSIT_VERIFY_REST_REGIONS: TransitRegion[] = [
  'ASIA', 'OCEANIA', 'SOUTH_AMERICA', 'AFRICA',
];

export type TransitVerifyVerdict =
  | 'UNVERIFIED_FADED'   // named, readable, inert; terms unread
  | 'GAP_NO_AUTHORITY';  // scope only; no authority named yet

export interface TransitVerifyRow {
  id: string;               // verify:<authorityId> | verify:gap:...
  authorityId: string | null;
  label: string;
  country: string;
  city: string;
  region: string;
  verdict: TransitVerifyVerdict;
  state: 'FADED_INERT' | 'GAP';
  /** Copied truth, never upgraded here. */
  auth: string;
  licence: string;
  endpoint: string;         // NO_DATA until a dated probe records one
  positionTruth: string;    // NO_DATA on every row today
  canPaintObserved: false;
  candidateFeedKinds: string[];
  verifiedFeedKinds: string[];
  /** Ordered verification checklist; step 3 only if keyed. */
  verifySteps: string[];
  /** Extra thing verification itself must settle, or NO_DATA. */
  openQuestion: string;
  whatTurnsItOn: string;
  signupByClaude: false;
  canExecute: false;
}

const VERIFY_STEPS = [
  '1. Mobility Database index check: feed exists? GTFS / GTFS-RT / API?',
  '2. Read the feed terms: auth (keyless/keyed), licence, attribution',
  '3. Keyed only: owner sign-up + key paste via secure box (his tap)',
  '4. Dated probe; record the real endpoint + date, never invent one',
  '5. Classify truth: OBSERVED_POSITION vs PREDICTED_ARRIVAL vs '
    + 'SCHEDULE_ONLY — predicted/schedule never paints a vehicle',
];

const ON_NAMED =
  'Bright only after steps 1-5 with dated evidence. Until then '
  + 'faded/readable/inert: tap explains verification, paints '
  + 'nothing, UNKNOWN never zero.';
const ON_GAP =
  'Nothing to turn on: owner names a city/authority, then it '
  + 'enters as a faded row and runs the same 5 steps. Informal-'
  + 'transit data is never fabricated to fill the gap.';

/** Rows where the publisher itself is part of verification
 *  (flagged in the registry evidence, restated not invented). */
const OPEN_QUESTIONS: Record<string, string> = {
  'bangkok-bma':
    'Which operator feed (if any) BMA itself publishes is part '
    + 'of verification — city authority class, feed unproven.',
  'nairobi-nms':
    'Current authority/feed publisher for Nairobi transit is '
    + 'part of verification — nothing assumed.',
};

const namedRow = (a: TransitAuthority): TransitVerifyRow => ({
  id: `verify:${a.id}`, authorityId: a.id, label: a.label,
  country: a.country, city: a.city, region: a.region,
  verdict: 'UNVERIFIED_FADED', state: 'FADED_INERT',
  auth: a.auth, licence: a.licence, endpoint: a.endpoint,
  positionTruth: a.positionTruth, canPaintObserved: false,
  candidateFeedKinds: [...a.candidateFeedKinds],
  verifiedFeedKinds: [...a.verifiedFeedKinds],
  verifySteps: [...VERIFY_STEPS],
  openQuestion: OPEN_QUESTIONS[a.id] ?? 'NO_DATA',
  whatTurnsItOn: ON_NAMED,
  signupByClaude: false, canExecute: false,
});

const REST_GAP_IDS = [
  'gap:middle-east-central-asia', 'gap:asia-other',
  'gap:oceania-south-america-other', 'gap:africa-other',
];

const gapRows = (): TransitVerifyRow[] =>
  transitCoverageRegister()
    .filter(r => REST_GAP_IDS.includes(r.id))
    .map(r => ({
      id: `verify:${r.id}`, authorityId: null, label: r.place,
      country: r.country, city: r.place, region: r.region,
      verdict: 'GAP_NO_AUTHORITY' as const, state: 'GAP' as const,
      auth: 'UNKNOWN', licence: 'UNKNOWN', endpoint: 'NO_DATA',
      positionTruth: 'NO_DATA', canPaintObserved: false as const,
      candidateFeedKinds: [], verifiedFeedKinds: [],
      verifySteps: [...VERIFY_STEPS], openQuestion: r.truthNote,
      whatTurnsItOn: ON_GAP,
      signupByClaude: false as const, canExecute: false as const,
    }));

/** 25 named + 4 gap = 29 verify rows, registry-derived. */
export const TRANSIT_VERIFY_ROWS: TransitVerifyRow[] = [
  ...TRANSIT_AUTHORITIES
    .filter(a => TRANSIT_VERIFY_REST_REGIONS.includes(a.region))
    .map(namedRow),
  ...gapRows(),
];

export const transitVerifyRow = (authorityId: string):
  TransitVerifyRow | null =>
  TRANSIT_VERIFY_ROWS.find(r => r.authorityId === authorityId) ?? null;

export function transitVerifyCounts(): {
  total: number; named: number; gap: number;
  byRegion: Record<string, number>;
  byVerdict: Record<TransitVerifyVerdict, number>;
  verified: number; canPaintObserved: number;
} {
  const byRegion: Record<string, number> = {};
  const byVerdict: Record<TransitVerifyVerdict, number> =
    { UNVERIFIED_FADED: 0, GAP_NO_AUTHORITY: 0 };
  for (const r of TRANSIT_VERIFY_ROWS) {
    byRegion[r.region] = (byRegion[r.region] ?? 0) + 1;
    byVerdict[r.verdict]++;
  }
  return {
    total: TRANSIT_VERIFY_ROWS.length,
    named: byVerdict.UNVERIFIED_FADED, gap: byVerdict.GAP_NO_AUTHORITY,
    byRegion, byVerdict,
    verified: TRANSIT_VERIFY_ROWS
      .filter(r => r.verifiedFeedKinds.length > 0).length,
    canPaintObserved: TRANSIT_VERIFY_ROWS
      .filter(r => r.canPaintObserved).length,
  };
}

/** Invariants: expected 11+4+5+5 named + 4 gap = 29, none verified. */
export function transitVerifyProblems(): string[] {
  const v: string[] = [];
  const c = transitVerifyCounts();
  if (c.total !== 29 || c.named !== 25 || c.gap !== 4)
    v.push(`expected 11+4+5+5 named + 4 gap = 29, got ${c.total}`);
  for (const [region, n] of [['ASIA', 11], ['OCEANIA', 4],
    ['SOUTH_AMERICA', 5], ['AFRICA', 5]] as const)
    if (TRANSIT_VERIFY_ROWS.filter(r => r.region === region
      && r.authorityId).length !== n)
      v.push(`${region}: expected ${n} named rows`);
  const ids = TRANSIT_VERIFY_ROWS.map(r => r.id);
  if (new Set(ids).size !== ids.length) v.push('duplicate verify ids');
  for (const r of TRANSIT_VERIFY_ROWS) {
    if (r.auth !== 'UNKNOWN' || !r.licence.startsWith('UNKNOWN'))
      v.push(`${r.id}: auth/licence must stay UNKNOWN until read`);
    if (r.endpoint !== 'NO_DATA' || r.positionTruth !== 'NO_DATA'
      || r.canPaintObserved || r.verifiedFeedKinds.length)
      v.push(`${r.id}: unverified row claims feed/position truth`);
    if (r.verifySteps.length !== 5 || !r.whatTurnsItOn
      || r.signupByClaude || r.canExecute)
      v.push(`${r.id}: checklist/tap/execution invariant broken`);
    if (r.region === 'NORTH_AMERICA' || r.region === 'EUROPE'
      || r.region === 'GLOBAL')
      v.push(`${r.id}: out-of-scope region in rest-of-world rows`);
  }
  return v;
}
