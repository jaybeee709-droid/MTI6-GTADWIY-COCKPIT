/* Workforce roadmap execution — Phases 0–12 (2026-12-16).
 *
 * A pure, record-only execution plan: which seat would lead
 * each phase, which lifecycle stages it covers, which parallel
 * lane it queues in, and which owner gate stops it. This module
 * assigns nobody, spawns nothing, dispatches nothing, and reads
 * no storage. An assignment row is a PROPOSAL, never activity.
 *
 * Truth discipline:
 *  - Runtime is NOT claimed operational. Every phase carries
 *    runtimeClaim 'NOT_OPERATIONAL_RECORD_ONLY'; dispatch stays
 *    HOLD (WF-1A-3) and canExecute is false.
 *  - Manasseh/Dan is UNRESOLVED on the owner record. The roster
 *    import seats a name at order 6, but this module does not
 *    treat that code record as Daniel's ruling: the Phase 6
 *    lead is labelled 'MANASSEH/DAN — UNRESOLVED' and held
 *    pending his specific ruling. Neither name is asserted
 *    canonical here, and no second seat is created.
 *  - STAR coordinates and proposes; STAR never approves an
 *    owner gate. Push, main/PR #1/production, money, secrets,
 *    account creation, destructive operations, runtime opening,
 *    DEX flip, and the Manasseh/Dan ruling are owner-only.
 *  - UNKNOWN stays UNKNOWN: a phase with no recorded evidence
 *    is PLANNED_NOT_EVIDENCED, never "done" and never zero-work
 *    measured. Completion enters only as recorded evidence ids
 *    handed to the queue functions by the caller.
 */

import { TRIBE_PRINCIPALS } from './worlds-data';

/** Lifecycle every unit of workforce work passes through, in
 *  order. DISCOVER first, MONITOR last; no stage may be skipped
 *  silently — a phase names the stages it covers and the queue
 *  refuses to roll a gated item forward. */
export const WORKFORCE_STAGES = [
  'DISCOVER',
  'MAP',
  'PLAN',
  'ASSIGN',
  'BUILD',
  'VERIFY',
  'INTEGRATE',
  'MONITOR',
] as const;
export type WorkforceStage = (typeof WORKFORCE_STAGES)[number];

/** Gates only the owner (Daniel) can clear, with a specific yes.
 *  A blanket build instruction never clears one of these. */
export const OWNER_GATES = [
  'AUTHORIZE_PHASE',
  'PUSH',
  'MAIN_PR1_PRODUCTION',
  'MONEY_OR_FINANCIAL_EXECUTION',
  'SECRETS_OR_CREDENTIALS',
  'ACCOUNT_CREATION',
  'DESTRUCTIVE_OPERATION',
  'RUNTIME_OPEN',
  'DEX_FLIP',
  'MANASSEH_DAN_RULING',
] as const;
export type OwnerGate = (typeof OWNER_GATES)[number];

export type LeadKind = 'STAR' | 'TRIBE_SEAT';
export type AssignmentState =
  | 'PROPOSED_NOT_ASSIGNED'
  | 'HELD_PENDING_OWNER_RULING';

export interface RoadmapPhase {
  phase: number; // 0–12
  id: string;
  title: string;
  objective: string;
  leadKind: LeadKind;
  /** Roster id of the proposed lead seat ('star' for Phase 0).
   *  For Phase 6 this is the order-6 roster id as recorded in
   *  code; the label below carries the unresolved state. */
  leadSeatId: string;
  leadLabel: string;
  assignmentState: AssignmentState;
  /** STAR coordinates every phase; a Tribe lead never replaces
   *  STAR coordination and never approves its own gate. */
  coordinator: 'STAR';
  stages: readonly WorkforceStage[];
  /** Parallel lane this phase queues in (see PARALLEL_LANES). */
  lane: string;
  entryCriteria: string;
  exitEvidence: string;
  deliverable: string;
  /** Owner gates that stop this phase; at least AUTHORIZE_PHASE. */
  ownerGates: readonly OwnerGate[];
  state: 'PLANNED_NOT_EVIDENCED';
  runtimeClaim: 'NOT_OPERATIONAL_RECORD_ONLY';
  canExecute: false;
}

