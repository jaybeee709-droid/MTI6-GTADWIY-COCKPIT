/** Brave Rewards walkthrough (lane earn-walk3, 2026-12-15):
 *  walkthrough #3 after Honeygain (#1) and Swagbucks (#2),
 *  mirroring their playbook pattern. Rank-3 pick is derived,
 *  not chosen freely: mining-knowledge TOP_STRATEGY rank 3 is
 *  brave-rewards ("Browser (free rider)", NEAR_ZERO effort,
 *  LOW risk) for phone-only/no-capital/US; Kryptex stays
 *  rank 6 EXPERIMENT LAST. Single home shared web + Expo
 *  mobile; src/brave-rewards-walkthrough.ts is a shim.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources (Brave Rewards
 *  DISCOVERED, BROWSER_REWARDS, "BAT token", "Brave browser
 *  desktop/Android", "Opt-in Brave Ads earn BAT to connected
 *  payout account", risks "KYC with custodial payout;
 *  region-locked options; token volatile", eligibility
 *  "Enable Rewards + connect payout account"),
 *  mining-gift-discovery (Android earns, iOS cannot;
 *  "BAT deposits to a connected payout account; amount
 *  varies by region/ads — pocket change, not income";
 *  "Payout account connection required to earn (custodial
 *  partner or self-custody) — owner connects himself, never
 *  through MTI6"), and TOP_STRATEGY rank 3 (decision rule:
 *  rider only; verify current US payout method in-app
 *  before counting anything). Payout minimums, fees, BAT
 *  rate, payout timing and which custodial partner / whether
 *  self-custody is offered in the US on Android are NOT
 *  recorded in this repo: NOT RECORDED / UNVERIFIED, never
 *  invented. DISCOVERED is not VERIFIED; MTI6 has observed
 *  no payout.
 *
 *  HARD LINES: owner installs, joins and connects any payout
 *  account himself, outside MTI6; bots prepare only, never
 *  sign up, install, connect a wallet, or handle credentials
 *  or seed phrases. CAN_EXECUTE=false. No fake balances:
 *  recorded payouts NO_DATA until a verified payout (known
 *  amount + owner-controlled destination) is owner-recorded;
 *  UNKNOWN is null, never $0. Green is reserved for a
 *  verified payout and is not used on this surface.
 *  IndexedDB stays v3 (same localStorage venture-evidence
 *  ledger as Honeygain/Swagbucks, subjectId 'brave-rewards',
 *  no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const BRAVE_SUBJECT_ID = 'brave-rewards';
export const BRAVE_CHECKED_AT = '2026-12-15';
export const BRAVE_PROVENANCE =
  'Derived from earning-sources.ts + mining-gift-discovery.ts (Brave Rewards DISCOVERED) and mining-knowledge TOP_STRATEGY rank 3 brave-rewards. Payout minimums/fees/BAT rate/timing, custodial partner identity, and US-Android self-custody availability: NOT RECORDED in this repo — UNVERIFIED vendor terms, verify in-app on the official Brave browser before enabling Rewards.';

const source = EARNING_SOURCES.find((s) => s.id === 'brave-rewards');
const playbook = TOP_STRATEGY.find((p) => p.id === 'brave-rewards');

/** Registry truth, never upgraded by this surface. */
export const BRAVE_SOURCE = {
  id: BRAVE_SUBJECT_ID,
  name: source?.name ?? 'Brave Rewards',
  category: source?.category ?? 'BROWSER_REWARDS',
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
} as const;

