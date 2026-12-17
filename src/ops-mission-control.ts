/**
 * Ops Mission Control (2026-12-16, base 3a48f3a) — record only.
 *
 * One honest board over supplied records: mission overview and
 * assignment, running tasks, dependency tracking, system health,
 * resource allocation, knowledge, audit logs, the emergency-pause
 * gate, lane-queue roll-forward, the parallel-lane registry for
 * this wave (8 lanes), and the integration checklist.
 *
 * Alignment: mission statuses are the canonical ten from
 * mission-control (execution DISABLED there and here); a missing
 * verdict is UNMEASURED, never green (wave90 workforce rollup);
 * queue auto-start is false (workforce mission-engine); audit
 * results reuse audit-trail vocabulary. This module imports
 * nothing and owns no store, so it cannot drift a shared file.
 *
 * Truth law: nothing here spawns, dispatches, pauses, allocates,
 * or executes. A task is "running" only when a supplied record
 * carries fresh evidence; a bare RUNNING claim is an unverified
 * claim, never activity. UNKNOWN / UNMEASURED / NO_DATA are
 * states, never zero and never healthy. Emergency pause is a
 * LOCKED_GATE: owner only, and this record layer never performs
 * it even for the owner — it only records the disposition.
 */

export const OPS_EXECUTION = 'DISABLED' as const;
export const OPS_RUNTIME = 'NOT_ACTIVATED' as const;
export const OPS_DISPATCH = 'HOLD' as const;
export const OPS_QUEUE_AUTO_START = false as const;
export const THIS_WAVE_LANE_COUNT = 8 as const;
/** Evidence older than this cannot support a running claim. */
export const OPS_RUNNING_EVIDENCE_FRESH_MS = 15 * 60_000;

// ------------------------------------------------------------ missions
export const OPS_MISSION_STATUSES = [
  'LOCKED', 'AVAILABLE', 'RESEARCHING', 'PLANNING', 'READY',
  'ACTIVE', 'WAITING', 'BLOCKED', 'COMPLETED', 'ARCHIVED',
] as const;
export type OpsMissionStatus = (typeof OPS_MISSION_STATUSES)[number];

export interface OpsMissionRecord {
  id: string;
  title: string;
  status: OpsMissionStatus;
  /** Recorded assignee name/id; null/absent = unassigned. */
  assignee?: string | null;
  /** Assignment role only, never a rename of the assignee. */
  role?: string | null;
  dependsOn?: string[];
}

export const OPS_TASK_STATUSES = [
  'QUEUED', 'ASSIGNED', 'RUNNING', 'WAITING', 'BLOCKED',
  'DONE_RECORDED', 'UNKNOWN',
] as const;
export type OpsTaskStatus = (typeof OPS_TASK_STATUSES)[number];

export interface OpsTaskRecord {
  id: string;
  missionId?: string | null;
  title: string;
  status: OpsTaskStatus;
  assignee?: string | null;
  /** ISO time of the evidence behind a RUNNING claim. */
  evidenceAt?: string | null;
  evidenceKind?: 'HEARTBEAT' | 'OWNER_RECORD' | 'LANE_REPORT' | null;
}

export interface OpsMissionOverview {
  state: 'MEASURED_FROM_SUPPLIED_RECORDS' | 'NO_INPUT_SUPPLIED';
  missions: number | 'UNMEASURED';
  byStatus: Record<OpsMissionStatus, number> | 'UNMEASURED';
  assigned: number | 'UNMEASURED';
  unassigned: number | 'UNMEASURED';
  tasks: number | 'UNMEASURED';
  /** RUNNING with fresh supplied evidence — the only running count. */
  runningRecorded: number | 'UNMEASURED';
  /** RUNNING claimed without fresh evidence: a claim, not activity. */
  runningUnverifiedClaims: number | 'UNMEASURED';
  defects: string[];
  execution: 'DISABLED';
  label: string;
}

const zeroMissionPartition = (): Record<OpsMissionStatus, number> =>
  Object.fromEntries(OPS_MISSION_STATUSES.map((s) => [s, 0])) as
    Record<OpsMissionStatus, number>;

