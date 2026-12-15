/** Earnings Ventures Depth (Lane 18, 2026-12-15): Honeygain-first
 *  playbook surface data, payout-mode picker prep, quest chains
 *  recorded-only, evidence recording depth.
 *
 *  Single home: web src/earnings-ventures-depth.ts is a shim, Expo
 *  mobile/tablet imports this same file. Playbooks are DERIVED
 *  from mining-knowledge TOP_STRATEGY (rank 1 Honeygain first,
 *  rank 6 Kryptex EXPERIMENT LAST) — never a second ranking.
 *  Ventures derive from earnings-ventures VENTURES.
 *
 *  HARD LINES: owner joins himself, one by one. Bots never sign
 *  up, install, or submit evidence. No fake balances: before a
 *  recorded payout, recorded payouts read NO_DATA/UNKNOWN, never
 *  $0. Amount null = UNKNOWN end-to-end, never coerced to zero.
 *  Quest progress derives ONLY from owner-recorded ledger events,
 *  recomputed every read — no stored counters, no XP, no percent
 *  scores. Green is reserved for a verified payout (known amount
 *  + owner-controlled destination); step completion is gold.
 *  IndexedDB stays v3 (localStorage pattern, no new store). */
import { TOP_STRATEGY, TOP_STRATEGY_EXCLUDED, OWNER_SITUATION, type TopStrategyPlaybook } from './mining-knowledge';
import { VENTURES } from './earnings-ventures';

export const VENTURES_DEPTH_CHECKED_AT = '2026-12-14';
export const VENTURES_DEPTH_PROVENANCE =
  'Top Strategy playbooks checked 2026-12-14 (mining-knowledge.ts); owner ruling Dec 14, 2026: Honeygain first, Kryptex last as experiment; one-by-one joining, owner joins himself.';

// ------------------------------------------------------------ playbook ladder
export interface PlaybookRung extends TopStrategyPlaybook {
  /** One-by-one: only the current rung is actionable. */
  oneByOneNote: string;
}

export const PLAYBOOK_LADDER: PlaybookRung[] = TOP_STRATEGY.map((p) => ({
  ...p,
  oneByOneNote: p.rank === 1
    ? 'Current first move. Finish or owner-skip this rung before the next unlocks.'
    : p.rank === TOP_STRATEGY.length
      ? 'EXPERIMENT LAST — never an income quest. Unlocks only after every rung above is joined or owner-skipped.'
      : 'Locked — one at a time. Unlocks when the rung above is owner-confirmed joined or owner-skipped with a reason.',
}));

export const PLAYBOOK_NEVER_LIST: string[] = [...TOP_STRATEGY_EXCLUDED];
export const PLAYBOOK_SITUATION = OWNER_SITUATION;

// ------------------------------------------------------------ payout-mode picker prep
export type PayoutModeId = 'PAYPAL' | 'JUMPTASK' | 'GIFT_CARD'
  | 'CUSTODIAL_PAYOUT_ACCOUNT' | 'SELF_CUSTODY' | 'BANK';

export interface PayoutModeOption {
  id: PayoutModeId;
  label: string;
  minimumLabel: string;
  tradeoff: string;
  badges: string[];
  provenance: string;
}

export const PAYOUT_MODE_OPTIONS: PayoutModeOption[] = [
  {
    id: 'PAYPAL', label: 'PayPal — dollars',
    minimumLabel: 'Minimum payout: $20',
    tradeoff: 'Slow to first payout: at passive bandwidth rates $20 can take a long time, and until you reach it the balance is Honeygain\u2019s IOU, not your money. Best if you want plain dollars and can wait.',
    badges: ['HIGH THRESHOLD', 'USD'],
    provenance: 'Vendor terms checked 2026-12-14 — re-check in the app before you join; terms change.',
  },
  {
    id: 'JUMPTASK', label: 'JumpTask — gift cards / crypto',
    minimumLabel: 'Payout from ~$0.50',
    tradeoff: 'Fast to first payout, so you can prove it actually pays. But gift-card/crypto value moves and converting can cost fees that eat small amounts; until it is in an account you control it is still custodial.',
    badges: ['LOW THRESHOLD', 'VALUE MOVES'],
    provenance: 'Vendor terms checked 2026-12-14 — re-check in the app before you join; terms change.',
  },
];

export const PAYOUT_PICKER_COPY = {
  header: 'PICK BEFORE YOU EARN',
  body: 'Choose how Honeygain will pay you before you start earning. Switching later may strand earnings you have already built up in the other mode. If you switch inside Honeygain, record it here — the stranded amount stays visible as UNKNOWN until it lands or you write it off. UNKNOWN is never recorded as $0.',
  starPrep: 'STAR prep, not a promise: for a first source, proving a payout lands matters more than the amount — that is the case for JumpTask. PayPal is the case for simplicity. Either is fine; picking late is the only wrong move. Returns vary and are never guaranteed.',
  switchWarning: 'Switching may strand what you have earned in the old mode. Record the stranded amount if the app shows one — or UNKNOWN if it does not.',
} as const;

