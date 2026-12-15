/**
 * MTI6 — Work Ledger read-only bridge (W4 / F4, MAP §6.2 Phase 1).
 *
 * The bridge reads the three localStorage stores and presents them
 * as Ledger-shaped Work Items in Mission Control views, labelled
 * `source: BRIDGE (localStorage, this device only)` with `fetchedAt`
 * and freshness. The bridge NEVER writes to the Ledger and NEVER
 * writes back to localStorage — it has no write path at all. A
 * bridged item cannot be approved, transitioned, routed, or assigned
 * through the bridge; those actions require a Ledger Work Item.
 *
 * READ-ONLY BY CONSTRUCTION: this module exports no function that
 * writes to any store. The mapping (§6.3) flags gaps instead of
 * papering over them: a gap stays a gap, labelled, with the original
 * preserved in `importedRecord` at import time (Phase 2, NOT this
 * build — Phase 2 needs Daniel's explicit approval for that step).
 *
 * NOTHING HERE TOUCHES INDEXEDDB. IndexedDB migration stays
 * owner-gated (Foundation MAP §2.4 item 6); the probe contents are
 * UNVERIFIED and are not inventoried here.
 *
 * The mapping functions are pure (they take parsed records), so the
 * migration dry-run test can run them against fixture copies of the
 * three stores without touching a live browser profile.
 */

import { MISSION_ASSIGNMENT_STORE_KEY, MISSION_STORE_KEY } from './missions';
import { isLegacyPrincipalAlias, resolvePrincipalAlias } from './principal-aliases';
import { TASK_STORE_KEY } from './worker-tasks';
import {
  PRIORITY_LABEL_TO_ENUM,
  mintWorkId,
  type WorkItem,
  type WorkStatus,
} from './work-ledger';

export const BRIDGE_SOURCE_LABEL = 'BRIDGE (localStorage, this device only)';

/** A view workId must be unique within a bridge read: two missions
 *  with the same title must not collide. The suffix is a short hash
 *  of the source record id (deterministic, so the same record maps
 *  to the same view id on every read). */
export function bridgeWorkId(title: string, sourceId: string, nowMs: number): string {
  let hash = 0;
  for (let i = 0; i < sourceId.length; i += 1) {
    hash = (hash * 31 + sourceId.charCodeAt(i)) >>> 0;
  }
  return mintWorkId(title, { nowMs, random: hash.toString(36).padStart(4, '0').slice(-4) });
}

/** The three stores the bridge reads. The keys are re-exported
 *  from their owning modules so a rename in the source breaks this
 *  import instead of silently drifting. */
export const BRIDGE_STORE_KEYS = {
  missions: MISSION_STORE_KEY,
  assignments: MISSION_ASSIGNMENT_STORE_KEY,
  tasks: TASK_STORE_KEY,
} as const;

/** One flagged gap in a bridged item. Gaps are reported, never
 *  silently filled (MAP §6.3). */
export interface BridgeGap {
  field: string;
  reason: string;
}

/** A Ledger-shaped view of a local record, with its provenance and
 *  its gaps attached. `item` is a VIEW, not a Ledger Work Item: its
 *  `workId` is minted for the view (the mapping table old id → new
 *  workId is a Ledger artifact at import time, Phase 2) and its
 *  `provenance.source` names the local store and key. */
export interface BridgedWorkItem {
  item: WorkItem;
  /** The local record this view was mapped from, preserved verbatim
   *  so nothing is lost in translation. */
  importedRecord: unknown;
  gaps: BridgeGap[];
  /** ms epoch when this view was read. */
  fetchedAt: number;
}

/** The assignment states (6) map to the Ledger's assignmentState
 *  (s21 §2). The mission states (8) map to the Ledger's status. */
const MISSION_STATE_TO_STATUS: Record<string, WorkStatus> = {
  DRAFT: 'DRAFT',
  QUEUED: 'QUEUED',
  ACTIVE: 'ACTIVE',
  BLOCKED: 'BLOCKED',
  PAUSED: 'PAUSED',
  COMPLETE: 'COMPLETE',
  FAILED: 'FAILED',
  CANCELED: 'CANCELED',
};

