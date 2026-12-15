/* STAR Command depth 2 (Overnight Lane 16, 2026-12-15).
 * Single home shared web + Expo mobile: hierarchy depth, Tribe
 * assignment boards (roles are ASSIGNMENTS, never identities),
 * heartbeat board summary, Bot DNA depth, and mission dispatch
 * PREPARE-only packages. Recorded state only: unrecorded reads
 * UNASSIGNED / NO_DATA / NOT_CONNECTED, never invented activity.
 * MANASSEH canonical, DAN legacy alias (owner ruling Dec 14).
 * CAN_EXECUTE=false; bots prepare, owner approves/signs. */
import { CANONICAL_TRIBE, APPROVED_ANGELS } from './bot-presence-v4';
import { resolvePrincipalAlias, samePrincipalId } from './principal-aliases';

export const STAR_DEPTH2_EXECUTION = 'DISABLED' as const;
export const HEARTBEAT_FRESH_MS = 60_000;

/** Sovereign role names map as ASSIGNMENTS under Tribe seats.
 *  PROPOSED mapping only — a seat reads assigned solely from a
 *  recorded assignment; this catalogue never assigns anyone. */
export const ROLE_ASSIGNMENT_CATALOGUE = [
  { role: 'ATHENA', tribe: 'JUDAH', domain: 'Strategy / command support' },
  { role: 'TITAN', tribe: 'REUBEN', domain: 'Infrastructure strength' },
  { role: 'VULCAN', tribe: 'GAD', domain: 'Building / forge' },
  { role: 'MERCURY', tribe: 'ASHER', domain: 'Routing / commerce' },
  { role: 'ORACLE', tribe: 'NAPHTALI', domain: 'Research / foresight' },
  { role: 'SENTINEL', tribe: 'MANASSEH', domain: 'Security watch' },
  { role: 'LEDGER', tribe: 'SIMEON', domain: 'Records / audit' },
  { role: 'ARGUS', tribe: 'LEVI', domain: 'Monitoring' },
  { role: 'VOYAGER', tribe: 'ISSACHAR', domain: 'Discovery / exploration' },
  { role: 'HARBOR', tribe: 'ZEBULUN', domain: 'Markets / ports of trade' },
  { role: 'FORGE', tribe: 'JOSEPH', domain: 'Operations building' },
  { role: 'ARCHIVIST', tribe: 'BENJAMIN', domain: 'Knowledge archive' },
] as const;
export const ROLE_CATALOGUE_STATE = 'PROPOSED_NOT_ASSIGNED' as const;

export interface Depth2Assignment { currentRole: string | null; currentTask: string | null }
export interface Depth2Mission { title: string; principalId: string | null; state: string; approvalStatus: string }
export interface Depth2Worker {
  workerId: string; name: string; parentPrincipalId: string;
  missionId: string | null; lifecycle: string; lastHeartbeatAt: number | null;
  permissions: string[]; maxWorkers: number;
}

export interface TribeAssignmentRow {
  id: string; name: string;
  recordedAssignment: string; // recorded role or UNASSIGNED
  proposedRole: string; // catalogue only, never claimed assigned
  currentTask: string | null;
  missionsRecorded: number; missionsAwaitingOwner: number;
  workersRecorded: number; workersActive: number;
  display: string;
}

/** Alias-safe: legacy tribe-dan missions/workers/assignments
 *  resolve to MANASSEH — one seat, one census, no split. */
