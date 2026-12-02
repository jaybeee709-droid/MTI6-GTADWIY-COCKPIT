/**
 * Worker Engine — operations (WF-1C Cut 6, split point).
 *
 * Split out of src/worker-engine-core.ts under the named split
 * point (plan §1): core passed 600 lines during Cut 6, so
 * heartbeat + warnings/errors + tools + summary moved here
 * BEFORE proceeding. The 600-line bound follows the
 * worker-runtime-core.ts precedent (611 lines).
 *
 * Port of js/worker-engine.js lines 888–1010, 1011–1046,
 * 1066–1092 (frozen reference — the js file stays in place,
 * untouched): recordHeartbeat / heartbeatAgeMs / isStale,
 * recordWarning / recordError, toolAvailability, summary.
 *
 * Behavior-verbatim from js:
 *   - A heartbeat is a record-keeping signal only — it never
 *     makes a worker live. isStale is true when a worker has no
 *     heartbeat at all, or its last heartbeat is older than
 *     HEARTBEAT_STALE_MS (60000). A stale worker is STALE, never
 *     assumed active. Unknown worker ids are stale (nothing is
 *     known).
 *   - recordWarning / recordError are append-only, bounded to
 *     50 entries each (oldest dropped past the bound). These
 *     lists are evidence, not live state.
 *   - toolAvailability imports getTool from ./tool-router and
 *     reads tool.enabled === true and tool.availability exactly
 *     as js does. With the registry empty (the honest current
 *     state — no tool is ever registered anywhere), getTool
 *     returns null and every tool reports UNAVAILABLE, exactly
 *     as js does today. The try/catch around getTool is carried
 *     over verbatim from js.
 *   - summary reports liveCount: 0 separately from recordsCount,
 *     always; byStatus counts every WORKER_STATES key.
 *
 * Imports: findWorker is the shared private lookup exported by
 * ./worker-engine-core (NOT part of the public API; the Cut 7
 * barrel must NOT re-export it). Stores come from
 * ./worker-engine-state (in-memory only, owner decision (b)).
 * No UI wiring, no call sites, no execution capability, no
 * localStorage / IndexedDB, no secrets.
 */

import { getTool } from './tool-router';
import { HEARTBEAT_STALE_MS, MAX_ERRORS, MAX_WARNINGS, WORKER_STATES } from './worker-engine-vocab';
import { cloneWorker, isNonEmptyString, nowIso } from './worker-engine-helpers';
import { auditLog, workers } from './worker-engine-state';
import type { ToolAvailabilityResult, WorkerRecord } from './worker-engine-types';
import { findWorker } from './worker-engine-core';

// ---- Heartbeat ----------------------------------------------------------

// Records a heartbeat: lastHeartbeatAt (ms) and an optional note.
// `at` may be a millisecond timestamp or an ISO string; anything else
// is rejected. A heartbeat is a record-keeping signal only — it never
// makes a worker live.
export function recordHeartbeat(
  workerId: string,
  input?: { at?: number | string | null; note?: string } | null,
): WorkerRecord {
  if (typeof workerId !== 'string') {
    throw new Error('recordHeartbeat requires a worker id.');
  }
  const worker = findWorker(workerId);
  if (!worker) {
    throw new Error('No worker with id ' + workerId + '.');
  }
  const data = input && typeof input === 'object' ? input : {};
  let atMs: number;
  if (typeof data.at === 'number' && isFinite(data.at)) {
    atMs = data.at;
  } else if (typeof data.at === 'string' && data.at) {
    const parsed = Date.parse(data.at);
    if (isNaN(parsed)) {
      throw new Error('recordHeartbeat requires at as a millisecond timestamp or an ISO date string.');
    }
    atMs = parsed;
  } else if (data.at === undefined || data.at === null) {
    atMs = Date.now();
  } else {
    throw new Error('recordHeartbeat requires at as a millisecond timestamp or an ISO date string.');
  }
  worker.lastHeartbeat = atMs;
  worker.lastHeartbeatAt = atMs;
  worker.lastHeartbeatNote = typeof data.note === 'string' ? data.note : null;
  worker.updatedAt = nowIso();
  worker.history.push({
    at: worker.updatedAt,
    from: worker.status,
    to: worker.status,
    note: 'Heartbeat recorded' + (worker.lastHeartbeatNote ? ': ' + worker.lastHeartbeatNote : '.'),
  });
  return cloneWorker(worker) as WorkerRecord;
}

// Milliseconds since the last heartbeat, or null when no heartbeat
// was ever recorded. `nowMs` defaults to Date.now().
export function heartbeatAgeMs(workerId: string, nowMs?: number): number | null {
  const worker = findWorker(workerId);
  if (!worker) return null;
  if (typeof worker.lastHeartbeatAt !== 'number') return null;
  const now = typeof nowMs === 'number' && isFinite(nowMs) ? nowMs : Date.now();
  return now - worker.lastHeartbeatAt;
}

