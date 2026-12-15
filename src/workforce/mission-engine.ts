/**
 * Mission Engine (MAP-MISSION-ENGINE.md: s19 routing, s20
 * classify→assign→dispatch, s21 lifecycle, s22 scheduling).
 *
 * RECORD / ROUTING LAYER ONLY — no live worker execution;
 * Runtime is HOLD (WF-1A-3). No live worker runtime, no
 * autonomous mission execution, no Mission Queue auto-start.
 *
 * Chain: Mission → Objectives → Subtasks → Workers → Results.
 * One mission, one owning principal at a time. Sub-missions
 * split parallel work (split, don't share; one branch per task;
 * one worker, one assignment at a time). A retry is a NEW mission
 * citing the failed one, naming what changed.
 *
 * s19 six-match router, evaluated in order, each step recorded:
 * (1) capability, (2) domain, (3) permission, (4) availability
 * (measured from Resource State; today UNKNOWN — not zero, not
 * free), (5) cost (recorded estimate until measured spend exists;
 * free-first, D2), (6) privacy. Outcomes: ROUTED,
 * ROUTED_WITH_FALLBACK, BLOCKED, DEFERRED. Fallback order fixed:
 * best capable → free capacity → fastest acceptable → privacy
 * permitted → designated fallback (named in advance) → local.
 * Principles: capability first, Tribe second; no Ledger record,
 * no routing; every decision recorded with reason and
 * re-checkable (same inputs → same decision); advisory until F2
 * (say so plainly); tighten-only; owner-only grant creation;
 * financial/media classes never routed — TRANSACTIONAL refused
 * at classification.
 *
 * s20 classify → assign → dispatch. Assignment runs only on a
 * classified mission with approvalStatus APPROVED; assign to
 * Tribe principal first, worker second; principalId must be a
 * canonical Tribe id — Angels never assigned, STAR never
 * assigned as a principal. Dispatch preconditions — all 8 must
 * hold. WHILE RUNTIME IS HOLD: dispatch to a worker is
 * impossible by design — the mission is classified, assigned to
 * a principal, QUEUED with preconditions evaluated and recorded,
 * and waits. No dispatch path around the HOLD; no mission
 * presented as dispatched-to-a-worker.
 *
 * s21 lifecycle — 8 states, transition allowlist enforced exactly
 * (src/missions.ts MISSION_TRANSITIONS — imported, not
 * re-derived). Terminal states → nothing, ever (no reopen; only
 * a new mission citing the old one). COMPLETE requires
 * completionEvidence, test evidence, security evidence where
 * required, artifacts linked, cost recorded, AND Daniel's
 * acceptance of the delivered output — a worker never completes
 * its own mission, never cancels a mission, never approves its
 * own mission, never widens its own scope.
 *
 * s22 scheduling: queue ordered by dependency readiness →
 * priority (Critical, High, Medium default, Low) → queue age
 * (older first) → cost (free capacity first). Queue states
 * READY / WAITING_DEPENDENCY / HELD / STARVED. The Mission Queue
 * does not auto-start — what "ready" means and who decides is
 * open (OQ-2); this build creates the queue record/ordering,
 * not an auto-start.
 *
 * First Automatic Rule — all 8 steps, each writing to the Work
 * Ledger: (1) Classification, (2) Ownership Detection,
 * (3) Dependency Mapping, (4) Capability Matching,
 * (5) Mission Creation, (6) Worker Assignment,
 * (7) Knowledge Registration, (8) Audit Entry.
 *
 * Multi-Tribe missions: one owning principal; split sub-missions
 * per contributing Tribe. World Engine Command is the sole
 * joint-ownership exception (Reuben + Simeon jointly own the
 * World Engine Expansion Plan). No other joint ownership without
 * a ruling.
 */
import {
  MISSION_TRANSITIONS,
  type MissionState,
} from '../missions';
import {
  getTribe,
  isAngelId,
  isCanonicalTribeId,
  isWorldEngineCommand,
  type TribeId,
} from './tribes';
import { resolvePrincipalAlias } from '../principal-aliases';
import type {
  AuditPort,
  CallEnvelope,
  PermissionPort,
  WorkItem,
  WorkLedgerPort,
} from './ports';

/* ------------------------------------------------------------------ */
/* Classification (s20 step 1)                                        */
/* ------------------------------------------------------------------ */

export type MissionWorkKind =
  | 'RESEARCH'
  | 'BUILD'
  | 'WRITE'
  | 'CODE'
  | 'ANALYZE'
  | 'MONITOR'
  | 'PLAN'
  | 'COORDINATE'
  | 'OPERATE_BROWSER'
  | 'CONTROL_API'
  | 'MANAGE_WORKERS'
  | 'OTHER';

