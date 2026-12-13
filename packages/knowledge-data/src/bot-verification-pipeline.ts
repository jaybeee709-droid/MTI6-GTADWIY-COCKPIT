/**
 * Bot Verification Pipeline contract (Track B, 2026-12-13;
 * Daniel: "Continue proceed u already kno" — proceed despite
 * check). Single home: web src/bot-verification-pipeline.ts
 * is a shim; Expo mobile/tablet can import this same file —
 * no copy, no drift.
 *
 * The pipeline, in order, never skipped:
 *   DISCOVERED -> REPUTATION_CHECKED -> ANALYZED
 *     -> RISK_ASSESSED -> VERIFIED -> RATED
 *     -> DANIEL_REVIEW -> ACTIVE
 *
 * Truth law: discovery records a candidate UNVERIFIED with
 * provenance; it never verifies anything. VERIFIED requires
 * at least two independent evidence references, each with its
 * own provenance — identity confirmation alone never promotes
 * truthState, and a bot can never mark its own discovery
 * verified without that evidence on the record. RATED assigns
 * a qualitative Earnings Potential band only — Low / Medium /
 * High / Exceptional — never a numeric score, percent,
 * confidence figure, return, or APY. Before RATED the band is
 * UNKNOWN, and UNKNOWN is never zero. DANIEL_REVIEW is
 * Daniel's alone: only a recorded Daniel decision can
 * approve, reject, watchlist, or activate, and ACTIVE is
 * reachable only after a recorded Daniel APPROVE followed by
 * a recorded Daniel ACTIVATE — autonomous activation is
 * impossible in this contract. Every transition carries
 * provenance (who, when, where recorded). Bots prepare only —
 * they never sign, hold keys, or move money; execution stays
 * DISABLED at every stage, including ACTIVE. STAR (he/him)
 * coordinates above the 12 canonical Tribe principals; role
 * labels are assignments only, never renames; Angels stay a
 * separate registry and are never pipeline actors. Daniel
 * decides and signs.
 */
import { CANONICAL_TRIBE } from './bot-presence-v4';

// ------------------------------------------------------------ pipeline
export const VERIFICATION_STAGES = [
  'DISCOVERED',
  'REPUTATION_CHECKED',
  'ANALYZED',
  'RISK_ASSESSED',
  'VERIFIED',
  'RATED',
  'DANIEL_REVIEW',
  'ACTIVE',
] as const;
export type VerificationStage = (typeof VERIFICATION_STAGES)[number];

/** Daniel-decision side states. REJECTED is terminal;
 *  WATCHLIST returns only by a recorded Daniel decision. */
export type VerificationState = VerificationStage | 'REJECTED' | 'WATCHLIST';

export type DanielDecision =
  | 'APPROVE' | 'REJECT' | 'WATCHLIST' | 'ACTIVATE' | 'RETURN_TO_REVIEW';

/** Qualitative Earnings Potential bands. No numeric score
 *  exists anywhere in this contract; UNKNOWN is the honest
 *  pre-RATED state and is never rendered as zero. */
export const EARNINGS_POTENTIAL_BANDS = [
  'UNKNOWN', 'LOW', 'MEDIUM', 'HIGH', 'EXCEPTIONAL',
] as const;
export type EarningsPotentialBand = (typeof EARNINGS_POTENTIAL_BANDS)[number];

export const RISK_BANDS = ['UNKNOWN', 'LOW', 'MEDIUM', 'HIGH'] as const;
export type RiskBand = (typeof RISK_BANDS)[number];

export interface VerificationStageRule {
  stage: VerificationStage;
  label: string;
  /** FRAMEWORK = contract + panel exist; no discovery feed is
   *  connected, so nothing auto-discovers or auto-verifies. */
  readiness: 'FRAMEWORK';
  /** What must be true before this stage may be entered. */
  gate: string;
  disconnectedState: 'NO_DATA' | 'NOT_CONNECTED' | 'UNKNOWN';
}

