/**
 * Workforce ports — the narrow interfaces Workstream D builds to.
 *
 * F4 / Work Ledger and F2 / Permission Engine are separate parallel
 * workstreams. This build does NOT build them. It defines narrow
 * ports (MAP-defined interfaces) and calls only those:
 *
 *  - WorkLedgerPort — MAP-WORK-LEDGER-W4 §2 (canonical Work Item).
 *  - PermissionPort — MAP-PERMISSION-ENGINE §2–§3 (decide → verdict).
 *  - AuditPort — the 8-field call envelope (Constitution §3), backed
 *    by the existing in-page audit chain (src/audit-trail.ts, F3
 *    Part 1); the server half is F3 work, not this workstream.
 *
 * Until the real Ledger lands, the port is backed by an in-memory
 * record store labelled PORT_STUB — NOT DURABLE, NOT THE LEDGER.
 * The stub must refuse to present itself as durable and must be
 * replaced by the real Ledger, never promoted into it.
 *
 * Until F2 exists, every permission decision is a RECORDED
 * decision, not an enforced gate (shadow/observe mode): the
 * decision is logged to the Work Ledger port and the Audit port,
 * and the caller proceeds only where the MAPs explicitly allow the
 * governed path. Enforcement is OFF.
 *
 * Runtime is HOLD (WF-1A-3). No live execution, no queue
 * auto-start, no mission presented as dispatched-to-a-worker.
 * Real roster state: 1 STAR + 12 principals + 0 workers.
 * No financial execution: canExecuteTransaction() stays false;
 * TRANSACTIONAL is recognised only to be refused. No DeepSeek.
 * Tanod is unverified — never presented as running.
 */
import {
  MISSION_TRANSITIONS,
  type MissionState,
} from '../missions';
import {
  recordAuditEvent,
  type AuditAction,
  type AuditActor,
  type AuditGateType,
  type AuditResult,
  type AuditTarget,
} from '../audit-trail';
import { resolvePrincipalAlias } from '../principal-aliases';

/** The six permission levels (MAP-PERMISSION-ENGINE §2.2). */
export const PERMISSION_LEVELS = [
  'NONE',
  'READ',
  'READ_WRITE',
  'READ_WRITE_APPROVAL',
  'EXECUTE_APPROVAL',
  'OWNER_ONLY',
] as const;
export type PermissionLevel = (typeof PERMISSION_LEVELS)[number];

/** The four verbs — READ, WRITE, EXECUTE, OWNER — never combined
 *  (MAP-PERMISSION-ENGINE §2.1). A check names exactly one verb. */
export type PermissionVerb = 'READ' | 'WRITE' | 'EXECUTE';

/** The three verdicts (MAP-PERMISSION-ENGINE §3.2). */
export type PermissionVerdict = 'ALLOW' | 'DENY' | 'WOULD_DENY';

/** Domain defaults (MAP-PERMISSION-ENGINE §2.3). Defaults are a
 *  starting permission, not a grant — and the default is itself a
 *  decision the Engine records, so "allowed by default" is never
 *  silent. */
export const PERMISSION_DOMAIN_DEFAULTS: Record<string, PermissionLevel> = {
  DEFAULT: 'READ',
  'Knowledge Systems': 'READ_WRITE',
  Infrastructure: 'READ_WRITE_APPROVAL',
  'Money Movement': 'OWNER_ONLY',
};

/** Owner-gated classes (MAP-PERMISSION-ENGINE §2.8) — never
 *  granted by the Engine, under any level, to any actor other
 *  than Daniel, per specific action, in his own chat turn. */
export const OWNER_GATED_CLASSES = [
  'production deploy',
  'main merge',
  'secrets',
  'auth',
  'spending',
  'paid plans',
  'wallet',
  'tx signing',
  'financial execution',
  'destructive migrations',
  'disabling security',
] as const;
export type OwnerGatedClass = (typeof OWNER_GATED_CLASSES)[number];

/** The 8-field call envelope (Constitution §3; MAP-PERMISSION-
 *  ENGINE §4.1). Every action the workforce records carries it. */
