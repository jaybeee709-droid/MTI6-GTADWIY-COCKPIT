/**
 * Bot Ops depth — departments board, worker-adapter orphan bucket,
 * heartbeat board (Overnight Lane 37, 2026-12-15).
 *
 * Alignment Fix 15: orphan surfaces (unknown parent, missionless,
 * dangling mission, unregistered server workers) are bucketed and
 * named — never silently filtered. Departments/divisions are
 * attributes of Tribe/worker rows, never principals: they hold no
 * seat, no permissions, and never increment the canonical roster
 * 20 = 1 STAR + 12 Tribes + 7 Angels.
 *
 * Honesty law:
 * - WORKERS ACTIVE counts fresh heartbeat evidence only (<=60s).
 *   Stale, never-beaten, archived, and future-dated (clock skew)
 *   beats are never ACTIVE.
 * - Department assignment is NOT RECORDED on runtime workers today
 *   (BotDNA.department is a derived extra, default null, nothing
 *   persists it) — the board says UNKNOWN, never a faked 0-filled
 *   assignment, and registered divisions are distinguished from
 *   recorded/active ones.
 * - Every count is scoped to the store it was derived from
 *   (mti6_workers_v1). UNKNOWN stays UNKNOWN, never 0.
 * - Colour law for consumers: violet STAR/AI, amber caution for
 *   orphans, green only verified-fresh heartbeat, red never here
 *   (red = verified active alert only).
 */

/** Heartbeat freshness window, ms. Canonical value 60_000 —
 *  matches runtime-core HEARTBEAT_FRESH_MS and
 *  worker-engine-vocab HEARTBEAT_STALE_MS. Exactly 60s = fresh. */
export const BOT_OPS_HEARTBEAT_FRESH_MS = 60_000;

/** Canonical parent principals a worker may report to: STAR plus
 *  the 12 Tribes. Angels are a separate registry, never parents.
 *  DAN resolves to MANASSEH through the alias layer before this
 *  check (owner ruling 2026-12-14); callers pass canonical ids. */
export const BOT_OPS_CANONICAL_PARENTS: readonly string[] = [
  'star',
  'tribe-judah', 'tribe-reuben', 'tribe-gad', 'tribe-asher',
  'tribe-naphtali', 'tribe-manasseh', 'tribe-simeon', 'tribe-levi',
  'tribe-issachar', 'tribe-zebulun', 'tribe-joseph', 'tribe-benjamin',
];

/** Adapter row: the one shape every worker model is normalized
 *  into for Bot Ops boards. Fields a source model does not record
 *  stay null (UNKNOWN), never invented. */
export interface BotOpsWorkerRow {
  workerId: string;
  name: string;
  /** Canonical parent principal id, or null when unrecorded. */
  parentPrincipalId: string | null;
  /** Parent worker id for micro-workers; null = principal-spawned
   *  or unrecorded (source label says which). */
  parentWorkerId: string | null;
  missionId: string | null;
  /** Department/division attribute; null = NOT RECORDED. */
  department: string | null;
  lifecycle: 'SPAWNED' | 'ARCHIVED' | 'UNKNOWN';
  lastHeartbeatAt: number | null;
  /** Source model/store label, e.g. 'mti6_workers_v1'. */
  source: string;
}

/** Normalize a runtime-core RuntimeWorker-shaped record. Unknown
 *  or malformed fields degrade to null/UNKNOWN, never throw. */
export function adaptRuntimeWorker(raw: unknown): BotOpsWorkerRow | null {
  if (!raw || typeof raw !== 'object') return null;
  const w = raw as Record<string, unknown>;
  const id = typeof w.workerId === 'string' && w.workerId ? w.workerId : null;
  if (!id) return null;
  return {
    workerId: id,
    name: typeof w.canonicalName === 'string' && w.canonicalName ? w.canonicalName : id,
    parentPrincipalId: typeof w.parentPrincipalId === 'string' && w.parentPrincipalId ? w.parentPrincipalId : null,
    parentWorkerId: typeof w.parentWorkerId === 'string' && w.parentWorkerId ? w.parentWorkerId : null,
    missionId: typeof w.missionId === 'string' && w.missionId ? w.missionId : null,
    department: typeof w.department === 'string' && w.department ? w.department : null,
    lifecycle: w.lifecycle === 'ARCHIVED' ? 'ARCHIVED' : w.lifecycle === 'SPAWNED' ? 'SPAWNED' : 'UNKNOWN',
    lastHeartbeatAt: typeof w.lastHeartbeatAt === 'number' && Number.isFinite(w.lastHeartbeatAt) ? w.lastHeartbeatAt : null,
    source: 'mti6_workers_v1',
  };
}