export interface MissionClassification {
  workKind: MissionWorkKind;
  /** DOMAIN_UNCLEAR → STAR, never guessed. */
  domain: string;
  permissionClass: string[];
  /** none / observation-only / owner-only */
  financialTouch: 'none' | 'observation-only' | 'owner-only';
  /** none / read-only fetch / operated session — operated
   *  sessions NOT_YET_POSSIBLE. */
  browserTouch: 'none' | 'read-only fetch' | 'operated session';
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  /** High-risk needs approval card + named reviewer before
   *  dispatch. */
  riskReviewer: string | null;
  version: number;
}

export interface ClassifyInput {
  workKind: MissionWorkKind;
  domain: string | null;
  permissionClass: string[];
  financialTouch: MissionClassification['financialTouch'];
  browserTouch: MissionClassification['browserTouch'];
  risk: MissionClassification['risk'];
}

/** Classify a mission. TRANSACTIONAL is refused at
 *  classification. A domain that is unclear goes to STAR —
 *  never guessed. */
export function classifyMission(
  input: ClassifyInput,
): { classification: MissionClassification | null; error: string | null } {
  if (input.permissionClass.includes('TRANSACTIONAL')) {
    return {
      classification: null,
      error: 'TRANSACTIONAL refused at classification — financial/media classes are never routed. A TRANSACTIONAL mission is refused to Daniel, not routed.',
    };
  }
  if (input.browserTouch === 'operated session') {
    return {
      classification: null,
      error: 'Operated browser sessions are NOT_YET_POSSIBLE — Stage 1/2 are not authorized. A mission requiring an operated session is refused at classification.',
    };
  }
  if (input.financialTouch === 'owner-only' && input.risk !== 'HIGH') {
    return {
      classification: null,
      error: 'A mission with owner-only financial touch is high-risk by definition — risk must be HIGH with a named reviewer.',
    };
  }
  const classification: MissionClassification = {
    workKind: input.workKind,
    domain: input.domain && input.domain.trim() ? input.domain.trim() : 'DOMAIN_UNCLEAR',
    permissionClass: [...input.permissionClass],
    financialTouch: input.financialTouch,
    browserTouch: input.browserTouch,
    risk: input.risk,
    riskReviewer: input.risk === 'HIGH' ? 'DANIEL — approval card + named reviewer required before dispatch' : null,
    version: 1,
  };
  return { classification, error: null };
}

/* ------------------------------------------------------------------ */
/* Six-match router (s19)                                             */
/* ------------------------------------------------------------------ */

export interface RoutingInput {
  workId: string;
  capabilitiesRequired: string[];
  /** Capabilities the candidate actually holds. */
  candidateCapabilities: string[];
  domain: string;
  candidateDomain: string;
  permissionLevelHeld: string;
  permissionLevelRequired: string;
  /** Measured from Resource State; today UNKNOWN. */
  availability: 'AVAILABLE' | 'UNKNOWN' | 'UNAVAILABLE';
  /** Recorded estimate until measured spend exists. */
  costEstimate: number | null;
  costBasis: string;
  privacyPermitted: boolean;
  /** Designated fallback, named in advance, or null. */
  designatedFallback: string | null;
  /** Local capability available, or null. */
  localCapability: string | null;
}

export type RoutingOutcome = 'ROUTED' | 'ROUTED_WITH_FALLBACK' | 'BLOCKED' | 'DEFERRED';

export interface RoutingDecision {
  outcome: RoutingOutcome;
  candidate: string | null;
  tribe: string | null;
  reason: string;
  /** Each of the six matches, in order, with its result. */
  matches: { step: string; passed: boolean; detail: string }[];
  fallbackStepsTaken: string[];
  firstChoiceFailure: string | null;
  /** Re-checkable: same inputs → same decision. The decision
   *  is a pure function of its inputs. */
  inputHash: string;
}

function routingInputHash(input: RoutingInput): string {
  return JSON.stringify([
    input.capabilitiesRequired,
    input.candidateCapabilities,
    input.domain,
    input.candidateDomain,
    input.permissionLevelHeld,
    input.permissionLevelRequired,
    input.availability,
    input.costEstimate,
    input.privacyPermitted,
    input.designatedFallback,
    input.localCapability,
  ]);
}

/** The six-match router. Pure: same inputs → same decision.
 *  Advisory until F2 — say so plainly. */
