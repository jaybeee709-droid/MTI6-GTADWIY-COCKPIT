/** Surveys walkthrough (lane 03-earning4, 2026-12-15):
 *  walkthrough #4 after Honeygain (#1), Swagbucks (#2) and
 *  Brave Rewards (#3), mirroring their playbook pattern.
 *  Rank-4 pick is derived, not chosen freely: mining-knowledge
 *  TOP_STRATEGY rank 4 is surveys ("Dead-Time Filler", HIGH
 *  effort, LOW risk, $0; time + personal-data answers) for
 *  phone-only/no-capital/US; Cointiply stays rank 5 and
 *  Kryptex rank 6 EXPERIMENT LAST. Rank 4 names no single
 *  vendor, so this is a category walkthrough: the owner picks
 *  ONE standalone panel himself from the recorded candidates
 *  (or uses surveys inside the rank-2 platform already joined
 *  under walkthrough #2 — never double-counted here).
 *  Single home shared web + Expo mobile;
 *  src/surveys-walkthrough.ts is a shim.
 *
 *  GROUNDING: every vendor fact derives from registries
 *  already in this repo — earning-sources SURVEY_RESEARCH
 *  entries (Prolific, Survey Junkie, Branded Surveys,
 *  Pinecone Research, Respondent, UserTesting, dscout), all
 *  DISCOVERED (not VERIFIED) with their recorded payouts,
 *  platforms, risk flags and eligibility, and TOP_STRATEGY
 *  rank 4 (decision rule: "Set a minimum $/hour floor and
 *  skip below it; surveys fill gaps, they are not the
 *  strategy"). Payout minimums are NOT RECORDED except
 *  Survey Junkie's "cash out from $5 reported" in its
 *  registry description; fees, point values, payout timing,
 *  study/survey supply and privacy/data terms are NOT
 *  RECORDED / UNVERIFIED, never invented. No $/hour rate is
 *  stated by MTI6: the floor is owner-set, and recorded
 *  effective pay is UNKNOWN until a payout lands and the
 *  owner records the time it took. MTI6 has observed no
 *  payout.
 *
 *  HARD LINES: owner joins one panel himself, outside MTI6,
 *  and answers every survey himself — bots never sign up and
 *  never answer surveys/screeners as the owner (that is
 *  account fraud and gets balances forfeited). One account
 *  per platform, no VPN, honest answers only. Bots prepare
 *  only, never handle credentials. CAN_EXECUTE=false. No
 *  fake balances: recorded payouts NO_DATA until a verified
 *  payout (known amount + owner-controlled destination) is
 *  owner-recorded; UNKNOWN is null, never $0. Green is
 *  reserved for a verified payout and is not used on this
 *  surface. IndexedDB stays v3 (same localStorage
 *  venture-evidence ledger as #1/#2/#3, subjectId 'surveys',
 *  no new store). */
import { EARNING_SOURCES } from './earning-sources';
import { TOP_STRATEGY } from './mining-knowledge';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS,
} from './intel-fabric';
import type {
  PayoutModeId, QuestStep, VentureEvidenceRecord, VentureStage,
} from './earnings-ventures-depth';

export const SURVEYS_SUBJECT_ID = 'surveys';
export const SURVEYS_CHECKED_AT = '2026-12-15';
export const SURVEYS_PROVENANCE =
  'Derived from earning-sources.ts SURVEY_RESEARCH entries (all DISCOVERED) and mining-knowledge TOP_STRATEGY rank 4 surveys. Payout minimums (except Survey Junkie "$5 reported" in its registry description), fees, point values, payout timing, survey/study supply and privacy terms: NOT RECORDED in this repo — UNVERIFIED vendor terms, verify on the official panel site before joining. No $/hour rate is stated; the floor is owner-set.';

const playbook = TOP_STRATEGY.find((p) => p.id === 'surveys');

