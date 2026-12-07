/**
 * WF-2 Mission System — mission lifecycle events (Priority 1 of the
 * owner's multi-track bot plan).
 *
 * A separate audit key from executor-run telemetry (Design decision
 * D6): run records describe executor runs (durationMs, parsed
 * evidence counts). Mixing mission state changes into them would
 * corrupt both shapes and the panel's run display. WF-3 (Priority 5)
 * aggregates both keys; WF-2 defines the event shape now and
 * computes nothing over history.
 *
 * Rules (spec §7):
 *  - An event is appended by the same function that performs the
 *    change (create / assign / transition / link) — the record and
 *    its event are written together, so an event cannot exist
 *    without the change and a change cannot happen without its
 *    event. A storage failure never fails the change (best-effort,
 *    same rule as recordTelemetryRun).
 *  - Events are audit, not progress: WF-2 never derives a
 *    mission's state from its events (state lives on the Mission
 *    record). WF-3 may compute from events: mission lifetime,
 *    time in each state, assignment counts per principal,
 *    failure/cancel rates.
 *  - MissionTelemetryRun (mission-telemetry.ts) is UNTOUCHED.
 */
/* F3 Part 1 — `at` is ms since epoch (canonical audit
 * timestamp); the loader accepts legacy ISO strings and
 * normalizes them on load (lazy migration, no rewrite of
 * stored data). See auditTimestampToMs in audit-trail.ts. */
import { auditTimestampToMs } from './audit-trail';

export const MISSION_EVENTS_KEY = 'mti6_mission_events_v1';

/** Audit bound, matching AUDIT_MAX (worker-engine-vocab.ts). */
export const MISSION_EVENTS_MAX = 200;

export const MISSION_EVENT_KINDS = [
  'MISSION_CREATED',
  'MISSION_APPROVED',
  'MISSION_DENIED',
  'MISSION_ASSIGNED',
  'MISSION_STATE',
  'TASK_LINKED',
  'TASK_UNLINKED',
  'MISSION_COMPLETED',
  'MISSION_FAILED',
  'MISSION_CANCELED',
] as const;
export type MissionEventKind = (typeof MISSION_EVENT_KINDS)[number];

export interface MissionEvent {
  eventId: string; // evt-<base36 timestamp>-<random>
  missionId: string;
  kind: MissionEventKind;
  /** F3 Part 1 — canonical audit timestamp: ms since epoch.
   *  Writers emit Date.now(); the loader accepts a legacy
   *  ISO string and normalizes it (lazy migration). */
  at: number;
  /** The Angel whose action produced the event, when the actor
   *  is an Angel (A-OQ-9, ruled Dec 4 ~15:10 — Actor: ANGEL,
   *  ActorId: the approved Angel; OQ-P3-5, option (c) — additive
   *  fields on the existing frozen event shapes). Additive;
   *  absent for every non-Angel event. An Angel id cannot
   *  honestly sit in `principalId` (it is not a principal). */
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  from: string | null; // previous state, or null
  to: string; // new state, or the new value
  note: string; // what changed and why, in words
  taskId?: string; // for TASK_LINKED / TASK_UNLINKED
  principalId?: string; // for MISSION_ASSIGNED
}

export function loadMissionEvents(): MissionEvent[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(MISSION_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is MissionEvent =>
          !!e &&
          typeof e === 'object' &&
          typeof (e as MissionEvent).eventId === 'string' &&
          typeof (e as MissionEvent).missionId === 'string' &&
          (MISSION_EVENT_KINDS as readonly string[]).includes((e as MissionEvent).kind) &&
          !Number.isNaN(auditTimestampToMs((e as MissionEvent).at)) &&
          typeof (e as MissionEvent).to === 'string' &&
          typeof (e as MissionEvent).note === 'string',
      )
      .map((e) => ({ ...e, at: auditTimestampToMs(e.at) }));
  } catch {
    return [];
  }
}

function saveMissionEvents(events: MissionEvent[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(MISSION_EVENTS_KEY, JSON.stringify(events));
  } catch {
    /* storage unavailable — the event is lost, never the change */
  }
}

/** Append one event. Best-effort: a storage failure never fails
 *  the change that produced the event. */
export function recordMissionEvent(input: {
  missionId: string;
  kind: MissionEventKind;
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  from: string | null;
  to: string;
  note: string;
  taskId?: string;
  principalId?: string;
}): void {
  const event: MissionEvent = {
    eventId: `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    missionId: input.missionId,
    kind: input.kind,
    at: Date.now(),
    ...(input.angelId ? { angelId: input.angelId } : {}),
    by: input.by,
    from: input.from,
    to: input.to,
    note: input.note,
    ...(input.taskId ? { taskId: input.taskId } : {}),
    ...(input.principalId ? { principalId: input.principalId } : {}),
  };
  const events = loadMissionEvents();
  events.push(event);
  saveMissionEvents(events.slice(-MISSION_EVENTS_MAX));
}
