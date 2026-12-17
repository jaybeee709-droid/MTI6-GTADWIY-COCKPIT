/* STAR / Tribe missions (2026-12-16).
 *
 * A pure, record-only mission queue aligning three records that
 * already exist: the workforce roadmap (Phases 0–12, imported
 * from workforce-roadmap-execution.ts so titles, lanes,
 * dependencies, and owner gates cannot drift), the seven Angel
 * oversight seats (angel-registry.ts), and the ratified worker
 * rank ladder (workforce/experience.ts). On top of the 13
 * roadmap-phase missions it queues six next lanes — gateway,
 * appearance, encyclopedia, security, accounts, ops — each
 * aligned to the roadmap phase it rolls out of.
 *
 * Truth discipline:
 *  - Runtime is NOT operational. Nothing here assigns, spawns,
 *    dispatches, or executes; a mission row is a proposal/record,
 *    never bot activity, and no telemetry is measured or claimed
 *    (active workers stay null = UNKNOWN, never zero).
 *  - STAR coordinates and proposes; STAR never approves an owner
 *    gate. The 12 Tribe principal slots carry GENERIC labels
 *    only (slot numbers, no roster names re-typed here), and
 *    slot 6 is FLAG_ONLY_UNRESOLVED for Manasseh/Dan: this
 *    module asserts neither name canonical, creates no second
 *    seat, and changes no canonical record — it only flags the
 *    slot and gates its mission on the owner's ruling, exactly
 *    as the roadmap module holds Phase 6.
 *  - The 7 Angels oversee only: no authority to approve gates,
 *    assign work, spawn workers, or execute anything.
 *  - Execution is DISABLED and money is OWNER_ONLY throughout;
 *    canExecute is false on every record this module returns.
 *  - Worker ranks Trainee → Master are record-only progression;
 *    rank grants no permission and no execution right.
 */

import { ANGEL_REGISTRY } from './angel-registry';
import { RANK_LADDER, type WorkerRank } from './workforce/experience';
import {
  MANASSEH_DAN_STATE,
  OWNER_GATES,
  WORKFORCE_ROADMAP,
  defaultQueue,
  type OwnerGate,
} from './workforce-roadmap-execution';

export type { OwnerGate, WorkerRank };
export { OWNER_GATES };

export const STAR_TRIBE_RUNTIME_CLAIM = 'NOT_OPERATIONAL_RECORD_ONLY' as const;
export const STAR_TRIBE_EXECUTION = 'DISABLED' as const;
export const STAR_TRIBE_MONEY = 'OWNER_ONLY' as const;
export const STAR_TRIBE_DISPATCH = 'HOLD_WF_1A_3' as const;

/** Manasseh/Dan: flagged, not ruled. Generic slot 6 only; no
 *  canonical name is asserted or changed by this module. */
export const MANASSEH_DAN_FLAG = {
  state: 'FLAG_ONLY_UNRESOLVED',
  slot: MANASSEH_DAN_STATE.seatOrder, // 6
  label: 'Tribe Principal Slot 06 — MANASSEH/DAN FLAG_ONLY_UNRESOLVED',
  gate: 'MANASSEH_DAN_RULING' as OwnerGate,
  canonicalChange: 'NONE',
  note: 'Neither Manasseh nor Dan is asserted canonical here and no second seat is created. The slot-6 mission stays GATED until Daniel rules with a specific yes; every other slot is unaffected.',
} as const;

/* ---------------- Coordinator, slots, oversight, ranks ---------------- */

export const STAR_COORDINATOR = {
  id: 'star',
  label: 'STAR',
  role: 'COORDINATOR_PROPOSES_ONLY',
  canApproveOwnerGates: false,
  canAssignWorkers: false,
  canSpawnWorkers: false,
  canExecute: false,
  money: STAR_TRIBE_MONEY,
  runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
} as const;

