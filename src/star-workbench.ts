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
import { saveTasks, transitionTask, type WorkerTask } from './worker-tasks';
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
  blockedBy: string[]; unlocks: string[]; updatedAt: string;
}
/* Slice 2 persistence overlay: canonical tasks/missions/kinds
 * already persist in localStorage. This small overlay only
 * preserves Workbench display fields across reload. It is NOT
 * IndexedDB and changes no CockpitDB version/schema (v3 gate). */
export const WORKBENCH_STORE_KEY = 'mti6_star_workbench_v1';
export interface WorkbenchOverlayEntry { priority?: string; startedAt?: string | null; progress?: string; evidence?: string | null; result?: string; updatedAt: string; }
export type WorkbenchOverlay = Record<string, WorkbenchOverlayEntry>;
export function loadWorkbenchOverlay(): WorkbenchOverlay {
  try { const raw = localStorage.getItem(WORKBENCH_STORE_KEY); const parsed = raw ? JSON.parse(raw) : {}; return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}; } catch { return {}; }
}
export function saveWorkbenchOverlay(assignments: WorkbenchAssignment[]): WorkbenchOverlay {
  const overlay: WorkbenchOverlay = {};
  for (const a of assignments.slice(0, 100)) overlay[a.id] = { priority: a.priority, startedAt: a.startedAt, progress: a.progress, evidence: a.evidence, result: a.result, updatedAt: a.updatedAt };
  try { localStorage.setItem(WORKBENCH_STORE_KEY, JSON.stringify(overlay)); } catch { /* session-only fallback */ }
  return overlay;
}
/** Reload recovery: a runtime task recorded ACTIVE with no live
 * run in this page was interrupted by reload/close. Pause it
 * with evidence in history; never claim it kept executing. */
