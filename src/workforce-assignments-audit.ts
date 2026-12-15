/* Workforce assignments + bot registry honesty audit
 * (wave2 lane F2, 2026-12-15).
 *
 * Pure, read-only census over inputs handed in — this module
 * reads no storage, spawns nothing, assigns nothing. It exists
 * because three honest states were easy to blur:
 *  1. An assignment RECORD (role/task note in
 *     mti6_principal_assignments_v1) is not activity. Assigned
 *     != active; workers stay 0 / NOT_CONNECTED without fresh
 *     heartbeat evidence, and mission dispatch stays HOLD
 *     (WF-1A-3, src/workforce/mission-engine.ts).
 *  2. loadAssignments() silently drops snapshot rows whose id
 *     is not canonical (e.g. a legacy tribe-dan row vanishes on
 *     load — parked Manasseh/Dan conflict P1). The drop itself
 *     is unchanged here; inspectAssignmentSnapshot() makes it
 *     VISIBLE, with a named reason per dropped row, instead of
 *     silent. Canonicalization is not touched in either
 *     direction.
 *  3. Bots 58/58 is presentation presence (presenterFor per
 *     workspace, presentationOnly), never 58 live bots.
 *
 * UNKNOWN is counted as UNKNOWN; a measured 0 is labelled as a
 * census result, never as an unmeasured claim. canExecute is
 * false; no execution, sign-up, or credential path exists here. */

import { TRIBE_PRINCIPALS } from './worlds-data';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  isAssignableRole,
  isLoadableRole,
  type AssignmentMap,
} from './principal-assignments';
import type { TribePrincipalRecord } from './tribe-registry';
import { presenterFor, presenterLayerViolations } from './bot-presenter-layer';
import {
  botsPresentationLine,
  workersActiveLine,
} from './workforce-truth';

const canonicalIds = new Set(TRIBE_PRINCIPALS.map((p) => p.id));

export interface DroppedAssignmentRow {
  id: string;
  reason: 'NON_CANONICAL_ID' | 'MALFORMED_ROW' | 'DUPLICATE_ID';
}

export interface AssignmentSnapshotInspection {
  state: 'EMPTY' | 'PARSED' | 'UNPARSEABLE' | 'NOT_ARRAY';
  rows: number;
  kept: number;
  /** Rows loadAssignments() would drop, each with its reason.
   *  Visible here; still dropped there (behaviour unchanged). */
  dropped: DroppedAssignmentRow[];
  /** Kept rows whose stored role is not loadable, so the role
   *  reads unassigned while history/task survive. */
  roleNulled: string[];
  /** Kept rows carrying the legacy loadable-only role. */
  legacyRole: string[];
}

/** Mirror of loadAssignments()' keep/drop rules, reporting
 *  instead of silently discarding. Keep the two in step: the
 *  test pins kept+dropped=rows and the tribe-dan drop. */
export function inspectAssignmentSnapshot(
  raw: string | null,
): AssignmentSnapshotInspection {
  const empty: AssignmentSnapshotInspection = {
    state: 'EMPTY', rows: 0, kept: 0, dropped: [], roleNulled: [], legacyRole: [],
  };
  if (!raw) return empty;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ...empty, state: 'UNPARSEABLE' };
  }
  if (!Array.isArray(parsed)) return { ...empty, state: 'NOT_ARRAY' };
  const out: AssignmentSnapshotInspection = {
    state: 'PARSED', rows: parsed.length, kept: 0,
    dropped: [], roleNulled: [], legacyRole: [],
  };
  const seen = new Set<string>();
  for (const saved of parsed) {
    if (!saved || typeof saved !== 'object' || typeof saved.id !== 'string') {
      out.dropped.push({ id: '(malformed)', reason: 'MALFORMED_ROW' });
      continue;
    }
    if (!canonicalIds.has(saved.id)) {
      out.dropped.push({ id: saved.id, reason: 'NON_CANONICAL_ID' });
      continue;
    }
    if (seen.has(saved.id)) {
      out.dropped.push({ id: saved.id, reason: 'DUPLICATE_ID' });
      continue;
    }
    seen.add(saved.id);
    out.kept += 1;
    if (typeof saved.currentRole === 'string' && saved.currentRole) {
      if (!isLoadableRole(saved.currentRole)) out.roleNulled.push(saved.id);
      else if (!isAssignableRole(saved.currentRole)) out.legacyRole.push(saved.id);
    }
  }
  return out;
}