export interface CallEnvelope {
  /** WHO — actor kind, actor id, session/token reference. Bound
   *  to the F1 token/session that authorised the call once F1
   *  sessions exist; until then the honest self-asserted state,
   *  flagged as such — never treated as verified identity. */
  who: string;
  /** WHICH BOT — the bot / Tribe / Division / worker making the
   *  call, or the screen / session, where one applies. */
  whichBot: string | null;
  /** WHAT TASK — the Work Item workId the action belongs to, or
   *  null where the action belongs to no Work Item (the absence
   *  is itself recorded, not left blank). */
  whatTask: string | null;
  /** WHICH CAPABILITY — the capability being drawn, from the
   *  Capability Registry, and the verb exercised on it. */
  whichCapability: string;
  /** WHICH DATA — the resource acted on, by reference — never by
   *  value where the value is secret-shaped. */
  whichData: string;
  /** WHAT AUTHORITY — the grant, approval card, or temporary-
   *  permission reference claimed, or the domain default the
   *  check fell back to. "No authority claimed" where none. */
  whatAuthority: string;
  /** WHAT IT COST — the cost of the action, recorded as an
   *  estimate until measured spend exists. Never presented as
   *  measured. UNKNOWN is not zero; UNMEASURED is not zero. */
  whatItCost: string;
  /** WHAT RESULT — the verdict, the rule that decided it, and
   *  whether the action proceeded. */
  whatResult: string;
}

/** Provenance shape (Knowledge Layer / MAP-WORK-LEDGER-W4 §2.8). */
export interface Provenance {
  source: string;
  sourceRef: string;
  fetchedAt: number;
  freshness: 'LIVE' | 'CACHED' | 'STALE' | 'FROZEN' | 'UNKNOWN';
  truth: 'VERIFIED' | 'UNVERIFIED' | 'UNKNOWN' | 'NO_DATA';
  note: string;
}

/** Work Item kind (MAP-WORK-LEDGER-W4 §2.1). */
export type WorkItemKind = 'MISSION' | 'OBJECTIVE' | 'SUBTASK' | 'TASK';

/** Assignment lifecycle (MAP-WORK-LEDGER-W4 §2.3). Distinct from
 *  the mission state — a mission can outlive its workers. */
export type AssignmentLifecycleState =
  | 'UNASSIGNED'
  | 'ASSIGNED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'COMPLETE'
  | 'FAILED'
  | 'RELEASED';

/** Queue state (s22 §5.2), recorded on the Work Item. */
export type SchedulingState = 'READY' | 'WAITING_DEPENDENCY' | 'HELD' | 'STARVED';

/** The canonical Work Item record (MAP-WORK-LEDGER-W4 §2).
 *  The exact field list is proposed by the MAP for Daniel to
 *  confirm (O-W4-1); this build carries the MAP's list exactly. */