export function opsMissionOverview(
  missions?: OpsMissionRecord[],
  tasks?: OpsTaskRecord[],
  nowMs?: number,
): OpsMissionOverview {
  const defects: string[] = [];
  const label = 'Record only: running means fresh supplied evidence; '
    + 'a bare RUNNING claim is unverified, never activity. Execution DISABLED.';
  if (missions === undefined && tasks === undefined) {
    return {
      state: 'NO_INPUT_SUPPLIED', missions: 'UNMEASURED',
      byStatus: 'UNMEASURED', assigned: 'UNMEASURED',
      unassigned: 'UNMEASURED', tasks: 'UNMEASURED',
      runningRecorded: 'UNMEASURED', runningUnverifiedClaims: 'UNMEASURED',
      defects, execution: 'DISABLED', label,
    };
  }
  const ms = missions ?? [];
  const ts = tasks ?? [];
  const byStatus = zeroMissionPartition();
  const seen = new Set<string>();
  let assigned = 0;
  for (const m of ms) {
    if (seen.has(m.id)) defects.push(`duplicate mission id: ${m.id}`);
    seen.add(m.id);
    if (!(OPS_MISSION_STATUSES as readonly string[]).includes(m.status)) {
      defects.push(`mission ${m.id}: unknown status ${String(m.status)}`);
    } else byStatus[m.status]++;
    if (m.assignee) assigned++;
    if (m.status === 'ACTIVE' && !m.assignee) {
      defects.push(`mission ${m.id}: ACTIVE with no recorded assignee`);
    }
  }
  let runningRecorded = 0;
  let runningUnverifiedClaims = 0;
  for (const t of ts) {
    if (t.status !== 'RUNNING') continue;
    const at = t.evidenceAt ? Date.parse(t.evidenceAt) : NaN;
    const fresh = nowMs !== undefined && Number.isFinite(at)
      && !!t.evidenceKind
      && nowMs - at >= 0 && nowMs - at <= OPS_RUNNING_EVIDENCE_FRESH_MS;
    if (fresh) runningRecorded++;
    else {
      runningUnverifiedClaims++;
      defects.push(`task ${t.id}: RUNNING without fresh evidence — unverified claim`);
    }
  }
  return {
    state: 'MEASURED_FROM_SUPPLIED_RECORDS',
    missions: missions === undefined ? 'UNMEASURED' : ms.length,
    byStatus: missions === undefined ? 'UNMEASURED' : byStatus,
    assigned: missions === undefined ? 'UNMEASURED' : assigned,
    unassigned: missions === undefined ? 'UNMEASURED' : ms.length - assigned,
    tasks: tasks === undefined ? 'UNMEASURED' : ts.length,
    runningRecorded: tasks === undefined ? 'UNMEASURED' : runningRecorded,
    runningUnverifiedClaims:
      tasks === undefined ? 'UNMEASURED' : runningUnverifiedClaims,
    defects, execution: 'DISABLED', label,
  };
}

// ---------------------------------------------------------- dependencies
export interface OpsDependencyReport {
  state: 'MEASURED_FROM_SUPPLIED_RECORDS' | 'NO_INPUT_SUPPLIED';
  edges: number | 'UNMEASURED';
  /** Mission id -> incomplete dependency ids blocking it. */
  blockedBy: Record<string, string[]>;
  /** Dependencies naming no supplied mission. */
  missing: string[];
  /** Dependency cycles, each as the id path that closes the loop. */
  cycles: string[][];
  /** Missions whose dependencies are all COMPLETED (or none). */
  dependencyReady: string[];
  defects: string[];
}

export function opsDependencyTracking(
  missions?: OpsMissionRecord[],
): OpsDependencyReport {
  if (missions === undefined) {
    return {
      state: 'NO_INPUT_SUPPLIED', edges: 'UNMEASURED', blockedBy: {},
      missing: [], cycles: [], dependencyReady: [], defects: [],
    };
  }
  const byId = new Map(missions.map((m) => [m.id, m]));
  const blockedBy: Record<string, string[]> = {};
  const missing: string[] = [];
  const defects: string[] = [];
  const dependencyReady: string[] = [];
  let edges = 0;
  for (const m of missions) {
    const deps = m.dependsOn ?? [];
    edges += deps.length;
    const blockers: string[] = [];
    for (const d of deps) {
      if (d === m.id) defects.push(`mission ${m.id}: depends on itself`);
      const dep = byId.get(d);
      if (!dep) { missing.push(`${m.id} -> ${d}`); blockers.push(d); }
      else if (dep.status !== 'COMPLETED' && dep.status !== 'ARCHIVED') {
        blockers.push(d);
      }
    }
    if (blockers.length) blockedBy[m.id] = blockers;
    else if (m.status !== 'COMPLETED' && m.status !== 'ARCHIVED') {
      dependencyReady.push(m.id);
    }
  }
  // Cycle detection: iterative DFS, report each closed loop once.
  const cycles: string[][] = [];
  const mark = new Map<string, 'open' | 'done'>();
  const visit = (id: string, path: string[]): void => {
    mark.set(id, 'open');
    for (const d of byId.get(id)?.dependsOn ?? []) {
      if (!byId.has(d)) continue;
      if (mark.get(d) === 'open') {
        cycles.push([...path.slice(path.indexOf(d)), d]);
      } else if (!mark.has(d)) visit(d, [...path, d]);
    }
    mark.set(id, 'done');
  };
  for (const m of missions) if (!mark.has(m.id)) visit(m.id, [m.id]);
  if (cycles.length) defects.push(`${cycles.length} dependency cycle(s) present`);
  if (missing.length) defects.push(`${missing.length} missing dependenc(ies)`);
  return {
    state: 'MEASURED_FROM_SUPPLIED_RECORDS', edges, blockedBy,
    missing, cycles, dependencyReady, defects,
  };
}

