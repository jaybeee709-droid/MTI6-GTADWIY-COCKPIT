/** Cointiply walkthrough (wave2 B1, 2026-12-15):
 *  walkthrough #5 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3) and Surveys (#4), mirroring their
 *  playbook pattern. Rank-5 pick is derived, not chosen
 *  freely: mining-knowledge TOP_STRATEGY rank 5 is
 *  cointiply-faucet ("Faucet (game, capped minutes)", HIGH
 *  effort, MEDIUM risk, $0) for phone-only/no-capital/US;
 *  Kryptex stays rank 6 EXPERIMENT LAST. Single home shared
 *  web + Expo mobile; src/cointiply-walkthrough.ts is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It does
 *  not claim, click, play, survey, deposit, gamble, withdraw,
 *  sign up, or connect a wallet, and its live seam is
 *  NOT_CONNECTED. The owner alone decides whether to join,
 *  outside MTI6, and does every step himself.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources (Cointiply
 *  DISCOVERED, FAUCET, payouts "BTC, DOGE, DASH, LTC",
 *  "Web / Android / iOS", "Rewards platform with faucet
 *  element since 2018", risks "Withdrawals may hold up to
 *  45 days; VPN use ends account", eligibility "Account
 *  required"), mining-gift-discovery (get-paid-to rewards
 *  site — games, surveys, offerwalls, PTC ads — paying Coins
 *  convertible to crypto; "the classic hourly faucet is
 *  gone"; withdrawal thresholds reported Oct 2026, third-
 *  party sourced; "One account per person; VPN/multi-
 *  account bans with balance loss reported"; "Offer rewards
 *  can be held while partners verify"; "MTI6 has observed
 *  no payout"), and TOP_STRATEGY rank 5 (play: "Claim faucet
 *  / offerwalls, withdraw at threshold rather than
 *  accumulating a custodial balance. Never deposit, never
 *  gamble the balance on-site"; decision rule: "Only if
 *  enjoyed as a game; cap daily minutes; withdrawal fees
 *  can erase micro-balances — batch").
 *
 *  NO RATE CLAIMS: MTI6 states no $/hour, no per-claim
 *  amount, and no Coins conversion rate on this surface.
 *  Recorded registry characterisations of earnings speed
 *  are unquantified (audit MG-23) and are NOT repeated as
 *  rates; effective pay is UNKNOWN until a payout lands
 *  and the owner records the time it took. Current
 *  thresholds, fees, hold terms, coin availability and
 *  account terms are UNVERIFIED vendor terms — the only
 *  thresholds named are the Oct 2026 reported ones, labelled
 *  reported, to verify on the official site before joining.
 *  DISCOVERED is not VERIFIED; MTI6 has observed no payout.
 *  The FAUCET label itself is disputed in-repo (audit
 *  MG-22: closer to get-paid-to rewards; the classic hourly
 *  faucet is gone) and that mismatch is shown, not hidden.
 *
 *  HARD LINES: never deposit, never gamble the balance
 *  on-site, never pay to withdraw/unlock. Owner joins
 *  himself, outside MTI6, one account, no VPN; bots prepare
 *  only, never sign up, claim, answer, play, or handle
 *  credentials or seed phrases. CAN_EXECUTE=false. No fake
 *  balances: recorded payouts NO_DATA until a verified
 *  payout (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for a verified payout and is not used on this
 *  surface. IndexedDB stays v3 (same localStorage
 *  venture-evidence ledger as #1–#4, subjectId 'cointiply',
 *  no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const COINTIPLY_SUBJECT_ID = 'cointiply';
export const COINTIPLY_CHECKED_AT = '2026-12-15';
export const COINTIPLY_PROVENANCE =
  'Derived from earning-sources.ts + mining-gift-discovery.ts (Cointiply DISCOVERED) and mining-knowledge TOP_STRATEGY rank 5 cointiply-faucet. Withdrawal thresholds named are reported Oct 2026 from a third-party review in the discovery registry — UNVERIFIED current terms, verify on the official site before joining. Fees, hold terms, Coins conversion and any earnings rate: NOT STATED by MTI6 (no rate claims); effective pay UNKNOWN until a payout and the time spent are recorded.';

const source = EARNING_SOURCES.find((s) => s.id === 'cointiply');
const playbook = TOP_STRATEGY.find((p) => p.id === 'cointiply-faucet');

/** Registry truth, never upgraded by this surface. */
export const COINTIPLY_SOURCE = {
  id: COINTIPLY_SUBJECT_ID,
  name: source?.name ?? 'Cointiply',
  category: source?.category ?? 'FAUCET',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: 'Account required',
  playbookRank: playbook?.rank ?? null,
  playbookId: playbook?.id ?? null,
  playbookTitle: playbook?.title ?? 'NOT RECORDED',
  playbookPlay: playbook?.play ?? 'NOT RECORDED',
  effort: playbook?.effort ?? 'NOT RECORDED',
  cost: playbook?.cost ?? 'NOT RECORDED',
  risk: playbook?.risk ?? 'NOT RECORDED',
  decisionRule: playbook?.decisionRule ?? 'NOT RECORDED',
  payoutState: playbook?.payoutState ?? 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  /** Audit MG-22 label/truth mismatch, shown not hidden. */
  labelNote: 'Typed FAUCET in the registry, but the recorded truth is a get-paid-to rewards site (games, surveys, offerwalls, PTC ads) and "the classic hourly faucet is gone" (audit MG-22) — do not join expecting an hourly faucet.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface CointiplyPayoutOption {
  id: Extract<PayoutModeId, 'SELF_CUSTODY' | 'CUSTODIAL_PAYOUT_ACCOUNT'>;
  label: string;
  /** Thresholds are Oct 2026 reported, never current fact. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const COINTIPLY_PAYOUT_OPTIONS: CointiplyPayoutOption[] = [
  {
    id: 'SELF_CUSTODY', label: 'Withdraw to a wallet you control — BTC / LTC / DOGE / DASH recorded',
    minimumLabel: 'Withdrawal threshold reported Oct 2026 (third-party): from $3 in LTC/DOGE/DASH or $5 in BTC — UNVERIFIED current terms, verify on the official site; fees NOT RECORDED',
    tradeoff: 'Playbook route: withdraw at threshold rather than accumulating a custodial balance, and batch because withdrawal fees can erase micro-balances. You withdraw yourself, outside MTI6 — bots never connect a wallet or see a seed phrase, and a lost key means lost coins with no support desk to reverse it. Until coins land in a wallet you control, the Coins balance is a vendor IOU.',
    badges: ['CRYPTO', 'OWNER-WITHDRAWS ONLY', 'THRESHOLD REPORTED — UNVERIFIED', 'FEES NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "BTC, DOGE, DASH, LTC"; mining-gift-discovery.ts reported thresholds Oct 2026; TOP_STRATEGY rank 5 withdraw-at-threshold/batch rule. Current thresholds/fees UNVERIFIED.',
  },
  {
    id: 'CUSTODIAL_PAYOUT_ACCOUNT', label: 'Withdraw to a custodial account you control',
    minimumLabel: 'Availability / threshold / fees for a custodial destination: NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Only if the site lets you withdraw to a custodial account in your own name. That swaps Cointiply custody for another custodian: freezes, KYC and terms changes are that custodian\'s call, and the balance is still not yours until it lands. Never leave earnings sitting on Cointiply itself as a savings account — the playbook says withdraw at threshold.',
    badges: ['CRYPTO', 'CUSTODIAL', 'AVAILABILITY NOT RECORDED', 'NEVER ACCUMULATE ON-SITE'],
    provenance: 'Destination kind only; no custodial destination is recorded in this repo for Cointiply — NOT RECORDED, verify officially.',
  },
];

export const COINTIPLY_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout coin and destination kind — wallet you control, or a custodial account you control if offered — and verify the current threshold, fees and hold terms on the official site before you join or earn anything. Earning Coins toward a threshold you cannot or will not collect strands the balance, and an on-site Coins balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: rank 5 is HIGH effort and only worth it if enjoyed as a game, with capped daily minutes. MTI6 states no rate and no expected amount — anyone promising one is guessing. Never deposit and never gamble the balance on-site to "grow" it faster; that turns a capped game into real-money loss.',
  switchWarning: 'Switching payout coin or destination may strand a balance below the old threshold. Record the stranded amount if the site shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const COINTIPLY_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Web / Android / iOS, so the A14 can reach it by browser or app; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Cost is capped minutes of attention plus data/battery for sessions on the base 4 GB RAM A14. Impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero; judge from your own use and stop if the phone slows.',
    'The minute cap protects the phone and the day: this is rank 5, behind Honeygain, gift/offerwall, Brave and surveys — it never displaces them or real work, and sessions stop at the cap even mid-grind.',
    'Use the official site/app yourself only; bots never install, sign up, or claim. Never enter a seed phrase or password into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts platform field. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const COINTIPLY_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Cointiply is recorded DISCOVERED, not VERIFIED: a get-paid-to rewards site (games, surveys, offerwalls, PTC ads) paying Coins convertible to crypto — the classic hourly faucet is gone. MTI6 states no rate. Until a payout lands in a destination you control and you record it here, treat the on-site Coins balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout coin + destination before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: COINTIPLY_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never deposit', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN (recorded: VPN/multi-account bans with balance loss). Never deposit, never gamble the balance on-site, never pay to withdraw or unlock. Bots never sign up, claim, play, or answer as you, and never handle your password or seed phrase. Screenshot the threshold/fee/hold terms the site shows you first.' },
  { id: 'cap', label: 'Set your daily minute cap', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Set a daily minute cap you choose and record that it is set (the number is yours; MTI6 states no rate and no expected amount). Rules from the playbook: only if enjoyed as a game, withdraw at threshold rather than accumulating a custodial balance, batch withdrawals because fees can erase micro-balances, never deposit, never gamble. Past the cap is a stop, not a grind.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the site shows, even if tiny or unknown, and note the capped minutes you spent. A snapshot is evidence, not income — and without the time, your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Cointiply counts as earning: a known amount landing via your picked route in a wallet or account you control, recorded here. Everything before this was a vendor claim. Withdrawal holds are recorded as possible — a pending withdrawal is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const COINTIPLY_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId cointiply only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (route kind only) → JOIN_CONFIRMED (owner-joined, no deposit) → SETUP_ATTESTED (daily minute cap set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, minutes noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; wallet addresses and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface CointiplyRisk { id: string; title: string; detail: string; label: string }

export const COINTIPLY_RISKS: CointiplyRisk[] = [
  { id: 'deposit-gamble-trap', title: 'Deposit / gamble trap — never', label: 'PLAYBOOK HARD LINE',
    detail: 'Rank-5 play: "Never deposit, never gamble the balance on-site." Any on-site game, wager, or deposit prompt that risks real money or the earned balance converts a capped free game into loss. MTI6 never deposits or gambles, and neither should the quest.' },
  { id: 'withdrawal-holds', title: 'Withdrawal holds', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flag: "Withdrawals may hold up to 45 days". A requested withdrawal is not a landed payout; only a known amount in a destination you control verifies. Current hold terms are UNVERIFIED — read them officially before earning.' },
  { id: 'vpn-multi-account-ban', title: 'VPN / multi-account ban with balance loss', label: 'RECORDED RISK FLAG',
    detail: 'Registry: "VPN use ends account"; discovery: "One account per person; VPN/multi-account bans with balance loss reported." One account, no VPN, honest use only — a ban can erase the whole balance.' },
  { id: 'offer-holds-reversals', title: 'Offer rewards held while partners verify', label: 'RECORDED (DISCOVERY)',
    detail: 'Discovery registry: "Offer rewards can be held while partners verify." Offerwall credit is a vendor claim until it clears and withdraws; never pay for an offer to chase a bigger credit.' },
  { id: 'custodial-micro-balance', title: 'Custodial micro-balance / fees erase it', label: 'PLAYBOOK DECISION RULE',
    detail: 'Decision rule: "withdrawal fees can erase micro-balances — batch", and withdraw at threshold rather than accumulating a custodial balance. Fees are NOT RECORDED in MTI6; a balance below threshold, or eaten by fees, may never be collectable.' },
  { id: 'faucet-label-gone', title: 'The classic hourly faucet is gone', label: 'RECORDED LABEL MISMATCH (MG-22)',
    detail: 'Typed FAUCET, recorded truth is a get-paid-to rewards site (games, surveys, offerwalls, PTC ads). Joining for an hourly faucet that no longer exists wastes the capped minutes; HIGH effort at rank 5 is the honest expectation, with no rate stated.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:cointiply');
const activeHour = STRATEGY_PLAYS.find((p) => p.id === 'active-hour');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. All six RISK_LOCKS shown; the active-hour play
 *  names its subset. Live seam NOT_CONNECTED:
 *  observation-only, MTI6 never claims or connects. */
export const COINTIPLY_INTEL = {
  opportunityId: 'earn:cointiply',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'BENJAMIN', role: 'Micro-earnings scout', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Cointiply terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never claim, deposit, or gamble.',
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
  /** All six intel risk locks, shown in full. */
  riskLocks: RISK_LOCKS,
  canExecute: false as const,
};

// ------------------------------------------------ recorded-only quest derivation
export interface CointiplyQuestProgress {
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
 *  read, subject 'cointiply' only. Amount null = UNKNOWN. */
export function deriveCointiplyQuest(
  records: VentureEvidenceRecord[] = [],
): CointiplyQuestProgress {
  const mine = records.filter((r) => r.subjectId === COINTIPLY_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = COINTIPLY_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. On-site Coins balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: COINTIPLY_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function cointiplySummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveCointiplyQuest(records);
  return {
    subjectId: COINTIPLY_SUBJECT_ID,
    truth: COINTIPLY_SOURCE.truth,
    playbookRank: COINTIPLY_SOURCE.playbookRank,
    payoutModes: COINTIPLY_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: COINTIPLY_INTEL.capitalStage.id,
    assignmentState: COINTIPLY_INTEL.assignmentProposal.state,
    riskLocks: COINTIPLY_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: COINTIPLY_CHECKED_AT,
    display: quest.done === 0
      ? 'Cointiply walkthrough #5 · rank 5 faucet game, capped minutes · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Cointiply quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const COINTIPLY_LAWS = [
  'Never deposit, never gamble the balance on-site, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, claim, play, answer, connect a wallet, or handle credentials/seed phrases.',
  'Pick the payout coin/destination and verify current threshold, fees and hold terms on the official site before earning; reported thresholds are UNVERIFIED until owner records official terms.',
  'Capped daily minutes, only if enjoyed as a game; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded.',
  'On-site Coins balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; Kryptex stays experiment-last.',
] as const;
