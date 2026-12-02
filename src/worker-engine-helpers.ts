/**
 * Worker Engine — pure helpers (WF-1C Cut 4).
 *
 * Port of js/worker-engine.js lines 209–435 (frozen reference — the
 * js file stays in place, untouched). Pure functions only: no state,
 * no storage, no network, no DOM. No localStorage / IndexedDB call
 * lives here (or anywhere in this cut).
 *
 * Import, never guard — one canonical authority per vocabulary:
 *   - ANGEL_IDS / CANONICAL_TRIBE_IDS → ./worker-engine-vocab
 *     (derived, not literals). SARAQAEL lives ONLY in the vocab
 *     file, inserted after "sariel" as an alias of SARIEL per owner
 *     decision (c), Cut 0; this file CONSUMES ANGEL_IDS and does
 *     NOT re-derive the alias — no second copy.
 *   - checkNameAgainstPool → getName from ./naming-pool, per owner
 *     decision (a), Cut 0 (wire to the real API). No PENDING name
 *     is ever treated as approved; no name is ever invented.
 *   - findSecretField → the single shared implementation in
 *     ./secret-pattern (imported below as scanSecretFields). This
 *     file only assembles the engine's field list, verbatim from
 *     js; it does NOT re-implement the pattern or the scan.
 *   - knownRoleLabels is NOT duplicated here: it lives in
 *     ./worker-engine-vocab as the ROLE_LABELS function (js
 *     WorkerEngine.ROLE_LABELS is a function, not the array — the
 *     port keeps it a function; do not "fix" it into an array).
 *   - The dead probes are DROPPED, not ported: isCanonicalTribeId
 *     loses the TribePrincipals probes (isValidTribeId / isTribeId /
 *     PRINCIPALS / ids — none of which exist in the js module
 *     either; the string-list check fires first, as in js), and
 *     checkNameAgainstPool loses the BotNamingPool probes
 *     (isApproved / lookup / names / has — all four miss against
 *     the real pool object, so name validation never ran in js).
 *
 * Deliberate differences from js (all settled by Cut 0 / the plan,
 * none silent):
 *   - checkNameAgainstPool has no "pool absent → UNKNOWN" branch
 *     and no "shape not recognised → UNKNOWN" branch: the pool is
 *     imported, so a missing import fails the build instead of
 *     silently accepting every name with provenance UNKNOWN.
 *     A name not found in the pool returns REQUIRES_VERIFICATION,
 *     exactly as js's lookup branch did when the pool answered.
 *   - checkNameAgainstPool reads found.approvalState only. js read
 *     approvalState || DanielApprovalState || state; in src the two
 *     fields always mirror each other (enforced by validatePool),
 *     so the fallbacks can never change the answer.
 *   - availabilityState is IGNORED by the check, as in js.
 */

import { ANGEL_IDS, CANONICAL_TRIBE_IDS } from './worker-engine-vocab';
import { getName } from './naming-pool';
import { findSecretField as scanSecretFields } from './secret-pattern';
import type { NameCheckResult, WarningEntry, WorkerRecord } from './worker-engine-types';

export function nowIso(): string {
  return new Date().toISOString();
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isStringArray(value: unknown): value is string[] {
  if (!Array.isArray(value)) return false;
  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string') return false;
  }
  return true;
}

// Shallow copy: primitives pass through, arrays are sliced, plain
// objects are copied own-property by own-property. Nested objects
// are shared, exactly as in js — cloneWorker below re-copies the
// fields that must not be shared.
export function clone<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.slice() as T;
  const source = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) out[key] = source[key];
  }
  return out as T;
}

export function cloneWorker(worker: WorkerRecord | null | undefined): WorkerRecord | null {
  if (!worker) return null;
  const out = clone(worker);
  out.tools = Array.isArray(worker.tools) ? worker.tools.slice() : [];
  // Spec aliases: the canonical spec name and the historical name
  // always carry the same value. A record read back without one of
  // them is normalised here so callers never see a disagreement.
  out.toolAssignments = Array.isArray(worker.toolAssignments)
    ? worker.toolAssignments.slice()
    : out.tools.slice();
  out.permissions = Array.isArray(worker.permissions) ? worker.permissions.slice() : [];
  out.permissionProfile = Array.isArray(worker.permissionProfile)
    ? worker.permissionProfile.slice()
    : out.permissions.slice();
  out.history = Array.isArray(worker.history) ? worker.history.slice() : [];
  out.warnings = Array.isArray(worker.warnings) ? worker.warnings.slice() : [];
  out.errors = Array.isArray(worker.errors) ? worker.errors.slice() : [];
  out.currentTaskId =
    worker.currentTaskId !== undefined
      ? worker.currentTaskId
      : worker.currentTask !== undefined
        ? worker.currentTask
        : null;
  out.currentTask =
    worker.currentTask !== undefined
      ? worker.currentTask
      : worker.currentTaskId !== undefined
        ? worker.currentTaskId
        : null;
  out.parentPrincipalId =
    worker.parentPrincipalId !== undefined ? worker.parentPrincipalId : worker.parentTribeId;
  out.parentTribeId =
    worker.parentTribeId !== undefined ? worker.parentTribeId : worker.parentPrincipalId;
  out.model = clone(worker.model !== undefined ? worker.model : worker.modelAssignment);
  out.modelAssignment = clone(
    worker.modelAssignment !== undefined ? worker.modelAssignment : worker.model,
  );
  out.lastHeartbeat =
    worker.lastHeartbeat !== undefined
      ? worker.lastHeartbeat
      : worker.lastHeartbeatAt !== undefined
        ? worker.lastHeartbeatAt
        : null;
  out.lastHeartbeatAt =
    worker.lastHeartbeatAt !== undefined
      ? worker.lastHeartbeatAt
      : worker.lastHeartbeat !== undefined
        ? worker.lastHeartbeat
        : null;
  return out;
}

