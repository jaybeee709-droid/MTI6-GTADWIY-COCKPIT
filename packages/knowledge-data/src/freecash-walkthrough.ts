/** Freecash walkthrough (wave4 EARNING7, 2026-12-15):
 *  walkthrough #7 after Honeygain (#1), Swagbucks (#2),
 *  Brave Rewards (#3), Surveys (#4), Cointiply (#5) and
 *  Kryptex (#6), mirroring their playbook pattern. The
 *  TOP_STRATEGY ladder itself is complete at 6/6 — there is
 *  no rank 7 and none is invented here. The #7 pick is
 *  derived, not chosen freely: mining-knowledge
 *  TOP_STRATEGY rank 2 (gift-offerwall, MEDIUM effort,
 *  MEDIUM risk) names its member apps in order "Freecash,
 *  Swagbucks, KashKick"; Swagbucks was built as walkthrough
 *  #2, so Freecash is the first-named unbuilt member of the
 *  highest-ranked playbook with unbuilt members, and the
 *  first GIFT_REWARDS entry in mining-gift-discovery.
 *  Single home shared web + Expo mobile;
 *  src/freecash-walkthrough.ts is a shim.
 *
 *  OBSERVATION-ONLY: MTI6 records and prepares only. It does
 *  not play, survey, trial, deposit, gamble, buy, withdraw,
 *  sign up, install, or connect a wallet/account, and its
 *  live seam is NOT_CONNECTED. The owner alone decides
 *  whether to join, outside MTI6, and does every step
 *  himself.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources (Freecash
 *  DISCOVERED, GIFT_REWARDS, payouts "PayPal, bank, crypto,
 *  gift cards", "Web / Android / iOS", "Offerwall: game
 *  milestones, surveys, trials", risks "KYC selfie
 *  reported; withdrawal fees; app-store removal/
 *  reinstatement 2026", eligibility "Region-dependent
 *  payouts"), mining-gift-discovery ("Play games, try apps,
 *  take surveys for coins; cash out to PayPal, gift cards
 *  or crypto", crypto "BTC, ETH, LTC, DOGE reported", gift
 *  cards "PayPal, Venmo, Amazon / Apple / Google Play and
 *  100+ gift cards", "first cashout $25 in US with ID check
 *  reported, PayPal fee 5%", "Offer credits can be held/
 *  reversed up to 90 days per terms reporting", "App was
 *  pulled from both stores in April 2026 and returned by
 *  June 2026 — install only from official stores/site",
 *  "MTI6 has observed no payout"), and TOP_STRATEGY rank 2
 *  (play: "Complete selective game offers and surveys; cash
 *  out at lowest threshold to PayPal/gift card; log every
 *  payout. Never pay for an offer; no card for \"free
 *  trials\" without a cancel plan"; decision rule: "Only
 *  start offers whose claimed reward / estimated hours
 *  beats the survey baseline; one account per platform, no
 *  VPN; screenshot terms first").
 *
 *  NO RATE CLAIMS: MTI6 states no hourly rate, no per-offer
 *  amount, and no coins conversion rate on this surface.
 *  The rank-2 playbook title characterises the class in
 *  rate terms; that characterisation is NOT repeated here
 *  as a rate — effective pay is UNKNOWN until a payout
 *  lands and the owner records the time it took. Current
 *  thresholds, fees, hold/reversal terms, ID-check terms
 *  and region availability are UNVERIFIED vendor terms —
 *  the only figures named are the reported ones, labelled
 *  reported, to verify on the official site before
 *  joining. DISCOVERED is not VERIFIED; MTI6 has observed
 *  no payout. One tension is shown, not hidden: the
 *  playbook says cash out at the lowest threshold, while
 *  discovery reports a $25 first-cashout gate with an ID
 *  check in the US — the first payout may not be a small
 *  one, and that gate is part of the decision.
 *
 *  HARD LINES: never deposit, never gamble, never buy an
 *  offer, never pay to withdraw/unlock, no card for "free
 *  trials" without a cancel plan (and never through MTI6).
 *  Owner joins himself, outside MTI6, one account, no VPN;
 *  bots prepare only, never sign up, play, answer, install,
 *  or handle credentials, ID documents, or seed phrases.
 *  CAN_EXECUTE=false. No fake balances: recorded payouts
 *  NO_DATA until a verified payout (known amount +
 *  owner-controlled destination) is owner-recorded;
 *  UNKNOWN is null, never $0. Green is reserved for a
 *  verified payout and is not used on this surface.
 *  IndexedDB stays v3 (same localStorage venture-evidence
 *  ledger as #1–#6, subjectId 'freecash', no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const FREECASH_SUBJECT_ID = 'freecash';
export const FREECASH_CHECKED_AT = '2026-12-15';
export const FREECASH_PROVENANCE =
  'Derived from earning-sources.ts + mining-gift-discovery.ts (Freecash DISCOVERED) and mining-knowledge TOP_STRATEGY rank 2 gift-offerwall, whose title names Freecash first among its member apps. First-cashout, ID-check and PayPal-fee figures named are reported in the discovery registry — UNVERIFIED current terms, verify on the official site before joining. Gift-card/bank/crypto minimums, other fees, coins conversion and any earnings rate: NOT STATED by MTI6 (no rate claims); effective pay UNKNOWN until a payout and the time spent are recorded.';

const source = EARNING_SOURCES.find((s) => s.id === 'freecash');
const playbook = TOP_STRATEGY.find((p) => p.id === 'gift-offerwall');

/** Registry truth, never upgraded by this surface. */
export const FREECASH_SOURCE = {
  id: FREECASH_SUBJECT_ID,
  name: source?.name ?? 'Freecash',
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
  /** Playbook-vs-reported-terms tension, shown not hidden. */
  labelNote: 'Rank-2 playbook says cash out at the lowest threshold, but discovery reports a first cashout of $25 in the US with an ID check — the first payout may not be a small one, and proving Freecash pays costs more time than the playbook rule assumes. Both are shown; neither is hidden.',
} as const;

