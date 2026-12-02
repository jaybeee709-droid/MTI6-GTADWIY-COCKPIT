/**
 * Worker Engine — vocabularies + lifecycle constants (WF-1C Cut 3).
 *
 * Port of js/worker-engine.js lines 81–208 (canonical identities,
 * lifecycle constants, vocabularies). The js file stays in place,
 * untouched, as the frozen reference.
 *
 * Import, never guard: each reused vocabulary comes from its one
 * canonical src authority, and the in-file fallback lists from js
 * are DELETED here, not moved:
 *   - the 12-id CANONICAL_TRIBE_IDS literal → derived from
 *     TRIBE_PRINCIPALS (src/worlds-data.ts)
 *   - the 8-name ANGEL_IDS literal → derived from ANGEL_REGISTRY
 *     (src/angel-registry.ts) plus the saraqael alias (see below)
 *   - knownRoleLabels()'s 8-role fallback list → imported
 *     ROLE_LABELS (src/principal-assignments.ts)
 *   - FALLBACK_PERMISSIONS → deleted; the canonical PERMISSIONS
 *     live in src/permissions.ts and are imported by the
 *     validation cut (Cut 5), not here — this file needs no
 *     permission vocabulary.
 *   - the in-engine SECRET_PATTERN copy → deleted; the single
 *     shared pattern is src/secret-pattern.ts (Cut 1), imported
 *     by the helpers cut (Cut 4), not here.
 *
 * Engine-owned vocabularies carried over verbatim: WORKER_STATES,
 * TRANSITIONS (COMPLETE / FAILED terminal), AUTONOMY_LEVELS (MANUAL
 * default), HEALTH_STATES (UNKNOWN default), HEARTBEAT_STALE_MS
 * (60000), MAX_WARNINGS / MAX_ERRORS (50), AUDIT_MAX (200),
 * MAX_WORKERS (200), NAME_PENDING.
 */

import { ANGEL_REGISTRY } from './angel-registry';
import { ROLE_LABELS as PRINCIPAL_ROLE_LABELS } from './principal-assignments';
import { TRIBE_PRINCIPALS } from './worlds-data';

// The 12 canonical Tribe principal IDs (owner ruling Nov 14, 2026;
// arrangement corresponds to the Revelation 7 list; modern normalized
// spellings). Derived from TRIBE_PRINCIPALS — same 12 values, same
// order — so there is one authority, not a second literal list.
// These are the ONLY valid parentTribeId values.
export const CANONICAL_TRIBE_IDS: string[] = TRIBE_PRINCIPALS.map((p) => p.id);

// Angel identities (separate registry; Angels are NOT Tribe members
// and are never Tribe workers). Derived from ANGEL_REGISTRY, stored
// lowercase for comparison; "angel-" prefixed forms are rejected
// too (see isAngelId, Cut 4).
//
// SARAQAEL — owner decision (c), Cut 0: SARAQAEL is recorded here as
// an ALIAS of SARIEL, citing the owner ruling "SARIEL/SARAQAEL" and
// js ANGEL_NAMES. It is inserted directly after "sariel" so this
// list holds exactly the js ANGEL_IDS values in exactly the js
// order. It is NEVER an entry in ANGEL_REGISTRY (the registry keeps
// its 7-entry shape), NEVER activated, NEVER assigned work. No new
// Angel is added by this derivation.
export const ANGEL_IDS: string[] = (() => {
  const names = ANGEL_REGISTRY.map((a) => a.name.toLowerCase());
  const sarielIndex = names.indexOf('sariel');
  names.splice(sarielIndex === -1 ? names.length : sarielIndex + 1, 0, 'saraqael');
  return names;
})();

export const NAME_PENDING = 'NAME_PENDING';

// ---- Lifecycle ----------------------------------------------------------

// Worker states. COMPLETE and FAILED are terminal: TRANSITIONS
// below allows no transition out of either.
export const WORKER_STATES = [
  'SPAWNED',
  'ASSIGNED',
  'ACTIVE',
  'PAUSED',
  'IDLE',
  'COMPLETE',
  'FAILED',
] as const;

// Strict allowlist. No transitions out of COMPLETE / FAILED.
// IDLE is a holding state: a worker parked between assignments.
export const TRANSITIONS = {
  SPAWNED: ['ASSIGNED', 'FAILED'],
  ASSIGNED: ['ACTIVE', 'IDLE', 'FAILED'],
  ACTIVE: ['PAUSED', 'COMPLETE', 'FAILED'],
  PAUSED: ['ACTIVE', 'IDLE', 'FAILED'],
  IDLE: ['ASSIGNED', 'ACTIVE', 'FAILED'],
  COMPLETE: [],
  FAILED: [],
} as const;

// A worker with no heartbeat in this window is STALE, never assumed
// active. 60 seconds: generous enough for a record-keeping heartbeat,
// short enough that staleness means something.
export const HEARTBEAT_STALE_MS = 60000;

// Autonomy levels (owner spec §44, closed set). MANUAL is the
// default: a worker does nothing on its own until its autonomy is
// explicitly raised, and financial execution is never autonomous.
export const AUTONOMY_LEVELS = ['MANUAL', 'ASSISTED', 'SUPERVISED_AUTO', 'AUTO_INTERNAL'] as const;

// Health vocabulary. UNKNOWN is the default: no health evidence
// exists until a heartbeat or a check records it.
export const HEALTH_STATES = ['UNKNOWN', 'HEALTHY', 'DEGRADED', 'UNHEALTHY'] as const;

// Warnings and errors are append-only and bounded: the newest 50
// entries are kept, the oldest are dropped.
export const MAX_WARNINGS = 50;
export const MAX_ERRORS = 50;

export const AUDIT_MAX = 200;
export const MAX_WORKERS = 200;

// ---- Role labels ----------------------------------------------------------
//
// Role labels come from the canonical assignment labels in
// src/principal-assignments.ts. Roles in this engine are descriptive
// assignment labels (including intelligence domains such as "Asset
// Intelligence" and "Network Intelligence"), never identities — so
// any non-empty string is a valid role here; the labels are exposed
// for callers that want the closed set, not enforced as the only
// roles.
//
// js WorkerEngine.ROLE_LABELS is a FUNCTION (knownRoleLabels), not
// the array — the port keeps it a function so the public API type is
// unchanged. Do NOT "fix" it into an array during the port; that is
// a behavior-adjacent API change for a later item if the owner
// wants it. Each call returns a fresh copy, as js does (.slice()).
// The in-file 8-role fallback list is deleted; the imported list
// holds the identical 8 roles in the identical order.
export function ROLE_LABELS(): string[] {
  return [...PRINCIPAL_ROLE_LABELS];
}
