/** Microsoft Rewards walkthrough (Wave35 EARNING-14, 2026-12-16):
 *  walkthrough #14 under a documented parallel-wave assumption:
 *  base 5373c23 has #11 InboxDollars (queue 1 after Fetch #10)
 *  and #12 Pawns.app (queue 2); queue 3 is FireFaucet and queue
 *  4 is Microsoft Rewards. Wave28 runs in parallel and is
 *  assumed to take the next earning item (#13 FireFaucet), so
 *  Wave35 takes the subsequent queue item, #14 Microsoft
 *  Rewards — disjoint subjectId, re-check at integration if
 *  Wave28 picked differently (renumber, never double-build).
 *  Queue order is preparation evidence only, never an earnings
 *  ranking: profitability UNKNOWN, no figure stated. The
 *  canonical earning-sources row already exists
 *  (BROWSER_REWARDS, DISCOVERED), so no catalogue row is added
 *  and the source count stays 101. Single home shared web +
 *  Expo mobile; src/microsoft-rewards-walkthrough.ts is a shim.
 *  No TOP_STRATEGY playbook names Microsoft Rewards, so no
 *  rank is claimed or borrowed.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It never
 *  joins, enrolls, searches, automates searches, deposits,
 *  gambles, spends, redeems, or connects an account; live seam
 *  NOT_CONNECTED, CAN_EXECUTE=false. The owner alone decides
 *  whether to enroll, outside MTI6. Automated searching is
 *  recorded as prohibited — bots must never search for points.
 *
 *  GROUNDING: the only vendor facts are the catalogue row —
 *  payouts "Points -> gift cards/sweepstakes" (recorded with a
 *  unicode arrow), platforms "Edge / Bing / Xbox", description
 *  "Points for searches, daily activities, Microsoft/Xbox
 *  activity", risk flags "Region-locked catalogs; points
 *  expire; automated searching prohibited", eligibility
 *  "Microsoft account + enrollment". Point values, redemption
 *  minimums, expiry timing, region catalog contents and any
 *  rate are NOT RECORDED in this repo: UNKNOWN, never invented,
 *  verify on the official site. DISCOVERED is not VERIFIED;
 *  MTI6 has observed no payout. Points are not cash: value
 *  exists only when a gift card actually lands and works.
 *  Sweepstakes redemption is recorded in the row but is never
 *  offered here — gambling-shaped, recorded-only.
 *
 *  HARD LINES: never deposit, never gamble, never spend to
 *  earn faster, never pay to withdraw/unlock, no automated
 *  searching, no card for "free trials" without a cancel plan
 *  (never through MTI6). Owner enrolls himself, outside MTI6,
 *  one account, no VPN; bots prepare only, never sign up,
 *  search, redeem, or handle credentials or card codes.
 *  Recorded payouts NO_DATA until a verified payout (known
 *  amount + owner-controlled destination) is owner-recorded;
 *  UNKNOWN is null, never $0. Green is reserved for a verified
 *  payout and is not used here. IndexedDB stays v3 (same
 *  localStorage venture-evidence ledger, subjectId
 *  'microsoft-rewards', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { earningCatalogueDepth } from './earning-catalogue-depth';
import {
  CAPITAL_LADDER, RISK_LOCKS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const MICROSOFT_REWARDS_SUBJECT_ID = 'microsoft-rewards';
export const MICROSOFT_REWARDS_CHECKED_AT = '2026-12-16';
export const MICROSOFT_REWARDS_WALKTHROUGH_NUMBER = 14;
export const MICROSOFT_REWARDS_PROVENANCE =
  'Derived from earning-sources.ts (Microsoft Rewards BROWSER_REWARDS catalogue row) + earning-catalogue-depth.ts preparation queue after Fetch #10 (InboxDollars queue 1 = #11, Pawns.app queue 2 = #12, FireFaucet queue 3 assumed Wave28 #13 in parallel, Microsoft Rewards queue 4 = Wave35 #14; re-check at integration). Point values, redemption minimums, expiry timing, region catalogs and any earnings rate: NOT RECORDED in this repo (no rate claims); effective pay UNKNOWN until a gift card lands and the time spent is recorded. No TOP_STRATEGY playbook names Microsoft Rewards, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'microsoft-rewards');
const queue = earningCatalogueDepth(16).queue;
const queueIndex = queue.findIndex((q) => q.id === 'microsoft-rewards');

/** Registry truth, never upgraded by this surface. */
export const MICROSOFT_REWARDS_SOURCE = {
  id: MICROSOFT_REWARDS_SUBJECT_ID,
  name: source?.name ?? 'Microsoft Rewards (Edge/Bing)',
  category: source?.category ?? 'BROWSER_REWARDS',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** Queue position after Fetch, derived — 4 means #14 under the Wave28 assumption. */
  queuePositionAfterFetch: queueIndex >= 0 ? queueIndex + 1 : null,
  queueAhead: queueIndex > 0 ? queue.slice(0, queueIndex).map((q) => q.name) : [],
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names Microsoft Rewards',
  playbookPlay: 'NOT RECORDED',
  effort: 'Searches/daily activities recorded; amount NOT RECORDED, automated searching prohibited',
  cost: 'NOT RECORDED — no spend is ever required by this quest',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own time line; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  labelNote: 'Catalogue records points for searches, daily activities and Microsoft/Xbox activity, redeemable toward gift cards/sweepstakes, with region-locked catalogs, expiring points and automated searching prohibited. Points are not cash and not a balance you own: value exists only when a gift card lands, works, and you record it. Sweepstakes redemption is recorded-only here, never offered.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface MicrosoftRewardsPayoutOption {
  id: Extract<PayoutModeId, 'GIFT_CARD'>;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only the recorded gift-card route, the one route with a
 *  venture-ledger mode. Sweepstakes redemption is recorded in
 *  the row but gambling-shaped: named in the copy, never
 *  offered as selectable. Points themselves are not a payout. */
export const MICROSOFT_REWARDS_PAYOUT_OPTIONS: MicrosoftRewardsPayoutOption[] = [
  {
    id: 'GIFT_CARD', label: 'Gift cards — recorded route, pick your store first',
    minimumLabel: 'Point cost, minimum, fees and timing NOT RECORDED in MTI6 (UNVERIFIED — verify the region catalog on the official site before earning); no amount is promised',
    tradeoff: 'A gift card only spends at its store and catalogs are region-locked, so pick this route only for a store in your region you already spend at. Record amount + store kind, never the card code.',
    badges: ['RECORDED ROUTE', 'STORE-LOCKED VALUE', 'REGION-LOCKED CATALOG', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts "Points -> gift cards/sweepstakes", risk "Region-locked catalogs; points expire; automated searching prohibited". Current terms UNVERIFIED.',
  },
];

export const MICROSOFT_REWARDS_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick the gift-card store from your region catalog and verify the current point cost, expiry and eligibility on the official site before you enroll or earn anything — none of those figures is recorded in MTI6, catalogs are region-locked and points expire. The catalogue row also records sweepstakes redemption; it is gambling-shaped, has no venture-ledger mode here, and is named as recorded-only, never selectable in this quest. Earning points toward a store you cannot use, or letting them expire, strands the value, and a points balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: points for searches and daily activities, with automated searching recorded as prohibited — bots never search for points, and neither should a script. MTI6 states no rate, no point value and no expected amount; anyone promising one is guessing. Never deposit, gamble, spend to earn faster, or pay to unlock a reward; that turns free earning into spending.',
  switchWarning: 'Switching gift-card store may strand points below the old store cost, and points expire. Record the stranded points if the account shows them — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const MICROSOFT_REWARDS_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Edge / Bing / Xbox — no Android app is recorded, so phone-browser use on the A14 is UNVERIFIED and must be checked before any walkthrough.',
    'Battery, data and storage impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Stop if the phone slows.',
    'Enroll only on the official site yourself — a lookalike listing or a sent link is a stop signal. Bots never enroll, search, or redeem; automated searching is prohibited.',
    'Never buy hardware, subscriptions or anything to earn faster, and never enter a password, ID document, card, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB); earning-sources.ts platform/eligibility fields. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const MICROSOFT_REWARDS_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Microsoft Rewards is recorded DISCOVERED, not VERIFIED: points for searches, daily activities and Microsoft/Xbox activity, toward gift cards/sweepstakes, with region-locked catalogs, expiring points and automated searching prohibited. MTI6 states no rate, no point value and no TOP_STRATEGY rank. Until a gift card lands in a destination you control and you record it here, treat the points balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: MICROSOFT_REWARDS_PAYOUT_COPY.body },
  { id: 'join', label: 'Enroll — yourself, never pay, never automate', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You enroll yourself, in your own name, with your own Microsoft account on the official site only — never a link someone sent you, one account only, no VPN, and never automated searching (recorded as prohibited). Never deposit, never gamble (including sweepstakes redemption), never spend to earn faster, never pay to unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, search, redeem, connect an account, or handle your password, ID documents, or card codes. Screenshot the point cost, expiry and eligibility terms first.' },
  { id: 'terms', label: 'Screenshot terms + set your time line', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the gift-card point cost, points-expiry and region-catalog terms before earning, and set your own time line: searches/daily activities only inside time you choose, by hand, and stop at your line. The line is yours; MTI6 states no rate and no expected amount. An offer that needs a purchase or subscription to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First points + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record the points the account shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income; points are not cash, and without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First gift card landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Microsoft Rewards counts as earning: a gift card of known amount landing, working at its store, and recorded here (amount + store kind, never the card code). Everything before this was a vendor claim. Points, pending redemption and sweepstakes entries are not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const MICROSOFT_REWARDS_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as earlier walkthroughs (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId microsoft-rewards only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ -> PAYOUT_MODE_RECORDED (GIFT_CARD — the recorded route with a ledger mode; sweepstakes recorded-only, never selectable) -> JOIN_CONFIRMED (owner-enrolled, no deposit, no automated searching) -> SETUP_ATTESTED (terms screenshotted, time line set by owner) -> BALANCE_SNAPSHOT (points or UNKNOWN, time noted) -> PAYOUT_RECEIVED (known amount + store kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, account details and ID details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface MicrosoftRewardsRisk { id: string; title: string; detail: string; label: string }

export const MICROSOFT_REWARDS_RISKS: MicrosoftRewardsRisk[] = [
  { id: 'automated-searching-prohibited', title: 'Automated searching prohibited', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue risk flag: "automated searching prohibited". Bots and scripts never search for points; earning here is by-hand owner activity only, inside the owner time line.' },
  { id: 'points-expire-region-locked', title: 'Points expire; catalogs region-locked', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue risk flags: "Region-locked catalogs; points expire". Expiry timing and your region catalog are NOT RECORDED here — verify before earning, or points strand.' },
  { id: 'terms-not-recorded', title: 'Point value, cost, timing not recorded', label: 'NOT RECORDED — UNVERIFIED TERMS',
    detail: 'No point value, gift-card point cost, expiry timing or eligibility term beyond "Microsoft account + enrollment" is recorded in this repo. Verify current terms on the official site; nothing here is a promise.' },
  { id: 'points-iou', title: 'Points are a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Value exists only when a gift card of known amount lands, works, and you record it. MTI6 has observed no payout and derives no points value.' },
  { id: 'sweepstakes-recorded-only', title: 'Sweepstakes redemption recorded-only here', label: 'RECORDED (CATALOGUE), NO LEDGER MODE',
    detail: 'The row records sweepstakes redemption, but it is gambling-shaped and the venture ledger has no mode for it, so this quest never offers it as selectable.' },
  { id: 'spend-to-earn-trap', title: 'Spending to earn faster is spending, not earning', label: 'HARD LINE',
    detail: 'Offers that need purchases, subscriptions or trials convert free earning into spending. MTI6 never buys, deposits, or gambles, and neither should the quest.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:microsoft-rewards');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

export const MICROSOFT_REWARDS_INTEL = {
  opportunityId: 'earn:microsoft-rewards',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Microsoft Rewards terms/point costs, prepare owner enroll card, record first gift-card evidence. Prepare-only; never search, automate, pay, or deposit.',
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
export interface MicrosoftRewardsQuestProgress {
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

export function deriveMicrosoftRewardsQuest(
  records: VentureEvidenceRecord[] = [],
): MicrosoftRewardsQuestProgress {
  const mine = records.filter((r) => r.subjectId === MICROSOFT_REWARDS_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = MICROSOFT_REWARDS_QUEST_STEPS.map((step) => {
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
    done, total: MICROSOFT_REWARDS_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function microsoftRewardsSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveMicrosoftRewardsQuest(records);
  return {
    subjectId: MICROSOFT_REWARDS_SUBJECT_ID,
    truth: MICROSOFT_REWARDS_SOURCE.truth,
    playbookRank: MICROSOFT_REWARDS_SOURCE.playbookRank,
    payoutModes: MICROSOFT_REWARDS_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: MICROSOFT_REWARDS_INTEL.capitalStage.id,
    assignmentState: MICROSOFT_REWARDS_INTEL.assignmentProposal.state,
    riskLocks: MICROSOFT_REWARDS_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: MICROSOFT_REWARDS_CHECKED_AT,
    display: quest.done === 0
      ? 'Microsoft Rewards walkthrough #14 · catalogue queue position 4 after Fetch #10 (InboxDollars #11, Pawns.app #12 ahead; FireFaucet queue 3 assumed Wave28 #13 in parallel, re-check at integration) · points toward gift cards, region-locked catalogs, points expire, automated searching prohibited · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Microsoft Rewards quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const MICROSOFT_REWARDS_LAWS = [
  'Never deposit, never gamble, never spend to earn faster, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner enrolls himself, outside MTI6, one account, no VPN, never automated searching — bots prepare only, never sign up, search, redeem, connect an account, or handle credentials, ID documents, or card codes.',
  'Pick the gift-card store and verify current point cost, expiry, region catalog and eligibility on the official site before earning; those terms are NOT RECORDED in MTI6 and no amount is promised. Sweepstakes redemption is recorded-only here, never selectable.',
  'By-hand activity only inside the owner time line, terms screenshotted first, no card for "free trials" without a cancel plan; MTI6 states no rate and no point value — effective pay UNKNOWN until a gift card lands and time is recorded.',
  'Points are a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; queue position is preparation order, profitability UNKNOWN.',
] as const;
