/** Swagbucks walkthrough (lane earn-walk2, 2026-12-15):
 *  walkthrough #2 after Honeygain-first, mirroring the Honeygain
 *  playbook pattern (earnings-ventures-depth). Single home shared
 *  web + Expo mobile; src/swagbucks-walkthrough.ts is a shim.
 *
 *  GROUNDING: every vendor fact below derives from registries
 *  already in this repo — earning-sources (Swagbucks DISCOVERED,
 *  GIFT_REWARDS, "PayPal USD, gift cards", Web/Android/iOS,
 *  "Small, slow earnings; screen-outs common", region-limited,
 *  18+ most regions) and mining-knowledge TOP_STRATEGY rank 2
 *  gift-offerwall (names Swagbucks; one account, no VPN, never
 *  pay for an offer, screenshot terms first). Payout minimums,
 *  fees, point values and any crypto option are NOT recorded in
 *  this repo, so they read NOT RECORDED / UNVERIFIED here —
 *  never invented. DISCOVERED is not VERIFIED; nothing here
 *  claims a payout has happened.
 *
 *  HARD LINES: owner joins himself; bots prepare only, never
 *  sign up, never handle credentials. CAN_EXECUTE=false.
 *  No fake balances: recorded payouts NO_DATA until a verified
 *  payout (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is reserved
 *  for a verified payout and is not used on this surface.
 *  IndexedDB stays v3 (same localStorage evidence ledger as
 *  Honeygain, subjectId 'swagbucks', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const SWAGBUCKS_SUBJECT_ID = 'swagbucks';
export const SWAGBUCKS_CHECKED_AT = '2026-12-15';
export const SWAGBUCKS_PROVENANCE =
  'Derived from earning-sources.ts (Swagbucks DISCOVERED, checked in that registry) and mining-knowledge TOP_STRATEGY rank 2 gift-offerwall. Payout minimums/fees/point value/crypto: NOT RECORDED in this repo — UNVERIFIED vendor terms, re-check on the official site before joining.';

const source = EARNING_SOURCES.find((s) => s.id === 'swagbucks');
const playbook = TOP_STRATEGY.find((p) => p.id === 'gift-offerwall');

/** Registry truth, never upgraded by this surface. */
export const SWAGBUCKS_SOURCE = {
  id: SWAGBUCKS_SUBJECT_ID,
  name: source?.name ?? 'Swagbucks',
  category: source?.category ?? 'GIFT_REWARDS',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  playbookRank: playbook?.rank ?? null,
  playbookId: playbook?.id ?? null,
  playbookTitle: playbook?.title ?? 'NOT RECORDED',
  decisionRule: playbook?.decisionRule ?? 'NOT RECORDED',
  payoutState: playbook?.payoutState ?? 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
} as const;

