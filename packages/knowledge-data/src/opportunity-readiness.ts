/* Opportunity readiness + Earnings review (Track 8, 2026-12-13).
 *
 * The next recorded-only depth under Earnings / Opportunities /
 * Risk / Cost. Before this module the dashboard could only say
 * "all costs UNKNOWN, no risk dimensions recorded — record
 * dimensions with notes to fill this panel", but no recording
 * path existed. This is that path, and nothing more:
 *
 *  - An append-only assessment ledger: owner-recorded cost,
 *    risk, eligibility and freshness assessments for one
 *    opportunity record. Latest assessment per key wins for
 *    display; history is retained, never rewritten.
 *  - Readiness is a gate checklist with named blockers — NEVER
 *    a score, rating, weight, probability or severity. Those
 *    fields (and APY / numeric return fields) are rejected at
 *    the write path, as the canonical opportunity system
 *    requires. A return story stays descriptive words + source
 *    on the opportunity record itself; it is not stored here.
 *  - Cost UNKNOWN is null, never zero: an UNKNOWN cost carrying
 *    any amount (0 included) is refused. Expected net is null
 *    while the gross is unsourced/unknown or any cost kind is
 *    UNKNOWN or in another currency — never folded, never zeroed.
 *  - Risk is the canonical 19 dimensions (cost-risk-data
 *    RISK_DIMENSIONS), each PRESENT / ABSENT / UNKNOWN with a
 *    note + source for any non-UNKNOWN state. Unassessed
 *    dimensions read UNKNOWN, never "low".
 *  - The pipeline still ends at PREPARED. EXECUTED is refused
 *    as an assessment/pipeline state here, and readiness only
 *    ever says "ready to be PREPARED" — preparation is not
 *    authorization and nothing in this module executes.
 *  - Earnings review derives a review queue ONLY from recorded
 *    Earnings records (D4 pin eligibility, recorded age,
 *    duplicate candidates, source counts). No amounts, no
 *    earnings claims, no invented pins: zero records, zero queue.
 *
 * Storage note (same contract as earnings-world): load/record
 * helpers use web localStorage and are guarded; mobile must NOT
 * call them — it persists through its own store and uses the
 * validate/derive helpers, which are pure. */
import { COST_KINDS, RISK_DIMENSIONS } from './cost-risk-data';
import {
  earningsLocationFor,
  pinForRecord,
  type EarningsOpportunity,
} from './earnings-world';

export const ASSESSMENT_STORE_KEY = 'mti6_opportunity_assessments_v1';
export const MAX_ASSESSMENTS = 1000;
/** Earnings records older than this are queued for owner review.
 *  A review prompt only — age never deletes or downgrades a record. */
export const EARNINGS_REVIEW_AFTER_DAYS = 90;

export type AssessmentKind = 'COST' | 'RISK' | 'ELIGIBILITY' | 'FRESHNESS';
export type CostState = 'KNOWN' | 'ESTIMATED' | 'UNKNOWN';
export type RiskState = 'PRESENT' | 'ABSENT' | 'UNKNOWN';
export type EligibilityState = 'POSSIBLE' | 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'UNKNOWN';
export type FreshnessState = 'CURRENT' | 'STALE' | 'UNKNOWN';

export interface OpportunityAssessment {
  id: string;
  opportunityId: string;
  kind: AssessmentKind;
  /** COST: a COST_KINDS code. RISK: one of the 19 dimensions.
   *  ELIGIBILITY: 'eligibility'. FRESHNESS: 'freshness'. */
  key: string;
  state: string;
  /** Cost amount only. Null whenever state is UNKNOWN — an
   *  unknown cost is never zero. Null for non-cost kinds. */
  amount: number | null;
  currency: string | null;
  note: string;
  /** Provenance. Required for every non-UNKNOWN state. */
  source: string;
  recordedAt: string;
  recordedBy: 'owner';
  truthState: 'UNVERIFIED';
}

export interface AssessmentInput {
  opportunityId: string;
  kind: AssessmentKind;
  key: string;
  state: string;
  amount?: number | null;
  currency?: string | null;
  note?: string;
  source?: string;
  [extra: string]: unknown;
}

