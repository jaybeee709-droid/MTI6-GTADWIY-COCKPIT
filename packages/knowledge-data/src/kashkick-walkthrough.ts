/** KashKick walkthrough (wave5 EARNING-8, 2026-12-15):
 *  walkthrough #8 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3), Surveys (#4), Cointiply (#5),
 *  Kryptex (#6) and Freecash (#7), mirroring their
 *  playbook pattern. The TOP_STRATEGY ladder itself is
 *  complete at 6/6 — there is no rank 8 and none is
 *  invented here. The #8 pick is derived, not chosen
 *  freely: mining-knowledge TOP_STRATEGY rank 2
 *  (gift-offerwall, MEDIUM effort, MEDIUM risk) names its
 *  member apps in order "Freecash, Swagbucks, KashKick";
 *  Swagbucks was built as walkthrough #2 and Freecash as
 *  #7, so KashKick is the last-named, last unbuilt member
 *  of the highest-ranked playbook — building it completes
 *  the rank-2 member set 3/3. KashKick had no
 *  earning-sources catalogue row (gift-discovery only),
 *  so this lane adds that row first (DISCOVERED,
 *  GIFT_REWARDS, canonical catalogueId) and the intel
 *  fabric maps earn:kashkick to the rank-2 playbook like
 *  its two siblings. Single home shared web + Expo
 *  mobile; src/kashkick-walkthrough.ts is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  does not play, survey, trial, deposit, gamble, buy,
 *  spend on deals, withdraw, sign up, install, or connect
 *  a wallet/account, and its live seam is NOT_CONNECTED.
 *  The owner alone decides whether to join, outside
 *  MTI6, and does every step himself.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — mining-gift-discovery
 *  (KashKick GIFT_REWARDS: "Games, surveys, deals and
 *  cashback paying real dollars (1 Kash = $1), not
 *  points", gift routes "PayPal, Venmo, 100+ gift cards,
 *  charity donation", platforms Web/Android/iOS, "$10
 *  flat minimum, paid 1–3 business days after approval
 *  reported Oct 2026. MTI6 has observed no payout",
 *  "Free; cost is time; game rewards can pend for
 *  weeks", "Deal offers can require spending — a reward
 *  for spending is not free money"), the earning-sources
 *  row added by this lane from that same discovery entry
 *  (eligibility honestly NOT RECORDED), and TOP_STRATEGY
 *  rank 2 (play: "Complete selective game offers and
 *  surveys; cash out at lowest threshold to PayPal/gift
 *  card; log every payout. Never pay for an offer; no
 *  card for \"free trials\" without a cancel plan";
 *  decision rule: "Only start offers whose claimed
 *  reward / estimated hours beats the survey baseline;
 *  one account per platform, no VPN; screenshot terms
 *  first").
 *
 *  NO RATE CLAIMS: MTI6 states no hourly rate, no
 *  per-offer amount, and no expected earnings on this
 *  surface. The rank-2 playbook title characterises the
 *  class in rate terms; that characterisation is NOT
 *  repeated here as a rate — effective pay is UNKNOWN
 *  until a payout lands and the owner records the time
 *  it took. The only figures named are the reported
 *  ones (1 Kash = $1 framing, $10 flat minimum, 1–3
 *  business days after approval), labelled reported,
 *  UNVERIFIED current terms — verify on the official
 *  site before joining. Fees, ID-check terms, region
 *  and age eligibility are NOT RECORDED in this repo.
 *  DISCOVERED is not VERIFIED; MTI6 has observed no
 *  payout. One tension is shown, not hidden: the vendor
 *  framing is "real dollars, not points", but a Kash
 *  balance is still a vendor IOU until dollars land in
 *  a destination the owner controls — and the deals /
 *  cashback side of the catalogue pays for spending,
 *  which the rank-2 strict no-pay rule forbids chasing.
 *
 *  HARD LINES: never deposit, never gamble, never buy
 *  an offer, never spend to earn a deal reward, never
 *  pay to withdraw/unlock, no card for "free trials"
 *  without a cancel plan (and never through MTI6).
 *  Owner joins himself, outside MTI6, one account, no
 *  VPN; bots prepare only, never sign up, play, answer,
 *  install, or handle credentials, ID documents, or
 *  seed phrases. CAN_EXECUTE=false. No fake balances:
 *  recorded payouts NO_DATA until a verified payout
 *  (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for a verified payout and is not used on
 *  this surface. IndexedDB stays v3 (same localStorage
 *  venture-evidence ledger as #1–#7, subjectId
 *  'kashkick', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const KASHKICK_SUBJECT_ID = 'kashkick';
export const KASHKICK_CHECKED_AT = '2026-12-15';
export const KASHKICK_PROVENANCE =
  'Derived from mining-gift-discovery.ts (KashKick GIFT_REWARDS, gift-discovery-only until this lane) + the earning-sources.ts catalogue row added 2026-12-15 from that entry, and mining-knowledge TOP_STRATEGY rank 2 gift-offerwall, whose title names KashKick last among its member apps. Dollar-framing, $10-minimum and payout-timing figures named are reported in the discovery registry — UNVERIFIED current terms, verify on the official site before joining. Fees, ID-check terms, eligibility and any earnings rate: NOT STATED by MTI6 (no rate claims); effective pay UNKNOWN until a payout and the time spent are recorded.';

const source = EARNING_SOURCES.find((s) => s.id === 'kashkick');
const playbook = TOP_STRATEGY.find((p) => p.id === 'gift-offerwall');

/** Registry truth, never upgraded by this surface. */
export const KASHKICK_SOURCE = {
  id: KASHKICK_SUBJECT_ID,
  name: source?.name ?? 'KashKick',
  category: source?.category ?? 'GIFT_REWARDS',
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
  /** Vendor-framing-vs-IOU tension, shown not hidden. */
  labelNote: 'Vendor framing is "real dollars (1 Kash = $1 reported), not points" — but a Kash balance is still a vendor IOU until dollars land in a destination you control, and the deals/cashback side pays for spending, which the rank-2 strict no-pay rule forbids chasing. Both are shown; neither is hidden.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface KashkickPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'GIFT_CARD'>;
  label: string;
  /** Figures are reported in-repo, never current fact. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

/** Only routes recorded in this repo. No bank, no crypto,
 *  no self-custody route is recorded for KashKick, so
 *  none is offered here. Venmo and charity donation are
 *  recorded routes with no PayoutModeId yet — named in
 *  the PayPal tradeoff, never silently recorded as
 *  PayPal (parked: a VENMO mode id is a ledger change). */
export const KASHKICK_PAYOUT_OPTIONS: KashkickPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — dollars',
    minimumLabel: '$10 flat minimum reported Oct 2026, paid 1–3 business days after approval reported — UNVERIFIED current terms, verify on the official site before earning',
    tradeoff: 'Plain dollars to an account you control, and the route the rank-2 playbook names first. Discovery also records Venmo and charity donation as routes, but MTI6 has no VENMO payout-mode id yet — if you pick Venmo, do not record it as PayPal; that mode id is parked, not faked. Below the reported minimum the Kash balance is a vendor IOU, and approval timing is the vendor\'s, not yours. Never enter PayPal credentials into MTI6 or chat.',
    badges: ['USD', 'FLAT MINIMUM REPORTED', 'APPROVAL TIMING REPORTED — UNVERIFIED', 'VENMO RECORDED, MODE ID PARKED'],
    provenance: 'mining-gift-discovery.ts gift routes + reported minimum/timing; earning-sources.ts payouts list. Current terms UNVERIFIED.',
  },
  {
    id: 'GIFT_CARD', label: 'Gift cards — 100+ reported',
    minimumLabel: '$10 flat minimum reported Oct 2026 applies as reported; gift-card fees NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Discovery reports 100+ gift cards. A gift card only spends at its store, so pick this route only for a store you already spend at; until the card code lands and works, the Kash balance is a vendor IOU. Record the landed amount and store kind — never the card code — in MTI6.',
    badges: ['GIFT CARD', 'STORE-LOCKED VALUE', 'FEES NOT RECORDED'],
    provenance: 'mining-gift-discovery.ts gift-card route reported; fees NOT RECORDED in this repo.',
  },
];

