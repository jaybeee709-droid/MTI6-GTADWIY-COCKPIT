/**
 * Worker Engine — record and input types (WF-1C Cut 3).
 *
 * First WorkerRecord type in src. The shape is the record shape
 * enforced by js/worker-engine.js validateWorker / spawnWorker /
 * cloneWorker (frozen reference — js file untouched): every field
 * js builds, validates, or normalises is present here, including
 * the alias pairs, which always carry the same value:
 *   currentTask / currentTaskId
 *   parentPrincipalId / parentTribeId
 *   model / modelAssignment
 *   tools / toolAssignments
 *   permissions / permissionProfile
 *   lastHeartbeat / lastHeartbeatAt
 * Alias conflicts are rejected by validation (Cut 5), never
 * silently resolved in favour of one.
 *
 * No invented fields, names, keys, or permissions. No record is
 * ever fabricated: a worker with no approved name carries
 * NAME_PENDING (see worker-engine-vocab.ts).
 */

import type { Permission } from './permissions';
import type { AUTONOMY_LEVELS, HEALTH_STATES, WORKER_STATES } from './worker-engine-vocab';

/** Worker lifecycle states — the WORKER_STATES vocabulary. */
export type WorkerStatus = (typeof WORKER_STATES)[number];

/** Autonomy levels — the AUTONOMY_LEVELS vocabulary. MANUAL is the default. */
export type AutonomyLevel = (typeof AUTONOMY_LEVELS)[number];

/** Health vocabulary — the HEALTH_STATES vocabulary. UNKNOWN is the default. */
export type HealthState = (typeof HEALTH_STATES)[number];

/**
 * Name approval states, as returned by checkNameAgainstPool (Cut 4):
 * APPROVED only for a name approved in the naming pool; anything
 * else — PENDING, REQUIRES_VERIFICATION, or not found — is
 * REQUIRES_VERIFICATION; UNKNOWN while no name is provided
 * (NAME_PENDING) or the pool cannot answer. No PENDING name is
 * ever treated as approved.
 */
export type NameApprovalState = 'APPROVED' | 'REQUIRES_VERIFICATION' | 'UNKNOWN';

/**
 * A model-router assignment reference: a model id string, or an
 * object carrying a modelId / assignmentId / id (shape validation
 * only, verbatim from js — no model-router port in WF-1).
 */
export interface ModelAssignmentObject {
  modelId?: string;
  assignmentId?: string;
  id?: string;
}

export type ModelAssignment = string | ModelAssignmentObject | null;

/**
 * One warnings / errors entry: a plain string, or an {at, message}
 * object. js (isWarningList) requires only a non-empty message on
 * object entries, so `at` is optional here.
 */
export type WarningEntry = string | { at?: string; message: string };

/** One worker history entry. `from` is null on the SPAWNED entry. */
export interface HistoryEntry {
  at: string;
  from: string | null;
  to: string;
  note: string;
}

/**
 * A worker record. `health` is typed string, not HealthState:
 * js validates only that health is a non-empty string (default
 * "UNKNOWN"), so a record may carry a health value outside
 * HEALTH_STATES and still be valid. HEALTH_STATES is the
 * vocabulary for new values, not a restriction enforced on
 * records. Likewise `currentRole` is any non-empty string — the
 * role labels are descriptive, never identities.
 */
export interface WorkerRecord {
  workerId: string;
  canonicalName: string;
  /** Spawn provenance for the name (null when none was given). */
  nameProvenance: unknown;
  approvalState: NameApprovalState;
  /** Canonical spec name; parentTribeId is the alias holding the same value. */
  parentPrincipalId: string;
  parentTribeId: string;
  /** Spawn provenance: who/what caused this record. Defaults to "owner-spawned". */
  origin: string;
  currentRole: string;
  currentTaskId: string | null;
  currentTask: string | null;
  modelAssignment: ModelAssignment;
  model: ModelAssignment;
  /** Tool ids only. This list grants nothing by itself. */
  toolAssignments: string[];
  tools: string[];
  permissionProfile: Permission[];
  permissions: Permission[];
  autonomyLevel: AutonomyLevel;
  status: WorkerStatus;
  health: string;
  createdAt: string;
  updatedAt: string;
  /** Millisecond timestamps; lastHeartbeatAt is the alias holding the same value. */
  lastHeartbeat: number | null;
  lastHeartbeatAt: number | null;
  lastHeartbeatNote: string | null;
  /** Append-only, bounded to MAX_WARNINGS / MAX_ERRORS. */
  warnings: WarningEntry[];
  errors: WarningEntry[];
  history: HistoryEntry[];
}

/**
 * Input to spawnWorker. Every field is optional: spawn fills the
 * defaults (NAME_PENDING name, "owner-spawned" origin, "Research"
 * role, ["INFORMATIONAL"] permissions, MANUAL autonomy, "UNKNOWN"
 * health, SPAWNED status). Alias keys are all accepted here —
 * parentPrincipalId / parentTribeId, currentTaskId / currentTask /
 * taskId, modelAssignment / model, toolAssignments / tools,
 * permissionProfile / permissions — and two different values for
 * one field are rejected, never silently resolved.
 */
export interface WorkerInput {
  canonicalName?: string;
  nameProvenance?: unknown;
  parentPrincipalId?: string;
  parentTribeId?: string;
  origin?: string;
  /** Role label for the assignment; defaults to "Research". */
  role?: string;
  currentTask?: string;
  currentTaskId?: string;
  taskId?: string;
  model?: ModelAssignment;
  modelAssignment?: ModelAssignment;
  tools?: string[];
  toolAssignments?: string[];
  permissions?: Permission[];
  permissionProfile?: Permission[];
  autonomyLevel?: AutonomyLevel;
  health?: string;
  /** Audit "by" value; defaults to "star". */
  by?: string;
}

/**
 * One audit entry. appendAudit is called once per spawn (Cut 3
 * state module); the entry records the spawn, not an execution —
 * every spawn creates a traceable identity/task/audit record.
 */
export interface AuditEntry {
  workerId: string;
  parentTribeId: string;
  canonicalName: string;
  role: string;
  taskId: string | null;
  at: string;
  by: string;
}

/**
 * One tool-availability answer from toolAvailability (Cut 6).
 * `availability` is a string, not a closed enum: js passes a
 * tool's own availability string through when present, and reports
 * "UNAVAILABLE" for every tool until a tool is registered and
 * granted. It can be tightened to the tool router's ToolAvailability
 * type when that authority lands (Cut 1) — not invented here.
 */
export interface ToolAvailabilityResult {
  toolId: string;
  availability: string;
  granted: boolean;
}

/** Result of checkNameAgainstPool (Cut 4). Never guessed as approved. */
export interface NameCheckResult {
  approvalState: NameApprovalState;
  note: string;
}