export const VERIFICATION_STAGE_RULES: VerificationStageRule[] = [
  { stage: 'DISCOVERED', label: 'Discovered', readiness: 'FRAMEWORK',
    gate: 'Candidate recorded UNVERIFIED with provenance + discoverer (STAR / canonical Tribe principal / Daniel); discovery feed itself is NOT_CONNECTED, so nothing auto-discovers yet.',
    disconnectedState: 'NOT_CONNECTED' },
  { stage: 'REPUTATION_CHECKED', label: 'Reputation checked', readiness: 'FRAMEWORK',
    gate: 'Reputation sources checked and cited with provenance; an unchecked or unfindable reputation stays UNKNOWN, never assumed good.',
    disconnectedState: 'UNKNOWN' },
  { stage: 'ANALYZED', label: 'Analyzed', readiness: 'FRAMEWORK',
    gate: 'Analysis recorded from sourced facts only; gaps stay UNKNOWN and are named, never filled from recollection.',
    disconnectedState: 'UNKNOWN' },
  { stage: 'RISK_ASSESSED', label: 'Risk assessed', readiness: 'FRAMEWORK',
    gate: 'Qualitative risk band (Low / Medium / High / UNKNOWN) with named dimensions; no single numeric risk score, red only for CONFIRMED-and-active alerts.',
    disconnectedState: 'UNKNOWN' },
  { stage: 'VERIFIED', label: 'Verified', readiness: 'FRAMEWORK',
    gate: 'At least two independent evidence references, each with provenance, on the record. Identity confirmation alone never promotes truthState; no evidence = no VERIFIED.',
    disconnectedState: 'NO_DATA' },
  { stage: 'RATED', label: 'Rated', readiness: 'FRAMEWORK',
    gate: 'Qualitative Earnings Potential band only — Low / Medium / High / Exceptional — with provenance. No score, percent, confidence figure, return, or APY field exists.',
    disconnectedState: 'UNKNOWN' },
  { stage: 'DANIEL_REVIEW', label: 'Daniel review', readiness: 'FRAMEWORK',
    gate: 'Presented to Daniel with measured facts, UNKNOWNs, and the exact decision needed. Only Daniel approves, rejects, watchlists, or activates.',
    disconnectedState: 'NO_DATA' },
  { stage: 'ACTIVE', label: 'Active', readiness: 'FRAMEWORK',
    gate: 'Reachable only after a recorded Daniel APPROVE followed by a recorded Daniel ACTIVATE. Activation never enables execution: bots prepare, Daniel signs.',
    disconnectedState: 'NO_DATA' },
];

export function verificationStageRule(stage: VerificationStage): VerificationStageRule {
  return VERIFICATION_STAGE_RULES.find((s) => s.stage === stage) ?? VERIFICATION_STAGE_RULES[0];
}

// -------------------------------------------------------------- actors
/** Who may work the pipeline. Angels are a separate registry
 *  and are deliberately NOT in this set. */
export const VERIFICATION_BOTS = ['STAR', ...CANONICAL_TRIBE] as const;
export type VerificationBot = (typeof VERIFICATION_BOTS)[number];

export function isVerificationBot(name: string): name is VerificationBot {
  return (VERIFICATION_BOTS as readonly string[]).includes(name);
}

// -------------------------------------------------------------- record
export interface EvidenceRef {
  /** What the evidence is (source name / document / record). */
  label: string;
  /** Where it came from; mandatory, never backfilled. */
  provenance: string;
}

export interface VerificationTransition {
  from: VerificationState | 'NONE';
  to: VerificationState;
  /** STAR, a canonical Tribe principal, or Daniel. */
  actor: VerificationBot | 'Daniel';
  /** ISO timestamp of the recorded transition. */
  recordedAt: string;
  /** Where the transition is recorded (chat/doc/source). */
  provenance: string;
  note?: string;
  /** Daniel decisions are recorded as transitions too. */
  danielDecision?: DanielDecision;
}

