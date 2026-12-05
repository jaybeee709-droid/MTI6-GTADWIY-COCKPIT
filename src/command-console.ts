/* Command Console HUD — pure derivation layer (Priority 4).
 *
 * The console is a READ surface over the stores the contract
 * names (§2). This module is the one derivation (D1): every
 * console field is computed here from loaded inputs, never
 * re-derived a second way, never written back (D3), never stored
 * (D5/D9). It introduces NO new storage key and NO new mutation
 * function — it reads the existing loaders and the existing join
 * functions (principalRecordFor / allPrincipalRecords /
 * registrySummary / workersUnder / missionProgressLine) and the
 * WF-3 aggregation functions (telemetry-aggregates.ts), and
 * renders them. It never writes a store.
 *
 * Sources of truth (contract §2): the Registry join
 * (tribe-registry.ts), missions + assignments, worker tasks,
 * mission events, registry events, knowledge events, mission
 * telemetry runs, and the worker records handed in (none exist
 * yet — the engine is in-memory only, so the caller passes []
 * until Priority 6 wires it; the canonical worker key is still
 * pending and this module never picks it).
 *
 * What this module does NOT do: no React, no routing, no nav,
 * no STAR/Angel rows, no financial data (D12), no worker
 * spawning, no Runtime code, no Knowledge Layer reads of its
 * own — ref resolution stays the caller's job, through
 * resolveMissionRefs, and only for missions the viewed principal
 * holds (resolvableRefsFor is the console's pre-check; the
 * Knowledge Layer enforces ownership).
 */
import {
  allPrincipalRecords,
  registrySummary,
  workersUnder,
  type RegistryInputs,
  type TribePrincipalRecord,
} from './tribe-registry';
import {
  loadMissionAssignments,
  loadMissions,
  missionProgressLine,
  principalDisplayName,
  type Mission,
  type MissionAssignment,
  type RefClassificationCounts,
} from './missions';
import { loadTasks, type WorkerTask } from './worker-tasks';
import { loadMissionEvents, type MissionEvent } from './mission-events';
import { loadRegistryEvents, type RegistryEvent } from './registry-events';
import { loadKnowledgeEvents, type KnowledgeEvent } from './knowledge-events';
import { loadTelemetryRuns, type MissionTelemetryRun } from './mission-telemetry';
// Tool Router (Step 4): the console audit view reads the router's
// decision log + grant event stream + in-memory scopes through
// this module (the console data layer), never directly from the
// router's stores. The loaders are re-exported below so the
// console UI and its tests read them from here.
import { loadToolDecisions, type ToolDecisionEntry } from './tool-router-decide';
import {
  listScopes,
  loadToolGrantEvents,
  type ToolGrantEvent,
  type ToolScope,
} from './tool-router-scope';

export { loadToolDecisions } from './tool-router-decide';
export { listScopes, loadToolGrantEvents } from './tool-router-scope';
import {
  aggregateKnowledgeEvents,
  aggregateMissionEvents,
  aggregateRegistryEvents,
  aggregateRunsByMission,
  aggregateRunsByWorker,
  executorsNeverRun,
  type KnowledgeEventAggregate,
  type MissionEventAggregate,
  type MissionRunAggregate,
  type RegistryEventAggregate,
  type WorkerRunAggregate,
} from './telemetry-aggregates';
import { HEARTBEAT_STALE_MS } from './worker-engine-vocab';
import type { WorkerRecord } from './worker-engine-types';
import type { KnowledgeAccess } from './tribe-registry';
import { loadAssignments } from './principal-assignments';
import { ENCYCLOPEDIA_INDEX } from './encyclopedia-data';
import { worldEngineNode } from './world-engine-bridge';
import { loadRegistryRows } from './tribe-registry';

/** The heartbeat-age timer (contract §10 Decision 1): 30 seconds.
 *  The timer updates ONLY the displayed age calculation — it
 *  never triggers a store re-read or a full source refresh. The
 *  React hook owns the interval; this constant is its period. */
export const CONSOLE_HEARTBEAT_TICK_MS = 30000;

/** §4 field order — principal profile. The profile object built
 *  by principalProfile lists its keys in exactly this order. */
export const PRINCIPAL_FIELD_ORDER = [
  'identity',
  'assignment',
  'missionCount',
  'status',
  'telemetry',
  'permissions',
  'knowledgeAccess',
  'history',
  'logs',
  'warnings',
  'dependencies',
] as const;

/** §5 field order — worker profile. Same rule as above. */
export const WORKER_FIELD_ORDER = [
  'identity',
  'assignment',
  'missionCount',
  'status',
  'telemetry',
  'permissions',
  'knowledgeAccess',
  'history',
  'logs',
  'warnings',
  'dependencies',
] as const;

export const PRINCIPAL_FIELD_LABELS: Record<string, string> = {
  identity: 'Identity',
  assignment: 'Assignment',
  missionCount: 'Mission Count',
  status: 'Status',
  telemetry: 'Telemetry',
  permissions: 'Permissions',
  knowledgeAccess: 'Knowledge Access',
  history: 'History',
  logs: 'Logs',
  warnings: 'Warnings',
  dependencies: 'Dependencies',
};

export const WORKER_FIELD_LABELS: Record<string, string> = { ...PRINCIPAL_FIELD_LABELS };

/** Display caps (§6): logs newest 50 per stream. Display only —
 *  the stores keep their own caps and no record is dropped. */
export const CONSOLE_LOGS_CAP = 50;

/* ------------------------------------------------------------------ */
/* Time formatting                                                     */
/* ------------------------------------------------------------------ */