export interface WorkItem {
  workId: string;
  parentWorkId: string | null;
  missionId: string | null;
  kind: WorkItemKind;
  title: string;
  objective: string;
  scope: string;
  originatingInstruction: string;
  instructionSource:
    | 'DANIEL_DIRECT'
    | 'FIRST_AUTOMATIC_RULE'
    | 'STAR_PROPOSAL'
    | 'TRIBE_PROPOSAL'
    | 'PARENT_MISSION'
    | 'FIRST_MISSION_PACKAGE';
  instructionRef: string | null;
  starInterpretation: string;
  classification: {
    type: string;
    category: string;
    subcategory: string;
  } | null;
  tribe: string | null;
  division: string | null;
  /** Flag when the division is Liquidity/DEX-ambiguous — the
   *  Ledger records the division as assigned and never silently
   *  drops Liquidity (MAP-WORK-LEDGER-W4 §2.3, O-W4-3). */
  divisionNote: string | null;
  supervisorId: string | null;
  /** ALWAYS null until the W3 runtime exists. A null workerId
   *  means "no worker assigned / no runtime", never "a worker
   *  is running". */
  workerId: string | null;
  microWorkerIds: string[];
  assignmentState: AssignmentLifecycleState;
  assignedAt: number | null;
  assignmentUpdatedAt: number | null;
  status: MissionState;
  schedulingState: SchedulingState;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  rankRequired:
    | 'TRAINEE'
    | 'APPRENTICE'
    | 'CERTIFIED'
    | 'TRUSTED'
    | 'ELITE'
    | 'MASTER'
    | null;
  capabilitiesRequired: string[];
  capabilityLadderLevel: number | null;
  permissionLevel: PermissionLevel;
  permissionDomain: string | null;
  dependsOn: string[];
  dependents: string[];
  routingDecision: {
    outcome: 'ROUTED' | 'ROUTED_WITH_FALLBACK' | 'BLOCKED' | 'DEFERRED';
    candidate: string | null;
    tribe: string | null;
    workerId: string | null;
    scope: string | null;
    timeBound: { notBefore: number | null; notAfter: number | null } | null;
    reason: string;
    fallbackStepsTaken: string[];
    firstChoiceFailure: string | null;
  } | null;
  routingOrder: string[] | null;
  queueOrder: { by: string; reason: string } | null;
  reviewWindow: { dueBy: number | null; decision: 'promote' | 'split' | 'cancel' | null } | null;
  timeBound: { notBefore: number | null; notAfter: number | null } | null;
  costEstimate: {
    estimatedAmount: number | null;
    currency: string;
    basis: string;
    budgetCap: number | null;
  } | null;
  /** Measured cost once measured. Null until measured. UNKNOWN
   *  is not zero. */
  costActual: { amount: number; currency: string; provider: string; measuredAt: number } | null;
  quotaWindow: string | null;
  workspace: { kind: 'CONTROL_PLANE_SANDBOX' | 'GITHUB_ACTIONS'; ref: string; scope: string } | null;
  /** Never `main`; never PR #1 without Daniel's explicit,
   *  specific approval. */
  branch: string | null;
  artifacts: { kind: string; ref: string; uri: string; createdBy: string; createdAt: number; hash?: string }[];
  /** Required to COMPLETE. Null means ACTIVE → COMPLETE is
   *  refused, whatever else is true. */
  completionEvidence: {
    summary: string;
    artifactRefs: string[];
    testEvidenceRefs: string[];
    securityEvidenceRefs: string[];
    costRecord: string | null;
    danielAcceptance: { acceptedBy: 'owner'; acceptedAt: number; scope: string; reason: string } | null;
  } | null;
  testEvidence: { check: string; result: 'PASS' | 'FAIL' | 'UNMEASURED'; evidenceRef: string; runAt: number; runBy: string }[] | null;
  securityEvidence: { check: string; result: 'PASS' | 'FAIL' | 'UNMEASURED'; evidenceRef: string; runAt: number; runBy: string }[] | null;
  failureRecord: { reason: string; evidenceOfWhatWasTried: string; partialOutputsPreserved: string[]; escalationRef: string } | null;
  blocker: { blockerReason: string; evidence: string; escalationLane: string } | null;
  pauseRecord: { pausedBy: string; reason: string; resumeCondition: string } | null;
  cancelRecord: { canceledBy: string; reason: string; partialWorkDisposition: string } | null;
  approvalStatus: 'PENDING' | 'APPROVED' | 'DENIED';
  approvals: { approvedBy: 'owner'; scope: string; reason: string; channel: string; ref: string | null; approvedAt: number }[];
  ownerGatedDecisions: { decision: string; decidedBy: string; decidedAt: number; channel: string; ref: string | null; outcome: string }[];
  approvalRequired: { required: boolean; decision: string };
  multiStepApproval: { status: 'PROPOSED — awaiting Daniel'; detail: string } | null;
  provenance: Provenance | null;
  history: { timestamp: number; from: string | null; to: string; note: string; actor: string }[];
  auditChain: { prevHash: string | null; hash: string | null; chainPosition: number | null; chainStatus: 'VALID' | 'LEGACY' | 'TAMPERED' | 'UNKNOWN' };
  auditRefs: string[];
  createdAt: number;
  updatedAt: number;
  createdBy: { actorKind: string; actorId: string; sessionRef: string | null; tokenRef: string | null };
  version: number;
  retention: 'OPERATIONAL' | 'APPROVAL_PROTECTED' | 'ARCHIVED';
  supersedes: string | null;
  supersededBy: string | null;
}

