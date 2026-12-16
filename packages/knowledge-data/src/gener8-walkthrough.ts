/** Gener8 walkthrough (Wave70 EARNING-15, 2026-12-16,
 *  base 55a8f4f): walkthrough #15, catalogue queue 5
 *  after Fetch #10 — fills the flagged #15 gap (assumed Wave42-parallel, absent in base e95dee7/55a8f4f); #16-#18 are not renumbered. Queue order is preparation
 *  evidence only, never an earnings ranking: profitability
 *  UNKNOWN. Canonical row already exists (BROWSER_REWARDS,
 *  DISCOVERED), sources stay 101. Single home shared web +
 *  mobile; src/gener8-walkthrough.ts is a shim. No
 *  TOP_STRATEGY playbook names it, so no rank is claimed.
 *
 *  OBSERVATION-ONLY: MTI6 never joins, signs up, installs,
 *  shops, claims, deposits, spends, or connects an
 *  account/wallet; live seam NOT_CONNECTED,
 *  CAN_EXECUTE=false. Owner alone decides, outside MTI6.
 *
 *  GROUNDING: only vendor facts are the catalogue row in
 *  earning-sources.ts. Points have no monetary value (catalogue risk flag verbatim) and the data-sharing trade-off is the product: Rewards Mode shares browsing-data value back as points. Points are never converted to dollars here. Terms not in the
 *  catalogue are NOT RECORDED: UNKNOWN, never invented.
 *  DISCOVERED is not VERIFIED; MTI6 has observed no payout.
 *  Taxonomy: non-crypto money = Earnings; no APY/rate is
 *  derived. HARD LINES: never deposit, gamble, spend to
 *  earn faster, or pay to unlock. Owner joins himself, one
 *  account, no VPN; bots prepare only, never handle
 *  credentials, ID, card codes, wallet addresses, seeds.
 *  Recorded payouts NO_DATA until owner-recorded; UNKNOWN
 *  is null, never $0. IndexedDB stays v3 (same
 *  venture-evidence ledger, subjectId 'gener8', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const GENER8_SUBJECT_ID = 'gener8';
export const GENER8_CHECKED_AT = '2026-12-16';
export const GENER8_WALKTHROUGH_NUMBER = 15;
export const GENER8_PROVENANCE =
  'Derived from earning-sources.ts (Gener8 BROWSER_REWARDS row) + earning-catalogue-depth.ts queue after Fetch #10: queue 5, walkthrough #15 (fills the flagged #15 gap (assumed Wave42-parallel, absent in base e95dee7/55a8f4f); #16-#18 are not renumbered). Terms beyond the catalogue row: NOT RECORDED; effective pay UNKNOWN. No TOP_STRATEGY rank claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'gener8');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'gener8');

export const GENER8_SOURCE = {
  id: GENER8_SUBJECT_ID,
  name: source?.name ?? 'Gener8',
  category: source?.category ?? 'BROWSER_REWARDS',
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
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names Gener8',
  playbookPlay: 'NOT RECORDED',
  effort: 'NOT RECORDED',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED beyond catalogue risk flags',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Points have no monetary value (catalogue risk flag verbatim) and the data-sharing trade-off is the product: Rewards Mode shares browsing-data value back as points. Points are never converted to dollars here.',
} as const;

export interface Gener8PayoutOption {
  id: Extract<PayoutModeId, 'GIFT_CARD'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const GENER8_PAYOUT_OPTIONS: Gener8PayoutOption[] = [
  {
    id: 'GIFT_CARD', label: 'Points to vouchers/gift cards — only recorded route',
    minimumLabel: 'Voucher catalogue, point expiry, conversion and minimum terms NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site); points have no monetary value by the catalogue flag',
    tradeoff: 'Value exists only if a voucher lands and works. The cost is browsing-data sharing — that trade-off is the product, shown before any join, never hidden. Record voucher + destination kind, never codes or account details.',
    badges: ['RECORDED ROUTE', 'POINTS NO MONETARY VALUE', 'DATA-SHARING IS THE PRODUCT'],
    provenance: 'earning-sources.ts payouts "Points \u2192 vouchers/gift cards", risk "Data-sharing trade-off is the product; points have no monetary value". Current terms UNVERIFIED.',
  },
];

export const GENER8_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your route before earning and verify current eligibility, payout, expiry and account terms on the official site first — terms beyond the catalogue row are NOT RECORDED in MTI6. A balance you cannot withdraw is stranded vendor IOU, not money you own. MTI6 never opens, connects, or signs for any account.',
  starPrep: 'STAR prep, not a promise: MTI6 states no rate and no expected amount; profitability UNKNOWN. Never deposit, gamble, spend to earn faster, or pay to unlock. MTI6 and its bots never join, install, shop, or claim for you.',
  switchWarning: 'Switching route may strand a balance below a gate. Record the stranded amount if shown — or UNKNOWN if not. UNKNOWN is never recorded as $0.',
} as const;

export const GENER8_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platform is shown from the catalogue row; A14 performance is UNVERIFIED here — owner checks before any join.',
    'Battery, data and storage impact amounts are NOT RECORDED — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Use the official site yourself and check the domain — lookalike reward pages are a stop signal. Bots never sign up or claim.',
    'Never enter a password, ID, card, wallet address, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB); earning-sources.ts platform/eligibility. Impact NOT RECORDED.',
} as const;

export const GENER8_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Gener8 is DISCOVERED, not VERIFIED. Points have no monetary value (catalogue risk flag verbatim) and the data-sharing trade-off is the product: Rewards Mode shares browsing-data value back as points. Points are never converted to dollars here. MTI6 states no rate and no rank; treat any balance as $0 for planning until a payout lands and you record it.' },
  { id: 'pick-mode', label: 'Pick route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: GENER8_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your route first.',
    instruction: 'You join yourself, in your own name, on the official site only — never a sent link, one account, no VPN. Never deposit, gamble, spend to earn faster, or pay to unlock. Read the data-sharing terms first — that trade-off is the product. Bots never sign up, install an extension, browse for points, or handle credentials/ID. Screenshot the terms first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot eligibility, payout and expiry terms before earning, set your own time line, stop at your line. Anything needing purchase/deposit beyond spending already planned is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record the balance shown, even if tiny or unknown, and time spent. A snapshot is evidence, not income; value stays UNKNOWN until a payout lands.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'First moment this counts: a known amount landing in a destination you control, recorded here (amount + destination kind, never codes or account details). Everything before was a vendor claim.' },
];

export const GENER8_EVIDENCE_PATH = [
  'Same venture-evidence ledger as walkthroughs #1-#18 (mti6_venture_evidence_v1, localStorage; IndexedDB v3, no new store), subjectId gener8 only — other subjects never leak in.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED → JOIN_CONFIRMED → SETUP_ATTESTED → BALANCE_SNAPSHOT → PAYOUT_RECEIVED (known amount + destination verifies; UNKNOWN never verifies).',
  'Corrections are new records; SKIPPED needs a reason; secret-shaped notes refused; codes/addresses/ID never enter MTI6.',
  'Mobile parity reads the same registry, UNKNOWN/NO_DATA until evidence recorded — mobile never invents progress. NOT_CONNECTED.',
] as const;

export interface Gener8Risk { id: string; title: string; detail: string; label: string }

export const GENER8_RISKS: Gener8Risk[] = [
  { id: 'data-sharing-product', title: 'Data-sharing trade-off is the product', label: 'RECORDED (CATALOGUE)', detail: 'Catalogue risk flag verbatim. Owner reads exactly what browsing data is shared, with whom, and how to stop, on the official site before joining; MTI6 never installs an extension or shares data.' },
  { id: 'points-no-value', title: 'Points have no monetary value', label: 'RECORDED (CATALOGUE)', detail: 'Catalogue flag verbatim: points have no monetary value. MTI6 derives no dollar value, rate or APY, ever.' },
  { id: 'gap-fill', title: '#15 gap filled, later numbers unchanged', label: 'FLAGGED GAP — NOW BUILT', detail: 'Gener8 queue 5 was assumed #15 in Wave42/Wave49 and absent through Wave56/63; this walkthrough builds #15 itself. #16 FaucetCrypto, #17 DutchyCorp, #18 CoinGecko Candy keep their numbers.' },
  { id: 'terms-not-recorded', title: 'Voucher/expiry/privacy terms not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS', detail: 'No voucher catalogue, expiry, conversion, data-recipient or opt-out term is recorded in this repo. Verify on the official site before earning.' },
  { id: 'balance-iou', title: 'Points balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED', detail: 'Value exists only when a voucher lands, works, and is owner-recorded. MTI6 has observed no payout.' },
  { id: 'extension-permissions', title: 'Extension permissions are a hard line', label: 'HARD LINE', detail: 'Browser/extension/app is the recorded platform. Owner reviews every permission himself; bots never install, enable, or browse for rewards.' },
];

const intel = intelOpportunities().find((o) => o.id === 'earn:gener8');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const GENER8_INTEL = {
  opportunityId: 'earn:gener8',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Gener8 terms, prepare owner join card, record first payout evidence. Prepare-only; never join, install, shop, or claim.',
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

export interface Gener8QuestProgress {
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

export function deriveGener8Quest(
  records: VentureEvidenceRecord[] = [],
): Gener8QuestProgress {
  const mine = records.filter((r) => r.subjectId === GENER8_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = GENER8_QUEST_STEPS.map((step) => {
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
    done, total: GENER8_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function gener8Summary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveGener8Quest(records);
  return {
    subjectId: GENER8_SUBJECT_ID,
    truth: GENER8_SOURCE.truth,
    playbookRank: GENER8_SOURCE.playbookRank,
    payoutModes: GENER8_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: GENER8_INTEL.capitalStage.id,
    assignmentState: GENER8_INTEL.assignmentProposal.state,
    riskLocks: GENER8_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: GENER8_CHECKED_AT,
    display: quest.done === 0
      ? 'Gener8 walkthrough #15 · queue 5 after Fetch #10 · DISCOVERED not VERIFIED · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · profitability UNKNOWN · observation-only NOT_CONNECTED'
      : `Gener8 quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const GENER8_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to unlock — observation-only, CAN_EXECUTE=false. No return, APY, or rate figure is stated or derived.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, install, shop, claim, connect a wallet/account, or handle credentials, ID, card codes, wallet addresses, or seed phrases.',
  'Pick the route and verify eligibility, payout and expiry terms on the official site before earning; terms beyond the catalogue row are NOT RECORDED.',
  'Task time only inside the owner line, terms screenshotted first; effective pay UNKNOWN until a payout lands and time is recorded.',
  'Balance is a vendor IOU: recorded payouts NO_DATA until a payout lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN.',
] as const;