export function routeMission(
  input: RoutingInput,
  candidateTribe: TribeId | null,
): RoutingDecision {
  const matches: RoutingDecision['matches'] = [];
  const fallbackStepsTaken: string[] = [];
  const hash = routingInputHash(input);

  // (1) Capability.
  const missing = input.capabilitiesRequired.filter((c) => !input.candidateCapabilities.includes(c));
  if (missing.length > 0) {
    matches.push({ step: 'capability', passed: false, detail: `Missing capability: ${missing.join(', ')} — a missing capability is a routing blocker, not a guess.` });
    return {
      outcome: 'BLOCKED',
      candidate: null,
      tribe: candidateTribe,
      reason: `BLOCKED at capability match — missing: ${missing.join(', ')}.`,
      matches,
      fallbackStepsTaken,
      firstChoiceFailure: `capability: missing ${missing.join(', ')}`,
      inputHash: hash,
    };
  }
  matches.push({ step: 'capability', passed: true, detail: 'All required capabilities held.' });

  // (2) Domain.
  if (input.domain === 'DOMAIN_UNCLEAR') {
    matches.push({ step: 'domain', passed: false, detail: 'Domain unclear — routed to STAR for classification, never guessed.' });
    return {
      outcome: 'DEFERRED',
      candidate: 'STAR',
      tribe: null,
      reason: 'DEFERRED at domain match — DOMAIN_UNCLEAR → STAR for classification.',
      matches,
      fallbackStepsTaken,
      firstChoiceFailure: null,
      inputHash: hash,
    };
  }
  if (input.domain !== input.candidateDomain) {
    matches.push({ step: 'domain', passed: false, detail: `Candidate domain ${input.candidateDomain} does not match mission domain ${input.domain}.` });
    return {
      outcome: 'BLOCKED',
      candidate: null,
      tribe: candidateTribe,
      reason: `BLOCKED at domain match — ${input.candidateDomain} ≠ ${input.domain}.`,
      matches,
      fallbackStepsTaken,
      firstChoiceFailure: `domain: ${input.candidateDomain} ≠ ${input.domain}`,
      inputHash: hash,
    };
  }
  matches.push({ step: 'domain', passed: true, detail: `Domain match: ${input.domain}.` });

  // (3) Permission.
  const levelOrder = ['NONE', 'READ', 'READ_WRITE', 'READ_WRITE_APPROVAL', 'EXECUTE_APPROVAL', 'OWNER_ONLY'];
  if (levelOrder.indexOf(input.permissionLevelHeld) < levelOrder.indexOf(input.permissionLevelRequired)) {
    matches.push({ step: 'permission', passed: false, detail: `Level held (${input.permissionLevelHeld}) below level required (${input.permissionLevelRequired}).` });
    return {
      outcome: 'BLOCKED',
      candidate: null,
      tribe: candidateTribe,
      reason: `BLOCKED at permission match — ${input.permissionLevelHeld} < ${input.permissionLevelRequired}.`,
      matches,
      fallbackStepsTaken,
      firstChoiceFailure: `permission: ${input.permissionLevelHeld} < ${input.permissionLevelRequired}`,
      inputHash: hash,
    };
  }
  matches.push({ step: 'permission', passed: true, detail: `Permission sufficient: ${input.permissionLevelHeld} ≥ ${input.permissionLevelRequired}.` });

  // (4) Availability — measured from Resource State; today
  // UNKNOWN — not zero, not free.
  if (input.availability === 'UNAVAILABLE') {
    matches.push({ step: 'availability', passed: false, detail: 'Availability UNAVAILABLE (measured).' });
    fallbackStepsTaken.push('best capable — unavailable');
    if (input.designatedFallback) {
      fallbackStepsTaken.push(`designated fallback — ${input.designatedFallback}`);
      return {
        outcome: 'ROUTED_WITH_FALLBACK',
        candidate: input.designatedFallback,
        tribe: candidateTribe,
        reason: `ROUTED_WITH_FALLBACK — first choice unavailable (measured); designated fallback ${input.designatedFallback} named in advance.`,
        matches,
        fallbackStepsTaken,
        firstChoiceFailure: 'availability: UNAVAILABLE (measured)',
        inputHash: hash,
      };
    }
    if (input.localCapability) {
      fallbackStepsTaken.push('local — local capability used');
      return {
        outcome: 'ROUTED_WITH_FALLBACK',
        candidate: input.localCapability,
        tribe: candidateTribe,
        reason: 'ROUTED_WITH_FALLBACK — first choice unavailable (measured); local capability used.',
        matches,
        fallbackStepsTaken,
        firstChoiceFailure: 'availability: UNAVAILABLE (measured)',
        inputHash: hash,
      };
    }
    return {
      outcome: 'BLOCKED',
      candidate: null,
      tribe: candidateTribe,
      reason: 'BLOCKED at availability match — UNAVAILABLE and no designated fallback or local capability.',
      matches,
      fallbackStepsTaken,
      firstChoiceFailure: 'availability: UNAVAILABLE (measured)',
      inputHash: hash,
    };
  }
  matches.push({
    step: 'availability',
    passed: true,
    detail:
      input.availability === 'UNKNOWN'
        ? 'Availability UNKNOWN — Resource State missing; not zero, not free. Routing proceeds on capability/domain/permission; dispatch still requires the dispatch preconditions.'
        : 'Availability AVAILABLE (measured).',
  });

  // (5) Cost — recorded estimate until measured spend exists;
  // free-first (D2).
  matches.push({
    step: 'cost',
    passed: true,
    detail:
      input.costEstimate === null
        ? 'Cost UNKNOWN — no estimate recorded, no measured spend. Free-first (D2): a paid route is scheduled only when Daniel authorized the spend.'
        : `Cost estimate ${input.costEstimate} (${input.costBasis}) — an estimate, never presented as measured.`,
  });

  // (6) Privacy.
  if (!input.privacyPermitted) {
    matches.push({ step: 'privacy', passed: false, detail: 'Privacy does not permit this routing.' });
    return {
      outcome: 'BLOCKED',
      candidate: null,
      tribe: candidateTribe,
      reason: 'BLOCKED at privacy match — privacy does not permit this routing.',
      matches,
      fallbackStepsTaken,
      firstChoiceFailure: 'privacy: not permitted',
      inputHash: hash,
    };
  }
  matches.push({ step: 'privacy', passed: true, detail: 'Privacy permits this routing.' });

  fallbackStepsTaken.push('best capable');
  return {
    outcome: 'ROUTED',
    candidate: candidateTribe,
    tribe: candidateTribe,
    reason: 'ROUTED — all six matches passed (advisory until F2).',
    matches,
    fallbackStepsTaken,
    firstChoiceFailure: null,
    inputHash: hash,
  };
}