// ------------------------------------------------------------ recorded evidence ledger
export type VentureEvidenceType =
  | 'PLAYBOOK_READ' | 'PAYOUT_MODE_RECORDED' | 'PAYOUT_MODE_CHANGED'
  | 'JOIN_CONFIRMED' | 'SETUP_ATTESTED' | 'BALANCE_SNAPSHOT'
  | 'PAYOUT_RECEIVED' | 'SKIPPED' | 'STOPPED' | 'CORRECTION';

export const VENTURE_EVIDENCE_TYPES: VentureEvidenceType[] = [
  'PLAYBOOK_READ', 'PAYOUT_MODE_RECORDED', 'PAYOUT_MODE_CHANGED',
  'JOIN_CONFIRMED', 'SETUP_ATTESTED', 'BALANCE_SNAPSHOT',
  'PAYOUT_RECEIVED', 'SKIPPED', 'STOPPED', 'CORRECTION',
];

export interface VentureEvidenceRecord {
  id: string;
  type: VentureEvidenceType;
  /** Playbook rung id (e.g. honeygain-bandwidth) or venture id. */
  subjectId: string;
  /** Owner-entered amount; null = UNKNOWN, never zero. */
  amount: number | null;
  currency: string | null;
  /** Destination KIND only — never account numbers or emails. */
  destination: 'PAYPAL' | 'JUMPTASK' | 'GIFT_CARD' | 'CUSTODIAL_PAYOUT_ACCOUNT' | 'BANK' | 'WALLET_I_CONTROL' | 'OTHER' | 'NOT_APPLICABLE' | null;
  fees: number | null;
  payoutMode: PayoutModeId | null;
  note: string;
  eventDate: string;
  recordedAt: string;
  attestation: true;
}

export const VENTURE_EVIDENCE_KEY = 'mti6_venture_evidence_v1';
const MAX_RECORDS = 1000;
const SECRET_SHAPE = /seed phrase|private key|mnemonic|password\s*[:=]/i;

export interface VentureEvidenceInput {
  type: string;
  subjectId: string;
  amount?: number | null;
  currency?: string | null;
  destination?: string | null;
  fees?: number | null;
  payoutMode?: string | null;
  note?: string;
  eventDate?: string;
  attestation?: boolean;
}

export function validateVentureEvidence(
  input: VentureEvidenceInput,
  today: string = new Date().toISOString().slice(0, 10),
): { ok: true; record: Omit<VentureEvidenceRecord, 'id' | 'recordedAt'> } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!VENTURE_EVIDENCE_TYPES.includes(input.type as VentureEvidenceType))
    errors.push('unknown evidence type');
  if (!input.subjectId?.trim()) errors.push('subject required');
  if (input.attestation !== true)
    errors.push('attestation required: I did this myself and this is what I saw');
  const amount = input.amount ?? null;
  if (amount !== null) {
    if (!Number.isFinite(amount) || amount < 0) errors.push('amount must be a positive recorded number or UNKNOWN');
    if (amount === 0) errors.push('A recorded 0 usually means unknown — leave it blank and it records as UNKNOWN. If you truly received exactly 0, say so in the note.');
  }
  const fees = input.fees ?? null;
  if (fees !== null && (!Number.isFinite(fees) || fees < 0)) errors.push('fees must be a recorded number or UNKNOWN');
  if ((input.type === 'PAYOUT_MODE_RECORDED' || input.type === 'PAYOUT_MODE_CHANGED')
    && input.payoutMode !== 'PAYPAL' && input.payoutMode !== 'JUMPTASK'
    && input.payoutMode !== 'GIFT_CARD'
    && input.payoutMode !== 'CUSTODIAL_PAYOUT_ACCOUNT'
    && input.payoutMode !== 'SELF_CUSTODY'
    && input.payoutMode !== 'BANK')
    errors.push('pick a payout mode: PayPal, JumpTask, gift card, custodial payout account, self-custody, or bank');
  if (input.type === 'PAYOUT_RECEIVED' && !input.destination)
    errors.push('payout destination kind required (PayPal / JumpTask / wallet I control / other)');
  if (input.type === 'SKIPPED' && !(input.note ?? '').trim())
    errors.push('skip needs a reason recorded');
  const eventDate = input.eventDate || today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) errors.push('date must be YYYY-MM-DD');
  else if (eventDate > today) errors.push('future dates cannot be recorded as evidence');
  if (SECRET_SHAPE.test(input.note ?? ''))
    errors.push('secret-shaped note refused — never enter a seed phrase, private key, or password');
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    record: {
      type: input.type as VentureEvidenceType,
      subjectId: input.subjectId.trim().slice(0, 80),
      amount, currency: amount === null ? null : (input.currency?.trim().slice(0, 12) || 'USD'),
      destination: (input.destination as VentureEvidenceRecord['destination']) ?? null,
      fees,
      payoutMode: (input.payoutMode as PayoutModeId | null) ?? null,
      note: (input.note ?? '').trim().slice(0, 280),
      eventDate, attestation: true,
    },
  };
}

