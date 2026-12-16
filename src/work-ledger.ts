/**
 * MTI6 — Work Ledger (W4 / Foundation F4): the canonical Work Item record.
 *
 * STATUS: F4 build (2026-12-08, Daniel: "Go ahead on everything").
 * The Ledger is the single server-side record that missions,
 * assignments, and tasks join on. Mission Control is a view over it,
 * never a second store. This module is the RECORD contract — pure
 * TypeScript, no localStorage, no network, no side effects — so the
 * same validation, transitions, views, and chain rules run in the
 * Control Plane Worker, in tests, and in any future Option B store
 * without redesign (the A/B fork stays open; only the store changes).
 *
 * Source of truth: ~/workspace/mti6/MAP-WORK-LEDGER-W4.md (2026-12-07).
 * Where this module and the Constitution disagree, the Constitution
 * governs and the disagreement must be named, not silently resolved.
 *
 * BUILD DECISIONS (each is a MAP open question until Daniel rules it):
 * - O-W4-2 (workId / timestamp format): workId is
 *   `work-<slug>-<base36 ms>-<random4>`; the Ledger's single
 *   timestamp format is MILLISECOND EPOCH (the F3 canonical audit
 *   timestamp, src/audit-trail.ts). Both are recorded here as the
 *   build's choice, not as a ruling.
 * - O-W4-12 (tribe roster): RULED 2026-12-14 — MANASSEH is the
 *   canonical Tribe principal; DAN is a legacy alias resolved
 *   DAN → MANASSEH (src/principal-aliases.ts) at write
 *   boundaries before records are written. The Ledger stores
 *   canonical ids only (`tribe-manasseh`); a raw `tribe-dan`
 *   write is refused naming the canonical id, so no parallel
 *   DAN profile or audit trail can form.
 * - O-W4-3 (Liquidity vs DEX): `division` is recorded as assigned;
 *   a Liquidity/DEX-ambiguous assignment carries `divisionNote`
 *   (never silently dropped).
 * - O-W4-4 (vocabulary): `permissionLevel` uses the six-level scale
 *   only. The mapping to the seven-word `permissions.ts` vocabulary
 *   is F2 work.
 * - O-W4-5 (R3 multi-step approval): `multiStepApproval` is recorded
 *   as PROPOSED until Daniel rules.
 *
 * HONESTY RULES (MAP §2.9 — enforced by this module, not by comment):
 * - No credential, key, token value, or signing-key material is ever
 *   a field. `createdBy.tokenRef` is a reference, never a value.
 *   validateWorkItem() refuses secret-shaped values recursively.
 * - No wallet address unless Daniel provides one (none is on record).
 * - No live-worker claim: `isLiveWork()` is false while `workerId`
 *   is null and the runtime is HOLD. An ACTIVE item is a record
 *   that dispatch was recorded — never a live worker.
 * - No measured number that was never measured: cost is an estimate
 *   until Resource State measures it; UNKNOWN is not zero.
 * - Chain status is LEGACY until the F3 server-side AuditTrail store
 *   lands and cross-links the Ledger's chain (§7.4). verifyLedgerChain
 *   returns VALID only when the caller passes `trailVerified: true`
 *   (the AuditTrail store confirmed the linkage). The Ledger's own
 *   in-worker chain is interim proof, labelled as such — never VALID
 *   on its own strength.
 *
 * MIGRATION STATE (MAP §6): Phase 1 read-only bridge only. The
 * bridge lives in src/work-ledger-bridge.ts and has no write path.
 * Dual-write cutover (Phase 2) and retirement (Phase 3) are NOT
 * implemented — each needs Daniel's explicit approval for that
 * specific step. IndexedDB is NOT touched (owner-gated). Nothing
 * here deletes, rewrites, or migrates any existing record.
 *
 * PERMISSIONS (MAP §4): no actor holds any Ledger capability until
 * F2 implements it and Daniel grants it. Until then the Ledger runs
 * in shadow / observe mode: evaluateLedgerWrite() returns the verdict
 * the target model WOULD give (ALLOW / DENY / WOULD-DENY per the
 * Permission Engine MAP), the verdict is recorded in the shadow log,
 * and a WOULD-DENY write proceeds ONLY when Daniel explicitly
 * authorized that specific write in his own chat turn. Enforcement
 * is OFF.
 */

import { resolvePrincipalAlias } from './principal-aliases';
import { SECRET_PATTERN, recordSafeText } from './secret-pattern';
import {
  CONSTITUTION_TRIBE_PRINCIPAL_IDS,
  type ConstitutionTribePrincipalId,
} from './principal-registry';

/* ------------------------------------------------------------------ */
/* Vocabularies — the closed sets the record is built from.           */
/* ------------------------------------------------------------------ */

/** Canonical Twelve Tribes. MANASSEH canonical, DAN legacy
 *  alias — see the header note on O-W4-12 (ruled 2026-12-14). */
/* Constitution §4.3 order, tribe- prefixed — single home
 * principal-registry (same 12 identities, function order). */
export const LEDGER_TRIBES: readonly ConstitutionTribePrincipalId[] =
  CONSTITUTION_TRIBE_PRINCIPAL_IDS;
export type LedgerTribe = ConstitutionTribePrincipalId;

/** The legacy alias id. Never stored: write boundaries resolve
 *  it to `tribe-manasseh` first; a raw Ledger write naming it
 *  is refused naming the canonical id (owner ruling
 *  2026-12-14). Historical records keep their original text;
 *  resolution happens at read/write boundaries. */
export const LEGACY_ALIAS_TRIBE_ID = 'tribe-dan';

/** Canonical Tribe → Divisions (Constitution §4.3). A Division has
 *  a mission area and its workers; it holds no permissions, registry
 *  entry, or seat of its own. */
export const LEDGER_DIVISIONS: Record<string, readonly string[]> = {
  'tribe-judah': ['Compass'],
  'tribe-issachar': ['Logos', 'Pathfinder'],
  'tribe-zebulun': ['Cipher', 'DEX', 'Trading', 'Yield', 'Arbitrage'],
  'tribe-manasseh': ['Sentinel'],
  'tribe-naphtali': ['Beacon'],
  'tribe-gad': ['Nexus', 'Foundation'],
  'tribe-asher': ['Treasury', 'Horizon'],
  'tribe-joseph': ['Forge'],
  'tribe-benjamin': ['Special Operations'],
  'tribe-reuben': ['Atlas Discovery'],
  'tribe-simeon': ['Atlas Relationship'],
  'tribe-levi': ['Governance & Preservation'],
};

/** v1.1 name kept visible until the Liquidity-vs-DEX ruling lands
 *  (O-W4-3). A Zebulun assignment recorded as Liquidity carries
 *  `divisionNote: 'LIQUIDITY_DEX_AMBIGUOUS'` — it is not dropped
 *  and not silently rewritten to DEX. */
export const LIQUIDITY_DIVISION_LEGACY_NAME = 'Liquidity';

export const WORK_ITEM_KINDS = ['MISSION', 'OBJECTIVE', 'SUBTASK', 'TASK'] as const;
export type WorkItemKind = (typeof WORK_ITEM_KINDS)[number];

export const INSTRUCTION_SOURCES = [
  'DANIEL_DIRECT',
  'FIRST_AUTOMATIC_RULE',
  'STAR_PROPOSAL',
  'TRIBE_PROPOSAL',
  'PARENT_MISSION',
  'FIRST_MISSION_PACKAGE',
] as const;
export type InstructionSource = (typeof INSTRUCTION_SOURCES)[number];

/** Mission lifecycle — exactly the 8 states in src/missions.ts. */
export const WORK_STATUSES = [
  'DRAFT',
  'QUEUED',
  'ACTIVE',
  'BLOCKED',
  'PAUSED',
  'COMPLETE',
  'FAILED',
  'CANCELED',
] as const;
export type WorkStatus = (typeof WORK_STATUSES)[number];

export const WORK_TERMINAL_STATUSES: readonly WorkStatus[] = ['COMPLETE', 'FAILED', 'CANCELED'];

/** The MISSION_TRANSITIONS allowlist (src/missions.ts:86, s21 §4).
 *  Any other transition is refused and the refusal recorded. */
export const WORK_TRANSITIONS: Record<WorkStatus, readonly WorkStatus[]> = {
  DRAFT: ['QUEUED', 'CANCELED'],
  QUEUED: ['ACTIVE', 'BLOCKED', 'PAUSED', 'CANCELED'],
  ACTIVE: ['BLOCKED', 'PAUSED', 'COMPLETE', 'FAILED', 'CANCELED'],
  BLOCKED: ['QUEUED', 'ACTIVE', 'CANCELED'],
  PAUSED: ['QUEUED', 'ACTIVE', 'CANCELED'],
  COMPLETE: [],
  FAILED: [],
  CANCELED: [],
};

export const SCHEDULING_STATES = ['READY', 'WAITING_DEPENDENCY', 'HELD', 'STARVED'] as const;
export type SchedulingState = (typeof SCHEDULING_STATES)[number];

export const WORK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
export type WorkPriority = (typeof WORK_PRIORITIES)[number];

/** Priority labels as the local stores spell them (Low/Medium/High/
 *  Critical) map to the Ledger enum on import — see the bridge. */
export const PRIORITY_LABEL_TO_ENUM: Record<string, WorkPriority> = {
  Low: 'LOW',
  Medium: 'MEDIUM',
  High: 'HIGH',
  Critical: 'CRITICAL',
};

