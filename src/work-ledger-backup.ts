/**
 * MTI6 — Work Ledger backup export + rehearsed restore (W4 / F4,
 * MAP §8).
 *
 * WHAT IS BACKED UP (§8.1): all Work Items (current state + full
 * append-only history rows); the id-mapping table (old localStorage
 * id → new workId) and every importedRecord artifact; the audit
 * chain head; the Resource State snapshots the items join against
 * (or at least the snapshot the backup's items reference); and the
 * configuration (review-window table, fallback-order table,
 * state-transition allowlist version, schema version).
 *
 * WHAT IS NEVER BACKED UP: credentials, token values, signing-key
 * material (none exists in the Ledger — MAP §2.9), and any
 * secret-shaped record (refused, never stored). The export validator
 * below refuses an export containing a secret-shaped value.
 *
 * CADENCE (§8.2): daily export; milestone export on every Gate and
 * every Daniel authorization touching the Ledger; pre-migration
 * snapshot immediately before each migration phase. The Durable
 * Object's own durability is platform durability, not a backup — it
 * does not replace these exports.
 *
 * REHEARSAL (§8.3): a restore rehearsal at least once per migration
 * phase and at least quarterly thereafter. A backup that has never
 * been restored is a hope, not a backup. The rehearsal restores
 * into an ISOLATED store — never over the live Ledger — and verifies
 * the chain, the id-mapping table, and a sample round-trip
 * (including one per status, one BLOCKED with its blocker, one
 * COMPLETE with its evidence), including version and history row
 * counts. The rehearsal is recorded as a Ledger artifact with its
 * result.
 *
 * RTO (proposed, O-W4-9 — Daniel to confirm): one working session
 * from declaration to a restored, verified Ledger available through
 * the Control Plane (read path first, write path after chain
 * verification). RPO: one day for the export tier; zero for the
 * Durable Object's own durability.
 *
 * WHAT A RESTORE NEVER DOES: it never rewrites history, never drops
 * a history row, never re-mints a workId, and never deletes a Work
 * Item that the live Ledger has and the backup lacks — a restore
 * that would delete live work is refused and escalated to Daniel.
 */

import { WORK_LEDGER_SCHEMA_VERSION, WorkLedgerStore, MemoryLedgerStorage } from './work-ledger-store';
import {
  REVIEW_WINDOW_SESSIONS,
  ROUTING_FALLBACK_ORDER,
  findSecretShapedValue,
  validateWorkItem,
  verifyLedgerChain,
  type WorkItem,
  type WorkStatus,
} from './work-ledger';

export const WORK_LEDGER_EXPORT_KIND = 'mti6-work-ledger-export';
export const WORK_LEDGER_EXPORT_VERSION = 1;

/** One row of the id-mapping table (old localStorage id → new
 *  workId). Empty in Phase 1 — the table is populated at Phase 2
 *  import, and is itself a Ledger artifact, preserved forever. */
export interface WorkLedgerIdMapping {
  oldStore: string;
  oldId: string;
  workId: string;
  importedAt: number;
}

export interface WorkLedgerExport {
  kind: typeof WORK_LEDGER_EXPORT_KIND;
  exportVersion: number;
  schemaVersion: number;
  /** daily | milestone | pre-migration */
  cadence: 'daily' | 'milestone' | 'pre-migration';
  exportedAt: number;
  exportedBy: string;
  /** What decision produced this snapshot (Gate, authorization, or
   *  schedule). Milestone and pre-migration exports name it. */
  reason: string;
  items: WorkItem[];
  idMapping: WorkLedgerIdMapping[];
  /** The chain head at export time: the latest history row hash per
   *  item, so a restore can prove the chain head matches. */
  chainHead: { workId: string; hash: string; chainPosition: number }[];
  /** Configuration the data was written under. */
  config: {
    reviewWindowSessions: Record<string, number>;
    routingFallbackOrder: readonly string[];
    transitionAllowlistVersion: number;
  };
  counts: {
    items: number;
    historyRows: number;
    byStatus: Partial<Record<WorkStatus, number>>;
  };
}

/** Build an export document from a store. Pure apart from the
 *  store reads. The export never contains secrets: the validator
 *  refuses any secret-shaped value before the document is returned. */