export const KASHKICK_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout route — PayPal dollars or a gift card (Venmo and charity donation are recorded routes with no MTI6 mode id yet) — and verify the current minimum, fees, eligibility and region availability on the official site before you join or earn anything. Earning Kash toward a gate you cannot or will not clear strands the balance, and an in-app Kash balance is a vendor IOU, not money you own, however it is framed.',
  starPrep: 'STAR prep, not a promise: rank 2 is the selective-offer play — only offers whose claimed reward for the estimated hours beats your survey baseline, strict no-pay, terms screenshotted first. MTI6 states no rate and no expected amount — anyone promising one is guessing. Never pay for an offer, never spend on a deal to chase its reward, and never put a card on a "free trial"; that turns free earning into spending.',
  switchWarning: 'Switching payout route may strand a balance below the old route gate. Record the stranded amount if the site shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const KASHKICK_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Web / Android / iOS, so the A14 can reach it by browser or app; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Game offers are the real cost on the base 4 GB RAM A14: installs take storage, sessions take battery and data, and impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Uninstall finished offer games and stop if the phone slows.',
    'Install only from official stores/site yourself and check the publisher — a lookalike listing or a sent link is a stop signal. Bots never install, sign up, or play.',
    'Never buy hardware, storage, a paid offer, or a deal product for this rung, and never enter a password, ID document, card, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); mining-gift-discovery.ts platform field. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const KASHKICK_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'KashKick is recorded DISCOVERED, not VERIFIED: games, surveys, deals and cashback paying Kash framed as dollars (1 Kash = $1 reported). MTI6 states no rate. The rank-2 play is selective offers only, strict no-pay — deals that need spending are out, however good the reward looks. Until a payout lands in a destination you control and you record it here, treat the Kash balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: KASHKICK_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never buy an offer, never spend on a deal to earn its reward, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, play, answer, install, or handle your password, ID documents, card, or seed phrase. Screenshot the minimum, fee and eligibility terms the site shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your offer floor', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the terms of any offer before starting it, and set your own floor: only start offers whose claimed reward for the estimated hours beats your survey baseline (the floor is yours; MTI6 states no rate and no expected amount). Rules from the playbook: selective offers, cash out at the lowest threshold your route allows, log every payout, never pay for an offer. An offer or deal that needs spending is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First Kash balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the site shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income — game rewards can pend for weeks while partners verify, and without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment KashKick counts as earning: a known amount landing via your picked route in an account or card you control, recorded here. Everything before this was a vendor claim. A pending or unapproved cashout is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const KASHKICK_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys/Cointiply/Kryptex/Freecash (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId kashkick only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (route kind only; Venmo has no mode id yet and is never recorded as PayPal) → JOIN_CONFIRMED (owner-joined, no deposit, no paid offer, no deal spend) → SETUP_ATTESTED (terms screenshotted, offer floor set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface KashkickRisk { id: string; title: string; detail: string; label: string }