export const WORK_RANKS = ['TRAINEE', 'APPRENTICE', 'CERTIFIED', 'TRUSTED', 'ELITE', 'MASTER'] as const;
export type WorkRank = (typeof WORK_RANKS)[number];

/** The 8-level capability ladder (§9) — capability, not authority:
 *  a ladder level never overrides a permission level, and a
 *  permission never grants a ladder level. */
export const CAPABILITY_LADDER_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export type CapabilityLadderLevel = (typeof CAPABILITY_LADDER_LEVELS)[number];

/** The six-level permission scale (Capability Model §3). This is the
 *  permission the mission REQUIRES and, once granted, the level it
 *  was GRANTED at. It is not itself a grant. */
export const PERMISSION_LEVELS = [
  'NONE',
  'READ',
  'READ_WRITE',
  'READ_WRITE_APPROVAL',
  'EXECUTE_APPROVAL',
  'OWNER_ONLY',
] as const;
export type PermissionLevel = (typeof PERMISSION_LEVELS)[number];

export const ASSIGNMENT_STATES = [
  'UNASSIGNED',
  'ASSIGNED',
  'ACTIVE',
  'PAUSED',
  'COMPLETE',
  'FAILED',
  'RELEASED',
] as const;
export type AssignmentState = (typeof ASSIGNMENT_STATES)[number];

export const APPROVAL_STATUSES = ['PENDING', 'APPROVED', 'DENIED'] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const RETENTION_CLASSES = ['OPERATIONAL', 'APPROVAL_PROTECTED', 'ARCHIVED'] as const;
export type RetentionClass = (typeof RETENTION_CLASSES)[number];

/** F3 chain status per verifyAuditChain (src/audit-trail.ts). */
export const CHAIN_STATUSES = ['VALID', 'LEGACY', 'TAMPERED'] as const;
export type ChainStatus = (typeof CHAIN_STATUSES)[number];

/** Actor kinds the Ledger recognises on a write. Angels are
 *  recognised as a kind but hold no capability until RQ5 is ruled
 *  (MAP §4.1) — an Angel write evaluates to WOULD-DENY
 *  (unknown-actor until the ruling lands). */
export const LEDGER_ACTOR_KINDS = [
  'owner',
  'star',
  'angel',
  'tribe-principal',
  'supervisor',
  'worker',
  'micro-worker',
  'screen',
  'system',
] as const;
export type LedgerActorKind = (typeof LEDGER_ACTOR_KINDS)[number];

/** Review windows (s22 §6), in working sessions. Critical is
 *  immediate (0). A QUEUED item past its window without dispatch
 *  becomes STARVED. */
export const REVIEW_WINDOW_SESSIONS: Record<WorkPriority, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 3,
  LOW: 7,
};

/** Routing fallback order (s19 §5) actually applied. A skipped step
 *  records why — a reordering without a recorded reason is not
 *  allowed. */
export const ROUTING_FALLBACK_ORDER = [
  'best-capable',
  'free-capacity',
  'fastest-acceptable',
  'privacy-permitted',
  'fallback',
  'local',
] as const;
export type RoutingFallbackStep = (typeof ROUTING_FALLBACK_ORDER)[number];

/* ------------------------------------------------------------------ */
/* The canonical Work Item record (MAP §2 — the full ruled field set). */
/* Every field is named so routing, scheduling, escalation, audit,    */
/* Mission Control, the Worker Registry, and the Mission Engine can   */
/* all join on the same record without re-deriving it.                 */
/* ------------------------------------------------------------------ */

export interface WorkItemClassification {
  type: string;
  category: string;
  subcategory: string;
}

export interface WorkItemRoutingDecision {
  outcome: 'ROUTED' | 'ROUTED_WITH_FALLBACK' | 'BLOCKED' | 'DEFERRED';
  candidate: string | null;
  tribe: string | null;
  workerId: string | null;
  scope: string | null;
  timeBound: { notBefore: number | null; notAfter: number | null } | null;
  reason: string;
  fallbackStepsTaken: string[];
  firstChoiceFailure: string | null;
}

export interface WorkItemRoutingOrder {
  steps: RoutingFallbackStep[];
  /** Why a step was skipped, keyed by step — a skipped step without
   *  a recorded reason is not allowed. */
  skipped: Partial<Record<RoutingFallbackStep, string>>;
}

export interface WorkItemQueueOrder {
  /** (1) dependency readiness, (2) priority, (3) queue age (older
   *  first within priority), (4) cost (free capacity first). */
  dependencyReady: boolean;
  priority: WorkPriority;
  queuedAt: number;
  costRank: number;
  /** Every reordering is recorded with its reason. */
  reorderReason: string | null;
}

export interface WorkItemReviewWindow {
  /** Working sessions allowed from READY before the item is STARVED. */
  sessions: number;
  /** ms epoch by which the window passes, or null for immediate. */
  dueAt: number | null;
}

export interface WorkItemTimeBound {
  notBefore: number | null;
  notAfter: number | null;
}

export interface WorkItemCostEstimate {
  estimatedAmount: number;
  currency: string;
  /** Always "estimate — no measured spend" until measured. */
  basis: string;
  budgetCap: number | null;
}

export interface WorkItemCostActual {
  amount: number;
  currency: string;
  provider: string;
  measuredAt: number;
}

export interface WorkItemWorkspace {
  kind: 'CONTROL_PLANE_SANDBOX' | 'GITHUB_ACTIONS' | null;
  ref: string | null;
  scopeNote: string | null;
}

export interface WorkItemArtifact {
  kind: string;
  ref: string;
  uri: string | null;
  createdBy: string;
  createdAt: number;
  hash: string | null;
}

export interface WorkItemTestEvidence {
  check: string;
  result: 'PASS' | 'FAIL';
  evidenceRef: string;
  runAt: number;
  runBy: string;
}

export interface WorkItemCompletionEvidence {
  summary: string;
  artifactRefs: string[];
  testEvidenceRefs: string[];
  securityEvidenceRefs: string[];
  costRecord: WorkItemCostActual | WorkItemCostEstimate | null;
  /** Daniel's acceptance — required to COMPLETE. */
  acceptedByOwner: boolean;
}

export interface WorkItemFailureRecord {
  reason: string;
  evidenceOfWhatWasTried: string;
  partialOutputsPreserved: string[];
  escalationRef: string | null;
}

export interface WorkItemBlocker {
  blockerReason: string;
  evidence: string | null;
  escalationLane: string | null;
}

export interface WorkItemPauseRecord {
  pausedBy: string;
  reason: string;
  resumeCondition: string | null;
}

export interface WorkItemCancelRecord {
  canceledBy: string;
  reason: string;
  partialWorkDisposition: string;
}

export interface WorkItemApproval {
  approvedBy: 'owner';
  scope: string;
  reason: string;
  channel: string;
  ref: string | null;
}

export interface WorkItemOwnerGatedDecision {
  decision: string;
  decidedBy: 'owner';
  decidedAt: number;
  channel: string;
  ref: string | null;
  outcome: string;
}

export interface WorkItemMultiStepApproval {
  /** R3 (F5 matrix, PROPOSED): card-plus-second-confirmation for
   *  financial classes, github-code, device WRITE, cloud-compute
   *  WRITE. Recorded as proposed, not as settled. */
  status: 'PROPOSED' | 'RULED';
  required: boolean;
  classes: string[];
}

export interface WorkItemProvenance {
  source: string;
  sourceRef: string | null;
  fetchedAt: number | null;
  freshness: string | null;
  truth: string | null;
  note: string | null;
}

/** One transition in the append-only history. A transition without
 *  a note is incomplete. History is never deleted. */
export interface WorkHistoryRow {
  workId: string;
  /** Monotonic per-item sequence; a gap is TAMPERED, not a skip. */
  seq: number;
  /** ms epoch. */
  at: number;
  from: WorkStatus | null;
  to: WorkStatus;
  note: string;
  actor: string;
  /** F3 linkage: hash of the previous row's canonical content
   *  (or 'GENESIS' for seq 0); hash is SHA-256 of this row's
   *  canonical content plus prevHash. */
  prevHash: string;
  hash: string;
}

export interface WorkItemAuditChain {
  prevHash: string;
  hash: string;
  chainPosition: number;
  chainStatus: ChainStatus;
  /** Why the status is what it is — e.g. LEGACY: "server AuditTrail
   *  store not landed; in-worker chain is the interim proof". */
  chainNote: string;
}

export interface WorkItemCreatedBy {
  actorKind: LedgerActorKind;
  actorId: string;
  /** Bound to the F1 token/session that authorized the write — not
   *  a self-asserted string. Until F1 sessions exist on the write
   *  path, this records the honest state (see §7.2). */
  sessionRef: string;
  /** A token REFERENCE, never a token value. */
  tokenRef: string | null;
}