export async function exportLedger(
  store: WorkLedgerStore,
  opts: {
    cadence: WorkLedgerExport['cadence'];
    exportedBy: string;
    reason: string;
    idMapping?: WorkLedgerIdMapping[];
    nowMs?: number;
  },
): Promise<WorkLedgerExport> {
  const items = await store.listAll();
  const nowMs = opts.nowMs ?? Date.now();
  const byStatus: Partial<Record<WorkStatus, number>> = {};
  let historyRows = 0;
  const chainHead: WorkLedgerExport['chainHead'] = [];
  for (const item of items) {
    byStatus[item.status] = (byStatus[item.status] ?? 0) + 1;
    historyRows += item.history.length;
    const last = item.history[item.history.length - 1];
    if (last) {
      chainHead.push({ workId: item.workId, hash: last.hash, chainPosition: last.seq });
    }
  }
  const doc: WorkLedgerExport = {
    kind: WORK_LEDGER_EXPORT_KIND,
    exportVersion: WORK_LEDGER_EXPORT_VERSION,
    schemaVersion: WORK_LEDGER_SCHEMA_VERSION,
    cadence: opts.cadence,
    exportedAt: nowMs,
    exportedBy: opts.exportedBy,
    reason: opts.reason,
    items,
    idMapping: opts.idMapping ?? [],
    chainHead,
    config: {
      reviewWindowSessions: { ...REVIEW_WINDOW_SESSIONS },
      routingFallbackOrder: [...ROUTING_FALLBACK_ORDER],
      transitionAllowlistVersion: 1,
    },
    counts: { items: items.length, historyRows, byStatus },
  };
  const check = validateLedgerExport(doc);
  if (!check.ok) {
    throw new Error(`Export refused: ${check.errors.join(' ')}`);
  }
  return doc;
}

export interface ExportValidation {
  ok: boolean;
  errors: string[];
}

/** Validate an export document before it is stored or restored:
 *  kind/version, every item against the §2 schema, the id-mapping
 *  table resolves, the chain head matches the items, counts match,
 *  and no secret-shaped value anywhere. */
export function validateLedgerExport(doc: unknown): ExportValidation {
  const errors: string[] = [];
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) {
    return { ok: false, errors: ['Export must be an object.'] };
  }
  const exp = doc as Partial<WorkLedgerExport>;
  if (exp.kind !== WORK_LEDGER_EXPORT_KIND) {
    errors.push(`Export kind must be ${WORK_LEDGER_EXPORT_KIND}.`);
  }
  if (exp.exportVersion !== WORK_LEDGER_EXPORT_VERSION) {
    errors.push(`Export version must be ${WORK_LEDGER_EXPORT_VERSION}.`);
  }
  if (exp.schemaVersion !== WORK_LEDGER_SCHEMA_VERSION) {
    errors.push(`Schema version must be ${WORK_LEDGER_SCHEMA_VERSION}.`);
  }
  if (!Array.isArray(exp.items)) {
    errors.push('Export items must be an array.');
    return { ok: false, errors };
  }
  const seen = new Set<string>();
  for (const item of exp.items) {
    const check = validateWorkItem(item);
    if (!check.ok) {
      errors.push(`Item ${String((item as WorkItem)?.workId ?? '?')}: ${check.errors.join(' ')}`);
    }
    if (seen.has(item.workId)) {
      errors.push(`Duplicate workId in export: ${item.workId}.`);
    }
    seen.add(item.workId);
  }
  if (Array.isArray(exp.idMapping)) {
    for (const row of exp.idMapping) {
      if (!seen.has(row.workId)) {
        errors.push(`Id-mapping row for ${row.workId} names a workId with no exported item.`);
      }
    }
  }
  if (Array.isArray(exp.chainHead)) {
    for (const head of exp.chainHead) {
      const item = exp.items.find((i) => i.workId === head.workId);
      if (!item) {
        errors.push(`Chain head for ${head.workId} names a workId with no exported item.`);
        continue;
      }
      const last = item.history[item.history.length - 1];
      if (!last || last.hash !== head.hash || last.seq !== head.chainPosition) {
        errors.push(`Chain head for ${head.workId} does not match the item's latest history row.`);
      }
    }
  }
  if (exp.counts) {
    if (exp.counts.items !== exp.items.length) {
      errors.push(`Counts mismatch: counts.items is ${exp.counts.items} but ${exp.items.length} items are present.`);
    }
    const rows = exp.items.reduce((n, i) => n + i.history.length, 0);
    if (exp.counts.historyRows !== rows) {
      errors.push(`Counts mismatch: counts.historyRows is ${exp.counts.historyRows} but ${rows} history rows are present.`);
    }
  }
  const secretPath = findSecretShapedValue(doc);
  if (secretPath) {
    errors.push(`Secret-shaped value refused in export at ${secretPath}.`);
  }
  return { ok: errors.length === 0, errors };
}

/* ------------------------------------------------------------------ */
/* Restore rehearsal — into an isolated store, never over live.       */
/* ------------------------------------------------------------------ */

export interface RestoreRehearsalReport {
  ok: boolean;
  restoredItems: number;
  restoredHistoryRows: number;
  chainStatus: string;
  chainDetail: string;
  mappingResolved: number;
  mappingUnresolved: string[];
  sampleChecks: { name: string; ok: boolean; detail: string }[];
  errors: string[];
  /** A restore that would delete live work is refused, not run. */
  liveWorkAtRisk: string[];
}

/** Rehearse a restore of `doc` into a fresh isolated store and
 *  verify it, per MAP §8.3. `liveWorkIds` are the workIds the live
 *  Ledger holds: any live id missing from the backup is listed in
 *  `liveWorkAtRisk` and the rehearsal reports it — a real restore
 *  with live work at risk is refused and escalated to Daniel. */