export type HeartbeatState =
  | 'ACTIVE_FRESH'      // beat <=60s ago: the only ACTIVE state
  | 'STALE'             // beat older than 60s
  | 'NEVER'             // no heartbeat evidence recorded
  | 'FUTURE_SKEW'       // future-dated beat: clock skew, not proof
  | 'ARCHIVED';         // archived workers are history, never active

export interface HeartbeatRow extends BotOpsWorkerRow {
  state: HeartbeatState;
  /** Age of last beat in ms; null when never recorded. */
  ageMs: number | null;
  line: string;
}

export function heartbeatState(row: BotOpsWorkerRow, now: number): HeartbeatState {
  if (row.lifecycle === 'ARCHIVED') return 'ARCHIVED';
  if (row.lastHeartbeatAt === null) return 'NEVER';
  const age = now - row.lastHeartbeatAt;
  if (age < 0) return 'FUTURE_SKEW';
  return age <= BOT_OPS_HEARTBEAT_FRESH_MS ? 'ACTIVE_FRESH' : 'STALE';
}

export interface HeartbeatBoard {
  rows: HeartbeatRow[];
  /** Fresh-heartbeat workers only. The one WORKERS ACTIVE truth
   *  for this store scope. */
  workersActive: number;
  recorded: number;
  line: string;
}

export function deriveHeartbeatBoard(rows: BotOpsWorkerRow[], now: number): HeartbeatBoard {
  const derived = rows.map((row): HeartbeatRow => {
    const state = heartbeatState(row, now);
    const ageMs = row.lastHeartbeatAt === null ? null : now - row.lastHeartbeatAt;
    const line =
      state === 'ACTIVE_FRESH' ? `ACTIVE — fresh heartbeat ${Math.round((ageMs ?? 0) / 1000)}s ago (<=60s)`
      : state === 'STALE' ? `NOT_CONNECTED — stale heartbeat ${Math.round((ageMs ?? 0) / 1000)}s ago (>60s)`
      : state === 'NEVER' ? 'NOT_CONNECTED — no heartbeat evidence recorded'
      : state === 'FUTURE_SKEW' ? 'NOT_CONNECTED — future-dated heartbeat (clock skew), not proof of life'
      : 'ARCHIVED — history, never active';
    return { ...row, state, ageMs, line };
  });
  const workersActive = derived.filter((r) => r.state === 'ACTIVE_FRESH').length;
  const line = rows.length === 0
    ? 'WORKERS ACTIVE 0 · NOT_CONNECTED — no worker records in mti6_workers_v1, no heartbeat evidence'
    : `WORKERS ACTIVE ${workersActive} of ${rows.length} recorded (mti6_workers_v1) — fresh heartbeat <=60s only`;
  return { rows: derived, workersActive, recorded: rows.length, line };
}

export type OrphanCategory =
  | 'UNKNOWN_PARENT'       // parent principal not on canonical roster (incl. Angel parent)
  | 'MISSING_PARENT_WORKER'// parentWorkerId points at no recorded worker
  | 'MISSIONLESS'          // no mission id recorded
  | 'DANGLING_MISSION'     // mission id not in the readable mission store
  | 'UNREGISTERED_SERVER'; // server-tick worker with no mti6_workers_v1 record

export interface OrphanRow {
  workerId: string;
  name: string;
  category: OrphanCategory;
  /** Named missing link + derivation. */
  line: string;
  source: string;
}

export interface OrphanBucket {
  rows: OrphanRow[];
  /** Department state is reported separately: NOT RECORDED is
   *  UNKNOWN, never bucketed as an orphan count. */
  departmentState: 'NOT_RECORDED_UNKNOWN' | 'RECORDED';
  line: string;
}

/**
 * Bucket every unlinked worker. `missionIds` null = mission store
 * absent/unreadable: dangling cannot be judged, so only
 * MISSIONLESS is bucketed and the line says so. `serverWorkerIds`
 * omitted = server scope not read; never claim 0 for it.
 */