export interface WorkItem {
  /* 2.1 Identity and lineage */
  workId: string;
  parentWorkId: string | null;
  missionId: string | null;
  kind: WorkItemKind;
  title: string;
  objective: string;
  scope: string;
  /* 2.2 Origin */
  originatingInstruction: string | null;
  instructionSource: InstructionSource;
  instructionRef: string | null;
  starInterpretation: string | null;
  classification: WorkItemClassification | null;
  /* 2.3 Ownership */
  tribe: LedgerTribe | null;
  division: string | null;
  divisionNote: string | null;
  supervisorId: string | null;
  workerId: string | null;
  microWorkerIds: string[];
  assignmentState: AssignmentState;
  assignedAt: number | null;
  assignmentUpdatedAt: number | null;
  /* 2.4 Status, priority, rank, capability */
  status: WorkStatus;
  schedulingState: SchedulingState;
  priority: WorkPriority;
  rankRequired: WorkRank | null;
  capabilitiesRequired: string[];
  capabilityLadderLevel: CapabilityLadderLevel | null;
  permissionLevel: PermissionLevel;
  permissionDomain: string | null;
  /* 2.5 Dependencies, routing, scheduling */
  dependsOn: string[];
  dependents: string[];
  routingDecision: WorkItemRoutingDecision | null;
  routingOrder: WorkItemRoutingOrder | null;
  queueOrder: WorkItemQueueOrder | null;
  reviewWindow: WorkItemReviewWindow | null;
  timeBound: WorkItemTimeBound | null;
  costEstimate: WorkItemCostEstimate | null;
  costActual: WorkItemCostActual | null;
  quotaWindow: string | null;
  /* 2.6 Workspace, branch, artifacts, evidence */
  workspace: WorkItemWorkspace | null;
  branch: string | null;
  artifacts: WorkItemArtifact[];
  completionEvidence: WorkItemCompletionEvidence | null;
  testEvidence: WorkItemTestEvidence[] | null;
  securityEvidence: WorkItemTestEvidence[] | null;
  failureRecord: WorkItemFailureRecord | null;
  blocker: WorkItemBlocker | null;
  pauseRecord: WorkItemPauseRecord | null;
  cancelRecord: WorkItemCancelRecord | null;
  /* 2.7 Approvals and owner-gated decisions */
  approvalStatus: ApprovalStatus;
  approvals: WorkItemApproval[];
  ownerGatedDecisions: WorkItemOwnerGatedDecision[];
  approvalRequired: boolean;
  ownerDecisionRequired: string | null;
  multiStepApproval: WorkItemMultiStepApproval | null;
  /* 2.8 Provenance, cost, audit linkage, timestamps */
  provenance: WorkItemProvenance;
  history: WorkHistoryRow[];
  auditChain: WorkItemAuditChain;
  auditRefs: string[];
  createdAt: number;
  updatedAt: number;
  createdBy: WorkItemCreatedBy;
  version: number;
  retention: RetentionClass;
  supersedes: string | null;
  supersededBy: string | null;
}

/** The exact field list, for the schema contract test: a field
 *  added, removed, or renamed without updating MAP §2 (or its
 *  successor build doc) and the schema validation is a merge-block
 *  (MAP §9.2). */
export const WORK_ITEM_FIELDS: readonly string[] = [
  'workId', 'parentWorkId', 'missionId', 'kind', 'title', 'objective', 'scope',
  'originatingInstruction', 'instructionSource', 'instructionRef',
  'starInterpretation', 'classification',
  'tribe', 'division', 'divisionNote', 'supervisorId', 'workerId',
  'microWorkerIds', 'assignmentState', 'assignedAt', 'assignmentUpdatedAt',
  'status', 'schedulingState', 'priority', 'rankRequired',
  'capabilitiesRequired', 'capabilityLadderLevel', 'permissionLevel',
  'permissionDomain',
  'dependsOn', 'dependents', 'routingDecision', 'routingOrder',
  'queueOrder', 'reviewWindow', 'timeBound', 'costEstimate', 'costActual',
  'quotaWindow',
  'workspace', 'branch', 'artifacts', 'completionEvidence', 'testEvidence',
  'securityEvidence', 'failureRecord', 'blocker', 'pauseRecord', 'cancelRecord',
  'approvalStatus', 'approvals', 'ownerGatedDecisions', 'approvalRequired',
  'ownerDecisionRequired', 'multiStepApproval',
  'provenance', 'history', 'auditChain', 'auditRefs', 'createdAt',
  'updatedAt', 'createdBy', 'version', 'retention', 'supersedes',
  'supersededBy',
] as const;

/* ------------------------------------------------------------------ */
/* Minting — workId format (O-W4-2, build choice, not a ruling).      */
/* ------------------------------------------------------------------ */

function slugTitle(title: string): string {
  const raw = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return raw.slice(0, 32) || 'work';
}

/** Mint a canonical workId. Stable across devices, never reused —
 *  including after retirement/cancellation. The random suffix is
 *  generated with crypto.getRandomValues when available; callers
 *  that need determinism (tests) pass `random`. */
export function mintWorkId(
  title: string,
  opts: { nowMs?: number; random?: string } = {},
): string {
  const nowMs = opts.nowMs ?? Date.now();
  let random = opts.random;
  if (!random) {
    const bytes = new Uint8Array(3);
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      globalThis.crypto.getRandomValues(bytes);
      random = Array.from(bytes)
        .map((b) => b.toString(36).padStart(2, '0'))
        .join('')
        .slice(0, 4);
    } else {
      random = Math.floor(Math.random() * 1679616)
        .toString(36)
        .padStart(4, '0');
    }
  }
  return `work-${slugTitle(title)}-${nowMs.toString(36)}-${random}`;
}

/* ------------------------------------------------------------------ */
/* Creation — a new Work Item starts DRAFT / PENDING / UNASSIGNED.    */
/* ------------------------------------------------------------------ */

export interface CreateWorkItemInput {
  title: string;
  objective: string;
  scope?: string;
  kind?: WorkItemKind;
  parentWorkId?: string | null;
  missionId?: string | null;
  originatingInstruction: string;
  instructionSource: InstructionSource;
  instructionRef?: string | null;
  starInterpretation?: string | null;
  tribe?: LedgerTribe | null;
  createdBy: WorkItemCreatedBy;
  nowMs?: number;
  workId?: string;
}

export function createWorkItem(input: CreateWorkItemInput): WorkItem {
  // DAN → MANASSEH (owner ruling 2026-12-14): items are born
  // canonical; validateWorkItem still refuses raw alias writes
  // that bypass this boundary.
  if (input.tribe) input = { ...input, tribe: resolvePrincipalAlias(input.tribe) as LedgerTribe };
  const nowMs = input.nowMs ?? Date.now();
  const workId = input.workId ?? mintWorkId(input.title, { nowMs });
  const item: WorkItem = {
    workId,
    parentWorkId: input.parentWorkId ?? null,
    missionId: input.missionId ?? workId,
    kind: input.kind ?? 'MISSION',
    title: input.title,
    objective: input.objective,
    scope: input.scope ?? '',
    originatingInstruction: input.originatingInstruction,
    instructionSource: input.instructionSource,
    instructionRef: input.instructionRef ?? null,
    starInterpretation: input.starInterpretation ?? null,
    classification: null,
    tribe: input.tribe ?? null,
    division: null,
    divisionNote: null,
    supervisorId: null,
    workerId: null,
    microWorkerIds: [],
    assignmentState: 'UNASSIGNED',
    assignedAt: null,
    assignmentUpdatedAt: null,
    status: 'DRAFT',
    schedulingState: 'HELD',
    priority: 'MEDIUM',
    rankRequired: null,
    capabilitiesRequired: [],
    capabilityLadderLevel: null,
    permissionLevel: 'READ',
    permissionDomain: null,
    dependsOn: [],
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
    approvalStatus: 'PENDING',
    approvals: [],
    ownerGatedDecisions: [],
    approvalRequired: true,
    ownerDecisionRequired: null,
    multiStepApproval: null,
    provenance: {
      source: 'work-ledger',
      sourceRef: input.instructionRef ?? null,
      fetchedAt: nowMs,
      freshness: 'current',
      truth: 'UNVERIFIED',
      note: null,
    },
    history: [],
    auditChain: {
      prevHash: 'GENESIS',
      hash: 'GENESIS',
      chainPosition: 0,
      chainStatus: 'LEGACY',
      chainNote:
        'Server-side AuditTrail store not landed; the Ledger chain is the interim proof (MAP §7.4).',
    },
    auditRefs: [],
    createdAt: nowMs,
    updatedAt: nowMs,
    createdBy: input.createdBy,
    version: 1,
    retention: 'OPERATIONAL',
    supersedes: null,
    supersededBy: null,
  };
  return item;
}

/* ------------------------------------------------------------------ */
/* Validation — every field in MAP §2 validates; unknown fields are   */
/* refused, not ignored; secret-shaped values are refused recursively. */
/* ------------------------------------------------------------------ */

const SECRET_SHAPED_KEYS = [
  'password',
  'secret',
  'token',
  'apikey',
  'api_key',
  'privatekey',
  'private_key',
  'credential',
  'auth',
  'bearer',
  'session',
  'cookie',
];

function isSecretShapedKey(key: string): boolean {
  const lower = key.toLowerCase().replace(/[^a-z]/g, '');
  return SECRET_SHAPED_KEYS.some((s) => lower.includes(s));
}

/** A value is secret-shaped when it is a string under a
 *  secret-shaped key, or an object/array containing one. Token and
 *  session REFERENCES (`tokenRef`, `sessionRef`) are allowed — they
 *  name a token/session, they are not the token. A reference is
 *  short: an over-long "reference" is a smuggled value and is
 *  refused. */