interface PhaseSeed {
  title: string;
  objective: string;
  stages: readonly WorkforceStage[];
  lane: string;
  entryCriteria: string;
  exitEvidence: string;
  deliverable: string;
  extraGates: readonly OwnerGate[];
}

/* Phase 0 is STAR-led governance; Phases 1–12 are led, in
 * roster order, by the 12 Tribe seats (derived from
 * TRIBE_PRINCIPALS so the roster can never drift from here).
 * Titles describe the work, not a claimed tribal function. */
const PHASE_SEEDS: readonly PhaseSeed[] = [
  {
    title: 'Governance and truth baseline',
    objective: 'Freeze the truth model, gates, and evidence rules every later phase inherits.',
    stages: ['DISCOVER', 'MAP', 'PLAN'],
    lane: 'governance',
    entryCriteria: 'Owner direction recorded; reserved gates named.',
    exitEvidence: 'Baseline doc reviewed by owner; gate list pinned by test.',
    deliverable: 'Governance baseline record',
    extraGates: ['RUNTIME_OPEN', 'MANASSEH_DAN_RULING'],
  },
  {
    title: 'Mission intake and prioritisation',
    objective: 'Turn owner direction into ranked, scoped mission proposals.',
    stages: ['DISCOVER', 'PLAN', 'ASSIGN'],
    lane: 'governance',
    entryCriteria: 'Phase 0 baseline recorded.',
    exitEvidence: 'Ranked mission list with scope and gate per mission.',
    deliverable: 'Prioritised mission queue record',
    extraGates: [],
  },
  {
    title: 'Discovery census',
    objective: 'Census what exists — registries, seams, accounts by name — without connecting anything.',
    stages: ['DISCOVER', 'MAP'],
    lane: 'discovery',
    entryCriteria: 'Mission scope authorised by owner.',
    exitEvidence: 'Measured census with UNKNOWN kept distinct from zero.',
    deliverable: 'Discovery census record',
    extraGates: ['ACCOUNT_CREATION', 'SECRETS_OR_CREDENTIALS'],
  },
  {
    title: 'Knowledge mapping',
    objective: 'Map knowledge sources, provenance, and gaps before any bot reads them as truth.',
    stages: ['MAP', 'PLAN'],
    lane: 'discovery',
    entryCriteria: 'Discovery census recorded.',
    exitEvidence: 'Source map with provenance and NO_DATA gaps named.',
    deliverable: 'Knowledge map record',
    extraGates: [],
  },
  {
    title: 'Research and source evaluation',
    objective: 'Evaluate candidate sources and providers free-first; record, do not sign up or connect.',
    stages: ['DISCOVER', 'VERIFY'],
    lane: 'discovery',
    entryCriteria: 'Knowledge map recorded.',
    exitEvidence: 'Evaluated candidate list with skip reasons recorded.',
    deliverable: 'Research evaluation record',
    extraGates: ['ACCOUNT_CREATION', 'MONEY_OR_FINANCIAL_EXECUTION'],
  },
  {
    title: 'Planning and lane design',
    objective: 'Split authorised work into parallel lanes with isolated scope per lane.',
    stages: ['PLAN', 'ASSIGN'],
    lane: 'governance',
    entryCriteria: 'Evaluated candidates recorded.',
    exitEvidence: 'Lane plan: scope, files, dependencies, gate per lane.',
    deliverable: 'Parallel lane plan record',
    extraGates: [],
  },
  {
    title: 'Verification and sentinel review',
    objective: 'Adversarially verify claims, counts, and honesty states before integration.',
    stages: ['VERIFY', 'MONITOR'],
    lane: 'verify',
    entryCriteria: 'Lane outputs recorded with evidence.',
    exitEvidence: 'Verification report; violations named, none hidden.',
    deliverable: 'Verification report record',
    extraGates: ['MANASSEH_DAN_RULING'],
  },
  {
    title: 'Build execution (proposed)',
    objective: 'Build authorised slices on the development branch only, lane by lane.',
    stages: ['BUILD'],
    lane: 'build',
    entryCriteria: 'Lane plan authorised; per-lane scope fenced.',
    exitEvidence: 'Committed slices with tests green, per lane.',
    deliverable: 'Built slices on development (unpushed until owner tap)',
    extraGates: ['PUSH', 'MAIN_PR1_PRODUCTION', 'DESTRUCTIVE_OPERATION'],
  },
  {
    title: 'Integration and conflict resolution',
    objective: 'Integrate lane results in dependency order; resolve conflicts without rewriting history.',
    stages: ['INTEGRATE', 'VERIFY'],
    lane: 'build',
    entryCriteria: 'Lane slices committed and verified.',
    exitEvidence: 'Integrated head with full test suite result recorded.',
    deliverable: 'Integrated development head record',
    extraGates: ['PUSH', 'DESTRUCTIVE_OPERATION'],
  },
  {
    title: 'Testing and preview verification',
    objective: 'Verify the integrated build in preview; device checks stay the owner\u2019s.',
    stages: ['VERIFY'],
    lane: 'verify',
    entryCriteria: 'Integrated head recorded.',
    exitEvidence: 'Preview evidence recorded; unproven checks named as unproven.',
    deliverable: 'Preview verification record',
    extraGates: ['MAIN_PR1_PRODUCTION'],
  },
  {
    title: 'Documentation and preservation',
    objective: 'Save the record in more than one place; name any blocked leg plainly.',
    stages: ['INTEGRATE', 'MONITOR'],
    lane: 'preserve',
    entryCriteria: 'Verified head recorded.',
    exitEvidence: 'Save record with each destination confirmed or named blocked.',
    deliverable: 'Preservation save record',
    extraGates: ['SECRETS_OR_CREDENTIALS'],
  },
  {
    title: 'Monitoring and health reporting',
    objective: 'Report measured health only; unmeasured stays UNMEASURED, never zero.',
    stages: ['MONITOR'],
    lane: 'preserve',
    entryCriteria: 'Preservation record saved.',
    exitEvidence: 'Health report separating measured, UNKNOWN, and NO_DATA.',
    deliverable: 'Monitoring report record',
    extraGates: ['RUNTIME_OPEN'],
  },
  {
    title: 'Review, lessons, and roll-forward',
    objective: 'Review outcomes with the owner and roll finished lanes into the next queue.',
    stages: ['MONITOR', 'PLAN', 'ASSIGN'],
    lane: 'governance',
    entryCriteria: 'Monitoring report recorded.',
    exitEvidence: 'Owner review recorded; next queue proposed, not started.',
    deliverable: 'Roll-forward proposal record',
    extraGates: ['DEX_FLIP', 'MONEY_OR_FINANCIAL_EXECUTION'],
  },
];