// ------------------------------------------------ payout mode BEFORE earning
export interface SwagbucksPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'GIFT_CARD'>;
  label: string;
  /** Minimums are not in this repo: NOT RECORDED, never invented. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const SWAGBUCKS_PAYOUT_OPTIONS: SwagbucksPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — dollars',
    minimumLabel: 'Minimum payout: NOT RECORDED (UNVERIFIED — check official terms)',
    tradeoff: 'Plain dollars in an account you control, if the recorded payout route still holds. Fees and minimums are not recorded in MTI6, so do not plan around a number until you have read the current terms yourself.',
    badges: ['USD', 'MINIMUM NOT RECORDED'],
    provenance: 'Payout route recorded in earning-sources.ts ("PayPal USD, gift cards"); minimum/fees NOT RECORDED.',
  },
  {
    id: 'GIFT_CARD', label: 'Gift cards',
    minimumLabel: 'Minimum payout: NOT RECORDED (UNVERIFIED — check official terms)',
    tradeoff: 'Gift-card value only spends at that retailer and can expire or strand small balances. Only pick a card you would spend anyway; a card you never use is earnings converted to nothing.',
    badges: ['RETAILER-LOCKED', 'MINIMUM NOT RECORDED'],
    provenance: 'Payout route recorded in earning-sources.ts ("PayPal USD, gift cards"); minimum/fees NOT RECORDED.',
  },
];

export const SWAGBUCKS_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Choose how Swagbucks will pay you — PayPal dollars or gift cards — before you spend time earning points. Points in the account are a vendor IOU, not money you own, and switching your target later can strand points below a threshold you have not reached. Crypto payout is NOT RECORDED for Swagbucks in MTI6: if the site offers it, that is an UNVERIFIED vendor claim until you record the terms you saw.',
  starPrep: 'STAR prep, not a promise: for a first gift/offerwall source, proving a payout lands matters more than the amount — pick the route you will actually reach and spend. Returns are small and slow per the registry and are never guaranteed.',
  switchWarning: 'Switching payout target may strand points below the new threshold. Record the stranded amount if the app shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const SWAGBUCKS_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Swagbucks is recorded DISCOVERED, not VERIFIED: points for surveys, shopping, games, offers and receipts, with small, slow earnings and common screen-outs. Until a payout lands in an account you control and you record it here, treat the points balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout mode before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: SWAGBUCKS_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout mode first.',
    instruction: 'You join Swagbucks yourself, in your own name, on the official site/app only — never a link someone sent you. One account only, no VPN (rank-2 playbook decision rule). Bots never sign up for you and never handle your password; never share it in chat.' },
  { id: 'terms', label: 'Screenshot the terms first', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Before starting any offer, screenshot its terms, reward and deadline (rank-2 decision rule). Never pay for an offer and never give a card for a "free trial" without a cancel plan. Only start offers whose claimed reward over estimated hours beats the survey baseline.' },
  { id: 'snapshot', label: 'First points check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if it is tiny or unknown. A points snapshot is evidence, not income — points are an IOU until redeemed and landed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Swagbucks counts as earning: a known amount landing in PayPal or a gift card you control, recorded here. Everything before this was a vendor claim.' },
];

// ------------------------------------------------ risks (labelled honestly)
export interface SwagbucksRisk { id: string; title: string; detail: string; label: string }

export const SWAGBUCKS_RISKS: SwagbucksRisk[] = [
  { id: 'ban-vpn-multi', title: 'Account ban — VPN / multi-account', label: 'PLAYBOOK RULE',
    detail: 'Rank-2 decision rule: one account per platform, no VPN. Breaking it risks a ban and forfeited points; a banned balance is gone, not delayed.' },
  { id: 'screen-outs', title: 'Survey disqualifications', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flag: "Small, slow earnings; screen-outs common." Time spent screening out usually earns nothing — that time is the real cost.' },
  { id: 'time-vs-pay', title: 'Time-vs-pay honesty', label: 'RECORDED RISK FLAG',
    detail: 'Effective hourly pay is UNKNOWN until you record payouts and hours yourself; MTI6 states no rate. If recorded $/hour stays below your floor, the honest move is to stop — see risk locks.' },
  { id: 'privacy-data', title: 'Data / privacy', label: 'UNVERIFIED — READ TERMS',
    detail: 'Surveys, shopping and receipt features trade your answers and purchase data for points. What is collected and shared is NOT RECORDED in MTI6 — read the official privacy terms before joining and share only what you accept.' },
  { id: 'payout-delays', title: 'Payout delays / thresholds', label: 'NOT RECORDED',
    detail: 'Minimums, fees and payout timing are NOT RECORDED in this repo. Points below a redemption threshold can strand, and redemption can be delayed or denied under vendor terms — UNVERIFIED until you record the terms you saw.' },
  { id: 'paid-offers', title: 'Paid-offer traps', label: 'PLAYBOOK RULE',
    detail: 'Never pay for an offer; no card for "free trials" without a cancel plan. Paying to unlock earnings is a stop signal, not a strategy.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:swagbucks');
const activeHour = STRATEGY_PLAYS.find((p) => p.id === 'active-hour');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single score. */
export const SWAGBUCKS_INTEL = {
  opportunityId: 'earn:swagbucks',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Swagbucks terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only.',
  },
  nextOwnerStep: intel?.nextOwnerStep
    ?? 'Owner reviews prepared card and joins himself if he chooses; bots never sign up.',
  seams: intel?.seams ?? { recorded: 'RECORDED' as const, live: 'NOT_CONNECTED' as const },
  capitalStage: seedStage
    ? { stage: seedStage.stage, id: seedStage.id, title: seedStage.title,
        entryEvidence: seedStage.entryEvidence, guardrail: seedStage.guardrail }
    : { stage: 1, id: 'seed', title: 'SEED — first recorded payouts',
        entryEvidence: 'NOT RECORDED', guardrail: 'In-app balance = $0 for planning until a payout lands.' },
  strategyPlay: activeHour
    ? { id: activeHour.id, title: activeHour.title, play: activeHour.play,
        downside: activeHour.downside, scaleGate: activeHour.scaleGate,
        riskLockIds: activeHour.riskLocks }
    : null,
  /** All six intel risk locks, shown in full (aligned with
   *  walkthroughs #3–#5 by the B3 honesty sweep; the
   *  active-hour play names its subset above). */
  riskLocks: RISK_LOCKS,
  canExecute: false as const,
};

