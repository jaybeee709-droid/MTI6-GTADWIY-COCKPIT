/** InboxDollars walkthrough (wave14 EARNING-11, 2026-12-16):
 *  walkthrough #11 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3), Surveys (#4), Cointiply (#5),
 *  Kryptex (#6), Freecash (#7), KashKick (#8), Mistplay
 *  (#9) and Fetch (#10), mirroring their playbook pattern.
 *  The TOP_STRATEGY ladder is complete at 6/6 — there is
 *  no rank 11 and none is invented here. The #11 pick is
 *  derived, not chosen freely: the earning catalogue-depth
 *  prep queue (derived from registry fields, profitability
 *  UNKNOWN) lists InboxDollars first after the parked
 *  Fetch #10, so it is the next prepared member.
 *  InboxDollars already has its earning-sources catalogue
 *  row (GIFT_REWARDS, DISCOVERED; no sibling copy, so no
 *  catalogueId), so no catalogue row is added and the
 *  source count stays 101. It has NO mining-gift-discovery
 *  entry, so grounding is the catalogue row alone and
 *  everything the catalogue does not state reads NOT
 *  RECORDED here, never filled in from memory. Single
 *  home shared web + Expo mobile;
 *  src/inboxdollars-walkthrough.ts is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  does not answer surveys, open offer emails, play
 *  games, take offers, deposit, gamble, spend, withdraw,
 *  sign up, install, or connect a wallet/account, and
 *  its live seam is NOT_CONNECTED. The owner alone
 *  decides whether to join, outside MTI6, and does every
 *  step himself.
 *
 *  GROUNDING: every vendor fact derives from the
 *  earning-sources catalogue row already in this repo —
 *  InboxDollars GIFT_REWARDS: "Cash-balance rewards for
 *  surveys, offers, games, emails", payouts "PayPal USD,
 *  prepaid Visa, gift cards", platforms "Web / Android /
 *  iOS", risk flags "Higher/conflicting minimums; slow
 *  payout", eligibility "US only, 18+; no VPN",
 *  official https://www.inboxdollars.com/.
 *
 *  NO RATE CLAIMS: MTI6 states no hourly rate, no
 *  per-survey amount, no minimum figure, and no expected
 *  earnings on this surface — the catalogue itself flags
 *  the minimums as higher/conflicting, so no minimum is
 *  named at all; effective pay is UNKNOWN until a payout
 *  lands and the owner records the time it took. Fees,
 *  payout timing, ID-check and account-closure terms are
 *  NOT RECORDED in this repo. DISCOVERED is not VERIFIED;
 *  MTI6 has observed no payout. One tension is shown,
 *  not hidden: a "cash balance" inside the app is a
 *  vendor IOU with a higher/conflicting gate in front of
 *  it and a slow payout behind it — the balance is not
 *  money until a known amount lands in a destination
 *  the owner controls. InboxDollars has no TOP_STRATEGY
 *  playbook, so intel profitability and effort honestly
 *  read UNKNOWN — no rank is borrowed from the rank-2
 *  playbook.
 *
 *  HARD LINES: never deposit, never gamble, never spend
 *  on an offer to earn, never pay to withdraw/unlock, no
 *  card for "free trials" without a cancel plan (and
 *  never through MTI6). Owner joins himself, outside
 *  MTI6, one account, no VPN; bots prepare only, never
 *  sign up, answer, play, install, or handle credentials,
 *  ID documents, card codes, or seed phrases.
 *  CAN_EXECUTE=false. No fake balances: recorded payouts
 *  NO_DATA until a verified payout (known amount +
 *  owner-controlled destination) is owner-recorded;
 *  UNKNOWN is null, never $0. Green is reserved for a
 *  verified payout and is not used on this surface.
 *  IndexedDB stays v3 (same localStorage venture-evidence
 *  ledger as #1–#10, subjectId 'inboxdollars', no new
 *  store). */
