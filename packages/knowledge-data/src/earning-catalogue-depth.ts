/** Earning catalogue depth + next-member prep queue
 *  (lane earning-catalogue-beyond9, 2026-12-15).
 *
 *  Walkthroughs #1-#9 are built (Honeygain, Swagbucks,
 *  Brave Rewards, Surveys, Cointiply, Kryptex, Freecash,
 *  KashKick, Mistplay). Fetch is the parked #10 member
 *  and is handled by its own lane — it is named here as
 *  parked and deliberately NOT queued or walked through
 *  again. This module answers the next question only:
 *  after Fetch, which catalogued members are the best
 *  prepared candidates for a future walkthrough, and
 *  what evidence supports that order?
 *
 *  DERIVED, NOT INVENTED: every fact below is computed
 *  from earning-sources.ts registry fields (state,
 *  category, platform, payouts, risk flags, eligibility)
 *  already checked into this repo. No new vendor fact,
 *  term, minimum, fee or rate is asserted. Profitability
 *  is UNKNOWN for every member: the queue order is a
 *  preparation order (no capital, no spend,
 *  phone-runnable, recorded payout route, fewer recorded risk
 *  flags, registry order), never an earnings ranking.
 *  No return, yield or earnings figure is stated.
 *
 *  OBSERVATION-ONLY: MTI6 catalogues and prepares only.
 *  It does not join, sign up, install, play, deposit,
 *  gamble, spend, withdraw or connect an account or
 *  wallet for any queued member. Live seam
 *  NOT_CONNECTED, canExecute false. The owner alone
 *  decides whether to join, outside MTI6, after
 *  verifying current terms on the official site.
 *  DISCOVERED is not VERIFIED; no payout has been
 *  observed for any queued member. Single home shared
 *  web + Expo mobile; src shim re-exports this file. */
import {
  EARNING_SOURCES, earningSourcesSummary,
  type EarningCategory, type EarningSource,
} from './earning-sources';

export const CATALOGUE_DEPTH_CHECKED_AT = '2026-12-15';
export const CATALOGUE_DEPTH_PROVENANCE =
  'Derived only from earning-sources.ts registry fields (checked 2026-12-14) plus the built walkthrough sequence #1-#9 and Fetch parked as #10 in its own lane. Queue order is preparation evidence, not profitability: profitability UNKNOWN for every member, no earnings figure stated, current vendor terms UNVERIFIED until the owner reads them on the official site.';

/** Walkthrough subjects already built, #1-#9. Surveys
 *  (#4) covers all seven SURVEY_RESEARCH panels as one
 *  walkthrough, so none of them is queued again. */
export const BUILT_WALKTHROUGH_IDS: readonly string[] = [
  'honeygain', 'swagbucks', 'brave-rewards',
  'prolific', 'survey-junkie', 'branded-surveys', 'pinecone',
  'respondent', 'usertesting', 'dscout',
  'cointiply', 'kryptex', 'freecash', 'kashkick', 'mistplay',
];

/** Parked #10: handled by the Fetch lane, never queued
 *  or duplicated here. */
export const PARKED_NEXT_ID = 'fetch';

export type CatalogueDeferReason =
  | 'BUILT_WALKTHROUGH'
  | 'PARKED_FETCH_LANE'
  | 'CLOSED_DO_NOT_JOIN'
  | 'UNCONFIRMED'
  | 'CAPITAL_OR_HARDWARE'
  | 'DISCOVERY_ONLY_NO_PAYOUT'
  | 'AUDIENCE_SKILL_OR_CLIENT'
  | 'WALLET_OR_TOKEN_GATED'
  | 'US_EXCLUDED_RECORDED'
  | 'DEPENDENCY_HUB_NOT_EARNER';

export interface CatalogueQueueMember {
  /** Preparation order after Fetch. Not an earnings rank. */
  prepOrder: number;
  id: string;
  name: string;
  category: EarningCategory;
  truth: 'DISCOVERED';
  evidence: 'DISCOVERED';
  profitability: 'UNKNOWN';
  officialUrl: string;
  /** Payout route exactly as recorded; a description,
   *  never a promise and never an amount. */
  payoutRouteRecorded: string;
  platformRecorded: string;
  /** Android recorded in the registry platform field. */
  phoneRunnableRecorded: boolean;
  /** Cashback-style: value only follows spending the
   *  owner already planned. Never a reason to spend. */
  spendRequiredRecorded: boolean;
  riskFlags: string[];
  eligibilityRecorded: string;
  /** Derived preparation evidence, in plain words. */
  whyNext: string[];
  /** What must be verified before any walkthrough. */
  blockersBeforeWalkthrough: string[];
  state: 'CATALOGUE_PREP_ONLY';
  liveSeam: 'NOT_CONNECTED';
  canExecute: false;
}

