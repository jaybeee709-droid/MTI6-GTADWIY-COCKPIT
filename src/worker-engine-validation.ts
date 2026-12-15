/**
 * Worker Engine — validation (WF-1C Cut 5).
 *
 * Port of js/worker-engine.js lines 446–581 (frozen reference — the
 * js file stays in place, untouched). validateWorker(record): string[]
 * returns an array of error strings (empty = valid) and never throws.
 * Every rule is verbatim from js, including: alias pairs must agree
 * (currentTask/currentTaskId, parentPrincipalId/parentTribeId,
 * model/modelAssignment, tools/toolAssignments,
 * permissions/permissionProfile, lastHeartbeat/lastHeartbeatAt);
 * TRANSACTIONAL in permissions is an error (never granted);
 * UNAVAILABLE likewise (UQ-4 RULED Dec 4 ~15:24; Dec 4
 * open-mandate follow-up — NOT in the js original, the TS port
 * is the stricter authority here); the secret-field scan; bounds
 * (warnings/errors ≤ 50 entries each).
 *
 * Import, never guard — one canonical authority per vocabulary:
 *   - Permissions: PERMISSIONS + isKnownPermission() from
 *     ./permissions. js knownPermissions() is gone: it returned
 *     StarCommand.PERMISSIONS when loaded, else the identical
 *     FALLBACK_PERMISSIONS list. The fallback list is DELETED, not
 *     moved, and the StarCommand branch is dropped — src PERMISSIONS
 *     mirrors StarCommand.PERMISSIONS exactly (same 7 values, same
 *     order, WF-1A-0), so the replacement cannot change an answer.
 *     The unknown check reads the PERMISSIONS list verbatim from js
 *     (known.indexOf(...) === -1); the TRANSACTIONAL refusal is
 *     guarded by isKnownPermission() so the literal comparison runs
 *     on a value confirmed to be a known Permission — TRANSACTIONAL
 *     is always known, so the guard can never suppress a refusal js
 *     would fire, and can never fire one js would not. The
 *     UNAVAILABLE refusal uses the same guard; unlike TRANSACTIONAL
 *     it fires a refusal js would not — by design (UQ-4: a stored
 *     class naming UNAVAILABLE is malformed).
 *   - Secret-field scan: findSecretField from ./worker-engine-helpers,
 *     which delegates to the single shared implementation in
 *     ./secret-pattern. No second scanner lives here.
 *   - Identity checks (isCanonicalTribeId, isAngelId) and the string /
 *     list / equality helpers: ./worker-engine-helpers.
 *   - Vocabularies (WORKER_STATES, AUTONOMY_LEVELS, MAX_WARNINGS,
 *     MAX_ERRORS, CANONICAL_TRIBE_IDS): ./worker-engine-vocab.
 *   - Record type: ./worker-engine-types.
 *
 * Typing notes (no rule narrowed or widened silently):
 *   - The parameter is WorkerRecord, not a partial and not
 *     `WorkerRecord | null`: js calls validateWorker with the full
 *     record (js line 575, via spawn/transition paths), and Cut 6
 *     callers pass full records. The opening "must be an object"
 *     guard is unreachable under the type but is preserved, so a
 *     null or non-object record arriving via a JS caller or a cast
 *     still returns the js error instead of throwing.
 *   - The model else-branch ("must be a model-router assignment
 *     reference (string or object) or null") is likewise unreachable
 *     under the WorkerRecord type (model is string | object | null)
 *     but is preserved for a runtime record carrying e.g. a number.
 *   - Alias agreement for tools/toolAssignments and
 *     permissions/permissionProfile uses JSON.stringify comparison,
 *     verbatim from js — order-sensitive, exactly as js behaves.
 *   - validateWorker does NOT check the name against the naming pool
 *     (that is spawn-time checkNameAgainstPool, Cut 4), does NOT
 *     restrict health to HEALTH_STATES (js checks only a non-empty
 *     string), and does NOT restrict currentRole to the role labels
 *     (js checks only a non-empty string). No rule is invented here.
 */