// ------------------------------------------------ payout route BEFORE earning
export interface FreecashPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'GIFT_CARD' | 'BANK' | 'SELF_CUSTODY'>;
  label: string;
  /** Figures are reported in-repo, never current fact. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const FREECASH_PAYOUT_OPTIONS: FreecashPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — dollars',
    minimumLabel: 'First cashout $25 in US with ID check reported; PayPal fee 5% reported — UNVERIFIED current terms, verify on the official site before earning',
    tradeoff: 'Plain dollars to an account you control, and the route the rank-2 playbook names first. The reported first-cashout gate is the catch: coins below it are a vendor IOU, the ID check is a real identity decision you make yourself outside MTI6, and a percentage fee on a small cashout is real money. Never enter PayPal credentials or ID documents into MTI6 or chat.',
    badges: ['USD', 'FIRST-CASHOUT GATE REPORTED', 'ID CHECK REPORTED', 'FEE REPORTED — UNVERIFIED'],
    provenance: 'earning-sources.ts payouts "PayPal, bank, crypto, gift cards"; mining-gift-discovery.ts reported first cashout / ID check / PayPal fee. Current terms UNVERIFIED.',
  },
  {
    id: 'GIFT_CARD', label: 'Gift cards — 100+ reported',
    minimumLabel: 'Gift-card minimums / fees: NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Discovery reports Amazon / Apple / Google Play and 100+ gift cards. A gift card only spends at its store, so pick this route only for a store you already spend at; until the card code lands and works, the coin balance is a vendor IOU. Record the landed amount and store kind — never the card code — in MTI6.',
    badges: ['GIFT CARD', 'STORE-LOCKED VALUE', 'MINIMUM NOT RECORDED'],
    provenance: 'mining-gift-discovery.ts gift-card list reported; minimums/fees NOT RECORDED in this repo.',
  },
  {
    id: 'BANK', label: 'Bank — recorded route, detail not recorded',
    minimumLabel: 'Bank minimum / fees / availability: NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Earning-sources records bank among the payout routes, but no threshold, fee, or region detail is recorded in MTI6. Only pick this if the official site shows you the terms first and you accept them; bank details are entered by you on the official site only, never into MTI6 or chat, and bots never touch them.',
    badges: ['BANK', 'DETAIL NOT RECORDED', 'OWNER-ENTERED ONLY'],
    provenance: 'earning-sources.ts payouts list includes bank; no further bank terms recorded — NOT RECORDED, verify officially.',
  },
  {
    id: 'SELF_CUSTODY', label: 'Crypto to a wallet you control — BTC / ETH / LTC / DOGE reported',
    minimumLabel: 'Crypto minimums / fees: NOT RECORDED (UNVERIFIED — verify on the official site before earning)',
    tradeoff: 'Discovery reports BTC, ETH, LTC and DOGE cashouts. You withdraw yourself, outside MTI6 — bots never connect a wallet or see a seed phrase, and a lost key means lost coins with no support desk to reverse it. Coin value moves between earning and cashout; until coins land in a wallet you control, the balance is a vendor IOU.',
    badges: ['CRYPTO', 'OWNER-WITHDRAWS ONLY', 'MINIMUM NOT RECORDED', 'VALUE MOVES'],
    provenance: 'mining-gift-discovery.ts crypto list reported; minimums/fees NOT RECORDED in this repo.',
  },
];

export const FREECASH_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick your payout route — PayPal, gift card, bank, or crypto to a wallet you control — and verify the current first-cashout gate, ID-check terms, fees and region availability on the official site before you join or earn anything. Earning coins toward a gate you cannot or will not clear strands the balance, and an in-app coin balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: rank 2 is the selective-offer play — only offers whose claimed reward for the estimated hours beats your survey baseline, strict no-pay, terms screenshotted first. MTI6 states no rate and no expected amount — anyone promising one is guessing. Never pay for an offer and never put a card on a "free trial" to chase a bigger credit; that turns free earning into spending.',
  switchWarning: 'Switching payout route may strand a balance below the old route gate. Record the stranded amount if the site shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const FREECASH_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms are Web / Android / iOS, so the A14 can reach it by browser or app; no mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'Game offers are the real cost on the base 4 GB RAM A14: installs take storage, sessions take battery and data, and impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. Uninstall finished offer games and stop if the phone slows.',
    'Install only from official stores/site yourself: discovery reports the app was pulled from both stores in April 2026 and returned by June 2026, so a lookalike listing or a sent link is a stop signal. Bots never install, sign up, or play.',
    'Never buy hardware, storage, or a paid offer for this rung, and never enter a password, ID document, card, or seed phrase into MTI6 or chat to "connect" or "unlock" anything.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts platform field; mining-gift-discovery.ts store-removal report. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const FREECASH_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Freecash is recorded DISCOVERED, not VERIFIED: an offerwall of game milestones, surveys and trials paying coins. MTI6 states no rate. The rank-2 play is selective offers only, strict no-pay — and discovery reports a $25 first-cashout gate with an ID check in the US, so the first proof of payment is not a small one. Until a payout lands in a destination you control and you record it here, treat the coin balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout route before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: FREECASH_PAYOUT_COPY.body },
  { id: 'join', label: 'Join — yourself, never pay', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout route first.',
    instruction: 'You join yourself, in your own name, on the official site/app only — never a link someone sent you, one account only, no VPN. Never deposit, never gamble, never buy an offer, never pay to withdraw or unlock, and no card for "free trials" without a cancel plan you control. Bots never sign up, play, answer, install, or handle your password, ID documents, card, or seed phrase. Screenshot the cashout gate, fee and ID-check terms the site shows you first.' },
  { id: 'terms', label: 'Screenshot terms + set your offer floor', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Screenshot the terms of any offer before starting it, and set your own floor: only start offers whose claimed reward for the estimated hours beats your survey baseline (the floor is yours; MTI6 states no rate and no expected amount). Rules from the playbook: selective offers, cash out at the lowest threshold your route allows, log every payout, never pay for an offer. An offer that needs spending is a stop, not a shortcut.' },
  { id: 'snapshot', label: 'First coin balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the site shows, even if tiny or unknown, and note the time you spent. A snapshot is evidence, not income — offer credits can be held or reversed while partners verify, and without the time your effective pay stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Freecash counts as earning: a known amount landing via your picked route in an account, card, or wallet you control, recorded here. Everything before this was a vendor claim. A pending or held cashout is not a landed payout.' },
];

// ------------------------------------------------ venture-evidence path
export const FREECASH_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave/Surveys/Cointiply/Kryptex (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId freecash only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (route kind only) → JOIN_CONFIRMED (owner-joined, no deposit, no paid offer) → SETUP_ATTESTED (terms screenshotted, offer floor set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; card codes, wallet addresses, ID details and account details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress. Observation-only: no live seam, NOT_CONNECTED.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface FreecashRisk { id: string; title: string; detail: string; label: string }

export const FREECASH_RISKS: FreecashRisk[] = [
  { id: 'paid-offer-trial-trap', title: 'Paid-offer / free-trial trap — never pay', label: 'PLAYBOOK HARD LINE',
    detail: 'Rank-2 play: "Never pay for an offer; no card for \"free trials\" without a cancel plan." A trial that bills, or a purchase made to unlock a bigger credit, converts free earning into spending. MTI6 never buys, deposits, or gambles, and neither should the quest.' },
  { id: 'kyc-selfie-id-check', title: 'KYC selfie / ID check reported', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flag: "KYC selfie reported"; discovery reports an ID check at first cashout in the US. Handing identity documents to a rewards platform is your decision, made by you on the official site only — never through MTI6, never in chat. If the ID gate is a no, the rung is SKIPPED with that reason, never forced.' },
  { id: 'offer-credit-holds-reversals', title: 'Offer credits held / reversed up to 90 days', label: 'RECORDED (DISCOVERY)',
    detail: 'Discovery registry: "Offer credits can be held/reversed up to 90 days per terms reporting." A credited offer is a vendor claim until it clears and cashes out; screenshot offer terms before starting so a reversal can be disputed with evidence.' },
  { id: 'first-cashout-gate-fees', title: 'First-cashout gate + withdrawal fees', label: 'REPORTED — UNVERIFIED TERMS',
    detail: 'Discovery reports first cashout $25 in the US and a PayPal fee of 5%; the registry flags "withdrawal fees" generally. That gate fights the playbook lowest-threshold rule: more time is sunk before the first proof of payment, and fees take a cut of a small cashout. Current terms are UNVERIFIED — read them officially before earning.' },
  { id: 'app-store-removal-official-only', title: 'App-store removal history — official install only', label: 'RECORDED RISK FLAG',
    detail: 'Registry: "app-store removal/reinstatement 2026"; discovery: pulled from both stores in April 2026, returned by June 2026. Install only from official stores/site, check the publisher, and never from a sent link or mirror — lookalike apps harvest credentials.' },
  { id: 'region-and-data', title: 'Region-dependent payouts + survey/offer data', label: 'RECORDED ELIGIBILITY',
    detail: 'Eligibility: "Region-dependent payouts" — routes, gates and offer supply in the US are UNVERIFIED until the official site shows them to you. Cost recorded in discovery: "time and survey/offer data" — answers and play behaviour are the product being bought; share only what you accept sharing.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const intel = intelOpportunities().find((o) => o.id === 'earn:freecash');
const activeHour = STRATEGY_PLAYS.find((p) => p.id === 'active-hour');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components from the intel fabric — no single
 *  score. All six RISK_LOCKS shown; the active-hour play
 *  names its subset. Live seam NOT_CONNECTED:
 *  observation-only, MTI6 never plays or connects. */