// --------------------------------------------------------------- health
export const OPS_HEALTH_STATES = [
  'MEASURED_OK', 'MEASURED_DEGRADED', 'MEASURED_DOWN',
  'NOT_CONNECTED', 'UNMEASURED', 'UNKNOWN',
] as const;
export type OpsHealthState = (typeof OPS_HEALTH_STATES)[number];

export interface OpsHealthSignal {
  subsystem: string;
  state: OpsHealthState;
  /** Where the measurement came from; required for MEASURED_*. */
  source?: string | null;
}

export interface OpsSystemHealth {
  overall: 'HEALTHY_MEASURED' | 'DEGRADED' | 'DOWN_PRESENT'
    | 'PARTIAL_UNMEASURED' | 'UNMEASURED';
  partition: Record<OpsHealthState, number>;
  defects: string[];
  label: string;
}

/** Healthy is claimed only when every supplied signal is a sourced
 *  MEASURED_OK. Any unmeasured/unknown/not-connected leg keeps the
 *  board PARTIAL_UNMEASURED; no signals at all is UNMEASURED. */
export function opsSystemHealth(signals?: OpsHealthSignal[]): OpsSystemHealth {
  const partition = Object.fromEntries(
    OPS_HEALTH_STATES.map((s) => [s, 0])) as Record<OpsHealthState, number>;
  const defects: string[] = [];
  const label = 'Health is measured or it is UNMEASURED — never assumed.';
  if (!signals || signals.length === 0) {
    return { overall: 'UNMEASURED', partition, defects, label };
  }
  for (const s of signals) {
    if (!(OPS_HEALTH_STATES as readonly string[]).includes(s.state)) {
      defects.push(`${s.subsystem}: unknown health state ${String(s.state)}`);
      partition.UNKNOWN++;
      continue;
    }
    if (s.state.startsWith('MEASURED_') && !s.source) {
      defects.push(`${s.subsystem}: ${s.state} without a source — counted UNKNOWN`);
      partition.UNKNOWN++;
      continue;
    }
    partition[s.state]++;
  }
  const overall = partition.MEASURED_DOWN > 0 ? 'DOWN_PRESENT'
    : partition.MEASURED_DEGRADED > 0 ? 'DEGRADED'
    : partition.MEASURED_OK === signals.length ? 'HEALTHY_MEASURED'
    : 'PARTIAL_UNMEASURED';
  return { overall, partition, defects, label };
}

// ------------------------------------------------------------ resources
export interface OpsResourceRequest {
  id: string;
  /** Generic slots (workers, lanes, budget units) — record only. */
  slots: number;
  assignee?: string | null;
  state: 'REQUESTED' | 'ALLOCATED_RECORDED' | 'RELEASED' | 'UNKNOWN';
}

export interface OpsResourceAllocation {
  state: 'MEASURED_FROM_SUPPLIED_RECORDS' | 'NO_INPUT_SUPPLIED';
  capacity: number | 'UNKNOWN';
  allocatedRecorded: number | 'UNMEASURED';
  requested: number | 'UNMEASURED';
  remaining: number | 'UNKNOWN';
  overcommitted: boolean | 'UNKNOWN';
  defects: string[];
  label: string;
}

export function opsResourceAllocation(
  requests?: OpsResourceRequest[],
  capacity?: number | null,
): OpsResourceAllocation {
  const label = 'Allocation is a record, never a grant; unknown capacity '
    + 'means unknown remaining, never zero.';
  if (requests === undefined) {
    return {
      state: 'NO_INPUT_SUPPLIED', capacity: capacity ?? 'UNKNOWN',
      allocatedRecorded: 'UNMEASURED', requested: 'UNMEASURED',
      remaining: 'UNKNOWN', overcommitted: 'UNKNOWN', defects: [], label,
    };
  }
  const defects: string[] = [];
  let allocated = 0;
  let requested = 0;
  for (const r of requests) {
    if (!Number.isFinite(r.slots) || r.slots < 0) {
      defects.push(`request ${r.id}: invalid slot count`);
      continue;
    }
    if (r.state === 'ALLOCATED_RECORDED') {
      allocated += r.slots;
      if (!r.assignee) defects.push(`request ${r.id}: allocated with no assignee`);
    } else if (r.state === 'REQUESTED') requested += r.slots;
    else if (r.state === 'UNKNOWN') {
      defects.push(`request ${r.id}: allocation state UNKNOWN`);
    }
  }
  const cap = capacity ?? null;
  return {
    state: 'MEASURED_FROM_SUPPLIED_RECORDS',
    capacity: cap ?? 'UNKNOWN',
    allocatedRecorded: allocated,
    requested,
    remaining: cap === null ? 'UNKNOWN' : cap - allocated,
    overcommitted: cap === null ? 'UNKNOWN' : allocated > cap,
    defects, label,
  };
}