// ------------------------------------------------ recorded-only quest derivation
export interface SwagbucksQuestProgress {
  done: number;
  total: number;
  stage: VentureStage;
  steps: { step: QuestStep; done: boolean; recordedAt: string | null; locked: boolean }[];
  payoutMode: PayoutModeId | null;
  payoutModeRecordedAt: string | null;
  verifiedPayouts: VentureEvidenceRecord[];
  unknownAmountPayouts: number;
  recordedPayoutLabel: string;
}

/** Progress recomputed from the shared evidence ledger every
 *  read, subject 'swagbucks' only. Amount null = UNKNOWN. */
export function deriveSwagbucksQuest(
  records: VentureEvidenceRecord[] = [],
): SwagbucksQuestProgress {
  const mine = records.filter((r) => r.subjectId === SWAGBUCKS_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = SWAGBUCKS_QUEST_STEPS.map((step) => {
    const rec = step.id === 'pick-mode'
      ? firstOf('PAYOUT_MODE_RECORDED')
      : step.id === 'payout'
        ? mine.find((r) => r.type === 'PAYOUT_RECEIVED' && r.amount !== null && r.destination) ?? null
        : firstOf(step.completesOn);
    return {
      step, done: rec !== null, recordedAt: rec?.recordedAt ?? null,
      locked: step.id === 'join' && !firstOf('PAYOUT_MODE_RECORDED'),
    };
  });
  const done = steps.filter((s) => s.done).length;
  const verifiedPayouts = mine.filter(
    (r) => r.type === 'PAYOUT_RECEIVED' && r.amount !== null && r.destination);
  const unknownAmountPayouts = mine.filter(
    (r) => r.type === 'PAYOUT_RECEIVED' && r.amount === null).length;
  const stage: VentureStage = verifiedPayouts.length > 0 ? 'PAID_VERIFIED'
    : firstOf('SETUP_ATTESTED') && firstOf('BALANCE_SNAPSHOT') ? 'RUNNING'
    : firstOf('JOIN_CONFIRMED') ? 'JOINED'
    : done > 0 ? 'PREPPING' : 'NOT_STARTED';
  const byCurrency = new Map<string, number>();
  for (const r of verifiedPayouts)
    byCurrency.set(r.currency ?? 'USD', (byCurrency.get(r.currency ?? 'USD') ?? 0) + (r.amount ?? 0));
  const recordedPayoutLabel = verifiedPayouts.length === 0
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. A points balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: SWAGBUCKS_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function swagbucksSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveSwagbucksQuest(records);
  return {
    subjectId: SWAGBUCKS_SUBJECT_ID,
    truth: SWAGBUCKS_SOURCE.truth,
    payoutModes: SWAGBUCKS_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: SWAGBUCKS_INTEL.capitalStage.id,
    assignmentState: SWAGBUCKS_INTEL.assignmentProposal.state,
    riskLocks: SWAGBUCKS_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: SWAGBUCKS_CHECKED_AT,
    display: quest.done === 0
      ? 'Swagbucks walkthrough #2 · DISCOVERED not VERIFIED · payout mode not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA'
      : `Swagbucks quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const SWAGBUCKS_LAWS = [
  'Owner joins himself — bots prepare only, never sign up, never handle credentials.',
  'Pick the payout mode (PayPal vs gift cards) before earning; minimums/fees NOT RECORDED until owner records official terms.',
  'One account, no VPN, never pay for an offer — ban and trap risks named before joining.',
  'Points are a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0.',
  'DISCOVERED is not VERIFIED; no balance is shown that is not real; CAN_EXECUTE=false.',
] as const;