/** Task states (9) map to the Ledger's status by meaning. A task in
 *  UNASSIGNED has no Ledger status yet — it lands as DRAFT with a
 *  gap flag, never forced into a lifecycle state it never held. */
const TASK_STATE_TO_STATUS: Record<string, WorkStatus | 'DRAFT_WITH_GAP'> = {
  UNASSIGNED: 'DRAFT_WITH_GAP',
  QUEUED: 'QUEUED',
  WAITING: 'QUEUED',
  ACTIVE: 'ACTIVE',
  BLOCKED: 'BLOCKED',
  PAUSED: 'PAUSED',
  COMPLETE: 'COMPLETE',
  FAILED: 'FAILED',
  CANCELED: 'CANCELED',
};

function toMs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : parsed;
  }
  return null;
}

function baseBridgedItem(opts: {
  workId: string;
  title: string;
  objective: string;
  status: WorkStatus;
  nowMs: number;
  source: string;
  sourceRef: string;
  importedRecord: unknown;
  gaps: BridgeGap[];
}): BridgedWorkItem {
  const item: WorkItem = {
    workId: opts.workId,
    parentWorkId: null,
    missionId: opts.workId,
    kind: 'MISSION',
    title: opts.title,
    objective: opts.objective,
    scope: '',
    originatingInstruction: null,
    instructionSource: 'PARENT_MISSION',
    instructionRef: opts.sourceRef,
    starInterpretation: null,
    classification: null,
    tribe: null,
    division: null,
    divisionNote: null,
    supervisorId: null,
    workerId: null,
    microWorkerIds: [],
    assignmentState: 'UNASSIGNED',
    assignedAt: null,
    assignmentUpdatedAt: null,
    status: opts.status,
    schedulingState: 'HELD',
    priority: 'MEDIUM',
    rankRequired: null,
    capabilitiesRequired: [],
    capabilityLadderLevel: null,
    permissionLevel: 'READ',
    permissionDomain: null,
    dependsOn: [],
    dependents: [],
    routingDecision: null,
    routingOrder: null,
    queueOrder: null,
    reviewWindow: null,
    timeBound: null,
    costEstimate: null,
    costActual: null,
    quotaWindow: null,
    workspace: null,
    branch: null,
    artifacts: [],
    completionEvidence: null,
    testEvidence: null,
    securityEvidence: null,
    failureRecord: null,
    blocker: null,
    pauseRecord: null,
    cancelRecord: null,
    approvalStatus: 'PENDING',
    approvals: [],
    ownerGatedDecisions: [],
    approvalRequired: true,
    ownerDecisionRequired: null,
    multiStepApproval: null,
    provenance: {
      source: opts.source,
      sourceRef: opts.sourceRef,
      fetchedAt: opts.nowMs,
      freshness: 'bridge-read',
      truth: 'UNVERIFIED',
      note: 'Bridged view of a local record — the Ledger is not the authority for this item until Phase 2 cutover.',
    },
    history: [],
    auditChain: {
      prevHash: 'GENESIS',
      hash: 'GENESIS',
      chainPosition: 0,
      chainStatus: 'LEGACY',
      chainNote: 'Bridged item: no Ledger chain exists for local records.',
    },
    auditRefs: [],
    createdAt: opts.nowMs,
    updatedAt: opts.nowMs,
    createdBy: {
      actorKind: 'system',
      actorId: 'work-ledger-bridge',
      sessionRef: 'UNVERIFIED — no F1 session (bridge read)',
      tokenRef: null,
    },
    version: 1,
    retention: 'OPERATIONAL',
    supersedes: null,
    supersededBy: null,
  };
  return { item, importedRecord: opts.importedRecord, gaps: opts.gaps, fetchedAt: opts.nowMs };
}

/** Map one mission record (mti6_missions_v1) to a bridged Work
 *  Item. Gaps flagged, never filled (§6.3). */