export interface VerificationRecord {
  id: string;
  label: string;
  /** What kind of subject this is (opportunity, business,
   *  category, store, asset…) — a label, never a claim. */
  subjectKind: string;
  /** Mandatory: no provenance = no candidate. */
  provenance: string;
  discoveredBy: VerificationBot | 'Daniel';
  state: VerificationState;
  /** UNVERIFIED until the VERIFIED stage is entered with
   *  evidence on the record; never promoted by wording. */
  truthState: 'UNVERIFIED' | 'VERIFIED';
  earningsPotential: EarningsPotentialBand;
  riskBand: RiskBand;
  evidence: EvidenceRef[];
  history: VerificationTransition[];
  /** Bots prepare only; execution/signing never enabled here. */
  execution: 'DISABLED';
}

const FORBIDDEN_KEY = /score|rating|percent|confidence|apy|expectedreturn|returnrate/i;

/** Numeric scores / returns are refused at the door, in any
 *  input object, however they are nested. */
export function forbiddenFieldViolations(input: unknown, path = 'input'): string[] {
  const bad: string[] = [];
  if (!input || typeof input !== 'object') return bad;
  for (const [key, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEY.test(key)) bad.push(`forbidden-field:${path}.${key}`);
    bad.push(...forbiddenFieldViolations(v, `${path}.${key}`));
  }
  return bad;
}

function validTimestamp(s: unknown): s is string {
  return typeof s === 'string' && s.trim() !== '' && !Number.isNaN(Date.parse(s));
}

