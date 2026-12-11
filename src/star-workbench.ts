/* Multi-Task STAR Workbench (slice 1) — a read/coordination layer
 * over the EXISTING canonical stores. It creates no task store:
 * assignments are WorkerTasks, priority comes from a linked
 * Mission when one exists, executor identity comes from the
 * runtime-kind registry, and live activity means only task ids
 * in this page session's real in-flight set.
 *
 * STAR is commander, never a worker lane. Lanes are assignment
 * views mapped from existing roles/executors; a lane with no
 * in-flight task is IDLE/WATCHING as a record, never a claim
 * that a server bot is running. Server runtime remains HOLD.
 */
import type { Mission } from './missions';
import type { AssignmentMap } from './principal-assignments';
import { TRIBE_PRINCIPALS } from './worlds-data';
import type { WorkerTask } from './worker-tasks';
import type { RunRecord, RuntimeKindMap } from './worker-runtime';

export const WORKBENCH_LANES = [
  { id: 'research', label: 'Research', roles: ['Research', 'Intelligence', 'Yield', 'Routing'], executors: ['price-check', 'money-radar', 'dex-scan', 'bridge-scan', 'pool-vault-scan', 'opportunity-scan', 'opportunity-digest', 'quote-check', 'yield-scan', 'history-check', 'explorer-check'] },
  { id: 'build', label: 'Build', roles: ['Builder', 'Automation'], executors: ['build-spec'] },
  { id: 'verification', label: 'Verification', roles: ['Operations', 'Risk'], executors: ['coverage-report', 'link-integrity', 'catalog-check', 'freshness-check', 'archive-replay', 'approval-package', 'dry-run'] },
  { id: 'provider-health', label: 'Provider Health', roles: ['Monitoring'], executors: ['provider-status', 'geocode-check', 'transit-check'] },
  { id: 'encyclopedia', label: 'Encyclopedia', roles: ['Knowledge'], executors: ['universe-check', 'memory-report'] },
  { id: 'security', label: 'Security', roles: ['Security', 'Wallet'], executors: ['posture-check', 'security-sweep'] },
] as const;
export type WorkbenchLaneId = (typeof WORKBENCH_LANES)[number]['id'];

export interface WorkbenchAssignment {
  id: string; title: string; lane: WorkbenchLaneId; owner: string;
  status: WorkerTask['state']; priority: string; startedAt: string | null;
  progress: string; evidence: string | null; result: string;
  executor: string | null; missionId: string | null; live: boolean;
}
export interface WorkbenchLane {
  id: WorkbenchLaneId; label: string; state: 'RUNNING' | 'QUEUED' | 'WATCHING' | 'IDLE';
  principals: string[]; assignments: WorkbenchAssignment[];
  active: number; open: number; complete: number; failed: number;
}

export function laneForTask(task: WorkerTask, executor: string | null): WorkbenchLaneId {
  const byExecutor = WORKBENCH_LANES.find((l) => executor && (l.executors as readonly string[]).includes(executor));
  if (byExecutor) return byExecutor.id;
  return WORKBENCH_LANES.find((l) => (l.roles as readonly string[]).includes(task.role))?.id ?? 'research';
}
function progressFor(task: WorkerTask, live: boolean): string {
  if (live) return 'RUNNING IN THIS PAGE';
  return ({ UNASSIGNED: 'RECORDED — NOT STARTED', QUEUED: 'QUEUED', WAITING: 'WAITING', ACTIVE: 'RECORDED ACTIVE — NO LIVE RUN IN THIS PAGE', BLOCKED: task.blockerReason ? `BLOCKED — ${task.blockerReason}` : 'BLOCKED', PAUSED: 'PAUSED', COMPLETE: 'COMPLETE WITH EVIDENCE', FAILED: 'FAILED — SEE RESULT', CANCELED: 'CANCELED' } as const)[task.state];
}
export function buildWorkbench(input: {
  tasks: WorkerTask[]; missions: Mission[]; assignments: AssignmentMap;
  kinds: RuntimeKindMap; runningIds: string[]; runLog: RunRecord[];
}): { lanes: WorkbenchLane[]; assignments: WorkbenchAssignment[]; liveCount: number; openCount: number } {
  const missionById = new Map(input.missions.map((m) => [m.id, m]));
  const runByTask = new Map(input.runLog.map((r) => [r.taskId, r]));
  const assignments = input.tasks.map((task): WorkbenchAssignment => {
    const executor = input.kinds[task.id] ?? null;
    const live = input.runningIds.includes(task.id);
    const run = runByTask.get(task.id);
    const started = run?.startedAt ?? [...task.history].reverse().find((h) => h.to === 'ACTIVE')?.at ?? null;
    const evidence = task.completionEvidence ?? task.evidence ?? run?.evidence ?? null;
    return {
      id: task.id, title: task.title, lane: laneForTask(task, executor),
      owner: task.principal ?? 'UNASSIGNED', status: task.state,
      priority: task.missionId ? (missionById.get(task.missionId)?.priority ?? 'UNKNOWN') : 'UNKNOWN',
      startedAt: started, progress: progressFor(task, live), evidence,
      result: task.state === 'COMPLETE' ? (evidence ?? 'COMPLETE — evidence missing') : task.state === 'FAILED' ? (evidence ?? task.history[task.history.length-1]?.note ?? 'FAILED') : 'NO RESULT YET',
      executor, missionId: task.missionId, live,
    };
  });
  const lanes = WORKBENCH_LANES.map((lane): WorkbenchLane => {
    const rows = assignments.filter((a) => a.lane === lane.id);
    const principals = TRIBE_PRINCIPALS.filter((p) => {
      const role = input.assignments[p.id]?.currentRole;
      return role && (lane.roles as readonly string[]).includes(role);
    }).map((p) => p.displayName);
    const active = rows.filter((a) => a.live).length;
    const open = rows.filter((a) => !['COMPLETE', 'FAILED', 'CANCELED'].includes(a.status)).length;
    return {
      id: lane.id, label: lane.label, principals, assignments: rows, active, open,
      complete: rows.filter((a) => a.status === 'COMPLETE').length,
      failed: rows.filter((a) => a.status === 'FAILED').length,
      state: active ? 'RUNNING' : rows.some((a) => a.status === 'QUEUED' || a.status === 'WAITING') ? 'QUEUED' : lane.id === 'security' || lane.id === 'provider-health' ? 'WATCHING' : 'IDLE',
    };
  });
  return { lanes, assignments, liveCount: input.runningIds.length, openCount: assignments.filter((a) => !['COMPLETE', 'FAILED', 'CANCELED'].includes(a.status)).length };
}

/** Owner-pressed parallel batch selection: independent safe
 * runtime tasks only — distinct executor + distinct principal,
 * no in-batch dependency. The existing parallel policy still
 * makes the final ROTATION/PARALLEL decision. */
export function selectParallelBatch(tasks: WorkerTask[], kinds: RuntimeKindMap): WorkerTask[] {
  const selected: WorkerTask[] = []; const executors = new Set<string>(); const principals = new Set<string>();
  for (const task of tasks) {
    const executor = kinds[task.id];
    if (!executor || !['UNASSIGNED', 'QUEUED'].includes(task.state)) continue;
    const principal = task.principal ?? 'unassigned';
    if (executors.has(executor) || principals.has(principal)) continue;
    if (task.dependencies.some((d) => selected.some((s) => s.id === d))) continue;
    if (selected.some((s) => s.dependencies.includes(task.id))) continue;
    selected.push(task); executors.add(executor); principals.add(principal);
    if (selected.length === 12) break;
  }
  return selected;
}