export function bridgeMission(
  record: Record<string, unknown>,
  nowMs: number = Date.now(),
): BridgedWorkItem {
  const gaps: BridgeGap[] = [];
  const id = typeof record.id === 'string' ? record.id : 'unknown';
  const title = typeof record.title === 'string' ? record.title : '(untitled mission)';
  const objective =
    typeof record.objective === 'string' && record.objective.trim().length > 0
      ? record.objective
      : '(objective not recorded in the source store)';
  if (typeof record.objective !== 'string' || record.objective.trim().length === 0) {
    gaps.push({ field: 'objective', reason: 'The local mission store does not require an objective; the Ledger does before QUEUED.' });
  }
  gaps.push({
    field: 'originatingInstruction',
    reason: 'The verbatim instruction is not recorded in the source store — recorded as null, never invented.',
  });
  gaps.push({
    field: 'starInterpretation',
    reason: 'STAR interpretation is not recorded in the source store — recorded as null, never invented.',
  });
  gaps.push({
    field: 'parentWorkId',
    reason: 'Mission chains do not exist in the local stores — imported items land as root missions.',
  });
  gaps.push({
    field: 'costActual',
    reason: 'No measured spend exists anywhere — null on import.',
  });
  const rawState = typeof record.state === 'string' ? record.state : 'DRAFT';
  const status = MISSION_STATE_TO_STATUS[rawState];
  if (!status) {
    gaps.push({ field: 'status', reason: `Source state ${rawState} has no Ledger target — flagged for Daniel, not forced.` });
  }
  const bridged = baseBridgedItem({
    workId: bridgeWorkId(title, id, nowMs),
    title,
    objective,
    status: status ?? 'DRAFT',
    nowMs,
    source: `localStorage:${MISSION_STORE_KEY}:${id}`,
    sourceRef: id,
    importedRecord: record,
    gaps,
  });
  const item = bridged.item;
  if (typeof record.principalId === 'string' && record.principalId) {
    // DAN → MANASSEH (owner ruling 2026-12-14): bridged items
    // carry the canonical principal; the legacy alias is
    // resolved at this boundary, never recorded as a profile.
    if (isLegacyPrincipalAlias(record.principalId)) {
      gaps.push({
        field: 'tribe',
        reason: `principalId ${record.principalId} is a legacy alias — resolved to tribe-manasseh (MANASSEH canonical, owner ruling 2026-12-14).`,
      });
    }
    item.tribe = resolvePrincipalAlias(record.principalId) as WorkItem['tribe'];
  }
  if (typeof record.priority === 'string') {
    item.priority = PRIORITY_LABEL_TO_ENUM[record.priority] ?? 'MEDIUM';
  }
  if (Array.isArray(record.dependsOn)) {
    item.dependsOn = record.dependsOn.filter((d): d is string => typeof d === 'string');
  }
  if (typeof record.completionEvidence === 'string' && record.completionEvidence) {
    item.completionEvidence = {
      summary: record.completionEvidence,
      artifactRefs: [],
      testEvidenceRefs: [],
      securityEvidenceRefs: [],
      costRecord: null,
      acceptedByOwner: false,
    };
  }
  if (item.status === 'COMPLETE' && !item.completionEvidence) {
    gaps.push({
      field: 'completionEvidence',
      reason: 'Item is COMPLETE with null completionEvidence — flagged as malformed on import; the Ledger COMPLETE rule is not relaxed for imports.',
    });
  }
  const createdAt = toMs(record.createdAt);
  const updatedAt = toMs(record.updatedAt);
  if (createdAt !== null) item.createdAt = createdAt;
  if (updatedAt !== null) item.updatedAt = updatedAt;
  if (Array.isArray(record.history)) {
    item.history = record.history
      .filter((h): h is Record<string, unknown> => typeof h === 'object' && h !== null)
      .map((h, i) => {
        const at = toMs(h.at) ?? item.createdAt;
        const from = typeof h.from === 'string' ? (h.from as WorkStatus) : null;
        const to = typeof h.to === 'string' ? (h.to as WorkStatus) : item.status;
        return {
          workId: item.workId,
          seq: i,
          at,
          from,
          to,
          note: typeof h.note === 'string' ? h.note : '',
          actor: 'bridge',
          prevHash: 'GENESIS',
          hash: 'GENESIS',
        };
      });
  }
  if (record.approvalStatus === 'APPROVED' || record.approvalStatus === 'DENIED') {
    item.approvalStatus = record.approvalStatus;
  }
  return bridged;
}