// ------------------------------------------------------------- knowledge
export const OPS_KNOWLEDGE_STATES = [
  'VERIFIED', 'RECORDED_UNVERIFIED', 'STALE', 'UNKNOWN',
] as const;
export type OpsKnowledgeState = (typeof OPS_KNOWLEDGE_STATES)[number];

export interface OpsKnowledgeEntry {
  id: string;
  title: string;
  state: OpsKnowledgeState;
  provenance?: string | null;
}

export interface OpsKnowledgeIndex {
  state: 'MEASURED_FROM_SUPPLIED_RECORDS' | 'NO_INPUT_SUPPLIED';
  partition: Record<OpsKnowledgeState, number> | 'UNMEASURED';
  defects: string[];
}

export function opsKnowledgeIndex(
  entries?: OpsKnowledgeEntry[],
): OpsKnowledgeIndex {
  if (entries === undefined) {
    return { state: 'NO_INPUT_SUPPLIED', partition: 'UNMEASURED', defects: [] };
  }
  const partition = Object.fromEntries(
    OPS_KNOWLEDGE_STATES.map((s) => [s, 0])) as Record<OpsKnowledgeState, number>;
  const defects: string[] = [];
  for (const e of entries) {
    if (!(OPS_KNOWLEDGE_STATES as readonly string[]).includes(e.state)) {
      defects.push(`knowledge ${e.id}: unknown state ${String(e.state)}`);
      partition.UNKNOWN++;
      continue;
    }
    // VERIFIED without provenance is a claim, downgraded on the board.
    if (e.state === 'VERIFIED' && !e.provenance) {
      defects.push(`knowledge ${e.id}: VERIFIED without provenance — unverified`);
      partition.RECORDED_UNVERIFIED++;
      continue;
    }
    partition[e.state]++;
  }
  return { state: 'MEASURED_FROM_SUPPLIED_RECORDS', partition, defects };
}

// ----------------------------------------------------------------- audit
export const OPS_AUDIT_RESULTS = [
  'SUCCESS', 'DENIED', 'FAILED', 'REFUSED', 'PENDING',
] as const;
export type OpsAuditResult = (typeof OPS_AUDIT_RESULTS)[number];

export interface OpsAuditEntry {
  seq: number;
  at: string;
  actor: string;
  action: string;
  result: OpsAuditResult;
}

export interface OpsAuditSummary {
  state: 'MEASURED_FROM_SUPPLIED_RECORDS' | 'NO_INPUT_SUPPLIED';
  entries: number | 'UNMEASURED';
  byResult: Record<OpsAuditResult, number> | 'UNMEASURED';
  /** Missing sequence numbers in the supplied log (gaps, not proof
   *  of tampering — the full chain lives in audit-trail). */
  sequenceGaps: number[];
  defects: string[];
  appendOnly: true;
}

export function opsAuditSummary(entries?: OpsAuditEntry[]): OpsAuditSummary {
  if (entries === undefined) {
    return {
      state: 'NO_INPUT_SUPPLIED', entries: 'UNMEASURED',
      byResult: 'UNMEASURED', sequenceGaps: [], defects: [],
      appendOnly: true,
    };
  }
  const byResult = Object.fromEntries(
    OPS_AUDIT_RESULTS.map((r) => [r, 0])) as Record<OpsAuditResult, number>;
  const defects: string[] = [];
  const seqs = new Set<number>();
  for (const e of entries) {
    if (seqs.has(e.seq)) defects.push(`duplicate audit seq ${e.seq}`);
    seqs.add(e.seq);
    if (!e.actor || !e.action || !e.at || Number.isNaN(Date.parse(e.at))) {
      defects.push(`audit seq ${e.seq}: missing actor/action/valid time`);
    }
    if ((OPS_AUDIT_RESULTS as readonly string[]).includes(e.result)) {
      byResult[e.result]++;
    } else defects.push(`audit seq ${e.seq}: unknown result ${String(e.result)}`);
  }
  const sequenceGaps: number[] = [];
  if (seqs.size) {
    const max = Math.max(...seqs);
    const min = Math.min(...seqs);
    for (let i = min; i <= max; i++) if (!seqs.has(i)) sequenceGaps.push(i);
  }
  if (sequenceGaps.length) {
    defects.push(`${sequenceGaps.length} audit sequence gap(s) in supplied log`);
  }
  return {
    state: 'MEASURED_FROM_SUPPLIED_RECORDS', entries: entries.length,
    byResult, sequenceGaps, defects, appendOnly: true,
  };
}