export interface WorkItemHistoryEntry {
  timestamp: number;
  from: string | null;
  to: string;
  note: string;
  actor: string;
}

/** The Work Ledger port (MAP-WORK-LEDGER-W4 §2). The real Ledger
 *  is F4 work; this port is the interface this build calls. */
export interface WorkLedgerPort {
  /** Durability label. The stub reports PORT_STUB; the real
   *  Ledger reports its durable store. Any consumer that needs
   *  durability must check this, never assume it. */
  readonly durability: string;
  createWorkItem(input: CreateWorkItemInput): WorkItem;
  getWorkItem(workId: string): WorkItem | null;
  appendHistory(workId: string, entry: WorkItemHistoryEntry): WorkItem | null;
  transition(
    workId: string,
    to: MissionState,
    actor: string,
    note: string,
    evidence?: string,
  ): { item: WorkItem | null; error: string | null };
  attachEvidence(workId: string, evidence: { kind: string; ref: string }): WorkItem | null;
}

export interface CreateWorkItemInput {
  kind: WorkItemKind;
  title: string;
  objective: string;
  scope?: string;
  originatingInstruction: string;
  instructionSource: WorkItem['instructionSource'];
  instructionRef?: string | null;
  starInterpretation?: string;
  parentWorkId?: string | null;
  missionId?: string | null;
  tribe?: string | null;
  division?: string | null;
  divisionNote?: string | null;
  priority?: WorkItem['priority'];
  permissionLevel?: PermissionLevel;
  permissionDomain?: string | null;
  capabilitiesRequired?: string[];
  dependsOn?: string[];
  createdBy?: WorkItem['createdBy'];
}

/** A fresh Work Item in DRAFT, with every honest empty state
 *  carried as null / UNKNOWN / empty — never invented. */
export function blankWorkItem(input: CreateWorkItemInput, workId: string, now: number): WorkItem {
  return {
    workId,
    parentWorkId: input.parentWorkId ?? null,
    missionId: input.missionId ?? workId,
    kind: input.kind,
    title: input.title,
    objective: input.objective,
    scope: input.scope ?? '',
    originatingInstruction: input.originatingInstruction,
    instructionSource: input.instructionSource,
    instructionRef: input.instructionRef ?? null,
    starInterpretation: input.starInterpretation ?? '',
    classification: null,
    tribe: input.tribe ?? null,
    division: input.division ?? null,
    divisionNote: input.divisionNote ?? null,
    supervisorId: null,
    workerId: null,
    microWorkerIds: [],
    assignmentState: 'UNASSIGNED',
    assignedAt: null,
    assignmentUpdatedAt: null,
    status: 'DRAFT',
    schedulingState: 'HELD',
    priority: input.priority ?? 'MEDIUM',
    rankRequired: null,
    capabilitiesRequired: input.capabilitiesRequired ?? [],
    capabilityLadderLevel: null,
    permissionLevel: input.permissionLevel ?? 'READ',
    permissionDomain: input.permissionDomain ?? null,
    dependsOn: input.dependsOn ?? [],
    dependents: [],
    routingDecision: null,
    routingOrder: null,
    queueOrder: null,
    reviewWindow: null,
    timeBound: null,
    costEstimate: null,
    costActual: null,
    quotaWindow: null,
    workspace: null,
    branch: null,
    artifacts: [],
    completionEvidence: null,
    testEvidence: null,
    securityEvidence: null,
    failureRecord: null,
    blocker: null,
    pauseRecord: null,
    cancelRecord: null,
    approvalStatus: input.instructionSource === 'DANIEL_DIRECT' ? 'APPROVED' : 'PENDING',
    approvals: [],
    ownerGatedDecisions: [],
    approvalRequired: { required: false, decision: '' },
    multiStepApproval: null,
    provenance: null,
    history: [{ timestamp: now, from: null, to: 'DRAFT', note: 'Work Item created.', actor: input.createdBy?.actorId ?? 'system' }],
    auditChain: { prevHash: null, hash: null, chainPosition: null, chainStatus: 'UNKNOWN' },
    auditRefs: [],
    createdAt: now,
    updatedAt: now,
    createdBy: input.createdBy ?? { actorKind: 'system', actorId: 'system', sessionRef: null, tokenRef: null },
    version: 1,
    retention: 'OPERATIONAL',
    supersedes: null,
    supersededBy: null,
  };
}

