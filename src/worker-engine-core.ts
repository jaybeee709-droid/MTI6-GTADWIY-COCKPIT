/**
 * Worker Engine — core operations (WF-1C Cut 6).
 *
 * Port of js/worker-engine.js lines 582–608, 609–787, 788–887,
 * 1047–1065, 1093–1105 (frozen reference — the js file stays in place,
 * untouched). Lifecycle, spawn, reads, role changes, transitions,
 * removal/reset, audit-log access. Heartbeat, warnings/errors,
 * tool availability, and summary live in ./worker-engine-ops
 * (split point, plan §1: this file passed 600 lines during the
 * cut, so those operations were split out before proceeding —
 * the 600-line bound follows the worker-runtime-core.ts
 * precedent).
 *
 * Behavior-verbatim from js, including the honest zeros:
 *   - isLiveActive() is ALWAYS false; getWorkersActive() ALWAYS
 *     returns {count: 0, state: "NOT_CONNECTED"} (+ the js note).
 *     No record ever makes a worker live — no worker runtime
 *     exists in this build, and a heartbeat is record-keeping
 *     only; stale is never assumed active.
 *   - canTransition is a strict allowlist; COMPLETE / FAILED are
 *     terminal (TRANSITIONS allows no transition out of either).
 *   - spawnWorker throws with every reason listed on invalid
 *     input and stores nothing; alias conflicts are rejected,
 *     never silently resolved in favour of one.
 *   - changeRole touches currentRole only — canonicalName is
 *     never touched; terminal workers reject role changes.
 *   - transitionWorker rolls back (status restored, history
 *     popped) when post-transition validation fails; changeRole
 *     rolls back the same way (old role restored, history
 *     popped). Neither rollback restores updatedAt — exactly
 *     as js does.
 *   - recordWarning / recordError are append-only, bounded to
 *     50 entries each (oldest dropped past the bound) —
 *     ./worker-engine-ops.
 *   - toolAvailability imports getTool from ./tool-router and
 *     reads tool.enabled === true and tool.availability exactly
 *     as js does. With the registry empty (the honest current
 *     state — no tool is ever registered anywhere), getTool
 *     returns null and every tool reports UNAVAILABLE, exactly
 *     as js does today — ./worker-engine-ops.
 *
 * Import, never guard — one canonical authority per vocabulary:
 *   - vocabularies / lifecycle constants → ./worker-engine-vocab
 *   - record + input types → ./worker-engine-types
 *   - workers / auditLog stores + appendAudit →
 *     ./worker-engine-state (in-memory only, owner decision (b))
 *   - alias resolution, name check, identity checks, clone →
 *     ./worker-engine-helpers
 *   - validateWorker → ./worker-engine-validation
 *   - getTool → ./tool-router
 *
 * STATE NOTE (Cut 3, worker-engine-state.ts): js resetEngine /
 * clearAuditLog reassign the store bindings (`workers = []`;
 * `auditLog = []`). These arrays are exported as const bindings,
 * so an importer cannot reassign them; this file clears them in
 * place (`workers.length = 0` / `auditLog.length = 0`), which is
 * observably identical — no caller ever receives the raw arrays
 * (getAuditLog returns copies, listWorkers returns clones).
 *
 * No UI wiring, no call sites: spawn stays gated on a real worker
 * runtime per the owner ruling. No execution capability. No
 * localStorage / IndexedDB. No secrets.
 */

import type { Permission } from './permissions';
import {
  AUTONOMY_LEVELS,
  CANONICAL_TRIBE_IDS,
  MAX_WORKERS,
  NAME_PENDING,
  TRANSITIONS,
  WORKER_STATES,
} from './worker-engine-vocab';
import {
  aliasValue,
  checkNameAgainstPool,
  clone,
  cloneWorker,
  isAngelId,
  isCanonicalTribeId,
  isNonEmptyString,
  isStringArray,
  newWorkerId,
  nowIso,
} from './worker-engine-helpers';
import { appendAudit, auditLog, workers } from './worker-engine-state';
import type {
  AuditEntry,
  ModelAssignment,
  WorkerInput,
  WorkerRecord,
  WorkerStatus,
} from './worker-engine-types';
import { validateWorker } from './worker-engine-validation';
import { resolvePrincipalAlias } from './principal-aliases';

// js findWorker (lines ~957–963), hoisted here as the shared
// private lookup: every operation in this file and in
// ./worker-engine-ops finds its record the same way — linear
// scan, null for a non-string id or an unknown id. It is exported
// only so the ops sibling can import it directly; it is NOT part
// of the public API and the Cut 7 barrel must NOT re-export it:
// js never exported it either.
export function findWorker(workerId: string): WorkerRecord | null {
  if (typeof workerId !== 'string') return null;
  for (let i = 0; i < workers.length; i++) {
    if (workers[i].workerId === workerId) return workers[i];
  }
  return null;
}