export interface AssignmentsAudit {
  seats: number;
  rowsRecorded: number;
  withRole: number;
  legacyRole: number;
  withTask: number;
  withHistory: number;
  historyEntries: number;
  /** History actors as recorded — owner/star/system/angel/other. */
  historyActors: Record<string, number>;
  /** Rows in the map naming a non-canonical seat (must be 0 in
   *  a loaded map; a hand-built map can violate it). */
  nonCanonicalRows: string[];
  invalidRoles: string[];
  snapshot: AssignmentSnapshotInspection | null;
  /** Assignment is a record, never activity. */
  activityClaim: 'NONE_RECORDS_ONLY';
  /** Legacy sentinel retained for screen compat — NOT a census.
   *  This audit runs no heartbeat census; the truth fields are
   *  workersMeasured/workersLine (unmeasured, never assumed 0).
   *  Screen migration to workersLine is a separate slice. */
  workers: 0;
  workersMeasured: null;
  workersLine: string;
  runtimeState: 'NOT_CONNECTED';
  dispatch: 'HOLD_WF_1A_3';
  canExecute: false;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
}

export function assignmentsAudit(
  map: AssignmentMap,
  rawSnapshot: string | null = null,
): AssignmentsAudit {
  const violations: string[] = [];
  const rows = Object.values(map);
  const nonCanonicalRows = rows.filter((r) => !canonicalIds.has(r.id)).map((r) => r.id);
  for (const id of nonCanonicalRows) violations.push(`non-canonical-assignment-row:${id}`);
  const invalidRoles = rows
    .filter((r) => r.currentRole !== null && !isLoadableRole(r.currentRole))
    .map((r) => r.id);
  for (const id of invalidRoles) violations.push(`invalid-role:${id}`);
  const historyActors: Record<string, number> = {};
  let historyEntries = 0;
  for (const r of rows) {
    for (const h of r.history ?? []) {
      historyEntries += 1;
      const actor = ['owner', 'star', 'system', 'angel'].includes(h.by) ? h.by : 'other';
      historyActors[actor] = (historyActors[actor] ?? 0) + 1;
    }
  }
  const snapshot = rawSnapshot === null ? null : inspectAssignmentSnapshot(rawSnapshot);
  if (snapshot && snapshot.kept + snapshot.dropped.length !== snapshot.rows) {
    violations.push('snapshot-inspection-miscount');
  }
  violations.sort();
  return {
    seats: TRIBE_PRINCIPALS.length,
    rowsRecorded: rows.length,
    withRole: rows.filter((r) => r.currentRole !== null).length,
    legacyRole: rows.filter((r) => r.currentRole === 'Analysis').length,
    withTask: rows.filter((r) => r.currentTask !== null).length,
    withHistory: rows.filter((r) => (r.history ?? []).length > 0).length,
    historyEntries,
    historyActors,
    nonCanonicalRows: nonCanonicalRows.sort(),
    invalidRoles: invalidRoles.sort(),
    snapshot,
    activityClaim: 'NONE_RECORDS_ONLY',
    workers: 0,
    workersMeasured: null,
    workersLine: workersActiveLine(null),
    runtimeState: 'NOT_CONNECTED',
    dispatch: 'HOLD_WF_1A_3',
    canExecute: false,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
  };
}

