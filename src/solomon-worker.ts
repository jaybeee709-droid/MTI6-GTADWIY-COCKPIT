/**
 * Solomon — first governed worker (Lane 13, 2026-12-15).
 * Under JUDAH, MANUAL, deterministic, archive-only, fail-closed.
 * No AI prose, no execution (CAN_EXECUTE stays false), no tool
 * grants, maxWorkers 0. Ships unspawned: a record exists only
 * after owner-approved spawn with a real first mission (C5).
 * WORKERS ACTIVE counts fresh heartbeat only (runtime-core).
 */
import {
  FIRST_WORKER_SPEC, botDNA, getWorker, listWorkers, recordHeartbeat,
  spawnWorker, workerConnection, workersActive, type RuntimeWorker,
} from './runtime-core';
import { recordAuditEvent } from './audit-trail';
import type { Permission } from './permissions';

export const SOLOMON_ARCHIVE_KEY = 'mti6_solomon_archive_v1';
export const SOLOMON_ID = 'worker-solomon';

export interface SolomonStatus {
  spawned: boolean;
  worker: RuntimeWorker | null;
  connection: 'CONNECTED' | 'NOT_CONNECTED';
  workersActive: number;
  dna: ReturnType<typeof botDNA> | null;
  line: string;
}

export function solomonStatus(now = Date.now()): SolomonStatus {
  const worker = getWorker(SOLOMON_ID);
  const active = workersActive(now).count;
  if (!worker) {
    return {
      spawned: false, worker: null, connection: 'NOT_CONNECTED', workersActive: active, dna: null,
      line: 'Solomon NOT SPAWNED — spec recorded under JUDAH; spawn needs owner approval + a real first mission. WORKERS ACTIVE counts fresh heartbeat only.',
    };
  }
  const connection = workerConnection(worker, now);
  return {
    spawned: true, worker, connection, workersActive: active, dna: botDNA(worker),
    line: `Solomon under JUDAH · MANUAL · deterministic · archive-only · ${connection}${worker.lastHeartbeatAt ? ` · last heartbeat ${new Date(worker.lastHeartbeatAt).toISOString()}` : ' · no heartbeat evidence'}`,
  };
}

export function spawnSolomon(input: {
  missionId: string;
  ownerApproved: boolean;
  parentPermissions: Permission[];
  now?: number;
}): { ok: boolean; error: string | null; worker: RuntimeWorker | null } {
  if (!input.ownerApproved) return { ok: false, error: 'Spawn refused: owner approval required (PREPARED is not approval).', worker: null };
  if (getWorker(SOLOMON_ID)) return { ok: false, error: 'Spawn refused: Solomon already recorded — one worker, no duplicate.', worker: null };
  const r = spawnWorker({
    canonicalName: FIRST_WORKER_SPEC.canonicalName,
    parentPrincipalId: FIRST_WORKER_SPEC.parentPrincipalId,
    missionId: input.missionId,
    parentPermissions: input.parentPermissions,
    permissions: [...FIRST_WORKER_SPEC.permissions],
    autonomyLevel: 'MANUAL', deterministic: true, archiveOnly: true, maxWorkers: 0,
    actor: 'owner', now: input.now,
  });
  if (!r.ok || !r.value) return { ok: false, error: r.error, worker: null };
  recordAuditEvent({
    actor: { kind: 'owner' },
    target: { kind: 'worker', workerId: r.value.workerId, parentPrincipalId: 'tribe-judah' },
    action: 'WORKER_SPAWNED',
    inputs: { missionId: input.missionId, autonomyLevel: 'MANUAL', archiveOnly: true, deterministic: true, maxWorkers: 0 },
    outputs: { workerId: r.value.workerId },
    result: 'SUCCESS', reason: 'First governed worker Solomon spawned under JUDAH, owner-approved.',
    approval: null, gateType: 'Approval',
  });
  return { ok: true, error: null, worker: r.value };
}