export function findSecretShapedValue(value: unknown, path = ''): string | null {
  // Wave9 depth: (1) a secret-shaped string VALUE is refused
  // wherever it sits — previously only secret-shaped KEYS were
  // checked, so a secret-shaped title value passed validation into the
  // record; (2) cyclic/over-deep values refuse instead of
  // overflowing the stack (a throw in validation is fail-open
  // at any caller that catches broadly); (3) a token/session
  // reference that is itself secret-shaped is a value, not a ref.
  const scan = (v: unknown, p: string, depth: number, seen: WeakSet<object>): string | null => {
    if (v === null || v === undefined) return null;
    if (typeof v === 'string') {
      return SECRET_PATTERN.test(v) ? (p || '(value)') : null;
    }
    if (typeof v !== 'object') return null;
    if (depth > 32 || seen.has(v)) return `${p || '(value)'} (cyclic or over-deep value refused)`;
    seen.add(v);
    try {
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i += 1) {
        const hit = scan(v[i], `${p}[${i}]`, depth + 1, seen);
        if (hit) return hit;
      }
      return null;
    }
    const obj = v as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      const childPath = p ? `${p}.${key}` : key;
      if (key === 'tokenRef' || key === 'sessionRef') {
        // A reference is short. A long "reference" is a smuggled value.
        if (typeof obj[key] === 'string' &&
            ((obj[key] as string).length > 128 || SECRET_PATTERN.test(obj[key] as string))) {
          return `${childPath} (over-long or secret-shaped reference)`;
        }
        continue;
      }
      if (isSecretShapedKey(key) && typeof obj[key] === 'string' && (obj[key] as string).length > 0) {
        return childPath;
      }
      const hit = scan(obj[key], childPath, depth + 1, seen);
      if (hit) return hit;
    }
    return null;
    } finally {
      seen.delete(v); // shared references (DAG) are not cycles
    }
  };
  return scan(value, path, 0, new WeakSet());
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Validate a Work Item against the MAP §2 contract. Unknown fields
 *  are refused, not ignored (MAP §9.1). Returns every error found,
 *  so a caller can report the whole gap at once. */
export function validateWorkItem(value: unknown): ValidationResult {
  const errors: string[] = [];
  if (!isRecord(value)) {
    return { ok: false, errors: ['Work Item must be an object.'] };
  }
  for (const key of Object.keys(value)) {
    if (!(WORK_ITEM_FIELDS as readonly string[]).includes(key)) {
      errors.push(`Unknown field refused: ${key}.`);
    }
  }
  const item = value as Partial<WorkItem>;
  if (typeof item.workId !== 'string' || item.workId.length === 0) {
    errors.push('workId is required and must be a non-empty string.');
  }
  if (item.parentWorkId !== null && item.parentWorkId !== undefined && typeof item.parentWorkId !== 'string') {
    errors.push('parentWorkId must be a string or null.');
  }
  if (item.kind !== undefined && !(WORK_ITEM_KINDS as readonly string[]).includes(item.kind as string)) {
    errors.push(`kind must be one of ${WORK_ITEM_KINDS.join(', ')}.`);
  }
  if (typeof item.title !== 'string' || item.title.trim().length === 0) {
    errors.push('title is required and must be a non-empty string.');
  }
  if (typeof item.objective !== 'string' || item.objective.trim().length === 0) {
    errors.push('objective is required — what "done" means — before a mission leaves DRAFT.');
  }
  if (
    item.originatingInstruction !== null &&
    item.originatingInstruction !== undefined &&
    typeof item.originatingInstruction !== 'string'
  ) {
    errors.push('originatingInstruction must be a string or null.');
  }
  if (
    item.instructionSource !== undefined &&
    !(INSTRUCTION_SOURCES as readonly string[]).includes(item.instructionSource as string)
  ) {
    errors.push(`instructionSource must be one of ${INSTRUCTION_SOURCES.join(', ')}.`);
  }
  if (item.tribe !== null && item.tribe !== undefined) {
    if (!(LEDGER_TRIBES as readonly string[]).includes(item.tribe as string)) {
      if ((item.tribe as string) === LEGACY_ALIAS_TRIBE_ID) {
        errors.push(
          'tribe-dan is a legacy alias of tribe-manasseh (owner ruling 2026-12-14): resolve DAN → MANASSEH before writing; the Ledger stores canonical ids only.',
        );
      } else {
        errors.push(`tribe must be one of the Twelve Tribes or null; got ${String(item.tribe)}.`);
      }
    }
    if (item.division !== null && item.division !== undefined && typeof item.tribe === 'string') {
      const divisions = LEDGER_DIVISIONS[item.tribe] ?? [];
      if (
        !divisions.includes(item.division) &&
        item.division !== LIQUIDITY_DIVISION_LEGACY_NAME
      ) {
        errors.push(
          `division ${item.division} is not a Division of ${item.tribe}; divisions hold no permissions of their own.`,
        );
      }
      if (item.division === LIQUIDITY_DIVISION_LEGACY_NAME && !item.divisionNote) {
        errors.push(
          'division Liquidity is Liquidity/DEX-ambiguous (O-W4-3) and requires a divisionNote; it is never silently dropped.',
        );
      }
    }
  }
  if (item.status !== undefined && !(WORK_STATUSES as readonly string[]).includes(item.status as string)) {
    errors.push(`status must be one of ${WORK_STATUSES.join(', ')}.`);
  }
  if (
    item.schedulingState !== undefined &&
    !(SCHEDULING_STATES as readonly string[]).includes(item.schedulingState as string)
  ) {
    errors.push(`schedulingState must be one of ${SCHEDULING_STATES.join(', ')}.`);
  }
  if (item.priority !== undefined && !(WORK_PRIORITIES as readonly string[]).includes(item.priority as string)) {
    errors.push(`priority must be one of ${WORK_PRIORITIES.join(', ')}.`);
  }
  if (
    item.rankRequired !== null &&
    item.rankRequired !== undefined &&
    !(WORK_RANKS as readonly string[]).includes(item.rankRequired as string)
  ) {
    errors.push(`rankRequired must be one of ${WORK_RANKS.join(', ')} or null.`);
  }
  if (
    item.capabilityLadderLevel !== null &&
    item.capabilityLadderLevel !== undefined &&
    !(CAPABILITY_LADDER_LEVELS as readonly number[]).includes(item.capabilityLadderLevel as number)
  ) {
    errors.push('capabilityLadderLevel must be 1–8 or null.');
  }
  if (
    item.permissionLevel !== undefined &&
    !(PERMISSION_LEVELS as readonly string[]).includes(item.permissionLevel as string)
  ) {
    errors.push(`permissionLevel must be one of ${PERMISSION_LEVELS.join(', ')}.`);
  }
  if (
    item.assignmentState !== undefined &&
    !(ASSIGNMENT_STATES as readonly string[]).includes(item.assignmentState as string)
  ) {
    errors.push(`assignmentState must be one of ${ASSIGNMENT_STATES.join(', ')}.`);
  }
  if (item.approvalStatus !== undefined && !(APPROVAL_STATUSES as readonly string[]).includes(item.approvalStatus as string)) {
    errors.push(`approvalStatus must be one of ${APPROVAL_STATUSES.join(', ')}.`);
  }
  if (Array.isArray(item.dependsOn)) {
    if (item.dependsOn.includes(item.workId as string)) {
      errors.push('A Work Item cannot depend on itself.');
    }
    if (new Set(item.dependsOn).size !== item.dependsOn.length) {
      errors.push('dependsOn contains a duplicate workId.');
    }
  } else if (item.dependsOn !== undefined) {
    errors.push('dependsOn must be an array of workIds.');
  }
  if (
    item.status === 'COMPLETE' &&
    (item.completionEvidence === null || item.completionEvidence === undefined)
  ) {
    errors.push('COMPLETE requires completionEvidence (D9) — the ACTIVE → COMPLETE transition is refused without it.');
  }
  if (item.status === 'BLOCKED' && (item.blocker === null || item.blocker === undefined)) {
    errors.push('A BLOCKED mission without a named blocker is malformed and must be returned for completion.');
  }
  if (typeof item.version !== 'number' || !Number.isInteger(item.version) || item.version < 1) {
    errors.push('version must be an integer >= 1 (optimistic concurrency).');
  }
  if (typeof item.createdAt !== 'number' || typeof item.updatedAt !== 'number') {
    errors.push('createdAt and updatedAt must be millisecond-epoch numbers — the Ledger has one timestamp format.');
  }
  if (item.auditChain !== undefined) {
    if (!(CHAIN_STATUSES as readonly string[]).includes(item.auditChain.chainStatus as string)) {
      errors.push(`auditChain.chainStatus must be one of ${CHAIN_STATUSES.join(', ')}.`);
    }
    if (item.auditChain.chainStatus === 'VALID' && !item.auditChain.chainNote) {
      errors.push('A VALID chainStatus must carry a chainNote naming the AuditTrail confirmation.');
    }
  }
  if (Array.isArray(item.history)) {
    for (let i = 0; i < item.history.length; i += 1) {
      const row = item.history[i];
      if (row.seq !== i) {
        errors.push(`history row ${i} has seq ${row.seq} — sequence numbers are monotonic per item; a gap is TAMPERED.`);
      }
      if (!row.note || row.note.trim().length === 0) {
        errors.push(`history row ${i} has no note — a transition without a note is incomplete.`);
      }
    }
  }
  const secretPath = findSecretShapedValue(value);
  if (secretPath) {
    errors.push(`Secret-shaped value refused at ${secretPath}: the Ledger never carries credentials, keys, or token values.`);
  }
  return { ok: errors.length === 0, errors };
}