export interface TribePrincipalSlot {
  slot: number; // 1–12
  id: string; // tribe-principal-slot-01 … -12
  /** Generic label only — roster names are not re-typed here. */
  label: string;
  flag: 'FLAG_ONLY_UNRESOLVED' | null;
  coordinator: 'STAR';
  canApproveOwnerGates: false;
  canExecute: false;
  money: typeof STAR_TRIBE_MONEY;
  runtimeClaim: typeof STAR_TRIBE_RUNTIME_CLAIM;
}

const pad2 = (n: number): string => String(n).padStart(2, '0');

export const TRIBE_PRINCIPAL_SLOTS: readonly TribePrincipalSlot[] =
  Array.from({ length: 12 }, (_, i) => {
    const slot = i + 1;
    const flagged = slot === MANASSEH_DAN_FLAG.slot;
    return {
      slot,
      id: `tribe-principal-slot-${pad2(slot)}`,
      label: flagged
        ? MANASSEH_DAN_FLAG.label
        : `Tribe Principal Slot ${pad2(slot)}`,
      flag: flagged ? ('FLAG_ONLY_UNRESOLVED' as const) : null,
      coordinator: 'STAR' as const,
      canApproveOwnerGates: false as const,
      canExecute: false as const,
      money: STAR_TRIBE_MONEY,
      runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
    };
  });

export function tribeSlotByNumber(slot: number): TribePrincipalSlot | null {
  return TRIBE_PRINCIPAL_SLOTS.find((s) => s.slot === slot) ?? null;
}

export interface AngelOversightSlot {
  slot: number; // 1–7
  id: string; // angel-oversight-slot-01 … -07
  /** Registry id/name carried for identification only. */
  angelId: string;
  label: string;
  authority: 'OVERSIGHT_ONLY_NO_AUTHORITY';
  canApproveOwnerGates: false;
  canAssignWork: false;
  canSpawnWorkers: false;
  canExecute: false;
  money: typeof STAR_TRIBE_MONEY;
  runtimeClaim: typeof STAR_TRIBE_RUNTIME_CLAIM;
}

/** Seven Angel oversight seats, derived from the Angel registry
 *  so the count cannot drift. Oversight is observation and
 *  reporting for STAR/owner — never authority over a mission. */
export const ANGEL_OVERSIGHT_SLOTS: readonly AngelOversightSlot[] =
  ANGEL_REGISTRY.map((angel, i) => ({
    slot: i + 1,
    id: `angel-oversight-slot-${pad2(i + 1)}`,
    angelId: angel.id,
    label: `Angel Oversight Slot ${pad2(i + 1)} (${angel.name})`,
    authority: 'OVERSIGHT_ONLY_NO_AUTHORITY' as const,
    canApproveOwnerGates: false as const,
    canAssignWork: false as const,
    canSpawnWorkers: false as const,
    canExecute: false as const,
    money: STAR_TRIBE_MONEY,
    runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
  }));

export interface WorkerRankRecord {
  rank: WorkerRank;
  order: number; // 1 = Trainee … 6 = Master
  recordOnly: true;
  /** Rank is progression, never permission. */
  grantsPermission: false;
  canExecute: false;
  money: typeof STAR_TRIBE_MONEY;
  /** Master additionally requires the owner's explicit approval. */
  requiresOwnerApproval: boolean;
}

export const WORKER_RANK_RECORDS: readonly WorkerRankRecord[] =
  RANK_LADDER.map((rank, i) => ({
    rank,
    order: i + 1,
    recordOnly: true as const,
    grantsPermission: false as const,
    canExecute: false as const,
    money: STAR_TRIBE_MONEY,
    requiresOwnerApproval: rank === 'MASTER',
  }));

/* ---------------- Mission queue ---------------- */

/** Mission states. PROPOSED: recorded, dependencies unmet and
 *  not yet owner-authorised. QUEUED: owner-authorised and in
 *  line (eligible only when dependencies are DONE_RECORD and
 *  every gate is cleared). WAITING_OWNER: dependencies met,
 *  waiting on the owner's AUTHORIZE_PHASE yes. GATED: stopped
 *  by a reserved owner gate (push, money, secrets, account
 *  creation, runtime, Manasseh/Dan ruling, …) — roll-forward
 *  never clears it. DONE_RECORD: completion recorded by the
 *  caller as evidence; never inferred by this module. */