// -------------------------------------------------------- emergency pause
export interface OpsEmergencyPause {
  state: 'LOCKED_GATE';
  ownerOnly: true;
  /** This record layer never performs the pause, for anyone. */
  performed: false;
  disposition: 'DENIED_NOT_OWNER' | 'AWAITING_OWNER_RULING'
    | 'OWNER_RULING_RECORDED_NOT_PERFORMED_HERE';
  label: string;
}

export function opsEmergencyPause(input: {
  requestedBy?: string | null;
  ownerRulingRecorded?: boolean;
} = {}): OpsEmergencyPause {
  const isOwner = input.requestedBy === 'Daniel';
  return {
    state: 'LOCKED_GATE',
    ownerOnly: true,
    performed: false,
    disposition: !isOwner ? 'DENIED_NOT_OWNER'
      : input.ownerRulingRecorded
        ? 'OWNER_RULING_RECORDED_NOT_PERFORMED_HERE'
        : 'AWAITING_OWNER_RULING',
    label: 'Emergency pause is a LOCKED_GATE, owner only. Ops Mission '
      + 'Control records the disposition; it never pauses anything.',
  };
}

// ------------------------------------------------------------------ lanes
export const OPS_LANE_STATUSES = [
  'QUEUED', 'RUNNING_RECORDED', 'COMMITTED', 'INTEGRATED',
  'BLOCKED', 'GATED', 'PARKED', 'UNREGISTERED', 'UNKNOWN',
] as const;
export type OpsLaneStatus = (typeof OPS_LANE_STATUSES)[number];

/** Gate strictness, weakest to strictest. Integration keeps the
 *  strictest gate any lane carried — never the loosest. */
export const OPS_GATE_RANK = {
  NONE: 0, RECORD_ONLY: 1, OWNER_GATE: 2, LOCKED_GATE: 3, UNKNOWN: 4,
} as const;
export type OpsGate = keyof typeof OPS_GATE_RANK;

export interface OpsLaneRecord {
  id: string;
  branch?: string | null;
  base?: string | null;
  status: OpsLaneStatus;
  /** Files the lane may touch; overlaps are integration conflicts. */
  files?: string[];
  dependsOn?: string[];
  gate?: OpsGate;
  /** True only when the gate/block is named, reasoned, and given a
   *  disposition (e.g. parked, excluded from this integration). */
  accounted?: boolean;
  blockedReason?: string | null;
  commit?: string | null;
  testState?: 'PASSED' | 'FAILED' | 'NOT_RUN' | 'UNKNOWN';
}

const isAccounted = (l: OpsLaneRecord): boolean =>
  l.accounted === true && !!(l.blockedReason && l.blockedReason.length);

export interface OpsLaneRollup {
  total: number;
  partition: Record<OpsLaneStatus, number>;
  /** BLOCKED/GATED/PARKED lanes with no accounted disposition. */
  unaccounted: string[];
  /** Lanes whose status/gate is UNKNOWN or UNREGISTERED. */
  unmeasured: string[];
  strictestGate: OpsGate;
  defects: string[];
}

export function laneStatusRollup(lanes: OpsLaneRecord[]): OpsLaneRollup {
  const partition = Object.fromEntries(
    OPS_LANE_STATUSES.map((s) => [s, 0])) as Record<OpsLaneStatus, number>;
  const unaccounted: string[] = [];
  const unmeasured: string[] = [];
  const defects: string[] = [];
  const seen = new Set<string>();
  let strictestGate: OpsGate = 'NONE';
  for (const l of lanes) {
    if (seen.has(l.id)) defects.push(`duplicate lane id: ${l.id}`);
    seen.add(l.id);
    if ((OPS_LANE_STATUSES as readonly string[]).includes(l.status)) {
      partition[l.status]++;
    } else {
      partition.UNKNOWN++;
      defects.push(`lane ${l.id}: unknown status ${String(l.status)}`);
    }
    const gate = l.gate ?? 'UNKNOWN';
    if (OPS_GATE_RANK[gate] > OPS_GATE_RANK[strictestGate]) strictestGate = gate;
    if ((l.status === 'BLOCKED' || l.status === 'GATED' || l.status === 'PARKED')
        && !isAccounted(l)) unaccounted.push(l.id);
    if (l.status === 'UNKNOWN' || l.status === 'UNREGISTERED'
        || gate === 'UNKNOWN') unmeasured.push(l.id);
    if ((l.status === 'COMMITTED' || l.status === 'INTEGRATED') && !l.commit) {
      defects.push(`lane ${l.id}: ${l.status} with no recorded commit`);
    }
    if (l.status === 'COMMITTED' && l.testState !== 'PASSED') {
      defects.push(`lane ${l.id}: COMMITTED without a passed own-test record`);
    }
  }
  return {
    total: lanes.length, partition, unaccounted, unmeasured,
    strictestGate, defects,
  };
}