/* ------------------------------------------------------------------ */
/* Transitions — the lifecycle (s21 §3–§4) plus the evidence table.   */
/* A refused transition is refused with its reason, and the refusal   */
/* is itself a recordable event — never a silent no.                   */
/* ------------------------------------------------------------------ */

export interface TransitionRequest {
  to: WorkStatus;
  note: string;
  actor: string;
  /** Required when the transition needs owner evidence/approval. */
  completionEvidence?: WorkItemCompletionEvidence | null;
  blocker?: WorkItemBlocker | null;
  failureRecord?: WorkItemFailureRecord | null;
  pauseRecord?: WorkItemPauseRecord | null;
  cancelRecord?: WorkItemCancelRecord | null;
  nowMs?: number;
}

export interface TransitionResult {
  ok: boolean;
  item: WorkItem | null;
  refusal: string | null;
}

export function transitionWorkItem(item: WorkItem, req: TransitionRequest): TransitionResult {
  const refuse = (reason: string): TransitionResult => ({ ok: false, item: null, refusal: reason });
  if (item.auditChain.chainStatus === 'TAMPERED') {
    return refuse(
      `Work Item ${item.workId} is TAMPERED and frozen: no further transitions until Daniel rules.`,
    );
  }
  if (!req.note || req.note.trim().length === 0) {
    return refuse('A transition without a note is incomplete — state the change in words.');
  }
  if (!WORK_TRANSITIONS[item.status].includes(req.to)) {
    return refuse(
      `Transition ${item.status} → ${req.to} is not in the allowlist (s21 §4). Terminal states have no exit, ever.`,
    );
  }
  if (item.status === 'DRAFT' && req.to === 'QUEUED' && item.approvalStatus !== 'APPROVED') {
    return refuse(
      'A PENDING mission cannot queue and a DENIED mission cannot queue (s21 §4 rule 5): DRAFT → QUEUED needs approvalStatus APPROVED.',
    );
  }
  if (req.to === 'COMPLETE') {
    const evidence = req.completionEvidence ?? item.completionEvidence;
    if (!evidence) {
      return refuse(
        'COMPLETE requires completionEvidence (D9): the ACTIVE → COMPLETE transition is refused without it.',
      );
    }
    if (!evidence.acceptedByOwner) {
      return refuse('COMPLETE requires Daniel\'s acceptance in the completion evidence.');
    }
  }
  if (req.to === 'BLOCKED' && !req.blocker && !item.blocker) {
    return refuse('A BLOCKED mission without a named blocker is malformed — name the blocker.');
  }
  const nowMs = req.nowMs ?? Date.now();
  const next: WorkItem = {
    ...item,
    status: req.to,
    updatedAt: nowMs,
    version: item.version + 1,
    completionEvidence:
      req.to === 'COMPLETE' ? (req.completionEvidence ?? item.completionEvidence) : item.completionEvidence,
    blocker: req.to === 'BLOCKED' ? (req.blocker ?? item.blocker) : req.to === 'QUEUED' || req.to === 'ACTIVE' ? null : item.blocker,
    failureRecord: req.to === 'FAILED' ? (req.failureRecord ?? item.failureRecord) : item.failureRecord,
    pauseRecord: req.to === 'PAUSED' ? (req.pauseRecord ?? item.pauseRecord) : item.pauseRecord,
    cancelRecord: req.to === 'CANCELED' ? (req.cancelRecord ?? item.cancelRecord) : item.cancelRecord,
    schedulingState:
      req.to === 'QUEUED'
        ? item.schedulingState === 'HELD'
          ? 'READY'
          : item.schedulingState
        : req.to === 'ACTIVE'
          ? 'READY'
          : item.schedulingState,
    history: [
      ...item.history,
      {
        workId: item.workId,
        seq: item.history.length,
        at: nowMs,
        from: item.status,
        to: req.to,
        note: req.note,
        actor: resolvePrincipalAlias(req.actor), // DAN → MANASSEH
        prevHash: item.history.length > 0 ? item.history[item.history.length - 1].hash : 'GENESIS',
        hash: '',
      },
    ],
  };
  return { ok: true, item: next, refusal: null };
}

/* ------------------------------------------------------------------ */
/* Optimistic concurrency — a write naming a stale version is refused */
/* and the refusal recorded. Two writers never silently overwrite     */
/* each other (matters for parallel work, s22 §7).                     */
/* ------------------------------------------------------------------ */

export interface WriteResult {
  ok: boolean;
  item: WorkItem | null;
  refusal: string | null;
}

/** Apply a field patch to a Work Item at an expected version. The
 *  patch may not touch workId, history, auditChain, version,
 *  createdAt, or createdBy — those move only through the Ledger's
 *  own operations. */
const WRITE_PROTECTED_FIELDS = [
  'workId',
  'history',
  'auditChain',
  'version',
  'createdAt',
  'createdBy',
] as const;

export function applyWrite(
  item: WorkItem,
  expectedVersion: number,
  patch: Partial<WorkItem>,
  note: string,
  actor: string,
  nowMs: number = Date.now(),
): WriteResult {
  const refuse = (reason: string): WriteResult => ({ ok: false, item: null, refusal: reason });
  if (item.auditChain.chainStatus === 'TAMPERED') {
    return refuse(`Work Item ${item.workId} is TAMPERED and frozen: no further writes until Daniel rules.`);
  }
  if (expectedVersion !== item.version) {
    return refuse(
      `Stale version: write named version ${expectedVersion} but the item is at version ${item.version}. Re-read and retry — two writers never silently overwrite each other.`,
    );
  }
  for (const field of WRITE_PROTECTED_FIELDS) {
    if (field in patch && (patch as unknown as Record<string, unknown>)[field] !== (item as unknown as Record<string, unknown>)[field]) {
      return refuse(`Field ${field} is Ledger-managed and cannot be written directly.`);
    }
  }
  if (!note || note.trim().length === 0) {
    return refuse('A write without a note is incomplete — state the change in words.');
  }
  if (patch.tribe) patch = { ...patch, tribe: resolvePrincipalAlias(patch.tribe) as LedgerTribe };
  actor = resolvePrincipalAlias(actor);
  const next: WorkItem = {
    ...item,
    ...patch,
    workId: item.workId,
    history: item.history,
    auditChain: item.auditChain,
    version: item.version + 1,
    updatedAt: nowMs,
  };
  const check = validateWorkItem(next);
  if (!check.ok) {
    return refuse(`Write refused by schema validation: ${check.errors.join(' ')}`);
  }
  return { ok: true, item: next, refusal: null };
}

/* ------------------------------------------------------------------ */
/* Dependencies — a cycle can never dispatch, so it must never be     */
/* storable. `dependents` is a derived index, rebuilt from            */
/* `dependsOn`, never hand-edited.                                     */
/* ------------------------------------------------------------------ */

/** True when adding `dependsOn` edges to `workId` would create a
 *  cycle in the graph formed by `items`. */
export function wouldCreateDependencyCycle(
  items: Pick<WorkItem, 'workId' | 'dependsOn'>[],
  workId: string,
  dependsOn: string[],
): boolean {
  const edges = new Map<string, string[]>();
  for (const item of items) {
    edges.set(item.workId, [...item.dependsOn]);
  }
  edges.set(workId, [...dependsOn]);
  // A cycle exists when workId is reachable from one of its own
  // dependencies (walk the graph from each new dependency).
  const visited = new Set<string>();
  const stack = [...dependsOn];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    if (current === workId) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    for (const next of edges.get(current) ?? []) {
      stack.push(next);
    }
  }
  return false;
}

/** Rebuild the derived `dependents` index for every item from all
 *  items' `dependsOn`. Stored as a cached index for queries. */
export function rebuildDependents(items: WorkItem[]): WorkItem[] {
  const dependentsOf = new Map<string, string[]>();
  for (const item of items) {
    for (const dep of item.dependsOn) {
      const list = dependentsOf.get(dep) ?? [];
      if (!list.includes(item.workId)) list.push(item.workId);
      dependentsOf.set(dep, list);
    }
  }
  return items.map((item) => ({
    ...item,
    dependents: [...(dependentsOf.get(item.workId) ?? [])].sort(),
  }));
}

/** The blocking dependencies of an item: dependsOn entries whose
 *  target is not COMPLETE. Dispatch is blocked on unmet
 *  dependencies (s22 §3) — the record names the blocking
 *  dependency and its state. */
export function blockingDependencies(
  item: WorkItem,
  byId: Map<string, WorkItem>,
): { workId: string; status: WorkStatus | 'MISSING' }[] {
  const blocking: { workId: string; status: WorkStatus | 'MISSING' }[] = [];
  for (const depId of item.dependsOn) {
    const dep = byId.get(depId);
    if (!dep) {
      blocking.push({ workId: depId, status: 'MISSING' });
    } else if (dep.status !== 'COMPLETE') {
      blocking.push({ workId: depId, status: dep.status });
    }
  }
  return blocking;
}

/* ------------------------------------------------------------------ */
/* Queue order (s22 §5.1) and review windows (s22 §6).                */
/* ------------------------------------------------------------------ */

/** Queue order: (1) dependency readiness, (2) priority, (3) queue
 *  age (older first within priority), (4) cost (free capacity
 *  first). Returns a negative number when `a` dispatches before `b`. */
