/* WF-3 Telemetry Reconciliation — aggregation functions (Priority 5).
 *
 * WHY THIS FILE: recording + last-run display existed (mission
 * telemetry, mission events, registry events); aggregation did
 * not. These pure functions are the one derivation (Console D1):
 * every surface that shows the same fact calls these functions
 * and cannot disagree.
 *
 * RULES (frozen, restated for the reader):
 *  - Counts and durations, never a score (WF-2 §7, Registry §7.2,
 *    Knowledge Layer §18.3, Runtime §11.3). Rates are count pairs
 *    ("7 success · 2 error of 9 runs"), never a single unexplained
 *    number and never a rating.
 *  - Every aggregate states its window ("last 50 runs",
 *    "last 200 events") — the stores drop the oldest first, so no
 *    aggregate is ever a lifetime total.
 *  - NEVER RUN vs STALE vs empty are distinct: an executor with
 *    zero recorded runs is NEVER RUN, never "0ms"; a long-ago run
 *    is "Executed Long Ago", not STALE (there is no heartbeat for
 *    an executor); an empty store renders "no <kind> recorded",
 *    never a zero that implies a clean record.
 *  - Attribution is never guessed (Console D10): a run appears in
 *    a worker/mission aggregate only when its workerId/missionId
 *    names one. Unattributed runs appear only on Operations.
 *  - No new storage key: aggregates are derived at display time
 *    (owner ruling Dec 4 ~00:26, D-WF3-2). Nothing derived is ever
 *    written back (Console D3).
 *  - No read-volume counting (D-WF3-1), no run trigger (D-WF3-4),
 *    harvest runs out (D-WF3-5), dry runs out (D-WF3-6).
 *  - Role-churn threshold is 3 changes in 7 days (D-WF3-7,
 *    Registry §7.2). A role change is a history entry whose
 *    `change` reads `ROLE → <role>` (principal-assignments.ts
 *    assignRole writes it in upper case; the match is
 *    case-insensitive).
 */