type StorageLike = Pick<Storage, 'getItem'> & Partial<Pick<Storage, 'setItem'>>;

export function loadVentureEvidence(
  storage: StorageLike | null = typeof localStorage !== 'undefined' ? localStorage : null,
): VentureEvidenceRecord[] {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(VENTURE_EVIDENCE_KEY) ?? '[]');
    return Array.isArray(parsed)
      ? parsed.filter((r) => r && VENTURE_EVIDENCE_TYPES.includes(r.type)
        && typeof r.subjectId === 'string').slice(0, MAX_RECORDS)
      : [];
  } catch { return []; }
}

/** Append-only: corrections are new records, originals stay visible. */
export function recordVentureEvidence(
  input: VentureEvidenceInput,
  storage: StorageLike | null = typeof localStorage !== 'undefined' ? localStorage : null,
  now: Date = new Date(),
): { ok: true; records: VentureEvidenceRecord[] } | { ok: false; errors: string[] } {
  const v = validateVentureEvidence(input, now.toISOString().slice(0, 10));
  if (!v.ok) return v;
  if (!storage?.setItem) return { ok: false, errors: ['storage unavailable — record not saved'] };
  const records = loadVentureEvidence(storage);
  records.unshift({
    ...v.record,
    id: `vev-${now.getTime()}-${records.length}`,
    recordedAt: now.toISOString(),
  });
  const capped = records.slice(0, MAX_RECORDS);
  storage.setItem(VENTURE_EVIDENCE_KEY, JSON.stringify(capped));
  return { ok: true, records: capped };
}

// ------------------------------------------------------------ quest chains (recorded-only)
export interface QuestStep {
  id: string;
  label: string;
  instruction: string;
  /** Evidence type that completes this step — tapping never does. */
  completesOn: VentureEvidenceType;
  lockNote: string | null;
}

export const HONEYGAIN_QUEST_STEPS: QuestStep[] = [
  { id: 'read', label: 'Read the play', completesOn: 'PLAYBOOK_READ', lockNote: null,
    instruction: 'Honeygain pays for sharing unused home Wi-Fi bandwidth. Amounts vary and are not guaranteed. Until a payout lands in an account you control and you record it here, treat the balance as $0 for planning.' },
  { id: 'pick-mode', label: 'Pick payout mode before earning', completesOn: 'PAYOUT_MODE_RECORDED', lockNote: null,
    instruction: PAYOUT_PICKER_COPY.body },
  { id: 'join', label: 'Join — yourself', completesOn: 'JOIN_CONFIRMED',
    lockNote: 'Locked — pick your payout mode first.',
    instruction: 'You join Honeygain yourself, in your own name. Bots never sign up for you. Use the official Honeygain site/app only — never a link someone sent you, and never share your password in chat.' },
  { id: 'wifi', label: 'Wi-Fi-only setup', completesOn: 'SETUP_ATTESTED', lockNote: null,
    instruction: 'Run it on home Wi-Fi only. Never on metered mobile data — overage charges can erase everything it earns. Check your ISP\u2019s terms on bandwidth sharing.' },
  { id: 'snapshot', label: 'First balance check', completesOn: 'BALANCE_SNAPSHOT', lockNote: null,
    instruction: 'Record what the app shows, even if it is tiny or unknown. A snapshot is evidence, not income — a custodial balance is an IOU.' },
  { id: 'payout', label: 'First payout landed', completesOn: 'PAYOUT_RECEIVED', lockNote: null,
    instruction: 'This is the first moment Honeygain counts as earning. Everything before this was a vendor claim.' },
];

export type VentureStage = 'NOT_STARTED' | 'PREPPING' | 'JOINED' | 'RUNNING' | 'PAID_VERIFIED';

export interface QuestProgress {
  done: number;
  total: number;
  stage: VentureStage;
  steps: { step: QuestStep; done: boolean; recordedAt: string | null; locked: boolean }[];
  payoutMode: PayoutModeId | null;
  payoutModeRecordedAt: string | null;
  /** Verified = known amount + owner-controlled destination. */
  verifiedPayouts: VentureEvidenceRecord[];
  unknownAmountPayouts: number;
  recordedPayoutLabel: string;
}

/** Progress recomputed from the ledger every read. Remove a
 *  record and the ring moves back — that is the point. */