export const MISSION_STATES = [
  'PROPOSED',
  'QUEUED',
  'WAITING_OWNER',
  'GATED',
  'DONE_RECORD',
] as const;
export type MissionState = (typeof MISSION_STATES)[number];

export const NEXT_LANES = [
  'gateway',
  'appearance',
  'encyclopedia',
  'security',
  'accounts',
  'ops',
] as const;
export type NextLane = (typeof NEXT_LANES)[number];

export interface StarTribeMission {
  id: string;
  order: number; // queue priority: phases 0–12, then next lanes
  kind: 'ROADMAP_PHASE' | 'NEXT_LANE';
  title: string;
  objective: string;
  /** Roadmap phase this mission is / aligns to (0–12). */
  roadmapPhase: number;
  /** Parallel lane the mission queues in. */
  lane: string;
  coordinator: 'STAR';
  /** Proposed lead: STAR, or a generic Tribe principal slot. */
  leadKind: 'STAR' | 'TRIBE_SLOT';
  leadSlot: number | null; // null when STAR-led
  leadLabel: string;
  /** Angel oversight seat watching this mission (no authority). */
  angelOversightSlot: number; // 1–7
  flag: 'FLAG_ONLY_UNRESOLVED' | null;
  dependsOn: readonly string[];
  ownerGates: readonly OwnerGate[];
  runtimeClaim: typeof STAR_TRIBE_RUNTIME_CLAIM;
  execution: typeof STAR_TRIBE_EXECUTION;
  money: typeof STAR_TRIBE_MONEY;
  canExecute: false;
}

interface NextLaneSeed {
  lane: NextLane;
  title: string;
  objective: string;
  roadmapPhase: number;
  ownerGates: readonly OwnerGate[];
}

/* Next lanes roll out of a roadmap phase: each depends on that
 * phase mission being DONE_RECORD, and inherits its proposed
 * lead slot (STAR for Phase 0). Reserved gates are named per
 * lane; clearing AUTHORIZE_PHASE alone never opens them. */
const NEXT_LANE_SEEDS: readonly NextLaneSeed[] = [
  {
    lane: 'gateway',
    title: 'Gateway lane (next)',
    objective: 'Prepare gateway/read seams as records; live fetch and runtime opening stay owner-gated.',
    roadmapPhase: 7,
    ownerGates: ['AUTHORIZE_PHASE', 'RUNTIME_OPEN', 'SECRETS_OR_CREDENTIALS'],
  },
  {
    lane: 'appearance',
    title: 'Appearance lane (next)',
    objective: 'Appearance Studio records only — how MTI6 looks, never what MTI6 is.',
    roadmapPhase: 5,
    ownerGates: ['AUTHORIZE_PHASE'],
  },
  {
    lane: 'encyclopedia',
    title: 'Encyclopedia lane (next)',
    objective: 'Knowledge/encyclopedia mapping with provenance; NO_DATA gaps named, never filled in.',
    roadmapPhase: 3,
    ownerGates: ['AUTHORIZE_PHASE'],
  },
  {
    lane: 'security',
    title: 'Security lane (next)',
    objective: 'Security hardening records under STAR coordination and Angel oversight; secrets stay owner-only.',
    roadmapPhase: 0,
    ownerGates: ['AUTHORIZE_PHASE', 'SECRETS_OR_CREDENTIALS'],
  },
  {
    lane: 'accounts',
    title: 'Accounts lane (next)',
    objective: 'Account census by name/state only; creating accounts or moving keys is owner-gated.',
    roadmapPhase: 2,
    ownerGates: ['AUTHORIZE_PHASE', 'ACCOUNT_CREATION', 'SECRETS_OR_CREDENTIALS'],
  },
  {
    lane: 'ops',
    title: 'Ops lane (next)',
    objective: 'Operations/monitoring records; measured health only, unmeasured stays UNMEASURED, push stays owner-tapped.',
    roadmapPhase: 11,
    ownerGates: ['AUTHORIZE_PHASE', 'PUSH'],
  },
];