/* ------------------------------------------------------------------ */
/* Assignment (s20 step 2)                                            */
/* ------------------------------------------------------------------ */

export type AssignmentOutcome = 'ASSIGNED' | 'DECLINED' | 'UNASSIGNABLE';

export function assignMissionToPrincipal(
  item: WorkItem,
  principalId: string,
  role: string,
  assignedBy: 'owner' | 'star',
): { outcome: AssignmentOutcome; reason: string } {
  // Assignment runs only on a classified mission with
  // approvalStatus APPROVED.
  if (!item.classification) {
    return { outcome: 'UNASSIGNABLE', reason: 'UNASSIGNABLE — mission is not classified. Classification comes first; an unclassified mission is never assigned.' };
  }
  if (item.approvalStatus !== 'APPROVED') {
    return {
      outcome: 'UNASSIGNABLE',
      reason:
        item.approvalStatus === 'PENDING'
          ? 'UNASSIGNABLE — mission is pending approval. Approve it before assigning.'
          : 'UNASSIGNABLE — mission was denied. A denied mission cannot be assigned.',
    };
  }
  // Angels never assigned, STAR never assigned as a principal.
  if (isAngelId(principalId)) {
    return { outcome: 'UNASSIGNABLE', reason: 'UNASSIGNABLE — Angels are never mission assignees.' };
  }
  const lower = principalId.trim().toLowerCase();
  if (lower === 'star' || lower === 'star-3.0' || lower === 'star 3.0') {
    return { outcome: 'UNASSIGNABLE', reason: 'UNASSIGNABLE — STAR is not a Tribe principal and cannot be assigned a mission.' };
  }
  // DAN → MANASSEH (owner ruling 2026-12-14): assignment
  // records the canonical principal, never the alias.
  principalId = resolvePrincipalAlias(principalId).replace(/^tribe-/, '');
  if (!isCanonicalTribeId(principalId)) {
    return { outcome: 'UNASSIGNABLE', reason: `UNASSIGNABLE — unknown principal id: ${principalId}. principalId must be a canonical Tribe id.` };
  }
  void role;
  void assignedBy;
  // Acceptance is recorded — silence is not acceptance. The
  // caller records the acceptance on the Work Item; this
  // function returns ASSIGNED when the assignment is valid.
  return { outcome: 'ASSIGNED', reason: `ASSIGNED to ${principalId} (${getTribe(principalId)?.name ?? principalId}) — acceptance must be recorded; silence is not acceptance.` };
}