export function recoverInterruptedTasks(tasks: WorkerTask[], kinds: RuntimeKindMap, runningIds: string[] = []): { tasks: WorkerTask[]; recovered: string[] } {
  let current = tasks; const recovered: string[] = [];
  for (const task of tasks) {
    if (task.state === 'ACTIVE' && kinds[task.id] && !runningIds.includes(task.id)) {
      const r = transitionTask(current, task.id, 'PAUSED', { note: 'STAR Workbench recovery: page reload/close interrupted this page-open run; execution did not continue. Re-queue deliberately to run again.' });
      if (!r.error) { current = r.tasks; recovered.push(task.id); }
    }
  }
  return { tasks: current, recovered };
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
  kinds: RuntimeKindMap; runningIds: string[]; runLog: RunRecord[]; overlay?: WorkbenchOverlay;
}): { lanes: WorkbenchLane[]; assignments: WorkbenchAssignment[]; liveCount: number; openCount: number } {
  const missionById = new Map(input.missions.map((m) => [m.id, m]));
  const runByTask = new Map(input.runLog.map((r) => [r.taskId, r]));
  const assignments = input.tasks.map((task): WorkbenchAssignment => {
    const executor = input.kinds[task.id] ?? null;
    const live = input.runningIds.includes(task.id);
    const run = runByTask.get(task.id);
    const started = run?.startedAt ?? [...task.history].reverse().find((h) => h.to === 'ACTIVE')?.at ?? null;
    const saved = input.overlay?.[task.id];
    const evidence = task.completionEvidence ?? task.evidence ?? run?.evidence ?? saved?.evidence ?? null;
    const priority = task.missionId ? (missionById.get(task.missionId)?.priority ?? saved?.priority ?? 'UNKNOWN') : (saved?.priority ?? 'UNKNOWN');
    return {
      id: task.id, title: task.title, lane: laneForTask(task, executor),
      owner: task.principal ?? 'UNASSIGNED', status: task.state, priority,
      startedAt: started ?? saved?.startedAt ?? null,
      progress: live ? progressFor(task, live) : (saved?.progress && task.state !== 'COMPLETE' ? `${progressFor(task, live)} · RESTORED: ${saved.progress}` : progressFor(task, live)),
      evidence,
      result: task.state === 'COMPLETE' ? (evidence ?? 'COMPLETE — evidence missing') : task.state === 'FAILED' ? (evidence ?? task.history[task.history.length-1]?.note ?? 'FAILED') : (saved?.result && saved.result !== 'NO RESULT YET' ? saved.result : 'NO RESULT YET'),
      executor, missionId: task.missionId, live,
      blockedBy: task.dependencies.filter((d) => { const dep = input.tasks.find((t) => t.id === d); return !dep || dep.state !== 'COMPLETE' || !dep.completionEvidence; }),
      unlocks: input.tasks.filter((t) => t.dependencies.includes(task.id)).map((t) => t.id),
      updatedAt: task.updatedAt,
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
    if (task.dependencies.some((d) => { const dep = tasks.find((t) => t.id === d); return !dep || dep.state !== 'COMPLETE' || !dep.completionEvidence; })) continue;
    const principal = task.principal ?? 'unassigned';
    if (executors.has(executor) || principals.has(principal)) continue;
    if (task.dependencies.some((d) => selected.some((s) => s.id === d))) continue;
    if (selected.some((s) => s.dependencies.includes(task.id))) continue;
    selected.push(task); executors.add(executor); principals.add(principal);
    if (selected.length === 12) break;
  }
  return selected;
}

/* Slice 3 — dependency graph over existing WorkerTask.dependencies. */
export function dependencyGraph(tasks: WorkerTask[]) {
  return tasks.map((task) => ({
    id: task.id, title: task.title, status: task.state,
    blockedBy: task.dependencies.filter((d) => { const dep = tasks.find((t) => t.id === d); return !dep || dep.state !== 'COMPLETE' || !dep.completionEvidence; }),
    unlocks: tasks.filter((t) => t.dependencies.includes(task.id)).map((t) => t.id),
    ready: task.dependencies.every((d) => { const dep = tasks.find((t) => t.id === d); return dep?.state === 'COMPLETE' && !!dep.completionEvidence; }),
  }));
}
export function addTaskDependency(tasks: WorkerTask[], id: string, dependencyId: string): { tasks: WorkerTask[]; error: string | null } {
  const task = tasks.find((t) => t.id === id); const dep = tasks.find((t) => t.id === dependencyId);
  if (!task || !dep) return { tasks, error: 'Task or dependency not found.' };
  if (id === dependencyId) return { tasks, error: 'A task cannot depend on itself.' };
  if (task.dependencies.includes(dependencyId)) return { tasks, error: 'Dependency already recorded.' };
  const seen = new Set<string>(); const stack = [dependencyId];
  while (stack.length) { const cur = stack.pop()!; if (cur === id) return { tasks, error: 'Dependency would create a cycle — refused.' }; if (seen.has(cur)) continue; seen.add(cur); stack.push(...(tasks.find((t) => t.id === cur)?.dependencies ?? [])); }
  const stamp = new Date().toISOString();
  return { tasks: saveTasks(tasks.map((t) => t.id === id ? { ...t, dependencies: [...t.dependencies, dependencyId], updatedAt: stamp, history: [...t.history, { at: stamp, from: t.state, to: t.state, note: `Dependency added: blocked by ${dependencyId}.` }] } : t)), error: null };
}
/** Auto-unlock: BLOCKED dependent whose prerequisites are all
 * COMPLETE with evidence returns to WAITING (ready queue). */
export function autoUnlockDependencies(tasks: WorkerTask[]): { tasks: WorkerTask[]; unlocked: string[] } {
  let current = tasks; const unlocked: string[] = [];
  for (const task of tasks) {
    if (task.state !== 'BLOCKED' || task.dependencies.length === 0) continue;
    const ready = task.dependencies.every((d) => { const dep = current.find((t) => t.id === d); return dep?.state === 'COMPLETE' && !!dep.completionEvidence; });
    if (!ready) continue;
    const r = transitionTask(current, task.id, 'WAITING', { note: 'STAR Workbench: all prerequisites COMPLETE with evidence — auto-unlocked to WAITING.' });
    if (!r.error) { current = r.tasks; unlocked.push(task.id); }
  }
  return { tasks: current, unlocked };
}

/* Slice 4 — deterministic Supervisor Mode. Recommendations are
 * records only; reassignment is never fabricated. */
export interface SupervisorAlert { kind: 'STALLED' | 'DUPLICATE' | 'BLOCKER' | 'REDISTRIBUTE'; taskId: string; message: string; }
export function supervisorReport(input: { tasks: WorkerTask[]; kinds: RuntimeKindMap; runningIds: string[]; assignments: AssignmentMap; now?: number }): { alerts: SupervisorAlert[]; summary: string[] } {
  const now = input.now ?? Date.now(); const alerts: SupervisorAlert[] = [];
  const open = input.tasks.filter((t) => !['COMPLETE', 'FAILED', 'CANCELED'].includes(t.state));
  for (const task of open) {
    const ageMin = Math.floor((now - Date.parse(task.updatedAt)) / 60000);
    if (!input.runningIds.includes(task.id) && ['ACTIVE', 'WAITING', 'QUEUED'].includes(task.state) && ageMin >= 30)
      alerts.push({ kind: 'STALLED', taskId: task.id, message: `${task.title} stalled ${ageMin}m in ${task.state} with no live page run.` });
    const blockedBy = task.dependencies.filter((d) => { const dep = input.tasks.find((t) => t.id === d); return !dep || dep.state !== 'COMPLETE' || !dep.completionEvidence; });
    if (task.state === 'BLOCKED' || blockedBy.length)
      alerts.push({ kind: 'BLOCKER', taskId: task.id, message: `${task.title} blocked${task.blockerReason ? `: ${task.blockerReason}` : ''}${blockedBy.length ? ` · waiting on ${blockedBy.join(', ')}` : ''}.` });
  }
  const groups = new Map<string, WorkerTask[]>();
  for (const task of open) { const key = `${task.title.trim().toLowerCase()}|${input.kinds[task.id] ?? task.role}`; groups.set(key, [...(groups.get(key) ?? []), task]); }
  for (const group of groups.values()) if (group.length > 1)
    for (const dup of group.slice(1)) alerts.push({ kind: 'DUPLICATE', taskId: dup.id, message: `Duplicate assignment: ${dup.title} duplicates ${group[0].id}; pause or cancel the later copy.` });
  const busy = new Set(open.filter((t) => t.principal).map((t) => t.principal as string));
  const idle = TRIBE_PRINCIPALS.filter((p) => !busy.has(p.displayName) && input.assignments[p.id]?.currentRole);
  for (const task of open.filter((t) => !t.principal || t.state === 'BLOCKED').slice(0, 4))
    if (idle[0]) alerts.push({ kind: 'REDISTRIBUTE', taskId: task.id, message: `Recommend ${idle[0].displayName} (${input.assignments[idle[0].id]?.currentRole}) review ${task.title}; owner/STAR must record any reassignment.` });
  const summary = WORKBENCH_LANES.map((lane) => {
    const rows = open.filter((t) => laneForTask(t, input.kinds[t.id] ?? null) === lane.id);
    const blocked = rows.filter((t) => t.state === 'BLOCKED').length;
    return `${lane.label}: ${rows.length} open${blocked ? ` · ${blocked} blocked` : ''}${rows.length === 0 ? ' · ready' : ''}`;
  });
  return { alerts, summary };
}
export function pauseDuplicateAssignments(tasks: WorkerTask[], kinds: RuntimeKindMap): { tasks: WorkerTask[]; paused: string[] } {
  let current = tasks; const paused: string[] = []; const seen = new Set<string>();
  for (const task of tasks) {
    if (['COMPLETE', 'FAILED', 'CANCELED'].includes(task.state)) continue;
    const key = `${task.title.trim().toLowerCase()}|${kinds[task.id] ?? task.role}`;
    if (!seen.has(key)) { seen.add(key); continue; }
    if (['ACTIVE', 'WAITING'].includes(task.state)) {
      const r = transitionTask(current, task.id, 'PAUSED', { note: 'STAR Supervisor: duplicate assignment paused; original kept.' });
      if (!r.error) { current = r.tasks; paused.push(task.id); }
    }
  }
  return { tasks: current, paused };
}