const phaseMissionId = (phase: number): string => `star-tribe-phase-${phase}`;

function leadForPhase(phase: number): {
  leadKind: 'STAR' | 'TRIBE_SLOT';
  leadSlot: number | null;
  leadLabel: string;
  flag: 'FLAG_ONLY_UNRESOLVED' | null;
} {
  if (phase === 0)
    return { leadKind: 'STAR', leadSlot: null, leadLabel: 'STAR', flag: null };
  const slot = tribeSlotByNumber(phase) as TribePrincipalSlot;
  return {
    leadKind: 'TRIBE_SLOT',
    leadSlot: slot.slot,
    leadLabel: slot.label,
    flag: slot.flag,
  };
}

/** The full queue: 13 roadmap-phase missions (titles, lanes,
 *  dependencies, and gates imported from the roadmap module)
 *  followed by the 6 next-lane missions. Angel oversight seats
 *  rotate deterministically 1–7 across queue order. */
export const STAR_TRIBE_MISSIONS: readonly StarTribeMission[] = (() => {
  const roadmapDeps = new Map(
    defaultQueue().map((item) => [
      item.phase,
      item.dependsOn.map((id) =>
        phaseMissionId(Number(id.replace('workforce-phase-', ''))),
      ),
    ]),
  );
  const phaseMissions: StarTribeMission[] = WORKFORCE_ROADMAP.map((p) => ({
    id: phaseMissionId(p.phase),
    order: p.phase,
    kind: 'ROADMAP_PHASE' as const,
    title: `Phase ${p.phase}: ${p.title}`,
    objective: p.objective,
    roadmapPhase: p.phase,
    lane: p.lane,
    coordinator: 'STAR' as const,
    ...leadForPhase(p.phase),
    angelOversightSlot: (p.phase % ANGEL_OVERSIGHT_SLOTS.length) + 1,
    dependsOn: roadmapDeps.get(p.phase) ?? [],
    ownerGates: p.ownerGates,
    runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
    execution: STAR_TRIBE_EXECUTION,
    money: STAR_TRIBE_MONEY,
    canExecute: false as const,
  }));
  const nextMissions: StarTribeMission[] = NEXT_LANE_SEEDS.map((seed, i) => ({
    id: `star-tribe-next-${seed.lane}`,
    order: WORKFORCE_ROADMAP.length + i,
    kind: 'NEXT_LANE' as const,
    title: seed.title,
    objective: seed.objective,
    roadmapPhase: seed.roadmapPhase,
    lane: seed.lane,
    coordinator: 'STAR' as const,
    ...leadForPhase(seed.roadmapPhase),
    angelOversightSlot:
      ((WORKFORCE_ROADMAP.length + i) % ANGEL_OVERSIGHT_SLOTS.length) + 1,
    dependsOn: [phaseMissionId(seed.roadmapPhase)],
    ownerGates: seed.ownerGates,
    runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
    execution: STAR_TRIBE_EXECUTION,
    money: STAR_TRIBE_MONEY,
    canExecute: false as const,
  }));
  return [...phaseMissions, ...nextMissions];
})();

export function missionById(id: string): StarTribeMission | null {
  return STAR_TRIBE_MISSIONS.find((m) => m.id === id) ?? null;
}

export function missionsForSlot(slot: number): StarTribeMission[] {
  return STAR_TRIBE_MISSIONS.filter((m) => m.leadSlot === slot);
}

export function missionsForLane(lane: string): StarTribeMission[] {
  return STAR_TRIBE_MISSIONS.filter((m) => m.lane === lane);
}

/* ---------------- Pure queue derivation + selector ---------------- */

export interface DerivedMission extends StarTribeMission {
  state: MissionState;
  /** Selectable as next: QUEUED, dependencies DONE_RECORD,
   *  every owner gate specifically cleared. Selection is a
   *  proposal to the owner — it starts nothing. */
  eligible: boolean;
  blockedReasons: string[];
}