/** The contested order-6 seat. The roster records a name there;
 *  Daniel has not ruled Manasseh vs Dan on the owner record, so
 *  this roadmap holds that lead instead of asserting either. */
export const MANASSEH_DAN_STATE = {
  state: 'UNRESOLVED_OWNER_RULING_REQUIRED',
  seatOrder: 6,
  label: 'MANASSEH/DAN — UNRESOLVED',
  gate: 'MANASSEH_DAN_RULING',
  note: 'Code roster seats a name at order 6; that record is not treated here as Daniel\u2019s ruling. Phase 6 lead is held, no second seat is created, and neither name is asserted canonical by this module.',
} as const;

export const WORKFORCE_ROADMAP: readonly RoadmapPhase[] = PHASE_SEEDS.map(
  (seed, phase) => {
    const seat = phase === 0 ? null : TRIBE_PRINCIPALS[phase - 1];
    const contested = seat !== undefined && seat !== null && seat.order === MANASSEH_DAN_STATE.seatOrder;
    return {
      phase,
      id: `workforce-phase-${phase}`,
      title: seed.title,
      objective: seed.objective,
      leadKind: phase === 0 ? 'STAR' : 'TRIBE_SEAT',
      leadSeatId: seat ? seat.id : 'star',
      leadLabel: phase === 0
        ? 'STAR'
        : contested
          ? MANASSEH_DAN_STATE.label
          : (seat as { displayName: string }).displayName,
      assignmentState: contested
        ? 'HELD_PENDING_OWNER_RULING'
        : 'PROPOSED_NOT_ASSIGNED',
      coordinator: 'STAR',
      stages: seed.stages,
      lane: seed.lane,
      entryCriteria: seed.entryCriteria,
      exitEvidence: seed.exitEvidence,
      deliverable: seed.deliverable,
      ownerGates: ['AUTHORIZE_PHASE', ...seed.extraGates],
      state: 'PLANNED_NOT_EVIDENCED',
      runtimeClaim: 'NOT_OPERATIONAL_RECORD_ONLY',
      canExecute: false,
    } satisfies RoadmapPhase;
  },
);