// ---- Lifecycle ----------------------------------------------------------

export function canTransition(from: string, to: string): boolean {
  if (typeof from !== 'string' || typeof to !== 'string') return false;
  const allowed = (TRANSITIONS as Record<string, readonly string[]>)[from];
  if (!allowed) return false;
  return allowed.indexOf(to) !== -1;
}

// A worker record is never live, whatever state its record carries:
// no worker runtime exists in this build.
export function isLiveActive(worker: WorkerRecord | null | undefined): boolean {
  void worker;
  return false;
}

// Real connected worker count. No worker runtime exists, so the
// honest answer is always zero / not connected — never a made-up
// number, however many worker records exist.
export function getWorkersActive(): { count: number; state: string; note: string } {
  return {
    count: 0,
    state: 'NOT_CONNECTED',
    note: 'No worker runtime is connected. WorkerEngine tracks records only; workers appear here only when a real worker system reports them.',
  };
}

// ---- Spawn --------------------------------------------------------------

// Creates a worker RECORD with status SPAWNED and an audit entry. It
// never claims a live process exists. Throws with every reason listed
// on invalid input; nothing is stored.
export function spawnWorker(input?: WorkerInput | null): WorkerRecord {
  const data: WorkerInput = input && typeof input === 'object' ? input : {};
  const reasons: string[] = [];

  // Alias resolution first: the canonical spec name and the
  // historical name are the same field. Two different values for one
  // field are rejected, never silently resolved in favour of one.
  // DAN → MANASSEH (owner ruling 2026-12-14): resolve the
  // legacy alias before the two-names agreement check, so
  // tribe-dan + tribe-manasseh agree as one principal.
  for (const k of ['parentPrincipalId', 'parentTribeId'] as const) {
    if (typeof data[k] === 'string') data[k] = resolvePrincipalAlias(data[k] as string);
  }
  const parent = aliasValue(data, ['parentPrincipalId', 'parentTribeId']);
  if (parent.conflict) {
    reasons.push(
      'parentPrincipalId and parentTribeId must agree — they are the same principal under two names.',
    );
  }
  const parentId = parent.value;
  if (!isCanonicalTribeId(parentId)) {
    reasons.push(
      'parentTribeId must be one of the 12 canonical Tribe principal IDs: ' +
        CANONICAL_TRIBE_IDS.join(', ') +
        '.',
    );
  }
  if (isAngelId(parentId)) {
    reasons.push('parentTribeId must not be an Angel identity — Angels are not Tribe workers.');
  }
  const task = aliasValue(data, ['currentTaskId', 'currentTask', 'taskId']);
  if (task.conflict) {
    reasons.push(
      'currentTaskId, currentTask, and taskId must agree — they are the same assignment under two names.',
    );
  }
  if (task.value !== undefined && !isNonEmptyString(task.value)) {
    reasons.push('taskId must be a non-empty string or omitted.');
  }
  const modelA = aliasValue(data, ['modelAssignment', 'model']);
  if (modelA.conflict) {
    reasons.push(
      'modelAssignment and model must agree — they are the same assignment under two names.',
    );
  }
  const toolsA = aliasValue(data, ['toolAssignments', 'tools']);
  if (toolsA.conflict) {
    reasons.push(
      'toolAssignments and tools must agree — they are the same assignment under two names.',
    );
  }
  if (toolsA.value !== undefined && !isStringArray(toolsA.value)) {
    reasons.push('tools must be an array of tool ids (strings).');
  }
  const permsA = aliasValue(data, ['permissionProfile', 'permissions']);
  if (permsA.conflict) {
    reasons.push(
      'permissionProfile and permissions must agree — they are the same profile under two names.',
    );
  }
  if (permsA.value !== undefined && !isStringArray(permsA.value)) {
    reasons.push('permissions must be an array of permission strings.');
  }
  if (Array.isArray(permsA.value)) {
    for (let i = 0; i < permsA.value.length; i++) {
      if (permsA.value[i] === 'TRANSACTIONAL') {
        reasons.push(
          'TRANSACTIONAL permission is never granted — no transactional capability exists in this cockpit.',
        );
      }
    }
  }
  if (modelA.value !== undefined && modelA.value !== null) {
    const m = modelA.value;
    if (typeof m !== 'string' && typeof m !== 'object') {
      reasons.push('model must be a model-router assignment reference (string or object) or null.');
    }
    if (typeof m === 'string' && !m.trim()) {
      reasons.push('model must be a non-empty model assignment reference or null.');
    }
  }
  if (
    data.canonicalName !== undefined &&
    data.canonicalName !== null &&
    typeof data.canonicalName !== 'string'
  ) {
    reasons.push('canonicalName must be a string or omitted (NAME_PENDING).');
  }
  if (data.role !== undefined && data.role !== null && !isNonEmptyString(data.role)) {
    reasons.push('role must be a non-empty string.');
  }
  if (data.origin !== undefined && data.origin !== null && !isNonEmptyString(data.origin)) {
    reasons.push('origin must be a non-empty string describing the spawn provenance.');
  }
  if (
    data.autonomyLevel !== undefined &&
    data.autonomyLevel !== null &&
    AUTONOMY_LEVELS.indexOf(data.autonomyLevel) === -1
  ) {
    reasons.push('autonomyLevel must be one of: ' + AUTONOMY_LEVELS.join(', ') + '.');
  }
  if (data.health !== undefined && data.health !== null && !isNonEmptyString(data.health)) {
    reasons.push('health must be a non-empty string.');
  }
  if (reasons.length) {
    throw new Error('Invalid worker spawn: ' + reasons.join(' '));
  }

  // Name: use the given name with provenance when provided; when a
  // worker needs a name not yet approved, NAME_PENDING — never invent
  // one. A provided name is validated against the naming pool
  // (wired, owner decision (a)); the NAME_PENDING case keeps the
  // inline UNKNOWN result, exactly as js does.
  const name = isNonEmptyString(data.canonicalName) ? data.canonicalName.trim() : NAME_PENDING;
  const nameCheck =
    name === NAME_PENDING
      ? {
          approvalState: 'UNKNOWN' as const,
          note: 'No name provided; canonicalName is NAME_PENDING until the owner approves a name.',
        }
      : checkNameAgainstPool(name);

  const stamp = nowIso();
  const taskId = task.value !== undefined ? (task.value as string).trim() : null;
  const modelValue: ModelAssignment =
    modelA.value === undefined ? null : (clone(modelA.value) as ModelAssignment);
  const toolList: string[] = toolsA.value ? (toolsA.value as string[]).slice() : [];
  const permList: Permission[] = permsA.value
    ? (permsA.value as Permission[]).slice()
    : ['INFORMATIONAL'];
  const worker: WorkerRecord = {
    workerId: newWorkerId(),
    canonicalName: name,
    nameProvenance: data.nameProvenance !== undefined ? clone(data.nameProvenance) : null,
    approvalState: nameCheck.approvalState,
    // parentPrincipalId is the canonical spec name; parentTribeId is
    // kept as an alias holding the same value.
    parentPrincipalId: parentId as string,
    parentTribeId: parentId as string,
    // Spawn provenance: who/what caused this record. Defaults to the
    // owner; a delegating caller records its own provenance here.
    origin: isNonEmptyString(data.origin) ? data.origin.trim() : 'owner-spawned',
    currentRole: isNonEmptyString(data.role) ? data.role.trim() : 'Research',
    currentTaskId: taskId,
    currentTask: taskId,
    modelAssignment: clone(modelValue),
    model: clone(modelValue),
    // Tool ids only. Every tool starts UNAVAILABLE until granted via
    // ToolRouter; this list grants nothing by itself.
    toolAssignments: toolList,
    tools: toolList.slice(),
    permissionProfile: permList,
    permissions: permList.slice(),
    autonomyLevel:
      data.autonomyLevel !== undefined && data.autonomyLevel !== null
        ? data.autonomyLevel
        : 'MANUAL',
    status: 'SPAWNED',
    health: isNonEmptyString(data.health) ? data.health.trim() : 'UNKNOWN',
    createdAt: stamp,
    updatedAt: stamp,
    // lastHeartbeat is the canonical spec field (millisecond
    // timestamp); lastHeartbeatAt is kept as an alias.
    lastHeartbeat: null,
    lastHeartbeatAt: null,
    lastHeartbeatNote: null,
    // Append-only, bounded (see recordWarning / recordError).
    warnings: [],
    errors: [],
    history: [
      {
        at: stamp,
        from: null,
        to: 'SPAWNED',
        note: 'Worker record spawned under ' + (parentId as string) + '. Record only — no live process exists.',
      },
    ],
  };

  const errors = validateWorker(worker);
  if (errors.length) {
    throw new Error('Invalid worker spawn: ' + errors.join(' '));
  }

  workers.push(worker);
  if (workers.length > MAX_WORKERS) {
    // Bound the store: drop the oldest COMPLETE/FAILED records first,
    // then the oldest records overall. Never silently drop a live-state
    // record while a terminal one exists.
    let terminalIndex = -1;
    for (let j = 0; j < workers.length; j++) {
      if (workers[j].status === 'COMPLETE' || workers[j].status === 'FAILED') {
        terminalIndex = j;
        break;
      }
    }
    workers.splice(terminalIndex === -1 ? 0 : terminalIndex, 1);
  }

  // Spawn rule, recorded not executed: every spawn creates a
  // traceable identity/task/audit record.
  appendAudit({
    workerId: worker.workerId,
    parentTribeId: worker.parentTribeId,
    canonicalName: worker.canonicalName,
    role: worker.currentRole,
    taskId: worker.currentTask,
    at: stamp,
    by: typeof data.by === 'string' && data.by ? data.by : 'star',
  });

  return cloneWorker(worker) as WorkerRecord;
}

