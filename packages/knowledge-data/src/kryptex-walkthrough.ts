/** Kryptex walkthrough (wave3 W3-1, 2026-12-15):
 *  walkthrough #6 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3), Surveys (#4) and Cointiply (#5),
 *  mirroring their playbook pattern. Rank-6 pick is derived,
 *  not chosen freely: mining-knowledge TOP_STRATEGY rank 6
 *  is kryptex-mobile-experiment ("EXPERIMENT LAST", LOW
 *  effort, HIGH risk) for phone-only/no-capital/US. It is
 *  the last rung: every rung above is joined or owner-
 *  skipped first. Single home shared web + Expo mobile;
 *  src/kryptex-walkthrough.ts is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It does
 *  not mine, install, sign up, deposit, gamble, withdraw,
 *  or connect a wallet, and its live seam is NOT_CONNECTED.
 *  The owner alone decides whether to run the experiment,
 *  outside MTI6, and does every step himself. Bots never
 *  mine on the owner's phone.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources (Kryptex
 *  DISCOVERED, MINING, payouts "BTC, ETH, LTC, USDT, USDC,
 *  BNB, TRX, gift cards", "PC / Android / pool", "One-click
 *  miner auto-switching coins, plus multi-coin pool", risk
 *  "Custodial app balance, no proof of reserves; small-exit
 *  fees high", eligibility "Real GPU/CPU/ASIC required"),
 *  mining-gift-discovery (REAL_MINING; Windows miner plus
 *  official Android miner APK, Android 9+, 6 GB RAM; BTC
 *  withdrawal threshold reported; "Android APK installs
 *  from outside the Play Store — only from kryptex.com,
 *  never a mirror"; "MTI6 has observed no payout"),
 *  mining-perfection MOBILE_MINING_FACTS (battery HIGH,
 *  heat HIGH, data UNKNOWN, "6 GB real RAM (virtual RAM
 *  does not count). Base Galaxy A14 is 4 GB — may not run",
 *  safety EXPERIMENTAL, vendor discourages mining on a
 *  primary phone), and TOP_STRATEGY rank 6 (decision rule:
 *  "Run once to learn and record real numbers; stop unless
 *  recorded net after electricity + wear is positive over
 *  a full week. Label EXPERIMENT, never income, until a
 *  withdrawal lands").
 *
 *  NO RATE OR RETURN CLAIMS: MTI6 states no earnings rate,
 *  no expected amount, and no return on this surface. A
 *  vendor monthly figure exists in the registries as a
 *  labelled claim; it is NOT repeated here as a rate, and
 *  net is UNKNOWN until coin earned, electricity, battery
 *  wear, heat and data are measured and a withdrawal lands.
 *  Current thresholds, fees and account terms are
 *  UNVERIFIED vendor terms — the only threshold named is
 *  the reported one, labelled reported, to verify on the
 *  official site before joining. DISCOVERED is not
 *  VERIFIED; MTI6 has observed no payout.
 *
 *  HARD LINES: experiment, never income, until a withdrawal
 *  lands. Never deposit, never gamble, never pay to
 *  withdraw/unlock, never buy hardware for this rung.
 *  Official APK from kryptex.com only, never a mirror.
 *  Owner joins himself, outside MTI6; bots prepare only,
 *  never sign up, install, mine, or handle credentials or
 *  seed phrases. CAN_EXECUTE=false. No fake balances:
 *  recorded payouts NO_DATA until a verified payout (known
 *  amount + owner-controlled destination) is owner-
 *  recorded; UNKNOWN is null, never $0. Green is reserved
 *  for a verified payout and is not used on this surface.
 *  IndexedDB stays v3 (same localStorage venture-evidence
 *  ledger as #1–#5, subjectId 'kryptex', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const KRYPTEX_SUBJECT_ID = 'kryptex';
export const KRYPTEX_CHECKED_AT = '2026-12-15';
export const KRYPTEX_PROVENANCE =
  'Derived from earning-sources.ts + mining-gift-discovery.ts + mining-perfection.ts MOBILE_MINING_FACTS (Kryptex DISCOVERED, EXPERIMENTAL) and mining-knowledge TOP_STRATEGY rank 6 kryptex-mobile-experiment. The BTC threshold named is reported in the discovery registry — UNVERIFIED current terms, verify on the official site before joining. MTI6 states no rate and no expected amount; net UNKNOWN until measured costs and a landed withdrawal are recorded.';

const source = EARNING_SOURCES.find((s) => s.id === 'kryptex');
const playbook = TOP_STRATEGY.find((p) => p.id === 'kryptex-mobile-experiment');

/** Registry truth, never upgraded by this surface. */
export const KRYPTEX_SOURCE = {
  id: KRYPTEX_SUBJECT_ID,
  name: source?.name ?? 'Kryptex',
  category: source?.category ?? 'MINING',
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
  playbookPlay: playbook?.play ?? 'NOT RECORDED',
  effort: playbook?.effort ?? 'NOT RECORDED',
  cost: playbook?.cost ?? 'NOT RECORDED',
  risk: playbook?.risk ?? 'NOT RECORDED',
  decisionRule: playbook?.decisionRule ?? 'NOT RECORDED',
  payoutState: playbook?.payoutState ?? 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  /** PC-centric eligibility vs recorded Android miner, shown. */
  labelNote: 'Eligibility is recorded "Real GPU/CPU/ASIC required" (PC-centric) while discovery also records an official Android miner APK (Android 9+, 6 GB RAM) — the phone path is the experiment, not the main product, and the base 4 GB Galaxy A14 may not run it at all.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface KryptexPayoutOption {
  id: Extract<PayoutModeId, 'SELF_CUSTODY' | 'GIFT_CARD'>;
  label: string;
  /** Thresholds are reported, never current fact. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const KRYPTEX_PAYOUT_OPTIONS: KryptexPayoutOption[] = [
  {
    id: 'SELF_CUSTODY', label: 'Withdraw to a wallet you control — BTC / ETH / LTC / USDT / USDC / BNB / TRX recorded',
    minimumLabel: 'BTC withdrawals from 0.00025 BTC reported in the discovery registry — UNVERIFIED current terms, verify on the official site; fees NOT RECORDED, small-exit fees recorded as high',
    tradeoff: 'The experiment only counts when a withdrawal lands in a wallet you control. Until then the app balance is a custodial vendor IOU with no proof of reserves recorded, and a balance that never reaches the threshold may never be collectable. You withdraw yourself, outside MTI6 — bots never connect a wallet or see a seed phrase.',
    badges: ['CRYPTO', 'OWNER-WITHDRAWS ONLY', 'THRESHOLD REPORTED — UNVERIFIED', 'SMALL-EXIT FEES HIGH (RECORDED)'],
    provenance: 'earning-sources.ts payouts + risk flag; mining-gift-discovery.ts reported BTC threshold. Current thresholds/fees UNVERIFIED.',
  },
  {
    id: 'GIFT_CARD', label: 'Gift cards — recorded payout kind, availability UNVERIFIED',
    minimumLabel: 'Gift-card minimum / availability: NOT RECORDED (UNVERIFIED — verify on the official site before running the experiment)',
    tradeoff: 'Recorded as a payout kind, with Amazon gift cards reported in discovery. A gift card only counts when it is issued to you and redeemable; an in-app balance toward one is still a vendor IOU. Never deposit or buy anything to reach a gift-card threshold — that turns an experiment into spending.',
    badges: ['GIFT CARD', 'AVAILABILITY NOT RECORDED', 'NEVER DEPOSIT TO REACH IT'],
    provenance: 'earning-sources.ts payouts "gift cards"; mining-gift-discovery.ts "Amazon gift cards reported". Minimum NOT RECORDED.',
  },
];

export const KRYPTEX_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout route — wallet you control, or gift card if actually offered — and verify the current threshold, fees and terms on the official site before you join or mine anything. Also check the RAM gate first: 6 GB real RAM recorded, virtual RAM does not count, and the base Galaxy A14 at 4 GB may not run it. Mining toward a threshold you cannot reach strands the balance and still wears the phone.',
  starPrep: 'STAR prep, not a promise: rank 6 is EXPERIMENT LAST, HIGH risk, behind Honeygain, gift/offerwall, Brave, surveys and Cointiply. MTI6 states no rate and no expected amount. The point is measured learning — coin earned versus battery, heat, data and electricity — with a stop rule, never income until a withdrawal lands.',
  switchWarning: 'Switching payout route may strand a balance below the old threshold. Record the stranded amount if the app shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const KRYPTEX_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'RAM gate first: the Android miner is recorded as needing 6 GB real RAM (virtual RAM does not count) and Android 9+; the base 4 GB A14 may not run it. If it will not run, the experiment is over — never buy hardware for this rung and never sideload a mirror build to force it.',
    'Battery impact HIGH and heat impact HIGH (mining-perfection MOBILE_MINING_FACTS): continuous mining load, sustained heat accelerates battery wear, and the vendor discourages mining on a primary phone. This is your main phone — wear is a real cost, not a footnote.',
    'Data usage UNKNOWN — not recorded; measure before claiming. Electricity and wear amounts are likewise NOT RECORDED in MTI6 — UNKNOWN, never assumed zero; net stays UNKNOWN until you record them.',
    'The APK installs from outside the Play Store: only from kryptex.com, never a mirror, never a link someone sent you. Bots never install, sign up, or mine. Never enter a seed phrase or password into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-perfection.ts MOBILE_MINING_FACTS (EXPERIMENTAL, checked 2026-12-14); mining-gift-discovery.ts Android APK / 6 GB RAM / official-source warning. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const KRYPTEX_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play — experiment last, RAM gate first', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Kryptex is recorded DISCOVERED, not VERIFIED, and rank 6 EXPERIMENT LAST: label it EXPERIMENT, never income, until a withdrawal lands. MTI6 states no rate. Check the gate before anything else — 6 GB real RAM recorded, base Galaxy A14 4 GB may not run it — and treat the in-app balance as $0 for planning until a payout lands and you record it.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: KRYPTEX_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, official source only, never deposit', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site only; the Android APK comes only from kryptex.com, never a mirror and never a sent link. Never deposit, never gamble, never pay to withdraw or unlock, and never buy hardware for this rung. Bots never sign up, install, or mine as you, and never handle your password or seed phrase. Screenshot the threshold/fee terms the site shows you first.' },
  { id: 'cap', label: 'Set experiment bounds + stop rules', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Time-box the experiment and record that bounds are set: session length you choose, heat/battery stop rules, and what you will measure (coin earned vs battery, heat, data, electricity). Decision rule: stop unless recorded net after electricity + wear is positive over a full week. Heat, swelling, throttling or a hot primary phone is an immediate stop, not a grind.' },
  { id: 'snapshot', label: 'First balance + cost check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if tiny or unknown, alongside the measured battery/heat/data cost. A snapshot is evidence, not income — and without the costs, net stays UNKNOWN, never assumed positive and never $0.' },
  { id: 'payout', label: 'First withdrawal landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment the experiment counts as earning: a known amount landing via your picked route in a wallet or gift card you control, recorded here. Everything before this was a vendor claim. A pending withdrawal is not a landed payout, and one landed payout still does not make phone mining income without recorded net after costs.' },
];

// ------------------------------------------------ venture-evidence path
export const KRYPTEX_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys/Cointiply (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId kryptex only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (route kind only) → JOIN_CONFIRMED (owner-joined, no deposit, official source) → SETUP_ATTESTED (experiment bounds + stop rules set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, measured costs noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason (for example the 4 GB RAM gate), STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; wallet addresses and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress and never mines. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface KryptexRisk { id: string; title: string; detail: string; label: string }

export const KRYPTEX_RISKS: KryptexRisk[] = [
  { id: 'ram-gate-may-not-run', title: 'RAM gate — base A14 may not run it', label: 'RECORDED (MOBILE FACTS)',
    detail: '"6 GB real RAM (virtual RAM does not count). Base Galaxy A14 is 4 GB — may not run." A rung that will not run is skipped with a reason, never forced with mirrors and never used to justify buying hardware.' },
  { id: 'heat-battery-wear', title: 'Heat + battery wear on the primary phone', label: 'RECORDED HIGH / EXPERIMENTAL',
    detail: 'Battery impact HIGH, heat impact HIGH; sustained heat accelerates battery wear and the vendor discourages mining on a primary phone. Wear and electricity are real costs in the net — UNKNOWN until measured, never assumed zero.' },
  { id: 'sideload-mirror-malware', title: 'Sideload source — official APK only', label: 'RECORDED RISK FLAG',
    detail: '"Android APK installs from outside the Play Store — only from kryptex.com, never a mirror." Fake miner downloads are the classic malware route; a sent link or mirror build is a stop signal, full stop.' },
  { id: 'custodial-no-reserves', title: 'Custodial balance, no proof of reserves', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flag: "Custodial app balance, no proof of reserves; small-exit fees high". Until a withdrawal lands in a destination you control, the balance is a vendor IOU that fees may erase.' },
  { id: 'negative-net', title: 'Net likely zero or negative — measure, then stop', label: 'PLAYBOOK COST + DECISION RULE',
    detail: 'Playbook cost: electricity + battery degradation, expected net likely zero or negative. Decision rule: stop unless recorded net after electricity + wear is positive over a full week. MTI6 states no rate; profitability with any unknown input is UNKNOWN.' },
  { id: 'threshold-stranding', title: 'Threshold may never be reached', label: 'REPORTED THRESHOLD — UNVERIFIED',
    detail: 'BTC withdrawals from 0.00025 BTC reported; current terms UNVERIFIED. Phone-scale mining may strand below threshold while still wearing the phone — pick the route and verify terms before earning, and record a stranded balance as UNKNOWN if the app does not show it.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:kryptex');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. All six RISK_LOCKS shown. No STRATEGY_PLAYS entry
 *  endorses a mining experiment, so strategyPlay is null
 *  on purpose; the scale gate is the playbook decision
 *  rule. Live seam NOT_CONNECTED: observation-only, MTI6
 *  never mines or connects. */
export interface KryptexStrategyPlay {
  id: string; title: string; play: string; downside: string;
  scaleGate: string; riskLockIds: string[];
}

export const KRYPTEX_INTEL: {
  opportunityId: string;
  truth: string;
  components: ReturnType<typeof intelOpportunities>[number]['components'] | null;
  rankReason: string;
  assignmentProposal: ReturnType<typeof intelOpportunities>[number]['assignmentProposal'];
  nextOwnerStep: string;
  seams: { recorded: 'RECORDED'; live: 'NOT_CONNECTED' };
  capitalStage: { stage: number; id: string; title: string; entryEvidence: string; guardrail: string };
  strategyPlay: KryptexStrategyPlay | null;
  strategyPlayNote: string;
  riskLocks: typeof RISK_LOCKS;
  canExecute: false;
} = {
  opportunityId: 'earn:kryptex',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JUDAH', role: 'Mining operations watch', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Kryptex terms/thresholds, prepare owner experiment card, record first withdrawal evidence. Prepare-only; never mine, install, or deposit.',
  },
  nextOwnerStep: intel?.nextOwnerStep
    ?? 'Owner reviews prepared card and joins himself if he chooses; bots never sign up.',
  seams: intel?.seams ?? { recorded: 'RECORDED' as const, live: 'NOT_CONNECTED' as const },
  capitalStage: seedStage
    ? { stage: seedStage.stage, id: seedStage.id, title: seedStage.title,
        entryEvidence: seedStage.entryEvidence, guardrail: seedStage.guardrail }
    : { stage: 1, id: 'seed', title: 'SEED — first recorded payouts',
        entryEvidence: 'NOT RECORDED', guardrail: 'In-app balance = $0 for planning until a payout lands.' },
  strategyPlay: null,
  strategyPlayNote: 'No intel strategy play endorses phone mining; this rung is a measured experiment last, scaled by nothing except recorded net after costs over a full week.',
  /** All six intel risk locks, shown in full. */
  riskLocks: RISK_LOCKS,
  canExecute: false as const,
};