export function deriveHoneygainQuest(records: VentureEvidenceRecord[] = []): QuestProgress {
  const mine = records.filter((r) => r.subjectId === 'honeygain-bandwidth');
  const firstOf = (t: VentureEvidenceType) =>
    mine.filter((r) => r.type === t).sort((a, b) => a.recordedAt.localeCompare(b.recordedAt))[0] ?? null;
  const modeRec = [...mine]
    .filter((r) => (r.type === 'PAYOUT_MODE_RECORDED' || r.type === 'PAYOUT_MODE_CHANGED') && r.payoutMode)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))[0] ?? null;
  const steps = HONEYGAIN_QUEST_STEPS.map((step) => {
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
    ? 'RECORDED PAYOUTS: NO_DATA — nothing has landed yet. An in-app balance is not money you own.'
    : `RECORDED PAYOUTS (VERIFIED): ${[...byCurrency.entries()].map(([c, t]) => `${t} ${c}`).join(' + ')}`
      + (unknownAmountPayouts ? ` + ${unknownAmountPayouts} payout(s) with UNKNOWN amount not counted` : '');
  return {
    done, total: HONEYGAIN_QUEST_STEPS.length, stage, steps,
    payoutMode: modeRec?.payoutMode ?? null,
    payoutModeRecordedAt: modeRec?.recordedAt ?? null,
    verifiedPayouts, unknownAmountPayouts, recordedPayoutLabel,
  };
}

/** One-by-one ladder state: current rung = first not joined/skipped. */
export function deriveLadderState(records: VentureEvidenceRecord[] = []) {
  const joined = new Set(records.filter((r) => r.type === 'JOIN_CONFIRMED').map((r) => r.subjectId));
  const skipped = new Set(records.filter((r) => r.type === 'SKIPPED').map((r) => r.subjectId));
  const current = PLAYBOOK_LADDER.find((p) => !joined.has(p.id) && !skipped.has(p.id)) ?? null;
  return {
    currentId: current?.id ?? null,
    rungs: PLAYBOOK_LADDER.map((p) => ({
      playbook: p,
      state: joined.has(p.id) ? 'JOINED_OWNER_CONFIRMED' as const
        : skipped.has(p.id) ? 'SKIPPED_RECORDED' as const
        : current?.id === p.id ? 'CURRENT' as const : 'LOCKED_ONE_AT_A_TIME' as const,
    })),
  };
}

/** Ventures quest chain: dependency order + phases, recorded-only.
 *  No venture step completes without owner-recorded evidence;
 *  gates (profits-only, owner approves) are untouched. */
export function ventureQuestChain(records: VentureEvidenceRecord[] = []) {
  return VENTURES.map((v) => {
    const milestones = records.filter((r) => r.subjectId === v.id);
    return {
      ventureId: v.id, title: v.title, state: v.state,
      dependsOnVentures: v.dependsOnVentures,
      phases: v.phases.map((phase) => ({
        phase,
        recorded: milestones.some((r) => r.note === phase),
      })),
      recordedMilestones: milestones.length,
      revenueLabel: 'UNKNOWN — no recorded revenue, never $0',
      gates: v.gates,
    };
  });
}

export function venturesDepthSummary(records: VentureEvidenceRecord[] = []) {
  const quest = deriveHoneygainQuest(records);
  const ladder = deriveLadderState(records);
  return {
    rungs: PLAYBOOK_LADDER.length,
    firstRung: PLAYBOOK_LADDER[0].id,
    lastRung: PLAYBOOK_LADDER[PLAYBOOK_LADDER.length - 1].id,
    currentRung: ladder.currentId,
    payoutModes: PAYOUT_MODE_OPTIONS.length,
    questDone: quest.done, questTotal: quest.total, stage: quest.stage,
    evidenceRecords: records.length,
    verifiedPayouts: quest.verifiedPayouts.length,
    ventures: VENTURES.length,
    checkedAt: VENTURES_DEPTH_CHECKED_AT,
    display: records.length === 0
      ? 'Honeygain first · payout mode not recorded · quest 0/6 NOT_STARTED · recorded payouts NO_DATA'
      : `Honeygain quest ${quest.done}/${quest.total} ${quest.stage} · ${records.length} evidence record(s) · ${quest.recordedPayoutLabel}`,
  };
}

export const VENTURES_DEPTH_LAWS = [
  'Owner joins himself, one by one — bots never sign up, install, or submit evidence.',
  'Pick the payout mode before earning; switching may strand earnings, stranded stays UNKNOWN until landed or written off.',
  'Quest progress counts owner-recorded evidence only; remove a record and the ring moves back.',
  'Amount UNKNOWN is null end-to-end, never $0; a balance snapshot is evidence, not income.',
  'Green only for a verified payout: known amount landing in a destination the owner controls.',
  'Never enter a seed phrase, private key, password, or full account number — MTI6 never needs them.',
] as const;