export interface BotRegistryAudit {
  workspaces: number;
  /** Presentation presence only — never live bots. */
  presentersAssigned: number;
  byKind: Record<'STAR' | 'TRIBE' | 'ANGEL', number>;
  tribeSeatsPresenting: number;
  angelSupportSeats: number;
  presentationOnly: number;
  supervisorStar: number;
  /** Honesty finding, behaviour unchanged: an unknown workspace
   *  id falls back to a STAR presenter in presenterFor(), while
   *  presenterLines() correctly says NO_DATA. Recorded here so
   *  the fallback is named, not hidden; fixing the contract
   *  (null presenter) needs its own UI pass. */
  unknownWorkspacePresenter: string;
  /** Legacy sentinel, not a census — see workersMeasured. */
  workersActive: 0;
  workersMeasured: null;
  workersLine: string;
  botsLine: string;
  runtimeState: 'NOT_CONNECTED';
  canExecute: false;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
}

export function botRegistryAudit(): BotRegistryAudit {
  const presenters = CRYPTO_WORKSPACES.map((w) => presenterFor(w.id));
  const byKind: BotRegistryAudit['byKind'] = { STAR: 0, TRIBE: 0, ANGEL: 0 };
  for (const p of presenters) byKind[p.kind] += 1;
  const violations = presenterLayerViolations().sort();
  return {
    workspaces: CRYPTO_WORKSPACES.length,
    presentersAssigned: presenters.filter((p) => p.name).length,
    byKind,
    tribeSeatsPresenting: new Set(
      presenters.filter((p) => p.kind === 'TRIBE').map((p) => p.botId),
    ).size,
    angelSupportSeats: presenters.filter((p) => p.supportAngelId).length,
    presentationOnly: presenters.filter((p) => p.presentationOnly).length,
    supervisorStar: presenters.filter((p) => p.supervisor === 'STAR').length,
    unknownWorkspacePresenter: presenterFor('__not_a_workspace__').kind,
    workersActive: 0,
    workersMeasured: null,
    workersLine: workersActiveLine(null),
    botsLine: botsPresentationLine(
      presenters.filter((p) => p.name).length,
      CRYPTO_WORKSPACES.length,
    ),
    runtimeState: 'NOT_CONNECTED',
    canExecute: false,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
  };
}

export interface RegistryRecordsAudit {
  records: number;
  status: Record<string, number>;
  registryRowStored: number;
  defaultsShown: number;
  legacyRole: number;
  liveWorkersClaimed: number;
  runtimeNotConnected: number;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
}

/** Census over the tribe-registry join: statuses must sum to
 *  the record count, no record may claim a live worker, and
 *  defaults must stay distinguishable from stored rows. */
export function registryRecordsAudit(
  records: TribePrincipalRecord[],
): RegistryRecordsAudit {
  const violations: string[] = [];
  const status: Record<string, number> = {};
  for (const r of records) {
    status[r.status] = (status[r.status] ?? 0) + 1;
    if (r.workers.liveCount !== 0) violations.push(`live-worker-claimed:${r.id}`);
    if (r.workers.runtimeState !== 'NOT_CONNECTED') {
      violations.push(`runtime-not-not-connected:${r.id}:${r.workers.runtimeState}`);
    }
    if (!r.statusDerivation || !r.statusDerivation.trim()) {
      violations.push(`status-derivation-missing:${r.id}`);
    }
  }
  if (records.length !== TRIBE_PRINCIPALS.length) {
    violations.push(`records-${records.length}-not-${TRIBE_PRINCIPALS.length}`);
  }
  violations.sort();
  return {
    records: records.length,
    status,
    registryRowStored: records.filter((r) => r.registryRowStored).length,
    defaultsShown: records.filter((r) => !r.registryRowStored).length,
    legacyRole: records.filter((r) => r.currentRoleIsLegacy).length,
    liveWorkersClaimed: records.reduce((a, r) => a + r.workers.liveCount, 0),
    runtimeNotConnected: records.filter(
      (r) => r.workers.runtimeState === 'NOT_CONNECTED',
    ).length,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
  };
}