/** Recorded candidates, registry order, truth never upgraded.
 *  Owner picks ONE himself; MTI6 ranks none of them above
 *  another — no recorded payout evidence exists for any. */
export const SURVEYS_CANDIDATES = EARNING_SOURCES
  .filter((s) => s.category === 'SURVEY_RESEARCH')
  .map((s) => ({
    id: s.id, name: s.name, truth: s.state, evidence: s.evidence,
    officialUrl: s.officialUrl, payoutsRecorded: s.payouts,
    platform: s.platform, description: s.description,
    riskFlags: s.riskFlags, eligibility: s.eligibility,
  }));

/** Registry truth, never upgraded by this surface. */
export const SURVEYS_SOURCE = {
  id: SURVEYS_SUBJECT_ID,
  name: 'Surveys — Dead-Time Filler',
  category: 'SURVEY_RESEARCH',
  truth: 'DISCOVERED',
  evidence: 'DISCOVERED',
  candidateCount: SURVEYS_CANDIDATES.length,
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
export interface SurveysPayoutOption {
  id: Extract<PayoutModeId, 'PAYPAL' | 'GIFT_CARD' | 'BANK'>;
  label: string;
  /** Minimums/fees per panel are not in this repo: NOT RECORDED. */
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const SURVEYS_PAYOUT_OPTIONS: SurveysPayoutOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — cash',
    minimumLabel: 'Minimum payout / fees: NOT RECORDED per panel (UNVERIFIED — verify on the official panel site; Survey Junkie registry description reports cash out from $5)',
    tradeoff: 'Recorded for Prolific, Survey Junkie, Branded Surveys, UserTesting and dscout. Plain cash in an account you control is the easiest payout to verify and record. Some panels require PayPal outright (Prolific, UserTesting, per registry eligibility) — no PayPal, no payout on those.',
    badges: ['CASH', 'MOST PANELS RECORDED', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts fields for the SURVEY_RESEARCH entries; minimums/fees NOT RECORDED except Survey Junkie "$5 reported".',
  },
  {
    id: 'GIFT_CARD', label: 'Gift card / prepaid Visa',
    minimumLabel: 'Minimum payout / fees / expiry: NOT RECORDED per panel (UNVERIFIED — verify before joining)',
    tradeoff: 'Recorded for Survey Junkie, Branded Surveys, Pinecone Research (gift cards / prepaid Visa) and Respondent (gift card / virtual Visa). Spendable only where accepted, and expiry/terms are NOT RECORDED — a stranded or expired card is earnings lost. Only pick this if you already spend at that store.',
    badges: ['NOT CASH', 'EXPIRY NOT RECORDED', 'MINIMUM NOT RECORDED'],
    provenance: 'earning-sources.ts payouts fields; expiry/fees/minimums NOT RECORDED.',
  },
  {
    id: 'BANK', label: 'Bank transfer — only if the panel offers it',
    minimumLabel: 'Availability / minimum / fees: NOT RECORDED per panel beyond the payouts field (UNVERIFIED — verify before joining)',
    tradeoff: 'Recorded only for Survey Junkie and Branded Surveys ("PayPal, bank, gift cards"). Bank details go to the panel only, never into MTI6 or chat — record here only the destination kind. If your chosen panel does not offer it, this route does not exist for you.',
    badges: ['CASH', '2 PANELS RECORDED', 'DETAILS NEVER IN MTI6'],
    provenance: 'earning-sources.ts payouts fields (survey-junkie, branded-surveys); terms NOT RECORDED.',
  },
];

export const SURVEYS_PAYOUT_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Pick the payout kind you will accept — PayPal, gift card, or bank where offered — before you join or answer anything, then choose ONE panel that records that payout kind and verify its current minimum and terms on its official site. Answering surveys on a panel whose payout you cannot or will not collect strands the balance below its minimum. In-panel balance is a vendor IOU, not money you own.',
  starPrep: 'STAR prep, not a promise: rank 4 is HIGH effort for dead time only — set your own minimum $/hour floor first, disqualify fast, and skip long low-pay surveys below the floor. MTI6 states no rate: recorded panels carry "low effective hourly pay" and "frequent screen-outs" risk flags, and screen-outs pay nothing.',
  switchWarning: 'Switching panel or payout kind may strand a balance below the old minimum. Record the stranded amount if the panel shows one — or UNKNOWN if it does not. UNKNOWN is never recorded as $0.',
} as const;