// True when the worker has no heartbeat at all, or its last heartbeat
// is older than HEARTBEAT_STALE_MS. A stale worker is STALE, never
// assumed active. Unknown worker ids are stale (nothing is known).
export function isStale(workerId: string, nowMs?: number): boolean {
  const age = heartbeatAgeMs(workerId, nowMs);
  if (age === null) return true;
  return age > HEARTBEAT_STALE_MS;
}

// ---- Warnings / errors (append-only, bounded) ---------------------------

// Appends one {at, message} entry to a worker's warnings or errors
// list, dropping the oldest entries past the bound. These lists are
// evidence, not live state: appending never changes the worker's
// identity, role, or status. Throws on an unknown worker or an empty
// message; nothing is written.
function appendBounded(
  list: Array<string | { at?: string; message: string }>,
  entry: { at: string; message: string },
  max: number,
): void {
  list.push(entry);
  if (list.length > max) list.splice(0, list.length - max);
}

export function recordWarning(workerId: string, message: string): WorkerRecord {
  const worker = findWorker(workerId);
  if (!worker) {
    throw new Error('No worker with id ' + workerId + '.');
  }
  if (!isNonEmptyString(message)) {
    throw new Error('recordWarning requires a non-empty message string.');
  }
  if (!Array.isArray(worker.warnings)) worker.warnings = [];
  appendBounded(worker.warnings, { at: nowIso(), message: message.trim() }, MAX_WARNINGS);
  worker.updatedAt = nowIso();
  return cloneWorker(worker) as WorkerRecord;
}

export function recordError(workerId: string, message: string): WorkerRecord {
  const worker = findWorker(workerId);
  if (!worker) {
    throw new Error('No worker with id ' + workerId + '.');
  }
  if (!isNonEmptyString(message)) {
    throw new Error('recordError requires a non-empty message string.');
  }
  if (!Array.isArray(worker.errors)) worker.errors = [];
  appendBounded(worker.errors, { at: nowIso(), message: message.trim() }, MAX_ERRORS);
  worker.updatedAt = nowIso();
  return cloneWorker(worker) as WorkerRecord;
}

// ---- Tools (governed, never granted here) -------------------------------

// Per-tool availability for a worker. Every tool is UNAVAILABLE until
// granted via ToolRouter: when ToolRouter is loaded, its grant state
// is reported; otherwise every tool reports UNAVAILABLE. This module
// grants nothing and executes nothing.
//
// In src the router is imported, never guarded: getTool comes from
// ./tool-router and the registry starts empty (no tool is ever
// registered anywhere), so getTool returns null and every tool
// reports UNAVAILABLE — exactly as js does today. The try/catch
// around getTool is carried over verbatim from js.
export function toolAvailability(workerId: string): ToolAvailabilityResult[] {
  const worker = findWorker(workerId);
  if (!worker) return [];
  return worker.tools.map((toolId) => {
    let availability = 'UNAVAILABLE';
    let granted = false;
    try {
      const tool = getTool(toolId);
      if (tool) {
        granted = tool.enabled === true;
        if (typeof tool.availability === 'string' && tool.availability) {
          availability = tool.availability;
        } else if (granted) {
          availability = 'AVAILABLE';
        }
      }
    } catch {
      // js swallows getTool failures the same way: the tool stays
      // UNAVAILABLE rather than failing the whole lookup.
    }
    return { toolId: toolId, availability: availability, granted: granted };
  });
}

// ---- Summary (honest counts) --------------------------------------------

// recordsCount is the count of worker RECORDS. liveCount is always 0:
// no worker runtime is connected, so no record is live, whatever its
// status says. staleCount counts records whose heartbeat is stale.
export function summary(): {
  recordsCount: number;
  liveCount: number;
  liveState: string;
  byStatus: Record<string, number>;
  staleCount: number;
  auditEntries: number;
  note: string;
} {
  const byStatus: Record<string, number> = {};
  for (let i = 0; i < WORKER_STATES.length; i++) byStatus[WORKER_STATES[i]] = 0;
  let stale = 0;
  for (let i = 0; i < workers.length; i++) {
    if (Object.prototype.hasOwnProperty.call(byStatus, workers[i].status)) {
      byStatus[workers[i].status] += 1;
    }
    if (isStale(workers[i].workerId)) stale += 1;
  }
  return {
    recordsCount: workers.length,
    liveCount: 0,
    liveState: 'NOT_CONNECTED',
    byStatus: byStatus,
    staleCount: stale,
    auditEntries: auditLog.length,
    note: 'WorkerEngine tracks records only. No worker runtime is connected — no worker is live.',
  };
}