/** The in-memory stub backing the Work Ledger port until F4
 *  lands. Labelled PORT_STUB — NOT DURABLE, NOT THE LEDGER.
 *  It refuses to present itself as durable: `durability` is
 *  the stub label, every item it creates carries the stub
 *  marker in `auditChain.chainStatus` ('UNKNOWN' — no chain),
 *  and `assertDurable()` throws. Replace with the real Ledger;
 *  never promote this stub into it. */
export const PORT_STUB_DURABILITY = 'PORT_STUB — NOT DURABLE, NOT THE LEDGER';

export function createInMemoryWorkLedgerPort(): WorkLedgerPort & {
  readonly kind: 'PORT_STUB';
  assertDurable(): never;
  listWorkItems(): WorkItem[];
} {
  const store = new Map<string, WorkItem>();
  let seq = 0;
  const port: WorkLedgerPort & {
    readonly kind: 'PORT_STUB';
    assertDurable(): never;
    listWorkItems(): WorkItem[];
  } = {
    kind: 'PORT_STUB',
    durability: PORT_STUB_DURABILITY,
    assertDurable(): never {
      throw new Error(
        'PORT_STUB — NOT DURABLE, NOT THE LEDGER: the in-memory Work Ledger stub cannot be treated as durable. Replace it with the real F4 Ledger.',
      );
    },
    listWorkItems(): WorkItem[] {
      return [...store.values()];
    },
    createWorkItem(input: CreateWorkItemInput): WorkItem {
      seq += 1;
      const now = Date.now();
      const workId = `work-${now.toString(36)}-${seq}`;
      const item = blankWorkItem(input, workId, now);
      store.set(workId, item);
      return item;
    },
    getWorkItem(workId: string): WorkItem | null {
      return store.get(workId) ?? null;
    },
    appendHistory(workId: string, entry: WorkItemHistoryEntry): WorkItem | null {
      const item = store.get(workId);
      if (!item) return null;
      const next: WorkItem = {
        ...item,
        history: [...item.history, entry],
        updatedAt: Date.now(),
        version: item.version + 1,
      };
      store.set(workId, next);
      return next;
    },
    transition(
      workId: string,
      to: MissionState,
      actor: string,
      note: string,
      evidence?: string,
    ): { item: WorkItem | null; error: string | null } {
      const item = store.get(workId);
      if (!item) return { item: null, error: `Work Item not found: ${workId}.` };
      if (!MISSION_TRANSITIONS[item.status].includes(to)) {
        return { item, error: `${item.status} → ${to} is not an allowed transition.` };
      }
      if (!note.trim()) {
        return { item, error: 'A transition without a note is incomplete.' };
      }
      if (to === 'COMPLETE') {
        if (!item.completionEvidence || !item.completionEvidence.danielAcceptance) {
          return {
            item,
            error:
              'Completing a Work Item requires completionEvidence AND Daniel\'s acceptance of the delivered output — a worker never completes its own mission.',
          };
        }
      }
      if (to === 'BLOCKED' && !item.blocker) {
        return { item, error: 'A BLOCKED Work Item without a named blocker is malformed.' };
      }
      const now = Date.now();
      const next: WorkItem = {
        ...item,
        status: to,
        updatedAt: now,
        version: item.version + 1,
        history: [
          ...item.history,
          { timestamp: now, from: item.status, to, note, actor },
        ],
        ...(to === 'COMPLETE' && evidence
          ? {
              completionEvidence: item.completionEvidence
                ? { ...item.completionEvidence, summary: evidence }
                : null,
            }
          : {}),
      };
      store.set(workId, next);
      return { item: next, error: null };
    },
    attachEvidence(workId: string, evidence: { kind: string; ref: string }): WorkItem | null {
      const item = store.get(workId);
      if (!item) return null;
      const now = Date.now();
      const next: WorkItem = {
        ...item,
        artifacts: [
          ...item.artifacts,
          { kind: evidence.kind, ref: evidence.ref, uri: evidence.ref, createdBy: 'system', createdAt: now },
        ],
        updatedAt: now,
        version: item.version + 1,
      };
      store.set(workId, next);
      return next;
    },
  };
  return port;
}