export function deriveOrphanBucket(
  rows: BotOpsWorkerRow[],
  missionIds: ReadonlySet<string> | null,
  serverWorkerIds?: readonly string[],
): OrphanBucket {
  const out: OrphanRow[] = [];
  const knownIds = new Set(rows.map((r) => r.workerId));
  const parents = new Set(BOT_OPS_CANONICAL_PARENTS);
  for (const row of rows) {
    if (row.lifecycle === 'ARCHIVED') continue; // history, listed elsewhere
    if (!row.parentPrincipalId || !parents.has(row.parentPrincipalId)) {
      out.push({
        workerId: row.workerId, name: row.name, category: 'UNKNOWN_PARENT', source: row.source,
        line: row.parentPrincipalId
          ? `parent '${row.parentPrincipalId}' is not STAR or a canonical Tribe principal — unlinked, never silently filtered`
          : 'no parent principal recorded — unlinked, never silently filtered',
      });
    }
    if (row.parentWorkerId && !knownIds.has(row.parentWorkerId)) {
      out.push({
        workerId: row.workerId, name: row.name, category: 'MISSING_PARENT_WORKER', source: row.source,
        line: `parent worker '${row.parentWorkerId}' has no record in ${row.source}`,
      });
    }
    if (!row.missionId) {
      out.push({
        workerId: row.workerId, name: row.name, category: 'MISSIONLESS', source: row.source,
        line: 'no mission recorded (C5: spawn requires a mission link)',
      });
    } else if (missionIds !== null && !missionIds.has(row.missionId)) {
      out.push({
        workerId: row.workerId, name: row.name, category: 'DANGLING_MISSION', source: row.source,
        line: `mission '${row.missionId}' is not in the readable mission store (mti6_missions_v1)`,
      });
    }
  }
  if (serverWorkerIds) {
    for (const id of serverWorkerIds) {
      if (!knownIds.has(id)) {
        out.push({
          workerId: id, name: id, category: 'UNREGISTERED_SERVER', source: 'server tick',
          line: 'server-tick worker with no mti6_workers_v1 record — unregistered, not counted active',
        });
      }
    }
  }
  const departmentState = rows.some((r) => r.department) ? 'RECORDED' : 'NOT_RECORDED_UNKNOWN';
  const scope = serverWorkerIds ? 'mti6_workers_v1 + server tick' : 'mti6_workers_v1';
  const missionNote = missionIds === null ? ' · mission store unreadable: dangling-mission not judged (UNKNOWN)' : '';
  const line = out.length === 0
    ? `ORPHANS (${scope}): 0 recorded${rows.length === 0 ? ' · NOT_CONNECTED — no worker records to link' : ''}${missionNote}`
    : `ORPHANS (${scope}): ${out.length} unlinked link(s) named below — never silently filtered${missionNote}`;
  return { rows: out, departmentState, line };
}

export interface DivisionInput {
  tribeId: string;
  tribeName: string;
  divisionId: string;
  divisionName: string;
  reconciliationPending?: string;
}

export interface DepartmentBoardRow extends DivisionInput {
  /** Workers recorded under this division; null = assignment not
   *  recorded on any worker row (UNKNOWN, never faked 0-active). */
  recordedWorkers: number | null;
  line: string;
}

export interface DepartmentBoard {
  rows: DepartmentBoardRow[];
  registeredDivisions: number;
  tribes: number;
  /** Workers carrying a recorded department attribute. */
  workersWithDepartment: number;
  line: string;
}

/**
 * Departments board: registered divisions (structure) joined with
 * recorded worker department attributes (evidence). A division
 * with no recorded workers is REGISTERED, never "active".
 */
export function deriveDepartmentBoard(
  divisions: DivisionInput[],
  rows: BotOpsWorkerRow[],
): DepartmentBoard {
  const withDept = rows.filter((r) => r.department && r.lifecycle !== 'ARCHIVED');
  const boardRows = divisions.map((d): DepartmentBoardRow => {
    const recorded = withDept.filter(
      (r) => r.department === d.divisionId || r.department === d.divisionName,
    ).length;
    const recordedWorkers = withDept.length === 0 ? null : recorded;
    const line = recordedWorkers === null
      ? 'REGISTERED division — worker department assignment NOT RECORDED (UNKNOWN), not active'
      : recordedWorkers === 0
        ? 'REGISTERED division — 0 workers recorded under it'
        : `${recordedWorkers} worker(s) recorded under this division`;
    return { ...d, recordedWorkers, line };
  });
  const tribes = new Set(divisions.map((d) => d.tribeId)).size;
  const line = `DEPARTMENTS: ${divisions.length} registered divisions under ${tribes} Tribes · `
    + (withDept.length === 0
      ? 'worker department assignment NOT RECORDED (UNKNOWN) — no division is claimed active'
      : `${withDept.length} worker(s) carry a recorded department`)
    + ' · divisions are attributes, never principals (roster stays 1+12+7=20)';
  return {
    rows: boardRows,
    registeredDivisions: divisions.length,
    tribes,
    workersWithDepartment: withDept.length,
    line,
  };
}