// ------------------------------------------------ Galaxy A14 impact (honest)
export const SURVEYS_GALAXY_A14 = {
  device: 'Galaxy A14 (base model recorded in this repo as 4 GB RAM)',
  points: [
    'Recorded platforms split the candidates: Survey Junkie, Branded Surveys, Pinecone Research, UserTesting and dscout record Android; Prolific and Respondent record Web only — phone-browser use is UNVERIFIED, never assumed to work well on the A14.',
    'Cost is time, attention, personal-data answers, and data/battery for sessions on the base 4 GB RAM A14. Impact amounts are NOT RECORDED in MTI6 — UNKNOWN, never assumed zero. No mining, no 6 GB RAM requirement like the Kryptex experiment.',
    'UserTesting records mic/camera required and dscout records smartphone camera required — only join those if you accept being recorded; camera/mic permissions are owner-granted on the phone, never through MTI6.',
    'Dead-time rule protects the phone and the day: short sessions in gaps, stop at your $/hour floor, never let surveys displace ranks 1–3 or real work. Install only an official panel app yourself; bots never install.',
  ],
  provenance: 'mining-knowledge.ts (base Galaxy A14 4 GB, Kryptex contrast); earning-sources.ts platform/eligibility fields. Impact amounts NOT RECORDED.',
} as const;

// ------------------------------------------------ step-by-step (owner does each)
export const SURVEYS_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Surveys are recorded DISCOVERED, not VERIFIED, on every candidate panel: short surveys in dead time, disqualify fast, skip long low-pay ones. Until a payout lands in an account you control and you record it here, treat any in-panel balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout kind before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: SURVEYS_PAYOUT_COPY.body },
  { id: 'join', label: 'Join ONE panel — yourself', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout kind first.',
    instruction: 'You join ONE panel yourself, in your own name, on its official site/app only — never a link someone sent you, one account only, no VPN, never share your password in chat. Bots never sign up and never answer surveys or screeners as you. Screenshot the payout minimum/terms the panel shows you first; waitlist/invite/selection panels (Prolific, Pinecone, Respondent, dscout per registry) may not admit you at all — that is recorded, not a failure.' },
  { id: 'floor', label: 'Set your $/hour floor', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Set a minimum $/hour floor you choose and record that it is set (the amount is yours; MTI6 states no rate). Rules from the playbook: disqualify fast, skip long low-pay surveys below the floor, honest answers only, stop when dead time ends. A survey below your floor is a skip, not a grind.' },
  { id: 'snapshot', label: 'First balance + time check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the panel shows, even if tiny or unknown, and note the time you spent including screen-outs. A snapshot is evidence, not income — and without the time, your effective $/hour stays UNKNOWN, never assumed.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment surveys count as earning: a known amount landing via your picked payout kind in a destination you control, recorded here. Everything before this was a vendor claim.' },
];

// ------------------------------------------------ venture-evidence path
export const SURVEYS_EVIDENCE_PATH = [
  'Same append-only venture-evidence ledger as Honeygain/Swagbucks/Brave (mti6_venture_evidence_v1, localStorage; IndexedDB stays v3, no new store), subjectId surveys only — other subjects never leak into this quest.',
  'Record in order: PLAYBOOK_READ → PAYOUT_MODE_RECORDED (payout kind only) → JOIN_CONFIRMED (one panel, owner-joined) → SETUP_ATTESTED ($/hour floor set by owner) → BALANCE_SNAPSHOT (amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount + destination kind verifies; UNKNOWN amount never verifies).',
  'Corrections are new records (CORRECTION / PAYOUT_MODE_CHANGED), originals stay visible; SKIPPED needs a reason, STOPPED records a stop-rule exit. Secret-shaped notes are refused by the ledger validator; bank/PayPal details never enter MTI6.',
  'Mobile parity reads the same registry and shows UNKNOWN/NO_DATA until evidence is recorded on web — mobile never invents progress.',
] as const;

