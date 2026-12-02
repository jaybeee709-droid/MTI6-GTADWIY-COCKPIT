/**
 * Worker Engine — in-memory stores (WF-1C Cut 3).
 *
 * Port of js/worker-engine.js lines 436–445 (in-memory stores).
 * Records only; NOTHING is persisted.
 *
 * Owner decision (b), Cut 0: worker records stay IN-MEMORY as now.
 * No storage key is invented, no localStorage / IndexedDB call
 * lives here (or anywhere in this cut). If persistence is ever
 * wanted, the owner picks the key first — never invented by a
 * worker — and it lives here, behind that key.
 *
 * Module-level state — precedent exists: src/worker-runtime-core.ts
 * holds module-level EXECUTORS (and lastParallelDecision) the same
 * way.
 *
 * NOTE FOR CUT 6 (resetEngine / clearAuditLog): js reassigns the
 * store bindings (`workers = []; auditLog = [];`). These arrays are
 * exported as const bindings, so an importer cannot reassign them;
 * Cut 6 must clear them in place (`workers.length = 0` /
 * `auditLog.length = 0`), which is observably identical — no
 * caller ever receives the raw arrays (getAuditLog returns copies,
 * listWorkers returns clones). Do not export a second copy of the
 * stores to work around this.
 */

import { AUDIT_MAX } from './worker-engine-vocab';
import type { AuditEntry, WorkerRecord } from './worker-engine-types';

/** Worker records, in insertion order. Spawn-bounded to MAX_WORKERS (Cut 6). */
export const workers: WorkerRecord[] = [];

/** Audit entries, newest first (appendAudit unshifts). Bounded to AUDIT_MAX. */
export const auditLog: AuditEntry[] = [];

/**
 * Prepend one audit entry, dropping the oldest entries past
 * AUDIT_MAX (200). Mirrors js appendAudit exactly.
 */
export function appendAudit(entry: AuditEntry): void {
  auditLog.unshift(entry);
  if (auditLog.length > AUDIT_MAX) auditLog.length = AUDIT_MAX;
}