const CAPITAL_CATEGORIES: ReadonlySet<EarningCategory> = new Set([
  'MINING', 'BANDWIDTH_COMPUTE', 'STORAGE_DEPIN_NODE',
  'STAKING_YIELD_DISCOVERY',
]);
const AUDIENCE_CATEGORIES: ReadonlySet<EarningCategory> = new Set([
  'FREELANCE_GIG', 'CONTENT', 'AFFILIATE', 'SOCIAL_FI',
]);
const QUEUE_CATEGORIES: ReadonlySet<EarningCategory> = new Set([
  'GIFT_REWARDS', 'BROWSER_REWARDS', 'FAUCET', 'CASHBACK',
  'LEARN_TO_EARN',
]);

function deferReason(s: EarningSource): CatalogueDeferReason | null {
  if (BUILT_WALKTHROUGH_IDS.includes(s.id)) return 'BUILT_WALKTHROUGH';
  if (s.id === PARKED_NEXT_ID) return 'PARKED_FETCH_LANE';
  if (s.state === 'CLOSED_DO_NOT_JOIN') return 'CLOSED_DO_NOT_JOIN';
  if (s.state === 'UNCONFIRMED') return 'UNCONFIRMED';
  if (/not for us|us persons excluded|us excluded|us exclusion|us restricted|us\/canada restrictions/i
    .test(`${s.eligibility} ${s.riskFlags.join(' ')}`)) {
    return 'US_EXCLUDED_RECORDED';
  }
  if (/^none/i.test(s.payouts) || s.category === 'AIRDROP_DISCOVERY') {
    return 'DISCOVERY_ONLY_NO_PAYOUT';
  }
  if (CAPITAL_CATEGORIES.has(s.category)) return 'CAPITAL_OR_HARDWARE';
  if (AUDIENCE_CATEGORIES.has(s.category)) return 'AUDIENCE_SKILL_OR_CLIENT';
  if (s.category === 'PLAY_AND_EARN'
    || /wallet required|wallet to withdraw/i.test(s.eligibility)) {
    return 'WALLET_OR_TOKEN_GATED';
  }
  if (/micro-wallet collecting/i.test(s.description)) {
    return 'DEPENDENCY_HUB_NOT_EARNER';
  }
  if (!QUEUE_CATEGORIES.has(s.category)) return 'AUDIENCE_SKILL_OR_CLIENT';
  return null;
}

/** Cash/bank route recorded before gift-card-only before
 *  points/crypto-only: a verifiability preference for
 *  preparation, explicitly not a value claim. */
function payoutRouteTier(s: EarningSource): number {
  if (/paypal|bank|venmo|zelle|check/i.test(s.payouts)) return 0;
  if (/gift card|prepaid|visa/i.test(s.payouts)) return 1;
  return 2;
}

function whyNext(s: EarningSource): string[] {
  const why: string[] = [];
  why.push(/android/i.test(s.platform)
    ? 'Android recorded in the registry, so it is phone-runnable on the owner phone class without new hardware.'
    : 'No Android app recorded; web use on a phone is UNVERIFIED and must be checked before any walkthrough.');
  why.push(s.category === 'CASHBACK'
    ? 'Cashback shape: value only follows spending already planned, so it queues behind no-spend members and is never a reason to spend.'
    : 'No deposit, purchase or capital step is recorded in the registry entry.');
  why.push(`Recorded payout route: ${s.payouts}. A route description only; no amount is stated or promised.`);
  why.push(s.riskFlags.length === 0
    ? 'No risk flags recorded — that is an absence of evidence, not evidence of safety.'
    : `${s.riskFlags.length} recorded risk flag(s) travel with this member and are shown, not hidden.`);
  return why;
}

const BLOCKERS: readonly string[] = [
  'Verify current eligibility, region, payout route, minimum, fees and timing on the official site; registry terms are UNVERIFIED current terms.',
  'Pick the payout route before earning anything, so a balance is never stranded below a gate for a route the owner cannot use.',
  'Owner joins himself, outside MTI6, one account, no VPN; bots never sign up, install, play, deposit, gamble, spend or handle credentials, ID documents or card codes.',
  'A walkthrough is built only when the owner picks this member; queue position alone authorizes nothing.',
];

export interface CatalogueDepth {
  total: number;
  joinableByOwner: number;
  closedDoNotJoin: number;
  unconfirmed: number;
  verified: number;
  builtWalkthroughMembers: number;
  parkedNextId: string;
  queueEligible: number;
  deferredByReason: Record<CatalogueDeferReason, number>;
  byCategory: Record<string, number>;
  queue: CatalogueQueueMember[];
  canExecute: false;
  liveSeam: 'NOT_CONNECTED';
  checkedAt: string;
  display: string;
}