/** The Permission port (MAP-PERMISSION-ENGINE §2–§3).
 *  `decide(actor, verb, domain, scopeRef)` → ALLOW | DENY |
 *  WOULD_DENY with reason. Until F2 exists, every call returns
 *  a RECORDED decision, not an enforced gate (shadow/observe
 *  mode). */
export interface PermissionCheckInput {
  actor: { kind: 'owner' | 'star' | 'principal' | 'worker' | 'angel' | 'system' | 'unknown'; id: string };
  verb: PermissionVerb;
  domain: string;
  /** Resource reference, by id — never a secret value. */
  scopeRef: string | null;
  /** Write category, for WRITE checks. */
  writeCategory?: 'Knowledge' | 'Infrastructure' | 'Account' | 'Financial';
  /** Owner-gated class the action belongs to, if any. */
  ownerGatedClass?: OwnerGatedClass;
  /** The five-part scope the actor claims, or null. */
  scope?: {
    actor: string;
    toolSet: string[];
    accessKinds: string[];
    missionBinding: string | null;
    notBefore: number | null;
    notAfter: number | null;
  } | null;
  /** The level the actor claims to hold in this domain. */
  levelHeld?: PermissionLevel;
  /** The level the action requires. */
  levelRequired?: PermissionLevel;
}

export interface PermissionDecision {
  verdict: PermissionVerdict;
  /** The verdict the Engine WOULD have returned under
   *  enforcement. In shadow mode a DENY is reported as
   *  WOULD_DENY with wouldBe 'DENY'. */
  wouldBe: 'ALLOW' | 'DENY';
  reason: string;
  rule: string;
  levelHeld: PermissionLevel | null;
  levelRequired: PermissionLevel | null;
  /** True while F2 enforcement is OFF — the decision is
   *  recorded, not enforced. */
  shadowMode: true;
}

export interface PermissionPort {
  /** Enforcement is OFF until F2 is authorized. Always true
   *  in this build. */
  readonly enforcementOff: true;
  decide(input: PermissionCheckInput): PermissionDecision;
}

/** Rank and ladder level are NEVER inputs to a permission check
 *  (MAP-PERMISSION-ENGINE §3.4). This helper exists so a caller
 *  that tries to pass them gets a refusal, not a silent drop. */
export function refuseRankOrLadderAsPermissionInput(
  input: Record<string, unknown>,
): string | null {
  if ('rank' in input || 'ladderLevel' in input) {
    return 'Rank and capability-ladder level are never inputs to a permission check — a rank never grants a permission level.';
  }
  return null;
}

const LEVEL_ORDER: Record<PermissionLevel, number> = {
  NONE: 0,
  READ: 1,
  READ_WRITE: 2,
  READ_WRITE_APPROVAL: 3,
  EXECUTE_APPROVAL: 4,
  OWNER_ONLY: 5,
};

/** Shadow/observe Permission port. Evaluates the check fully
 *  against the MAP rules and returns the verdict it WOULD have
 *  returned under enforcement — recorded, never enforced. The
 *  caller proceeds only where the MAPs explicitly allow the
 *  governed path. */