import {
  MISSION_EXECUTOR_IDS,
  MISSION_TELEMETRY_MAX_RUNS,
  type MissionTelemetryRun,
} from './mission-telemetry';
import { MISSION_EVENTS_MAX, type MissionEvent } from './mission-events';
import { REGISTRY_EVENTS_MAX, type RegistryEvent } from './registry-events';
import type { AssignmentMap } from './principal-assignments';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function median(values: number[]): number | null {
  if (values.length < 2) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  return sorted.length % 2 === 1
    ? sorted[Math.floor(mid)]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function avg(values: number[]): number | null {
  if (values.length < 2) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Age of an ISO timestamp at `nowMs`; null when unparseable. */
function ageMs(iso: string, nowMs: number): number | null {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return Math.max(0, nowMs - t);
}

function countBy<T>(items: T[], key: (item: T) => string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items) {
    const k = key(item);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

interface ResultCounts {
  runCount: number;
  success: number;
  error: number;
  denied: number;
}

function emptyResultCounts(): ResultCounts {
  return { runCount: 0, success: 0, error: 0, denied: 0 };
}

function addResult(counts: ResultCounts, status: string): void {
  counts.runCount += 1;
  if (status === 'success') counts.success += 1;
  else if (status === 'error') counts.error += 1;
  else if (status === 'denied') counts.denied += 1;
}

/* ------------------------------------------------------------------ */
/* A1 — Runs by executor (S1, all recorded executorIds)               */
/* ------------------------------------------------------------------ */

export interface CountDelta {
  label: string;
  last: number | null;
  previous: number | null;
  delta: number | null;
}

export interface ExecutorRunAggregate extends ResultCounts {
  executorId: string;
  window: string;
  /** Mean duration in ms; null when fewer than 2 runs — a single
   *  run is a single run, never an average. */
  avgMs: number | null;
  /** Median duration in ms; null when fewer than 2 runs. */
  medianMs: number | null;
  lastRun: MissionTelemetryRun | null;
  lastRunAgeMs: number | null;
  previousRun: MissionTelemetryRun | null;
  /** Duration delta (last − previous), ms; null when fewer than 2 runs. */
  durationDeltaMs: number | null;
  /** Per-label count comparison between the last and previous
   *  runs' evidence summaries. */
  countDeltas: CountDelta[];
}

export function aggregateExecutorRuns(
  runs: MissionTelemetryRun[],
  nowMs: number = Date.now(),
): ExecutorRunAggregate[] {
  const byExecutor = new Map<string, MissionTelemetryRun[]>();
  for (const run of runs) {
    const list = byExecutor.get(run.executorId);
    if (list) list.push(run);
    else byExecutor.set(run.executorId, [run]);
  }
  const out: ExecutorRunAggregate[] = [];
  for (const executorId of [...byExecutor.keys()].sort()) {
    const list = byExecutor.get(executorId) ?? [];
    const counts = emptyResultCounts();
    const durations: number[] = [];
    for (const run of list) {
      addResult(counts, run.status);
      durations.push(run.durationMs);
    }
    // Runs are stored oldest-first; the last two in store order are
    // the last and previous runs. (Store order is append order.)
    const lastRun = list.length > 0 ? list[list.length - 1] : null;
    const previousRun = list.length > 1 ? list[list.length - 2] : null;
    const countDeltas: CountDelta[] = [];
    if (lastRun && previousRun) {
      const labels = new Set<string>();
      for (const c of lastRun.summary) labels.add(c.label);
      for (const c of previousRun.summary) labels.add(c.label);
      for (const label of [...labels].sort()) {
        const last = lastRun.summary.find((c) => c.label === label)?.value ?? null;
        const previous = previousRun.summary.find((c) => c.label === label)?.value ?? null;
        countDeltas.push({
          label,
          last,
          previous,
          delta: last !== null && previous !== null ? last - previous : null,
        });
      }
    }
    out.push({
      executorId,
      window: `last ${MISSION_TELEMETRY_MAX_RUNS} runs`,
      ...counts,
      avgMs: avg(durations),
      medianMs: median(durations),
      lastRun,
      lastRunAgeMs: lastRun ? ageMs(lastRun.finishedAt, nowMs) : null,
      previousRun,
      durationDeltaMs:
        lastRun && previousRun ? lastRun.durationMs - previousRun.durationMs : null,
      countDeltas,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* A2 — Runs by worker (S1, attributed runs only)                     */
/* ------------------------------------------------------------------ */

export interface WorkerRunAggregate extends ResultCounts {
  workerId: string;
  window: string;
  avgMs: number | null;
  medianMs: number | null;
  byExecutor: Record<string, ResultCounts>;
  byMission: Record<string, ResultCounts>;
}

export function aggregateRunsByWorker(
  runs: MissionTelemetryRun[],
): WorkerRunAggregate[] {
  const byWorker = new Map<string, MissionTelemetryRun[]>();
  for (const run of runs) {
    // Unattributed runs are excluded, never guessed (Console D10).
    if (typeof run.workerId !== 'string' || run.workerId === '') continue;
    const list = byWorker.get(run.workerId);
    if (list) list.push(run);
    else byWorker.set(run.workerId, [run]);
  }
  const out: WorkerRunAggregate[] = [];
  for (const workerId of [...byWorker.keys()].sort()) {
    const list = byWorker.get(workerId) ?? [];
    const counts = emptyResultCounts();
    const durations: number[] = [];
    const byExecutor: Record<string, ResultCounts> = {};
    const byMission: Record<string, ResultCounts> = {};
    for (const run of list) {
      addResult(counts, run.status);
      durations.push(run.durationMs);
      const exec = byExecutor[run.executorId] ?? emptyResultCounts();
      addResult(exec, run.status);
      byExecutor[run.executorId] = exec;
      // A run with a worker but no mission is counted for the worker
      // and for the executor, not for any mission.
      if (typeof run.missionId === 'string' && run.missionId !== '') {
        const miss = byMission[run.missionId] ?? emptyResultCounts();
        addResult(miss, run.status);
        byMission[run.missionId] = miss;
      }
    }
    out.push({
      workerId,
      window: `last ${MISSION_TELEMETRY_MAX_RUNS} runs`,
      ...counts,
      avgMs: avg(durations),
      medianMs: median(durations),
      byExecutor,
      byMission,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* A3 — Runs by mission (S1, attributed runs only)                    */
/* ------------------------------------------------------------------ */

export interface MissionRunAggregate extends ResultCounts {
  missionId: string;
  window: string;
  avgMs: number | null;
  medianMs: number | null;
  byExecutor: Record<string, ResultCounts>;
}

export function aggregateRunsByMission(
  runs: MissionTelemetryRun[],
): MissionRunAggregate[] {
  const byMission = new Map<string, MissionTelemetryRun[]>();
  for (const run of runs) {
    if (typeof run.missionId !== 'string' || run.missionId === '') continue;
    const list = byMission.get(run.missionId);
    if (list) list.push(run);
    else byMission.set(run.missionId, [run]);
  }
  const out: MissionRunAggregate[] = [];
  for (const missionId of [...byMission.keys()].sort()) {
    const list = byMission.get(missionId) ?? [];
    const counts = emptyResultCounts();
    const durations: number[] = [];
    const byExecutor: Record<string, ResultCounts> = {};
    for (const run of list) {
      addResult(counts, run.status);
      durations.push(run.durationMs);
      const exec = byExecutor[run.executorId] ?? emptyResultCounts();
      addResult(exec, run.status);
      byExecutor[run.executorId] = exec;
    }
    out.push({
      missionId,
      window: `last ${MISSION_TELEMETRY_MAX_RUNS} runs`,
      ...counts,
      avgMs: avg(durations),
      medianMs: median(durations),
      byExecutor,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* A4–A6 — Mission lifecycle (S2)                                     */
/* ------------------------------------------------------------------ */

/** Event kinds that move a mission between states. A terminal
 *  transition records exactly one event whose kind is the terminal
 *  kind (MISSION_COMPLETED / FAILED / CANCELED) — not a second
 *  MISSION_STATE event — so all five kinds are state points. */
const STATE_POINT_KINDS = new Set([
  'MISSION_CREATED',
  'MISSION_STATE',
  'MISSION_COMPLETED',
  'MISSION_FAILED',
  'MISSION_CANCELED',
]);

const TERMINAL_STATES = new Set(['COMPLETE', 'FAILED', 'CANCELED']);

export interface MissionLifetime {
  missionId: string;
  /** F3 Part 1 — ms since epoch (mission event `at` is now
   *  canonical ms, not ISO). */
  createdAt: number | null;
  completedAt: number | null;
  /** MISSION_COMPLETED − MISSION_CREATED, ms; null when either end is missing. */
  lifetimeMs: number | null;
  /** Completed state intervals only, ms per state. The state the
   *  mission is currently in has no end yet and is reported in
   *  `openState`, never guessed into a duration. */
  timeInState: Record<string, number>;
  /** The state the mission is currently in, or null when terminal
   *  (a terminal mission has no open interval). */
  openState: { state: string; since: number } | null;
  /** Total time spent BLOCKED (completed intervals only), ms. */
  blockedMs: number;
  blockedEpisodes: number;
  eventCount: number;
}

export interface PrincipalMissionCounts {
  assigned: number;
  completed: number;
  failed: number;
  canceled: number;
  blockedMs: number;
  blockedEpisodes: number;
  byRole: Record<string, number>;
  byAssignedBy: Record<string, number>;
}

export interface MissionEventAggregate {
  window: string;
  eventCount: number;
  missions: Record<string, MissionLifetime>;
  byPrincipal: Record<string, PrincipalMissionCounts>;
  totals: {
    created: number;
    assigned: number;
    completed: number;
    failed: number;
    canceled: number;
    denied: number;
  };
  /** Terminal events whose mission has no assignment in the window
   *  — counted in totals, never guessed into a principal. */
  unattributed: { completed: number; failed: number; canceled: number };
}

function emptyPrincipalMissionCounts(): PrincipalMissionCounts {
  return {
    assigned: 0,
    completed: 0,
    failed: 0,
    canceled: 0,
    blockedMs: 0,
    blockedEpisodes: 0,
    byRole: {},
    byAssignedBy: {},
  };
}

/** Role from an assignment note ("Assigned to JUDAH (Research).").
 *  'unknown' when the note carries no parenthesised role. */
function roleFromAssignmentNote(note: string): string {
  const m = /\(([^)]+)\)\s*\.\s*$/.exec(note);
  return m ? m[1] : 'unknown';
}

/** Mission-event timestamp in ms (F3 Part 1). Mission events
 *  now store `at` as ms since epoch; the loader normalizes
 *  legacy ISO strings, so `at` is a number here — the
 *  string branch only covers events constructed outside the
 *  loader (defensive, never expected in practice). */
function eventAtMs(at: string | number): number {
  return typeof at === 'number' ? at : Date.parse(at);
}

export function aggregateMissionEvents(events: MissionEvent[]): MissionEventAggregate {
  const byMission = new Map<string, MissionEvent[]>();
  for (const event of events) {
    const list = byMission.get(event.missionId);
    if (list) list.push(event);
    else byMission.set(event.missionId, [event]);
  }
  const missions: Record<string, MissionLifetime> = {};
  const byPrincipal: Record<string, PrincipalMissionCounts> = {};
  const totals = { created: 0, assigned: 0, completed: 0, failed: 0, canceled: 0, denied: 0 };
  const unattributed = { completed: 0, failed: 0, canceled: 0 };

  // Last assigned principal per mission, for attributing terminal
  // events and blocked time to the principal that held the mission.
  const missionPrincipal = new Map<string, string>();

  for (const missionId of [...byMission.keys()].sort()) {
    const list = byMission.get(missionId) ?? [];
    // State points in window order (append order is chronological;
    // sort defensively by `at`, stable on equal timestamps).
    const points = list
      .filter((e) => STATE_POINT_KINDS.has(e.kind))
      .map((e, i) => ({ e, i }))
      .sort((a, b) => {
        const ta = eventAtMs(a.e.at);
        const tb = eventAtMs(b.e.at);
        if (ta !== tb) return ta - tb;
        return a.i - b.i;
      })
      .map(({ e }) => e);
    const created = list.find((e) => e.kind === 'MISSION_CREATED') ?? null;
    const completed = list.find((e) => e.kind === 'MISSION_COMPLETED') ?? null;
    const timeInState: Record<string, number> = {};
    let blockedMs = 0;
    let blockedEpisodes = 0;
    for (let i = 0; i + 1 < points.length; i += 1) {
      const from = points[i];
      const to = points[i + 1];
      const start = eventAtMs(from.at);
      const end = eventAtMs(to.at);
      if (Number.isNaN(start) || Number.isNaN(end) || end < start) continue;
      const state = from.to;
      timeInState[state] = (timeInState[state] ?? 0) + (end - start);
      if (state === 'BLOCKED') {
        blockedMs += end - start;
        blockedEpisodes += 1;
      }
    }
    const lastPoint = points.length > 0 ? points[points.length - 1] : null;
    const openState =
      lastPoint && !TERMINAL_STATES.has(lastPoint.to)
        ? { state: lastPoint.to, since: lastPoint.at }
        : null;
    const createdMs = created ? eventAtMs(created.at) : NaN;
    const completedMs = completed ? eventAtMs(completed.at) : NaN;
    missions[missionId] = {
      missionId,
      createdAt: created ? created.at : null,
      completedAt: completed ? completed.at : null,
      lifetimeMs:
        created && completed && !Number.isNaN(createdMs) && !Number.isNaN(completedMs)
          ? Math.max(0, completedMs - createdMs)
          : null,
      timeInState,
      openState,
      blockedMs,
      blockedEpisodes,
      eventCount: list.length,
    };
    // Attribute this mission's blocked time + terminal outcome to
    // the principal assigned most recently in the window.
    const assigned = list.filter(
      (e) => e.kind === 'MISSION_ASSIGNED' && e.to !== 'RELEASED' && typeof e.principalId === 'string',
    );
    const holder = assigned.length > 0 ? assigned[assigned.length - 1].principalId : null;
    if (holder) {
      missionPrincipal.set(missionId, holder);
      const counts = byPrincipal[holder] ?? emptyPrincipalMissionCounts();
      counts.blockedMs += blockedMs;
      counts.blockedEpisodes += blockedEpisodes;
      byPrincipal[holder] = counts;
    }
  }

  for (const event of events) {
    if (event.kind === 'MISSION_CREATED') totals.created += 1;
    if (event.kind === 'MISSION_DENIED') totals.denied += 1;
    if (event.kind === 'MISSION_ASSIGNED') {
      if (event.to === 'RELEASED') continue;
      totals.assigned += 1;
      if (typeof event.principalId !== 'string') continue;
      const counts = byPrincipal[event.principalId] ?? emptyPrincipalMissionCounts();
      counts.assigned += 1;
      const role = roleFromAssignmentNote(event.note);
      counts.byRole[role] = (counts.byRole[role] ?? 0) + 1;
      counts.byAssignedBy[event.by] = (counts.byAssignedBy[event.by] ?? 0) + 1;
      byPrincipal[event.principalId] = counts;
    }
    if (
      event.kind === 'MISSION_COMPLETED' ||
      event.kind === 'MISSION_FAILED' ||
      event.kind === 'MISSION_CANCELED'
    ) {
      const field =
        event.kind === 'MISSION_COMPLETED'
          ? 'completed'
          : event.kind === 'MISSION_FAILED'
            ? 'failed'
            : 'canceled';
      totals[field] += 1;
      const holder = missionPrincipal.get(event.missionId);
      if (holder) {
        const counts = byPrincipal[holder] ?? emptyPrincipalMissionCounts();
        counts[field] += 1;
        byPrincipal[holder] = counts;
      } else {
        unattributed[field] += 1;
      }
    }
  }

  return {
    window: `last ${MISSION_EVENTS_MAX} events`,
    eventCount: events.length,
    missions,
    byPrincipal,
    totals,
    unattributed,
  };
}

/* ------------------------------------------------------------------ */
/* A8–A9 — Registry audit events (S3)                                 */
/* ------------------------------------------------------------------ */

export interface PrincipalRegistryCounts {
  permissionChanges: number;
  /** Refused TRANSACTIONAL grants — counted separately, never as a
   *  permission change (nothing changed). */
  refusedTransactional: number;
  permissionByActor: Record<string, number>;
  /** Key is the resulting permission class, e.g. "INFORMATIONAL, READ_ONLY". */
  permissionByResultingClass: Record<string, number>;
  knowledgeChanges: number;
  knowledgeByDomain: Record<string, number>;
  knowledgeByActor: Record<string, number>;
  rowsCreated: number;
}

export interface RegistryEventAggregate {
  window: string;
  eventCount: number;
  byPrincipal: Record<string, PrincipalRegistryCounts>;
  totals: {
    permissionChanges: number;
    refusedTransactional: number;
    knowledgeChanges: number;
    rowsCreated: number;
  };
}

function emptyPrincipalRegistryCounts(): PrincipalRegistryCounts {
  return {
    permissionChanges: 0,
    refusedTransactional: 0,
    permissionByActor: {},
    permissionByResultingClass: {},
    knowledgeChanges: 0,
    knowledgeByDomain: {},
    knowledgeByActor: {},
    rowsCreated: 0,
  };
}

/** Knowledge domain labels (Registry KNOWLEDGE_DOMAINS). Matched
 *  on word boundaries so "Search" never matches "research". */
const KNOWLEDGE_DOMAIN_LABELS = [
  'World Engine',
  'Encyclopedia',
  'Lending Intelligence',
  'Search',
  'Resource Engine',
  'Settings',
  'Financial Execution',
] as const;

function parseKnowledgeDomain(detail: string): string {
  for (const label of KNOWLEDGE_DOMAIN_LABELS) {
    const pattern = new RegExp(`\\b${label.replace(/ /g, '\\s+')}\\b`, 'i');
    if (pattern.test(detail)) return label;
  }
  return 'unknown';
}

export function aggregateRegistryEvents(events: RegistryEvent[]): RegistryEventAggregate {
  const byPrincipal: Record<string, PrincipalRegistryCounts> = {};
  const totals = { permissionChanges: 0, refusedTransactional: 0, knowledgeChanges: 0, rowsCreated: 0 };
  for (const event of events) {
    const counts = byPrincipal[event.principalId] ?? emptyPrincipalRegistryCounts();
    if (event.kind === 'REGISTRY_PERMISSION_SET') {
      if (event.detail.startsWith('Refused: TRANSACTIONAL')) {
        // A refusal changes nothing — counted separately, never as
        // a permission change (tribe-registry.ts setPermissionClass).
        counts.refusedTransactional += 1;
        totals.refusedTransactional += 1;
      } else {
        counts.permissionChanges += 1;
        totals.permissionChanges += 1;
        counts.permissionByActor[event.by] = (counts.permissionByActor[event.by] ?? 0) + 1;
        // Detail form: "Permissions: <old> → <new>."
        const arrow = event.detail.indexOf('→');
        const resulting =
          arrow >= 0
            ? event.detail.slice(arrow + 1).replace(/\.\s*$/, '').trim() || 'unknown'
            : 'unknown';
        counts.permissionByResultingClass[resulting] =
          (counts.permissionByResultingClass[resulting] ?? 0) + 1;
      }
    } else if (event.kind === 'REGISTRY_KNOWLEDGE_SET') {
      counts.knowledgeChanges += 1;
      totals.knowledgeChanges += 1;
      // Detail form: "Knowledge: <label> <old> → <new>."
      const domain = parseKnowledgeDomain(event.detail);
      counts.knowledgeByDomain[domain] = (counts.knowledgeByDomain[domain] ?? 0) + 1;
      counts.knowledgeByActor[event.by] = (counts.knowledgeByActor[event.by] ?? 0) + 1;
    } else if (event.kind === 'REGISTRY_ROW_CREATED') {
      counts.rowsCreated += 1;
      totals.rowsCreated += 1;
    }
    // REGISTRY_ROLE_SET is reserved and unused in this build; if a
    // writer ever emits it, it is counted in eventCount only.
    byPrincipal[event.principalId] = counts;
  }
  return {
    window: `last ${REGISTRY_EVENTS_MAX} events`,
    eventCount: events.length,
    byPrincipal,
    totals,
  };
}

/* ------------------------------------------------------------------ */
/* A7 — Role-change frequency (S6, snapshot history)                  */
/* ------------------------------------------------------------------ */

export interface PrincipalRoleChanges {
  totalChanges: number;
  changesLast7Days: number;
  changesLast30Days: number;
  /** 3+ role changes in 7 days (owner ruling Dec 4 ~00:26, D-WF3-7). */
  churn: boolean;
  lastChangeAt: string | null;
}

export interface RoleChangeAggregate {
  /** Snapshot history is unbounded append-only — the window is the
   *  periods reported, not a store cap. */
  window: string;
  byPrincipal: Record<string, PrincipalRoleChanges>;
  churnedPrincipals: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** A role change is a history entry whose `change` reads
 *  `ROLE → <role>` (principal-assignments.ts assignRole). Matched
 *  case-insensitively; TASK and UNASSIGNED entries are not role
 *  changes. */
function isRoleChange(change: string): boolean {
  return change.trim().toUpperCase().startsWith('ROLE');
}

export function aggregateRoleChanges(
  assignments: AssignmentMap,
  nowMs: number = Date.now(),
): RoleChangeAggregate {
  const byPrincipal: Record<string, PrincipalRoleChanges> = {};
  const churnedPrincipals: string[] = [];
  for (const principalId of Object.keys(assignments).sort()) {
    const history = assignments[principalId]?.history ?? [];
    const roleChanges = history.filter((h) => isRoleChange(h.change));
    const changesLast7Days = roleChanges.filter((h) => {
      const t = Date.parse(h.at);
      return !Number.isNaN(t) && t >= nowMs - 7 * DAY_MS;
    }).length;
    const changesLast30Days = roleChanges.filter((h) => {
      const t = Date.parse(h.at);
      return !Number.isNaN(t) && t >= nowMs - 30 * DAY_MS;
    }).length;
    const churn = changesLast7Days >= 3;
    const lastChangeAt = roleChanges.length > 0 ? roleChanges[roleChanges.length - 1].at : null;
    byPrincipal[principalId] = {
      totalChanges: roleChanges.length,
      changesLast7Days,
      changesLast30Days,
      churn,
      lastChangeAt,
    };
    if (churn) churnedPrincipals.push(principalId);
  }
  return {
    window: 'all recorded history (7-day and 30-day periods)',
    byPrincipal,
    churnedPrincipals,
  };
}

/* ------------------------------------------------------------------ */
/* A10–A13 — Knowledge events (S4, spec-only until the layer lands)   */
/* ------------------------------------------------------------------ */

/** Knowledge event shape (frozen Knowledge Layer spec §18.1 — same
 *  shape as registry events). No module exists yet; the writer
 *  belongs to the Knowledge Layer build. Defined here so WF-3's
 *  aggregation functions exist before the store does.
 *  F3 Part 1 — `at` is ms since epoch (canonical audit
 *  timestamp), mirroring knowledge-events.ts. */
export type KnowledgeEventKind =
  | 'KNOWLEDGE_DENIED'
  | 'KNOWLEDGE_FAILED'
  | 'KNOWLEDGE_REF_RESOLVED'
  | 'KNOWLEDGE_REF_UNRESOLVED'
  | 'KNOWLEDGE_SOURCE_REGISTERED';

export interface KnowledgeEvent {
  kind: KnowledgeEventKind;
  at: number;
  principalId: string;
  /** The Angel whose read produced the event, when the actor is
   *  an Angel (A-OQ-9) — mirrors knowledge-events.ts; the
   *  aggregates count by `by`, so 'angel' is a first-class
   *  actor here too. */
  angelId?: string;
  by: 'owner' | 'star' | 'system' | 'angel';
  /** Names the domain and the axis (denial), the domain and the
   *  cause (failure), or the mission id and the ref (resolution)
   *  — never the record id sought (KL §18.1). */
  detail: string;
  note?: string;
}

export interface KnowledgeEventAggregate {
  window: string;
  eventCount: number;
  /** True when the store holds no events at all — the honest-empty
   *  form ("no knowledge events recorded"), never a zero that
   *  implies a clean record. */
  empty: boolean;
  emptyNote: string;
  denials: {
    total: number;
    byDomain: Record<string, number>;
    byPrincipal: Record<string, number>;
    byAxis: Record<string, number>;
  };
  failures: { total: number; byDomain: Record<string, number> };
  refResolutions: {
    total: number;
    resolved: number;
    unresolved: number;
    byMission: Record<string, { resolved: number; unresolved: number }>;
    unresolvedMissions: string[];
  };
  registrations: { at: number; domain: string; detail: string }[];
}

/** The denial axis, from the detail (KL §18.1: the detail names
 *  the domain and the axis). The two axes are the permission class
 *  and knowledge access; anything else is 'unknown', never guessed. */
function parseDenialAxis(detail: string): string {
  const lower = detail.toLowerCase();
  if (lower.includes('permission class')) return 'permission class';
  if (lower.includes('knowledge access')) return 'knowledge access';
  return 'unknown';
}

/** Mission id from a ref-resolution detail ("detail names the
 *  mission id and the ref", KL §18.1). 'unknown' when the detail
 *  carries no mission id. */
function parseRefMissionId(detail: string): string {
  const m = /\bmission-[a-z0-9][a-z0-9-]*\b/i.exec(detail);
  return m ? m[0] : 'unknown';
}

export function aggregateKnowledgeEvents(events: KnowledgeEvent[]): KnowledgeEventAggregate {
  const denials = { total: 0, byDomain: {} as Record<string, number>, byPrincipal: {} as Record<string, number>, byAxis: {} as Record<string, number> };
  const failures = { total: 0, byDomain: {} as Record<string, number> };
  const refResolutions = {
    total: 0,
    resolved: 0,
    unresolved: 0,
    byMission: {} as Record<string, { resolved: number; unresolved: number }>,
    unresolvedMissions: [] as string[],
  };
  const registrations: { at: number; domain: string; detail: string }[] = [];
  for (const event of events) {
    if (event.kind === 'KNOWLEDGE_DENIED') {
      denials.total += 1;
      const domain = parseKnowledgeDomain(event.detail);
      denials.byDomain[domain] = (denials.byDomain[domain] ?? 0) + 1;
      denials.byPrincipal[event.principalId] = (denials.byPrincipal[event.principalId] ?? 0) + 1;
      const axis = parseDenialAxis(event.detail);
      denials.byAxis[axis] = (denials.byAxis[axis] ?? 0) + 1;
    } else if (event.kind === 'KNOWLEDGE_FAILED') {
      failures.total += 1;
      const domain = parseKnowledgeDomain(event.detail);
      failures.byDomain[domain] = (failures.byDomain[domain] ?? 0) + 1;
    } else if (event.kind === 'KNOWLEDGE_REF_RESOLVED' || event.kind === 'KNOWLEDGE_REF_UNRESOLVED') {
      refResolutions.total += 1;
      const missionId = parseRefMissionId(event.detail);
      const entry = refResolutions.byMission[missionId] ?? { resolved: 0, unresolved: 0 };
      if (event.kind === 'KNOWLEDGE_REF_RESOLVED') {
        refResolutions.resolved += 1;
        entry.resolved += 1;
      } else {
        refResolutions.unresolved += 1;
        entry.unresolved += 1;
      }
      refResolutions.byMission[missionId] = entry;
    } else if (event.kind === 'KNOWLEDGE_SOURCE_REGISTERED') {
      registrations.push({
        at: event.at,
        domain: parseKnowledgeDomain(event.detail),
        detail: event.detail,
      });
    }
  }
  for (const missionId of Object.keys(refResolutions.byMission).sort()) {
    if (refResolutions.byMission[missionId].unresolved > 0) {
      refResolutions.unresolvedMissions.push(missionId);
    }
  }
  return {
    window: 'last 200 events',
    eventCount: events.length,
    empty: events.length === 0,
    emptyNote: events.length === 0 ? 'no knowledge events recorded' : '',
    denials,
    failures,
    refResolutions,
    registrations,
  };
}

/* ------------------------------------------------------------------ */
/* A14–A15 — Runtime events (S5, spec-only until the Runtime lands)   */
/* ------------------------------------------------------------------ */

/** Runtime event shape (Runtime spec §12). No module exists yet;
 *  the writer belongs to the Runtime build. `at` is ms since
 *  epoch (unlike the ISO strings of the other event keys). */
export type RuntimeEventKind =
  | 'WORKER_SPAWNED'
  | 'WORKER_PAUSED'
  | 'WORKER_RESUMED'
  | 'WORKER_ARCHIVED'
  | 'WORKER_FAILED'
  | 'WORKER_STALE';

export interface RuntimeEvent {
  kind: RuntimeEventKind;
  at: number;
  workerId: string;
  parentTribeId: string;
  by: 'owner' | 'star' | 'system';
  detail: string;
  note?: string;
}

export interface WorkerLifecycleCounts {
  spawns: number;
  pauses: number;
  resumes: number;
  archives: number;
  failures: number;
  staleEpisodes: number;
}

export interface RuntimeEventAggregate {
  window: string;
  eventCount: number;
  /** True when the store holds no events at all — the honest-empty
   *  form ("no worker spawned yet"), never a zero that implies a
   *  clean record. */
  empty: boolean;
  emptyNote: string;
  lifecycle: {
    spawns: number;
    pauses: number;
    resumes: number;
    archives: number;
    failures: number;
    /** Pauses by the system (circuit breaker, D11) — a subset of
     *  pauses, counted separately. */
    systemPauses: number;
    byWorker: Record<string, WorkerLifecycleCounts>;
    byPrincipal: Record<string, WorkerLifecycleCounts>;
    byActor: Record<string, number>;
  };
  staleness: { totalEpisodes: number; byWorker: Record<string, number> };
  /** Verbatim details of system pauses, in order — the trigger is
   *  in the detail ("Paused — 3 consecutive executor failures"). */
  systemPauseDetails: string[];
}

function emptyWorkerLifecycleCounts(): WorkerLifecycleCounts {
  return { spawns: 0, pauses: 0, resumes: 0, archives: 0, failures: 0, staleEpisodes: 0 };
}

export function aggregateRuntimeEvents(events: RuntimeEvent[]): RuntimeEventAggregate {
  const lifecycle = {
    spawns: 0,
    pauses: 0,
    resumes: 0,
    archives: 0,
    failures: 0,
    systemPauses: 0,
    byWorker: {} as Record<string, WorkerLifecycleCounts>,
    byPrincipal: {} as Record<string, WorkerLifecycleCounts>,
    byActor: {} as Record<string, number>,
  };
  const staleness = { totalEpisodes: 0, byWorker: {} as Record<string, number> };
  const systemPauseDetails: string[] = [];
  for (const event of events) {
    const workerCounts = lifecycle.byWorker[event.workerId] ?? emptyWorkerLifecycleCounts();
    const principalCounts = lifecycle.byPrincipal[event.parentTribeId] ?? emptyWorkerLifecycleCounts();
    const bump = (field: keyof WorkerLifecycleCounts): void => {
      workerCounts[field] += 1;
      principalCounts[field] += 1;
    };
    if (event.kind === 'WORKER_SPAWNED') {
      lifecycle.spawns += 1;
      bump('spawns');
    } else if (event.kind === 'WORKER_PAUSED') {
      lifecycle.pauses += 1;
      bump('pauses');
      if (event.by === 'system') {
        lifecycle.systemPauses += 1;
        systemPauseDetails.push(event.detail);
      }
    } else if (event.kind === 'WORKER_RESUMED') {
      lifecycle.resumes += 1;
      bump('resumes');
    } else if (event.kind === 'WORKER_ARCHIVED') {
      lifecycle.archives += 1;
      bump('archives');
    } else if (event.kind === 'WORKER_FAILED') {
      lifecycle.failures += 1;
      bump('failures');
    } else if (event.kind === 'WORKER_STALE') {
      // One event per staleness episode (Runtime §12) — the
      // aggregate counts episodes, never a heartbeat spam.
      staleness.totalEpisodes += 1;
      staleness.byWorker[event.workerId] = (staleness.byWorker[event.workerId] ?? 0) + 1;
      bump('staleEpisodes');
    }
    lifecycle.byWorker[event.workerId] = workerCounts;
    lifecycle.byPrincipal[event.parentTribeId] = principalCounts;
    lifecycle.byActor[event.by] = (lifecycle.byActor[event.by] ?? 0) + 1;
  }
  return {
    window: 'last 200 events',
    eventCount: events.length,
    empty: events.length === 0,
    emptyNote: events.length === 0 ? 'no worker spawned yet' : '',
    lifecycle,
    staleness,
    systemPauseDetails,
  };
}

/* ------------------------------------------------------------------ */
/* A16 — Executors never run (S1 absence, console header)             */
/* ------------------------------------------------------------------ */

export interface ExecutorsNeverRun {
  count: number;
  executorIds: string[];
}

/** Count of the four mission executors with zero recorded runs.
 *  NEVER RUN is distinct from "executed long ago" (Console §10
 *  Decision 6) — only absence counts here. */
export function executorsNeverRun(runs: MissionTelemetryRun[]): ExecutorsNeverRun {
  const seen = new Set(runs.map((r) => r.executorId));
  const executorIds = MISSION_EXECUTOR_IDS.filter((id) => !seen.has(id));
  return { count: executorIds.length, executorIds };
}