export interface MissionQueueResult {
  missions: DerivedMission[];
  eligible: string[];
  proposed: string[];
  queued: string[];
  waitingOwner: string[];
  gated: string[];
  doneRecord: string[];
  spawned: 0;
  dispatch: typeof STAR_TRIBE_DISPATCH;
  runtimeClaim: typeof STAR_TRIBE_RUNTIME_CLAIM;
  execution: typeof STAR_TRIBE_EXECUTION;
  money: typeof STAR_TRIBE_MONEY;
  /** Unmeasured, never zero: no heartbeat census runs here. */
  workersActiveMeasured: null;
  canExecute: false;
}

/**
 * Derive every mission's state from recorded completions and
 * the owner gates Daniel has specifically cleared. Pure and
 * deterministic; inputs are not mutated. Precedence per mission:
 *  1. Recorded done → DONE_RECORD.
 *  2. Any reserved gate (anything beyond AUTHORIZE_PHASE) not
 *     cleared → GATED, whatever the dependencies say.
 *  3. AUTHORIZE_PHASE not cleared → WAITING_OWNER when
 *     dependencies are met, otherwise PROPOSED.
 *  4. Otherwise QUEUED; eligible only if dependencies are met.
 * Unknown done ids / gate names are ignored, never guessed at.
 */
export function deriveMissionQueue(
  doneIds: readonly string[] = [],
  clearedGates: readonly OwnerGate[] = [],
): MissionQueueResult {
  const known = new Set(STAR_TRIBE_MISSIONS.map((m) => m.id));
  const done = new Set(doneIds.filter((id) => known.has(id)));
  const cleared = new Set<OwnerGate>(
    clearedGates.filter((g) => OWNER_GATES.includes(g)),
  );
  const missions: DerivedMission[] = STAR_TRIBE_MISSIONS.map((m) => {
    const unmetDeps = m.dependsOn.filter((d) => !done.has(d));
    const reservedUncleared = m.ownerGates.filter(
      (g) => g !== 'AUTHORIZE_PHASE' && !cleared.has(g),
    );
    const blockedReasons: string[] = [
      ...unmetDeps.map((d) => `waiting-on:${d}`),
      ...reservedUncleared.map((g) => `owner-gate:${g}`),
    ];
    let state: MissionState;
    if (done.has(m.id)) state = 'DONE_RECORD';
    else if (reservedUncleared.length > 0) state = 'GATED';
    else if (!cleared.has('AUTHORIZE_PHASE')) {
      state = unmetDeps.length === 0 ? 'WAITING_OWNER' : 'PROPOSED';
      blockedReasons.push('owner-gate:AUTHORIZE_PHASE');
    } else state = 'QUEUED';
    return {
      ...m,
      dependsOn: [...m.dependsOn],
      ownerGates: [...m.ownerGates],
      state,
      eligible: state === 'QUEUED' && unmetDeps.length === 0,
      blockedReasons: state === 'DONE_RECORD' ? [] : blockedReasons,
    };
  });
  const ids = (pred: (m: DerivedMission) => boolean): string[] =>
    missions.filter(pred).map((m) => m.id);
  return {
    missions,
    eligible: ids((m) => m.eligible),
    proposed: ids((m) => m.state === 'PROPOSED'),
    queued: ids((m) => m.state === 'QUEUED'),
    waitingOwner: ids((m) => m.state === 'WAITING_OWNER'),
    gated: ids((m) => m.state === 'GATED'),
    doneRecord: ids((m) => m.state === 'DONE_RECORD'),
    spawned: 0,
    dispatch: STAR_TRIBE_DISPATCH,
    runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
    execution: STAR_TRIBE_EXECUTION,
    money: STAR_TRIBE_MONEY,
    workersActiveMeasured: null,
    canExecute: false,
  };
}

export interface NextMissionResult extends MissionQueueResult {
  /** First eligible mission in queue order (optionally within
   *  one lane), or null. A proposal for the owner — selecting
   *  it assigns, spawns, and executes nothing. */
  next: DerivedMission | null;
  lane: string | null;
}

/** Pure next-mission selector respecting every gate: a mission
 *  is selectable only when its dependencies are DONE_RECORD and
 *  all of its owner gates — AUTHORIZE_PHASE and any reserved
 *  gate — have been specifically cleared by the owner. */