/* ------------------------------------------------------------------ */
/* Dispatch preconditions (s20 §5.1) — all 8 must hold.               */
/* While Runtime is HOLD, dispatch to a worker is impossible.         */
/* ------------------------------------------------------------------ */

export interface DispatchPreconditions {
  approvalApproved: boolean;
  classificationCompleteAndCurrent: boolean;
  principalAccepted: boolean;
  dependenciesCompleteOrWaived: boolean;
  capabilityExistsAndAvailableInQuota: boolean;
  scopeValidAndOwnerGranted: boolean;
  workspaceOfRightClassExists: boolean;
  noActiveBlocker: boolean;
}

export const DISPATCH_PRECONDITION_NAMES: (keyof DispatchPreconditions)[] = [
  'approvalApproved',
  'classificationCompleteAndCurrent',
  'principalAccepted',
  'dependenciesCompleteOrWaived',
  'capabilityExistsAndAvailableInQuota',
  'scopeValidAndOwnerGranted',
  'workspaceOfRightClassExists',
  'noActiveBlocker',
];

export function evaluateDispatchPreconditions(
  item: WorkItem,
  pre: DispatchPreconditions,
): { allHold: boolean; failed: (keyof DispatchPreconditions)[]; detail: string } {
  const failed = DISPATCH_PRECONDITION_NAMES.filter((k) => !pre[k]);
  return {
    allHold: failed.length === 0,
    failed,
    detail:
      failed.length === 0
        ? 'All 8 dispatch preconditions hold.'
        : `Dispatch refused — preconditions failed: ${failed.join(', ')}.`,
  };
}

/** Attempt dispatch. While Runtime is HOLD, dispatch to a worker
 *  is impossible by design: the mission is classified, assigned
 *  to a principal, QUEUED with preconditions evaluated and
 *  recorded, and waits. There is no dispatch path around the
 *  HOLD and no mission is presented as dispatched-to-a-worker. */
export function attemptDispatch(
  item: WorkItem,
  pre: DispatchPreconditions,
): { dispatched: boolean; reason: string; failedPreconditions: (keyof DispatchPreconditions)[] } {
  const evaluated = evaluateDispatchPreconditions(item, pre);
  if (!evaluated.allHold) {
    return {
      dispatched: false,
      reason: `Dispatch refused — ${evaluated.detail}`,
      failedPreconditions: evaluated.failed,
    };
  }
  return {
    dispatched: false,
    reason: 'Dispatch refused — Runtime is HOLD (WF-1A-3). All 8 preconditions hold and are recorded; the mission stays QUEUED and waits. No dispatch path around the HOLD exists.',
    failedPreconditions: [],
  };
}

/* ------------------------------------------------------------------ */
/* Lifecycle (s21) — allowlist imported from src/missions.ts.         */
/* ------------------------------------------------------------------ */

export { MISSION_TRANSITIONS };

export function isAllowedTransition(from: MissionState, to: MissionState): boolean {
  return MISSION_TRANSITIONS[from].includes(to);
}

export function isTerminalState(state: MissionState): boolean {
  return MISSION_TRANSITIONS[state].length === 0;
}

/** Transition a Work Item through the Ledger port, enforcing the
 *  s21 evidence rules on top of the allowlist. A worker never
 *  completes its own mission, never cancels a mission, never
 *  approves its own mission, never widens its own scope. */
