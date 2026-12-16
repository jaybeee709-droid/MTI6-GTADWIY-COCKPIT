/** Fetch walkthrough (wave10 EARNING-10, 2026-12-15):
 *  walkthrough #10 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3), Surveys (#4), Cointiply (#5),
 *  Kryptex (#6), Freecash (#7), KashKick (#8) and
 *  Mistplay (#9), mirroring their playbook pattern. The
 *  TOP_STRATEGY ladder is complete at 6/6 — there is no
 *  rank 10 and none is invented here. The #10 pick is
 *  derived, not chosen freely: mining-gift-discovery
 *  lists its GIFT_REWARDS members in order Freecash,
 *  Swagbucks, Mistplay, KashKick, Fetch; the first four
 *  are built (#7, #2, #9, #8), so Fetch is the last
 *  unbuilt gift-rewards member in registry order —
 *  building it completes that member set 5/5. Fetch
 *  already has its canonical earning-sources catalogue
 *  row (GIFT_REWARDS, canonical catalogueId, DISCOVERED),
 *  so no catalogue row is added and the source count
 *  stays 101. Single home shared web + Expo mobile;
 *  src/fetch-walkthrough.ts is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  does not scan receipts, link email/retailer accounts,
 *  buy anything to scan, deposit, gamble, spend,
 *  withdraw, sign up, install, or connect a
 *  wallet/account, and its live seam is NOT_CONNECTED.
 *  The owner alone decides whether to join, outside
 *  MTI6, and does every step himself. Receipts never
 *  enter MTI6: a receipt is purchase data.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources (Fetch
 *  GIFT_REWARDS: "Points for scanning receipts and
 *  shopping", payouts "Gift cards only", platforms
 *  "Android / iOS / extension", risk flags
 *  "Gift-cards-only; points expire after inactivity;
 *  purchase-data collection", eligibility "US only
 *  reported") and mining-gift-discovery (Fetch
 *  GIFT_REWARDS: "Scan any shopping receipt for points;
 *  redeem for gift cards. Receipts also teach brands
 *  what people buy", gift routes "Amazon, Target,
 *  Walmart, Visa/Mastercard prepaid and 600+ brand gift
 *  cards", platforms Android/iOS, "Official FAQ: most
 *  rewards from 3,000 points, first redemption $10+
 *  reported; gift cards only, no PayPal. MTI6 has
 *  observed no payout", "Free; cost is purchase-data
 *  sharing", "Points expire after 90 days inactive;
 *  points have no cash value", "eReceipt linking
 *  connects email/retailer accounts — a data decision").
 *
 *  NO RATE CLAIMS: MTI6 states no hourly rate, no
 *  per-receipt amount, and no expected earnings on this
 *  surface — effective pay is UNKNOWN until a gift card
 *  lands and the owner records the time it took. The
 *  only figures named are the reported ones (most
 *  rewards from 3,000 points, first redemption $10+
 *  reported, points expire after 90 days inactive),
 *  labelled reported, UNVERIFIED current terms — verify
 *  on the official site before joining; they are not a
 *  promise and no point value is derived from them.
 *  Fees, payout timing and ID-check terms are NOT
 *  RECORDED in this repo. DISCOVERED is not VERIFIED;
 *  MTI6 has observed no payout. Two tensions are shown,
 *  not hidden: the catalogue lists an extension platform
 *  the discovery registry does not (both shown, neither
 *  silently adopted), and "free" here means the cost is
 *  purchase-data sharing — points with no cash value are
 *  a vendor IOU until a card code lands and works.
 *  Fetch has no TOP_STRATEGY playbook, so intel
 *  profitability and effort honestly read UNKNOWN — no
 *  rank is borrowed from the rank-2 playbook.
 *
 *  HARD LINES: never deposit, never gamble, never buy
 *  anything to earn points, never pay to
 *  withdraw/unlock, no card for "free trials" without a
 *  cancel plan (and never through MTI6). Owner joins
 *  himself, outside MTI6, one account, no VPN; bots
 *  prepare only, never sign up, scan, install, link
 *  accounts, or handle credentials, ID documents, card
 *  codes, receipts, or seed phrases. CAN_EXECUTE=false.
 *  No fake balances: recorded payouts NO_DATA until a
 *  verified payout (known amount + owner-controlled
 *  destination) is owner-recorded; UNKNOWN is null,
 *  never $0. Green is reserved for a verified payout
 *  and is not used on this surface. IndexedDB stays v3
 *  (same localStorage venture-evidence ledger as #1–#9,
 *  subjectId 'fetch', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const FETCH_SUBJECT_ID = 'fetch';
export const FETCH_CHECKED_AT = '2026-12-15';
export const FETCH_PROVENANCE =
  'Derived from earning-sources.ts (Fetch GIFT_REWARDS catalogue row, canonical catalogueId) + mining-gift-discovery.ts (Fetch GIFT_REWARDS, last unbuilt gift-rewards member in registry order after Freecash/Swagbucks/Mistplay/KashKick). The 3,000-point / $10+ first-redemption figures and 90-day inactivity expiry named are reported in the discovery registry — UNVERIFIED current terms, verify on the official site before joining; no point value is derived. Fees, payout timing, ID-check terms and any earnings rate: NOT STATED by MTI6 (no rate claims); effective pay UNKNOWN until a gift card lands and the time spent is recorded. No TOP_STRATEGY playbook names Fetch, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'fetch');

/** Registry truth, never upgraded by this surface. */
export const FETCH_SOURCE = {
  id: FETCH_SUBJECT_ID,
  name: source?.name ?? 'Fetch',
  category: source?.category ?? 'GIFT_REWARDS',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** No TOP_STRATEGY playbook names Fetch: rank is
   *  null, never borrowed from rank 2. */
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names Fetch',
  playbookPlay: 'NOT RECORDED',
  effort: 'NOT RECORDED',
  cost: 'Free; cost is purchase-data sharing (discovery registry)',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own data-sharing line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  /** Platform-list + purchase-data tensions, shown. */
  labelNote: 'Catalogue lists platforms "Android / iOS / extension", gift-discovery lists Android/iOS only — both are shown, neither is hidden. Either way the recorded payout is gift cards only, no PayPal, and the recorded cost is purchase-data sharing: receipts teach brands what people buy, so a points balance is a vendor IOU bought with data until a card code lands and works.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface FetchPayoutOption {
  id: Extract<PayoutModeId, 'GIFT_CARD'>;
  label: string;
  /** Figures are reported in-repo, never current fact. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only one route is recorded in this repo: gift cards.
 *  No cash, PayPal, bank or crypto route is recorded
 *  for Fetch, so none is offered here — picking the
 *  store kind before earning is the whole decision. */
export const FETCH_PAYOUT_OPTIONS: FetchPayoutOption[] = [
  {
    id: 'GIFT_CARD', label: 'Gift cards only — pick your store first',
    minimumLabel: 'Most rewards from 3,000 points, first redemption $10+ reported (official FAQ via discovery registry) — reported figures, not a recorded minimum promise; no point value derived; fees and timing NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Discovery records Amazon, Target, Walmart, Visa/Mastercard prepaid and 600+ brand gift cards, and states plainly: gift cards only, no PayPal. A gift card only spends at its store, so pick this route only for a store you already spend at; until the card code lands and works, the points balance is a vendor IOU with no cash value. Record the landed amount and store kind — never the card code, never a receipt — in MTI6.',
    badges: ['GIFT CARD ONLY', 'NO PAYPAL RECORDED', 'STORE-LOCKED VALUE', 'POINTS EXPIRE — REPORTED'],
    provenance: 'mining-gift-discovery.ts gift routes + reported FAQ figures; earning-sources.ts payouts "Gift cards only". Current terms UNVERIFIED.',
  },
];

export const FETCH_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your gift-card store — the only payout route recorded for Fetch — and verify the current point thresholds, expiry, eligibility and data terms on the official site before you join or scan anything. Earning points toward a card for a store you do not spend at strands the balance, points expire after inactivity (90 days reported), and an in-app points balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: this is purchase-data-for-gift-cards — only ever scan receipts from shopping you already did, never buy anything to earn points, and decide your data line first (eReceipt linking connects email/retailer accounts; that is a separate owner data decision, never a default). MTI6 states no rate and no expected amount — anyone promising one is guessing. Never deposit, gamble, or pay to unlock a reward; that turns free earning into spending.',
  switchWarning: 'Switching gift-card store may strand points below the old card gate, and inactivity expiry (90 days reported) can erase them. Record the stranded amount if the app shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const FETCH_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Android / iOS (catalogue also lists an extension, discovery does not), so the A14 can run it as an app; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Receipt scanning uses the camera and storage for the app; battery, data and storage impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Install only from official stores/site yourself and check the publisher — a lookalike listing or a sent link is a stop signal. Bots never install, sign up, or scan.',
    'Never buy hardware, storage, or anything to scan for points, and never enter a password, ID document, card, receipt, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts + mining-gift-discovery.ts platform fields. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const FETCH_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Fetch is recorded DISCOVERED, not VERIFIED: points for scanning receipts and shopping, redeemable for gift cards only, no PayPal route recorded, and the recorded cost is purchase-data sharing. MTI6 states no rate and no TOP_STRATEGY rank names Fetch. Until a gift card lands in a store account you control and you record it here, treat the points balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick gift-card store before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: FETCH_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your gift-card store first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never buy anything to earn points, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, scan, install, link accounts, or handle your password, ID documents, card, receipts, or seed phrase. Screenshot the point, expiry and eligibility terms the app shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your data line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the point-threshold, expiry and data terms before scanning for points, and set your own data line: receipts only from shopping you already did, eReceipt email/retailer linking only if you separately decide that data trade, and stop at your line. The line is yours; MTI6 states no rate and no expected amount. An offer that needs a purchase to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First points balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if tiny or unknown, and note the time you spent — never upload a receipt. A snapshot is evidence, not income; without the time your effective pay stays UNKNOWN, never assumed, and expiry (90 days inactive reported) means a stale snapshot may already be gone.' },
  { id: 'payout', label: 'First gift card landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Fetch counts as earning: a known gift-card amount landing for your picked store and working, recorded here (amount + store kind, never the card code). Everything before this was a vendor claim. A pending redemption is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const FETCH_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys/Cointiply/Kryptex/Freecash/KashKick/Mistplay (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId fetch only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (GIFT_CARD, the only recorded route; store kind in your note, never a card code or receipt) → JOIN_CONFIRMED (owner-joined, no deposit, no purchase-to-earn) → SETUP_ATTESTED (terms screenshotted, data line set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, receipts, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface FetchRisk { id: string; title: string; detail: string; label: string }

export const FETCH_RISKS: FetchRisk[] = [
  { id: 'gift-cards-only', title: 'Gift cards only — no PayPal route recorded', label: 'RECORDED (DISCOVERY + CATALOGUE)',
    detail: 'Discovery registry: "gift cards only, no PayPal", with Amazon/Target/Walmart/Visa-Mastercard prepaid and 600+ brand cards recorded; catalogue payouts read "Gift cards only". If no listed store is one you already spend at, the rung is SKIPPED with that reason — points toward an unusable card are stranded value, not earnings.' },
  { id: 'purchase-data-cost', title: 'The cost is purchase-data sharing', label: 'RECORDED (DISCOVERY + CATALOGUE)',
    detail: 'Discovery cost: "Free; cost is purchase-data sharing", and "Receipts also teach brands what people buy"; catalogue flags "purchase-data collection". What you buy, where and when is the product. Decide the data line before scanning; MTI6 never receives receipts.' },
  { id: 'points-expire-no-cash-value', title: 'Points expire; points have no cash value', label: 'REPORTED — UNVERIFIED TERMS',
    detail: 'Discovery registry: "Points expire after 90 days inactive; points have no cash value", catalogue: "points expire after inactivity". A points balance can vanish without ever becoming a card. Current terms are UNVERIFIED — verify on the official site.' },
  { id: 'ereceipt-linking', title: 'eReceipt linking connects email/retailer accounts', label: 'RECORDED (DISCOVERY)',
    detail: 'Discovery registry: "eReceipt linking connects email/retailer accounts — a data decision." Linking is never a default step in this quest and never done by bots; it is a separate owner decision with account-access consequences, recorded as SKIPPED if declined.' },
  { id: 'points-iou', title: 'Points are a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Reported figures (most rewards from 3,000 points, first redemption $10+ reported) do not make a point worth a derived cash amount, and MTI6 derives none. Value exists only when a known gift-card amount lands for your picked store, works, and you record it. MTI6 has observed no payout.' },
  { id: 'buy-to-earn-trap', title: 'Buying to scan is spending, not earning', label: 'RECORDED COST SHAPE + HARD LINE',
    detail: 'Only receipts from shopping already done belong in this quest. Buying anything — or chasing a brand offer — to earn points converts free earning into spending; MTI6 never buys, deposits, or gambles, and neither should the quest.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:fetch');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. No playbook names Fetch, so profitability and
 *  effort read UNKNOWN, never borrowed from rank 2, and no
 *  strategy play is claimed for it. All six RISK_LOCKS
 *  shown. Live seam NOT_CONNECTED: observation-only. */
export const FETCH_INTEL = {
  opportunityId: 'earn:fetch',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Fetch terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never scan, pay, or deposit.',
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
export interface FetchQuestProgress {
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
 *  read, subject 'fetch' only. Amount null = UNKNOWN. */
export function deriveFetchQuest(
  records: VentureEvidenceRecord[] = [],
): FetchQuestProgress {
  const mine = records.filter((r) => r.subjectId === FETCH_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = FETCH_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app points balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: FETCH_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function fetchSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveFetchQuest(records);
  return {
    subjectId: FETCH_SUBJECT_ID,
    truth: FETCH_SOURCE.truth,
    playbookRank: FETCH_SOURCE.playbookRank,
    payoutModes: FETCH_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: FETCH_INTEL.capitalStage.id,
    assignmentState: FETCH_INTEL.assignmentProposal.state,
    riskLocks: FETCH_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: FETCH_CHECKED_AT,
    display: quest.done === 0
      ? 'Fetch walkthrough #10 · last unbuilt gift-rewards member, gift cards only, no playbook rank claimed · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Fetch quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const FETCH_LAWS = [
  'Never deposit, never gamble, never buy anything to earn points, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, scan, install, link accounts, connect a wallet/account, or handle credentials, ID documents, card codes, receipts, or seed phrases.',
  'Pick the gift-card store and verify current point thresholds, expiry, eligibility and data terms on the official site before earning; reported figures are UNVERIFIED until owner records official terms, and no point value is derived.',
  'Receipts only from shopping already done, terms screenshotted first, owner data line set, eReceipt linking only as a separate owner data decision, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a card lands and time is recorded.',
  'In-app points balance is a vendor IOU with no cash value: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; no rank 10 exists — this is the last unbuilt gift-rewards member, profitability UNKNOWN.',
] as const;