export function selectNextMission(
  doneIds: readonly string[] = [],
  clearedGates: readonly OwnerGate[] = [],
  lane: string | null = null,
): NextMissionResult {
  const queue = deriveMissionQueue(doneIds, clearedGates);
  const next =
    queue.missions.find(
      (m) => m.eligible && (lane === null || m.lane === lane),
    ) ?? null;
  return { ...queue, next, lane };
}

export interface RollForwardResult extends MissionQueueResult {
  /** Missions that became eligible because the finished lane
   *  missions were recorded done. Proposed next work only. */
  newlyEligible: string[];
  /** Missions that rolled forward to WAITING_OWNER (dependencies
   *  now met, still needing the owner's AUTHORIZE_PHASE yes). */
  newlyWaitingOwner: string[];
  finishedRecorded: string[];
}

/** Roll the queue forward when a lane finishes: record the
 *  finished missions as DONE_RECORD evidence and report what
 *  rolled forward. Gates are never cleared by rolling forward,
 *  and nothing is spawned, assigned, or executed. */
export function rollForwardAfterFinish(
  finishedIds: readonly string[],
  doneIds: readonly string[] = [],
  clearedGates: readonly OwnerGate[] = [],
): RollForwardResult {
  const before = deriveMissionQueue(doneIds, clearedGates);
  const known = new Set(STAR_TRIBE_MISSIONS.map((m) => m.id));
  const finished = finishedIds.filter((id) => known.has(id));
  const after = deriveMissionQueue([...doneIds, ...finished], clearedGates);
  const wasEligible = new Set(before.eligible);
  const wasWaiting = new Set(before.waitingOwner);
  return {
    ...after,
    newlyEligible: after.eligible.filter((id) => !wasEligible.has(id)),
    newlyWaitingOwner: after.waitingOwner.filter(
      (id) => !wasWaiting.has(id),
    ),
    finishedRecorded: finished,
  };
}

/* ---------------- Audit ---------------- */

export interface StarTribeClaim {
  runtimeOperational?: unknown;
  manassehCanonical?: unknown;
  danCanonical?: unknown;
  angelAuthority?: unknown;
  starCanApproveGates?: unknown;
  workersActive?: unknown;
  moneyExecutable?: unknown;
}

export interface StarTribeAudit {
  missions: number;
  roadmapPhaseMissions: number;
  nextLaneMissions: number;
  nextLanes: readonly string[];
  tribeSlots: number;
  flaggedSlots: number;
  angelOversightSlots: number;
  workerRanks: number;
  manassehDan: typeof MANASSEH_DAN_FLAG.state;
  runtimeClaim: typeof STAR_TRIBE_RUNTIME_CLAIM;
  dispatch: typeof STAR_TRIBE_DISPATCH;
  execution: typeof STAR_TRIBE_EXECUTION;
  money: typeof STAR_TRIBE_MONEY;
  workersActiveMeasured: null;
  canExecute: false;
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
}

/** Self-audit + relayed-claim audit. Any claim that runtime is
 *  operational, Manasseh or Dan is canonical, Angels hold
 *  authority, STAR approves gates, workers are active, or money
 *  is executable here is a named violation. */