// ------------------------------------------------ recorded-only quest derivation
export interface KryptexQuestProgress {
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
 *  read, subject 'kryptex' only. Amount null = UNKNOWN. */
export function deriveKryptexQuest(
  records: VentureEvidenceRecord[] = [],
): KryptexQuestProgress {
  const mine = records.filter((r) => r.subjectId === KRYPTEX_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = KRYPTEX_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app mining balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: KRYPTEX_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function kryptexSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveKryptexQuest(records);
  return {
    subjectId: KRYPTEX_SUBJECT_ID,
    truth: KRYPTEX_SOURCE.truth,
    playbookRank: KRYPTEX_SOURCE.playbookRank,
    payoutModes: KRYPTEX_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: KRYPTEX_INTEL.capitalStage.id,
    assignmentState: KRYPTEX_INTEL.assignmentProposal.state,
    riskLocks: KRYPTEX_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: KRYPTEX_CHECKED_AT,
    display: quest.done === 0
      ? 'Kryptex walkthrough #6 · rank 6 EXPERIMENT LAST · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Kryptex quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const KRYPTEX_LAWS = [
  'Experiment, never income, until a withdrawal lands — observation-only, CAN_EXECUTE=false, bots never mine.',
  'Never deposit, never gamble, never pay to withdraw or unlock, never buy hardware for this rung.',
  'Owner joins himself, outside MTI6, official APK from kryptex.com only, never a mirror — bots prepare only, never sign up, install, mine, connect a wallet, or handle credentials/seed phrases.',
  'RAM gate and payout route verified before earning; reported threshold is UNVERIFIED until owner records official terms; MTI6 states no rate — net UNKNOWN until measured costs and a landed withdrawal are recorded.',
  'Time-boxed with heat/battery stop rules; stop unless recorded net after electricity + wear is positive over a full week.',
  'In-app balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED.',
] as const;