export async function rehearseRestore(
  doc: WorkLedgerExport,
  liveWorkIds: string[] = [],
): Promise<RestoreRehearsalReport> {
  const errors: string[] = [];
  const sampleChecks: RestoreRehearsalReport['sampleChecks'] = [];
  const validation = validateLedgerExport(doc);
  if (!validation.ok) {
    return {
      ok: false,
      restoredItems: 0,
      restoredHistoryRows: 0,
      chainStatus: 'NOT_RUN',
      chainDetail: 'Export validation failed; the restore was not attempted.',
      mappingResolved: 0,
      mappingUnresolved: [],
      sampleChecks,
      errors: validation.errors,
      liveWorkAtRisk: [],
    };
  }
  const liveWorkAtRisk = liveWorkIds.filter((id) => !doc.items.some((i) => i.workId === id));
  const isolated = new WorkLedgerStore(new MemoryLedgerStorage());
  // Restore is a direct snapshot load into the isolated store, not
  // a re-create through the write path: a restore never re-mints a
  // workId, never rewrites history, and never bumps a version.
  const restoredHistoryRows = await isolated.loadSnapshot(doc.items);
  const restored = await isolated.listAll();
  const chain = await verifyLedgerChain(restored);
  sampleChecks.push({
    name: 'chain-verifies',
    ok: chain.status === 'LEGACY' || chain.status === 'VALID',
    detail: chain.detail,
  });
  if (chain.status === 'TAMPERED') {
    errors.push(`Chain verification failed on the restored Ledger: ${chain.detail}`);
  }
  const mappingResolved = doc.idMapping.filter((row) =>
    restored.some((i) => i.workId === row.workId),
  ).length;
  const mappingUnresolved = doc.idMapping
    .filter((row) => !restored.some((i) => i.workId === row.workId))
    .map((row) => `${row.oldStore}:${row.oldId} → ${row.workId}`);
  if (mappingUnresolved.length > 0) {
    errors.push(`Id-mapping table does not resolve: ${mappingUnresolved.join('; ')}`);
  }
  sampleChecks.push({
    name: 'id-mapping-resolves',
    ok: mappingUnresolved.length === 0,
    detail: `${mappingResolved} mapping rows resolve; ${mappingUnresolved.length} unresolved.`,
  });
  // Sample round-trip: one per status present, one BLOCKED with its
  // blocker, one COMPLETE with its evidence — version and history
  // row counts must match exactly.
  const byStatus = new Map<WorkStatus, WorkItem>();
  for (const item of restored) {
    if (!byStatus.has(item.status)) byStatus.set(item.status, item);
  }
  for (const [status, item] of byStatus) {
    const original = doc.items.find((i) => i.workId === item.workId) as WorkItem;
    const ok =
      item.version === original.version && item.history.length === original.history.length;
    sampleChecks.push({
      name: `round-trip:${status}`,
      ok,
      detail: ok
        ? `${item.workId} version ${item.version}, ${item.history.length} history rows — exact.`
        : `${item.workId} version ${item.version} vs ${original.version}, history ${item.history.length} vs ${original.history.length}.`,
    });
    if (!ok) errors.push(`Round-trip mismatch on ${item.workId} (${status}).`);
  }
  const blocked = restored.find((i) => i.status === 'BLOCKED');
  if (blocked) {
    const ok = blocked.blocker !== null && blocked.blocker.blockerReason.length > 0;
    sampleChecks.push({
      name: 'round-trip:BLOCKED-blocker',
      ok,
      detail: ok ? `BLOCKED ${blocked.workId} keeps its blocker.` : `BLOCKED ${blocked.workId} lost its blocker.`,
    });
    if (!ok) errors.push(`BLOCKED sample ${blocked.workId} lost its blocker on restore.`);
  }
  const complete = restored.find((i) => i.status === 'COMPLETE');
  if (complete) {
    const ok = complete.completionEvidence !== null;
    sampleChecks.push({
      name: 'round-trip:COMPLETE-evidence',
      ok,
      detail: ok ? `COMPLETE ${complete.workId} keeps its completion evidence.` : `COMPLETE ${complete.workId} lost its completion evidence.`,
    });
    if (!ok) errors.push(`COMPLETE sample ${complete.workId} lost its completion evidence on restore.`);
  }
  if (liveWorkAtRisk.length > 0) {
    errors.push(
      `Restore would strand live work (${liveWorkAtRisk.length} live workIds absent from this backup) — a real restore is REFUSED and escalated to Daniel.`,
    );
  }
  return {
    ok: errors.length === 0,
    restoredItems: restored.length,
    restoredHistoryRows,
    chainStatus: chain.status,
    chainDetail: chain.detail,
    mappingResolved,
    mappingUnresolved,
    sampleChecks,
    errors,
    liveWorkAtRisk,
  };
}
