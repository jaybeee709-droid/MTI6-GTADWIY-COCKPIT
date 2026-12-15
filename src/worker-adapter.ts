/* Worker projection adapter (2026-12-15, alignment P0 V-7).
 *
 * ONE canonical worker store: runtime-core `mti6_workers_v1`.
 * The legacy WorkerRecord shape (worker-engine-types) is a VIEW
 * projected from RuntimeWorker here — never a second store, never
 * a second spawn authority. Bot Ops registry/console consume this
 * projection so recorded runtime workers are visible instead of
 * the previous hardcoded `workers: []`.
 *
 * Orphans are bucketed visibly, never silently filtered: a worker
 * whose parent principal is not one of the canonical 12, whose
 * parent worker is missing, or whose mission reference is empty
 * lands in `orphaned` with the reason named.
 */
import { listWorkers, workerConnection, type RuntimeWorker } from './runtime-core';
import type { WorkerRecord, WorkerStatus } from './worker-engine-types';
import { TRIBE_PRINCIPALS } from './worlds-data';
import { resolvePrincipalAlias } from './principal-aliases';

const CANONICAL_PARENT_IDS = new Set(
  TRIBE_PRINCIPALS.map((t) => t.id),
);

function statusFor(w: RuntimeWorker, now: number): WorkerStatus {
  if (w.lifecycle === 'ARCHIVED') return 'COMPLETE';
  return (workerConnection(w, now) === 'CONNECTED'
    ? 'ACTIVE'
    : 'SPAWNED') as WorkerStatus;
}

export function runtimeWorkerToRecord(w: RuntimeWorker, now = Date.now()): WorkerRecord {
  const tools = w.toolGrants.filter((g) => g.revokedAt === null).map((g) => g.toolId);
  return {
    workerId: w.workerId,
    canonicalName: w.canonicalName,
    nameProvenance: null,
    approvalState: 'UNKNOWN',
    parentPrincipalId: w.parentPrincipalId,
    parentTribeId: w.parentPrincipalId,
    origin: 'runtime-core:mti6_workers_v1',
    currentRole: w.archiveOnly ? 'Archive-only (recorded procedures)' : 'Runtime worker',
    currentTaskId: w.missionId || null,
    currentTask: w.missionId || null,
    modelAssignment: null,
    model: null,
    toolAssignments: tools,
    tools,
    permissionProfile: w.permissions,
    permissions: w.permissions,
    autonomyLevel: w.autonomyLevel,
    status: statusFor(w, now),
    health: workerConnection(w, now) === 'CONNECTED' ? 'HEALTHY' : 'UNKNOWN',
    createdAt: w.createdAt,
    updatedAt: w.updatedAt,
    lastHeartbeat: w.lastHeartbeatAt,
    lastHeartbeatAt: w.lastHeartbeatAt,
    lastHeartbeatNote: null,
    warnings: [],
    errors: [],
    history: w.history.map((h) => ({ at: h.at, from: null, to: w.lifecycle, note: `${h.actor}: ${h.note}` })),
  } as WorkerRecord;
}

export interface WorkerProjection {
  records: WorkerRecord[];
  /** Visible orphan bucket — never filtered away. */
  orphaned: { workerId: string; canonicalName: string; reason: string }[];
}

export function projectWorkers(workers: RuntimeWorker[], now = Date.now()): WorkerProjection {
  const ids = new Set(workers.map((w) => w.workerId));
  const orphaned: WorkerProjection['orphaned'] = [];
  for (const w of workers) {
    const parent = resolvePrincipalAlias(w.parentPrincipalId);
    if (!CANONICAL_PARENT_IDS.has(parent)) {
      orphaned.push({ workerId: w.workerId, canonicalName: w.canonicalName, reason: `parent principal ${w.parentPrincipalId} is not one of the canonical 12` });
    } else if (w.parentWorkerId && !ids.has(w.parentWorkerId)) {
      orphaned.push({ workerId: w.workerId, canonicalName: w.canonicalName, reason: `parent worker ${w.parentWorkerId} missing from registry` });
    } else if (!w.missionId) {
      orphaned.push({ workerId: w.workerId, canonicalName: w.canonicalName, reason: 'no mission reference recorded' });
    }
  }
  return { records: workers.map((w) => runtimeWorkerToRecord(w, now)), orphaned };
}

/** Live projection from the canonical store (empty until a real
 *  worker is spawned through the governed runtime). */
export function loadWorkerProjection(now = Date.now()): WorkerProjection {
  return projectWorkers(listWorkers(), now);
}