// ---- Reads --------------------------------------------------------------

export function getWorker(workerId: string): WorkerRecord | null {
  return cloneWorker(findWorker(workerId));
}

export function listWorkers(): WorkerRecord[] {
  return workers.map((w) => cloneWorker(w) as WorkerRecord);
}

// ---- Role change (name persists, role may change) -----------------------

// Updates currentRole only. canonicalName is never touched: a worker
// is never renamed to a function. Identity fields (workerId,
// canonicalName, parentPrincipalId, createdAt) are permanent: a role
// change touches none of them, and history is only appended to, never
// rewritten. Throws when the worker does not exist or the role is
// not a non-empty string; nothing is written.
export function changeRole(workerId: string, newRole: string): WorkerRecord {
  if (typeof workerId !== 'string') {
    throw new Error('changeRole requires a worker id.');
  }
  if (!isNonEmptyString(newRole)) {
    throw new Error('changeRole requires a non-empty role string.');
  }
  const worker = findWorker(workerId);
  if (!worker) {
    throw new Error('No worker with id ' + workerId + '.');
  }
  if (worker.status === 'COMPLETE' || worker.status === 'FAILED') {
    throw new Error('Cannot change the role of a ' + worker.status + ' worker.');
  }
  const oldRole = worker.currentRole;
  worker.currentRole = newRole.trim();
  worker.updatedAt = nowIso();
  worker.history.push({
    at: worker.updatedAt,
    from: worker.status,
    to: worker.status,
    note:
      'Role changed: ' + oldRole + ' -> ' + worker.currentRole + '. Name unchanged: ' + worker.canonicalName + '.',
  });
  const errors = validateWorker(worker);
  if (errors.length) {
    worker.currentRole = oldRole;
    worker.history.pop();
    throw new Error('Invalid worker: ' + errors.join(' '));
  }
  return cloneWorker(worker) as WorkerRecord;
}