import { EARNING_SOURCES } from './earning-sources';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const INBOXDOLLARS_SUBJECT_ID = 'inboxdollars';
export const INBOXDOLLARS_CHECKED_AT = '2026-12-16';
export const INBOXDOLLARS_PROVENANCE =
  'Derived from earning-sources.ts (InboxDollars GIFT_REWARDS catalogue row; no sibling copy, no catalogueId) + earning-catalogue-depth.ts prep queue (InboxDollars first after parked Fetch #10; preparation order, profitability UNKNOWN). No mining-gift-discovery entry exists for InboxDollars, so no discovery fact is claimed. Minimums are flagged higher/conflicting in the catalogue, so no minimum figure is named; fees, payout timing, ID-check terms and any earnings rate: NOT STATED by MTI6 (no rate claims); effective pay UNKNOWN until a payout lands and the time spent is recorded. No TOP_STRATEGY playbook names InboxDollars, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'inboxdollars');

/** Registry truth, never upgraded by this surface. */
export const INBOXDOLLARS_SOURCE = {
  id: INBOXDOLLARS_SUBJECT_ID,
  name: source?.name ?? 'InboxDollars',
  category: source?.category ?? 'GIFT_REWARDS',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** No TOP_STRATEGY playbook names InboxDollars: rank
   *  is null, never borrowed from rank 2. */
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names InboxDollars',
  playbookPlay: 'NOT RECORDED',
  effort: 'NOT RECORDED',
  cost: 'NOT RECORDED in this repo beyond the catalogue risk flags (higher/conflicting minimums; slow payout)',
  risk: 'NOT RECORDED beyond catalogue risk flags',
  decisionRule: 'NOT RECORDED — owner verifies the current minimum on the official site first; MTI6 states no rate and no minimum figure',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  /** Cash-balance framing tension, shown. */
  labelNote: 'Catalogue calls this "cash-balance rewards", but the same row flags higher/conflicting minimums and slow payout — both are shown, neither is hidden. An in-app cash balance behind a conflicting gate is a vendor IOU, not money you own, until a known amount lands via PayPal, prepaid Visa, or gift card and you record it.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface InboxdollarsPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'GIFT_CARD'>;
  label: string;
  /** No minimum figure is named: catalogue flags conflict. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Two route kinds are recorded in this repo: PayPal USD,
 *  and card-shaped value (prepaid Visa, gift cards). No
 *  bank, Venmo, or crypto route is recorded for
 *  InboxDollars, so none is offered here. */
export const INBOXDOLLARS_PAYOUT_OPTIONS: InboxdollarsPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal USD — cash route recorded',
    minimumLabel: 'Minimum NOT NAMED: catalogue flags higher/conflicting minimums, so MTI6 states no figure — verify the current minimum, fees and timing on the official site before earning (UNVERIFIED current terms)',
    tradeoff: 'PayPal USD is the recorded cash route and spends anywhere PayPal does, unlike a store card. The recorded costs are the gate and the wait: higher/conflicting minimums and slow payout, so a balance can sit unwithdrawable for a long time. Record the landed amount and destination kind — never account details — in MTI6.',
    badges: ['PAYPAL USD RECORDED', 'MINIMUM CONFLICTING — VERIFY', 'SLOW PAYOUT RECORDED'],
    provenance: 'earning-sources.ts payouts "PayPal USD, prepaid Visa, gift cards" + risk flags. Current terms UNVERIFIED.',
  },
  {
    id: 'GIFT_CARD', label: 'Prepaid Visa / gift cards — card route recorded',
    minimumLabel: 'Minimum NOT NAMED: catalogue flags higher/conflicting minimums, so MTI6 states no figure — verify the current minimum, card terms and timing on the official site before earning (UNVERIFIED current terms)',
    tradeoff: 'Prepaid Visa and gift cards are recorded alongside PayPal. A gift card only spends at its store and a prepaid card carries its own terms (NOT RECORDED here), so pick this route only for value you already spend. Until the card lands and works, the balance is a vendor IOU. Record the landed amount and card kind — never the card code or number — in MTI6.',
    badges: ['PREPAID VISA RECORDED', 'GIFT CARDS RECORDED', 'CARD TERMS NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "PayPal USD, prepaid Visa, gift cards". Card terms NOT RECORDED; current terms UNVERIFIED.',
  },
];