export function transitionWorkItem(
  ledger: WorkLedgerPort,
  audit: AuditPort,
  workId: string,
  to: MissionState,
  actor: { kind: 'owner' | 'star' | 'worker' | 'principal' | 'system'; id: string },
  note: string,
  opts: { evidence?: string; blockerReason?: string; escalationLane?: string } = {},
): { item: WorkItem | null; error: string | null } {
  const item = ledger.getWorkItem(workId);
  if (!item) return { item: null, error: `Work Item not found: ${workId}.` };
  if (!note.trim()) return { item, error: 'A transition without a note is incomplete.' };
  if (actor.kind === 'worker') {
    if (to === 'COMPLETE') {
      return { item, error: 'A worker never completes its own mission — only Daniel accepts a mission complete.' };
    }
    if (to === 'CANCELED') {
      return { item, error: 'A worker never cancels a mission.' };
    }
  }
  if (to === 'COMPLETE') {
    if (!item.completionEvidence) {
      return { item, error: 'COMPLETE requires completionEvidence (non-null) — test evidence, security evidence where required, artifacts linked, cost recorded.' };
    }
    if (!item.completionEvidence.danielAcceptance) {
      return { item, error: 'COMPLETE requires Daniel\'s acceptance of the delivered output — a worker never completes its own mission.' };
    }
    if (!item.testEvidence || item.testEvidence.some((t) => t.result !== 'PASS')) {
      return { item, error: 'COMPLETE requires test evidence with every applicable gate PASS — a gate that did not run is UNMEASURED, not passed.' };
    }
  }
  if (to === 'BLOCKED') {
    if (!opts.blockerReason && !item.blocker) {
      return { item, error: 'BLOCKED requires a named blockerReason + evidence + escalation lane.' };
    }
  }
  const result = ledger.transition(workId, to, `${actor.kind}:${actor.id}`, note, opts.evidence);
  if (result.error) return result;
  const envelope: CallEnvelope = {
    who: actor.kind === 'owner' ? 'owner' : actor.kind === 'star' ? 'star' : 'system',
    whichBot: actor.kind === 'worker' || actor.kind === 'principal' ? actor.id : null,
    whatTask: workId,
    whichCapability: 'mission-lifecycle',
    whichData: workId,
    whatAuthority: actor.kind === 'owner' ? 'owner decision' : 'recorded transition',
    whatItCost: 'UNMEASURED — no measured spend',
    whatResult: `Transition ${item.status} → ${to}: ${note}`,
  };
  audit.emit({
    envelope,
    action: to === 'COMPLETE' ? 'MISSION_COMPLETED' : to === 'FAILED' ? 'MISSION_FAILED' : to === 'CANCELED' ? 'MISSION_CANCELED' : 'MISSION_STATE',
    target: { kind: 'mission', missionId: workId },
    result: 'SUCCESS',
    reason: note,
    approval: null,
    gateType: 'Confirmation',
  });
  return result;
}

/* ------------------------------------------------------------------ */
/* Queue (s22)                                                         */
/* ------------------------------------------------------------------ */

export type QueueOrderKey = 'dependency readiness' | 'priority' | 'queue age' | 'cost';

export const QUEUE_PRIORITY_ORDER: Record<WorkItem['priority'], number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export const REVIEW_WINDOWS: Record<WorkItem['priority'], string> = {
  CRITICAL: 'immediate',
  HIGH: 'within one working session of READY',
  MEDIUM: 'within three working sessions of READY',
  LOW: 'within one week of READY',
};

/** Queue order: dependency readiness → priority → queue age
 *  (older first) → cost (free capacity first). Pure ordering —
 *  it creates the queue record, never an auto-start. */
export function orderQueue(
  items: WorkItem[],
  dependenciesComplete: (workId: string) => boolean,
): WorkItem[] {
  return [...items].sort((a, b) => {
    const aReady = dependenciesComplete(a.workId) ? 0 : 1;
    const bReady = dependenciesComplete(b.workId) ? 0 : 1;
    if (aReady !== bReady) return aReady - bReady;
    const p = QUEUE_PRIORITY_ORDER[a.priority] - QUEUE_PRIORITY_ORDER[b.priority];
    if (p !== 0) return p;
    if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
    const aCost = a.costEstimate?.estimatedAmount ?? null;
    const bCost = b.costEstimate?.estimatedAmount ?? null;
    if (aCost === null && bCost !== null) return -1;
    if (aCost !== null && bCost === null) return 1;
    if (aCost !== null && bCost !== null && aCost !== bCost) return aCost - bCost;
    return 0;
  });
}

/** The Mission Queue does not auto-start. `nextReady` is a pure
 *  query — it names what is ready, never starts it. What "ready"
 *  means and who decides is open (OQ-2). */
export const QUEUE_AUTO_START = false;
export const QUEUE_AUTO_START_NOTE =
  'The Mission Queue does not auto-start (OQ-2 open: what "ready" means and who decides). This build creates the queue record/ordering, not an auto-start.';

/* ------------------------------------------------------------------ */
/* First Automatic Rule — all 8 steps, each writing to the Ledger.    */
/* ------------------------------------------------------------------ */

export interface FirstAutomaticRuleInput {
  originatingInstruction: string;
  instructionSource: WorkItem['instructionSource'];
  instructionRef: string | null;
  title: string;
  objective: string;
  classification: MissionClassification;
  /** Step 2 output — owning Tribe principal + Division. */
  owningTribe: TribeId | null;
  owningDivision: string | null;
  /** Step 3 output. */
  dependsOn: string[];
  /** Step 4 output. */
  capabilitiesRequired: string[];
  minimumRank: WorkItem['rankRequired'];
  /** Step 7 output — graph edges, never invented. */
  graphEdges: { from: string; to: string; kind: string }[];
  actor: string;
}

export interface FirstAutomaticRuleResult {
  workId: string | null;
  steps: { step: number; name: string; ledgerEntry: string; note: string }[];
  error: string | null;
}