/* Deterministic archive manifest: canonical JSON + FNV-1a.
   Same recorded inputs → byte-identical manifest. No prose. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value as Record<string, unknown>).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson((value as Record<string, unknown>)[k])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

export function manifestHash(payload: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < payload.length; i += 1) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export interface ArchiveBundle {
  bundleId: string;
  runAt: string;
  missionIds: string[];
  auditRecordIds: string[];
  recordCount: number;
  manifestHash: string;
}

function readIds(key: string, field: string): string[] {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, unknown> | unknown[];
    const arr = Array.isArray(parsed) ? parsed : (parsed[field] as unknown[]);
    if (!Array.isArray(arr)) return [];
    return arr
      .map((r) => (r as { id?: string; recordId?: string })?.id ?? (r as { recordId?: string })?.recordId)
      .filter((x): x is string => typeof x === 'string')
      .sort();
  } catch { return []; }
}

export function listArchiveBundles(): ArchiveBundle[] {
  try {
    const raw = globalThis.localStorage?.getItem(SOLOMON_ARCHIVE_KEY);
    const parsed = raw ? (JSON.parse(raw) as { bundles?: ArchiveBundle[] }) : null;
    return Array.isArray(parsed?.bundles) ? parsed.bundles : [];
  } catch { return []; }
}

/** MANUAL archive run. Fail-closed; heartbeat evidence at run;
    copies record ids into a manifest bundle, deletes nothing,
    executes nothing. Denials audited, never silent. */
export function runSolomonArchive(input: { ownerApproved: boolean; now?: number }): {
  ok: boolean; error: string | null; bundle: ArchiveBundle | null;
} {
  const now = input.now ?? Date.now();
  const denyRun = (error: string) => {
    recordAuditEvent({
      actor: { kind: 'worker', workerId: SOLOMON_ID, parentPrincipalId: 'tribe-judah' },
      target: { kind: 'workforce', component: 'solomon-archive' },
      action: 'WORKFORCE_REGISTRY_CHANGE',
      inputs: {}, outputs: {}, result: 'DENIED', reason: error,
      approval: null, gateType: 'Approval',
    });
    return { ok: false, error, bundle: null };
  };
  const worker = getWorker(SOLOMON_ID);
  if (!worker) return denyRun('Archive run refused: Solomon not spawned.');
  if (worker.lifecycle === 'ARCHIVED') return denyRun('Archive run refused: Solomon archived (terminal).');
  if (!input.ownerApproved) return denyRun('Archive run refused: MANUAL worker — owner trigger required.');
  if (worker.autonomyLevel !== 'MANUAL' || !worker.deterministic || !worker.archiveOnly) {
    return denyRun('Archive run refused: worker DNA drifted from MANUAL/deterministic/archive-only.');
  }
  if (worker.maxWorkers !== 0) return denyRun('Archive run refused: maxWorkers ceiling drifted from 0.');
  if (worker.toolGrants.some((g) => g.revokedAt === null)) {
    return denyRun('Archive run refused: tool grants present — archive-only means none.');
  }
  const beat = recordHeartbeat(SOLOMON_ID, now);
  if (!beat.ok) return denyRun(beat.error ?? 'Heartbeat refused.');
  const missionIds = readIds('mti6_missions_v1', 'missions');
  const auditRecordIds = readIds('mti6_audit_trail_v1', 'events');
  const payload = canonicalJson({ workerId: SOLOMON_ID, missionIds, auditRecordIds });
  const hash = manifestHash(payload);
  const bundle: ArchiveBundle = {
    bundleId: `solomon-archive-${hash}`,
    runAt: new Date(now).toISOString(),
    missionIds, auditRecordIds,
    recordCount: missionIds.length + auditRecordIds.length,
    manifestHash: hash,
  };
  const bundles = listArchiveBundles().filter((b) => b.bundleId !== bundle.bundleId);
  bundles.push(bundle);
  globalThis.localStorage?.setItem(SOLOMON_ARCHIVE_KEY, JSON.stringify({ version: 1, bundles: bundles.slice(-50) }));
  recordAuditEvent({
    actor: { kind: 'worker', workerId: SOLOMON_ID, parentPrincipalId: 'tribe-judah' },
    target: { kind: 'workforce', component: 'solomon-archive' },
    action: 'WORKFORCE_REGISTRY_CHANGE',
    inputs: { missionCount: missionIds.length, auditCount: auditRecordIds.length },
    outputs: { bundleId: bundle.bundleId, manifestHash: hash, recordCount: bundle.recordCount },
    result: 'SUCCESS', reason: 'Deterministic archive manifest recorded. Nothing deleted, nothing executed.',
    approval: null, gateType: 'Approval',
  });
  return { ok: true, error: null, bundle };
}

export { listWorkers };
