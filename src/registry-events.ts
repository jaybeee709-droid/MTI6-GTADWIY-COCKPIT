/**
 * Tribe Registry — registry audit events (Priority 2 of the
 * owner's multi-track bot plan).
 *
 * The Registry's own audit surface, separate from mission
 * lifecycle events (mission-events.ts) and from executor-run
 * telemetry (mission-telemetry.ts). One recording per change
 * (Registry spec §4.7): a permission change writes exactly one
 * REGISTRY_PERMISSION_SET event; a knowledge change writes
 * exactly one REGISTRY_KNOWLEDGE_SET event. Role/task changes
 * write snapshot history, not events — so WF-3 never counts a
 * role change twice.
 *
 * Rules (spec §7):
 *  - REGISTRY_ROLE_SET is reserved and unused in this build
 *    (listed so a later reader does not invent a second
 *    role-change recording).
 *  - REGISTRY_ROW_CREATED fires when a permission/knowledge
 *    change writes a principal's first Registry row — the row
 *    coming into existence is a separate fact from the change
 *    itself. Rows are never seeded; a fresh profile has no rows.
 *  - recordRegistryEvent is best-effort: a storage failure
 *    never fails the change (same rule as recordMissionEvent).
 *  - Events are audit, not progress: nothing derives a
 *    principal's state from its events. WF-3 aggregates them.
 *  - A refused TRANSACTIONAL grant is logged as a
 *    REGISTRY_PERMISSION_SET refusal note — never silent
 *    (spec §8).
 */
/* F3 Part 1 — `at` is ms since epoch (canonical audit
 * timestamp); the loader accepts legacy ISO strings and
 * normalizes them on load (lazy migration, no rewrite of
 * stored data). See auditTimestampToMs in audit-trail.ts. */
import { auditTimestampToMs } from './audit-trail';

export const REGISTRY_EVENTS_KEY = 'mti6_registry_events_v1';

/** Audit bound, matching AUDIT_MAX (worker-engine-vocab.ts) and MISSION_EVENTS_MAX. */
export const REGISTRY_EVENTS_MAX = 200;

export const REGISTRY_EVENT_KINDS = [
  'REGISTRY_PERMISSION_SET',
  'REGISTRY_KNOWLEDGE_SET',
  'REGISTRY_ROLE_SET',
  'REGISTRY_ROW_CREATED',
] as const;
export type RegistryEventKind = (typeof REGISTRY_EVENT_KINDS)[number];

export interface RegistryEvent {
  kind: RegistryEventKind;
  /** F3 Part 1 — canonical audit timestamp: ms since epoch.
   *  Writers emit Date.now(); the loader accepts a legacy
   *  ISO string and normalizes it (lazy migration). */
  at: number;
  principalId: string; // canonical roster id
  /** The Angel whose action produced the event, when the actor
   *  is an Angel (A-OQ-9, ruled Dec 4 ~15:10 — Actor: ANGEL,
   *  ActorId: the approved Angel; OQ-P3-5, option (c) — additive
   *  fields on the existing frozen event shapes). Additive;
   *  absent for every non-Angel event. An Angel id cannot
   *  honestly sit in `principalId` (it is not a principal). */
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  detail: string; // what changed, in words
  note?: string; // owner note, if any
}

export function loadRegistryEvents(): RegistryEvent[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(REGISTRY_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is RegistryEvent =>
          !!e &&
          typeof e === 'object' &&
          (REGISTRY_EVENT_KINDS as readonly string[]).includes((e as RegistryEvent).kind) &&
          !Number.isNaN(auditTimestampToMs((e as RegistryEvent).at)) &&
          typeof (e as RegistryEvent).principalId === 'string' &&
          typeof (e as RegistryEvent).detail === 'string',
      )
      .map((e) => ({ ...e, at: auditTimestampToMs(e.at) }));
  } catch {
    return [];
  }
}

function saveRegistryEvents(events: RegistryEvent[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(REGISTRY_EVENTS_KEY, JSON.stringify(events));
  } catch {
    /* storage unavailable — the event is lost, never the change */
  }
}

/** Append one event. Best-effort: a storage failure never fails
 *  the change that produced the event. */
export function recordRegistryEvent(input: {
  kind: RegistryEventKind;
  principalId: string;
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  detail: string;
  note?: string;
}): void {
  const event: RegistryEvent = {
    kind: input.kind,
    at: Date.now(),
    principalId: input.principalId,
    ...(input.angelId ? { angelId: input.angelId } : {}),
    by: input.by,
    detail: input.detail,
    ...(input.note ? { note: input.note } : {}),
  };
  const events = loadRegistryEvents();
  events.push(event);
  saveRegistryEvents(events.slice(-REGISTRY_EVENTS_MAX));
}