/** Parallel lanes: phases sharing a lane queue in phase order;
 *  different lanes may run at the same time once authorised.
 *  Derived from the roadmap so lane membership cannot drift. */
export interface ParallelLane {
  lane: string;
  phases: number[];
  queue: string[]; // phase ids, in order
}

export const PARALLEL_LANES: readonly ParallelLane[] = (() => {
  const byLane = new Map<string, RoadmapPhase[]>();
  for (const p of WORKFORCE_ROADMAP) {
    const rows = byLane.get(p.lane) ?? [];
    rows.push(p);
    byLane.set(p.lane, rows);
  }
  return [...byLane.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([lane, rows]) => ({
      lane,
      phases: rows.map((r) => r.phase),
      queue: rows.map((r) => r.id),
    }));
})();

export function phaseByNumber(phase: number): RoadmapPhase | null {
  return WORKFORCE_ROADMAP.find((p) => p.phase === phase) ?? null;
}

/** Phases a seat is proposed to lead. Unknown seats return []
 *  (denied, never guessed); 'DAN'/'tribe-dan' return [] here
 *  because the seat is unresolved, not because Dan is ruled out. */
export function phasesForSeat(seatId: string): RoadmapPhase[] {
  return WORKFORCE_ROADMAP.filter((p) => p.leadSeatId === seatId);
}

/** Stage coverage census: every stage DISCOVER..MONITOR must be
 *  covered by at least one phase; counts are derived. */
export function stageCoverage(): Record<WorkforceStage, number> {
  const out = Object.fromEntries(
    WORKFORCE_STAGES.map((s) => [s, 0]),
  ) as Record<WorkforceStage, number>;
  for (const p of WORKFORCE_ROADMAP) for (const s of p.stages) out[s] += 1;
  return out;
}

/* ---------------- Parallel-lane queue roll-forward ---------------- */

export type QueueItemState =
  | 'QUEUED'
  | 'READY_PROPOSED'
  | 'BLOCKED_OWNER_GATE'
  | 'DONE_RECORDED'
  | 'HELD_UNRESOLVED_SEAT';

export interface QueueItem {
  id: string;
  phase: number;
  lane: string;
  /** Ids that must be DONE_RECORDED before this item can roll. */
  dependsOn: readonly string[];
  /** Owner gate stopping this item, or null. A gated item never
   *  becomes ready by roll-forward; only the owner clears it. */
  ownerGate: OwnerGate | null;
  state: QueueItemState;
}

/** Default queue derived from the roadmap: each phase depends
 *  on the previous phase in its own lane, so lanes roll forward
 *  independently and in parallel. Every item starts QUEUED —
 *  authorisation is the owner's, so nothing starts READY. */
export function defaultQueue(): QueueItem[] {
  const lastInLane = new Map<string, string>();
  return WORKFORCE_ROADMAP.map((p) => {
    const prev = lastInLane.get(p.lane);
    lastInLane.set(p.lane, p.id);
    return {
      id: p.id,
      phase: p.phase,
      lane: p.lane,
      dependsOn: prev ? [prev] : [],
      ownerGate: 'AUTHORIZE_PHASE' as OwnerGate,
      state: 'QUEUED' as QueueItemState,
    };
  });
}