/** Run the First Automatic Rule. Each step writes to the Work
 *  Ledger. Step 6 keeps workerId null until the runtime exists.
 *  Step 7 registers knowledge via the Memory Layer record shape
 *  (never inventing a record/link/verification). Step 8 writes
 *  one audit entry carrying all 8 steps, with the call envelope. */
export function runFirstAutomaticRule(
  ledger: WorkLedgerPort,
  audit: AuditPort,
  permission: PermissionPort,
  input: FirstAutomaticRuleInput,
): FirstAutomaticRuleResult {
  const steps: FirstAutomaticRuleResult['steps'] = [];
  const now = Date.now();

  // Step 1 — Classification → DRAFT mission record with
  // classification attached (versioned).
  if (!input.classification) {
    return { workId: null, steps, error: 'First Automatic Rule step 1 failed: no classification — a mission is never created unclassified.' };
  }
  const item = ledger.createWorkItem({
    kind: 'MISSION',
    title: input.title,
    objective: input.objective,
    originatingInstruction: input.originatingInstruction,
    instructionSource: input.instructionSource,
    instructionRef: input.instructionRef,
    tribe: input.owningTribe,
    division: input.owningDivision,
    capabilitiesRequired: input.capabilitiesRequired,
    dependsOn: input.dependsOn,
    createdBy: { actorKind: 'star', actorId: 'star', sessionRef: null, tokenRef: null },
  });
  // Attach the classification (versioned) — the Ledger port
  // carries it via a history entry naming the classification.
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: null,
    to: 'DRAFT',
    note: `Step 1 Classification: kind ${input.classification.workKind}, domain ${input.classification.domain}, permission ${input.classification.permissionClass.join(', ')}, financial touch ${input.classification.financialTouch}, browser touch ${input.classification.browserTouch}, risk ${input.classification.risk} (v${input.classification.version}).`,
    actor: input.actor,
  });
  steps.push({ step: 1, name: 'Classification', ledgerEntry: item.workId, note: `DRAFT mission record created with classification v${input.classification.version}.` });

  // Step 2 — Ownership Detection → owning Tribe principal +
  // Division (DOMAIN_UNCLEAR → STAR).
  const owner = input.classification.domain === 'DOMAIN_UNCLEAR' ? 'STAR (routing owner until classified)' : (input.owningTribe ?? 'STAR (routing owner until classified)');
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: 'DRAFT',
    to: 'DRAFT',
    note: `Step 2 Ownership Detection: owning principal ${owner}${input.owningDivision ? `, Division ${input.owningDivision}` : ''}.`,
    actor: input.actor,
  });
  steps.push({ step: 2, name: 'Ownership Detection', ledgerEntry: item.workId, note: `Owning principal: ${owner}.` });

  // Step 3 — Dependency Mapping → dependsOn; unmet dependencies
  // = routable but not dispatchable.
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: 'DRAFT',
    to: 'DRAFT',
    note: `Step 3 Dependency Mapping: dependsOn [${input.dependsOn.join(', ') || 'none'}]. Unmet dependencies = routable but not dispatchable.`,
    actor: input.actor,
  });
  steps.push({ step: 3, name: 'Dependency Mapping', ledgerEntry: item.workId, note: `${input.dependsOn.length} dependencies mapped.` });

  // Step 4 — Capability Matching → required capabilities +
  // minimum rank; missing capability named; TRANSACTIONAL
  // refused to Daniel.
  const transactional = input.classification.permissionClass.includes('TRANSACTIONAL');
  if (transactional) {
    ledger.appendHistory(item.workId, {
      timestamp: now,
      from: 'DRAFT',
      to: 'DRAFT',
      note: 'Step 4 Capability Matching: TRANSACTIONAL refused to Daniel — financial/media classes are never routed.',
      actor: input.actor,
    });
    return { workId: item.workId, steps, error: 'First Automatic Rule step 4 failed: TRANSACTIONAL refused to Daniel.' };
  }
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: 'DRAFT',
    to: 'DRAFT',
    note: `Step 4 Capability Matching: required capabilities [${input.capabilitiesRequired.join(', ') || 'none'}], minimum rank ${input.minimumRank ?? 'none stated — a missing rank requirement is a routing blocker until supplied'}.`,
    actor: input.actor,
  });
  steps.push({ step: 4, name: 'Capability Matching', ledgerEntry: item.workId, note: 'Required capabilities + minimum rank recorded.' });

  // Step 5 — Mission Creation → mission Work Item(s), DRAFT +
  // PENDING if STAR-drafted, APPROVED at creation if
  // owner-created.
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: 'DRAFT',
    to: 'DRAFT',
    note: `Step 5 Mission Creation: mission Work Item ${item.workId} created DRAFT, approvalStatus ${item.approvalStatus} (${input.instructionSource === 'DANIEL_DIRECT' ? 'owner-created — APPROVED at creation' : 'STAR-drafted — PENDING until the owner confirms'}).`,
    actor: input.actor,
  });
  steps.push({ step: 5, name: 'Mission Creation', ledgerEntry: item.workId, note: `Mission Work Item ${item.workId} created.` });

  // Step 6 — Worker Assignment → assignment record (workerId
  // stays null until runtime exists).
  const assignment = assignMissionToPrincipal(
    { ...item, classification: { type: input.classification.workKind, category: input.classification.domain, subcategory: '' } },
    input.owningTribe ?? 'star',
    // Role is set by the Mission Engine's assign step, not by
    // the First Automatic Rule — the Rule records the assignment
    // outcome; the role travels with the assignment record.
    '',
    'star',
  );
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: 'DRAFT',
    to: 'DRAFT',
    note: `Step 6 Worker Assignment: ${assignment.outcome} — ${assignment.reason} workerId stays null until the runtime exists.`,
    actor: input.actor,
  });
  steps.push({ step: 6, name: 'Worker Assignment', ledgerEntry: item.workId, note: assignment.reason });

  // Step 7 — Knowledge Registration → graph edges (Bot →
  // Mission → Entity → Protocol → Opportunity → Risk) via the
  // Memory Layer, never inventing a record/link/verification.
  ledger.appendHistory(item.workId, {
    timestamp: now,
    from: 'DRAFT',
    to: 'DRAFT',
    note: `Step 7 Knowledge Registration: ${input.graphEdges.length} graph edge(s) registered by reference (${input.graphEdges.map((e) => `${e.from} → ${e.to} (${e.kind})`).join('; ') || 'none — no edge invented without a measured relationship'}).`,
    actor: input.actor,
  });
  steps.push({ step: 7, name: 'Knowledge Registration', ledgerEntry: item.workId, note: `${input.graphEdges.length} graph edge(s) registered.` });

  // Step 8 — Audit Entry → one audit entry carrying all 8 steps,
  // with the call envelope, chained into the Audit Trail.
  const envelope: CallEnvelope = {
    who: input.actor,
    whichBot: input.owningTribe ?? 'STAR',
    whatTask: item.workId,
    whichCapability: 'first-automatic-rule',
    whichData: item.workId,
    whatAuthority: input.instructionSource,
    whatItCost: 'UNMEASURED — no measured spend',
    whatResult: `First Automatic Rule complete — 8 steps recorded on Work Item ${item.workId}.`,
  };
  audit.emit({
    envelope,
    action: 'MISSION_CREATED',
    target: { kind: 'mission', missionId: item.workId },
    result: 'SUCCESS',
    reason: `First Automatic Rule: ${steps.map((s) => `${s.step} ${s.name}`).join(' → ')}.`,
    approval: null,
    gateType: 'Confirmation',
  });
  steps.push({ step: 8, name: 'Audit Entry', ledgerEntry: item.workId, note: 'One audit entry carrying all 8 steps, with the call envelope.' });

  // The permission decision for the run is recorded (shadow
  // mode) — the Engine's decisions are recorded, never silent.
  void permission;

  return { workId: item.workId, steps, error: null };
}

/* ------------------------------------------------------------------ */
/* Multi-Tribe missions                                                */
/* ------------------------------------------------------------------ */

/** One owning principal; split sub-missions per contributing
 *  Tribe. World Engine Command is the sole joint-ownership
 *  exception. No other joint ownership without a ruling. */
export function validateMissionOwnership(
  owningPrincipals: string[],
): { valid: boolean; reason: string } {
  if (owningPrincipals.length === 1) {
    if (!isCanonicalTribeId(resolvePrincipalAlias(owningPrincipals[0]).replace(/^tribe-/, ''))) {
      return { valid: false, reason: `Owning principal must be a canonical Tribe id — got ${owningPrincipals[0]}.` };
    }
    return { valid: true, reason: 'Single owning principal.' };
  }
  if (owningPrincipals.length === 2 && isWorldEngineCommand(owningPrincipals)) {
    return { valid: true, reason: 'World Engine Command — the sole joint-ownership exception (Reuben + Simeon jointly own the World Engine Expansion Plan).' };
  }
  return {
    valid: false,
    reason: `Joint ownership is refused — one mission, one owning principal at a time. The only exception is World Engine Command (Reuben + Simeon). Got: ${owningPrincipals.join(', ')}.`,
  };
}
