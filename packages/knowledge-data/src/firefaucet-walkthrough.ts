/** FireFaucet walkthrough (Wave28 EARNING-13, 2026-12-16):
 *  walkthrough #13. Derivation, checked in code: Fetch is
 *  #10, InboxDollars #11 (queue 1), Pawns.app #12 (queue 2);
 *  the earning catalogue preparation queue after Fetch
 *  (earning-catalogue-depth, derived from earning-sources
 *  registry fields) orders FireFaucet third — so #13 is
 *  FireFaucet, NOT Microsoft Rewards (queue 4) and NOT
 *  CoinGecko Candy (queue 8). Queue order is preparation
 *  evidence only, never an earnings ranking: profitability
 *  UNKNOWN, no figure stated. FireFaucet already has its
 *  canonical earning-sources catalogue row (FAUCET,
 *  DISCOVERED), so no catalogue row is added and the source
 *  count stays 101. Single home shared web + Expo mobile;
 *  src/firefaucet-walkthrough.ts is a shim. No TOP_STRATEGY
 *  playbook names FireFaucet, so no rank is claimed.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  never joins, signs up, claims, auto-claims, plays tasks,
 *  deposits, gambles, spends, withdraws, or connects an
 *  account or wallet; live seam NOT_CONNECTED,
 *  CAN_EXECUTE=false. The owner alone decides whether to
 *  join, outside MTI6. The recorded auto-faucet shape is
 *  never automated by MTI6 or its bots.
 *
 *  GROUNDING: the only vendor facts are the catalogue row
 *  itself — payouts "13 cryptos + gift cards", platform
 *  "Web", description "30-minute faucet + auto-faucet
 *  converting task points to crypto", risk flag "Daily
 *  withdrawal cap; opaque point conversion", eligibility
 *  "Verified email account". Minimums, fees, payout timing,
 *  conversion rates, ID-check terms and any earnings rate
 *  are NOT RECORDED in this repo: UNKNOWN, never invented,
 *  verify on the official site. DISCOVERED is not VERIFIED;
 *  MTI6 has observed no payout. Taxonomy: the crypto payout
 *  leg is Crypto World territory and a wallet decision MTI6
 *  never makes, so crypto routes are recorded-only here and
 *  never selectable; gift cards are the only recorded route
 *  with a venture-ledger mode. No return, APY, deposit or
 *  gamble surface is derived or offered.
 *
 *  HARD LINES: never deposit, never gamble, never spend to
 *  earn faster, never pay to withdraw/unlock, no card for
 *  "free trials" without a cancel plan (never through MTI6).
 *  Owner joins himself, outside MTI6, one account, no VPN;
 *  bots prepare only, never sign up, claim, auto-claim, play,
 *  or handle credentials, ID documents, card codes, or seed
 *  phrases. Recorded payouts NO_DATA until a verified payout
 *  (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for a verified payout and is not used here.
 *  IndexedDB stays v3 (same localStorage venture-evidence
 *  ledger as #1-#12, subjectId 'firefaucet', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const FIREFAUCET_SUBJECT_ID = 'firefaucet';
export const FIREFAUCET_CHECKED_AT = '2026-12-16';
export const FIREFAUCET_WALKTHROUGH_NUMBER = 13;
export const FIREFAUCET_PROVENANCE =
  'Derived from earning-sources.ts (FireFaucet FAUCET catalogue row, canonical catalogueId) + earning-catalogue-depth.ts preparation queue after Fetch #10 (InboxDollars queue 1 = #11, Pawns.app queue 2 = #12, FireFaucet queue 3 = #13; Microsoft Rewards is queue 4, CoinGecko Candy queue 8). Minimums, fees, timing, point-conversion rates, ID-check terms and any earnings rate: NOT RECORDED in this repo (no rate, return or APY claims); effective pay UNKNOWN until a payout lands and the time spent is recorded. No TOP_STRATEGY playbook names FireFaucet, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'firefaucet');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'firefaucet');

/** Registry truth, never upgraded by this surface. */
export const FIREFAUCET_SOURCE = {
  id: FIREFAUCET_SUBJECT_ID,
  name: source?.name ?? 'FireFaucet',
  category: source?.category ?? 'FAUCET',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** Queue position after Fetch, derived — 3 means #13. */
  queuePositionAfterFetch: queueIndex >= 0 ? queueIndex + 1 : null,
  queueAhead: queueIndex > 0 ? queue.slice(0, queueIndex).map((q) => q.name) : [],
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names FireFaucet',
  playbookPlay: 'NOT RECORDED',
  effort: 'Faucet/task time; amount NOT RECORDED',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Catalogue records a 30-minute faucet plus an auto-faucet converting task points to crypto, with a daily withdrawal cap and opaque point conversion. Opaque conversion means the point balance cannot be valued from MTI6 records — UNKNOWN, never converted by invention. Until a payout lands in a destination you control, a point balance is a vendor IOU, not money you own.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface FireFaucetPayoutOption {
  id: Extract<PayoutModeId, 'GIFT_CARD'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only the route recorded in the catalogue row AND
 *  representable in the venture ledger. The 13 crypto
 *  routes are recorded in the row but have no ledger mode
 *  here and would be a wallet decision: named in
 *  FIREFAUCET_PAYOUT_COPY, never offered as selectable. */
export const FIREFAUCET_PAYOUT_OPTIONS: FireFaucetPayoutOption[] = [
  {
    id: 'GIFT_CARD', label: 'Gift cards — recorded route, pick your store first',
    minimumLabel: 'Minimum, fees, timing and point-conversion rate NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site before earning); no amount is promised',
    tradeoff: 'A gift card only spends at its store, so pick this route only for a store you already spend at. Record amount + store kind, never the card code.',
    badges: ['RECORDED ROUTE', 'STORE-LOCKED VALUE', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "13 cryptos + gift cards". Current terms UNVERIFIED.',
  },
];

export const FIREFAUCET_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout route before earning and verify the current minimum, fees, timing, daily cap and point-conversion terms on the official site before you join or earn anything — none of those figures is recorded in MTI6. The catalogue row also records 13 crypto payout routes; they are recorded-only in this quest, never selectable, because a crypto route is a separate wallet decision MTI6 never makes, connects, or signs for. Earning toward a route you cannot use strands the balance, and a point balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: the recorded shape is a faucet plus task points with opaque conversion and a daily withdrawal cap — MTI6 states no rate, no return and no expected amount, and anyone promising one is guessing. Never deposit, gamble, spend to earn faster, or pay to unlock a reward; that turns free earning into spending. MTI6 and its bots never claim or auto-claim for you.',
  switchWarning: 'Switching payout route may strand a balance below the old route gate or under the daily cap. Record the stranded amount if the site shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const FIREFAUCET_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platform is Web only — no Android app is recorded, so phone-browser use on the A14 is UNVERIFIED and must be checked by the owner before any join.',
    'Battery, data and storage impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Use the official site yourself and check the domain — a lookalike site or a sent link is a stop signal. Bots never sign up, claim, auto-claim, or play tasks.',
    'Never buy hardware or anything to earn faster, and never enter a password, ID document, card, wallet address, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB); earning-sources.ts platform/eligibility fields. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const FIREFAUCET_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'FireFaucet is recorded DISCOVERED, not VERIFIED: a 30-minute faucet plus auto-faucet converting task points to crypto, daily withdrawal cap, opaque point conversion, verified email account required. MTI6 states no rate, no return and no TOP_STRATEGY rank names FireFaucet. Until a payout lands in a destination you control and you record it here, treat the point balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: FIREFAUCET_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, claim, auto-claim, play tasks, connect a wallet/account, or handle your password, ID documents, card, or seed phrase. Screenshot the minimum, cap, conversion and eligibility terms the site shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the payout minimum, daily cap, point-conversion, fees, timing and eligibility terms before earning, and set your own time line: faucet/task time only inside time you choose, and stop at your line. The line is yours; MTI6 states no rate and no expected amount. A task that needs a purchase or deposit to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the site shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income; opaque conversion means the point value stays UNKNOWN, and without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment FireFaucet counts as earning: a known amount landing in your picked destination and working, recorded here (amount + destination kind, never account details or a card code). Everything before this was a vendor claim. A pending withdrawal under the daily cap is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const FIREFAUCET_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as walkthroughs #1-#12 (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId firefaucet only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ \→ PAYOUT_MODE_RECORDED (GIFT_CARD — the recorded route with a ledger mode; the 13 crypto routes recorded-only, never selectable) \→ JOIN_CONFIRMED (owner-joined, no deposit, no spend-to-earn) \→ SETUP_ATTESTED (terms screenshotted, time line set by owner) \→ BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) \→ PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface FireFaucetRisk { id: string; title: string; detail: string; label: string }

export const FIREFAUCET_RISKS: FireFaucetRisk[] = [
  { id: 'opaque-conversion', title: 'Opaque point conversion — balance cannot be valued here', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue risk flag: "Daily withdrawal cap; opaque point conversion". MTI6 records no conversion rate, so a point balance stays UNKNOWN in value — never converted by invention.' },
  { id: 'daily-cap', title: 'Daily withdrawal cap recorded', label: 'RECORDED (CATALOGUE)',
    detail: 'A daily cap is recorded but its amount is NOT RECORDED. Verify the current cap on the official site; a pending withdrawal is not a landed payout.' },
  { id: 'terms-not-recorded', title: 'Minimum, fees, timing not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS',
    detail: 'No minimum, fee, payout-timing, conversion or ID-check term for FireFaucet is recorded in this repo. Verify current terms on the official site before earning; nothing here is a promise.' },
  { id: 'balance-iou', title: 'Point balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Value exists only when a known amount lands in your picked destination, works, and you record it. MTI6 has observed no payout and derives no balance value.' },
  { id: 'crypto-recorded-only', title: 'Crypto routes recorded-only here', label: 'RECORDED (CATALOGUE), NO LEDGER MODE',
    detail: 'The row records 13 crypto payout routes, but this quest never offers them as selectable: a crypto route is a wallet decision MTI6 never makes, connects, or signs for, and belongs to Crypto World, not this earning walkthrough.' },
  { id: 'spend-to-earn-trap', title: 'Spending to earn faster is spending, not earning', label: 'HARD LINE',
    detail: 'Task offers that need purchases, deposits, trials or gambling convert free earning into spending. MTI6 never buys, deposits, or gambles, and neither should the quest.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:firefaucet');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const FIREFAUCET_INTEL = {
  opportunityId: 'earn:firefaucet',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research FireFaucet terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never claim, play, pay, or deposit.',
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
export interface FireFaucetQuestProgress {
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

export function deriveFireFaucetQuest(
  records: VentureEvidenceRecord[] = [],
): FireFaucetQuestProgress {
  const mine = records.filter((r) => r.subjectId === FIREFAUCET_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = FIREFAUCET_QUEST_STEPS.map((step) => {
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
    done, total: FIREFAUCET_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function firefaucetSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveFireFaucetQuest(records);
  return {
    subjectId: FIREFAUCET_SUBJECT_ID,
    truth: FIREFAUCET_SOURCE.truth,
    playbookRank: FIREFAUCET_SOURCE.playbookRank,
    payoutModes: FIREFAUCET_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: FIREFAUCET_INTEL.capitalStage.id,
    assignmentState: FIREFAUCET_INTEL.assignmentProposal.state,
    riskLocks: FIREFAUCET_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: FIREFAUCET_CHECKED_AT,
    display: quest.done === 0
      ? 'FireFaucet walkthrough #13 · catalogue queue position 3 after Fetch #10 (InboxDollars #11 and Pawns.app #12 ahead; Microsoft Rewards is queue 4, CoinGecko Candy queue 8) · faucet/task points, opaque conversion, daily cap · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `FireFaucet quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const FIREFAUCET_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false. No return or APY figure is stated or derived.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, claim, auto-claim, play tasks, connect a wallet/account, or handle credentials, ID documents, card codes, or seed phrases.',
  'Pick the payout route and verify current minimum, daily cap, conversion, fees, timing and eligibility on the official site before earning; those terms are NOT RECORDED in MTI6 and no amount is promised. Crypto routes are recorded-only here, never selectable.',
  'Faucet/task time only inside the owner line, terms screenshotted first, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded. Opaque conversion stays UNKNOWN.',
  'Point balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN.',
] as const;