export function tribeAssignmentBoard(
  assignments: Record<string, Depth2Assignment | undefined>,
  missions: Depth2Mission[],
  workers: Depth2Worker[],
  nowMs: number,
): TribeAssignmentRow[] {
  const canonAssignments: Record<string, Depth2Assignment | undefined> = {};
  for (const [k, v] of Object.entries(assignments)) canonAssignments[resolvePrincipalAlias(k)] = v;
  return CANONICAL_TRIBE.map((name) => {
    const id = `tribe-${name.toLowerCase()}`;
    const a = canonAssignments[id];
    const mine = missions.filter((m) => m.principalId && samePrincipalId(m.principalId, id));
    const myWorkers = workers.filter((w) => samePrincipalId(w.parentPrincipalId, id));
    const active = myWorkers.filter((w) => w.lifecycle !== 'ARCHIVED'
      && w.lastHeartbeatAt !== null && nowMs - w.lastHeartbeatAt <= HEARTBEAT_FRESH_MS).length;
    const recordedAssignment = a?.currentRole ?? 'UNASSIGNED';
    const proposedRole = ROLE_ASSIGNMENT_CATALOGUE.find((r) => r.tribe === name)?.role ?? 'NONE_PROPOSED';
    return {
      id, name, recordedAssignment, proposedRole,
      currentTask: a?.currentTask ?? null,
      missionsRecorded: mine.length,
      missionsAwaitingOwner: mine.filter((m) => m.approvalStatus === 'PENDING').length,
      workersRecorded: myWorkers.length, workersActive: active,
      display: `${name} · ${recordedAssignment}${recordedAssignment === 'UNASSIGNED' ? ` (proposed ${proposedRole}, not assigned)` : ''} · ${mine.length} mission(s) · ${myWorkers.length} worker(s), ${active} active (fresh heartbeat only)`,
    };
  });
}

export interface HeartbeatSummary {
  recorded: number; active: number; stale: number; neverBeat: number; archived: number;
  state: 'CONNECTED' | 'NOT_CONNECTED'; display: string;
}
export function heartbeatSummary(workers: Depth2Worker[], nowMs: number): HeartbeatSummary {
  const archived = workers.filter((w) => w.lifecycle === 'ARCHIVED').length;
  const live = workers.filter((w) => w.lifecycle !== 'ARCHIVED');
  const active = live.filter((w) => w.lastHeartbeatAt !== null && nowMs - w.lastHeartbeatAt <= HEARTBEAT_FRESH_MS).length;
  const stale = live.filter((w) => w.lastHeartbeatAt !== null && nowMs - w.lastHeartbeatAt > HEARTBEAT_FRESH_MS).length;
  const neverBeat = live.filter((w) => w.lastHeartbeatAt === null).length;
  return {
    recorded: workers.length, active, stale, neverBeat, archived,
    state: active > 0 ? 'CONNECTED' : 'NOT_CONNECTED',
    display: workers.length === 0
      ? 'WORKERS ACTIVE 0 · NOT_CONNECTED — no worker recorded yet; heartbeat evidence fills this board'
      : `WORKERS ACTIVE ${active} · ${stale} stale · ${neverBeat} never beat · ${archived} archived (fresh ≤60s only counts)`,
  };
}

export interface DnaDepthCard {
  workerId: string; name: string; parent: string; missionId: string | null;
  permissions: string[]; maxWorkers: number; heartbeat: string; line: string;
}
export function dnaDepthCards(workers: Depth2Worker[], nowMs: number): DnaDepthCard[] {
  return workers.map((w) => {
    const parent = resolvePrincipalAlias(w.parentPrincipalId);
    const heartbeat = w.lifecycle === 'ARCHIVED' ? 'ARCHIVED'
      : w.lastHeartbeatAt === null ? 'NOT_CONNECTED — no heartbeat recorded'
      : nowMs - w.lastHeartbeatAt <= HEARTBEAT_FRESH_MS ? 'CONNECTED — fresh heartbeat'
      : 'STALE — older than 60s, not claimed active';
    return {
      workerId: w.workerId, name: w.name, parent, missionId: w.missionId,
      permissions: [...w.permissions], maxWorkers: w.maxWorkers, heartbeat,
      line: `${w.name} · under ${parent} · mission ${w.missionId ?? 'NONE_RECORDED'} · ceiling ${w.permissions.join(', ') || 'NONE'} · maxWorkers ${w.maxWorkers} · ${heartbeat} · cost UNKNOWN, reputation UNMEASURED until recorded`,
    };
  });
}

export interface DispatchPackage {
  kind: 'MISSION_DISPATCH'; state: 'PREPARED'; summary: string;
  detail: Record<string, string | null>;
  approvalGate: 'OWNER_APPROVAL_REQUIRED'; execution: string; preparedAt: number;
}
/** Mission dispatch is PREPARE-only: STAR drafts the dispatch,
 *  owner approves, runtime core executes. Refuses Angels as
 *  parents, unknown Tribes, TRANSACTIONAL, missing mission. */