/** "HH:MM:SS" local time — the console header's read time (§6). */
export function formatReadTime(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** Age of a timestamp in words: "12s ago" / "8m ago" / "3h ago" /
 *  "2d ago". Never a zero that implies a measurement — a missing
 *  timestamp is handled by the caller, never as 0ms here. */
export function formatAgeMs(ageMs: number): string {
  const ms = Math.max(0, Math.floor(ageMs));
  if (ms < 1000) return '0s ago';
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/**
 * Heartbeat age (contract §5.4 / Runtime draft D8). A missing
 * heartbeat renders "no heartbeat recorded", never "0s ago".
 * The timer re-ages this text; it never re-reads a store.
 */
export function heartbeatAgeText(lastHeartbeatMs: number | null, nowMs: number): string {
  if (lastHeartbeatMs === null || lastHeartbeatMs === undefined) return 'no heartbeat recorded';
  return formatAgeMs(nowMs - lastHeartbeatMs);
}

/** Stale rule (worker-engine-ops.ts): age > 60,000 ms, or no
 *  heartbeat at all. A stale worker is STALE, never assumed
 *  active. Until the heartbeat loop runs, the standing answer
 *  is live 0 / NOT_CONNECTED — staleness of a non-existent
 *  heartbeat is moot, and this function is only ever called
 *  for a worker that exists. */
export function isHeartbeatStale(lastHeartbeatMs: number | null, nowMs: number): boolean {
  if (lastHeartbeatMs === null || lastHeartbeatMs === undefined) return true;
  return nowMs - lastHeartbeatMs > HEARTBEAT_STALE_MS;
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

export interface ConsoleInputs {
  records: TribePrincipalRecord[];
  missions: Mission[];
  missionAssignments: MissionAssignment[];
  tasks: WorkerTask[];
  missionEvents: MissionEvent[];
  registryEvents: RegistryEvent[];
  knowledgeEvents: KnowledgeEvent[];
  runs: MissionTelemetryRun[];
  /** Tool Router audit state (Step 4): the persisted decision log
   *  (newest first, cap 200), the persisted grant event stream
   *  (newest first, cap 200), the in-memory scopes, and the
   *  aggregate below. Scopes are in-memory only (SQ-5(a)) — a
   *  reload loses them; the persisted decision log naming a scope
   *  id that no longer exists is correct history. */
  toolDecisions: ToolDecisionEntry[];
  toolGrantEvents: ToolGrantEvent[];
  toolScopes: ToolScope[];
  toolRouter: ToolRouterAggregate;
  /** Worker records handed in by the caller. None exist yet —
   *  the caller passes [] until Priority 6 wires the engine. */
  workers: WorkerRecord[];
  readAtMs: number;
}

/** Tool Router aggregate (Step 4): counts by decision, by
 *  deniedBy (only non-null values — an ALLOWED decision has no
 *  deniedBy), the in-force scope count, and the grant event
 *  count. Computed from the three audit inputs, never from a
 *  second read — the counts always describe the same snapshot
 *  the view renders. */
export interface ToolRouterAggregate {
  totalDecisions: number;
  allowed: number;
  requiresApproval: number;
  denied: number;
  byDeniedBy: Record<string, number>;
  inForceScopeCount: number;
  grantEventCount: number;
}

export function toolRouterAggregate(
  decisions: ToolDecisionEntry[],
  grantEvents: ToolGrantEvent[],
  scopes: ToolScope[],
): ToolRouterAggregate {
  const byDeniedBy: Record<string, number> = {};
  let allowed = 0;
  let requiresApproval = 0;
  let denied = 0;
  for (const d of decisions) {
    if (d.decision === 'ALLOWED') allowed += 1;
    else if (d.decision === 'REQUIRES_APPROVAL') requiresApproval += 1;
    else if (d.decision === 'DENIED') denied += 1;
    if (d.deniedBy !== null && d.deniedBy !== undefined) {
      byDeniedBy[d.deniedBy] = (byDeniedBy[d.deniedBy] ?? 0) + 1;
    }
  }
  return {
    totalDecisions: decisions.length,
    allowed,
    requiresApproval,
    denied,
    byDeniedBy,
    inForceScopeCount: scopes.filter((s) => s.status === 'in-force').length,
    grantEventCount: grantEvents.length,
  };
}

/** Fingerprint of the Tool Router's three audit inputs (Step 4
 *  fix, Dec 4): the decision log, the grant event stream, and
 *  the in-memory scopes. The Console's inputs useMemo is keyed
 *  on the registry/mission fingerprint and the Console's own
 *  mutation state — none of which moves when STAR logs a
 *  decision (the router log's writer is STAR, outside the
 *  Console). Without this fingerprint the Tool Router section
 *  shows the log as of the Console's first render in the
 *  session, however many decisions STAR has logged since
 *  (proved by the Dec 4 gate: 200 decisions stored, the view
 *  still showed 0 after a re-open). The fingerprint changes on
 *  every append (newest `at` moves) and on every cap rollover
 *  (oldest `at` moves while the length stays 200), and on every
 *  scope change (id + status). Pure: reads the three stores,
 *  writes nothing. A string, so it is a stable memo dep. */
export function toolRouterStoreFingerprint(): string {
  const decisions = loadToolDecisions();
  const grants = loadToolGrantEvents();
  const scopes = listScopes();
  const decPart = `${decisions.length}:${decisions[0]?.at ?? 0}:${decisions.length > 0 ? decisions[decisions.length - 1].at : 0}`;
  const grantPart = `${grants.length}:${grants[0]?.at ?? 0}:${grants.length > 0 ? grants[grants.length - 1].at : 0}`;
  const scopePart = scopes.map((s) => `${s.id}:${s.status}`).join(',');
  return `${decPart}|${grantPart}|${scopePart}`;
}

/** Read every console source once (the §2 table). Workers are
 *  passed in, never loaded here — there is no canonical worker
 *  key to read yet, and this module never picks one. */
export function loadConsoleInputs(
  workers: WorkerRecord[] = [],
  readAtMs: number = Date.now(),
): ConsoleInputs {
  const inputs: RegistryInputs = {
    assignments: loadAssignments(),
    registryRows: loadRegistryRows(),
    missions: loadMissions(),
    missionAssignments: loadMissionAssignments(),
    tasks: loadTasks(),
    missionEvents: loadMissionEvents(),
    registryEvents: loadRegistryEvents(),
    workers,
  };
  const toolDecisions = loadToolDecisions();
  const toolGrantEvents = loadToolGrantEvents();
  const toolScopes = listScopes();
  return {
    records: allPrincipalRecords(inputs),
    missions: inputs.missions,
    missionAssignments: inputs.missionAssignments,
    tasks: inputs.tasks,
    missionEvents: inputs.missionEvents,
    registryEvents: inputs.registryEvents,
    knowledgeEvents: loadKnowledgeEvents(),
    runs: loadTelemetryRuns(),
    workers,
    readAtMs,
    toolDecisions,
    toolGrantEvents,
    toolScopes,
    toolRouter: toolRouterAggregate(toolDecisions, toolGrantEvents, toolScopes),
  };
}

/* ------------------------------------------------------------------ */
/* Header roll-up (§6)                                                 */
/* ------------------------------------------------------------------ */

export interface ConsoleHeader {
  countsLine: string;
  holdingMissions: number;
  totalMissions: number;
  activeMissions: number;
  workersRecorded: number;
  liveWorkers: number;
  runtimeState: string;
  neverRun: number;
  neverRunIds: string[];
  readAt: string;
  line: string;
}

/** One shared derivation for the console header. The counts
 *  always sum to 12 principals (registrySummary). Workers are
 *  read from the joined records (D1) — their summary carries
 *  the standing liveness answer, live 0 / NOT_CONNECTED, which
 *  is the same answer getWorkersActive() returns; the console
 *  never keeps a second liveness path. */
export function consoleHeader(inputs: ConsoleInputs): ConsoleHeader {
  const summary = registrySummary(inputs.records);
  const totalMissions = inputs.missions.length;
  const activeMissions = inputs.missions.filter((m) => m.state === 'ACTIVE').length;
  const workersRecorded = inputs.records.reduce((n, r) => n + r.workers.count, 0);
  const liveWorkers = inputs.records.reduce((n, r) => n + r.workers.liveCount, 0);
  const runtimeState =
    inputs.records.length > 0 ? inputs.records[0].workers.runtimeState : 'NOT_CONNECTED';
  const never = executorsNeverRun(inputs.runs);
  const readAt = formatReadTime(inputs.readAtMs);
  const line =
    `${summary.countsLine} — ${summary.holdingMissions} principals hold missions — ` +
    `Missions ${totalMissions} · ${activeMissions} active — ` +
    `Workers ${workersRecorded} · live ${liveWorkers} (${runtimeState}) — ` +
    `Executors Never Run: ${never.count} — Read at ${readAt}`;
  return {
    countsLine: summary.countsLine,
    holdingMissions: summary.holdingMissions,
    totalMissions,
    activeMissions,
    workersRecorded,
    liveWorkers,
    runtimeState,
    neverRun: never.count,
    neverRunIds: never.executorIds,
    readAt,
    line,
  };
}

/* ------------------------------------------------------------------ */
/* Executor Summary — compact (contract §10 Decision 2)                */
/* ------------------------------------------------------------------ */

export interface ExecutorSummary {
  lastRun: { executorId: string; finishedAt: string; ageMs: number } | null;
  lastFailure: { executorId: string; finishedAt: string; ageMs: number } | null;
  lastRunText: string;
  lastFailureText: string;
}

/** The compact roll-up only: "Last Run: <executor> — <age>" +
 *  "Last Failure: <none | executor — <age>>". Operations stays
 *  the authoritative executor surface; the full view is never
 *  duplicated into a profile. A failure is a run with status
 *  'error' — a 'denied' run is a denial, counted in the
 *  aggregates, not a failure. */
export function executorSummary(
  runs: MissionTelemetryRun[],
  nowMs: number = Date.now(),
): ExecutorSummary {
  const byFinished = (a: MissionTelemetryRun, b: MissionTelemetryRun) =>
    Date.parse(a.finishedAt) - Date.parse(b.finishedAt);
  const sorted = [...runs].sort(byFinished);
  const last = sorted.length > 0 ? sorted[sorted.length - 1] : null;
  const failures = sorted.filter((r) => r.status === 'error');
  const lastFailure = failures.length > 0 ? failures[failures.length - 1] : null;
  const ageOf = (r: MissionTelemetryRun) => nowMs - Date.parse(r.finishedAt);
  return {
    lastRun: last
      ? { executorId: last.executorId, finishedAt: last.finishedAt, ageMs: ageOf(last) }
      : null,
    lastFailure: lastFailure
      ? {
          executorId: lastFailure.executorId,
          finishedAt: lastFailure.finishedAt,
          ageMs: ageOf(lastFailure),
        }
      : null,
    lastRunText: last ? `Last Run: ${last.executorId} — ${formatAgeMs(ageOf(last))}` : 'Last Run: none — NEVER RUN',
    lastFailureText: lastFailure
      ? `Last Failure: ${lastFailure.executorId} — ${formatAgeMs(ageOf(lastFailure))}`
      : 'Last Failure: none',
  };
}

/* ------------------------------------------------------------------ */
/* Held missions, attributed runs, logs                               */
/* ------------------------------------------------------------------ */

/** Every mission a principal holds or held — the union of the
 *  four queue buckets, which is the same held set the Registry
 *  join derives (missionQueueFor + heldMissionIds). */
export function heldMissionsFor(record: TribePrincipalRecord): Mission[] {
  const q = record.missionQueue;
  return [...q.queued, ...q.active, ...q.blocked, ...q.completed];
}

export function heldMissionIdsFor(record: TribePrincipalRecord): Set<string> {
  return new Set(heldMissionsFor(record).map((m) => m.id));
}

/** Attributed runs only (D10): a run appears in a profile only
 *  when its missionId names one of the principal's missions.
 *  Runs without workerId/missionId live on Operations only. */
export function attributedRunsFor(
  record: TribePrincipalRecord,
  runs: MissionTelemetryRun[],
): MissionTelemetryRun[] {
  const held = heldMissionIdsFor(record);
  return runs.filter((r) => typeof r.missionId === 'string' && held.has(r.missionId));
}

/* ------------------------------------------------------------------ */
/* Telemetry (§4.5 / §5.5) — WF-3 aggregates, rendered, not redesigned */
/* ------------------------------------------------------------------ */

export interface PrincipalTelemetry {
  /** Attributed raw runs for this principal's missions. */
  runs: MissionTelemetryRun[];
  latestRunText: string;
  byMission: MissionRunAggregate[];
  missionEvents: MissionEventAggregate;
  registryEvents: RegistryEventAggregate;
  knowledgeEvents: KnowledgeEventAggregate;
  summary: ExecutorSummary;
}

export function principalTelemetry(
  record: TribePrincipalRecord,
  inputs: ConsoleInputs,
  nowMs: number = Date.now(),
): PrincipalTelemetry {
  const held = heldMissionIdsFor(record);
  const runs = attributedRunsFor(record, inputs.runs);
  const byMission = aggregateRunsByMission(inputs.runs).filter((a) => held.has(a.missionId));
  const missionEvents = aggregateMissionEvents(
    inputs.missionEvents.filter((e) => held.has(e.missionId)),
  );
  const registryEvents = aggregateRegistryEvents(
    inputs.registryEvents.filter((e) => e.principalId === record.id),
  );
  const knowledgeEvents = aggregateKnowledgeEvents(
    inputs.knowledgeEvents.filter((e) => e.principalId === record.id),
  );
  const latest = [...runs].sort(
    (a, b) => Date.parse(a.finishedAt) - Date.parse(b.finishedAt),
  );
  const lastRun = latest.length > 0 ? latest[latest.length - 1] : null;
  return {
    runs,
    latestRunText:
      lastRun != null
        ? `${lastRun.executorId} — ${formatAgeMs(nowMs - Date.parse(lastRun.finishedAt))}`
        : 'NEVER RUN',
    byMission,
    missionEvents,
    registryEvents,
    knowledgeEvents,
    summary: executorSummary(inputs.runs, nowMs),
  };
}

export interface WorkerTelemetry {
  runs: MissionTelemetryRun[];
  byWorker: WorkerRunAggregate | null;
  latestRunText: string;
}

export function workerTelemetry(
  worker: WorkerRecord,
  runs: MissionTelemetryRun[],
  nowMs: number = Date.now(),
): WorkerTelemetry {
  const mine = runs.filter((r) => r.workerId === worker.workerId);
  const byWorker =
    aggregateRunsByWorker(runs).find((a) => a.workerId === worker.workerId) ?? null;
  const latest = [...mine].sort(
    (a, b) => Date.parse(a.finishedAt) - Date.parse(b.finishedAt),
  );
  const lastRun = latest.length > 0 ? latest[latest.length - 1] : null;
  return {
    runs: mine,
    byWorker,
    latestRunText:
      lastRun != null
        ? `${lastRun.executorId} — ${formatAgeMs(nowMs - Date.parse(lastRun.finishedAt))}`
        : 'NEVER RUN',
  };
}

/* ------------------------------------------------------------------ */
/* Logs (§4.9 / §5.9) — History ≠ Logs, strictly separate (Decision 4) */
/* ------------------------------------------------------------------ */

export interface PrincipalLogs {
  /** Raw registry audit stream for this principal, newest 50. */
  registry: RegistryEvent[];
  /** Raw mission events for held missions, newest 50. */
  mission: MissionEvent[];
  /** Attributed telemetry runs (evidence), newest 50. A run is
   *  evidence, not lifecycle — it lives in Logs, never in
   *  History. (§5.9 lists telemetry runs as worker Logs; the
   *  principal Logs carry the same third stream so Decision 4's
   *  "Logs are the details: evidence, executor outputs,
   *  telemetry messages" holds on both sides.) */
  telemetry: MissionTelemetryRun[];
}

export function principalLogs(record: TribePrincipalRecord, inputs: ConsoleInputs): PrincipalLogs {
  const held = heldMissionIdsFor(record);
  const newestFirst = <T,>(list: T[]): T[] => [...list].reverse().slice(0, CONSOLE_LOGS_CAP);
  return {
    registry: newestFirst(inputs.registryEvents.filter((e) => e.principalId === record.id)),
    mission: newestFirst(
      inputs.missionEvents.filter(
        (e) => e.principalId === record.id || held.has(e.missionId),
      ),
    ),
    telemetry: newestFirst(attributedRunsFor(record, inputs.runs)),
  };
}

export interface WorkerLogs {
  /** Runtime events — no runtime events key exists yet
   *  (Priority 6), so this is always [] today: "No runtime
   *  events recorded". */
  runtime: never[];
  mission: MissionEvent[];
  telemetry: MissionTelemetryRun[];
}

export function workerLogs(worker: WorkerRecord, inputs: ConsoleInputs): WorkerLogs {
  const missionId = currentTaskFor(worker, inputs.tasks)?.missionId ?? null;
  const newestFirst = <T,>(list: T[]): T[] => [...list].reverse().slice(0, CONSOLE_LOGS_CAP);
  return {
    runtime: [],
    mission: newestFirst(
      inputs.missionEvents.filter((e) => missionId !== null && e.missionId === missionId),
    ),
    telemetry: newestFirst(inputs.runs.filter((r) => r.workerId === worker.workerId)),
  };
}

/* ------------------------------------------------------------------ */
/* Warnings (§4.10 / §5.10)                                            */
/* ------------------------------------------------------------------ */

/** A principal has no warnings of its own — three recorded
 *  sources only: the legacy-role warning, the D8 task-note
 *  mismatch line, and rolled-up warnings from owned workers,
 *  each labeled with the worker's name. */
export function principalWarnings(
  record: TribePrincipalRecord,
  workers: WorkerRecord[],
): string[] {
  const out: string[] = [];
  if (record.currentRoleIsLegacy) {
    out.push('Analysis is a legacy role — reassign to one of the 12 current roles.');
  }
  if (taskNoteMismatch(record)) {
    out.push(
      `Current task note: "${record.currentTask}" — no matching task record. The note and the derived tasks disagree; nothing was silently corrected.`,
    );
  }
  for (const w of workersUnder(record.id, workers)) {
    const name = workerDisplayName(w);
    for (const warn of workerWarnings(w).warnings) out.push(`${name}: ${warn}`);
    for (const err of workerWarnings(w).errors) out.push(`${name} (error): ${err}`);
  }
  return out;
}

/** The D8 mismatch (§4.2): a task note with no matching task
 *  record. Same check the Registry card renders. */
export function taskNoteMismatch(record: TribePrincipalRecord): boolean {
  return (
    record.currentTask !== null &&
    !record.openTasks.open.some(
      (t) => t.title.trim().toLowerCase() === record.currentTask!.trim().toLowerCase(),
    )
  );
}

export function workerDisplayName(worker: WorkerRecord): string {
  return worker.approvalState === 'APPROVED' && worker.canonicalName
    ? worker.canonicalName
    : 'NAME_PENDING';
}

function warningText(entry: string | { at?: string; message: string }): string {
  return typeof entry === 'string' ? entry : entry.message;
}

export function workerWarnings(worker: WorkerRecord): { warnings: string[]; errors: string[] } {
  return {
    warnings: worker.warnings.map(warningText),
    errors: worker.errors.map(warningText),
  };
}

/* ------------------------------------------------------------------ */
/* Dependencies — roll-up, derived at display time (Decision 5)        */
/* ------------------------------------------------------------------ */

export interface DependencyEntry {
  id: string;
  kind: 'mission' | 'task';
  /** Resolved title, or null when the store holds no such record. */
  title: string | null;
  /** Resolved state, or null when unresolvable. */
  state: string | null;
}

/** Verbatim rendering for an unresolvable id (D10) — never
 *  dropped, never resolved to a wrong record. */
export function dependencyLabel(entry: DependencyEntry): string {
  if (entry.title !== null) return `${entry.title} (${entry.state ?? 'unknown state'})`;
  return entry.kind === 'mission' ? `unknown mission: ${entry.id}` : `unknown task: ${entry.id}`;
}

/** The principal roll-up (§4.11): each held mission's
 *  dependsOn + each open task's dependencies + each owned
 *  worker's current-task dependencies. Calculated at display
 *  time, never stored. */
export function dependencyRollup(
  record: TribePrincipalRecord,
  inputs: ConsoleInputs,
): DependencyEntry[] {
  const seen = new Set<string>();
  const out: DependencyEntry[] = [];
  const add = (id: string, kind: 'mission' | 'task') => {
    const key = `${kind}:${id}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (kind === 'mission') {
      const m = inputs.missions.find((x) => x.id === id);
      out.push({ id, kind, title: m?.title ?? null, state: m?.state ?? null });
    } else {
      const t = inputs.tasks.find((x) => x.id === id);
      out.push({ id, kind, title: t?.title ?? null, state: t?.state ?? null });
    }
  };
  for (const m of heldMissionsFor(record)) {
    for (const dep of m.dependsOn) add(dep, 'mission');
  }
  for (const t of record.openTasks.open) {
    for (const dep of t.dependencies) add(dep, 'task');
  }
  for (const w of workersUnder(record.id, inputs.workers)) {
    const task = currentTaskFor(w, inputs.tasks);
    if (task) for (const dep of task.dependencies) add(dep, 'task');
  }
  return out;
}

/** The worker's own list (§5.11): the current task's
 *  dependencies + the current mission's dependsOn. */
export function workerDependencies(worker: WorkerRecord, inputs: ConsoleInputs): DependencyEntry[] {
  const seen = new Set<string>();
  const out: DependencyEntry[] = [];
  const add = (id: string, kind: 'mission' | 'task') => {
    const key = `${kind}:${id}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (kind === 'mission') {
      const m = inputs.missions.find((x) => x.id === id);
      out.push({ id, kind, title: m?.title ?? null, state: m?.state ?? null });
    } else {
      const t = inputs.tasks.find((x) => x.id === id);
      out.push({ id, kind, title: t?.title ?? null, state: t?.state ?? null });
    }
  };
  const task = currentTaskFor(worker, inputs.tasks);
  if (task) {
    for (const dep of task.dependencies) add(dep, 'task');
    if (task.missionId !== null) {
      const mission = inputs.missions.find((m) => m.id === task.missionId);
      if (mission) for (const dep of mission.dependsOn) add(dep, 'mission');
      else add(task.missionId, 'mission');
    }
  }
  return out;
}

/** The worker's current task record, or null. A currentTaskId
 *  the store does not contain renders `unknown task: <id>`. */
export function currentTaskFor(worker: WorkerRecord, tasks: WorkerTask[]): WorkerTask | null {
  const id = worker.currentTaskId ?? worker.currentTask;
  if (id === null || id === undefined) return null;
  return tasks.find((t) => t.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* Refs — pre-check for resolveMissionRefs (the layer enforces)  */
/* ------------------------------------------------------------------ */

/** Refs the console may resolve: the refs of missions the
 *  viewed principal holds, and nothing else. This is the
 *  console's pre-check, not enforcement: the Knowledge Layer
 *  enforces ownership in resolveMissionRefs (step-0 + steps
 *  3–4, Dec 4 amendment), so if this pre-check and the layer
 *  ever disagree, the layer wins. The pre-check stays because
 *  it gives the owner a specific, named refusal instead of the
 *  layer's deliberately silent empty result. */
export function resolvableRefsFor(
  record: TribePrincipalRecord,
): { missionId: string; refs: string[] }[] {
  return heldMissionsFor(record)
    .filter((m) => m.refs.length > 0)
    .map((m) => ({ missionId: m.id, refs: [...m.refs] }));
}

/* ------------------------------------------------------------------ */
/* Refs — entry-time classification preview (Mission Refs Input,    */
/* Dec 4, spec D-MR-2). The preview is display-only: it classifies  */
/* a ref string by id space, in the frozen resolution order, as a   */
/* lookup only — no knowledgeRead, no resolveMissionRefs, no gate  */
/* evaluation, no events of any kind. The Knowledge Layer remains  */
/* the only enforcer; the preview can be wrong or stale and the    */
/* layer still denies at read time. It never claims "this will    */
/* resolve" — its wording is classification, never a promise.     */
/* ------------------------------------------------------------------ */

/** The five classification outcomes, in frozen resolution order. */
export type RefPreviewKind = 'encyclopedia' | 'worldEngine' | 'mission' | 'task' | 'UNRESOLVED';

export interface RefPreviewEntry {
  ref: string;
  kind: RefPreviewKind;
  /** Canonical principal id holding the named mission/task, or null when unassigned/unheld. */
  holderId: string | null;
  /** Display name of the holder, or null. */
  holderName: string | null;
  /** Cross-holder warning, or null. Names the holder and the consequence. */
  warning: string | null;
  /** One display line for the preview. */
  line: string;
}

export type { RefClassificationCounts } from './missions';

/** Parse a refs textarea (form) or a refs clause (STAR chat):
 *  split on lines/commas, trim, drop empties, dedupe preserving
 *  first occurrence. Returns the refs and how many duplicates
 *  were removed. A blank line is not a ref — it is dropped here,
 *  never passed to createMission (which still refuses a literal
 *  empty-string ref, MR-3). */
export function parseRefsInput(text: string): { refs: string[]; duplicatesRemoved: number } {
  const seen = new Set<string>();
  const refs: string[] = [];
  let duplicatesRemoved = 0;
  for (const part of text.split(/[\n,]+/)) {
    const token = part.trim();
    if (!token) continue;
    if (seen.has(token)) {
      duplicatesRemoved += 1;
      continue;
    }
    seen.add(token);
    refs.push(token);
  }
  return { refs, duplicatesRemoved };
}

/** Holder of a mission ref, by the D-A2 notion: the mission's
 *  principalId, or null when unassigned. This is the same
 *  derivation the layer uses (missionQueueFor) — the preview
 *  invents no second ownership notion (D-MR-6). */
function holderOfMissionRef(missions: Mission[], missionId: string): string | null {
  return missions.find((m) => m.id === missionId)?.principalId ?? null;
}

/** Holder of a task ref, by the D-A3 notion: the task's own
 *  principal, or the holder of its mission, or null. */
function holderOfTaskRef(missions: Mission[], task: WorkerTask): string | null {
  if (task.principal) return task.principal;
  if (task.missionId) return holderOfMissionRef(missions, task.missionId);
  return null;
}

/** World Engine lookup, guarded: the preview is advisory, so a
 *  bridge failure means "cannot classify as a World Engine
 *  node" — never a denial, never an event. */
function isWorldEngineNode(id: string): boolean {
  try {
    return worldEngineNode(id) !== null;
  } catch {
    return false;
  }
}

/** Classify refs for the entry preview. `intendedHolderId` is
 *  the principal the mission being created is for (the form's
 *  principal pick, or the STAR-parsed principal) — null when
 *  none is chosen yet, in which case no "will DENY" consequence
 *  can be stated. `stores` is an optional snapshot for tests;
 *  by default the stores are read at call time. Pure: reads
 *  stores, writes nothing, emits no events. */
export function classifyRefs(
  refs: string[],
  intendedHolderId: string | null,
  stores?: { missions: Mission[]; tasks: WorkerTask[] },
): RefPreviewEntry[] {
  const missions = stores?.missions ?? loadMissions();
  const tasks = stores?.tasks ?? loadTasks();
  const intendedName = intendedHolderId ? principalDisplayName(intendedHolderId) : null;
  return refs.map((ref) => {
    let kind: RefPreviewKind;
    let holderId: string | null = null;
    if (ENCYCLOPEDIA_INDEX.some((e) => e.id === ref)) {
      kind = 'encyclopedia';
    } else if (isWorldEngineNode(ref)) {
      kind = 'worldEngine';
    } else if (missions.some((m) => m.id === ref)) {
      kind = 'mission';
      holderId = holderOfMissionRef(missions, ref);
    } else {
      const task = tasks.find((t) => t.id === ref);
      if (task) {
        kind = 'task';
        holderId = holderOfTaskRef(missions, task);
      } else {
        kind = 'UNRESOLVED';
      }
    }
    const holderName = holderId ? principalDisplayName(holderId) : null;
    let warning: string | null = null;
    if (holderId !== null && intendedHolderId !== null && holderId !== intendedHolderId && intendedName) {
      warning = `held by ${holderName} — will DENY for ${intendedName}`;
    }
    const kindLabel = kind === 'worldEngine' ? 'World Engine' : kind;
    let line: string;
    if (warning) {
      line = `${ref} — ${kindLabel} · ${warning}`;
    } else if (kind === 'mission' || kind === 'task') {
      line = holderId
        ? `${ref} — ${kindLabel} · held by ${holderName}`
        : `${ref} — ${kindLabel} · unassigned — held by no one`;
    } else if (kind === 'UNRESOLVED') {
      line = `${ref} — UNRESOLVED · names nothing yet`;
    } else {
      line = `${ref} — ${kindLabel}`;
    }
    return { ref, kind, holderId, holderName, warning, line };
  });
}

/** Count a classified preview by kind. */
export function summarizeRefClassifications(
  entries: RefPreviewEntry[],
): { counts: RefClassificationCounts; total: number } {
  const counts: RefClassificationCounts = {
    encyclopedia: 0,
    worldEngine: 0,
    mission: 0,
    task: 0,
    unresolved: 0,
  };
  for (const e of entries) {
    if (e.kind === 'UNRESOLVED') counts.unresolved += 1;
    else counts[e.kind] += 1;
  }
  return { counts, total: entries.length };
}

/** The WF-2 creation-note summary (spec §5): no "stored", no
 *  duplicates slot. */
export function refsSummaryText(entries: RefPreviewEntry[]): string {
  const { counts, total } = summarizeRefClassifications(entries);
  return `Refs: ${total} (${counts.encyclopedia} encyclopedia, ${counts.worldEngine} world-engine, ${counts.mission} mission, ${counts.task} task, ${counts.unresolved} unresolved).`;
}

/** The submit/creation message outcome (spec §3/§4): "stored",
 *  with the duplicates-removed clause only when any were. */
export function refsOutcomeText(entries: RefPreviewEntry[], duplicatesRemoved: number): string {
  const { counts, total } = summarizeRefClassifications(entries);
  const dup =
    duplicatesRemoved > 0
      ? `; ${duplicatesRemoved} duplicate${duplicatesRemoved === 1 ? '' : 's'} removed`
      : '';
  return `Refs: ${total} stored (${counts.encyclopedia} encyclopedia, ${counts.worldEngine} world-engine, ${counts.mission} mission, ${counts.task} task, ${counts.unresolved} unresolved${dup}).`;
}

/* ------------------------------------------------------------------ */
/* List view (§6)                                                      */
/* ------------------------------------------------------------------ */

export interface ConsoleListRow {
  record: TribePrincipalRecord;
  /** Workers nested under their parent ONLY (Decision 3). A
   *  principal that owns no worker has an empty array here —
   *  and renders NO worker slot at all. */
  workers: WorkerRecord[];
  latestRunText: string;
}

/** The 12 principal rows, in roster order. */
export function consoleList(inputs: ConsoleInputs, nowMs: number = Date.now()): ConsoleListRow[] {
  return inputs.records.map((record) => ({
    record,
    workers: workersUnder(record.id, inputs.workers),
    latestRunText: principalTelemetry(record, inputs, nowMs).latestRunText,
  }));
}

/* ------------------------------------------------------------------ */
/* Principal profile (§4) — all eleven fields, in §4 order             */
/* ------------------------------------------------------------------ */

export interface PrincipalConsoleProfile {
  identity: { id: string; displayName: string; order: number };
  assignment: {
    currentRole: string | null;
    currentRoleIsLegacy: boolean;
    currentTask: string | null;
    taskNoteMismatch: boolean;
    assignments: MissionAssignment[];
  };
  missionCount: {
    counts: { queued: number; active: number; blocked: number; completed: number };
    queued: Mission[];
    active: Mission[];
    blocked: Mission[];
    completed: Mission[];
  };
  status: { status: TribePrincipalRecord['status']; derivation: string };
  telemetry: PrincipalTelemetry;
  permissions: {
    permissionClass: TribePrincipalRecord['permissionClass'];
    registryRowStored: boolean;
    ceilingNote: string;
  };
  knowledgeAccess: { access: KnowledgeAccess; stored: boolean; notice: string };
  history: TribePrincipalRecord['history'];
  logs: PrincipalLogs;
  warnings: string[];
  dependencies: DependencyEntry[];
}

export function principalProfile(
  record: TribePrincipalRecord,
  inputs: ConsoleInputs,
  nowMs: number = Date.now(),
): PrincipalConsoleProfile {
  const q = record.missionQueue;
  return {
    identity: { id: record.id, displayName: record.displayName, order: record.order },
    assignment: {
      currentRole: record.currentRole,
      currentRoleIsLegacy: record.currentRoleIsLegacy,
      currentTask: record.currentTask,
      taskNoteMismatch: taskNoteMismatch(record),
      assignments: inputs.missionAssignments.filter((a) => a.principalId === record.id),
    },
    missionCount: {
      counts: { ...q.counts },
      queued: q.queued,
      active: q.active,
      blocked: q.blocked,
      completed: q.completed,
    },
    status: { status: record.status, derivation: record.statusDerivation },
    telemetry: principalTelemetry(record, inputs, nowMs),
    permissions: {
      permissionClass: [...record.permissionClass],
      registryRowStored: record.registryRowStored,
      ceilingNote: `Ceiling for workers spawned under ${record.displayName}`,
    },
    knowledgeAccess: {
      access: { ...record.knowledgeAccess },
      stored: record.registryRowStored,
      notice: 'Enforced by the Knowledge Layer — reads checked at read time.',
    },
    history: record.history,
    logs: principalLogs(record, inputs),
    warnings: principalWarnings(record, inputs.workers),
    dependencies: dependencyRollup(record, inputs),
  };
}

/* ------------------------------------------------------------------ */
/* Worker profile (§5) — all eleven fields, in §5 order                */
/* ------------------------------------------------------------------ */

export interface WorkerConsoleProfile {
  identity: {
    workerId: string | null;
    canonicalName: string | null;
    approvalState: string | null;
    parentTribeId: string;
    origin: string | null;
    nameProvenance: unknown;
    emptyText: string | null;
  };
  assignment: {
    currentRole: string | null;
    currentTaskId: string | null;
    currentTask: { title: string; state: string; missionId: string | null } | null;
    unknownTaskId: string | null;
    autonomyLevel: string | null;
    emptyText: string | null;
  };
  missionCount: {
    mission: { id: string; title: string; state: string; progressLine: string } | null;
    emptyText: string | null;
  };
  status: {
    status: string | null;
    health: string;
    heartbeatText: string;
    stale: boolean;
    derivation: string;
    emptyText: string | null;
  };
  telemetry: WorkerTelemetry;
  permissions: {
    permissionProfile: string[];
    ceiling: string[];
    exceeds: string[];
    emptyText: string | null;
  };
  knowledgeAccess: {
    inheritedFrom: string;
    access: KnowledgeAccess;
    notice: string;
    emptyText: string | null;
  };
  history: { at: string; from: string | null; to: string; note: string }[];
  logs: WorkerLogs;
  warnings: { warnings: string[]; errors: string[] };
  dependencies: DependencyEntry[];
}

const NO_WORKER_TEXT = 'No worker spawned yet — spawn is owner-confirmed, Priority 6';

/** The honest-empty worker profile (§5): every field renders
 *  its honest-empty form. No worker exists yet, so this is the
 *  form the console shows wherever a worker field is named
 *  without a worker behind it. Never a guessed name, never a
 *  demo worker, never a zero that implies a measurement. */
export function emptyWorkerProfile(parent: TribePrincipalRecord): WorkerConsoleProfile {
  return {
    identity: {
      workerId: null,
      canonicalName: null,
      approvalState: null,
      parentTribeId: parent.id,
      origin: null,
      nameProvenance: null,
      emptyText: NO_WORKER_TEXT,
    },
    assignment: {
      currentRole: null,
      currentTaskId: null,
      currentTask: null,
      unknownTaskId: null,
      autonomyLevel: null,
      emptyText: NO_WORKER_TEXT,
    },
    missionCount: { mission: null, emptyText: NO_WORKER_TEXT },
    status: {
      status: null,
      health: 'UNKNOWN',
      heartbeatText: 'no heartbeat recorded',
      stale: false,
      derivation: 'No worker spawned yet — live 0 / NOT_CONNECTED',
      emptyText: NO_WORKER_TEXT,
    },
    telemetry: { runs: [], byWorker: null, latestRunText: 'NEVER RUN' },
    permissions: {
      permissionProfile: [],
      ceiling: [...parent.permissionClass],
      exceeds: [],
      emptyText: NO_WORKER_TEXT,
    },
    knowledgeAccess: {
      inheritedFrom: parent.displayName,
      access: { ...parent.knowledgeAccess },
      notice: 'Enforced by the Knowledge Layer — reads checked at read time.',
      emptyText: NO_WORKER_TEXT,
    },
    history: [],
    logs: { runtime: [], mission: [], telemetry: [] },
    warnings: { warnings: [], errors: [] },
    dependencies: [],
  };
}

export function workerProfile(
  worker: WorkerRecord,
  parent: TribePrincipalRecord,
  inputs: ConsoleInputs,
  nowMs: number = Date.now(),
): WorkerConsoleProfile {
  const task = currentTaskFor(worker, inputs.tasks);
  const taskId = worker.currentTaskId ?? worker.currentTask;
  const mission =
    task !== null && task.missionId !== null
      ? inputs.missions.find((m) => m.id === task.missionId) ?? null
      : null;
  const heartbeat = worker.lastHeartbeat ?? worker.lastHeartbeatAt;
  const stale = isHeartbeatStale(heartbeat, nowMs);
  const ageText = heartbeatAgeText(heartbeat, nowMs);
  let derivation: string;
  if (heartbeat === null || heartbeat === undefined) {
    derivation = `${worker.status} — no heartbeat recorded`;
  } else if (worker.status === 'PAUSED') {
    derivation = 'PAUSED — heartbeat stopped by pause';
  } else if (stale) {
    derivation = `STALE — last heartbeat ${ageText} ago`;
  } else {
    derivation = `${worker.status}, heartbeat ${ageText} ago`;
  }
  const profile = worker.permissionProfile ?? worker.permissions ?? [];
  const exceeds = profile.filter((p) => !parent.permissionClass.includes(p));
  return {
    identity: {
      workerId: worker.workerId,
      canonicalName:
        worker.approvalState === 'APPROVED' && worker.canonicalName
          ? worker.canonicalName
          : 'NAME_PENDING',
      approvalState: worker.approvalState,
      parentTribeId: worker.parentTribeId,
      origin: worker.origin,
      nameProvenance: worker.nameProvenance,
      emptyText: null,
    },
    assignment: {
      currentRole: worker.currentRole,
      currentTaskId: taskId,
      currentTask:
        task !== null
          ? { title: task.title, state: task.state, missionId: task.missionId }
          : null,
      unknownTaskId: task === null && taskId !== null ? taskId : null,
      autonomyLevel: worker.autonomyLevel,
      emptyText: null,
    },
    missionCount: {
      mission:
        mission !== null
          ? {
              id: mission.id,
              title: mission.title,
              state: mission.state,
              progressLine: missionProgressLine(mission, inputs.tasks),
            }
          : null,
      emptyText:
        mission !== null
          ? null
          : task === null
            ? 'No mission — no task assigned'
            : 'No mission — standalone task',
    },
    status: {
      status: worker.status,
      health: worker.health,
      heartbeatText: ageText,
      stale,
      derivation,
      emptyText: null,
    },
    telemetry: workerTelemetry(worker, inputs.runs, nowMs),
    permissions: {
      permissionProfile: [...profile],
      ceiling: [...parent.permissionClass],
      exceeds,
      emptyText: null,
    },
    knowledgeAccess: {
      inheritedFrom: parent.displayName,
      access: { ...parent.knowledgeAccess },
      notice: 'Enforced by the Knowledge Layer — reads checked at read time.',
      emptyText: null,
    },
    history: worker.history.map((h) => ({ ...h })),
    logs: workerLogs(worker, inputs),
    warnings: workerWarnings(worker),
    dependencies: workerDependencies(worker, inputs),
  };
}