/** Full catalogue census + preparation queue after the
 *  parked Fetch member. Deterministic: no-spend
 *  before spend-required, phone-runnable next, recorded
 *  payout-route verifiability, fewer recorded risk
 *  flags, then registry order as the final tiebreak. */
export function earningCatalogueDepth(queueLimit = 8): CatalogueDepth {
  const summary = earningSourcesSummary();
  const deferredByReason = {
    BUILT_WALKTHROUGH: 0, PARKED_FETCH_LANE: 0,
    CLOSED_DO_NOT_JOIN: 0, UNCONFIRMED: 0,
    CAPITAL_OR_HARDWARE: 0, DISCOVERY_ONLY_NO_PAYOUT: 0,
    AUDIENCE_SKILL_OR_CLIENT: 0, WALLET_OR_TOKEN_GATED: 0,
    US_EXCLUDED_RECORDED: 0, DEPENDENCY_HUB_NOT_EARNER: 0,
  } satisfies Record<CatalogueDeferReason, number>;
  const eligible: { s: EarningSource; index: number }[] = [];
  EARNING_SOURCES.forEach((s, index) => {
    const reason = deferReason(s);
    if (reason) deferredByReason[reason] += 1;
    else eligible.push({ s, index });
  });
  eligible.sort((a, b) => {
    const spend = Number(a.s.category === 'CASHBACK')
      - Number(b.s.category === 'CASHBACK');
    if (spend !== 0) return spend;
    const phone = Number(/android/i.test(b.s.platform))
      - Number(/android/i.test(a.s.platform));
    if (phone !== 0) return phone;
    const route = payoutRouteTier(a.s) - payoutRouteTier(b.s);
    if (route !== 0) return route;
    const risks = a.s.riskFlags.length - b.s.riskFlags.length;
    if (risks !== 0) return risks;
    return a.index - b.index;
  });
  const queue = eligible.slice(0, queueLimit).map(({ s }, i) => ({
    prepOrder: i + 1,
    id: s.id,
    name: s.name,
    category: s.category,
    truth: 'DISCOVERED' as const,
    evidence: 'DISCOVERED' as const,
    profitability: 'UNKNOWN' as const,
    officialUrl: s.officialUrl,
    payoutRouteRecorded: s.payouts,
    platformRecorded: s.platform,
    phoneRunnableRecorded: /android/i.test(s.platform),
    spendRequiredRecorded: s.category === 'CASHBACK',
    riskFlags: [...s.riskFlags],
    eligibilityRecorded: s.eligibility,
    whyNext: whyNext(s),
    blockersBeforeWalkthrough: [...BLOCKERS],
    state: 'CATALOGUE_PREP_ONLY' as const,
    liveSeam: 'NOT_CONNECTED' as const,
    canExecute: false as const,
  }));
  return {
    total: summary.total,
    joinableByOwner: summary.joinableByOwner,
    closedDoNotJoin: summary.closedDoNotJoin,
    unconfirmed: summary.unconfirmed,
    verified: summary.verified,
    builtWalkthroughMembers: deferredByReason.BUILT_WALKTHROUGH,
    parkedNextId: PARKED_NEXT_ID,
    queueEligible: eligible.length,
    deferredByReason,
    byCategory: summary.byCategory,
    queue,
    canExecute: false,
    liveSeam: 'NOT_CONNECTED',
    checkedAt: CATALOGUE_DEPTH_CHECKED_AT,
    display:
      `Catalogue depth: ${summary.total} catalogued, ${summary.verified} verified, `
      + `walkthroughs #1-#9 built, Fetch parked as #10 in its own lane, `
      + `${eligible.length} members eligible for the preparation queue after Fetch; `
      + `next prepared candidate ${queue[0]?.name ?? 'UNKNOWN'} (preparation order, `
      + 'profitability UNKNOWN) · observation-only NOT_CONNECTED',
  };
}

export const CATALOGUE_DEPTH_LAWS = [
  'Preparation order is not an earnings ranking: profitability is UNKNOWN for every queued member and no return, yield or earnings figure is stated.',
  'Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock; cashback queues only behind no-spend members and only for spending already planned.',
  'Fetch is parked as #10 in its own lane and is not queued or walked through here; built walkthrough members #1-#9 are never re-queued.',
  'Owner joins himself, outside MTI6, after verifying current terms on the official site; bots catalogue and prepare only, observation-only NOT_CONNECTED, canExecute false.',
  'DISCOVERED is not VERIFIED and no payout has been observed for any queued member; recorded risk flags and eligibility travel with every member.',
] as const;