export function prepareMissionDispatch(input: {
  missionId: string | null; missionTitle: string;
  tribeId: string; workerName: string | null;
  permissions: string[]; nowMs: number;
}): { pkg: DispatchPackage | null; refusal: string | null } {
  if (!input.missionId) return { pkg: null, refusal: 'Dispatch refused: no mission selected.' };
  const tribeId = resolvePrincipalAlias(input.tribeId);
  if (tribeId.startsWith('angel-')) return { pkg: null, refusal: 'Dispatch refused: Angels are oversight, never dispatch parents.' };
  if (!CANONICAL_TRIBE.some((n) => `tribe-${n.toLowerCase()}` === tribeId)) {
    return { pkg: null, refusal: `Dispatch refused: ${input.tribeId} is not a canonical Tribe seat.` };
  }
  if (input.permissions.includes('TRANSACTIONAL')) {
    return { pkg: null, refusal: 'Dispatch refused: TRANSACTIONAL is validated, never granted.' };
  }
  const worker = input.workerName ?? 'NAME_PENDING';
  return {
    refusal: null,
    pkg: {
      kind: 'MISSION_DISPATCH', state: 'PREPARED',
      summary: `Dispatch ${worker} under ${tribeId} for mission ${input.missionId} (${input.missionTitle})`,
      detail: { missionId: input.missionId, tribeId, workerName: worker, permissions: input.permissions.join(', ') || 'INFORMATIONAL, READ_ONLY (default ceiling)' },
      approvalGate: 'OWNER_APPROVAL_REQUIRED',
      execution: 'RUNTIME_CORE — prepare only; nothing dispatches from this surface alone',
      preparedAt: input.nowMs,
    },
  };
}

export function hierarchyDepth(workers: Depth2Worker[], departmentCount: number | null) {
  const micro = workers.filter((w) => w.maxWorkers === 0).length;
  return [
    { level: 'OWNER', count: 1, line: 'Sovereign — approves and signs.' },
    { level: 'STAR', count: 1, line: 'Command above the Tribes.' },
    { level: 'TRIBES', count: CANONICAL_TRIBE.length, line: '12 seats JUDAH..BENJAMIN, MANASSEH canonical.' },
    { level: 'ANGELS', count: APPROVED_ANGELS.length, line: '7 oversight, separate registry, never parents.' },
    { level: 'DEPARTMENTS', count: departmentCount, line: departmentCount === null ? 'UNKNOWN — not derived here' : `${departmentCount} recorded Divisions under Tribes.` },
    { level: 'WORKERS', count: workers.length, line: workers.length === 0 ? '0 recorded — fills only through missions.' : 'Recorded workers.' },
    { level: 'MICRO_WORKERS', count: null as number | null, line: `Parent-scoped single-purpose; ${micro} recorded worker(s) carry maxWorkers 0 (no cascade).` },
  ];
}

export function starDepth2HonestyViolations(): string[] {
  const bad: string[] = [];
  if (STAR_DEPTH2_EXECUTION !== 'DISABLED') bad.push('execution-not-disabled');
  if (ROLE_ASSIGNMENT_CATALOGUE.length !== 12) bad.push('role-catalogue-not-12');
  if (new Set(ROLE_ASSIGNMENT_CATALOGUE.map((r) => r.tribe)).size !== 12) bad.push('role-catalogue-tribe-dup');
  const cold = tribeAssignmentBoard({}, [], [], 0);
  if (cold.length !== 12 || cold.some((r) => r.recordedAssignment !== 'UNASSIGNED')) bad.push('cold-board-invents-assignment');
  if (heartbeatSummary([], 0).active !== 0) bad.push('cold-heartbeat-active');
  const dan = tribeAssignmentBoard(
    { 'tribe-dan': { currentRole: 'Security', currentTask: null } },
    [{ title: 'legacy', principalId: 'tribe-dan', state: 'DRAFT', approvalStatus: 'PENDING' }],
    [], 0,
  ).find((r) => r.name === 'MANASSEH');
  if (!dan || dan.recordedAssignment !== 'Security' || dan.missionsRecorded !== 1) bad.push('dan-alias-not-resolved-to-manasseh');
  return bad;
}