/* Fields that must never enter an opportunity/assessment record:
 * scores and numeric return claims. Checked on the raw input so a
 * caller cannot smuggle them past the typed surface. */
export const FORBIDDEN_ASSESSMENT_FIELDS: readonly string[] = [
  'score', 'rating', 'weight', 'probability', 'severity',
  'apy', 'apr', 'expectedReturn', 'returnRate', 'yieldRate',
  'winRate', 'confidence', 'executed', 'executionState',
];

const COST_CODES: readonly string[] = COST_KINDS.map((c) => c.kind);
const STATES: Record<AssessmentKind, readonly string[]> = {
  COST: ['KNOWN', 'ESTIMATED', 'UNKNOWN'],
  RISK: ['PRESENT', 'ABSENT', 'UNKNOWN'],
  ELIGIBILITY: ['POSSIBLE', 'ELIGIBLE', 'NOT_ELIGIBLE', 'UNKNOWN'],
  FRESHNESS: ['CURRENT', 'STALE', 'UNKNOWN'],
};

export function validateAssessmentInput(
  input: AssessmentInput,
  now = new Date(),
): { ok: boolean; errors: string[]; record?: OpportunityAssessment } {
  const errors: string[] = [];
  for (const f of FORBIDDEN_ASSESSMENT_FIELDS)
    if (f in input && input[f] !== undefined)
      errors.push(`Forbidden field "${f}" — no scores and no numeric return fields in opportunity records.`);
  if (!input.opportunityId?.trim()) errors.push('opportunityId is required — an assessment belongs to a recorded opportunity.');
  if (!(input.kind in STATES)) errors.push(`Unknown assessment kind: ${String(input.kind)}`);
  else if (!STATES[input.kind].includes(input.state))
    errors.push(
      input.state === 'EXECUTED'
        ? 'EXECUTED is not a state — the pipeline ends at PREPARED and nothing here executes.'
        : `State ${input.state} is not valid for ${input.kind} (one of ${STATES[input.kind].join(' / ')}).`,
    );
  if (input.kind === 'COST' && !COST_CODES.includes(input.key))
    errors.push(`Unknown cost kind: ${input.key} (canonical kinds: ${COST_CODES.join(', ')}).`);
  if (input.kind === 'RISK' && !RISK_DIMENSIONS.includes(input.key))
    errors.push(`Unknown risk dimension: ${input.key} — the canonical 19 only, no invented dimensions.`);
  if (input.kind === 'ELIGIBILITY' && input.key !== 'eligibility')
    errors.push('Eligibility assessments use key "eligibility".');
  if (input.kind === 'FRESHNESS' && input.key !== 'freshness')
    errors.push('Freshness assessments use key "freshness".');

  const unknown = input.state === 'UNKNOWN';
  const hasAmount = input.amount !== undefined && input.amount !== null;
  if (input.kind === 'COST') {
    if (unknown && hasAmount)
      errors.push('An UNKNOWN cost carries no amount — unknown is null, never zero. Remove the amount or record a sourced state.');
    if (!unknown) {
      if (!hasAmount || typeof input.amount !== 'number' || !Number.isFinite(input.amount))
        errors.push('A KNOWN/ESTIMATED cost needs a finite recorded amount.');
      else if (input.amount < 0) errors.push('A cost amount cannot be negative.');
      if (!input.currency?.trim()) errors.push('A KNOWN/ESTIMATED cost needs its currency — amounts are never assumed to be USD.');
    }
  } else if (hasAmount) {
    errors.push('Only cost assessments carry an amount.');
  }
  if (!unknown && !input.source?.trim())
    errors.push('Source is required for any non-UNKNOWN assessment — provenance before conclusions.');
  if (input.kind === 'RISK' && !unknown && !input.note?.trim())
    errors.push('A PRESENT/ABSENT risk dimension needs its note — dimensions with notes, never bare labels.');
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    errors: [],
    record: {
      id: `assess-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      opportunityId: input.opportunityId.trim(),
      kind: input.kind,
      key: input.key,
      state: input.state,
      amount: input.kind === 'COST' && !unknown ? (input.amount as number) : null,
      currency: input.kind === 'COST' && !unknown ? (input.currency as string).trim().toUpperCase() : null,
      note: input.note?.trim() ?? '',
      source: input.source?.trim() ?? '',
      recordedAt: now.toISOString(),
      recordedBy: 'owner',
      truthState: 'UNVERIFIED',
    },
  };
}

/* ---------------- ledger (append-only, web-guarded) ---------------- */

function isStoredAssessment(v: unknown): v is OpportunityAssessment {
  if (!v || typeof v !== 'object') return false;
  const r = v as OpportunityAssessment;
  // Re-validate on load: a hand-edited store cannot smuggle a
  // score field, an EXECUTED state or a zeroed UNKNOWN cost in.
  return validateAssessmentInput({ ...r }).ok;
}

export function loadAssessments(): OpportunityAssessment[] {
  try {
    const raw = localStorage.getItem(ASSESSMENT_STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredAssessment).slice(0, MAX_ASSESSMENTS);
  } catch { return []; }
}

export function recordAssessment(
  input: AssessmentInput,
): { ok: boolean; errors: string[]; records: OpportunityAssessment[] } {
  const v = validateAssessmentInput(input);
  const existing = loadAssessments();
  if (!v.ok || !v.record) return { ok: false, errors: v.errors, records: existing };
  const records = [v.record, ...existing].slice(0, MAX_ASSESSMENTS);
  try { localStorage.setItem(ASSESSMENT_STORE_KEY, JSON.stringify(records)); } catch { /* in-memory */ }
  return { ok: true, errors: [], records };
}

/** Latest assessment per kind+key for one opportunity.
 *  The ledger is newest-first; history stays in the ledger. */
export function latestAssessments(
  assessments: OpportunityAssessment[],
  opportunityId: string,
): Map<string, OpportunityAssessment> {
  const out = new Map<string, OpportunityAssessment>();
  for (const a of assessments) {
    if (a.opportunityId !== opportunityId) continue;
    const k = `${a.kind}:${a.key}`;
    if (!out.has(k)) out.set(k, a);
  }
  return out;
}

/* ---------------- readiness gates (no score, ever) ---------------- */

export interface ReadinessGate {
  id: 'eligibility' | 'costs' | 'risk' | 'freshness' | 'simulation' | 'pipeline';
  label: string;
  state: 'RECORDED' | 'UNKNOWN' | 'BLOCKED' | 'NOT_RECORDED';
  detail: string;
}

export interface OpportunityReadiness {
  opportunityId: string;
  pipelineState: string;
  gates: ReadinessGate[];
  /** Named blockers, in gate order. Empty only when every gate
   *  is recorded and nothing blocks — still not authorization. */
  blockers: string[];
  readyToPrepare: boolean;
  costsRecorded: number;
  costsTotal: number;
  unknownCostKinds: string[];
  estimatedCostKinds: string[];
  riskAssessed: number;
  riskTotal: number;
  presentRiskDimensions: string[];
  unknownRiskDimensions: string[];
  eligibility: EligibilityState;
  freshness: FreshnessState;
}

export function deriveReadiness(
  opportunityId: string,
  pipelineState: string,
  assessments: OpportunityAssessment[],
  opts: { simulationRecorded?: boolean } = {},
): OpportunityReadiness {
  const latest = latestAssessments(assessments, opportunityId);
  const get = (kind: AssessmentKind, key: string) => latest.get(`${kind}:${key}`);

  const eligibility = (get('ELIGIBILITY', 'eligibility')?.state ?? 'UNKNOWN') as EligibilityState;
  const freshness = (get('FRESHNESS', 'freshness')?.state ?? 'UNKNOWN') as FreshnessState;

  const unknownCostKinds: string[] = [];
  const estimatedCostKinds: string[] = [];
  let costsRecorded = 0;
  for (const c of COST_KINDS) {
    const a = get('COST', c.kind);
    if (!a || a.state === 'UNKNOWN') unknownCostKinds.push(c.kind);
    else {
      costsRecorded += 1;
      if (a.state === 'ESTIMATED') estimatedCostKinds.push(c.kind);
    }
  }

  const presentRiskDimensions: string[] = [];
  const unknownRiskDimensions: string[] = [];
  let riskAssessed = 0;
  for (const d of RISK_DIMENSIONS) {
    const a = get('RISK', d);
    if (!a || a.state === 'UNKNOWN') unknownRiskDimensions.push(d);
    else {
      riskAssessed += 1;
      if (a.state === 'PRESENT') presentRiskDimensions.push(d);
    }
  }

  const gates: ReadinessGate[] = [
    {
      id: 'eligibility', label: 'Eligibility',
      state: eligibility === 'UNKNOWN' ? 'UNKNOWN' : eligibility === 'NOT_ELIGIBLE' ? 'BLOCKED' : 'RECORDED',
      detail: eligibility === 'UNKNOWN'
        ? 'UNKNOWN — no eligibility check recorded; never inferred from pipeline state.'
        : `${eligibility} — as recorded by the owner (UNVERIFIED).`,
    },
    {
      id: 'costs', label: 'Costs',
      state: unknownCostKinds.length === 0 ? 'RECORDED' : 'UNKNOWN',
      detail: `${costsRecorded}/${COST_KINDS.length} cost kinds recorded` +
        (estimatedCostKinds.length ? ` (${estimatedCostKinds.length} ESTIMATED)` : '') +
        (unknownCostKinds.length
          ? `; UNKNOWN (null, never zero): ${unknownCostKinds.join(', ')}.`
          : '; no UNKNOWN kinds.'),
    },
    {
      id: 'risk', label: 'Risk dimensions',
      state: unknownRiskDimensions.length === 0 ? 'RECORDED' : 'UNKNOWN',
      detail: `${riskAssessed}/${RISK_DIMENSIONS.length} dimensions assessed` +
        (presentRiskDimensions.length ? `; PRESENT: ${presentRiskDimensions.join(', ')}` : '') +
        (unknownRiskDimensions.length
          ? `; UNKNOWN (not "low"): ${unknownRiskDimensions.join(', ')}.`
          : '; no UNKNOWN dimensions. No score is computed from dimensions.'),
    },
    {
      id: 'freshness', label: 'Freshness',
      state: freshness === 'UNKNOWN' ? 'UNKNOWN' : freshness === 'STALE' ? 'BLOCKED' : 'RECORDED',
      detail: freshness === 'UNKNOWN'
        ? 'UNKNOWN — no freshness check recorded.'
        : `${freshness} — as recorded by the owner (UNVERIFIED).`,
    },
    {
      id: 'simulation', label: 'Simulation',
      state: opts.simulationRecorded ? 'RECORDED' : 'NOT_RECORDED',
      detail: opts.simulationRecorded
        ? 'A simulation is recorded for this opportunity (SIMULATION_ONLY).'
        : 'No simulation recorded — SIMULATED is reached only by running one.',
    },
    {
      id: 'pipeline', label: 'Pipeline',
      state: pipelineState === 'EXECUTED' ? 'BLOCKED' : 'RECORDED',
      detail: pipelineState === 'PREPARED'
        ? 'PREPARED — terminal. Preparation is not authorization and not execution.'
        : pipelineState === 'EXECUTED'
          ? 'EXECUTED is not a canonical state — recorded as-is, never honoured; the pipeline ends at PREPARED.'
          : `Recorded state ${pipelineState}; terminal state is PREPARED, never EXECUTED.`,
    },
  ];

  const blockers: string[] = [];
  if (eligibility === 'UNKNOWN') blockers.push('Eligibility UNKNOWN — record an eligibility check with its source.');
  if (eligibility === 'NOT_ELIGIBLE') blockers.push('Recorded NOT_ELIGIBLE — blocked until a newer sourced check says otherwise.');
  if (unknownCostKinds.length) blockers.push(`${unknownCostKinds.length} cost kind(s) UNKNOWN — expected net stays null, never zero.`);
  if (unknownRiskDimensions.length) blockers.push(`${unknownRiskDimensions.length} risk dimension(s) UNKNOWN — assess with notes, or leave honestly unknown.`);
  if (freshness === 'UNKNOWN') blockers.push('Freshness UNKNOWN — record a freshness check with its source.');
  if (freshness === 'STALE') blockers.push('Recorded STALE — re-check the source before preparing.');
  if (!opts.simulationRecorded) blockers.push('No simulation recorded.');
  if (pipelineState === 'EXECUTED') blockers.push('Non-canonical EXECUTED state on the record — reconcile the record; nothing executes here.');

  return {
    opportunityId,
    pipelineState,
    gates,
    blockers,
    // Ready to be PREPARED only: every gate recorded, nothing
    // blocked, and the record not already terminal. This is a
    // checklist result, not a recommendation and not execution.
    readyToPrepare: blockers.length === 0 && pipelineState !== 'PREPARED',
    costsRecorded,
    costsTotal: COST_KINDS.length,
    unknownCostKinds,
    estimatedCostKinds,
    riskAssessed,
    riskTotal: RISK_DIMENSIONS.length,
    presentRiskDimensions,
    unknownRiskDimensions,
    eligibility,
    freshness,
  };
}

/** Expected net from a SOURCED gross plus recorded costs.
 *  Null (UNKNOWN) while the gross is missing/unsourced, any cost
 *  kind is UNKNOWN, or currencies differ. Never zero-filled. */
export function expectedNetOf(
  gross: { amount: number; currency: string; source: string } | null,
  opportunityId: string,
  assessments: OpportunityAssessment[],
): { state: 'UNKNOWN' | 'ESTIMATED' | 'KNOWN'; amount: number | null; currency: string | null; detail: string } {
  if (!gross || !Number.isFinite(gross.amount) || !gross.currency?.trim() || !gross.source?.trim())
    return { state: 'UNKNOWN', amount: null, currency: null, detail: 'Gross UNKNOWN or unsourced — expected net is null, never zero.' };
  const latest = latestAssessments(assessments, opportunityId);
  const currency = gross.currency.trim().toUpperCase();
  let total = 0;
  let estimated = false;
  for (const c of COST_KINDS) {
    const a = latest.get(`COST:${c.kind}`);
    if (!a || a.state === 'UNKNOWN' || a.amount === null)
      return { state: 'UNKNOWN', amount: null, currency, detail: `Cost kind ${c.kind} is UNKNOWN — expected net is null while any required cost is unknown.` };
    if (a.currency !== currency)
      return { state: 'UNKNOWN', amount: null, currency, detail: `Cost kind ${c.kind} is recorded in ${a.currency}, gross in ${currency} — no conversion is invented; expected net is null.` };
    total += a.amount;
    if (a.state === 'ESTIMATED') estimated = true;
  }
  return {
    state: estimated ? 'ESTIMATED' : 'KNOWN',
    amount: gross.amount - total,
    currency,
    detail: estimated
      ? 'Sourced gross minus recorded costs; at least one cost is ESTIMATED, so the net is ESTIMATED.'
      : 'Sourced gross minus recorded KNOWN costs.',
  };
}

/* ---------------- Earnings review queue (recorded-only) ---------------- */

export interface EarningsReviewItem {
  id: string;
  category: string;
  title: string;
  reasons: string[];
}

export interface EarningsReview {
  totalRecords: number;
  totalPins: number;
  pinEligibleNoLocation: number;
  neverLaneRecords: number;
  staleRecords: number;
  unknownAgeRecords: number;
  duplicateGroups: { key: string; ids: string[] }[];
  sources: { source: string; count: number }[];
  queue: EarningsReviewItem[];
}

const normKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function deriveEarningsReview(
  records: EarningsOpportunity[],
  nowMs = Date.now(),
): EarningsReview {
  const groups = new Map<string, string[]>();
  for (const r of records) {
    const k = `${normKey(r.category)}|${normKey(r.title)}|${normKey(r.source)}`;
    groups.set(k, [...(groups.get(k) ?? []), r.id]);
  }
  const duplicateGroups = [...groups.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([key, ids]) => ({ key, ids }));
  const dupIds = new Set(duplicateGroups.flatMap((g) => g.ids));

  const sourceCounts = new Map<string, number>();
  for (const r of records) sourceCounts.set(r.source, (sourceCounts.get(r.source) ?? 0) + 1);

  let totalPins = 0;
  let pinEligibleNoLocation = 0;
  let neverLaneRecords = 0;
  let staleRecords = 0;
  let unknownAgeRecords = 0;
  const queue: EarningsReviewItem[] = [];

  for (const r of records) {
    const reasons: string[] = [];
    const rule = earningsLocationFor(r.category);
    if (pinForRecord(r)) totalPins += 1;
    else if (rule !== 'NEVER') {
      pinEligibleNoLocation += 1;
      reasons.push('Pin-eligible lane (D4) but no real location recorded — no pin until discovery records one.');
    }
    if (rule === 'NEVER') neverLaneRecords += 1;
    const recordedMs = Date.parse(r.recordedAt);
    if (!Number.isFinite(recordedMs)) {
      unknownAgeRecords += 1;
      reasons.push('Recorded date unreadable — age UNKNOWN, queued for owner review.');
    } else {
      const ageDays = Math.floor((nowMs - recordedMs) / 86_400_000);
      if (ageDays > EARNINGS_REVIEW_AFTER_DAYS) {
        staleRecords += 1;
        reasons.push(`Recorded ${ageDays} days ago — past the ${EARNINGS_REVIEW_AFTER_DAYS}-day review prompt; re-check the source.`);
      }
    }
    if (dupIds.has(r.id))
      reasons.push('Possible duplicate — same category, title and source as another record; owner decides, nothing auto-merges.');
    if (reasons.length) queue.push({ id: r.id, category: r.category, title: r.title, reasons });
  }

  return {
    totalRecords: records.length,
    totalPins,
    pinEligibleNoLocation,
    neverLaneRecords,
    staleRecords,
    unknownAgeRecords,
    duplicateGroups,
    sources: [...sourceCounts.entries()]
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count || a.source.localeCompare(b.source)),
    queue,
  };
}

/* ---------------- honesty self-check ---------------- */

export function readinessHonestyViolations(): string[] {
  const bad: string[] = [];
  if (RISK_DIMENSIONS.length !== 19) bad.push(`risk-dimensions-${RISK_DIMENSIONS.length}-not-19`);
  const zero = deriveReadiness('none', 'DISCOVERED', []);
  if (zero.readyToPrepare || zero.costsRecorded !== 0 || zero.riskAssessed !== 0)
    bad.push('zero-state-claims-readiness');
  if (zero.unknownCostKinds.length !== COST_KINDS.length || zero.unknownRiskDimensions.length !== 19)
    bad.push('zero-state-hides-unknowns');
  if (expectedNetOf(null, 'none', []).amount !== null) bad.push('expected-net-not-null-without-gross');
  const zeroCost = validateAssessmentInput({
    opportunityId: 'x', kind: 'COST', key: COST_KINDS[0].kind, state: 'UNKNOWN', amount: 0,
  });
  if (zeroCost.ok) bad.push('unknown-cost-zero-accepted');
  const scored = validateAssessmentInput({
    opportunityId: 'x', kind: 'RISK', key: RISK_DIMENSIONS[0], state: 'PRESENT',
    note: 'n', source: 's', score: 42,
  });
  if (scored.ok) bad.push('score-field-accepted');
  const executed = validateAssessmentInput({
    opportunityId: 'x', kind: 'FRESHNESS', key: 'freshness', state: 'EXECUTED', source: 's',
  });
  if (executed.ok) bad.push('executed-state-accepted');
  const review = deriveEarningsReview([], 0);
  if (review.totalRecords !== 0 || review.totalPins !== 0 || review.queue.length !== 0)
    bad.push('earnings-zero-state-not-zero');
  const text = JSON.stringify(zero.gates) + JSON.stringify(zero.blockers);
  if (/guaranteed|win ?rate/i.test(text)) bad.push('forbidden-claim');
  return bad;
}