export function createShadowPermissionPort(
  onDecision?: (input: PermissionCheckInput, decision: PermissionDecision) => void,
): PermissionPort {
  return {
    enforcementOff: true,
    decide(input: PermissionCheckInput): PermissionDecision {
      // DAN → MANASSEH (owner ruling 2026-12-14): recorded
      // decisions carry the canonical principal.
      input = {
        ...input,
        actor: { ...input.actor, id: resolvePrincipalAlias(input.actor.id) },
        ...(input.scope ? { scope: { ...input.scope, actor: resolvePrincipalAlias(input.scope.actor) } } : {}),
      };
      const deny = (reason: string, rule: string): PermissionDecision => {
        const d: PermissionDecision = {
          verdict: 'WOULD_DENY',
          wouldBe: 'DENY',
          reason,
          rule,
          levelHeld: input.levelHeld ?? null,
          levelRequired: input.levelRequired ?? null,
          shadowMode: true,
        };
        onDecision?.(input, d);
        return d;
      };
      const allow = (reason: string, rule: string): PermissionDecision => {
        const d: PermissionDecision = {
          verdict: 'ALLOW',
          wouldBe: 'ALLOW',
          reason,
          rule,
          levelHeld: input.levelHeld ?? null,
          levelRequired: input.levelRequired ?? null,
          shadowMode: true,
        };
        onDecision?.(input, d);
        return d;
      };
      // Owner-gated classes: refused for every non-owner actor,
      // before any grant is consulted (MAP §2.8).
      if (input.ownerGatedClass) {
        if (input.actor.kind !== 'owner') {
          return deny(
            `Owner-gated class "${input.ownerGatedClass}" — refused for a non-owner actor. Escalation goes to Daniel as a question, never to another component.`,
            'OWNER_GATED_CLASS',
          );
        }
      }
      // OWNER_ONLY: Daniel only. No bot, Tribe principal, worker,
      // screen, or session holds it.
      if (input.levelRequired === 'OWNER_ONLY' && input.actor.kind !== 'owner') {
        return deny('OWNER_ONLY — Daniel only. No bot, Tribe principal, worker, screen, or session holds this level.', 'OWNER_ONLY');
      }
      // Unknown actor is denied (MAP §3.1).
      if (input.actor.kind === 'unknown') {
        return deny('Unknown actor — an actor the Engine cannot resolve is denied.', 'UNKNOWN_ACTOR');
      }
      // Angels hold no capability until Daniel rules on the Angel
      // actor kind (RQ5) — an Angel actor is denied as
      // unknown-actor.
      if (input.actor.kind === 'angel') {
        return deny('Angel actor — Angels hold no capability until Daniel rules on the Angel actor kind (RQ5).', 'ANGEL_NO_CAPABILITY');
      }
      // TRANSACTIONAL / financial execution: recognised only to
      // be refused. Financial Write is prepare-only; Execute
      // trade, Move funds, Sign transaction, Withdraw assets are
      // never permitted to a bot, Tribe principal, or worker.
      if (input.domain === 'Money Movement' && input.verb !== 'READ') {
        return deny('Money Movement — OWNER_ONLY by default. Financial execution is never permitted to a non-owner actor.', 'MONEY_MOVEMENT_OWNER_ONLY');
      }
      if (input.writeCategory === 'Financial' && input.verb === 'EXECUTE') {
        return deny('Financial Write is prepare-only — execution is never permitted to a bot, Tribe principal, or worker.', 'FINANCIAL_EXECUTE_REFUSED');
      }
      // Scope: a check outside scope is refused regardless of
      // the permission level held (MAP §3.3).
      if (input.scope) {
        const s = input.scope;
        if (s.actor !== input.actor.id) {
          return deny('Scope mismatch — a scope does not transfer between actors.', 'SCOPE_ACTOR');
        }
        if (s.notAfter !== null && Date.now() > s.notAfter) {
          return deny('Scope expired — a scope that expired mid-mission ends the action; it does not extend itself.', 'SCOPE_EXPIRED');
        }
        if (s.notBefore !== null && Date.now() < s.notBefore) {
          return deny('Scope not yet live — the check falls before the scope time bound.', 'SCOPE_NOT_YET_LIVE');
        }
      }
      // Level check against the domain default (a starting
      // permission, not a grant — recorded as the default).
      const held = input.levelHeld ?? PERMISSION_DOMAIN_DEFAULTS[input.domain] ?? PERMISSION_DOMAIN_DEFAULTS.DEFAULT;
      const required = input.levelRequired ?? 'READ';
      if (LEVEL_ORDER[held] < LEVEL_ORDER[required]) {
        return deny(
          `Level held (${held}) is below the level required (${required}) in domain ${input.domain}.`,
          'LEVEL_INSUFFICIENT',
        );
      }
      return allow(
        `Check passed in shadow mode — recorded, not enforced. Domain default applied where no grant exists (${input.domain}: ${held}).`,
        'SHADOW_ALLOW',
      );
    },
  };
}