/** The 8-lane registry for this wave. Only the OPS lane is known
 *  to this module; other slots stay UNREGISTERED until the
 *  integrator supplies them — names are never invented here. */
export function parallelLaneRegistry(
  supplied: OpsLaneRecord[] = [],
): { lanes: OpsLaneRecord[]; defects: string[]; expected: number } {
  const defects: string[] = [];
  const ops: OpsLaneRecord = {
    id: 'OPS', branch: 'lane-next-ops', base: '3a48f3a',
    status: 'RUNNING_RECORDED', gate: 'RECORD_ONLY',
    files: [
      'src/ops-mission-control.ts',
      'scripts/ops-mission-control-test.mjs',
      'docs/OPS-MISSION-CONTROL-2026-12-16.md',
    ],
  };
  const byId = new Map<string, OpsLaneRecord>();
  byId.set(ops.id, ops);
  for (const l of supplied) {
    if (byId.has(l.id) && l.id !== 'OPS') defects.push(`duplicate lane id: ${l.id}`);
    byId.set(l.id, l); // a supplied OPS record supersedes the seed
  }
  const lanes = [...byId.values()];
  if (lanes.length > THIS_WAVE_LANE_COUNT) {
    defects.push(`registry holds ${lanes.length} lanes, wave expects ${THIS_WAVE_LANE_COUNT}`);
  }
  while (lanes.length < THIS_WAVE_LANE_COUNT) {
    lanes.push({
      id: `UNREGISTERED-${lanes.length + 1}`,
      status: 'UNREGISTERED', gate: 'UNKNOWN',
    });
  }
  return { lanes, defects, expected: THIS_WAVE_LANE_COUNT };
}

// ------------------------------------------------------------ lane queue
export interface OpsNextLane {
  state: 'NEXT_ELIGIBLE' | 'QUEUE_EMPTY' | 'NONE_ELIGIBLE';
  next: OpsLaneRecord | null;
  /** Queued lanes passed over, with why — roll-forward is explicit. */
  skipped: { id: string; reason: string }[];
  autoStart: false;
  label: string;
}

const depSatisfied = (l: OpsLaneRecord, lanes: OpsLaneRecord[]): boolean =>
  (l.dependsOn ?? []).every((d) => {
    const dep = lanes.find((x) => x.id === d);
    return dep?.status === 'COMMITTED' || dep?.status === 'INTEGRATED';
  });

/** Next lane to roll forward to: the first QUEUED lane whose
 *  dependencies are committed/integrated and which carries no
 *  owner/locked gate. Blocked/gated heads are skipped with a
 *  recorded reason, never silently dropped and never started —
 *  auto-start stays false; assignment is a record for the owner. */
export function nextLane(lanes: OpsLaneRecord[]): OpsNextLane {
  const skipped: { id: string; reason: string }[] = [];
  const label = 'Roll-forward names the next lane only; nothing auto-starts.';
  if (!lanes.some((l) => l.status === 'QUEUED')) {
    return { state: 'QUEUE_EMPTY', next: null, skipped, autoStart: false, label };
  }
  for (const l of lanes) {
    if (l.status !== 'QUEUED') continue;
    const gate = l.gate ?? 'UNKNOWN';
    if (gate === 'OWNER_GATE' || gate === 'LOCKED_GATE' || gate === 'UNKNOWN') {
      skipped.push({ id: l.id, reason: `gate ${gate} — needs owner ruling` });
      continue;
    }
    if (!depSatisfied(l, lanes)) {
      skipped.push({ id: l.id, reason: 'dependencies not committed/integrated' });
      continue;
    }
    return { state: 'NEXT_ELIGIBLE', next: l, skipped, autoStart: false, label };
  }
  return { state: 'NONE_ELIGIBLE', next: null, skipped, autoStart: false, label };
}

export interface OpsRollForward {
  ok: boolean;
  reason: string;
  retired: string | null;
  next: OpsNextLane;
  remainingIds: string[];
}

/** A lane rolls forward only from COMMITTED/INTEGRATED. The input
 *  queue is not mutated; the caller records the new state. */
export function laneQueueRollForward(
  lanes: OpsLaneRecord[],
  finishedLaneId: string,
): OpsRollForward {
  const finished = lanes.find((l) => l.id === finishedLaneId);
  if (!finished) {
    return {
      ok: false, reason: `lane ${finishedLaneId} not in queue`,
      retired: null, next: nextLane(lanes),
      remainingIds: lanes.map((l) => l.id),
    };
  }
  if (finished.status !== 'COMMITTED' && finished.status !== 'INTEGRATED') {
    return {
      ok: false,
      reason: `lane ${finishedLaneId} is ${finished.status} — only COMMITTED/INTEGRATED rolls forward`,
      retired: null, next: nextLane(lanes),
      remainingIds: lanes.map((l) => l.id),
    };
  }
  const remaining = lanes.filter((l) => l.id !== finishedLaneId);
  // The retired lane stays visible to the next-lane scan as
  // INTEGRATED, so dependents keep their satisfied dependency.
  const scan = lanes.map((l) => l.id === finishedLaneId
    ? { ...l, status: 'INTEGRATED' as const } : l);
  return {
    ok: true, reason: 'rolled forward', retired: finishedLaneId,
    next: nextLane(scan), remainingIds: remaining.map((l) => l.id),
  };
}