export function compareQueueOrder(a: WorkItem, b: WorkItem, byId: Map<string, WorkItem>): number {
  const aBlocked = blockingDependencies(a, byId).length > 0;
  const bBlocked = blockingDependencies(b, byId).length > 0;
  if (aBlocked !== bBlocked) return aBlocked ? 1 : -1;
  const priorityRank: Record<WorkPriority, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
  if (priorityRank[a.priority] !== priorityRank[b.priority]) {
    return priorityRank[a.priority] - priorityRank[b.priority];
  }
  if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
  const aCost = a.costEstimate?.estimatedAmount ?? 0;
  const bCost = b.costEstimate?.estimatedAmount ?? 0;
  return aCost - bCost;
}

/** The review window for an item (s22 §6). Critical is immediate;
 *  High within one working session of READY; Medium within three;
 *  Low within one week. `sessionMs` is the length of one working
 *  session in ms for the dueAt computation (a working session is a
 *  Daniel working session, not a wall-clock day — the caller names
 *  its length; the default is one day). */
export function reviewWindowFor(item: WorkItem, sessionMs = 24 * 60 * 60 * 1000): WorkItemReviewWindow {
  const sessions = REVIEW_WINDOW_SESSIONS[item.priority];
  return {
    sessions,
    dueAt: sessions === 0 ? item.updatedAt : item.updatedAt + sessions * sessionMs,
  };
}

/** True when a QUEUED item's review window has passed without
 *  dispatch — it becomes STARVED and is surfaced for a promote /
 *  split / cancel decision. "Leave it in the queue" is not a review
 *  decision. */
export function isStarved(item: WorkItem, nowMs: number, sessionMs = 24 * 60 * 60 * 1000): boolean {
  if (item.status !== 'QUEUED') return false;
  if (item.schedulingState === 'STARVED') return true;
  const window = reviewWindowFor(item, sessionMs);
  return window.dueAt !== null && nowMs > window.dueAt;
}

/* ------------------------------------------------------------------ */
/* No-live-claim — an ACTIVE item is a record, never a live worker.   */
/* ------------------------------------------------------------------ */

/** The runtime is HOLD (WF-1A-3): no worker exists to be live. An
 *  item is live work only when a worker is assigned AND the runtime
 *  is running — neither is true today, so this is false for every
 *  item while `workerId` is null. The parameter exists so the rule
 *  stays explicit when the runtime lands; callers must pass the
 *  measured runtime state, never assume it. */
export function isLiveWork(item: WorkItem, runtimeRunning: boolean): boolean {
  if (!runtimeRunning) return false;
  return item.status === 'ACTIVE' && item.workerId !== null;
}

/** One honest line about an item's activity state, for views and
 *  reports. Never presents an ACTIVE mission with null `workerId`
 *  as live work. */
export function describeWorkState(item: WorkItem, runtimeRunning: boolean): string {
  if (item.status === 'ACTIVE' && item.workerId === null) {
    return 'ACTIVE (recorded dispatch — no worker assigned; not live work, runtime HOLD)';
  }
  if (item.status === 'ACTIVE' && !runtimeRunning) {
    return 'ACTIVE (recorded dispatch — runtime HOLD, not live work)';
  }
  return item.status;
}

/* ------------------------------------------------------------------ */
/* Hash chain (F3) — the Ledger's own chain over its history rows.    */
/* The chain is computed with SHA-256 over canonical JSON, the same   */
/* shape as the in-page chain (src/audit-trail.ts). The Ledger's      */
/* chain is interim proof: chainStatus is LEGACY until the F3         */
/* server-side AuditTrail store lands and cross-links it (§7.4).      */
/* ------------------------------------------------------------------ */

/** Marker for the first row's prevHash: no predecessor. */
export const LEDGER_CHAIN_GENESIS = 'GENESIS';

export async function sha256Hex(data: string): Promise<string> {
  const bytes = new TextEncoder().encode(data);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** JSON with sorted keys, recursively — the canonical form the chain
 *  hashes. Undefined-valued keys are dropped (JSON semantics). */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    const s = JSON.stringify(value);
    return s === undefined ? 'null' : s;
  }
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

/** The canonical content a history row's hash covers: every field
 *  except `hash` itself, plus `prevHash`. */
export function ledgerRowChainContent(row: Omit<WorkHistoryRow, 'hash'>): string {
  return canonicalJson({
    workId: row.workId,
    seq: row.seq,
    at: row.at,
    from: row.from,
    to: row.to,
    note: row.note,
    actor: row.actor,
    prevHash: row.prevHash,
  });
}

/** Chain a history row onto its item's tail: fills prevHash and
 *  hash. A row is never re-chained — rewriting a row would break
 *  the chain and produce TAMPERED, by design. */
export async function chainHistoryRow(
  row: Omit<WorkHistoryRow, 'prevHash' | 'hash'>,
  tail: WorkHistoryRow | null,
): Promise<WorkHistoryRow> {
  const prevHash = tail ? tail.hash : LEDGER_CHAIN_GENESIS;
  const withPrev: Omit<WorkHistoryRow, 'hash'> = { ...row, prevHash };
  const hash = await sha256Hex(ledgerRowChainContent(withPrev));
  return { ...withPrev, hash };
}

export interface LedgerChainVerification {
  status: 'EMPTY' | 'VALID' | 'LEGACY' | 'TAMPERED';
  checked: number;
  legacy: number;
  firstBadWorkId: string | null;
  firstBadSeq: number | null;
  detail: string;
}

/** Verify the Ledger's own chain over all items' history rows.
 *  Walks each item in stored order: each row must link to its
 *  predecessor's hash and must hash to its own stored hash; a gap
 *  in the per-item sequence is TAMPERED. Returns TAMPERED at the
 *  first failure. An untampered chain returns LEGACY unless the
 *  caller passes `trailVerified: true` — VALID requires the F3
 *  server-side AuditTrail store to have confirmed the linkage
 *  (MAP §7.3/§7.4). The Ledger never labels its own chain VALID
 *  on its own strength. */
export async function verifyLedgerChain(
  items: WorkItem[],
  opts: { trailVerified?: boolean } = {},
): Promise<LedgerChainVerification> {
  let checked = 0;
  let total = 0;
  for (const item of items) {
    let expectedPrev = LEDGER_CHAIN_GENESIS;
    for (let i = 0; i < item.history.length; i += 1) {
      const row = item.history[i];
      total += 1;
      if (row.seq !== i) {
        return {
          status: 'TAMPERED',
          checked,
          legacy: 0,
          firstBadWorkId: item.workId,
          firstBadSeq: row.seq,
          detail: `Work Item ${item.workId}: history row ${i} has seq ${row.seq} — a gap in the sequence is TAMPERED, not a silent skip.`,
        };
      }
      if (row.prevHash !== expectedPrev) {
        return {
          status: 'TAMPERED',
          checked,
          legacy: 0,
          firstBadWorkId: item.workId,
          firstBadSeq: row.seq,
          detail: `Work Item ${item.workId} seq ${row.seq}: prevHash does not match the previous row's hash — a row was removed or reordered.`,
        };
      }
      const actual = await sha256Hex(ledgerRowChainContent(row));
      if (actual !== row.hash) {
        return {
          status: 'TAMPERED',
          checked,
          legacy: 0,
          firstBadWorkId: item.workId,
          firstBadSeq: row.seq,
          detail: `Work Item ${item.workId} seq ${row.seq}: hash does not match its contents — the row was rewritten.`,
        };
      }
      checked += 1;
      expectedPrev = row.hash;
    }
  }
  if (total === 0) {
    return {
      status: 'EMPTY',
      checked: 0,
      legacy: 0,
      firstBadWorkId: null,
      firstBadSeq: null,
      detail: 'The Ledger holds no history rows.',
    };
  }
  if (opts.trailVerified === true) {
    return {
      status: 'VALID',
      checked,
      legacy: 0,
      firstBadWorkId: null,
      firstBadSeq: null,
      detail: `Chain verifies end-to-end (${checked} rows) and the server-side AuditTrail store confirmed the linkage.`,
    };
  }
  return {
    status: 'LEGACY',
    checked,
    legacy: 0,
    firstBadWorkId: null,
    firstBadSeq: null,
    detail: `Ledger chain verifies (${checked} rows) but the server-side AuditTrail store has not landed — LEGACY, not VALID (MAP §7.4).`,
  };
}

/* ------------------------------------------------------------------ */
/* Permissions — shadow / observe evaluation (MAP §4.3).               */
/* The Permission Engine (F2) is NOT authorized, so no Ledger         */
/* permission is enforceable today. This is the interface F2 will     */
/* enforce: the same check, the same verdicts (ALLOW / DENY /        */
/* WOULD-DENY per the Permission Engine MAP), the same payload — so   */
/* flipping enforcement on changes nothing about what is decided,    */
/* only about whether the caller is stopped.                           */
/*                                                                     */
/* Target table (MAP §4.1 — a target, NOT a grant): Daniel reads and  */
/* writes everything; STAR creates/updates/routes/schedules/assigns   */
/* within scope but never approves, never grants, never decides an    */
/* owner-gated item; Angels are read-only auditors as a target (RQ5   */
/* open — until ruled, Angel checks are WOULD-DENY unknown-actor);    */
/* workers write only their assigned mission within scope (no         */
/* runtime today, so every worker check is WOULD-DENY no-runtime).    */
/* ------------------------------------------------------------------ */

