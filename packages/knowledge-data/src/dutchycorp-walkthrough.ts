/** DutchyCorp Final Autoclaim walkthrough (Wave49 EARNING-17, 2026-12-16):
 *  walkthrough #17 under a documented parallel-wave
 *  assumption: base 3f35e5f has #13 FireFaucet (queue 3)
 *  and #14 Microsoft Rewards (queue 4); queue 5 is Gener8,
 *  queue 6 FaucetCrypto, queue 7 DutchyCorp. Wave42 runs
 *  in parallel and is assumed to take Gener8 as #15, so
 *  Wave49 takes the next two: FaucetCrypto #16 and
 *  DutchyCorp #17 — disjoint subjectIds, re-check at
 *  integration if Wave42 picked differently (renumber,
 *  never double-build). Queue order is preparation
 *  evidence only, never an earnings ranking: profitability
 *  UNKNOWN, no figure stated. The canonical
 *  earning-sources row already exists (FAUCET, DISCOVERED),
 *  so no catalogue row is added and the source count
 *  stays 101. Single home shared web + Expo mobile;
 *  src/dutchycorp-walkthrough.ts is a shim. No TOP_STRATEGY
 *  playbook names DutchyCorp Final Autoclaim, so no rank is claimed.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  never joins, signs up, claims, auto-claims, plays
 *  tasks, deposits, gambles, spends, withdraws, or
 *  connects an account or wallet; live seam
 *  NOT_CONNECTED, CAN_EXECUTE=false. The owner alone
 *  decides whether to join, outside MTI6. The recorded auto-claim shape is never automated by MTI6 or its bots; no bot claims, auto-claims, or burns task tokens.
 *
 *  GROUNDING: the only vendor facts are the catalogue
 *  row — payouts "Up to ~71 cryptos via FaucetPay/direct", platform "Web", description
 *  "Auto-faucet burning task tokens to claim many coins.", risk flags "Pseudonymous operator; payout depends on site coin balances", eligibility "FaucetPay effectively needed for cheapest exit".
 *  Minimums, fees, payout timing, conversion terms,
 *  ID-check terms and any earnings rate are NOT RECORDED
 *  in this repo: UNKNOWN, never invented, verify on the
 *  official site. DISCOVERED is not VERIFIED; MTI6 has
 *  observed no payout. Taxonomy: the crypto payout leg
 *  is Crypto World territory and a wallet/custodial
 *  decision MTI6 never makes or connects; the only
 *  selectable ledger mode here records that the owner
 *  picked a custodial payout account he controls.
 *
 *  HARD LINES: never deposit, never gamble, never spend
 *  to earn faster, never pay to withdraw/unlock, no card
 *  for "free trials" without a cancel plan (never
 *  through MTI6). Owner joins himself, outside MTI6,
 *  one account, no VPN; bots prepare only, never sign
 *  up, claim, play, or handle credentials, ID documents,
 *  card codes, wallet addresses, or seed phrases.
 *  Recorded payouts NO_DATA until a verified payout
 *  (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for a verified payout and is not used here.
 *  IndexedDB stays v3 (same localStorage venture-evidence
 *  ledger, subjectId 'dutchycorp', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const DUTCHYCORP_SUBJECT_ID = 'dutchycorp';
export const DUTCHYCORP_CHECKED_AT = '2026-12-16';
export const DUTCHYCORP_WALKTHROUGH_NUMBER = 17;
export const DUTCHYCORP_PROVENANCE =
  'Derived from earning-sources.ts (DutchyCorp Final Autoclaim FAUCET catalogue row) + earning-catalogue-depth.ts preparation queue after Fetch #10 (InboxDollars #11, Pawns.app #12, FireFaucet #13, Microsoft Rewards #14 ahead; Gener8 queue 5 assumed Wave42 #15 and FaucetCrypto queue 6 is Wave49 #16 in this same wave; re-check at integration). Minimums, fees, timing, conversion terms, ID-check terms and any earnings rate: NOT RECORDED in this repo (no rate claims); effective pay UNKNOWN until a payout lands and the time spent is recorded. No TOP_STRATEGY playbook names DutchyCorp Final Autoclaim, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'dutchycorp');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'dutchycorp');

/** Registry truth, never upgraded by this surface. */
export const DUTCHYCORP_SOURCE = {
  id: DUTCHYCORP_SUBJECT_ID,
  name: source?.name ?? 'DutchyCorp Final Autoclaim',
  category: source?.category ?? 'FAUCET',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** Queue position after Fetch, derived — 7 means #17 under the Wave42 assumption. */
  queuePositionAfterFetch: queueIndex >= 0 ? queueIndex + 1 : null,
  queueAhead: queueIndex > 0 ? queue.slice(0, queueIndex).map((q) => q.name) : [],
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names DutchyCorp Final Autoclaim',
  playbookPlay: 'NOT RECORDED',
  effort: 'Task time; amount NOT RECORDED',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Catalogue records an auto-faucet burning task tokens to claim many coins, with a pseudonymous operator and payouts depending on site coin balances. Recorded payouts: Up to ~71 cryptos via FaucetPay/direct. Until a known amount lands in a destination you control and works, any balance is a vendor IOU, not money you own, and its value stays UNKNOWN in MTI6.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface DutchyCorpPayoutOption {
  id: Extract<PayoutModeId, 'CUSTODIAL_PAYOUT_ACCOUNT'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only recorded route with a venture-ledger mode: the
 *  crypto payout lands in a custodial payout account the
 *  owner controls. MTI6 never opens, connects, or signs
 *  for that account; self-custody is a separate wallet
 *  decision, recorded-only here, never selectable. */
export const DUTCHYCORP_PAYOUT_OPTIONS: DutchyCorpPayoutOption[] = [
  {
    id: 'CUSTODIAL_PAYOUT_ACCOUNT',
    label: 'Custodial payout account you control — recorded crypto route, pick it first',
    minimumLabel: 'Minimum, fees, timing and conversion terms NOT RECORDED in MTI6 (UNVERIFIED — verify on the official site before earning); no amount is promised',
    tradeoff: 'A custodial account means a third party holds the balance until you move it; that account decision is yours alone, outside MTI6. Record amount + destination kind, never account details, addresses, or codes.',
    badges: ['RECORDED ROUTE', 'CUSTODIAL — OWNER DECISION', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "Up to ~71 cryptos via FaucetPay/direct", eligibility "FaucetPay effectively needed for cheapest exit". Current terms UNVERIFIED.',
  },
];

export const DUTCHYCORP_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout route before earning and verify the current minimum, fees, timing, eligibility and conversion terms on the official site before you join or earn anything — none of those figures is recorded in MTI6. The catalogue row records crypto payouts (Up to ~71 cryptos via FaucetPay/direct); the selectable mode here only records that you picked a custodial payout account you control. Self-custody is recorded-only in this quest, never selectable, because a wallet decision is one MTI6 never makes, connects, or signs for. Earning toward a route you cannot use strands the balance, and a site balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: the recorded shape is an auto-faucet burning task tokens to claim many coins, with a pseudonymous operator and payouts depending on site coin balances — MTI6 states no rate, no return and no expected amount, and anyone promising one is guessing. Never deposit, gamble, spend to earn faster, or pay to unlock a reward; that turns free earning into spending. MTI6 and its bots never claim or auto-claim for you.',
  switchWarning: 'Switching payout route may strand a balance below the old route gate. Record the stranded amount if the site shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const DUTCHYCORP_GALAXY_A14 = {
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
export const DUTCHYCORP_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'DutchyCorp Final Autoclaim is recorded DISCOVERED, not VERIFIED: an auto-faucet burning task tokens to claim many coins, with a pseudonymous operator and payouts depending on site coin balances. MTI6 states no rate, no return and no TOP_STRATEGY rank names DutchyCorp Final Autoclaim. Until a payout lands in a destination you control and you record it here, treat the site balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: DUTCHYCORP_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, claim, auto-claim, play tasks, connect a wallet/account, or handle your password, ID documents, card, or seed phrase. Screenshot the minimum, fees, timing and eligibility terms the site shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the payout minimum, fees, timing, conversion and eligibility terms before earning, and set your own time line: task time only inside time you choose, and stop at your line. The line is yours; MTI6 states no rate and no expected amount. A task that needs a purchase or deposit to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the site shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income; without a landed payout the value stays UNKNOWN, and without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment DutchyCorp Final Autoclaim counts as earning: a known amount landing in your picked destination and working, recorded here (amount + destination kind, never account details or codes). Everything before this was a vendor claim. A pending or batch payout is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const DUTCHYCORP_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as walkthroughs #1-#14 (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId dutchycorp only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ \u2192 PAYOUT_MODE_RECORDED (CUSTODIAL_PAYOUT_ACCOUNT — the recorded route with a ledger mode; self-custody recorded-only, never selectable) \u2192 JOIN_CONFIRMED (owner-joined, no deposit, no spend-to-earn) \u2192 SETUP_ATTESTED (terms screenshotted, time line set by owner) \u2192 BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) \u2192 PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface DutchyCorpRisk { id: string; title: string; detail: string; label: string }

export const DUTCHYCORP_RISKS: DutchyCorpRisk[] = [
  { id: 'pseudonymous-operator', title: 'Pseudonymous operator recorded', label: 'RECORDED (CATALOGUE)', detail: 'Catalogue risk flag: "Pseudonymous operator; payout depends on site coin balances". Who operates it is not recorded as identified; treat every balance as a vendor IOU.' },
  { id: 'site-coin-balances', title: 'Payout depends on site coin balances', label: 'RECORDED (CATALOGUE)', detail: 'A claim can only pay what the site holds; coin balances, minimums and timing are NOT RECORDED. A claimed-but-unpaid amount is not a landed payout.' },
  { id: 'faucetpay-exit', title: 'FaucetPay effectively needed for cheapest exit', label: 'RECORDED (CATALOGUE)', detail: 'Eligibility recorded: "FaucetPay effectively needed for cheapest exit". That is a custodial-account decision the owner alone makes outside MTI6; fees are NOT RECORDED.' },
  { id: 'terms-not-recorded', title: 'Minimum, fees, timing not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS',
    detail: 'No minimum, fee, payout-timing, conversion or ID-check term for DutchyCorp Final Autoclaim is recorded in this repo. Verify current terms on the official site before earning; nothing here is a promise.' },
  { id: 'balance-iou', title: 'Site balance is a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Value exists only when a known amount lands in your picked destination, works, and you record it. MTI6 has observed no payout and derives no balance value.' },
  { id: 'spend-to-earn-trap', title: 'Spending to earn faster is spending, not earning', label: 'HARD LINE',
    detail: 'Task offers that need purchases, deposits, trials or gambling convert free earning into spending. MTI6 never buys, deposits, or gambles, and neither should the quest.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:dutchycorp');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const DUTCHYCORP_INTEL = {
  opportunityId: 'earn:dutchycorp',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research DutchyCorp Final Autoclaim terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never claim, play, pay, or deposit.',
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
export interface DutchyCorpQuestProgress {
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

export function deriveDutchyCorpQuest(
  records: VentureEvidenceRecord[] = [],
): DutchyCorpQuestProgress {
  const mine = records.filter((r) => r.subjectId === DUTCHYCORP_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = DUTCHYCORP_QUEST_STEPS.map((step) => {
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
    done, total: DUTCHYCORP_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function dutchyCorpSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveDutchyCorpQuest(records);
  return {
    subjectId: DUTCHYCORP_SUBJECT_ID,
    truth: DUTCHYCORP_SOURCE.truth,
    playbookRank: DUTCHYCORP_SOURCE.playbookRank,
    payoutModes: DUTCHYCORP_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: DUTCHYCORP_INTEL.capitalStage.id,
    assignmentState: DUTCHYCORP_INTEL.assignmentProposal.state,
    riskLocks: DUTCHYCORP_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: DUTCHYCORP_CHECKED_AT,
    display: quest.done === 0
      ? 'DutchyCorp Final Autoclaim walkthrough #17 · catalogue queue position 7 after Fetch #10 (assumed Wave42 #15 Gener8 in parallel, re-check at integration) · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `DutchyCorp Final Autoclaim quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const DUTCHYCORP_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false. No return or APY figure is stated or derived.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, claim, auto-claim, play tasks, connect a wallet/account, or handle credentials, ID documents, card codes, wallet addresses, or seed phrases.',
  'Pick the payout route and verify current minimum, fees, timing, conversion and eligibility on the official site before earning; those terms are NOT RECORDED in MTI6 and no amount is promised. Self-custody is recorded-only here, never selectable.',
  'Task time only inside the owner line, terms screenshotted first, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded.',
  'Site balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN.',
] as const;
