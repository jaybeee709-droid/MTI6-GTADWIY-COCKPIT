/** Mistplay walkthrough (wave6 EARNING-9, 2026-12-15):
 *  walkthrough #9 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3), Surveys (#4), Cointiply (#5),
 *  Kryptex (#6), Freecash (#7) and KashKick (#8),
 *  mirroring their playbook pattern. The TOP_STRATEGY
 *  ladder is complete at 6/6 and its rank-2 gift/
 *  offerwall member set completed 3/3 at #8 — there is
 *  no rank 9 and none is invented here. The #9 pick is
 *  derived, not chosen freely: mining-gift-discovery
 *  lists its GIFT_REWARDS members in order Freecash,
 *  Swagbucks, Mistplay, KashKick, Fetch; Freecash (#7),
 *  Swagbucks (#2) and KashKick (#8, picked ahead of
 *  Mistplay only because TOP_STRATEGY rank 2 names it)
 *  are built, so Mistplay is the earliest unbuilt
 *  gift-rewards member in registry order, and it is
 *  phone-runnable with no capital (Android/iOS per both
 *  registries). Fetch is the next parked member after
 *  it. Mistplay already has its canonical earning-
 *  sources catalogue row (PLAY_AND_EARN, canonical
 *  catalogueId, DISCOVERED), so no catalogue row is
 *  added and the source count stays 101. Single home
 *  shared web + Expo mobile; src/mistplay-walkthrough.ts
 *  is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It
 *  does not play, install, buy in-game items, deposit,
 *  gamble, spend, withdraw, sign up, or connect a
 *  wallet/account, and its live seam is NOT_CONNECTED.
 *  The owner alone decides whether to join, outside
 *  MTI6, and does every step himself.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources (Mistplay
 *  PLAY_AND_EARN: "Play listed mobile games, earn
 *  units, redeem gift cards", payouts "Gift cards",
 *  platforms Android / iOS, risk flags "Small/slow
 *  earnings; region-locked catalogs", eligibility "18+,
 *  select countries") and mining-gift-discovery
 *  (Mistplay GIFT_REWARDS: "Play mobile games through
 *  Mistplay, earn points from playtime and milestones,
 *  redeem for gift cards", gift routes "Amazon, Visa,
 *  Walmart, Target, DoorDash, Google Play gift cards",
 *  "Official Nov 2026 guide: gift cards $5–$100 in Shop;
 *  gift cards only, no cash. MTI6 has observed no
 *  payout", "Free; cost is playtime in games it
 *  recommends", "Only games launched through Mistplay
 *  earn; idling does not count", "iPhone and Android
 *  points do not combine, reported").
 *
 *  NO RATE CLAIMS: MTI6 states no hourly rate, no
 *  per-game amount, and no expected earnings on this
 *  surface — effective pay is UNKNOWN until a gift card
 *  lands and the owner records the time it took. The
 *  only figure named is the reported Shop gift-card
 *  range ($5–$100, Nov 2026 guide), labelled reported,
 *  UNVERIFIED current terms — verify on the official
 *  site before joining; it is a redemption range, not
 *  a minimum and not a promise. Unit/point values,
 *  fees, payout timing and ID-check terms are NOT
 *  RECORDED in this repo. DISCOVERED is not VERIFIED;
 *  MTI6 has observed no payout. Two tensions are shown,
 *  not hidden: the catalogue files Mistplay under
 *  PLAY_AND_EARN while gift-discovery files it under
 *  GIFT_REWARDS (both labels shown, neither silently
 *  adopted), and gift cards only means no cash, no
 *  PayPal and no crypto route is recorded — a units
 *  balance is a vendor IOU until a card code lands and
 *  works at a store the owner already spends at.
 *  Mistplay has no TOP_STRATEGY playbook, so intel
 *  profitability and effort honestly read UNKNOWN —
 *  no rank is borrowed from the rank-2 playbook.
 *
 *  HARD LINES: never deposit, never gamble, never buy
 *  in-game items or a paid offer to earn faster, never
 *  pay to withdraw/unlock, no card for "free trials"
 *  without a cancel plan (and never through MTI6).
 *  Owner joins himself, outside MTI6, one account, no
 *  VPN; bots prepare only, never sign up, play, install,
 *  or handle credentials, ID documents, card codes, or
 *  seed phrases. CAN_EXECUTE=false. No fake balances:
 *  recorded payouts NO_DATA until a verified payout
 *  (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for a verified payout and is not used on
 *  this surface. IndexedDB stays v3 (same localStorage
 *  venture-evidence ledger as #1–#8, subjectId
 *  'mistplay', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const MISTPLAY_SUBJECT_ID = 'mistplay';
export const MISTPLAY_CHECKED_AT = '2026-12-15';
export const MISTPLAY_PROVENANCE =
  'Derived from earning-sources.ts (Mistplay PLAY_AND_EARN catalogue row, canonical catalogueId) + mining-gift-discovery.ts (Mistplay GIFT_REWARDS, earliest unbuilt gift-rewards member in registry order after Freecash/Swagbucks/KashKick). The $5–$100 Shop gift-card range named is reported in the discovery registry (Nov 2026 guide) — UNVERIFIED current terms, verify on the official site before joining. Unit values, fees, payout timing, ID-check terms and any earnings rate: NOT STATED by MTI6 (no rate claims); effective pay UNKNOWN until a gift card lands and the time spent is recorded. No TOP_STRATEGY playbook names Mistplay, so no rank is claimed.';

const source = EARNING_SOURCES.find((s) => s.id === 'mistplay');

/** Registry truth, never upgraded by this surface. */
export const MISTPLAY_SOURCE = {
  id: MISTPLAY_SUBJECT_ID,
  name: source?.name ?? 'Mistplay',
  category: source?.category ?? 'PLAY_AND_EARN',
  truth: source?.state ?? 'DISCOVERED',
  evidence: source?.evidence ?? 'DISCOVERED',
  officialUrl: source?.officialUrl ?? '',
  payoutsRecorded: source?.payouts ?? 'NOT RECORDED',
  platform: source?.platform ?? 'NOT RECORDED',
  description: source?.description ?? 'NOT RECORDED',
  riskFlags: source?.riskFlags ?? [],
  eligibility: source?.eligibility ?? 'NOT RECORDED',
  /** No TOP_STRATEGY playbook names Mistplay: rank is
   *  null, never borrowed from rank 2. */
  playbookRank: null,
  playbookId: null,
  playbookTitle: 'NOT RECORDED — no TOP_STRATEGY playbook names Mistplay',
  playbookPlay: 'NOT RECORDED',
  effort: 'NOT RECORDED',
  cost: 'Free; cost is playtime in games it recommends (discovery registry)',
  risk: 'NOT RECORDED',
  decisionRule: 'NOT RECORDED — owner sets his own time cap; MTI6 states no rate',
  payoutState: 'VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT',
  /** Category-label + gift-cards-only tensions, shown. */
  labelNote: 'Catalogue files Mistplay as PLAY_AND_EARN, gift-discovery as GIFT_REWARDS — both labels are shown, neither is hidden. Either way the recorded payout is gift cards only: no cash, PayPal or crypto route is recorded, and a units balance is a vendor IOU until a card code lands and works.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface MistplayPayoutOption {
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
 *  for Mistplay, so none is offered here — picking the
 *  store kind before earning is the whole decision. */
export const MISTPLAY_PAYOUT_OPTIONS: MistplayPayoutOption[] = [
  {
    id: 'GIFT_CARD', label: 'Gift cards only — pick your store first',
    minimumLabel: 'Shop gift cards $5–$100 reported (official Nov 2026 guide via discovery registry) — a reported redemption range, not a recorded minimum; unit values, fees and timing NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Discovery records Amazon, Visa, Walmart, Target, DoorDash and Google Play gift cards, and states plainly: gift cards only, no cash. A gift card only spends at its store, so pick this route only for a store you already spend at; until the card code lands and works, the units balance is a vendor IOU. Record the landed amount and store kind — never the card code — in MTI6.',
    badges: ['GIFT CARD ONLY', 'NO CASH ROUTE RECORDED', 'STORE-LOCKED VALUE', 'MINIMUM NOT RECORDED'],
    provenance: 'mining-gift-discovery.ts gift routes + reported Shop range; earning-sources.ts payouts "Gift cards". Current terms UNVERIFIED.',
  },
];

export const MISTPLAY_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your gift-card store — the only payout route recorded for Mistplay — and verify the current Shop range, unit values, eligibility and region catalog on the official site before you join or play anything. Earning units toward a card for a store you do not spend at strands the balance, and an in-app units balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: this is playtime-for-gift-cards with recorded "small/slow earnings" — set your own time cap first and only play games you would play anyway, launched through Mistplay so the time counts. MTI6 states no rate and no expected amount — anyone promising one is guessing. Never buy in-game items, a paid offer, or a "free trial" to earn faster; that turns free earning into spending.',
  switchWarning: 'Switching gift-card store may strand units below the old card gate. Record the stranded amount if the app shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const MISTPLAY_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Android / iOS, so the A14 can run it as an app; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Listed games are the real cost on the base 4 GB RAM A14: installs take storage, sessions take battery and data, and impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Uninstall finished games and stop if the phone slows.',
    'Install only from official stores/site yourself and check the publisher — a lookalike listing or a sent link is a stop signal. Bots never install, sign up, or play.',
    'Never buy hardware, storage, in-game items, or a paid offer for this rung, and never enter a password, ID document, card, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts + mining-gift-discovery.ts platform fields. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const MISTPLAY_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Mistplay is recorded DISCOVERED, not VERIFIED: play listed mobile games, earn units from playtime and milestones, redeem gift cards — gift cards only, no cash route recorded, and recorded earnings are small/slow. MTI6 states no rate and no TOP_STRATEGY rank names Mistplay. Until a gift card lands in a store account you control and you record it here, treat the units balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick gift-card store before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: MISTPLAY_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your gift-card store first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never buy in-game items or a paid offer to earn faster, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, play, install, or handle your password, ID documents, card, or seed phrase. Screenshot the Shop range, unit and eligibility terms the app shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your time cap', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the Shop and unit terms before playing for units, and set your own time cap: only games you would play anyway, launched through Mistplay (idling does not count, per discovery), and stop at your cap. The cap is yours; MTI6 states no rate and no expected amount. A game that needs in-game purchases to progress is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First units balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income — recorded earnings are small/slow, and without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First gift card landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Mistplay counts as earning: a known gift-card amount landing for your picked store and working, recorded here (amount + store kind, never the card code). Everything before this was a vendor claim. A pending redemption is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const MISTPLAY_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys/Cointiply/Kryptex/Freecash/KashKick (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId mistplay only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (GIFT_CARD, the only recorded route; store kind in your note, never a card code) → JOIN_CONFIRMED (owner-joined, no deposit, no in-game purchase, no paid offer) → SETUP_ATTESTED (terms screenshotted, time cap set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface MistplayRisk { id: string; title: string; detail: string; label: string }

export const MISTPLAY_RISKS: MistplayRisk[] = [
  { id: 'gift-cards-only', title: 'Gift cards only — no cash route recorded', label: 'RECORDED (DISCOVERY + CATALOGUE)',
    detail: 'Discovery registry: "gift cards only, no cash", with Amazon/Visa/Walmart/Target/DoorDash/Google Play cards recorded; catalogue payouts read simply "Gift cards". If no listed store is one you already spend at, the rung is SKIPPED with that reason — units toward an unusable card are stranded value, not earnings.' },
  { id: 'small-slow-region', title: 'Small/slow earnings; region-locked catalogs', label: 'RECORDED (CATALOGUE)',
    detail: 'Catalogue risk flags: "Small/slow earnings; region-locked catalogs", eligibility "18+, select countries". The game catalog you are offered is region-dependent and current availability is UNVERIFIED — read it officially before playing for units. MTI6 states no rate; effective pay is UNKNOWN until a card lands and time is recorded.' },
  { id: 'launched-through-only', title: 'Only games launched through Mistplay earn', label: 'RECORDED (DISCOVERY)',
    detail: 'Discovery registry: "Only games launched through Mistplay earn; idling does not count." Playtime outside that launch path, or idle time, earns nothing recorded — screenshot terms first so a missing credit can be checked against what was actually promised.' },
  { id: 'points-do-not-combine', title: 'iPhone and Android points do not combine', label: 'REPORTED — UNVERIFIED TERMS',
    detail: 'Discovery registry: "iPhone and Android points do not combine, reported." Pick one platform (the Galaxy A14 is Android) and stay on it; splitting play across platforms can strand two balances below a card gate. Current terms are UNVERIFIED — verify on the official site.' },
  { id: 'units-iou', title: 'Units are a vendor IOU, not money', label: 'VENDOR FRAMING — SHOWN, NOT ADOPTED',
    detail: 'Catalogue says "earn units", discovery says "earn points from playtime and milestones" — either name, a balance you cannot yet redeem is a vendor IOU. It becomes value only when a known gift-card amount lands for your picked store, works, and you record it. MTI6 has observed no payout.' },
  { id: 'playtime-purchase-trap', title: 'Playtime is the cost; in-game purchases are spending', label: 'RECORDED COST SHAPE + HARD LINE',
    detail: 'Cost recorded in discovery: "Free; cost is playtime in games it recommends" — play behaviour in recommended games is what is being bought. Buying in-game items or paid offers to reach milestones faster converts free earning into spending; MTI6 never buys, deposits, or gambles, and neither should the quest.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:mistplay');
const activeHour = STRATEGY_PLAYS.find((p) => p.id === 'active-hour');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. No playbook names Mistplay, so profitability and
 *  effort read UNKNOWN, never borrowed from rank 2. All six
 *  RISK_LOCKS shown; the active-hour play names its subset.
 *  Live seam NOT_CONNECTED: observation-only. */
export const MISTPLAY_INTEL = {
  opportunityId: 'earn:mistplay',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'NAPHTALI', role: 'Play-economy research', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Mistplay terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never play, pay, or deposit.',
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
export interface MistplayQuestProgress {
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
 *  read, subject 'mistplay' only. Amount null = UNKNOWN. */
export function deriveMistplayQuest(
  records: VentureEvidenceRecord[] = [],
): MistplayQuestProgress {
  const mine = records.filter((r) => r.subjectId === MISTPLAY_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = MISTPLAY_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app units balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: MISTPLAY_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function mistplaySummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveMistplayQuest(records);
  return {
    subjectId: MISTPLAY_SUBJECT_ID,
    truth: MISTPLAY_SOURCE.truth,
    playbookRank: MISTPLAY_SOURCE.playbookRank,
    payoutModes: MISTPLAY_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: MISTPLAY_INTEL.capitalStage.id,
    assignmentState: MISTPLAY_INTEL.assignmentProposal.state,
    riskLocks: MISTPLAY_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: MISTPLAY_CHECKED_AT,
    display: quest.done === 0
      ? 'Mistplay walkthrough #9 · earliest unbuilt gift-rewards member, gift cards only, no playbook rank claimed · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Mistplay quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const MISTPLAY_LAWS = [
  'Never deposit, never gamble, never buy in-game items or a paid offer, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, play, install, connect a wallet/account, or handle credentials, ID documents, card codes, or seed phrases.',
  'Pick the gift-card store and verify current Shop range, unit values, eligibility and region catalog on the official site before earning; reported figures are UNVERIFIED until owner records official terms.',
  'Only games launched through Mistplay count, terms screenshotted first, owner time cap set, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a card lands and time is recorded.',
  'In-app units balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; no rank 9 exists — this is the earliest unbuilt gift-rewards member, profitability UNKNOWN.',
] as const;