/** The Audit port. `emit(envelope)` with the call envelope.
 *  Backed by the existing in-page audit chain (F3 Part 1); the
 *  server half is F3 work, not this workstream. Every Registry
 *  change, mission transition, routing decision, gate decision,
 *  fetch, and verification emits an entry. Denials and refusals
 *  are recorded, never silently skipped. */
export interface AuditPort {
  emit(input: {
    envelope: CallEnvelope;
    action: AuditAction;
    target: AuditTarget;
    result: AuditResult;
    reason: string;
    approval: import('../audit-trail').AuditApproval | null;
    gateType: AuditGateType;
  }): void;
}

/** Production Audit port adapter — delegates to the in-page
 *  chained audit trail. Best-effort: recordAuditEvent never
 *  fails the change that produced the record. */
export function createChainedAuditPort(): AuditPort {
  return {
    emit(input: {
      envelope: CallEnvelope;
      action: AuditAction;
      target: AuditTarget;
      result: AuditResult;
      reason: string;
      approval: import('../audit-trail').AuditApproval | null;
      gateType: AuditGateType;
    }): void {
      const actor: AuditActor =
        input.envelope.who === 'owner'
          ? { kind: 'owner' }
          : input.envelope.who === 'star'
            ? { kind: 'star' }
            : input.envelope.who === 'system'
              ? { kind: 'system' }
              : { kind: 'system' };
      recordAuditEvent({
        actor,
        target: input.target,
        action: input.action,
        inputs: {
          who: input.envelope.who,
          whichBot: input.envelope.whichBot,
          whatTask: input.envelope.whatTask,
          whichCapability: input.envelope.whichCapability,
          whichData: input.envelope.whichData,
          whatAuthority: input.envelope.whatAuthority,
          whatItCost: input.envelope.whatItCost,
          whatResult: input.envelope.whatResult,
        },
        outputs: { result: input.result },
        result: input.result,
        reason: input.reason,
        approval: input.approval,
        gateType: input.gateType,
      });
    },
  };
}

/** In-memory Audit port for tests and shadow/observe runs.
 *  Appends to a list the caller can inspect; never claims to
 *  be the chained trail. */
export function createInMemoryAuditPort(): AuditPort & {
  entries: {
    envelope: CallEnvelope;
    action: AuditAction;
    target: AuditTarget;
    result: AuditResult;
    reason: string;
    gateType: AuditGateType;
    at: number;
  }[];
} {
  const entries: {
    envelope: CallEnvelope;
    action: AuditAction;
    target: AuditTarget;
    result: AuditResult;
    reason: string;
    gateType: AuditGateType;
    at: number;
  }[] = [];
  return {
    entries,
    emit(input: {
      envelope: CallEnvelope;
      action: AuditAction;
      target: AuditTarget;
      result: AuditResult;
      reason: string;
      approval: import('../audit-trail').AuditApproval | null;
      gateType: AuditGateType;
    }): void {
      entries.push({
        envelope: input.envelope,
        action: input.action,
        target: input.target,
        result: input.result,
        reason: input.reason,
        gateType: input.gateType,
        at: Date.now(),
      });
    },
  };
}
