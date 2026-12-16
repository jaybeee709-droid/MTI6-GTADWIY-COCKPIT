/** CoinGecko Candy walkthrough (Wave56 EARNING-18, 2026-12-16,
 *  base e95dee7): walkthrough #18, queue-derived next after
 *  DutchyCorp #17. The catalogue-depth queue after Fetch #10
 *  is pinned: InboxDollars(1) Pawns(2) FireFaucet(3)
 *  Microsoft Rewards(4) Gener8(5) FaucetCrypto(6)
 *  DutchyCorp(7) CoinGecko Candy(8) — so this subject is
 *  queue 8 and, continuing the landed numbering (#16/#17),
 *  walkthrough #18. GAP FLAGGED, never papered over: Gener8
 *  #15 was assumed Wave42-parallel in Wave49 but no Gener8
 *  walkthrough file/panel exists in base e95dee7; #15 stays
 *  an owed gap, this wave does not renumber #16/#17 and does
 *  not claim #15 built. Queue order is preparation evidence
 *  only, never an earnings ranking: profitability UNKNOWN.
 *  Canonical row already exists (LEARN_TO_EARN, DISCOVERED),
 *  sources stay 101. Single home shared web + mobile;
 *  src/coingecko-candy-walkthrough.ts is a shim. No
 *  TOP_STRATEGY playbook names it, so no rank is claimed.
 *
 *  OBSERVATION-ONLY: MTI6 never joins, signs up, claims,
 *  collects Candy, plays quizzes, deposits, spends, or
 *  connects an account/wallet; live seam NOT_CONNECTED,
 *  CAN_EXECUTE=false. Owner alone decides, outside MTI6.
 *
 *  GROUNDING: only vendor facts are the catalogue row —
 *  payouts "Candy points for perks", platform "Web / app",
 *  description "Education campaigns tied to Candy loyalty
 *  points.", risk "Points are perks, not cash/crypto by
 *  default", eligibility "Free account reported". Perk
 *  catalogue, point expiry, campaign terms, ID-check terms
 *  and any cash/crypto conversion are NOT RECORDED:
 *  UNKNOWN, never invented. Points are perks, not money:
 *  no dollar/crypto value is derived, ever. DISCOVERED is
 *  not VERIFIED; MTI6 has observed no payout or perk.
 *  Taxonomy: non-crypto money = Earnings; this points leg
 *  is not crypto earning and no APY/rate is derived.
 *
 *  HARD LINES: never deposit, gamble, spend to earn faster,
 *  pay to unlock, no card for "free trials" without a
 *  cancel plan (never through MTI6). Owner joins himself,
 *  one account, no VPN; bots prepare only, never handle
 *  credentials, ID, card codes, wallet addresses, seeds.
 *  Recorded payouts NO_DATA until a verified perk/payout
 *  is owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for verified payout, not used here. IndexedDB
 *  stays v3 (same venture-evidence ledger, subjectId
 *  'coingecko-candy', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const COINGECKO_CANDY_SUBJECT_ID = 'coingecko-candy';
export const COINGECKO_CANDY_CHECKED_AT = '2026-12-16';
export const COINGECKO_CANDY_WALKTHROUGH_NUMBER = 18;
export const COINGECKO_CANDY_GENER8_GAP =
  'GENER8_15_GAP_FLAGGED_NOT_BUILT_IN_E95DEE7' as const;
export const COINGECKO_CANDY_PROVENANCE =
  'Derived from earning-sources.ts (CoinGecko Learn & Earn / Candy LEARN_TO_EARN row) + earning-catalogue-depth.ts queue after Fetch #10: queue 8, next after DutchyCorp #17 (queue 7), so walkthrough #18. Gener8 queue 5 / assumed #15 has no walkthrough in base e95dee7 — gap flagged, #16/#17 not renumbered. Perk catalogue, expiry, campaign and conversion terms: NOT RECORDED (points are perks, not cash/crypto by default); effective pay UNKNOWN. No TOP_STRATEGY rank claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'coingecko-candy');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'coingecko-candy');

export const COINGECKO_CANDY_SOURCE = {
  id: COINGECKO_CANDY_SUBJECT_ID,
  name: source?.name ?? 'CoinGecko Learn & Earn / Candy',
  category: source?.category ?? 'LEARN_TO_EARN',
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
  gener8Gap: COINGECKO_CANDY_GENER8_GAP,
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names CoinGecko Candy',
  playbookPlay: 'NOT RECORDED',
  effort: 'Campaign/quiz time; amount NOT RECORDED',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate and no points value',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Catalogue records education campaigns tied to Candy loyalty points; points are perks, not cash/crypto by default. Until a perk actually lands and works and you record it, points are a vendor IOU with UNKNOWN value in MTI6 — never converted to dollars or crypto here.',
} as const;

export interface CoinGeckoCandyPayoutOption {
  id: Extract<PayoutModeId, 'CUSTODIAL_PAYOUT_ACCOUNT'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only selectable ledger mode: records the owner picked the
 *  vendor points account he controls. That is a perks
 *  account, not a cash/crypto payout route; MTI6 never
 *  opens, connects, or signs for it. Self-custody is
 *  recorded-only, never selectable. */