import { PERMISSIONS, isKnownPermission } from './permissions';
import {
  AUTONOMY_LEVELS,
  CANONICAL_TRIBE_IDS,
  MAX_ERRORS,
  MAX_WARNINGS,
  WORKER_STATES,
} from './worker-engine-vocab';
import {
  findSecretField,
  isAngelId,
  isCanonicalTribeId,
  isNonEmptyString,
  isStringArray,
  isWarningList,
  sameValue,
} from './worker-engine-helpers';
import type { WorkerRecord } from './worker-engine-types';
import { resolvePrincipalAlias, samePrincipalId } from './principal-aliases';

// Returns an array of error strings (empty = valid). Never throws.
export function validateWorker(record: WorkerRecord): string[] {
  const errors: string[] = [];
  if (!record || typeof record !== 'object') {
    return ['Worker must be an object.'];
  }
  if (!isNonEmptyString(record.workerId)) {
    errors.push('workerId is required and must be a non-empty string.');
  }
  if (!isNonEmptyString(record.canonicalName)) {
    errors.push(
      'canonicalName is required and must be a non-empty string (use NAME_PENDING when no name is approved).',
    );
  }
  if (!isCanonicalTribeId(resolvePrincipalAlias(record.parentTribeId))) {
    errors.push(
      'parentTribeId must be one of the 12 canonical Tribe principal IDs: ' +
        CANONICAL_TRIBE_IDS.join(', ') +
        '.',
    );
  }
  if (isAngelId(record.parentTribeId)) {
    errors.push('parentTribeId must not be an Angel identity — Angels are not Tribe workers.');
  }
  if (!isNonEmptyString(record.currentRole)) {
    errors.push('currentRole is required and must be a non-empty string.');
  }
  if (record.currentTask !== null && !isNonEmptyString(record.currentTask)) {
    errors.push('currentTask must be a task id string or null.');
  }
  if (
    record.currentTaskId !== undefined &&
    record.currentTaskId !== null &&
    !isNonEmptyString(record.currentTaskId)
  ) {
    errors.push('currentTaskId must be a task id string or null.');
  }
  if (
    record.currentTaskId !== undefined &&
    record.currentTask !== undefined &&
    record.currentTaskId !== null &&
    record.currentTask !== null &&
    record.currentTaskId !== record.currentTask
  ) {
    errors.push('currentTaskId and currentTask must agree — they are the same assignment under two names.');
  }
  if (
    record.parentPrincipalId !== undefined &&
    record.parentPrincipalId !== null &&
    !samePrincipalId(record.parentPrincipalId, record.parentTribeId)
  ) {
    errors.push('parentPrincipalId and parentTribeId must agree — they are the same principal under two names.');
  }
  if (record.origin !== undefined && !isNonEmptyString(record.origin)) {
    errors.push('origin must be a non-empty string describing the spawn provenance.');
  }
  if (
    record.autonomyLevel !== undefined &&
    AUTONOMY_LEVELS.indexOf(record.autonomyLevel) === -1
  ) {
    errors.push('autonomyLevel must be one of: ' + AUTONOMY_LEVELS.join(', ') + '.');
  }
  if (record.health !== undefined && !isNonEmptyString(record.health)) {
    errors.push('health must be a non-empty string.');
  }
  if (record.model !== null && record.model !== undefined) {
    const m = record.model;
    if (typeof m === 'string') {
      if (!m.trim()) errors.push('model must be a non-empty model assignment reference or null.');
    } else if (typeof m === 'object') {
      if (
        !isNonEmptyString(m.modelId) &&
        !isNonEmptyString(m.assignmentId) &&
        !isNonEmptyString(m.id)
      ) {
        errors.push('model object must carry a modelId, assignmentId, or id.');
      }
    } else {
      errors.push('model must be a model-router assignment reference (string or object) or null.');
    }
  }
  if (!Array.isArray(record.tools) || !isStringArray(record.tools)) {
    errors.push('tools must be an array of tool ids (strings).');
  }
  if (record.toolAssignments !== undefined) {
    if (!Array.isArray(record.toolAssignments) || !isStringArray(record.toolAssignments)) {
      errors.push('toolAssignments must be an array of tool ids (strings).');
    } else if (
      Array.isArray(record.tools) &&
      JSON.stringify(record.toolAssignments) !== JSON.stringify(record.tools)
    ) {
      errors.push('toolAssignments and tools must agree — they are the same assignment under two names.');
    }
  }
  if (!Array.isArray(record.permissions) || !isStringArray(record.permissions)) {
    errors.push('permissions must be an array of permission strings.');
  } else {
    const known: readonly string[] = PERMISSIONS;
    for (let i = 0; i < record.permissions.length; i++) {
      const permission = record.permissions[i];
      if (known.indexOf(permission) === -1) {
        errors.push('Unknown permission: ' + permission + '.');
      }
      if (isKnownPermission(permission) && permission === 'TRANSACTIONAL') {
        errors.push(
          'TRANSACTIONAL permission is never granted — no transactional capability exists in this cockpit.',
        );
      }
      if (isKnownPermission(permission) && permission === 'UNAVAILABLE') {
        errors.push(
          'UNAVAILABLE permission is never granted — it is a system state, not a grant.',
        );
      }
    }
  }
  if (record.permissionProfile !== undefined) {
    if (!Array.isArray(record.permissionProfile) || !isStringArray(record.permissionProfile)) {
      errors.push('permissionProfile must be an array of permission strings.');
    } else if (
      Array.isArray(record.permissions) &&
      JSON.stringify(record.permissionProfile) !== JSON.stringify(record.permissions)
    ) {
      errors.push('permissionProfile and permissions must agree — they are the same profile under two names.');
    }
  }
  if (record.modelAssignment !== undefined && !sameValue(record.modelAssignment, record.model)) {
    errors.push('modelAssignment and model must agree — they are the same assignment under two names.');
  }
  if (WORKER_STATES.indexOf(record.status) === -1) {
    errors.push('status must be one of: ' + WORKER_STATES.join(', ') + '.');
  }
  if (!Array.isArray(record.history)) {
    errors.push('history must be an array of entries.');
  }
  if (
    record.lastHeartbeatAt !== null &&
    record.lastHeartbeatAt !== undefined &&
    typeof record.lastHeartbeatAt !== 'number'
  ) {
    errors.push('lastHeartbeatAt must be a millisecond timestamp or null.');
  }
  if (
    record.lastHeartbeat !== undefined &&
    record.lastHeartbeat !== null &&
    typeof record.lastHeartbeat !== 'number'
  ) {
    errors.push('lastHeartbeat must be a millisecond timestamp or null.');
  }
  if (
    record.lastHeartbeat !== undefined &&
    record.lastHeartbeatAt !== undefined &&
    record.lastHeartbeat !== null &&
    record.lastHeartbeatAt !== null &&
    record.lastHeartbeat !== record.lastHeartbeatAt
  ) {
    errors.push('lastHeartbeat and lastHeartbeatAt must agree — they are the same heartbeat under two names.');
  }
  if (record.warnings !== undefined) {
    if (!isWarningList(record.warnings)) {
      errors.push('warnings must be an array of warning entries (strings or {at, message} objects).');
    } else if (record.warnings.length > MAX_WARNINGS) {
      errors.push('warnings is bounded to ' + MAX_WARNINGS + ' entries.');
    }
  }
  if (record.errors !== undefined) {
    if (!isWarningList(record.errors)) {
      errors.push('errors must be an array of error entries (strings or {at, message} objects).');
    } else if (record.errors.length > MAX_ERRORS) {
      errors.push('errors is bounded to ' + MAX_ERRORS + ' entries.');
    }
  }
  const secretField = findSecretField(record);
  if (secretField) {
    errors.push(
      'Field ' +
        secretField +
        ' looks like a secret or credential and must not be stored in a worker record.',
    );
  }
  return errors;
}