// ---- State transitions --------------------------------------------------

export function transitionWorker(workerId: string, to: WorkerStatus, note?: string): WorkerRecord {
  if (typeof workerId !== 'string') {
    throw new Error('transitionWorker requires a worker id.');
  }
  if (WORKER_STATES.indexOf(to) === -1) {
    throw new Error('Unknown worker state: ' + to + '.');
  }
  const worker = findWorker(workerId);
  if (!worker) {
    throw new Error('No worker with id ' + workerId + '.');
  }
  if (!canTransition(worker.status, to)) {
    throw new Error('Illegal worker transition: ' + worker.status + ' -> ' + to + ' is not allowed.');
  }
  const from = worker.status;
  worker.status = to;
  worker.updatedAt = nowIso();
  worker.history.push({
    at: worker.updatedAt,
    from: from,
    to: to,
    note: typeof note === 'string' ? note : '',
  });
  const errors = validateWorker(worker);
  if (errors.length) {
    worker.status = from;
    worker.history.pop();
    throw new Error('Invalid worker: ' + errors.join(' '));
  }
  return cloneWorker(worker) as WorkerRecord;
}

// ---- Removal / reset ----------------------------------------------------

export function removeWorker(workerId: string): boolean {
  if (typeof workerId !== 'string') return false;
  for (let i = 0; i < workers.length; i++) {
    if (workers[i].workerId === workerId) {
      workers.splice(i, 1);
      return true;
    }
  }
  return false;
}

export function resetEngine(): boolean {
  // Cleared in place, not reassigned: the stores are exported const
  // bindings (see the STATE NOTE at the top of this file). js
  // reassigns; observably identical, since no caller ever receives
  // the raw arrays.
  workers.length = 0;
  auditLog.length = 0;
  return true;
}

// ---- Audit log ----------------------------------------------------------

export function getAuditLog(): AuditEntry[] {
  return auditLog.map((entry) => {
    return clone(entry);
  });
}

export function clearAuditLog(): boolean {
  // Lane C: audit is append-only. Clearing is REFUSED (returns false,
  // log untouched) — same rule as the tool-router grant log.
  return false;
}