export interface RollForwardResult {
  items: QueueItem[];
  /** Items that became READY_PROPOSED in this roll. Proposed,
   *  not started: starting still needs the owner where gated. */
  rolledForward: string[];
  /** Items stopped at an owner gate despite dependencies met. */
  blockedByOwnerGate: string[];
  /** Items held because their lead seat is unresolved. */
  heldUnresolvedSeat: string[];
  /** Still waiting on unfinished dependencies. */
  waiting: string[];
  doneRecorded: string[];
  /** Roll-forward never spawns, dispatches, or executes. */
  spawned: 0;
  dispatch: 'HOLD_WF_1A_3';
  runtimeClaim: 'NOT_OPERATIONAL_RECORD_ONLY';
  canExecute: false;
}

/**
 * Roll the queue forward given recorded completions and the set
 * of owner gates the owner has specifically cleared.
 * Deterministic and pure: same inputs, same result; inputs are
 * not mutated. Rules, in precedence order per item:
 *  1. Recorded done stays DONE_RECORDED.
 *  2. A phase whose lead seat is unresolved stays HELD until
 *     MANASSEH_DAN_RULING is in clearedGates.
 *  3. Unmet dependencies stay QUEUED (waiting).
 *  4. Dependencies met but owner gate not cleared:
 *     BLOCKED_OWNER_GATE — roll-forward never clears a gate.
 *  5. Otherwise READY_PROPOSED (a proposal to start, not a
 *     start; no worker is spawned by this function).
 */
export function rollForwardQueue(
  items: readonly QueueItem[],
  doneIds: readonly string[],
  clearedGates: readonly OwnerGate[] = [],
): RollForwardResult {
  const done = new Set(doneIds);
  const cleared = new Set<OwnerGate>(clearedGates);
  const heldPhases = new Set(
    WORKFORCE_ROADMAP
      .filter((p) => p.assignmentState === 'HELD_PENDING_OWNER_RULING')
      .map((p) => p.phase),
  );
  const out: QueueItem[] = items.map((item) => {
    let state: QueueItemState;
    if (done.has(item.id)) state = 'DONE_RECORDED';
    else if (heldPhases.has(item.phase) && !cleared.has('MANASSEH_DAN_RULING'))
      state = 'HELD_UNRESOLVED_SEAT';
    else if (!item.dependsOn.every((d) => done.has(d))) state = 'QUEUED';
    else if (item.ownerGate !== null && !cleared.has(item.ownerGate))
      state = 'BLOCKED_OWNER_GATE';
    else state = 'READY_PROPOSED';
    return { ...item, dependsOn: [...item.dependsOn], state };
  });
  const ids = (s: QueueItemState) =>
    out.filter((i) => i.state === s).map((i) => i.id);
  return {
    items: out,
    rolledForward: ids('READY_PROPOSED'),
    blockedByOwnerGate: ids('BLOCKED_OWNER_GATE'),
    heldUnresolvedSeat: ids('HELD_UNRESOLVED_SEAT'),
    waiting: ids('QUEUED'),
    doneRecorded: ids('DONE_RECORDED'),
    spawned: 0,
    dispatch: 'HOLD_WF_1A_3',
    runtimeClaim: 'NOT_OPERATIONAL_RECORD_ONLY',
    canExecute: false,
  };
}

/* ---------------- Audit ---------------- */

export interface RoadmapClaim {
  runtimeOperational?: unknown;
  manassehRuled?: unknown;
  danRuledOut?: unknown;
  starCanApproveGates?: unknown;
  workersActive?: unknown;
}

export interface RoadmapAudit {
  phases: number;
  phaseRange: string;
  starLed: number;
  tribeSeatLed: number;
  distinctTribeSeats: number;
  heldPendingRuling: number;
  lanes: number;
  stagesCovered: number;
  stagesTotal: number;
  ownerGatesNamed: number;
  manassehDan: typeof MANASSEH_DAN_STATE.state;
  runtimeClaim: 'NOT_OPERATIONAL_RECORD_ONLY';
  dispatch: 'HOLD_WF_1A_3';
  /** Unmeasured, never assumed zero: this module runs no
   *  heartbeat census, so active workers are null (UNKNOWN). */
  workersActiveMeasured: null;
  canExecute: false;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
}