/** Map one assignment record (mti6_mission_assignments_v1) to a
 *  bridged Work Item. Assignments join missions by missionId; the
 *  bridged item carries the assignment state and the link. */
export function bridgeAssignment(
  record: Record<string, unknown>,
  nowMs: number = Date.now(),
): BridgedWorkItem {
  const gaps: BridgeGap[] = [
    {
      field: 'originatingInstruction',
      reason: 'The verbatim instruction is not recorded in the source store — recorded as null, never invented.',
    },
    {
      field: 'status',
      reason: 'Assignment states are assignment states, not mission states — carried as assignmentState; the mission status comes from the linked mission.',
    },
  ];
  const id = typeof record.id === 'string' ? record.id : 'unknown';
  const missionId = typeof record.missionId === 'string' ? record.missionId : null;
  const bridged = baseBridgedItem({
    workId: bridgeWorkId(`assignment-${id}`, id, nowMs),
    title: `Assignment ${id}`,
    objective: missionId ? `Assignment for mission ${missionId}` : 'Assignment (mission link missing)',
    status: 'QUEUED',
    nowMs,
    source: `localStorage:${MISSION_ASSIGNMENT_STORE_KEY}:${id}`,
    sourceRef: id,
    importedRecord: record,
    gaps,
  });
  const item = bridged.item;
  item.kind = 'TASK';
  if (missionId) item.missionId = missionId;
  if (typeof record.principalId === 'string' && record.principalId) {
    item.tribe = record.principalId as WorkItem['tribe'];
  }
  const rawState = typeof record.state === 'string' ? record.state : 'UNASSIGNED';
  const assignmentStates = ['UNASSIGNED', 'ASSIGNED', 'ACTIVE', 'PAUSED', 'COMPLETE', 'FAILED', 'RELEASED'] as const;
  if ((assignmentStates as readonly string[]).includes(rawState)) {
    item.assignmentState = rawState as WorkItem['assignmentState'];
  } else {
    gaps.push({ field: 'assignmentState', reason: `Source state ${rawState} has no Ledger target — flagged for Daniel, not forced.` });
  }
  // workerId is ALWAYS null in WF-2 — recorded honestly, never invented.
  item.workerId = null;
  const assignedAt = toMs(record.assignedAt);
  const updatedAt = toMs(record.updatedAt);
  if (assignedAt !== null) item.assignedAt = assignedAt;
  if (updatedAt !== null) {
    item.assignmentUpdatedAt = updatedAt;
    item.updatedAt = updatedAt;
  }
  return bridged;
}

/** Map one worker-task record (mti6_worker_tasks_v1) to a bridged
 *  Work Item. */
export function bridgeWorkerTask(
  record: Record<string, unknown>,
  nowMs: number = Date.now(),
): BridgedWorkItem {
  const gaps: BridgeGap[] = [
    {
      field: 'originatingInstruction',
      reason: 'The verbatim instruction is not recorded in the source store — recorded as null, never invented.',
    },
    {
      field: 'workerId',
      reason: 'workerId is ALWAYS null in WF-2 — recorded honestly; no worker is invented.',
    },
  ];
  const id = typeof record.id === 'string' ? record.id : 'unknown';
  const title = typeof record.title === 'string' ? record.title : '(untitled task)';
  const rawState = typeof record.state === 'string' ? record.state : 'UNASSIGNED';
  const mapped = TASK_STATE_TO_STATUS[rawState];
  let status: WorkStatus = 'DRAFT';
  if (mapped === 'DRAFT_WITH_GAP') {
    gaps.push({
      field: 'status',
      reason: 'Task state UNASSIGNED has no Ledger lifecycle state yet — lands as DRAFT with this gap flagged, never forced.',
    });
  } else if (mapped) {
    status = mapped;
  } else {
    gaps.push({ field: 'status', reason: `Source state ${rawState} has no Ledger target — flagged for Daniel, not forced.` });
  }
  const bridged = baseBridgedItem({
    workId: bridgeWorkId(title, id, nowMs),
    title,
    objective: typeof record.completion === 'string' && record.completion ? record.completion : title,
    status,
    nowMs,
    source: `localStorage:${TASK_STORE_KEY}:${id}`,
    sourceRef: id,
    importedRecord: record,
    gaps,
  });
  const item = bridged.item;
  item.kind = 'TASK';
  if (typeof record.tribeId === 'string' && record.tribeId) {
    item.tribe = record.tribeId as WorkItem['tribe'];
  }
  if (typeof record.missionId === 'string' && record.missionId) {
    item.missionId = record.missionId;
  }
  if (Array.isArray(record.dependencies)) {
    item.dependsOn = record.dependencies.filter((d): d is string => typeof d === 'string');
  }
  if (typeof record.completionEvidence === 'string' && record.completionEvidence) {
    item.completionEvidence = {
      summary: record.completionEvidence,
      artifactRefs: [],
      testEvidenceRefs: [],
      securityEvidenceRefs: [],
      costRecord: null,
      acceptedByOwner: false,
    };
  }
  if (item.status === 'COMPLETE' && !item.completionEvidence) {
    gaps.push({
      field: 'completionEvidence',
      reason: 'Item is COMPLETE with null completionEvidence — flagged as malformed on import; the Ledger COMPLETE rule is not relaxed for imports.',
    });
  }
  const createdAt = toMs(record.createdAt);
  const updatedAt = toMs(record.updatedAt);
  if (createdAt !== null) item.createdAt = createdAt;
  if (updatedAt !== null) item.updatedAt = updatedAt;
  if (record.approvalStatus === 'APPROVED' || record.approvalStatus === 'DENIED') {
    item.approvalStatus = record.approvalStatus;
  }
  return bridged;
}

