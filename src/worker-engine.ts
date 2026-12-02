/**
 * Worker Engine — barrel (WF-1C Cut 7).
 *
 * Assembles the WorkerEngine object from the siblings and
 * re-exports the public API by name, live-data style. The js
 * file (js/worker-engine.js, lines 1106–1147) stays in place,
 * untouched, as the frozen reference.
 *
 * Public API — EXACTLY unchanged from js (13 constants + 20
 * functions, same names):
 *   constants: CANONICAL_TRIBE_IDS, ANGEL_IDS, NAME_PENDING,
 *     WORKER_STATES, AUTONOMY_LEVELS, HEALTH_STATES,
 *     MAX_WARNINGS, MAX_ERRORS, TRANSITIONS, HEARTBEAT_STALE_MS,
 *     AUDIT_MAX, MAX_WORKERS, ROLE_LABELS
 *   functions: spawnWorker, getWorker, listWorkers, changeRole,
 *     transitionWorker, canTransition, recordHeartbeat,
 *     heartbeatAgeMs, isStale, recordWarning, recordError,
 *     isLiveActive, toolAvailability, getWorkersActive,
 *     validateWorker, removeWorker, summary, getAuditLog,
 *     clearAuditLog, resetEngine
 *   types: WorkerRecord, WorkerInput, WorkerStatus,
 *     AutonomyLevel, HealthState (+ Permission, re-exported
 *     from src/permissions.ts where the record/input types use it)
 *
 * Internal helpers are NOT re-exported here (nowIso,
 * isNonEmptyString, clone, cloneWorker, aliasValue, isAngelId,
 * isCanonicalTribeId, checkNameAgainstPool, findSecretField,
 * workers, auditLog, appendAudit, findWorker, ...). findWorker
 * is exported from ./worker-engine-core only so
 * ./worker-engine-ops can import it; it is NOT public API and
 * is NOT re-exported here or placed on the WorkerEngine object.
 *
 * Shape notes (js-verbatim, do not "fix"):
 *   - ROLE_LABELS stays a FUNCTION (js WorkerEngine.ROLE_LABELS
 *     is knownRoleLabels, not the array). Each call returns a
 *     fresh copy.
 *   - The array constants and TRANSITIONS are copied onto the
 *     object (.slice() / per-key copy), exactly as the js export
 *     block does, so a caller mutating WorkerEngine.* cannot
 *     corrupt the canonical authorities.
 *
 * No UI wiring, no call sites, no execution capability. No
 * localStorage / IndexedDB. No secrets.
 */

import {
  ANGEL_IDS,
  AUDIT_MAX,
  AUTONOMY_LEVELS,
  CANONICAL_TRIBE_IDS,
  HEARTBEAT_STALE_MS,
  HEALTH_STATES,
  MAX_ERRORS,
  MAX_WARNINGS,
  MAX_WORKERS,
  NAME_PENDING,
  ROLE_LABELS,
  TRANSITIONS,
  WORKER_STATES,
} from './worker-engine-vocab';
import {
  canTransition,
  changeRole,
  getWorker,
  getWorkersActive,
  isLiveActive,
  listWorkers,
  removeWorker,
  resetEngine,
  spawnWorker,
  transitionWorker,
  getAuditLog,
  clearAuditLog,
} from './worker-engine-core';
import {
  heartbeatAgeMs,
  isStale,
  recordError,
  recordHeartbeat,
  recordWarning,
  summary,
  toolAvailability,
} from './worker-engine-ops';
import { validateWorker } from './worker-engine-validation';

export {
  ANGEL_IDS,
  AUDIT_MAX,
  AUTONOMY_LEVELS,
  CANONICAL_TRIBE_IDS,
  HEARTBEAT_STALE_MS,
  HEALTH_STATES,
  MAX_ERRORS,
  MAX_WARNINGS,
  MAX_WORKERS,
  NAME_PENDING,
  ROLE_LABELS,
  TRANSITIONS,
  WORKER_STATES,
  canTransition,
  changeRole,
  getWorker,
  getWorkersActive,
  isLiveActive,
  listWorkers,
  removeWorker,
  resetEngine,
  spawnWorker,
  transitionWorker,
  getAuditLog,
  clearAuditLog,
  heartbeatAgeMs,
  isStale,
  recordError,
  recordHeartbeat,
  recordWarning,
  summary,
  toolAvailability,
  validateWorker,
};
export type {
  AutonomyLevel,
  HealthState,
  WorkerInput,
  WorkerRecord,
  WorkerStatus,
} from './worker-engine-types';
export type { Permission } from './permissions';

export const WorkerEngine = {
  CANONICAL_TRIBE_IDS: [...CANONICAL_TRIBE_IDS],
  ANGEL_IDS: [...ANGEL_IDS],
  NAME_PENDING,
  WORKER_STATES: [...WORKER_STATES],
  AUTONOMY_LEVELS: [...AUTONOMY_LEVELS],
  HEALTH_STATES: [...HEALTH_STATES],
  MAX_WARNINGS,
  MAX_ERRORS,
  TRANSITIONS: Object.fromEntries(
    Object.entries(TRANSITIONS).map(([k, v]) => [k, [...v]]),
  ) as { [K in keyof typeof TRANSITIONS]: string[] },
  HEARTBEAT_STALE_MS,
  AUDIT_MAX,
  MAX_WORKERS,
  ROLE_LABELS,
  spawnWorker,
  getWorker,
  listWorkers,
  changeRole,
  transitionWorker,
  canTransition,
  recordHeartbeat,
  heartbeatAgeMs,
  isStale,
  recordWarning,
  recordError,
  isLiveActive,
  toolAvailability,
  getWorkersActive,
  validateWorker,
  removeWorker,
  summary,
  getAuditLog,
  clearAuditLog,
  resetEngine,
};