// ------------------------------------------------ payout mode BEFORE earning
export interface BravePayoutOption {
  id: Extract<PayoutModeId, 'CUSTODIAL_PAYOUT_ACCOUNT' | 'SELF_CUSTODY'>;
  label: string;
  /** Minimums/fees/partner are not in this repo: NOT RECORDED. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const BRAVE_PAYOUT_OPTIONS: BravePayoutOption[] = [
  {
    id: 'CUSTODIAL_PAYOUT_ACCOUNT', label: 'Connected custodial payout account — BAT',
    minimumLabel: 'Minimum payout / fees / partner: NOT RECORDED (UNVERIFIED — verify current US method in-app)',
    tradeoff: 'Registry path: BAT deposits to a connected payout account, with KYC on the custodial route and region-locked options. Until BAT lands in an account you control it is a vendor/custodian IOU, and BAT value is volatile — pocket change, not income, per the registry.',
    badges: ['BAT', 'KYC RECORDED', 'REGION-LOCKED', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts ("KYC with custodial payout; region-locked options; token volatile"); mining-gift-discovery.ts (custodial partner route). Partner/minimum/fees NOT RECORDED.',
  },
  {
    id: 'SELF_CUSTODY', label: 'Self-custody — only if offered to you in-app',
    minimumLabel: 'US/Android availability + minimums: NOT RECORDED (UNVERIFIED — verify in-app before counting anything)',
    tradeoff: 'Discovery registry records a self-custody route exists in some form, but not that it is offered in the US on Android. If it is offered, you connect it yourself outside MTI6 — bots never connect a wallet, never see a seed phrase, and a lost key means lost BAT with no support desk to reverse it.',
    badges: ['BAT', 'AVAILABILITY UNVERIFIED', 'OWNER-CONNECTS ONLY', 'KEY LOSS = LOSS'],
    provenance: 'mining-gift-discovery.ts ("custodial partner or self-custody — owner connects himself, never through MTI6"); US/Android availability NOT RECORDED.',
  },
];

export const BRAVE_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Verify the current US payout method in the official Brave browser and choose your route — connected custodial account or self-custody if offered — before you enable Rewards. The registry records that a payout-account connection is required to earn, so browsing with Rewards on but no payout route verified can build a balance you cannot collect. BAT in the browser is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: this is a free rider on browsing you already do (rank 3, NEAR_ZERO effort, LOW risk) — worth it only as a rider. Do not browse more, click ads you do not want, or change habits to chase BAT; recorded amount is pocket change until a payout lands and you record it.',
  switchWarning: 'Switching payout route may strand BAT below a threshold or in the old route. Record the stranded amount if the browser shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const BRAVE_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Android is a recorded earning platform for Brave Rewards (iOS cannot earn, per mining-gift-discovery) — the A14 is on the right side of that line; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Cost is a second browser on a 4 GB base phone plus attention to opt-in ads. Storage, RAM, battery and data impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero; judge from your own use and stop if the phone slows.',
    'Rider rule protects the phone: use Brave for browsing you already do instead of adding sessions. If it displaces Chrome/Edge habits you need, or ads annoy, the honest move is to disable Rewards — the recorded upside is pocket change.',
    'Install only the official Brave browser yourself; bots never install. Never enter a seed phrase or password into MTI6 or chat to "connect" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts (desktop/Android); mining-gift-discovery.ts (Android earns, iOS cannot). Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const BRAVE_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Brave Rewards is recorded DISCOVERED, not VERIFIED: opt-in Brave Ads earn BAT to a connected payout account, amount varies by region/ads — pocket change, not income. Until BAT lands in an account you control and you record it here, treat the in-browser balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: BRAVE_PAYOUT_COPY.body },
  { id: 'join', label: 'Install + enable — yourself', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You install the official Brave browser and enable Rewards yourself, on your Galaxy A14. Bots never install, sign up, or connect anything for you, and never handle your password or seed phrase — never share either in chat. Screenshot the payout terms/method the app shows you first.' },
  { id: 'connect', label: 'Connect payout route — yourself, outside MTI6', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Connect the payout route you picked, yourself, inside Brave/the payout provider — never through MTI6. Custodial route may require KYC; self-custody only if offered to you in-app. Record here only that it is done (kind only, never account numbers, emails, or keys). If no US payout method is offered, stop and record that — do not earn into a dead end.' },
  { id: 'snapshot', label: 'First BAT check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what Brave shows, even if it is tiny or unknown. A BAT snapshot is evidence, not income — in-browser BAT is an IOU until it deposits to your payout route.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Brave Rewards counts as earning: a known BAT amount (and value if shown) landing in a custodial account or wallet you control, recorded here. Everything before this was a vendor claim.' },
];

// ------------------------------------------------ venture-evidence path
export const BRAVE_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId brave-rewards only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (route kind only) → JOIN_CONFIRMED → SETUP_ATTESTED (payout route connected by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface BraveRisk { id: string; title: string; detail: string; label: string }

export const BRAVE_RISKS: BraveRisk[] = [
  { id: 'kyc-custodial', title: 'KYC + custodial control', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flag: "KYC with custodial payout". Identity documents go to the payout partner, and BAT is custodial until it lands in an account you control — freezes/terms changes are the custodian\'s call, not yours.' },
  { id: 'region-locked', title: 'Region-locked payout options', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flag: "region-locked options". Rank-3 decision rule: verify the current US payout method in-app before counting anything — if none is offered to you, Rewards earns into a dead end.' },
  { id: 'bat-volatile', title: 'BAT volatility / pocket change', label: 'RECORDED RISK FLAG',
    detail: 'Registry: "token volatile"; amount "varies by region/ads — pocket change, not income". Value at deposit is UNKNOWN ahead; MTI6 states no rate and no monthly amount.' },
  { id: 'connection-required', title: 'No connection, no collectable earning', label: 'RECORDED (DISCOVERY)',
    detail: 'Discovery registry: payout-account connection is required to earn. Enabling Rewards before verifying/connecting your route risks stranded, uncollectable balance — hence payout route before earning.' },
  { id: 'privacy-attention', title: 'Ads / attention / privacy', label: 'UNVERIFIED — READ TERMS',
    detail: 'Opt-in ads trade attention for BAT. What is collected/shared is NOT RECORDED in MTI6 — read Brave\'s official privacy/Rewards terms before enabling and opt in only to what you accept.' },
  { id: 'self-custody-key-loss', title: 'Self-custody key loss (if offered)', label: 'OWNER-ONLY ROUTE',
    detail: 'If self-custody is offered and you pick it, key loss is BAT loss and seed-phrase scams target exactly this step. MTI6 never connects a wallet and never receives a seed phrase; any site/chat asking for one is a stop signal.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:brave-rewards');
const passiveStack = STRATEGY_PLAYS.find((p) => p.id === 'passive-stack');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. All six RISK_LOCKS shown; the passive-stack play
 *  names its subset. */
export const BRAVE_INTEL = {
  opportunityId: 'earn:brave-rewards',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'REUBEN', role: 'Browser rewards watch', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Brave Rewards US payout terms, prepare owner join card, record first payout evidence. Prepare-only.',
  },
  nextOwnerStep: intel?.nextOwnerStep
    ?? 'Owner reviews prepared card and joins himself if he chooses; bots never sign up.',
  seams: intel?.seams ?? { recorded: 'RECORDED' as const, live: 'NOT_CONNECTED' as const },
  capitalStage: seedStage
    ? { stage: seedStage.stage, id: seedStage.id, title: seedStage.title,
        entryEvidence: seedStage.entryEvidence, guardrail: seedStage.guardrail }
    : { stage: 1, id: 'seed', title: 'SEED — first recorded payouts',
        entryEvidence: 'NOT RECORDED', guardrail: 'In-app balance = $0 for planning until a payout lands.' },
  strategyPlay: passiveStack
    ? { id: passiveStack.id, title: passiveStack.title, play: passiveStack.play,
        downside: passiveStack.downside, scaleGate: passiveStack.scaleGate,
        riskLockIds: passiveStack.riskLocks }
    : null,
  /** All six intel risk locks, shown in full. */
  riskLocks: RISK_LOCKS,
  canExecute: false as const,
};