// ------------------------------------------------------------ integration
export interface OpsIntegrationInput {
  /** Shared-file conflicts resolved by union (both sides kept). */
  unionConflictsResolved?: boolean;
  /** Strictest gate across lanes preserved through integration. */
  strictestGatesPreserved?: boolean;
  /** Pins regenerated during integration; must be exactly once. */
  pinsRegeneratedCount?: number;
  /** Integrated tree verified (tests/typecheck on the union). */
  integratedVerification?: 'PASSED' | 'FAILED' | 'NOT_RUN' | 'UNKNOWN';
  expectedLaneCount?: number;
}

export interface OpsIntegrationStep {
  step: 'UNION_CONFLICTS' | 'STRICTEST_GATES' | 'REGENERATE_PINS_ONCE'
    | 'VERIFY_INTEGRATED';
  state: 'DONE' | 'PENDING' | 'BLOCKED' | 'UNMEASURED';
  detail: string;
}

export interface OpsIntegrationReadiness {
  /** READY is refused while any gated/blocked lane is unaccounted,
   *  any lane is unmeasured, conflicts are unresolved, gates were
   *  loosened, pins were not regenerated exactly once, or the
   *  integrated tree is unverified. */
  state: 'READY' | 'NOT_READY';
  readyToStartIntegration: boolean;
  checklist: OpsIntegrationStep[];
  fileConflicts: { file: string; lanes: string[] }[];
  strictestGate: OpsGate;
  blockers: string[];
  execution: 'DISABLED';
}

export function integrationChecklist(
  lanes: OpsLaneRecord[],
  input: OpsIntegrationInput = {},
): OpsIntegrationReadiness {
  const rollup = laneStatusRollup(lanes);
  const blockers: string[] = [...rollup.defects];
  const expected = input.expectedLaneCount ?? THIS_WAVE_LANE_COUNT;
  if (lanes.length !== expected) {
    blockers.push(`lane count ${lanes.length} != expected ${expected}`);
  }
  for (const id of rollup.unaccounted) {
    blockers.push(`lane ${id}: BLOCKED/GATED/PARKED unaccounted — READY refused`);
  }
  for (const id of rollup.unmeasured) {
    blockers.push(`lane ${id}: UNREGISTERED/UNKNOWN — READY refused`);
  }
  for (const l of lanes) {
    if (l.status === 'QUEUED' || l.status === 'RUNNING_RECORDED') {
      blockers.push(`lane ${l.id}: still ${l.status}, not committed or accounted`);
    }
  }
  if (!lanes.some((l) => l.status === 'COMMITTED' || l.status === 'INTEGRATED')) {
    blockers.push('no committed/integrated lane to integrate — READY refused');
  }
  // Shared files across lanes = union conflicts to resolve.
  const fileOwners = new Map<string, string[]>();
  for (const l of lanes) {
    for (const f of l.files ?? []) {
      fileOwners.set(f, [...(fileOwners.get(f) ?? []), l.id]);
    }
  }
  const fileConflicts = [...fileOwners.entries()]
    .filter(([, owners]) => owners.length > 1)
    .map(([file, owners]) => ({ file, lanes: owners }));

  const pins = input.pinsRegeneratedCount;
  const checklist: OpsIntegrationStep[] = [
    {
      step: 'UNION_CONFLICTS',
      state: fileConflicts.length === 0 ? 'DONE'
        : input.unionConflictsResolved ? 'DONE' : 'BLOCKED',
      detail: fileConflicts.length === 0
        ? 'no shared files across lanes'
        : `${fileConflicts.length} shared file(s) need union resolution`,
    },
    {
      step: 'STRICTEST_GATES',
      state: rollup.strictestGate === 'UNKNOWN' ? 'UNMEASURED'
        : input.strictestGatesPreserved ? 'DONE' : 'PENDING',
      detail: `strictest gate carried: ${rollup.strictestGate}`,
    },
    {
      step: 'REGENERATE_PINS_ONCE',
      state: pins === undefined ? 'UNMEASURED'
        : pins === 1 ? 'DONE' : pins === 0 ? 'PENDING' : 'BLOCKED',
      detail: pins === undefined ? 'pin regeneration not recorded'
        : `pins regenerated ${pins} time(s); exactly once required`,
    },
    {
      step: 'VERIFY_INTEGRATED',
      state: input.integratedVerification === 'PASSED' ? 'DONE'
        : input.integratedVerification === 'FAILED' ? 'BLOCKED'
        : input.integratedVerification === 'NOT_RUN' ? 'PENDING' : 'UNMEASURED',
      detail: `integrated verification: ${input.integratedVerification ?? 'UNKNOWN'}`,
    },
  ];
  if (checklist[0].state === 'BLOCKED') {
    blockers.push('union conflicts unresolved');
  }
  if (input.strictestGatesPreserved === false) {
    blockers.push('strictest gates not preserved — loosening refused');
  }
  if (pins !== undefined && pins > 1) {
    blockers.push(`pins regenerated ${pins} times — regenerate once, after all lanes land`);
  }
  if (input.integratedVerification === 'FAILED') {
    blockers.push('integrated verification FAILED');
  }
  const lanesAccounted = !blockers.some((b) =>
    b.includes('unaccounted') || b.includes('UNREGISTERED')
    || b.includes('still ') || b.includes('lane count')
    || b.includes('no committed'));
  const readyToStartIntegration = lanesAccounted
    && checklist[0].state === 'DONE'
    && input.strictestGatesPreserved !== false
    && rollup.defects.length === 0;
  const ready = blockers.length === 0
    && checklist.every((s) => s.state === 'DONE');
  return {
    state: ready ? 'READY' : 'NOT_READY',
    readyToStartIntegration,
    checklist, fileConflicts,
    strictestGate: rollup.strictestGate,
    blockers, execution: 'DISABLED',
  };
}