export function newWorkerId(): string {
  return 'wkr-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

// Value equality for alias comparison: primitives by ===, objects
// (model assignments) by their JSON shape.
export function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
}

// Resolves one field given under several names (canonical spec name
// plus historical aliases). Returns {conflict, value}: conflict is
// true when two different values were supplied for the same field —
// the caller rejects that, never silently picks one. A null/undefined
// value does not count as supplying the field. On conflict, value is
// the FIRST value seen, as in js (the caller discards it with the
// rejection — it is never used as the resolved value).
//
// `data` is typed as object (not Record<string, unknown>) so Cut 6
// can pass the WorkerInput interface directly: interfaces carry no
// implicit index signature, so they are not assignable to
// Record<string, unknown>, but every object is assignable to object.
export function aliasValue(data: object, keys: string[]): { conflict: boolean; value: unknown } {
  const record = data as Record<string, unknown>;
  let found: unknown;
  let seen = false;
  for (let i = 0; i < keys.length; i++) {
    const v = record[keys[i]];
    if (v !== undefined && v !== null) {
      if (seen && !sameValue(v, found)) return { conflict: true, value: found };
      found = v;
      seen = true;
    }
  }
  return { conflict: false, value: seen ? found : undefined };
}

// Warnings / errors entries are {at, message} objects or plain
// strings; anything else is not a warning/error entry.
export function isWarningList(value: unknown): value is WarningEntry[] {
  if (!Array.isArray(value)) return false;
  for (let i = 0; i < value.length; i++) {
    const e: unknown = value[i];
    if (typeof e === 'string') {
      if (!e.trim()) return false;
    } else if (e && typeof e === 'object') {
      if (!isNonEmptyString((e as Record<string, unknown>).message)) return false;
    } else {
      return false;
    }
  }
  return true;
}

export function isAngelId(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const lower = value.trim().toLowerCase();
  if (ANGEL_IDS.indexOf(lower) !== -1) return true;
  if (lower.indexOf('angel-') === 0) return true;
  // "angel-michael" / "tribe-michael": an Angel name anywhere in the
  // id is an Angel identity, not a Tribe principal.
  for (let i = 0; i < ANGEL_IDS.length; i++) {
    if (lower.indexOf(ANGEL_IDS[i]) !== -1) return true;
  }
  return false;
}

// Canonical Tribe id check: the derived string list fires first, as
// in js — and it is the ONLY check now. The TribePrincipals probes
// (isCanonicalId / isValidTribeId / isTribeId / listPrincipals /
// PRINCIPALS / ids) are dropped: four of the six never existed in
// the js module, and the derived CANONICAL_TRIBE_IDS already holds
// exactly the same 12 ids from the same authority
// (TRIBE_PRINCIPALS), so the probes could never add an answer the
// list does not already give. Import, never guard.
export function isCanonicalTribeId(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  return CANONICAL_TRIBE_IDS.indexOf(value) !== -1;
}

// Naming-pool validation, wired to the real pool API (owner
// decision (a), Cut 0): getName returns the entry or null.
// Mapping, per plan §3c:
//   entry with approvalState APPROVED            → APPROVED
//   entry with approvalState PENDING             → REQUIRES_VERIFICATION
//   entry with approvalState REQUIRES_VERIFICATION → REQUIRES_VERIFICATION
//   getName returns null (name not in the pool)  → REQUIRES_VERIFICATION
// No PENDING name is ever treated as approved. No name is ever
// invented. availabilityState is ignored by the check, as in js.
// NAME_PENDING never reaches this function: spawnWorker (Cut 6)
// returns the inline UNKNOWN result for it, exactly as js does.
// Returns { approvalState, note }.
export function checkNameAgainstPool(name: string): NameCheckResult {
  const found = getName(name);
  if (!found) {
    return {
      approvalState: 'REQUIRES_VERIFICATION',
      note: 'Name was not found in the naming pool; verification required.',
    };
  }
  if (found.approvalState === 'APPROVED') {
    return { approvalState: 'APPROVED', note: 'Name approved in the naming pool.' };
  }
  return {
    approvalState: 'REQUIRES_VERIFICATION',
    note:
      'Name record exists in the naming pool with state ' +
      found.approvalState +
      '; verification required.',
  };
}

// Secret-field scan over a worker record. The FIELD LIST below is
// the engine's own, verbatim from js (canonicalName, currentRole,
// currentTask, nameProvenance as a string-or-null, history notes).
// The SCAN itself is the single shared implementation imported
// from ./secret-pattern — this function does not re-implement the
// pattern or the scan. The shared helper also scans array-valued
// fields, but every field assembled here is a string or null, so
// that branch can never change an engine result.
export function findSecretField(worker: WorkerRecord): string | null {
  const fields: Array<[string, unknown]> = [
    ['canonicalName', worker.canonicalName],
    ['currentRole', worker.currentRole],
    ['currentTask', worker.currentTask],
    ['nameProvenance', typeof worker.nameProvenance === 'string' ? worker.nameProvenance : null],
  ];
  const history = Array.isArray(worker.history) ? worker.history : [];
  for (let i = 0; i < history.length; i++) {
    if (history[i] && typeof history[i].note === 'string') {
      fields.push(['history[' + i + '].note', history[i].note]);
    }
  }
  return scanSecretFields(worker, fields);
}