// ------------------------------------------------ risks (labelled honestly)
export interface SurveysRisk { id: string; title: string; detail: string; label: string }

export const SURVEYS_RISKS: SurveysRisk[] = [
  { id: 'screen-outs-unpaid', title: 'Screen-outs pay nothing', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flags: "Frequent screen-outs" (Survey Junkie), "Screen-outs" (Branded Surveys), "Unpaid screeners; low selection rate" (Respondent). Time spent disqualifying is unpaid — it counts against your $/hour floor.' },
  { id: 'low-effective-pay', title: 'Low effective hourly pay', label: 'RECORDED RISK FLAG',
    detail: 'Registry risk flags: "low effective hourly pay" on Survey Junkie and Branded Surveys; rank 4 is HIGH effort. MTI6 states no rate and no monthly amount — effective pay is UNKNOWN until a payout lands and your recorded time is counted.' },
  { id: 'personal-data', title: 'Personal-data answers', label: 'RECORDED COST',
    detail: 'Playbook cost: "$0; time + personal-data answers". What each panel collects/shares is NOT RECORDED in MTI6 — read the official privacy terms before joining, answer honestly, and never hand over passwords, bank logins, or ID images to a survey.' },
  { id: 'supply-not-guaranteed', title: 'Supply / admission not guaranteed', label: 'RECORDED RISK FLAG',
    detail: 'Registry: Prolific "Waitlist; study supply not guaranteed", Pinecone "Invite/limited membership; infrequent invites", UserTesting "Test volume unpredictable", dscout "Application-based selection". Joining does not guarantee surveys exist for you.' },
  { id: 'identity-paypal-required', title: 'Identity verification / PayPal required (some panels)', label: 'RECORDED ELIGIBILITY',
    detail: 'Registry: Prolific "identity verification", "PayPal required"; UserTesting "PayPal required; mic/camera required". Identity documents go to the panel only, never through MTI6; if you cannot meet a panel\'s requirement, that panel is not your panel.' },
  { id: 'stranded-balance', title: 'Balance stranded below minimum', label: 'UNVERIFIED TERMS — READ FIRST',
    detail: 'Minimums/fees/expiry are NOT RECORDED per panel (except Survey Junkie "$5 reported"). A balance below the minimum, or on a panel you abandon, may never be collectable — hence payout kind and minimum verified before answering anything.' },
];

// ------------------------------------------------ intel locks (wired, shown)
const activeHour = STRATEGY_PLAYS.find((p) => p.id === 'active-hour');
const seedStage = CAPITAL_LADDER.find((s) => s.id === 'seed');

/** Five shown components derived from the rank-4 playbook and
 *  recorded candidate flags, mirroring intel-fabric logic
 *  (SURVEY_RESEARCH sources now map to the surveys playbook
 *  there) — no single score. All six RISK_LOCKS shown; the
 *  active-hour play names its subset. */
export const SURVEYS_INTEL = {
  opportunityId: 'earn:surveys (category; per-panel earn:<id> in intel fabric)',
  truth: 'DISCOVERED',
  components: {
    profitability: { state: 'WEAK' as const,
      evidence: `Top Strategy rank ${SURVEYS_SOURCE.playbookRank} for phone-only/no-capital/US; payout state ${SURVEYS_SOURCE.payoutState} — amount and effective $/hour UNKNOWN until a payout and the time spent are recorded.` },
    reliability: { state: 'UNKNOWN' as const,
      evidence: 'Every candidate DISCOVERED in earning-sources; no recorded payout to owner yet.' },
    risk: { state: 'MODERATE' as const,
      evidence: 'Playbook risk LOW, but recorded flags on every candidate (screen-outs, low effective pay, waitlist/selection, mic/camera on some) — absence of a payout record is UNKNOWN, not safe.' },
    effort: { state: 'WEAK' as const,
      evidence: `Playbook effort ${SURVEYS_SOURCE.effort}; cost: ${SURVEYS_SOURCE.cost}. Dead-time filler only, above an owner-set $/hour floor.` },
    hardware: { state: 'MODERATE' as const,
      evidence: 'Phone/web panels recorded (Android on 5 of 7 candidates, Web-only on Prolific/Respondent); no hardware purchase implied.' },
  },
  rankReason: 'profitability WEAK · reliability UNKNOWN · risk MODERATE · effort WEAK · hardware MODERATE — ranked lexicographically in that ruled order; no single score.',
  assignmentProposal: {
    tribe: 'BENJAMIN', role: 'Survey floor watch', state: 'PROPOSED_NOT_ASSIGNED' as const,
    denied: ['execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling', 'survey-answering'],
    mission: 'Research survey panel terms/minimums, prepare owner join card and $/hour-floor worksheet, record first payout evidence. Prepare-only; never answer surveys as the owner.',
  },
  nextOwnerStep: 'Owner reviews prepared card, picks payout kind and one panel, and joins himself if he chooses; bots never sign up or answer.',
  seams: { recorded: 'RECORDED' as const, live: 'NOT_CONNECTED' as const },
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
export interface SurveysQuestProgress {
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
 *  read, subject 'surveys' only. Amount null = UNKNOWN. */
export function deriveSurveysQuest(
  records: VentureEvidenceRecord[] = [],
): SurveysQuestProgress {
  const mine = records.filter((r) => r.subjectId === SURVEYS_SUBJECT_ID);
  const firstOf = (t: VentureEvidenceRecord['type']) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = SURVEYS_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. In-panel balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: SURVEYS_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

export function surveysSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveSurveysQuest(records);
  return {
    subjectId: SURVEYS_SUBJECT_ID,
    truth: SURVEYS_SOURCE.truth,
    playbookRank: SURVEYS_SOURCE.playbookRank,
    candidates: SURVEYS_CANDIDATES.length,
    payoutModes: SURVEYS_PAYOUT_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    verifiedPayouts: quest.verifiedPayouts.length,
    capitalStage: SURVEYS_INTEL.capitalStage.id,
    assignmentState: SURVEYS_INTEL.assignmentProposal.state,
    riskLocks: SURVEYS_INTEL.riskLocks.length,
    canExecute: false as const,
    checkedAt: SURVEYS_CHECKED_AT,
    display: quest.done === 0
      ? 'Surveys walkthrough #4 · rank 4 dead-time filler · DISCOVERED not VERIFIED · payout kind not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA'
      : `Surveys quest ${quest.done}/${quest.total} ${quest.stage} · ${quest.recordedPayoutLabel}`,
  };
}

export const SURVEYS_LAWS = [
  'Owner joins ONE panel himself and answers every survey himself, outside MTI6 — bots prepare only, never sign up, never answer surveys/screeners as the owner, or handle credentials.',
  'Pick the payout kind and verify the panel minimum/terms on its official site before answering anything; minimums/fees NOT RECORDED until owner records official terms.',
  'Dead time only, above an owner-set $/hour floor: disqualify fast, skip long low-pay surveys, honest answers, one account per platform, no VPN.',
  'In-panel balance is a vendor IOU: recorded payouts NO_DATA until a known amount lands and is owner-recorded; UNKNOWN never $0; effective $/hour UNKNOWN until time is recorded.',
  'DISCOVERED is not VERIFIED; no balance is shown that is not real; CAN_EXECUTE=false; Cointiply rank 5 and Kryptex experiment-last are not jumped.',
] as const;