export const KASHKICK_RISKS: KashkickRisk[] = [
  { id: 'deal-spending-trap', title: 'Deal / cashback spending trap — never spend to earn', label: 'RECORDED (DISCOVERY) + PLAYBOOK HARD LINE',
    detail: 'Discovery registry: "Deal offers can require spending — a reward for spending is not free money." Rank-2 play: "Never pay for an offer; no card for \\"free trials\\" without a cancel plan." Buying a deal product to unlock a reward converts free earning into spending. MTI6 never buys, deposits, or gambles, and neither should the quest.' },
  { id: 'rewards-pend-weeks', title: 'Game rewards can pend for weeks', label: 'RECORDED (DISCOVERY)',
    detail: 'Discovery registry cost note: "Free; cost is time; game rewards can pend for weeks." A completed milestone is a vendor claim until it clears and cashes out; screenshot offer terms before starting so a missing or reversed credit can be disputed with evidence.' },
  { id: 'minimum-approval-timing', title: 'Flat minimum + approval timing', label: 'REPORTED — UNVERIFIED TERMS',
    detail: 'Discovery reports a $10 flat minimum, paid 1–3 business days after approval (Oct 2026 reporting). That gate is lower than Freecash\'s reported first-cashout gate, but approval is still the vendor\'s call and timing; balance below the gate is stranded value. Current terms are UNVERIFIED — read them officially before earning.' },
  { id: 'dollar-framing-iou', title: '"Real dollars, not points" is framing, not ownership', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Discovery records the vendor framing "paying real dollars (1 Kash = $1), not points". A Kash balance you cannot yet withdraw is a vendor IOU whatever it is called; it becomes money only when a known amount lands in a destination you control and you record it. MTI6 has observed no payout.' },
  { id: 'eligibility-not-recorded', title: 'Eligibility / region / ID terms not recorded', label: 'NOT RECORDED — UNVERIFIED',
    detail: 'This repo records no KashKick age, region, or ID-check terms — the catalogue row says so plainly instead of guessing. Verify eligibility on the official site before joining; if a gate appears that you will not clear, the rung is SKIPPED with that reason, never forced. Identity documents are your decision, on the official site only — never through MTI6, never in chat.' },
  { id: 'survey-deal-data', title: 'Survey / offer / deal data is the product', label: 'RECORDED COST SHAPE',
    detail: 'Cost recorded in discovery: "time", on a platform of games, surveys, deals and cashback — answers, play behaviour and shopping signals are what is being bought. Share only what you accept sharing, and never connect email, retailer, or bank accounts to chase a bigger reward.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:kashkick');
const activeHour = STRATEGY_PLAYS.find((p) => p.id === 'active-hour');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. All six RISK_LOCKS shown; the active-hour play
 *  names its subset. Live seam NOT_CONNECTED:
 *  observation-only, MTI6 never plays or connects. */
export const KASHKICK_INTEL = {
  opportunityId: 'earn:kashkick',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research KashKick terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never play, pay, spend, or deposit.',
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
export interface KashkickQuestProgress {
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
 *  read, subject 'kashkick' only. Amount null = UNKNOWN. */
export function deriveKashkickQuest(
  records: VentureEvidenceRecord[] = [],
): KashkickQuestProgress {
  const mine = records.filter((r) => r.subjectId === KASHKICK_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = KASHKICK_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app Kash balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: KASHKICK_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function kashkickSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveKashkickQuest(records);
  return {
    subjectId: KASHKICK_SUBJECT_ID,
    truth: KASHKICK_SOURCE.truth,
    playbookRank: KASHKICK_SOURCE.playbookRank,
    payoutModes: KASHKICK_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: KASHKICK_INTEL.capitalStage.id,
    assignmentState: KASHKICK_INTEL.assignmentProposal.state,
    riskLocks: KASHKICK_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: KASHKICK_CHECKED_AT,
    display: quest.done === 0
      ? 'KashKick walkthrough #8 · rank 2 gift/offerwall playbook, strict no-pay, rank-2 members complete 3/3 · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `KashKick quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const KASHKICK_LAWS = [
  'Never deposit, never gamble, never buy an offer, never spend on a deal to earn, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, play, answer, install, connect a wallet/account, or handle credentials, ID documents, cards, or seed phrases.',
  'Pick the payout route and verify current minimum, fees, eligibility and region availability on the official site before earning; reported figures are UNVERIFIED until owner records official terms.',
  'Selective offers only, terms screenshotted first, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded.',
  'In-app Kash balance is a vendor IOU however it is framed: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; no rank 8 exists — this is the rank-2 playbook, last unbuilt member.',
] as const;