/** A storage reader for the bridge. The bridge reads through this
 *  interface so tests can pass fixture stores and the app can pass
 *  localStorage — the bridge itself never touches localStorage
 *  directly, and never writes anywhere. */
export interface BridgeStoreReader {
  readArray(key: string): unknown[];
}

export function localStorageBridgeReader(): BridgeStoreReader {
  return {
    readArray(key: string): unknown[] {
      try {
        const raw = globalThis.localStorage?.getItem(key);
        if (!raw) return [];
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    },
  };
}

export interface BridgeReadResult {
  missions: BridgedWorkItem[];
  assignments: BridgedWorkItem[];
  tasks: BridgedWorkItem[];
  /** Every gap across all three stores, so the Gate 1 review sees
   *  the whole gap list at once. */
  allGaps: BridgeGap[];
  fetchedAt: number;
}

/** Read all three stores and present them as Ledger-shaped views.
 *  Read-only: this function writes nothing, to any store. */
export function readBridge(
  reader: BridgeStoreReader,
  nowMs: number = Date.now(),
): BridgeReadResult {
  const missions = reader
    .readArray(BRIDGE_STORE_KEYS.missions)
    .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
    .map((r) => bridgeMission(r, nowMs));
  const assignments = reader
    .readArray(BRIDGE_STORE_KEYS.assignments)
    .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
    .map((r) => bridgeAssignment(r, nowMs));
  const tasks = reader
    .readArray(BRIDGE_STORE_KEYS.tasks)
    .filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null)
    .map((r) => bridgeWorkerTask(r, nowMs));
  const allGaps = [
    ...missions.flatMap((m) => m.gaps),
    ...assignments.flatMap((a) => a.gaps),
    ...tasks.flatMap((t) => t.gaps),
  ];
  return { missions, assignments, tasks, allGaps, fetchedAt: nowMs };
}

/** The First Mission Package seed inventory (MAP §6.2 step 4): a
 *  list for Daniel's review, NOT an import. One candidate seed Work
 *  Item per package document, with instructionSource
 *  FIRST_MISSION_PACKAGE and the document path in instructionRef.
 *  Nothing here writes to the Ledger. */
export function seedInventoryForPackage(
  documents: { path: string; title: string }[],
  nowMs: number = Date.now(),
): { workId: string; title: string; instructionSource: 'FIRST_MISSION_PACKAGE'; instructionRef: string }[] {
  return documents.map((doc) => ({
    workId: bridgeWorkId(doc.title, doc.path, nowMs),
    title: doc.title,
    instructionSource: 'FIRST_MISSION_PACKAGE' as const,
    instructionRef: doc.path,
  }));
}