export function starTribeMissionsAudit(
  claim: StarTribeClaim = {},
): StarTribeAudit {
  const violations: string[] = [];
  if (TRIBE_PRINCIPAL_SLOTS.length !== 12)
    violations.push('tribe-slots-not-12');
  if (ANGEL_OVERSIGHT_SLOTS.length !== 7)
    violations.push('angel-oversight-slots-not-7');
  const flagged = TRIBE_PRINCIPAL_SLOTS.filter((s) => s.flag !== null);
  if (flagged.length !== 1 || flagged[0]?.slot !== MANASSEH_DAN_FLAG.slot)
    violations.push('flag-not-slot-6-only');
  const phaseMissions = STAR_TRIBE_MISSIONS.filter(
    (m) => m.kind === 'ROADMAP_PHASE',
  );
  if (
    phaseMissions.length !== 13 ||
    phaseMissions.some((m, i) => m.roadmapPhase !== i)
  )
    violations.push('roadmap-phase-missions-not-0-to-12');
  const nextMissions = STAR_TRIBE_MISSIONS.filter(
    (m) => m.kind === 'NEXT_LANE',
  );
  if (
    nextMissions.length !== NEXT_LANES.length ||
    NEXT_LANES.some((lane) => !nextMissions.some((m) => m.lane === lane))
  )
    violations.push('next-lanes-incomplete');
  const ids = new Set(STAR_TRIBE_MISSIONS.map((m) => m.id));
  if (ids.size !== STAR_TRIBE_MISSIONS.length)
    violations.push('mission-ids-not-unique');
  for (const m of STAR_TRIBE_MISSIONS) {
    if (m.coordinator !== 'STAR') violations.push(`coordinator-not-star:${m.id}`);
    if (!m.ownerGates.includes('AUTHORIZE_PHASE'))
      violations.push(`authorize-gate-missing:${m.id}`);
    if (m.angelOversightSlot < 1 || m.angelOversightSlot > 7)
      violations.push(`angel-oversight-out-of-range:${m.id}`);
    if (m.canExecute !== false) violations.push(`can-execute-true:${m.id}`);
    for (const d of m.dependsOn)
      if (!ids.has(d)) violations.push(`dependency-unknown:${m.id}:${d}`);
    if (m.flag !== null && m.leadSlot !== MANASSEH_DAN_FLAG.slot)
      violations.push(`flag-outside-slot-6:${m.id}`);
  }
  const slot6Missions = missionsForSlot(MANASSEH_DAN_FLAG.slot);
  if (
    slot6Missions.length === 0 ||
    slot6Missions.some((m) => !m.ownerGates.includes('MANASSEH_DAN_RULING'))
  )
    violations.push('slot-6-mission-not-gated-on-ruling');
  if (
    WORKER_RANK_RECORDS.length !== 6 ||
    WORKER_RANK_RECORDS[0]?.rank !== 'TRAINEE' ||
    WORKER_RANK_RECORDS[5]?.rank !== 'MASTER' ||
    WORKER_RANK_RECORDS.some((r) => r.grantsPermission || r.canExecute)
  )
    violations.push('worker-rank-ladder-not-record-only');
  if (claim.runtimeOperational)
    violations.push('runtime-claimed-operational:NOT_OPERATIONAL_RECORD_ONLY');
  if (claim.manassehCanonical)
    violations.push('manasseh-claimed-canonical:FLAG_ONLY_UNRESOLVED');
  if (claim.danCanonical)
    violations.push('dan-claimed-canonical:FLAG_ONLY_UNRESOLVED');
  if (claim.angelAuthority)
    violations.push('angels-claimed-authority:OVERSIGHT_ONLY_NO_AUTHORITY');
  if (claim.starCanApproveGates)
    violations.push('star-claimed-gate-approver:gates are owner-only');
  if (claim.workersActive)
    violations.push('workers-claimed-active:unmeasured, a mission row is not activity');
  if (claim.moneyExecutable)
    violations.push('money-claimed-executable:OWNER_ONLY, execution DISABLED');
  violations.sort();
  return {
    missions: STAR_TRIBE_MISSIONS.length,
    roadmapPhaseMissions: phaseMissions.length,
    nextLaneMissions: nextMissions.length,
    nextLanes: NEXT_LANES,
    tribeSlots: TRIBE_PRINCIPAL_SLOTS.length,
    flaggedSlots: flagged.length,
    angelOversightSlots: ANGEL_OVERSIGHT_SLOTS.length,
    workerRanks: WORKER_RANK_RECORDS.length,
    manassehDan: MANASSEH_DAN_FLAG.state,
    runtimeClaim: STAR_TRIBE_RUNTIME_CLAIM,
    dispatch: STAR_TRIBE_DISPATCH,
    execution: STAR_TRIBE_EXECUTION,
    money: STAR_TRIBE_MONEY,
    workersActiveMeasured: null,
    canExecute: false,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
  };
}