export const LEDGER_WRITE_ACTIONS = [
  'create',
  'update',
  'transition',
  'route',
  'schedule',
  'assign',
  'approve',
  'cancel',
  'grant',
  'owner-gated-decision',
] as const;
export type LedgerWriteAction = (typeof LEDGER_WRITE_ACTIONS)[number];

export interface LedgerWriteCheck {
  actorKind: LedgerActorKind;
  actorId: string;
  action: LedgerWriteAction;
  workId: string | null;
  /** The scope the actor claims, if any (five-part scope id). */
  scopeId: string | null;
  /** Daniel explicitly authorized this specific write in his own
   *  chat turn (the only thing that lets a WOULD-DENY write
   *  proceed while enforcement is OFF). */
  ownerAuthorized: boolean;
}

export type LedgerVerdict = 'ALLOW' | 'DENY' | 'WOULD-DENY';

export interface LedgerPermissionVerdict {
  verdict: LedgerVerdict;
  rule: string;
  levelHeld: PermissionLevel | 'UNKNOWN_ACTOR' | 'NO_RUNTIME';
  levelRequired: PermissionLevel;
  scopeMatch: string;
  ownerGatedClass: string | null;
  /** The shadow-log entry: recorded exactly like a DENY. */
  shadow: boolean;
}

/** Owner-gated classes (Permission Engine MAP §2.8): never granted
 *  by the Engine, under any level, to any actor other than Daniel,
 *  per specific action, in his own chat turn. */
export const LEDGER_OWNER_GATED_ACTIONS: readonly LedgerWriteAction[] = [
  'approve',
  'cancel',
  'grant',
  'owner-gated-decision',
];

/** Evaluate a Ledger write against the target permission table.
 *  Enforcement is OFF, so a check the target model would deny
 *  returns WOULD-DENY (never DENY — DENY exists only once
 *  enforcement is on, per the Permission Engine MAP §3.2). The
 *  verdict is recorded exactly like a DENY in the shadow log. */
export function evaluateLedgerWrite(check: LedgerWriteCheck): LedgerPermissionVerdict {
  // Wave5 shadow hardening: a malformed check (unknown action,
  // blank/non-string actor id, wrong-typed scope/work/authorization
  // claims) is WOULD-DENY, never ALLOW — previously an 'owner' or
  // 'tribe-principal' claim with a bogus action fell through to
  // ALLOW. Enforcement stays OFF, so this is still shadow
  // vocabulary (WOULD-DENY, never DENY), recorded like a denial.
  /* Wave6: snapshot every check field exactly once, so a
   * flipping-getter check cannot pass the malformed screen as
   * one actor/action and evaluate as another; blank, padded,
   * oversized, or control-character actor/scope/work claims
   * are malformed (fail closed in shadow), never ALLOW. */
  const snap = check && typeof check === 'object'
    ? {
        actorKind: check.actorKind, actorId: check.actorId,
        action: check.action, workId: check.workId,
        scopeId: check.scopeId, ownerAuthorized: check.ownerAuthorized,
      }
    : null;
  const cleanClaim = (w: unknown): w is string =>
    typeof w === 'string' && w.trim().length > 0 && w === w.trim()
    && w.length <= 256
    // eslint-disable-next-line no-control-regex
    && !/[\u0000-\u001f\u007f]/.test(w);
  const malformed = !snap
    || !(LEDGER_WRITE_ACTIONS as readonly string[]).includes(snap.action)
    || !cleanClaim(snap.actorKind)
    || !cleanClaim(snap.actorId)
    || (snap.workId !== null && !cleanClaim(snap.workId))
    || (snap.scopeId !== null && !cleanClaim(snap.scopeId))
    || typeof snap.ownerAuthorized !== 'boolean'
    // Wave9: secret-shaped ids refuse as malformed — scopeId was
    // echoed verbatim into the recorded verdict's scopeMatch.
    // Tested on the snapshot, not re-read from `check`.
    || (typeof snap.actorId === 'string' && SECRET_PATTERN.test(snap.actorId))
    || (typeof snap.scopeId === 'string' && SECRET_PATTERN.test(snap.scopeId))
    || (typeof snap.workId === 'string' && SECRET_PATTERN.test(snap.workId));
  if (malformed) {
    return {
      verdict: 'WOULD-DENY',
      rule: 'Malformed Ledger write check (unknown action or wrong-typed actor/scope/authorization claim) — fail closed in shadow, never ALLOW on a malformed claim.',
      levelHeld: 'UNKNOWN_ACTOR',
      levelRequired: 'READ',
      scopeMatch: 'none — malformed check',
      ownerGatedClass: null,
      shadow: true,
    };
  }
  const ownerGated = LEDGER_OWNER_GATED_ACTIONS.includes(snap.action);
  if (snap.actorKind === 'owner') {
    return {
      verdict: 'ALLOW',
      rule: 'Daniel is the only grantor and only approver (OWNER / OWNER_ONLY).',
      levelHeld: 'OWNER_ONLY',
      levelRequired: ownerGated ? 'OWNER_ONLY' : 'READ_WRITE',
      scopeMatch: 'owner scope — all items',
      ownerGatedClass: ownerGated ? snap.action : null,
      shadow: false,
    };
  }
  if (snap.actorKind === 'star') {
    if (ownerGated) {
      return {
        verdict: 'WOULD-DENY',
        rule: 'STAR may propose, never grant; STAR never approves its own missions and never decides an owner-gated item.',
        levelHeld: 'READ_WRITE',
        levelRequired: 'OWNER_ONLY',
        scopeMatch: snap.scopeId ?? 'no scope claimed',
        ownerGatedClass: snap.action,
        shadow: true,
      };
    }
    if (['create', 'update', 'route', 'schedule', 'assign'].includes(snap.action)) {
      return {
        verdict: 'ALLOW',
        rule: 'STAR creates, updates, routes, schedules, and assigns within scope (target table, MAP §4.1).',
        levelHeld: 'READ_WRITE',
        levelRequired: 'READ_WRITE',
        scopeMatch: snap.scopeId ?? 'no scope claimed — scope is required before the runtime lands',
        ownerGatedClass: null,
        shadow: false,
      };
    }
    if (snap.action === 'transition') {
      return {
        verdict: 'WOULD-DENY',
        rule: 'A STAR transition needs the mission to be APPROVED first (DRAFT → QUEUED is refused while PENDING); transitions are evaluated per item.',
        levelHeld: 'READ_WRITE',
        levelRequired: 'READ_WRITE_APPROVAL',
        scopeMatch: snap.scopeId ?? 'no scope claimed',
        ownerGatedClass: null,
        shadow: true,
      };
    }
  }
  if (snap.actorKind === 'angel') {
    return {
      verdict: 'WOULD-DENY',
      rule: 'Angel actor kind is open (RQ5): no Angel actor kind exists in the router today and an Angel actor is denied as unknown-actor. Read-only auditor is the target, not a grant.',
      levelHeld: 'UNKNOWN_ACTOR',
      levelRequired: 'READ',
      scopeMatch: 'oversight scope (unruled)',
      ownerGatedClass: null,
      shadow: true,
    };
  }
  if (snap.actorKind === 'worker' || snap.actorKind === 'micro-worker') {
    return {
      verdict: 'WOULD-DENY',
      rule: 'No worker writes before the runtime: 1 STAR + 12 principals + 0 workers; Runtime HOLD (WF-1A-3). A worker writes only its assigned mission within scope.',
      levelHeld: 'NO_RUNTIME',
      levelRequired: 'READ_WRITE',
      scopeMatch: snap.scopeId ?? 'no scope — no runtime',
      ownerGatedClass: null,
      shadow: true,
    };
  }
  if (snap.actorKind === 'tribe-principal' || snap.actorKind === 'supervisor') {
    if (ownerGated) {
      return {
        verdict: 'WOULD-DENY',
        rule: 'A principal never approves its own missions and never decides an owner-gated item.',
        levelHeld: 'READ_WRITE',
        levelRequired: 'OWNER_ONLY',
        scopeMatch: snap.scopeId ?? 'no scope claimed',
        ownerGatedClass: snap.action,
        shadow: true,
      };
    }
    return {
      verdict: 'ALLOW',
      rule: 'A principal / supervisor writes its own Tribe\'s (or supervised) items within its granted level (target table, MAP §4.1).',
      levelHeld: 'READ_WRITE',
      levelRequired: 'READ_WRITE',
      scopeMatch: snap.scopeId ?? 'own-Tribe scope (unverified until F2)',
      ownerGatedClass: null,
      shadow: false,
    };
  }
  return {
    verdict: 'WOULD-DENY',
    rule: `Unknown actor kind for a Ledger write: ${recordSafeText(snap.actorKind)}. An unknown actor is denied.`,
    levelHeld: 'UNKNOWN_ACTOR',
    levelRequired: 'READ',
    scopeMatch: 'none',
    ownerGatedClass: ownerGated ? snap.action : null,
    shadow: true,
  };
}

/** May this write proceed while enforcement is OFF? ALLOW proceeds.
 *  WOULD-DENY proceeds ONLY when Daniel explicitly authorized that
 *  specific write in his own chat turn — never on the strength of
 *  the shadow log alone (MAP §4.3 rule 2). */