export const FREECASH_INTEL = {
  opportunityId: 'earn:freecash',
  truth: intel?.truth ?? 'DISCOVERED',
  components: intel?.components ?? null,
  rankReason: intel?.rankReason ?? 'UNKNOWN — intel opportunity not found; never assumed.',
  assignmentProposal: intel?.assignmentProposal ?? {
    tribe: 'JOSEPH', role: 'Rewards optimisation', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling'],
    mission: 'Research Freecash terms/thresholds, prepare owner join card, record first payout evidence. Prepare-only; never play, pay, or deposit.',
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
export interface FreecashQuestProgress {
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
 *  read, subject 'freecash' only. Amount null = UNKNOWN. */
export function deriveFreecashQuest(
  records: VentureEvidenceRecord[] = [],
): FreecashQuestProgress {
  const mine = records.filter((r) => r.subjectId === FREECASH_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = FREECASH_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-app coin balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: FREECASH_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function freecashSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveFreecashQuest(records);
  return {
    subjectId: FREECASH_SUBJECT_ID,
    truth: FREECASH_SOURCE.truth,
    playbookRank: FREECASH_SOURCE.playbookRank,
    payoutModes: FREECASH_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: FREECASH_INTEL.capitalStage.id,
    assignmentState: FREECASH_INTEL.assignmentProposal.state,
    riskLocks: FREECASH_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: FREECASH_CHECKED_AT,
    display: quest.done === 0
      ? 'Freecash walkthrough #7 · rank 2 gift/offerwall playbook, strict no-pay · DISCOVERED not VERIFIED · payout route not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA · observation-only NOT_CONNECTED'
      : `Freecash quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const FREECASH_LAWS = [
  'Never deposit, never gamble, never buy an offer, never pay to withdraw or unlock — observation-only, CAN_EXECUTE=false.',
  'Owner joins himself, outside MTI6, one account, no VPN — bots prepare only, never sign up, play, answer, install, connect a wallet/account, or handle credentials, ID documents, cards, or seed phrases.',
  'Pick the payout route and verify current first-cashout gate, ID-check terms, fees and region availability on the official site before earning; reported figures are UNVERIFIED until owner records official terms.',
  'Selective offers only, terms screenshotted first, no card for "free trials" without a cancel plan; MTI6 states no rate — effective pay UNKNOWN until a payout lands and time is recorded.',
  'In-app coin balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is not VERIFIED; no rank 7 exists — this is the rank-2 playbook, next unbuilt member.',
] as const;