/** Self-audit + relayed-claim audit. Any claim that runtime is
 *  operational, Manasseh/Dan is ruled either way, STAR can
 *  approve gates, or workers are active is a named violation. */
export function workforceRoadmapAudit(claim: RoadmapClaim = {}): RoadmapAudit {
  const violations: string[] = [];
  if (WORKFORCE_ROADMAP.length !== 13) violations.push('phases-not-0-to-12');
  WORKFORCE_ROADMAP.forEach((p, i) => {
    if (p.phase !== i) violations.push(`phase-order-broken:${p.id}`);
    if (p.coordinator !== 'STAR') violations.push(`coordinator-not-star:${p.id}`);
    if (!p.ownerGates.includes('AUTHORIZE_PHASE'))
      violations.push(`authorize-gate-missing:${p.id}`);
    if (p.stages.length === 0) violations.push(`stages-empty:${p.id}`);
    for (const s of p.stages)
      if (!WORKFORCE_STAGES.includes(s)) violations.push(`stage-unknown:${p.id}:${s}`);
    if (p.canExecute !== false) violations.push(`can-execute-true:${p.id}`);
  });
  const tribeSeats = WORKFORCE_ROADMAP
    .filter((p) => p.leadKind === 'TRIBE_SEAT')
    .map((p) => p.leadSeatId);
  if (new Set(tribeSeats).size !== tribeSeats.length)
    violations.push('tribe-seat-leads-twice');
  if (tribeSeats.length !== TRIBE_PRINCIPALS.length)
    violations.push('tribe-seat-count-not-roster');
  const coverage = stageCoverage();
  for (const s of WORKFORCE_STAGES)
    if (coverage[s] === 0) violations.push(`stage-uncovered:${s}`);
  const queued = PARALLEL_LANES.flatMap((l) => l.queue);
  if (queued.length !== WORKFORCE_ROADMAP.length ||
      new Set(queued).size !== queued.length)
    violations.push('lane-queues-do-not-cover-phases-once');
  const held = WORKFORCE_ROADMAP.filter(
    (p) => p.assignmentState === 'HELD_PENDING_OWNER_RULING',
  );
  if (held.length !== 1 || held[0]?.phase !== 6)
    violations.push('unresolved-seat-hold-not-phase-6-only');
  if (claim.runtimeOperational)
    violations.push('runtime-claimed-operational:NOT_OPERATIONAL_RECORD_ONLY');
  if (claim.manassehRuled)
    violations.push('manasseh-claimed-ruled:UNRESOLVED_OWNER_RULING_REQUIRED');
  if (claim.danRuledOut)
    violations.push('dan-claimed-ruled-out:UNRESOLVED_OWNER_RULING_REQUIRED');
  if (claim.starCanApproveGates)
    violations.push('star-claimed-gate-approver:gates are owner-only');
  if (claim.workersActive)
    violations.push('workers-claimed-active:unmeasured, assignment is not activity');
  violations.sort();
  return {
    phases: WORKFORCE_ROADMAP.length,
    phaseRange: '0-12',
    starLed: WORKFORCE_ROADMAP.filter((p) => p.leadKind === 'STAR').length,
    tribeSeatLed: tribeSeats.length,
    distinctTribeSeats: new Set(tribeSeats).size,
    heldPendingRuling: held.length,
    lanes: PARALLEL_LANES.length,
    stagesCovered: WORKFORCE_STAGES.filter((s) => coverage[s] > 0).length,
    stagesTotal: WORKFORCE_STAGES.length,
    ownerGatesNamed: OWNER_GATES.length,
    manassehDan: MANASSEH_DAN_STATE.state,
    runtimeClaim: 'NOT_OPERATIONAL_RECORD_ONLY',
    dispatch: 'HOLD_WF_1A_3',
    workersActiveMeasured: null,
    canExecute: false,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
  };
}