export function createVerificationRecord(input: {
  label: string; subjectKind: string; provenance: string;
  discoveredBy: string; recordedAt: string;
}): { ok: boolean; errors: string[]; record: VerificationRecord | null } {
  const errors: string[] = [...forbiddenFieldViolations(input)];
  if (!input.label?.trim()) errors.push('Candidate label is required.');
  if (!input.subjectKind?.trim()) errors.push('Subject kind is required (a label, never a claim).');
  if (!input.provenance?.trim())
    errors.push('Provenance is required — a candidate without a source is never recorded.');
  if (input.discoveredBy !== 'Daniel' && !isVerificationBot(input.discoveredBy ?? ''))
    errors.push('Discoverer must be STAR, a canonical Tribe principal, or Daniel — no invented names, no Angels as Tribe.');
  if (!validTimestamp(input.recordedAt))
    errors.push('Discovery needs a recorded timestamp.');
  if (errors.length) return { ok: false, errors, record: null };
  const discoveredBy = input.discoveredBy as VerificationRecord['discoveredBy'];
  return {
    ok: true, errors: [],
    record: {
      id: `verification-${input.label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      label: input.label.trim(),
      subjectKind: input.subjectKind.trim(),
      provenance: input.provenance.trim(),
      discoveredBy,
      state: 'DISCOVERED',
      truthState: 'UNVERIFIED',
      earningsPotential: 'UNKNOWN',
      riskBand: 'UNKNOWN',
      evidence: [],
      history: [{
        from: 'NONE', to: 'DISCOVERED', actor: discoveredBy,
        recordedAt: input.recordedAt, provenance: input.provenance.trim(),
      }],
      execution: 'DISABLED',
    },
  };
}

// ---------------------------------------------------------- transitions
export interface AdvanceInput {
  to: VerificationStage;
  actor: string;
  recordedAt: string;
  provenance: string;
  note?: string;
  evidence?: EvidenceRef[];
  earningsPotential?: string;
  riskBand?: string;
}

/** Advance exactly one stage. Skipped stages, fake
 *  verification, numeric scores, and bot-driven entry into
 *  ACTIVE are all refused. DANIEL_REVIEW is entered from
 *  RATED; everything after that is danielReviewDecision. */
export function advanceVerification(
  record: VerificationRecord, input: AdvanceInput,
): { ok: boolean; errors: string[]; record: VerificationRecord | null } {
  const errors: string[] = [...forbiddenFieldViolations(input)];
  const fromIdx = VERIFICATION_STAGES.indexOf(record.state as VerificationStage);
  const toIdx = VERIFICATION_STAGES.indexOf(input.to);
  if (fromIdx < 0)
    errors.push(`Record is ${record.state}; only a recorded Daniel decision can move it.`);
  else if (toIdx !== fromIdx + 1)
    errors.push(`Stages are never skipped: ${record.state} may advance only to ${VERIFICATION_STAGES[fromIdx + 1] ?? '(none)'}, not ${input.to}.`);
  if (input.to === 'ACTIVE')
    errors.push('ACTIVE is Daniel-only: a recorded Daniel APPROVE then ACTIVATE is required — bots never activate.');
  if (input.actor !== 'Daniel' && !isVerificationBot(input.actor ?? ''))
    errors.push('Actor must be STAR, a canonical Tribe principal, or Daniel — no invented names, no Angels as Tribe.');
  if (!validTimestamp(input.recordedAt))
    errors.push('Every transition needs a recorded timestamp.');
  if (!input.provenance?.trim())
    errors.push('Every transition needs provenance (where it is recorded).');

  const evidence = [...record.evidence, ...(input.evidence ?? [])];
  if (input.to === 'VERIFIED') {
    const distinct = new Set(evidence.map((e) => e.provenance.trim().toLowerCase()));
    if (evidence.length < 2 || distinct.size < 2)
      errors.push('VERIFIED requires at least two independent evidence references with distinct provenance — fake verification is refused.');
    if (evidence.some((e) => !e.label?.trim() || !e.provenance?.trim()))
      errors.push('Every evidence reference needs a label and its own provenance.');
  }
  let earningsPotential = record.earningsPotential;
  if (input.to === 'RATED') {
    if (!input.earningsPotential || input.earningsPotential === 'UNKNOWN'
      || !(EARNINGS_POTENTIAL_BANDS as readonly string[]).includes(input.earningsPotential))
      errors.push('RATED requires a qualitative Earnings Potential band: LOW, MEDIUM, HIGH, or EXCEPTIONAL — never a numeric score.');
    else earningsPotential = input.earningsPotential as EarningsPotentialBand;
  } else if (input.earningsPotential && input.earningsPotential !== 'UNKNOWN') {
    errors.push('Earnings Potential is assigned only at RATED; before that it stays UNKNOWN (never zero).');
  }
  let riskBand = record.riskBand;
  if (input.to === 'RISK_ASSESSED') {
    if (!input.riskBand || !(RISK_BANDS as readonly string[]).includes(input.riskBand))
      errors.push('RISK_ASSESSED requires a qualitative risk band: LOW, MEDIUM, HIGH, or UNKNOWN — never a numeric score.');
    else riskBand = input.riskBand as RiskBand;
  }
  if (errors.length) return { ok: false, errors, record: null };
  return {
    ok: true, errors: [],
    record: {
      ...record,
      state: input.to,
      truthState: input.to === 'VERIFIED' || record.truthState === 'VERIFIED'
        ? 'VERIFIED' : 'UNVERIFIED',
      earningsPotential, riskBand, evidence,
      history: [...record.history, {
        from: record.state, to: input.to,
        actor: input.actor as VerificationTransition['actor'],
        recordedAt: input.recordedAt, provenance: input.provenance.trim(),
        ...(input.note?.trim() ? { note: input.note.trim() } : {}),
      }],
    },
  };
}

/** Daniel's decisions, and only Daniel's. APPROVE records his
 *  approval in DANIEL_REVIEW; ACTIVATE then moves to ACTIVE
 *  and is refused without that prior recorded APPROVE.
 *  REJECT is terminal; WATCHLIST parks the record until a
 *  recorded RETURN_TO_REVIEW. */
export function danielReviewDecision(
  record: VerificationRecord,
  input: { decision: DanielDecision; recordedAt: string; provenance: string; note?: string },
): { ok: boolean; errors: string[]; record: VerificationRecord | null } {
  const errors: string[] = [...forbiddenFieldViolations(input)];
  if (!validTimestamp(input.recordedAt))
    errors.push('A Daniel decision needs a recorded timestamp — never backfilled.');
  if (!input.provenance?.trim())
    errors.push('A Daniel decision needs provenance (where Daniel recorded it).');
  const approved = record.history.some((h) => h.danielDecision === 'APPROVE' && h.actor === 'Daniel');
  let to: VerificationState = record.state;
  switch (input.decision) {
    case 'APPROVE':
      if (record.state !== 'DANIEL_REVIEW')
        errors.push(`APPROVE is only possible in DANIEL_REVIEW (record is ${record.state}).`);
      to = 'DANIEL_REVIEW';
      break;
    case 'ACTIVATE':
      if (record.state !== 'DANIEL_REVIEW')
        errors.push(`ACTIVATE is only possible from DANIEL_REVIEW (record is ${record.state}).`);
      if (!approved)
        errors.push('ACTIVATE requires a prior recorded Daniel APPROVE — autonomous activation is refused.');
      to = 'ACTIVE';
      break;
    case 'REJECT':
      if (record.state !== 'DANIEL_REVIEW' && record.state !== 'WATCHLIST')
        errors.push(`REJECT is only possible in DANIEL_REVIEW or WATCHLIST (record is ${record.state}).`);
      to = 'REJECTED';
      break;
    case 'WATCHLIST':
      if (record.state !== 'DANIEL_REVIEW')
        errors.push(`WATCHLIST is only possible from DANIEL_REVIEW (record is ${record.state}).`);
      to = 'WATCHLIST';
      break;
    case 'RETURN_TO_REVIEW':
      if (record.state !== 'WATCHLIST')
        errors.push(`RETURN_TO_REVIEW is only possible from WATCHLIST (record is ${record.state}).`);
      to = 'DANIEL_REVIEW';
      break;
    default:
      errors.push('Decision must be APPROVE, REJECT, WATCHLIST, ACTIVATE, or RETURN_TO_REVIEW.');
  }
  if (errors.length) return { ok: false, errors, record: null };
  return {
    ok: true, errors: [],
    record: {
      ...record, state: to,
      history: [...record.history, {
        from: record.state, to, actor: 'Daniel',
        recordedAt: input.recordedAt, provenance: input.provenance.trim(),
        danielDecision: input.decision,
        ...(input.note?.trim() ? { note: input.note.trim() } : {}),
      }],
    },
  };
}

// ------------------------------------------------------------ validator
/** Honesty validator for any record, however it was built:
 *  contiguous stage history, provenance on every transition,
 *  evidence before VERIFIED, band only from RATED, Daniel
 *  APPROVE + ACTIVATE before ACTIVE, canonical actors, no
 *  numeric score/return field anywhere. */
export function verificationRecordViolations(record: VerificationRecord): string[] {
  const bad: string[] = [...forbiddenFieldViolations(record, 'record')];
  if (!record.provenance?.trim()) bad.push('missing-provenance');
  if (record.discoveredBy !== 'Daniel' && !isVerificationBot(record.discoveredBy))
    bad.push('non-canonical-discoverer');
  if (record.execution !== 'DISABLED') bad.push('execution-not-disabled');
  if (!(EARNINGS_POTENTIAL_BANDS as readonly string[]).includes(record.earningsPotential))
    bad.push('bad-earnings-potential-band');
  if (!(RISK_BANDS as readonly string[]).includes(record.riskBand))
    bad.push('bad-risk-band');

  const stageIdx = VERIFICATION_STAGES.indexOf(record.state as VerificationStage);
  const reached = (s: VerificationStage) =>
    record.history.some((h) => h.to === s);
  if (record.earningsPotential !== 'UNKNOWN' && !reached('RATED'))
    bad.push('band-before-rated');
  if (record.truthState === 'VERIFIED' && !reached('VERIFIED'))
    bad.push('truthstate-verified-without-stage');
  if (reached('VERIFIED')) {
    const distinct = new Set(record.evidence.map((e) => e.provenance?.trim().toLowerCase()));
    if (record.evidence.length < 2 || distinct.size < 2)
      bad.push('verified-without-two-independent-evidence');
  }
  if (record.state === 'ACTIVE') {
    const approveAt = record.history.findIndex(
      (h) => h.danielDecision === 'APPROVE' && h.actor === 'Daniel');
    const activateAt = record.history.findIndex(
      (h) => h.danielDecision === 'ACTIVATE' && h.actor === 'Daniel' && h.to === 'ACTIVE');
    if (approveAt < 0 || activateAt < 0 || activateAt < approveAt)
      bad.push('active-without-recorded-daniel-approve-then-activate');
  }

  let prevTo: VerificationState | 'NONE' = 'NONE';
  let prevStageIdx = -1;
  for (const h of record.history) {
    if (h.from !== prevTo) bad.push(`history-gap:${h.from}->${h.to}`);
    if (!h.provenance?.trim()) bad.push(`transition-missing-provenance:${h.to}`);
    if (!validTimestamp(h.recordedAt)) bad.push(`transition-missing-timestamp:${h.to}`);
    if (h.actor !== 'Daniel' && !isVerificationBot(h.actor))
      bad.push(`non-canonical-actor:${h.actor}`);
    const idx = VERIFICATION_STAGES.indexOf(h.to as VerificationStage);
    if (idx >= 0 && h.danielDecision !== 'APPROVE') {
      if (idx !== prevStageIdx + 1 && !(h.to === 'DANIEL_REVIEW' && prevTo === 'WATCHLIST'))
        bad.push(`skipped-stage:${prevTo}->${h.to}`);
      prevStageIdx = Math.max(prevStageIdx, idx);
    }
    if (h.to === 'ACTIVE' && h.actor !== 'Daniel')
      bad.push('autonomous-activation');
    if ((h.to === 'REJECTED' || h.to === 'WATCHLIST') && h.actor !== 'Daniel')
      bad.push(`non-daniel-decision:${h.to}`);
    prevTo = h.to;
  }
  if (record.history.length === 0) bad.push('empty-history');
  else if (prevTo !== record.state) bad.push('state-history-mismatch');
  if (stageIdx >= 0 && !reached(record.state as VerificationStage))
    bad.push('state-never-entered');
  return bad;
}

/** Static honesty guard over the contract itself. */
export function botVerificationHonestyViolations(): string[] {
  const bad: string[] = [];
  if (VERIFICATION_STAGES.join('>') !==
    'DISCOVERED>REPUTATION_CHECKED>ANALYZED>RISK_ASSESSED>VERIFIED>RATED>DANIEL_REVIEW>ACTIVE')
    bad.push('stage-order');
  if (VERIFICATION_STAGE_RULES.length !== VERIFICATION_STAGES.length
    || VERIFICATION_STAGE_RULES.some((r, i) => r.stage !== VERIFICATION_STAGES[i]))
    bad.push('stage-rules-misaligned');
  if (EARNINGS_POTENTIAL_BANDS.join(',') !== 'UNKNOWN,LOW,MEDIUM,HIGH,EXCEPTIONAL')
    bad.push('band-set');
  if (VERIFICATION_BOTS.length !== 13 || VERIFICATION_BOTS[0] !== 'STAR')
    bad.push('actor-set');
  return bad;
}

// -------------------------------------------------------------- summary
export function verificationSummary(records: VerificationRecord[]) {
  const byState: Record<string, number> = {};
  for (const r of records) byState[r.state] = (byState[r.state] ?? 0) + 1;
  return {
    state: records.length === 0 ? 'NO_DATA' as const : 'RECORDED' as const,
    discoveryFeed: 'NOT_CONNECTED' as const,
    earnings: 'UNKNOWN' as const,
    stages: VERIFICATION_STAGES.length,
    records: records.length,
    byState,
    awaitingDaniel: byState.DANIEL_REVIEW ?? 0,
    active: byState.ACTIVE ?? 0,
  };
}

/** STAR pipeline line — declared stages and measured record
 *  counts only; no earnings, verification, or activity is
 *  claimed beyond what the records themselves carry. */
export function starVerificationLine(records: VerificationRecord[] = []): string {
  const s = verificationSummary(records);
  return `Bot Verification Pipeline: ${s.stages} stages `
    + '(DISCOVERED → REPUTATION_CHECKED → ANALYZED → RISK_ASSESSED → VERIFIED → RATED → DANIEL_REVIEW → ACTIVE), '
    + `${s.records} record(s) recorded, ${s.awaitingDaniel} awaiting Daniel, ${s.active} active. `
    + 'Qualitative Earnings Potential bands only, UNKNOWN never zero, '
    + 'ACTIVE only by recorded Daniel approval, bots prepare only, execution DISABLED.';
}