// --------------------------------------------------------------- snapshot
export interface OpsSnapshotInput {
  missions?: OpsMissionRecord[];
  tasks?: OpsTaskRecord[];
  health?: OpsHealthSignal[];
  resources?: OpsResourceRequest[];
  resourceCapacity?: number | null;
  knowledge?: OpsKnowledgeEntry[];
  audit?: OpsAuditEntry[];
  lanes?: OpsLaneRecord[];
  integration?: OpsIntegrationInput;
  nowMs?: number;
}

export interface OpsSnapshot {
  overview: OpsMissionOverview;
  dependencies: OpsDependencyReport;
  health: OpsSystemHealth;
  resources: OpsResourceAllocation;
  knowledge: OpsKnowledgeIndex;
  audit: OpsAuditSummary;
  emergencyPause: OpsEmergencyPause;
  lanes: OpsLaneRollup;
  next: OpsNextLane;
  integration: OpsIntegrationReadiness;
  runtime: 'NOT_ACTIVATED';
  dispatch: 'HOLD';
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}

export function opsMissionControlSnapshot(
  input: OpsSnapshotInput = {},
): OpsSnapshot {
  const lanes = input.lanes ?? parallelLaneRegistry().lanes;
  return {
    overview: opsMissionOverview(input.missions, input.tasks, input.nowMs),
    dependencies: opsDependencyTracking(input.missions),
    health: opsSystemHealth(input.health),
    resources: opsResourceAllocation(input.resources, input.resourceCapacity),
    knowledge: opsKnowledgeIndex(input.knowledge),
    audit: opsAuditSummary(input.audit),
    emergencyPause: opsEmergencyPause(),
    lanes: laneStatusRollup(lanes),
    next: nextLane(lanes),
    integration: integrationChecklist(lanes, input.integration),
    runtime: 'NOT_ACTIVATED', dispatch: 'HOLD',
    canExecute: false, execution: 'DISABLED',
    label: 'Ops Mission Control: record only. No fabricated running, '
      + 'health, allocation, or readiness; emergency pause LOCKED_GATE '
      + 'owner only; execution DISABLED.',
  };
}

export function opsMissionControlViolations(s: OpsSnapshot): string[] {
  const v: string[] = [];
  if (s.canExecute !== false || s.execution !== 'DISABLED') {
    v.push('execution-not-disabled');
  }
  if (s.runtime !== 'NOT_ACTIVATED' || s.dispatch !== 'HOLD') {
    v.push('runtime-or-dispatch-moved');
  }
  if (s.emergencyPause.state !== 'LOCKED_GATE'
      || s.emergencyPause.performed !== false
      || s.emergencyPause.ownerOnly !== true) v.push('emergency-pause-unlocked');
  if (s.next.autoStart !== false) v.push('queue-auto-start');
  if (s.integration.state === 'READY'
      && (s.integration.blockers.length > 0
        || s.lanes.unaccounted.length > 0
        || s.lanes.unmeasured.length > 0)) v.push('ready-with-unaccounted-lanes');
  if (s.health.overall === 'HEALTHY_MEASURED'
      && s.health.partition.MEASURED_OK === 0) v.push('healthy-without-measurement');
  const laneTotal = Object.values(s.lanes.partition).reduce((a, b) => a + b, 0);
  if (laneTotal !== s.lanes.total) v.push('lane-partition-inexact');
  return v;
}