export interface ShadowProceedDecision {
  proceeded: boolean;
  /** Machine-readable basis, recorded with the shadow verdict. */
  basis:
    | 'allow'
    | 'would-deny-owner-authorized'
    | 'would-deny-no-owner-authorization'
    | 'deny-never-proceeds'
    | 'malformed-verdict-fail-closed';
  line: string;
}

/** F4 shadow proceed rule with depth (Wave4 SECURITY-F2F4).
 *  Enforcement stays OFF; this decides only whether a write may
 *  proceed under the governed path, and fails CLOSED on anything
 *  malformed: unknown verdict word, a WOULD-DENY that does not
 *  carry its shadow flag, an ALLOW claiming to be shadow, or a
 *  non-boolean authorization claim. DENY (hard refusal class)
 *  never proceeds, owner authorization or not. WOULD-DENY
 *  proceeds only on Daniel's explicit authorization of that
 *  specific write — the boolean is a caller claim, recorded in
 *  the shadow log with this basis, never a credential. */
export function shadowProceedDecision(
  verdict: LedgerPermissionVerdict,
  ownerAuthorized: boolean,
): ShadowProceedDecision {
  // Snapshot every field exactly once (Wave5): a verdict object
  // with flipping getters must not pass one check as ALLOW and
  // record as another. The full verdict shape is required — a
  // bare {verdict, shadow} pair is not a recorded shadow verdict.
  const snap = verdict && typeof verdict === 'object'
    ? {
        verdict: verdict.verdict,
        shadow: verdict.shadow,
        rule: verdict.rule,
        levelHeld: verdict.levelHeld,
        levelRequired: verdict.levelRequired,
        scopeMatch: verdict.scopeMatch,
        ownerGatedClass: verdict.ownerGatedClass,
      }
    : null;
  /* Wave6: verdict vocabulary is closed — unknown permission
   * levels or owner-gated classes, blank rule/scope text, and
   * an ALLOW claiming an owner-gated class without OWNER_ONLY
   * held are malformed, never a proceed basis. */
  const levelsHeld: readonly string[] = [...PERMISSION_LEVELS, 'UNKNOWN_ACTOR', 'NO_RUNTIME'];
  if (!snap
    || typeof ownerAuthorized !== 'boolean'
    || typeof snap.shadow !== 'boolean'
    || typeof snap.rule !== 'string' || snap.rule.trim().length === 0
    || SECRET_PATTERN.test(snap.rule)
    || !levelsHeld.includes(snap.levelHeld as string)
    || !(PERMISSION_LEVELS as readonly string[]).includes(snap.levelRequired as string)
    || typeof snap.scopeMatch !== 'string' || snap.scopeMatch.trim().length === 0
    || (snap.ownerGatedClass !== null
      && !(LEDGER_OWNER_GATED_ACTIONS as readonly string[]).includes(snap.ownerGatedClass as string))
    || (snap.verdict === 'ALLOW' && snap.ownerGatedClass !== null
      && snap.levelHeld !== 'OWNER_ONLY')
    || SECRET_PATTERN.test(snap.scopeMatch)) {
    return { proceeded: false, basis: 'malformed-verdict-fail-closed', line: 'Malformed shadow verdict or authorization claim — fail closed, write does not proceed.' };
  }
  if (snap.verdict === 'ALLOW' && snap.shadow === false) {
    return { proceeded: true, basis: 'allow', line: 'ALLOW (shadow evaluation) — proceeds; enforcement OFF, verdict recorded.' };
  }
  if (snap.verdict === 'WOULD-DENY' && snap.shadow === true) {
    return ownerAuthorized
      ? { proceeded: true, basis: 'would-deny-owner-authorized', line: 'WOULD-DENY (shadow) — proceeds only under Daniel explicit authorization of this specific write while enforcement is OFF; basis recorded.' }
      : { proceeded: false, basis: 'would-deny-no-owner-authorization', line: 'WOULD-DENY (shadow) — recorded, does not proceed without Daniel explicit authorization of this specific write.' };
  }
  if (snap.verdict === 'DENY') {
    return { proceeded: false, basis: 'deny-never-proceeds', line: 'DENY — hard refusal class; never proceeds, shadow mode or not, authorization or not.' };
  }
  return { proceeded: false, basis: 'malformed-verdict-fail-closed', line: `Inconsistent shadow verdict (${String(snap.verdict)}, shadow=${String(snap.shadow)}) — fail closed, write does not proceed.` };
}

export function mayProceedWhileUnenforced(
  verdict: LedgerPermissionVerdict,
  ownerAuthorized: boolean,
): boolean {
  return shadowProceedDecision(verdict, ownerAuthorized).proceeded;
}

/* ------------------------------------------------------------------ */
/* Mission Control views (MAP §5.2) — read-only queries over the      */
/* Ledger. Mission Control never disagrees with the Ledger: every     */
/* view is one of the §3.3 indexes plus a filter.                      */
/* ------------------------------------------------------------------ */

export const LEDGER_VIEWS = [
  'per-tribe',
  'per-division',
  'per-supervisor',
  'per-worker',
  'per-status',
  'per-priority',
  'overdue',
  'blocked',
  'waiting-on-dependency',
  'ready-to-dispatch',
  'needs-approval',
  'needs-owner-decision',
  'by-parent-chain',
  'by-cost-quota',
  'recently-changed',
  'failed-canceled',
] as const;
export type LedgerView = (typeof LEDGER_VIEWS)[number];

export interface LedgerViewParams {
  tribe?: string;
  division?: string;
  supervisorId?: string;
  workerId?: string;
  status?: WorkStatus;
  priority?: WorkPriority;
  parentWorkId?: string;
  missionId?: string;
  quotaWindow?: string;
  /** Upper bound for by-cost-quota (costActual over budget). */
  overBudget?: boolean;
  limit?: number;
  nowMs?: number;
}

const byUpdatedDesc = (a: WorkItem, b: WorkItem): number => b.updatedAt - a.updatedAt;

/** Run one Mission Control view over Ledger items. Pure: the view
 *  returns the same items as a direct Ledger query for the same
 *  filter (MAP §9.1 view-contract test). */
export function queryLedgerView(
  items: WorkItem[],
  view: LedgerView,
  params: LedgerViewParams = {},
): WorkItem[] {
  const nowMs = params.nowMs ?? Date.now();
  const byId = new Map(items.map((i) => [i.workId, i]));
  let out: WorkItem[];
  switch (view) {
    case 'per-tribe':
      out = items.filter((i) => i.tribe === resolvePrincipalAlias(params.tribe ?? null));
      break;
    case 'per-division':
      out = items.filter((i) => i.tribe === resolvePrincipalAlias(params.tribe ?? null) && i.division === params.division);
      break;
    case 'per-supervisor':
      out = items.filter((i) => i.supervisorId === params.supervisorId);
      break;
    case 'per-worker':
      out = items.filter((i) => i.workerId === params.workerId);
      break;
    case 'per-status':
      out = items.filter((i) => i.status === params.status);
      break;
    case 'per-priority':
      out = [...items.filter((i) => i.priority === params.priority)].sort((a, b) =>
        compareQueueOrder(a, b, byId),
      );
      break;
    case 'overdue':
      out = items.filter(
        (i) =>
          i.schedulingState === 'STARVED' ||
          (i.status === 'ACTIVE' && i.timeBound?.notAfter !== null && i.timeBound?.notAfter !== undefined && i.timeBound.notAfter < nowMs) ||
          (i.status === 'QUEUED' && isStarved(i, nowMs)),
      );
      break;
    case 'blocked':
      out = items.filter((i) => i.status === 'BLOCKED');
      break;
    case 'waiting-on-dependency':
      out = items.filter((i) => i.schedulingState === 'WAITING_DEPENDENCY');
      break;
    case 'ready-to-dispatch':
      out = [...items.filter((i) => i.status === 'QUEUED' && i.schedulingState === 'READY')].sort((a, b) =>
        compareQueueOrder(a, b, byId),
      );
      break;
    case 'needs-approval':
      out = items.filter((i) => i.approvalStatus === 'PENDING');
      break;
    case 'needs-owner-decision':
      out = items.filter(
        (i) => i.approvalRequired === true && i.ownerGatedDecisions.length === 0,
      );
      break;
    case 'by-parent-chain':
      out = items.filter(
        (i) =>
          (params.parentWorkId !== undefined && i.parentWorkId === params.parentWorkId) ||
          (params.missionId !== undefined && i.missionId === params.missionId),
      );
      break;
    case 'by-cost-quota':
      out = items.filter((i) => {
        if (params.quotaWindow !== undefined) return i.quotaWindow === params.quotaWindow;
        if (params.overBudget === true) {
          return (
            i.costActual !== null &&
            i.costEstimate !== null &&
            i.costActual.amount > (i.costEstimate.budgetCap ?? i.costEstimate.estimatedAmount)
          );
        }
        return i.quotaWindow !== null;
      });
      break;
    case 'recently-changed':
      out = [...items].sort(byUpdatedDesc);
      break;
    case 'failed-canceled':
      out = items.filter((i) => i.status === 'FAILED' || i.status === 'CANCELED');
      break;
    default:
      out = [];
      break;
  }
  if (view === 'recently-changed') {
    return params.limit !== undefined ? out.slice(0, params.limit) : out;
  }
  out.sort(byUpdatedDesc);
  return params.limit !== undefined ? out.slice(0, params.limit) : out;
}