export const COINGECKO_CANDY_PAYOUT_OPTIONS: CoinGeckoCandyPayoutOption[] = [
  {
    id: 'CUSTODIAL_PAYOUT_ACCOUNT',
    label: 'Vendor Candy points account you control — perks only, pick it first',
    minimumLabel: 'Perk catalogue, point expiry and any conversion terms NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site); no cash/crypto amount is promised',
    tradeoff: 'Points sit with the vendor until a perk is redeemed; perks are not cash/crypto by default and MTI6 derives no value for them. Record perk + destination kind, never account details or codes.',
    badges: ['RECORDED ROUTE', 'POINTS PERKS NOT CASH', 'TERMS NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "Candy points for perks", eligibility "Free account reported". Current terms UNVERIFIED.',
  },
];

export const COINGECKO_CANDY_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your route before earning and verify the current perk catalogue, point expiry, campaign and eligibility terms on the official site first — none is recorded in MTI6. The catalogue records Candy points for perks, not cash/crypto by default; the selectable mode here only records that you picked the vendor points account you control. Self-custody is recorded-only in this quest, never selectable, because a wallet decision is one MTI6 never makes, connects, or signs for. Points you cannot redeem are stranded vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: recorded shape is education campaigns tied to Candy loyalty points — MTI6 states no rate, no points value and no expected amount. Never deposit, gamble, spend to earn faster, or pay to unlock a perk. MTI6 and its bots never claim or collect Candy for you.',
  switchWarning: 'Switching route may strand points below a perk gate. Record the stranded points if shown — or UNKNOWN if not. UNKNOWN is never recorded as $0 and points are never converted to a dollar figure here.',
} as const;

export const COINGECKO_CANDY_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platform is Web / app — which app, and A14 performance, are UNVERIFIED here; owner checks before any join.',
    'Battery, data and storage impact amounts are NOT RECORDED — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Use the official site yourself and check the domain — lookalike Candy/airdrop pages are a stop signal. Bots never sign up or claim.',
    'Never enter a password, ID, card, wallet address, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB); earning-sources.ts platform/eligibility. Impact NOT RECORDED.',
} as const;

export const COINGECKO_CANDY_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'CoinGecko Candy is DISCOVERED, not VERIFIED: education campaigns tied to Candy loyalty points, and points are perks, not cash/crypto by default. MTI6 states no rate, no points value and no rank. Until a perk lands, works, and you record it, treat points as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: COINGECKO_CANDY_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your route first.',
    instruction: 'You join yourself, in your own name, on the official site only — never a sent link, one account, no VPN. Never deposit, gamble, spend to earn faster, or pay to unlock. Bots never sign up, claim, collect Candy, connect a wallet/account, or handle password, ID, card, or seed phrase. Screenshot perk/expiry terms first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot perk catalogue, point expiry and campaign terms before earning, set your own time line, stop at your line. A campaign needing purchase/deposit is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First points + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record points shown, even if tiny or unknown, and time spent. A snapshot is evidence, not income; value stays UNKNOWN and points are never converted here.' },
  { id: 'payout', label: 'First perk landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'First moment this counts: a known perk landing and working, recorded here (amount + destination kind, never codes). Everything before was a vendor claim; unredeemed points are not a landed payout.' },
];

export const COINGECKO_CANDY_EVIDENCE_PATH = [
  'Same venture-evidence ledger as walkthroughs #1-#17 (mti6_venture_evidence_v1, localStorage; IndexedDB v3, no new store), subjectId coingecko-candy only — other subjects never leak in. Gener8 #15 gap flagged separately, not filled by this subject.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (CUSTODIAL_PAYOUT_ACCOUNT = vendor points account; self-custody recorded-only, never selectable) → JOIN_CONFIRMED → SETUP_ATTESTED → BALANCE_SNAPSHOT → PAYOUT_RECEIVED (known amount + destination verifies; UNKNOWN never verifies).',
  'Corrections are new records; SKIPPED needs a reason; secret-shaped notes refused; codes/addresses/ID never enter MTI6.',
  'Mobile parity reads the same registry, UNKNOWN/NO_DATA until evidence recorded — mobile never invents progress. NOT_CONNECTED.',
] as const;

