/** TopCashback walkthrough (Wave71 EARNING-19, 2026-12-16,
 *  base 55a8f4f): walkthrough #19, catalogue queue 9
 *  after Fetch #10 — queue 9 after Fetch #10, first cashback member after CoinGecko Candy #18 (queue 8); Gener8 #15 is the parallel Wave70 lane. Queue order is preparation
 *  evidence only, never an earnings ranking: profitability
 *  UNKNOWN. Canonical row already exists (CASHBACK,
 *  DISCOVERED), sources stay 101. Single home shared web +
 *  mobile; src/topcashback-walkthrough.ts is a shim. No
 *  TOP_STRATEGY playbook names it, so no rank is claimed.
 *
 *  OBSERVATION-ONLY: MTI6 never joins, signs up, installs,
 *  shops, claims, deposits, spends, or connects an
 *  account/wallet; live seam NOT_CONNECTED,
 *  CAN_EXECUTE=false. Owner alone decides, outside MTI6.
 *
 *  GROUNDING: only vendor facts are the catalogue row in
 *  earning-sources.ts. Cashback shape: value only follows spending the owner already planned, payable only after retailer approval (weeks/months, catalogue flag). Cashback is never a reason to spend, and a tracked/pending balance is a vendor IOU until a known amount lands. Terms not in the
 *  catalogue are NOT RECORDED: UNKNOWN, never invented.
 *  DISCOVERED is not VERIFIED; MTI6 has observed no payout.
 *  Taxonomy: non-crypto money = Earnings; no APY/rate is
 *  derived. HARD LINES: never deposit, gamble, spend to
 *  earn faster, or pay to unlock. Owner joins himself, one
 *  account, no VPN; bots prepare only, never handle
 *  credentials, ID, card codes, wallet addresses, seeds.
 *  Recorded payouts NO_DATA until owner-recorded; UNKNOWN
 *  is null, never $0. IndexedDB stays v3 (same
 *  venture-evidence ledger, subjectId 'topcashback', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const TOPCASHBACK_SUBJECT_ID = 'topcashback';
export const TOPCASHBACK_CHECKED_AT = '2026-12-16';
export const TOPCASHBACK_WALKTHROUGH_NUMBER = 19;
export const TOPCASHBACK_PROVENANCE =
  'Derived from earning-sources.ts (TopCashback CASHBACK row) + earning-catalogue-depth.ts queue after Fetch #10: queue 9, walkthrough #19 (queue 9 after Fetch #10, first cashback member after CoinGecko Candy #18 (queue 8); Gener8 #15 is the parallel Wave70 lane). Terms beyond the catalogue row: NOT RECORDED; effective pay UNKNOWN. No TOP_STRATEGY rank claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'topcashback');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'topcashback');

export const TOPCASHBACK_SOURCE = {
  id: TOPCASHBACK_SUBJECT_ID,
  name: source?.name ?? 'TopCashback',
  category: source?.category ?? 'CASHBACK',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  queuePositionAfterFetch: queueIndex >= 0 ? queueIndex + 1 : null,
  queueAhead: queueIndex > 0 ? queue.slice(0, queueIndex).map((q) => q.name) : [],
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names TopCashback',
  playbookPlay: 'NOT RECORDED',
  effort: 'NOT RECORDED',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED beyond catalogue risk flags',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Cashback shape: value only follows spending the owner already planned, payable only after retailer approval (weeks/months, catalogue flag). Cashback is never a reason to spend, and a tracked/pending balance is a vendor IOU until a known amount lands.',
} as const;

export interface TopCashbackPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'BANK' | 'GIFT_CARD'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const TOPCASHBACK_PAYOUT_OPTIONS: TopCashbackPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — cash route recorded',
    minimumLabel: 'Minimum, fees and timing NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site); payable only after retailer approval, weeks/months (catalogue flag)',
    tradeoff: 'Recorded cash route. The wait is the cost: retailer approval can take weeks/months and can fail. Record landed amount + destination kind, never account details.',
    badges: ['RECORDED ROUTE', 'RETAILER APPROVAL WEEKS/MONTHS', 'SPEND ALREADY PLANNED ONLY'],
    provenance: 'earning-sources.ts payouts "PayPal, Venmo, bank, gift cards" + risk flag. Current terms UNVERIFIED.',
  },
  {
    id: 'BANK', label: 'Bank — cash route recorded',
    minimumLabel: 'Minimum, fees and timing NOT RECORDED (UNVERIFIED); payable only after retailer approval, weeks/months',
    tradeoff: 'Recorded cash route; same approval wait. MTI6 never holds bank details — record destination kind only, never account numbers.',
    badges: ['RECORDED ROUTE', 'RETAILER APPROVAL WEEKS/MONTHS'],
    provenance: 'earning-sources.ts payouts "PayPal, Venmo, bank, gift cards". Current terms UNVERIFIED.',
  },
  {
    id: 'GIFT_CARD', label: 'Gift cards — card route recorded',
    minimumLabel: 'Card catalogue, expiry and any uplift terms NOT RECORDED (UNVERIFIED); payable only after retailer approval, weeks/months',
    tradeoff: 'Card value spends only where the card works; never pick a card to chase an unrecorded uplift. Record landed card kind, never codes.',
    badges: ['RECORDED ROUTE', 'TERMS NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "PayPal, Venmo, bank, gift cards". Current terms UNVERIFIED.',
  },
];

export const TOPCASHBACK_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your route before earning and verify current eligibility, payout, expiry and account terms on the official site first — terms beyond the catalogue row are NOT RECORDED in MTI6. A balance you cannot withdraw is stranded vendor IOU, not money you own. MTI6 never opens, connects, or signs for any account.',
  starPrep: 'STAR prep, not a promise: MTI6 states no rate and no expected amount; profitability UNKNOWN. Never deposit, gamble, spend to earn faster, or pay to unlock. MTI6 and its bots never join, install, shop, or claim for you.',
  switchWarning: 'Switching route may strand a balance below a gate. Record the stranded amount if shown — or UNKNOWN if not. UNKNOWN is never recorded as $0.',
} as const;

export const TOPCASHBACK_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platform is shown from the catalogue row; A14 performance is UNVERIFIED here — owner checks before any join.',
    'Battery, data and storage impact amounts are NOT RECORDED — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Use the official site yourself and check the domain — lookalike reward pages are a stop signal. Bots never sign up or claim.',
    'Never enter a password, ID, card, wallet address, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB); earning-sources.ts platform/eligibility. Impact NOT RECORDED.',
} as const;

export const TOPCASHBACK_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'TopCashback is DISCOVERED, not VERIFIED. Cashback shape: value only follows spending the owner already planned, payable only after retailer approval (weeks/months, catalogue flag). Cashback is never a reason to spend, and a tracked/pending balance is a vendor IOU until a known amount lands. MTI6 states no rate and no rank; treat any balance as $0 for planning until a payout lands and you record it.' },
  { id: 'pick-mode', label: 'Pick route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: TOPCASHBACK_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your route first.',
    instruction: 'You join yourself, in your own name, on the official site only — never a sent link, one account, no VPN. Never deposit, gamble, spend to earn faster, or pay to unlock. Only ever route spending already planned through it; never spend to earn. Bots never sign up, shop, click retailer links for rewards, or handle credentials/card codes. Screenshot the terms first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot eligibility, payout and expiry terms before earning, set your own time line, stop at your line. Anything needing purchase/deposit beyond spending already planned is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record the balance shown, even if tiny or unknown, and time spent. A snapshot is evidence, not income; value stays UNKNOWN until a payout lands.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'First moment this counts: a known amount landing in a destination you control, recorded here (amount + destination kind, never codes or account details). Everything before was a vendor claim.' },
];

export const TOPCASHBACK_EVIDENCE_PATH = [
  'Same venture-evidence ledger as walkthroughs #1-#18 (mti6_venture_evidence_v1, localStorage; IndexedDB v3, no new store), subjectId topcashback only — other subjects never leak in.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED → JOIN_CONFIRMED → SETUP_ATTESTED → BALANCE_SNAPSHOT → PAYOUT_RECEIVED (known amount + destination verifies; UNKNOWN never verifies).',
  'Corrections are new records; SKIPPED needs a reason; secret-shaped notes refused; codes/addresses/ID never enter MTI6.',
  'Mobile parity reads the same registry, UNKNOWN/NO_DATA until evidence recorded — mobile never invents progress. NOT_CONNECTED.',
] as const;

export interface TopCashbackRisk { id: string; title: string; detail: string; label: string }

export const TOPCASHBACK_RISKS: TopCashbackRisk[] = [
  { id: 'spend-to-earn', title: 'Cashback follows spending — never a reason to spend', label: 'HARD LINE', detail: 'Only purchases already planned, at prices already acceptable without cashback. Buying to earn cashback is spending; MTI6 never buys.' },
  { id: 'retailer-approval', title: 'Payable only after retailer approval, weeks/months', label: 'RECORDED (CATALOGUE)', detail: 'Catalogue risk flag verbatim. Tracked/pending is not payable and not money; approval can fail.' },
  { id: 'region-sites', title: 'Region-specific sites', label: 'RECORDED (CATALOGUE)', detail: 'Catalogue eligibility verbatim. Owner verifies the region site and terms on the official site; no VPN.' },
  { id: 'terms-not-recorded', title: 'Minimum/fees/tracking terms not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS', detail: 'No minimum, fee, tracking-failure or account-closure term is recorded in this repo. Verify before relying on any tracked amount.' },
  { id: 'balance-iou', title: 'Tracked balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED', detail: 'Value exists only when a known amount lands in a destination the owner controls and is owner-recorded. MTI6 has observed no payout.' },
  { id: 'venmo-note', title: 'Venmo recorded, no ledger mode', label: 'NOT RECORDED AS MODE', detail: 'Catalogue payouts name Venmo, but the venture-evidence ledger has no Venmo mode; pick PayPal/bank/gift-card mode here and record destination kind in the payout note — never account details.' },
];

const intel = intelOpportunities().find((o) => o.id === 'earn:topcashback');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const TOPCASHBACK_INTEL = {
  opportunityId: 'earn:topcashback',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research TopCashback terms, prepare owner join card, record first payout evidence. Prepare-only; never join, install, shop, or claim.',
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

export interface TopCashbackQuestProgress {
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

export function deriveTopCashbackQuest(
  records: VentureEvidenceRecord[] = [],
): TopCashbackQuestProgress {
  const mine = records.filter((r) => r.subjectId === TOPCASHBACK_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = TOPCASHBACK_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — no payout has landed yet. A balance is a vendor IOU, not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: TOPCASHBACK_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function topCashbackSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveTopCashbackQuest(records);
  return {
    subjectId: TOPCASHBACK_SUBJECT_ID,
    truth: TOPCASHBACK_SOURCE.truth,
    playbookRank: TOPCASHBACK_SOURCE.playbookRank,
    payoutModes: TOPCASHBACK_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: TOPCASHBACK_INTEL.capitalStage.id,
    assignmentState: TOPCASHBACK_INTEL.assignmentProposal.state,
    riskLocks: TOPCASHBACK_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: TOPCASHBACK_CHECKED_AT,
    display: quest.done === 0
      ? 'TopCashback walkthrough #19 · queue 9 after Fetch #10 · DISCOVERED not VERIFIED · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · profitability UNKNOWN · observation-only NOT_CONNECTED'
      : `TopCashback quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const TOPCASHBACK_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to unlock — observation-only, CAN_EXECUTE=false. No return, APY, or rate figure is stated or derived.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, install, shop, claim, connect a wallet/account, or handle credentials, ID, card codes, wallet addresses, or seed phrases.',
  'Pick the route and verify eligibility, payout and expiry terms on the official site before earning; terms beyond the catalogue row are NOT RECORDED.',
  'Task time only inside the owner line, terms screenshotted first; effective pay UNKNOWN until a payout lands and time is recorded.',
  'Balance is a vendor IOU: recorded payouts NO_DATA until a payout lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN.',
] as const;