// ------------------------------------------------ recorded-only quest derivation
export interface BraveQuestProgress {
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
 *  read, subject 'brave-rewards' only. Amount null = UNKNOWN. */
export function deriveBraveQuest(
  records: VentureEvidenceRecord[] = [],
): BraveQuestProgress {
  const mine = records.filter((r) => r.subjectId === BRAVE_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = BRAVE_QUEST_STEPS.map((step) => {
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
    byCurrency.set(r.currency ?? 'BAT', (byCurrency.get(r.currency ?? 'BAT') ?? 0) + (r.amount ?? 0));
  const recordedPayoutLabel = verifiedPayouts.length === 0
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-browser BAT is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: BRAVE_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function braveSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveBraveQuest(records);
  return {
    subjectId: BRAVE_SUBJECT_ID,
    truth: BRAVE_SOURCE.truth,
    playbookRank: BRAVE_SOURCE.playbookRank,
    payoutModes: BRAVE_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: BRAVE_INTEL.capitalStage.id,
    assignmentState: BRAVE_INTEL.assignmentProposal.state,
    riskLocks: BRAVE_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: BRAVE_CHECKED_AT,
    display: quest.done === 0
      ? 'Brave Rewards walkthrough #3 · rank 3 free rider · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA'
      : `Brave Rewards quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const BRAVE_LAWS = [
  'Owner installs, joins and connects any payout account himself, outside MTI6 — bots prepare only, never sign up, install, connect a wallet, or handle credentials/seed phrases.',
  'Verify the current US payout method and pick the route (custodial vs self-custody if offered) before enabling Rewards; minimums/fees/partner NOT RECORDED until owner records official terms.',
  'Rider only: browsing you already do on the Galaxy A14; pocket change, not income; stop if it slows the phone or no US payout method is offered.',
  'In-browser BAT is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0.',
  'DISCOVERED is not VERIFIED; no balance is shown that is not real; CAN_EXECUTE=false; Kryptex stays experiment-last.',
] as const;
