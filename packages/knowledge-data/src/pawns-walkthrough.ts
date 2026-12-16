/** Pawns.app walkthrough (Wave18 EARNING-12, 2026-12-16):
 *  walkthrough #12. Derivation, checked in code: Fetch is
 *  #10 (parked/built in its own lane); the earning
 *  catalogue preparation queue after Fetch
 *  (earning-catalogue-depth, derived from earning-sources
 *  registry fields) orders InboxDollars first (#11) and
 *  Pawns.app second — so #12 is Pawns.app, NOT CoinGecko
 *  Candy (queue position 8). Queue order is preparation
 *  evidence only, never an earnings ranking:
 *  profitability UNKNOWN, no figure stated. Pawns already
 *  has its canonical earning-sources catalogue row
 *  (GIFT_REWARDS, DISCOVERED), so no catalogue row is
 *  added and the source count stays 101. Single home
 *  shared web + Expo mobile; src/pawns-walkthrough.ts is
 *  a shim. No TOP_STRATEGY playbook names Pawns, so no
 *  rank is claimed or borrowed.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  never joins, signs up, installs, shares bandwidth,
 *  plays, deposits, gambles, spends, withdraws, or
 *  connects an account or wallet; live seam
 *  NOT_CONNECTED, CAN_EXECUTE=false. The owner alone
 *  decides whether to join, outside MTI6.
 *
 *  GROUNDING: the only vendor facts are the catalogue
 *  row itself — payouts "PayPal/Venmo/bank/BTC/gift
 *  cards", platforms "Android / iOS", description
 *  "Former bandwidth app; now surveys/games/quests —
 *  internet sharing discontinued 2026", risk flag "Do
 *  not catalogue as passive bandwidth income; old guides
 *  stale", eligibility "Active time required". Minimums,
 *  fees, payout timing, ID-check terms and any rate are
 *  NOT RECORDED in this repo: UNKNOWN, never invented,
 *  verify on the official site. DISCOVERED is not
 *  VERIFIED; MTI6 has observed no payout. The stale-
 *  guide tension is shown, not hidden: anything calling
 *  this passive bandwidth income contradicts the
 *  recorded row. Venmo and BTC payout routes are
 *  recorded in the row but have no venture-ledger payout
 *  mode, so they are named as recorded-only and never
 *  offered as a selectable mode here; a BTC route would
 *  also be a wallet decision MTI6 never makes.
 *
 *  HARD LINES: never deposit, never gamble, never spend
 *  to earn faster, never pay to withdraw/unlock, no
 *  card for "free trials" without a cancel plan (never
 *  through MTI6). Owner joins himself, outside MTI6,
 *  one account, no VPN; bots prepare only, never sign
 *  up, install, play, or handle credentials, ID
 *  documents, card codes, or seed phrases. Recorded
 *  payouts NO_DATA until a verified payout (known amount
 *  + owner-controlled destination) is owner-recorded;
 *  UNKNOWN is null, never $0. Green is reserved for a
 *  verified payout and is not used here. IndexedDB stays
 *  v3 (same localStorage venture-evidence ledger as
 *  #1-#10, subjectId 'pawns', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const PAWNS_SUBJECT_ID = 'pawns';
export const PAWNS_CHECKED_AT = '2026-12-16';
export const PAWNS_WALKTHROUGH_NUMBER = 12;
export const PAWNS_PROVENANCE =
  'Derived from earning-sources.ts (Pawns.app GIFT_REWARDS catalogue row, canonical catalogueId) + earning-catalogue-depth.ts preparation queue after Fetch #10 (InboxDollars queue 1 = #11, Pawns.app queue 2 = #12; CoinGecko Candy is queue 8, not #12). Minimums, fees, timing, ID-check terms and any earnings rate: NOT RECORDED in this repo (no rate claims); effective pay UNKNOWN until a payout lands and the time spent is recorded. No TOP_STRATEGY playbook names Pawns, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'pawns');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'pawns');

/** Registry truth, never upgraded by this surface. */
export const PAWNS_SOURCE = {
  id: PAWNS_SUBJECT_ID,
  name: source?.name ?? 'Pawns.app',
  category: source?.category ?? 'GIFT_REWARDS',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** Queue position after Fetch, derived — 2 means #12. */
  queuePositionAfterFetch: queueIndex >= 0 ? queueIndex + 1 : null,
  queueAhead: queueIndex > 0 ? queue.slice(0, queueIndex).map((q) => q.name) : [],
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names Pawns.app',
  playbookPlay: 'NOT RECORDED',
  effort: 'Active time required (catalogue row); amount NOT RECORDED',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Catalogue records a former bandwidth app whose internet sharing was discontinued in 2026, now surveys/games/quests with active time required. Any guide still selling passive bandwidth income here is stale by the recorded row — that tension is shown, neither side silently adopted. Until a payout lands in a destination you control, an in-app balance is a vendor IOU, not money you own.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface PawnsPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'BANK' | 'GIFT_CARD'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only routes recorded in the catalogue row AND
 *  representable in the venture ledger. Venmo/BTC are
 *  recorded in the row but have no ledger mode: named in
 *  PAWNS_PAYOUT_COPY, never offered as selectable. */
export const PAWNS_PAYOUT_OPTIONS: PawnsPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — recorded route',
    minimumLabel: 'Minimum, fees and timing NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site before earning); no amount is promised',
    tradeoff: 'Cash-like destination you control, if the current terms still offer it. Record the landed amount and destination kind only — never account details — in MTI6.',
    badges: ['RECORDED ROUTE', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "PayPal/Venmo/bank/BTC/gift cards". Current terms UNVERIFIED.',
  },
  {
    id: 'BANK', label: 'Bank — recorded route',
    minimumLabel: 'Minimum, fees and timing NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site before earning); no amount is promised',
    tradeoff: 'Direct destination, but bank details are exactly what never enters MTI6 or chat. Pick this only after reading the current terms yourself.',
    badges: ['RECORDED ROUTE', 'MINIMUM NOT RECORDED', 'NO BANK DETAILS IN MTI6'],
    provenance: 'earning-sources.ts payouts "PayPal/Venmo/bank/BTC/gift cards". Current terms UNVERIFIED.',
  },
  {
    id: 'GIFT_CARD', label: 'Gift cards — recorded route, pick your store first',
    minimumLabel: 'Minimum, fees and timing NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site before earning); no amount is promised',
    tradeoff: 'A gift card only spends at its store, so pick this route only for a store you already spend at. Record amount + store kind, never the card code.',
    badges: ['RECORDED ROUTE', 'STORE-LOCKED VALUE', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "PayPal/Venmo/bank/BTC/gift cards". Current terms UNVERIFIED.',
  },
];

export const PAWNS_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout route from the recorded routes and verify the current minimum, fees, timing and eligibility on the official site before you join or earn anything — none of those figures is recorded in MTI6. The catalogue row also records Venmo and BTC routes; they have no venture-ledger mode here, so they are named as recorded-only, never selectable in this quest, and a BTC route would be a separate wallet decision MTI6 never makes or connects. Earning toward a route you cannot use strands the balance, and an in-app balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: this is active-time surveys/games/quests, not passive bandwidth income — the recorded row says internet sharing was discontinued in 2026 and old guides are stale. MTI6 states no rate and no expected amount; anyone promising one is guessing. Never deposit, gamble, spend to earn faster, or pay to unlock a reward; that turns free earning into spending.',
  switchWarning: 'Switching payout route may strand a balance below the old route gate. Record the stranded amount if the app shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const PAWNS_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Android / iOS, so the A14 can run it as an app; active time is required — this is not a passive background earner by the recorded row.',
    'Battery, data and storage impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Install only from official stores/site yourself and check the publisher — a lookalike listing or a sent link is a stop signal. Bots never install, sign up, or play.',
    'Never buy hardware or anything to earn faster, and never enter a password, ID document, card, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB); earning-sources.ts platform/eligibility fields. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const PAWNS_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Pawns.app is recorded DISCOVERED, not VERIFIED: a former bandwidth app, internet sharing discontinued 2026, now surveys/games/quests with active time required. MTI6 states no rate and no TOP_STRATEGY rank names Pawns. Until a payout lands in a destination you control and you record it here, treat the in-app balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: PAWNS_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, install, play, share bandwidth, connect a wallet/account, or handle your password, ID documents, card, or seed phrase. Screenshot the minimum, fee and eligibility terms the app shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the payout minimum, fees, timing and eligibility terms before earning, and set your own active-time line: surveys/games/quests only inside time you choose, and stop at your line. The line is yours; MTI6 states no rate and no expected amount. An offer that needs a purchase or deposit to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if tiny or unknown, and note the active time you spent. A snapshot is evidence, not income; without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Pawns.app counts as earning: a known amount landing in your picked destination and working, recorded here (amount + destination kind, never account details or a card code). Everything before this was a vendor claim. A pending withdrawal is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const PAWNS_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as walkthroughs #1-#10 (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId pawns only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (PAYPAL, BANK or GIFT_CARD — the recorded routes with a ledger mode; Venmo/BTC recorded-only, never selectable) → JOIN_CONFIRMED (owner-joined, no deposit, no spend-to-earn) → SETUP_ATTESTED (terms screenshotted, time line set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface PawnsRisk { id: string; title: string; detail: string; label: string }

export const PAWNS_RISKS: PawnsRisk[] = [
  { id: 'stale-passive-guides', title: 'Not passive bandwidth income — old guides stale', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue: "Former bandwidth app; now surveys/games/quests — internet sharing discontinued 2026" and "Do not catalogue as passive bandwidth income; old guides stale". Any pitch of passive income here contradicts the recorded row.' },
  { id: 'active-time-required', title: 'Active time required', label: 'RECORDED (CATALOGUE)',
    detail: 'Eligibility reads "Active time required". Time is the cost; without recording it, effective pay stays UNKNOWN and MTI6 states no rate.' },
  { id: 'terms-not-recorded', title: 'Minimum, fees, timing not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS',
    detail: 'No minimum, fee, payout-timing or ID-check term for Pawns.app is recorded in this repo. Verify current terms on the official site before earning; nothing here is a promise.' },
  { id: 'balance-iou', title: 'In-app balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Value exists only when a known amount lands in your picked destination, works, and you record it. MTI6 has observed no payout and derives no balance value.' },
  { id: 'venmo-btc-recorded-only', title: 'Venmo/BTC routes recorded-only here', label: 'RECORDED (CATALOGUE), NO LEDGER MODE',
    detail: 'The row records Venmo and BTC payout routes, but the venture ledger has no mode for them, so this quest never offers them as selectable. A BTC route would be a wallet decision MTI6 never makes, connects, or signs for.' },
  { id: 'spend-to-earn-trap', title: 'Spending to earn faster is spending, not earning', label: 'HARD LINE',
    detail: 'Game/quest offers that need purchases, deposits or trials convert free earning into spending. MTI6 never buys, deposits, or gambles, and neither should the quest.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:pawns');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const PAWNS_INTEL = {
  opportunityId: 'earn:pawns',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Pawns.app terms/minimums, prepare owner join card, record first payout evidence. Prepare-only; never play, pay, or deposit.',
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
  riskLocks: RISK_LOCKS,
  canExecute: false as const,
};

// ------------------------------------------------ recorded-only quest derivation
export interface PawnsQuestProgress {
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

export function derivePawnsQuest(
  records: VentureEvidenceRecord[] = [],
): PawnsQuestProgress {
  const mine = records.filter((r) => r.subjectId === PAWNS_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = PAWNS_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: PAWNS_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function pawnsSummary(records: VentureEvidenceRecord[] = []) {
  const quest = derivePawnsQuest(records);
  return {
    subjectId: PAWNS_SUBJECT_ID,
    truth: PAWNS_SOURCE.truth,
    playbookRank: PAWNS_SOURCE.playbookRank,
    payoutModes: PAWNS_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: PAWNS_INTEL.capitalStage.id,
    assignmentState: PAWNS_INTEL.assignmentProposal.state,
    riskLocks: PAWNS_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: PAWNS_CHECKED_AT,
    display: quest.done === 0
      ? 'Pawns.app walkthrough #12 · catalogue queue position 2 after Fetch #10 (InboxDollars #11 ahead; CoinGecko Candy is queue 8, not #12) · active-time surveys/games/quests, not passive bandwidth income · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Pawns.app quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const PAWNS_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, install, play, share bandwidth, connect a wallet/account, or handle credentials, ID documents, card codes, or seed phrases.',
  'Pick the payout route and verify current minimum, fees, timing and eligibility on the official site before earning; those terms are NOT RECORDED in MTI6 and no amount is promised. Venmo/BTC routes are recorded-only here, never selectable.',
  'Active time only inside the owner line, terms screenshotted first, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded. Not passive bandwidth income; old guides stale.',
  'In-app balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN.',
] as const;
