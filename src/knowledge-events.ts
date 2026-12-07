/**
 * Knowledge Layer — audit events (Priority 3 of the owner's
 * multi-track bot plan; Knowledge Layer spec §18).
 *
 * The layer's own audit surface, separate from mission lifecycle
 * events (mission-events.ts), registry events (registry-events.ts),
 * and executor-run telemetry (mission-telemetry.ts). One recording
 * per auditable action — denials, failures, and ref resolutions.
 * Successful routine reads are NOT events (a read log would flood
 * the 200-cap within a session and drown the auditable actions);
 * EMPTY results are NOT events (an empty store is a normal state);
 * NOT_CONNECTED reads are NOT denials (the actor was permitted,
 * the source was not there).
 *
 * Rules (spec §18):
 *  - KNOWLEDGE_DENIED names the domain and the axis — never the
 *    record id that was sought (the event must not become a way
 *    to probe for a record's existence).
 *  - KNOWLEDGE_FAILED names the domain and the cause; UNKNOWN
 *    results are logged the same way (the layer could not
 *    determine — that is worth auditing).
 *  - KNOWLEDGE_REF_RESOLVED / KNOWLEDGE_REF_UNRESOLVED name the
 *    mission id and the ref.
 *  - KNOWLEDGE_SOURCE_REGISTERED is build-time only (a source
 *    joined or changed status).
 *  - recordKnowledgeEvent is best-effort: a storage failure
 *    never fails the read that produced the event (same rule as
 *    recordRegistryEvent / recordMissionEvent).
 *  - Events are audit, not progress: nothing derives a state
 *    from its events. WF-3 aggregates them (denials by domain /
 *    principal / axis; failed reads by domain; ref resolutions
 *    by mission) as counts, never a score.
 */
/* F3 Part 1 — `at` is ms since epoch (canonical audit
 * timestamp); the loader accepts legacy ISO strings and
 * normalizes them on load (lazy migration, no rewrite of
 * stored data). See auditTimestampToMs in audit-trail.ts. */
import { auditTimestampToMs } from './audit-trail';

export const KNOWLEDGE_EVENTS_KEY = 'mti6_knowledge_events_v1';

/** Audit bound, matching REGISTRY_EVENTS_MAX and MISSION_EVENTS_MAX. */
export const KNOWLEDGE_EVENTS_MAX = 200;

export const KNOWLEDGE_EVENT_KINDS = [
  'KNOWLEDGE_DENIED',
  'KNOWLEDGE_FAILED',
  'KNOWLEDGE_REF_RESOLVED',
  'KNOWLEDGE_REF_UNRESOLVED',
  'KNOWLEDGE_SOURCE_REGISTERED',
] as const;
export type KnowledgeEventKind = (typeof KNOWLEDGE_EVENT_KINDS)[number];

export interface KnowledgeEvent {
  kind: KnowledgeEventKind;
  /** F3 Part 1 — canonical audit timestamp: ms since epoch.
   *  Writers emit Date.now(); the loader accepts a legacy
   *  ISO string and normalizes it (lazy migration). */
  at: number;
  /** Canonical principal id, or 'star' for STAR reads (spec O5:
   *  the actor is who performed the read). Worker reads are
   *  attributed to the parent principal. Angel reads use
   *  principalId 'angel' (the category marker, same precedent
   *  as 'star') with the specific Angel in `angelId` — an Angel
   *  id cannot honestly sit in `principalId` (it is not a
   *  principal). */
  principalId: string;
  /** The Angel whose read produced the event, when the actor is
   *  an Angel (A-OQ-9, ruled Dec 4 ~15:10 — Actor: ANGEL,
   *  ActorId: the approved Angel). Additive; absent for every
   *  non-Angel event. */
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  detail: string; // what happened, in words — never a sought record id on a denial
  note?: string; // owner note, if any
}

export function loadKnowledgeEvents(): KnowledgeEvent[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(KNOWLEDGE_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is KnowledgeEvent =>
          !!e &&
          typeof e === 'object' &&
          (KNOWLEDGE_EVENT_KINDS as readonly string[]).includes((e as KnowledgeEvent).kind) &&
          !Number.isNaN(auditTimestampToMs((e as KnowledgeEvent).at)) &&
          typeof (e as KnowledgeEvent).principalId === 'string' &&
          typeof (e as KnowledgeEvent).detail === 'string',
      )
      .map((e) => ({ ...e, at: auditTimestampToMs(e.at) }));
  } catch {
    return [];
  }
}

function saveKnowledgeEvents(events: KnowledgeEvent[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(KNOWLEDGE_EVENTS_KEY, JSON.stringify(events));
  } catch {
    /* storage unavailable — the event is lost, never the read */
  }
}

/** Append one event. Best-effort: a storage failure never fails
 *  the read that produced the event. */
export function recordKnowledgeEvent(input: {
  kind: KnowledgeEventKind;
  principalId: string;
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  detail: string;
  note?: string;
}): void {
  const event: KnowledgeEvent = {
    kind: input.kind,
    at: Date.now(),
    principalId: input.principalId,
    ...(input.angelId ? { angelId: input.angelId } : {}),
    by: input.by,
    detail: input.detail,
    ...(input.note ? { note: input.note } : {}),
  };
  const events = loadKnowledgeEvents();
  events.push(event);
  saveKnowledgeEvents(events.slice(-KNOWLEDGE_EVENTS_MAX));
}
