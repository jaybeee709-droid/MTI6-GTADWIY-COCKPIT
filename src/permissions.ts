/* MTI6-GTADWIY-COCKPIT — Permission vocabulary (WF-1A-0, Option 1)
 *
 * Mirrors the current StarCommand permission vocabulary.
 *
 * This file exists to support WF-1 activation work without introducing
 * additional fallback copies.
 *
 * Future authority consolidation is tracked separately.
 *
 * Source of the list: js/star-command-constants.js (PERMISSIONS).
 * Changes to the vocabulary land there first; this file mirrors it.
 * The js/ consumers — js/star-command.js, js/worker-engine.js and
 * js/crypto-bot-assignments.js — each carry the same closed list as a
 * typeof-guard fallback. The ported Worker Engine imports this module
 * instead of falling back, so no eighth copy is created.
 *
 * TRANSACTIONAL: present in the list so it can be recognised and
 * refused. It is validated, never granted, never enabled. There is no
 * transactional capability in this cockpit.
 * INFORMATIONAL ≠ TRANSACTIONAL: an informational permission never
 * implies a transactional one.
 *
 * Evidence behind NONTRANSACTIONALPERMISSIONS: 0 of the 25 crypto roles
 * in js/crypto-bot-assignments.js require TRANSACTIONAL. Their
 * requiresPermissions use only INFORMATIONAL, READ_ONLY, ASSISTED,
 * NAVIGATIONAL and APPROVAL_REQUIRED — and the js validator rejects any
 * role that requires TRANSACTIONAL.
 */

export const PERMISSIONS = [
  "INFORMATIONAL",
  "NAVIGATIONAL",
  "READ_ONLY",
  "ASSISTED",
  "APPROVAL_REQUIRED",
  "TRANSACTIONAL",
  "UNAVAILABLE",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export function isKnownPermission(value: unknown): value is Permission {
  return typeof value === "string" && (PERMISSIONS as readonly string[]).includes(value);
}

export function isTransactional(permission: Permission): boolean {
  return permission === "TRANSACTIONAL";
}

// .filter() on an as const array returns Permission[], not the narrowed
// type, so the cast is needed: the predicate guarantees no TRANSACTIONAL
// remains, which makes the cast sound.
export const NONTRANSACTIONALPERMISSIONS = (PERMISSIONS.filter(
  (p) => p !== "TRANSACTIONAL",
) as Exclude<Permission, "TRANSACTIONAL">[]);

// GRANTABLE_PERMISSIONS (UQ-4, open-mandate follow-up Dec 4):
// PERMISSIONS minus TRANSACTIONAL and UNAVAILABLE — the list the
// three owner pickers offer. UNAVAILABLE is never offered as a
// tickable option (it is refused at save, never granted), and
// TRANSACTIONAL is never offered either. The cast is sound for
// the same reason as NONTRANSACTIONALPERMISSIONS: the predicate
// guarantees neither value remains.
export const GRANTABLE_PERMISSIONS = (PERMISSIONS.filter(
  (p) => p !== "TRANSACTIONAL" && p !== "UNAVAILABLE",
) as Exclude<Permission, "TRANSACTIONAL" | "UNAVAILABLE">[]);