export const INBOXDOLLARS_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick PayPal USD or the prepaid Visa / gift-card route — the only payout routes recorded for InboxDollars — and verify the current minimum, fees, timing, eligibility and account terms on the official site before you join or answer anything. The catalogue flags the minimums as higher/conflicting and the payout as slow, so earning toward an unverified gate strands the balance, and an in-app cash balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: this is surveys/offers/games/emails for a cash balance behind a higher, conflicting gate — only ever take offers that need no spending, never deposit or gamble to progress, and set your time line first. MTI6 states no rate, no minimum figure and no expected amount — anyone promising one is guessing. Never pay to unlock a payout; that turns free earning into spending.',
  switchWarning: 'Switching payout route may strand a balance below the other route gate, and slow payout means a switch restarts the wait. Record the stranded amount if the app shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const INBOXDOLLARS_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Web / Android / iOS, so the A14 can run it in the browser or as an app; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Surveys, games and offer emails use screen time, data and storage for the app; battery, data and storage impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Install only from official stores/site yourself and check the publisher — a lookalike listing or a sent link is a stop signal. Bots never install, sign up, answer, or play.',
    'Never buy hardware, storage, or an offer to earn, and never enter a password, ID document, card, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts platform field. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const INBOXDOLLARS_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'InboxDollars is recorded DISCOVERED, not VERIFIED: cash-balance rewards for surveys, offers, games and emails, payouts recorded as PayPal USD, prepaid Visa and gift cards, with higher/conflicting minimums and slow payout flagged. MTI6 states no rate, no minimum figure and no TOP_STRATEGY rank names InboxDollars. Until a known amount lands in a destination you control and you record it here, treat the in-app balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: INBOXDOLLARS_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN (US only, 18+ recorded). Never deposit, never gamble, never spend on an offer to earn, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, answer surveys, play games, install, or handle your password, ID documents, card, or seed phrase. Screenshot the minimum, fee and eligibility terms the site shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the minimum, fee, timing and eligibility terms before earning, and set your own time line: no-spend offers only, a daily minutes cap you choose, and stop at your line. The line is yours; MTI6 states no rate and no expected amount. An offer that needs a purchase, deposit, or gamble to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income; without the time your effective pay stays UNKNOWN, never assumed, and a balance below a higher/conflicting minimum may never become withdrawable.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment InboxDollars counts as earning: a known amount landing via your picked route (PayPal USD, prepaid Visa, or gift card) and working, recorded here (amount + destination kind, never account details or card codes). Everything before this was a vendor claim. A pending payout is not a landed payout, and slow payout is recorded — do not chase it with spending.' },
];