export interface CoinGeckoCandyRisk { id: string; title: string; detail: string; label: string }

export const COINGECKO_CANDY_RISKS: CoinGeckoCandyRisk[] = [
  { id: 'points-not-cash', title: 'Points are perks, not cash/crypto', label: 'RECORDED (CATALOGUE)', detail: 'Catalogue risk flag verbatim: "Points are perks, not cash/crypto by default". MTI6 derives no dollar/crypto value for Candy, ever.' },
  { id: 'gener8-gap', title: 'Gener8 #15 gap ahead in queue', label: 'FLAGGED GAP — NOT BUILT', detail: 'Queue 5 Gener8 was assumed #15 in Wave49; no Gener8 walkthrough exists in base e95dee7. Flagged owed, never claimed built, #16-#18 not renumbered.' },
  { id: 'terms-not-recorded', title: 'Perk/expiry/conversion terms not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS', detail: 'No perk catalogue, expiry, campaign or conversion term is recorded in this repo. Verify on the official site before earning; nothing here is a promise.' },
  { id: 'balance-iou', title: 'Points balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED', detail: 'Value exists only when a perk lands, works, and is owner-recorded. MTI6 has observed no payout/perk.' },
  { id: 'lookalike-claim-pages', title: 'Lookalike claim pages', label: 'HARD LINE', detail: 'Sent links promising Candy/crypto claims are a stop signal; official domain only, never a seed phrase or wallet connect to claim points.' },
  { id: 'spend-to-earn-trap', title: 'Spending to earn faster is spending', label: 'HARD LINE', detail: 'Campaigns needing purchases/deposits convert free earning into spending. MTI6 never buys or deposits.' },
];

const intel = intelOpportunities().find((o) => o.id === 'earn:coingecko-candy');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const COINGECKO_CANDY_INTEL = {
  opportunityId: 'earn:coingecko-candy',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Candy perk/expiry terms, prepare owner join card, record first perk evidence. Prepare-only; never claim or collect.',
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

export interface CoinGeckoCandyQuestProgress {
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

export function deriveCoinGeckoCandyQuest(
  records: VentureEvidenceRecord[] = [],
): CoinGeckoCandyQuestProgress {
  const mine = records.filter((r) => r.subjectId === COINGECKO_CANDY_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = COINGECKO_CANDY_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — no perk has landed yet. Points are perks, not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: COINGECKO_CANDY_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function coinGeckoCandySummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveCoinGeckoCandyQuest(records);
  return {
    subjectId: COINGECKO_CANDY_SUBJECT_ID,
    truth: COINGECKO_CANDY_SOURCE.truth,
    playbookRank: COINGECKO_CANDY_SOURCE.playbookRank,
    payoutModes: COINGECKO_CANDY_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: COINGECKO_CANDY_INTEL.capitalStage.id,
    assignmentState: COINGECKO_CANDY_INTEL.assignmentProposal.state,
    riskLocks: COINGECKO_CANDY_INTEL.riskLocks.length,
    gener8Gap: COINGECKO_CANDY_GENER8_GAP,
    canExecute: false as const,
    checkedAt: COINGECKO_CANDY_CHECKED_AT,
    display: quest.done === 0
      ? 'CoinGecko Candy walkthrough #18 · queue 8 after Fetch #10, next after DutchyCorp #17 · Gener8 #15 gap flagged not built · DISCOVERED not VERIFIED · points perks not cash · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `CoinGecko Candy quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const COINGECKO_CANDY_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to unlock — observation-only, CAN_EXECUTE=false. No return, APY, rate, or points-value figure is stated or derived.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, claim, collect Candy, connect a wallet/account, or handle credentials, ID, card codes, wallet addresses, or seed phrases.',
  'Pick the route and verify perk catalogue, expiry, campaign and eligibility on the official site before earning; terms NOT RECORDED, points are perks not cash/crypto by default, self-custody recorded-only never selectable.',
  'Task time only inside the owner line, terms screenshotted first; effective pay UNKNOWN until a perk lands and time is recorded.',
  'Points are a vendor IOU: recorded payouts NO_DATA until a perk lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN; Gener8 #15 gap flagged, never claimed built.',
] as const;