// ------------------------------------------------ venture-evidence path
export const INBOXDOLLARS_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys/Cointiply/Kryptex/Freecash/KashKick/Mistplay/Fetch (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId inboxdollars only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (PAYPAL or GIFT_CARD, the recorded routes; destination kind in your note, never account details or card codes) → JOIN_CONFIRMED (owner-joined, no deposit, no spend-to-earn) → SETUP_ATTESTED (terms screenshotted, time line set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface InboxdollarsRisk { id: string; title: string; detail: string; label: string }

export const INBOXDOLLARS_RISKS: InboxdollarsRisk[] = [
  { id: 'conflicting-minimums', title: 'Higher/conflicting minimums — no figure named', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue risk flags: "Higher/conflicting minimums; slow payout". Because the recorded minimums conflict, MTI6 names no minimum figure at all; the owner verifies the current gate on the official site before earning, and a balance below it is stranded value, not earnings.' },
  { id: 'slow-payout', title: 'Slow payout recorded', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue flags slow payout; timing terms are NOT RECORDED in this repo. A pending payout is not a landed payout, and chasing a slow payout with more spending, deposits, or gambling is a hard-line stop.' },
  { id: 'cash-balance-iou', title: 'Cash balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: '"Cash-balance rewards" describes an in-app ledger entry behind a higher/conflicting gate. Value exists only when a known amount lands via PayPal, prepaid Visa, or gift card, works, and you record it. MTI6 has observed no payout.' },
  { id: 'offer-spend-trap', title: 'Offers that need spending are spending, not earning', label: 'RECORDED OFFER SHAPE + HARD LINE',
    detail: 'Catalogue describes rewards for surveys, offers, games and emails. An offer requiring a purchase, deposit, trial card, or gamble converts free earning into spending; MTI6 never spends, deposits, or gambles, and neither should the quest.' },
  { id: 'eligibility-no-vpn', title: 'US only, 18+, no VPN recorded', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue eligibility: "US only, 18+; no VPN". One account, own name, official site/app only; a sent link or lookalike app is a stop signal. Account-closure and ID-check terms are NOT RECORDED here — verify on the official site.' },
  { id: 'time-cost-unknown', title: 'Time cost and effective pay UNKNOWN', label: 'NOT RECORDED — NEVER ASSUMED',
    detail: 'No rate, per-survey amount, or expected earnings is stated by MTI6, and no discovery-registry entry exists to borrow one from. Effective pay stays UNKNOWN until a payout lands and the owner records the time it took.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:inboxdollars');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. No playbook names InboxDollars, so profitability
 *  and effort read UNKNOWN, never borrowed from rank 2,
 *  and no strategy play is claimed for it. All six
 *  RISK_LOCKS shown. Live seam NOT_CONNECTED:
 *  observation-only. */
export const INBOXDOLLARS_INTEL = {
  opportunityId: 'earn:inboxdollars',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research InboxDollars terms/minimums, prepare owner join card, record first payout evidence. Prepare-only; never answer, pay, or deposit.',
  },
  nextOwnerStep: intel?.nextOwnerStep
    ?? 'Owner reviews prepared card and joins himself if he chooses; bots never sign up.',
  seams: intel?.seams ?? { recorded: 'RECORDED' as const, live: 'NOT_CONNECTED' as const },
  capitalStage: seedStage
    ? { stage: seedStage.stage, id: seedStage.id, title: seedStage.title,
        entryEvidence: seedStage.entryEvidence, guardrail: seedStage.guardrail }
    : { stage: 1, id: 'seed', title: 'SEED — first recorded payouts',
        entryEvidence: 'NOT RECORDED', guardrail: 'In-app balance = $0 for planning until a payout lands.' },
  strategyPlay: null as null | {
    id: string; title: string; play: string;
    downside: string; scaleGate: string; riskLockIds: string[];
  },
  /** All six intel risk locks, shown in full. */
  riskLocks: RISK_LOCKS,
  canExecute: false as const,
};

// ------------------------------------------------ recorded-only quest derivation
export interface InboxdollarsQuestProgress {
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
 *  read, subject 'inboxdollars' only. Amount null = UNKNOWN. */
export function deriveInboxdollarsQuest(
  records: VentureEvidenceRecord[] = [],
): InboxdollarsQuestProgress {
  const mine = records.filter((r) => r.subjectId === INBOXDOLLARS_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = INBOXDOLLARS_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app cash balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: INBOXDOLLARS_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function inboxdollarsSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveInboxdollarsQuest(records);
  return {
    subjectId: INBOXDOLLARS_SUBJECT_ID,
    truth: INBOXDOLLARS_SOURCE.truth,
    playbookRank: INBOXDOLLARS_SOURCE.playbookRank,
    payoutModes: INBOXDOLLARS_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: INBOXDOLLARS_INTEL.capitalStage.id,
    assignmentState: INBOXDOLLARS_INTEL.assignmentProposal.state,
    riskLocks: INBOXDOLLARS_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: INBOXDOLLARS_CHECKED_AT,
    display: quest.done === 0
      ? 'InboxDollars walkthrough #11 · next prep-queue member after Fetch #10, PayPal/prepaid Visa/gift cards recorded, higher/conflicting minimums, no playbook rank claimed · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `InboxDollars quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const INBOXDOLLARS_LAWS = [
  'Never deposit, never gamble, never spend on an offer to earn, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, answer surveys, play games, install, connect a wallet/account, or handle credentials, ID documents, card codes, or seed phrases.',
  'Pick the payout route and verify the current minimum, fees, timing, eligibility and account terms on the official site before earning; minimums are recorded higher/conflicting so MTI6 names no figure, and no rate is derived.',
  'No-spend offers only, terms screenshotted first, owner time line set, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded.',
  'In-app cash balance is a vendor IOU behind a conflicting gate: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; no rank 11 exists — profitability UNKNOWN.',
] as const;
