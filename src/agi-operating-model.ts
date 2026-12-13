/**
 * AGI Operating Model — core + persistent assignments
 * (Daniel, 2026-12-13: AGI direction; "Proceed" for this bunch).
 *
 * The chain of command, and nothing outside it:
 *
 *   DANIEL (owner, final approval)
 *     -> STAR (he/him — Chief Coordinator / Commander /
 *        Companion / Orchestrator; gatekeeper)
 *       -> the 12 canonical Tribe principals (identity permanent)
 *         -> specialists (ROLE LABELS only — assignments, never
 *            identities or invented bot names)
 *           -> workers (recorded worker tasks / server workers)
 *             -> WORLD ENGINE (the shared truth the work feeds)
 *
 * Angels stay in their separate registry — never Tribe members,
 * never in this chain as principals.
 *
 * Honesty law (enforced in the derivations below, not just copy):
 *  - STAR gatekeeps work / report / silent / summon. Findings are
 *    HELD by default and surface when Daniel summons them, except
 *    a confirmed urgent alert, which reports immediately.
 *  - The held-findings queue is built ONLY from recorded tasks:
 *    completed worker tasks carrying completion evidence, and
 *    server-tick task records carrying evidence. No record, no
 *    finding — the honest state is NO_FINDINGS.
 *  - "Researching…" is said ONLY while a real recorded task is
 *    ACTIVE (owner-recorded) or a server-tick record exists for
 *    that principal. Otherwise the line says no recorded work.
 *  - Communication modes Solo / Assisted / Collaborative /
 *    Council are a DERIVED label over the existing
 *    conversational-v3 participation levels (lead / active /
 *    observer / muted + response priority). There is no second
 *    competing setting: applying a mode writes levels into the
 *    one conversational-v3 store, and the mode is read back by
 *    deriving it from those levels.
 *  - Persistent assignments carry objective, QUALITATIVE priority
 *    (never a 0–100 score), frequency, dependencies, knowledge
 *    refs and a task queue. An assignment reads ACTIVE only when
 *    real machinery backs it AND evidence of that machinery is in
 *    hand (a server-tick run record, a harvester lane on that
 *    run, or measured RPC federation health). Aspirational work
 *    reads PLANNED / NOT_CONNECTED — lawful, labelled, never
 *    dressed as live. UNKNOWN is never zero.
 *  - Memory is the actual stored history (Bot Memory records and
 *    assignment history). Counts come from records in hand; an
 *    unmeasured input reads UNKNOWN, never 0.
 *  - Execution is DISABLED. Nothing here executes, signs,
 *    broadcasts, trades or moves money. IndexedDB stays v3 —
 *    assignments persist in localStorage only.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ROLE_LABELS, isAssignableRole } from './principal-assignments';
import { PRINCIPAL_JOBS } from './principal-jobs';
import type { WorkerTask } from './worker-tasks';
import type { ServerBotRun, ServerBotStatus } from './server-bot-runtime';
import type { BotMemoryRecord } from './bot-memory';
import {
  canSpeak,
  responseQueue,
  type ConversationalPrefs,
  type ParticipationLevel,
} from './conversational-v3';
import { HARVEST_LANES } from './bot-harvester-rotation';
import { ANGEL_REGISTRY } from './angel-registry';

export const AGI_EXECUTION = 'DISABLED' as const;

/* ------------------------------------------------------------------ */
/* Chain of command                                                    */
/* ------------------------------------------------------------------ */

export const STAR_PROFILE = {
  name: 'STAR',
  pronouns: 'he/him',
  titles: ['Chief Coordinator', 'Commander', 'Companion', 'Orchestrator'] as const,
  gatekeeperDuties: [
    'Gatekeeps work: routes Daniel\u2019s direction to the Tribe and holds the queue.',
    'Gatekeeps reporting: findings are held until Daniel summons them.',
    'Gatekeeps silence: no finding, no noise — NO_FINDINGS is said plainly.',
    'Gatekeeps summoning: he brings a principal forward only when Daniel calls or a confirmed urgent alert fires.',
  ],
  execution: AGI_EXECUTION,
} as const;

export interface AgiChainTier {
  id: 'DANIEL' | 'STAR' | 'TRIBE' | 'SPECIALISTS' | 'WORKERS' | 'WORLD_ENGINE';
  label: string;
  members: string[];
  note: string;
}

export const AGI_CHAIN: AgiChainTier[] = [
  {
    id: 'DANIEL',
    label: 'DANIEL',
    members: ['Daniel'],
    note: 'Owner. Final approval over architecture, production, destructive operations, financial execution, credentials and security.',
  },
  {
    id: 'STAR',
    label: 'STAR',
    members: ['STAR'],
    note: 'He/him. Chief Coordinator, Commander, Companion and Orchestrator. Gatekeeps work, reporting, silence and summoning.',
  },
  {
    id: 'TRIBE',
    label: 'TRIBE PRINCIPALS',
    members: TRIBE_PRINCIPALS.map((p) => p.displayName),
    note: 'The 12 canonical principals, Revelation-7 order. Identity is permanent; role and task are assignments only.',
  },
  {
    id: 'SPECIALISTS',
    label: 'SPECIALISTS',
    members: [...ROLE_LABELS],
    note: 'Specialist labels are ASSIGNMENTS a principal currently holds — never identities, never invented bot names.',
  },
  {
    id: 'WORKERS',
    label: 'WORKERS',
    members: ['Recorded worker tasks', 'Server-tick workers (one recorded worker per principal)'],
    note: 'Workers exist as records. In-page workers are a record system (0 live / NOT_CONNECTED); server workers exist only as tick records.',
  },
  {
    id: 'WORLD_ENGINE',
    label: 'WORLD ENGINE',
    members: ['World Engine'],
    note: 'The shared truth every recorded result feeds — provenance-carrying, UNKNOWN never zero, no single score.',
  },
];

/* ------------------------------------------------------------------ */
/* Communication modes — derived from conversational-v3, one store     */
/* ------------------------------------------------------------------ */

export type CommunicationMode = 'SOLO' | 'ASSISTED' | 'COLLABORATIVE' | 'COUNCIL';

export const COMMUNICATION_MODES: { id: CommunicationMode; label: string; note: string }[] = [
  { id: 'SOLO', label: 'SOLO', note: 'STAR alone speaks (lead); the Tribe observes or is muted.' },
  { id: 'ASSISTED', label: 'ASSISTED', note: 'STAR leads, one principal active beside him.' },
  { id: 'COLLABORATIVE', label: 'COLLABORATIVE', note: 'STAR leads, several principals active in response-priority order.' },
  { id: 'COUNCIL', label: 'COUNCIL', note: 'STAR leads, all 12 principals active — the full council.' },
];

const tribeNames = new Set(TRIBE_PRINCIPALS.map((p) => p.displayName));

/** Active Tribe speakers under the existing conversational-v3
 *  levels. STAR is the lead and never counted as a Tribe speaker;
 *  Angels are never counted (separate registry). */
export function activeTribeSpeakers(levels: Record<string, ParticipationLevel>): string[] {
  return TRIBE_PRINCIPALS
    .map((p) => p.displayName)
    .filter((name) => tribeNames.has(name) && canSpeak(levels[name] ?? 'observer') && levels[name] !== 'lead');
}

/** The mode is DERIVED from conversational-v3 levels — there is
 *  no separate mode setting to drift out of sync. */
export function deriveCommunicationMode(levels: Record<string, ParticipationLevel>): CommunicationMode {
  const n = activeTribeSpeakers(levels).length;
  if (n === 0) return 'SOLO';
  if (n === 1) return 'ASSISTED';
  if (n >= TRIBE_PRINCIPALS.length) return 'COUNCIL';
  return 'COLLABORATIVE';
}

/** Levels that realise a mode, to be written into the ONE
 *  conversational-v3 store. `selected` names the principals for
 *  ASSISTED (first one) / COLLABORATIVE (the named set, capped
 *  below the full council); non-selected principals observe —
 *  present, silent, never spoken for. STAR is always lead. */
export function levelsForMode(
  mode: CommunicationMode,
  selected: string[] = [],
): Record<string, ParticipationLevel> {
  const wanted = selected.filter((s) => tribeNames.has(s));
  const active = new Set<string>(
    mode === 'SOLO' ? []
      : mode === 'ASSISTED' ? wanted.slice(0, 1)
        : mode === 'COUNCIL' ? TRIBE_PRINCIPALS.map((p) => p.displayName)
          : wanted.slice(0, TRIBE_PRINCIPALS.length - 1),
  );
  const levels: Record<string, ParticipationLevel> = { STAR: 'lead' };
  for (const p of TRIBE_PRINCIPALS) {
    levels[p.displayName] = active.has(p.displayName) ? 'active' : 'observer';
  }
  return levels;
}

/** Apply a mode to existing conversational-v3 prefs (the single
 *  store). Layout / entry-exit / dock are preserved untouched. */
export function applyCommunicationMode(
  prefs: ConversationalPrefs,
  mode: CommunicationMode,
  selected: string[] = [],
): ConversationalPrefs {
  return { ...prefs, levels: levelsForMode(mode, selected) };
}

/** Who speaks next, via the existing conversational-v3 priority
 *  (confirmed urgent first, then lead, then active by rank). */
export function speakingOrder(
  levels: Record<string, ParticipationLevel>,
  urgentConfirmed: string[] = [],
): string[] {
  const names = ['STAR', ...TRIBE_PRINCIPALS.map((p) => p.displayName)];
  return responseQueue(names.map((name, i) => ({
    name,
    level: levels[name] ?? (name === 'STAR' ? 'lead' : 'observer'),
    rank: i,
    joinedAt: i,
    urgentAlert: urgentConfirmed.includes(name),
  }))).map((c) => c.name);
}

/* ------------------------------------------------------------------ */
/* Held findings — STAR the gatekeeper                                 */
/* ------------------------------------------------------------------ */

export interface HeldFinding {
  id: string;
  principal: string;
  source: 'WORKER_TASK' | 'SERVER_TICK';
  title: string;
  evidence: string;
  at: string | null;
}

export interface HeldFindingsQueue {
  state: 'NO_FINDINGS' | 'HELD' | 'REPORTED';
  findings: HeldFinding[];
  /** Why the queue is in this state, in STAR's voice. */
  starLine: string;
  execution: typeof AGI_EXECUTION;
}

/** Findings come ONLY from recorded tasks: a COMPLETE worker task
 *  with completion evidence, or a server-tick task record with
 *  evidence. A task with no evidence is not a finding. */
export function collectFindings(
  tasks: WorkerTask[],
  serverRun: ServerBotRun | null,
): HeldFinding[] {
  const out: HeldFinding[] = [];
  for (const t of tasks) {
    const evidence = (t.completionEvidence ?? t.evidence ?? '').trim();
    if (t.state !== 'COMPLETE' || !evidence) continue;
    const principal = TRIBE_PRINCIPALS.find((p) => p.id === t.principal)?.displayName ?? 'UNASSIGNED';
    out.push({
      id: `task:${t.id}`,
      principal,
      source: 'WORKER_TASK',
      title: t.title,
      evidence,
      at: t.updatedAt ?? null,
    });
  }
  if (serverRun) {
    for (const st of serverRun.tasks) {
      const evidence = (st.evidence ?? '').trim();
      if (!evidence || !tribeNames.has(st.principal)) continue;
      out.push({
        id: `tick:${serverRun.id}:${st.principal}:${st.kind}`,
        principal: st.principal,
        source: 'SERVER_TICK',
        title: st.label,
        evidence,
        at: serverRun.finishedAt ?? null,
      });
    }
  }
  return out;
}

/** STAR holds findings until Daniel summons them. A confirmed
 *  urgent alert reports immediately; everything else waits.
 *  No recorded findings reads NO_FINDINGS — never invented work. */
export function heldFindingsQueue(
  tasks: WorkerTask[],
  serverRun: ServerBotRun | null,
  opts: { summoned?: boolean; urgentConfirmed?: boolean } = {},
): HeldFindingsQueue {
  const findings = collectFindings(tasks, serverRun);
  if (findings.length === 0) {
    return {
      state: 'NO_FINDINGS',
      findings,
      starLine: 'STAR: NO_FINDINGS — no recorded task has produced a finding yet. I will hold silence until one does.',
      execution: AGI_EXECUTION,
    };
  }
  if (opts.urgentConfirmed) {
    return {
      state: 'REPORTED',
      findings,
      starLine: `STAR: confirmed urgent alert — reporting ${findings.length} recorded finding(s) now, ahead of the held queue.`,
      execution: AGI_EXECUTION,
    };
  }
  if (opts.summoned) {
    return {
      state: 'REPORTED',
      findings,
      starLine: `STAR: as summoned — ${findings.length} recorded finding(s), each from a recorded task with its evidence.`,
      execution: AGI_EXECUTION,
    };
  }
  return {
    state: 'HELD',
    findings,
    starLine: `STAR: holding ${findings.length} recorded finding(s) in silence. Summon me and I will report them with their evidence.`,
    execution: AGI_EXECUTION,
  };
}

/** The only line that may say a principal is working. It requires
 *  a real recorded task: an ACTIVE owner-recorded worker task, or
 *  a server-tick record for that principal on the latest run. */
export function principalWorkLine(
  principalName: string,
  tasks: WorkerTask[],
  serverRun: ServerBotRun | null,
): string {
  if (!tribeNames.has(principalName)) return `${principalName}: not a canonical Tribe principal — no work line.`;
  const id = TRIBE_PRINCIPALS.find((p) => p.displayName === principalName)?.id;
  const active = tasks.find((t) => t.principal === id && t.state === 'ACTIVE');
  if (active) return `${principalName}: Researching… recorded task "${active.title}" is ACTIVE (owner-recorded state, not a live-worker claim).`;
  const tick = serverRun?.tasks.find((t) => t.principal === principalName && (t.evidence ?? '').trim());
  if (tick) return `${principalName}: Researching… server tick recorded "${tick.label}" (${tick.state}) under STAR's supervision.`;
  return `${principalName}: no recorded work in progress — nothing is claimed until a task records it.`;
}

/* ------------------------------------------------------------------ */
/* Persistent assignments                                              */
/* ------------------------------------------------------------------ */

export type AssignmentPriority = 'CRITICAL' | 'HIGH' | 'STANDARD' | 'LOW' | 'UNKNOWN';
export const ASSIGNMENT_PRIORITIES: AssignmentPriority[] = ['CRITICAL', 'HIGH', 'STANDARD', 'LOW', 'UNKNOWN'];

/** The only machinery that can back an ACTIVE assignment today.
 *  NONE means the assignment is a lawful plan, not live work. */
export type AssignmentMachinery = 'SERVER_TICK' | 'HARVESTER_ROTATION' | 'RPC_FEDERATION' | 'NONE';
export type AssignmentState = 'ACTIVE' | 'PLANNED' | 'NOT_CONNECTED';

export interface PersistentAssignment {
  id: string;
  /** Canonical principal id, e.g. 'tribe-judah'. Identity never changes. */
  principalId: string;
  /** Specialist label currently assigned, or null (UNASSIGNED). */
  roleLabel: string | null;
  objective: string;
  /** Qualitative only — a 0–100 score is forbidden platform-wide. */
  priority: AssignmentPriority;
  frequency: string;
  dependencies: string[];
  /** Bot Memory record ids / knowledge refs this assignment reads. */
  knowledgeRefs: string[];
  /** Worker-task ids queued under this assignment. */
  queue: string[];
  machinery: AssignmentMachinery;
  history: { at: string; by: string; change: string }[];
  execution: typeof AGI_EXECUTION;
}

export const AGI_ASSIGNMENT_STORE_KEY = 'mti6_agi_assignments_v1';
const MAX_ASSIGNMENTS = 60;
const MAX_HISTORY = 50;

/** Evidence of real machinery, in hand. `rpcLive` is the measured
 *  live-endpoint count from rpc.federation health, or null when
 *  unmeasured (UNKNOWN — never read as zero, never as live). */
export interface MachineryEvidence {
  serverStatus: ServerBotStatus | null;
  rpcLive: number | null;
}

/** ACTIVE only when real machinery backs the assignment AND the
 *  evidence is in hand. A server assignment with no tick record
 *  for its principal is PLANNED; no machinery at all is
 *  NOT_CONNECTED. Aspiration is labelled, never dressed live. */
export function deriveAssignmentState(
  a: PersistentAssignment,
  evidence: MachineryEvidence,
): { state: AssignmentState; reason: string } {
  const name = TRIBE_PRINCIPALS.find((p) => p.id === a.principalId)?.displayName ?? a.principalId;
  const run = evidence.serverStatus?.latest ?? null;
  switch (a.machinery) {
    case 'SERVER_TICK': {
      const rec = run?.tasks.find((t) => t.principal === name);
      return rec
        ? { state: 'ACTIVE', reason: `Server tick recorded "${rec.label}" (${rec.state}) for ${name} under STAR.` }
        : { state: 'PLANNED', reason: 'Backed by the server tick, but no tick record for this principal is in hand yet.' };
    }
    case 'HARVESTER_ROTATION': {
      const rec = run?.tasks.find((t) => t.principal === name && t.harvester);
      return rec
        ? { state: 'ACTIVE', reason: `Harvester lane ${rec.harvester!.laneId} recorded for ${name} on the latest tick.` }
        : { state: 'PLANNED', reason: `One of ${HARVEST_LANES.length} rotating harvest lanes; no lane record for this principal is in hand yet.` };
    }
    case 'RPC_FEDERATION':
      return evidence.rpcLive !== null && evidence.rpcLive > 0
        ? { state: 'ACTIVE', reason: `rpc.federation health measured ${evidence.rpcLive} live endpoint(s) — observation only, no broadcast.` }
        : { state: 'PLANNED', reason: evidence.rpcLive === null
            ? 'rpc.federation health is UNMEASURED (UNKNOWN, never zero) — probe before claiming live.'
            : 'rpc.federation measured no live endpoint — not claimed live.' };
    default:
      return { state: 'NOT_CONNECTED', reason: 'No connected machinery backs this assignment yet — a lawful plan, not live work.' };
  }
}

/** The seeded persistent assignment for each principal: its real
 *  Scout objective (principal-jobs) on the harvester rotation.
 *  State is still derived — seeding never claims ACTIVE. */
export function seededAssignments(): PersistentAssignment[] {
  return PRINCIPAL_JOBS.map((job) => ({
    id: `agi-${job.principalId}-scout`,
    principalId: job.principalId,
    roleLabel: null,
    objective: job.job,
    priority: 'STANDARD',
    frequency: 'Server tick rotation (15-minute schedule on production; preview ticks driven, rate-limited) + in-page Scout while Bot Operations is open',
    dependencies: ['STAR supervision', 'Lawful collection policy LAWFUL_PUBLIC_ONLY_V1', 'Recorded task evidence'],
    knowledgeRefs: [],
    queue: [],
    machinery: 'HARVESTER_ROTATION',
    history: [{ at: '2026-12-13T00:00:00.000Z', by: 'system', change: 'Seeded from the principal job card (real Scout objective).' }],
    execution: AGI_EXECUTION,
  }));
}

function validAssignment(raw: unknown): PersistentAssignment | null {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Partial<PersistentAssignment>;
  if (typeof a.id !== 'string' || !a.id) return null;
  if (!TRIBE_PRINCIPALS.some((p) => p.id === a.principalId)) return null; // canonical only; Angels refused
  if (typeof a.objective !== 'string' || !a.objective.trim()) return null;
  const strs = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  return {
    id: a.id,
    principalId: a.principalId as string,
    roleLabel: isAssignableRole(a.roleLabel) ? a.roleLabel : null,
    objective: a.objective.trim(),
    priority: ASSIGNMENT_PRIORITIES.includes(a.priority as AssignmentPriority)
      ? (a.priority as AssignmentPriority) : 'UNKNOWN',
    frequency: typeof a.frequency === 'string' && a.frequency ? a.frequency : 'UNKNOWN',
    dependencies: strs(a.dependencies),
    knowledgeRefs: strs(a.knowledgeRefs),
    queue: strs(a.queue),
    machinery: (['SERVER_TICK', 'HARVESTER_ROTATION', 'RPC_FEDERATION', 'NONE'] as const)
      .includes(a.machinery as AssignmentMachinery) ? (a.machinery as AssignmentMachinery) : 'NONE',
    history: Array.isArray(a.history)
      ? a.history.filter((h): h is { at: string; by: string; change: string } =>
          !!h && typeof h === 'object' && typeof h.at === 'string' && typeof h.change === 'string')
          .map((h) => ({ at: h.at, by: typeof h.by === 'string' && h.by ? h.by : 'system', change: h.change }))
          .slice(-MAX_HISTORY)
      : [],
    execution: AGI_EXECUTION,
  };
}

export function loadAgiAssignments(): PersistentAssignment[] {
  try {
    const raw = JSON.parse(localStorage.getItem(AGI_ASSIGNMENT_STORE_KEY) ?? 'null') as unknown;
    if (!Array.isArray(raw)) return seededAssignments();
    const stored = raw.map(validAssignment).filter((a): a is PersistentAssignment => a !== null);
    return stored.length > 0 ? stored.slice(0, MAX_ASSIGNMENTS) : seededAssignments();
  } catch {
    return seededAssignments();
  }
}

export function saveAgiAssignments(list: PersistentAssignment[]): PersistentAssignment[] {
  const bounded = list.map(validAssignment)
    .filter((a): a is PersistentAssignment => a !== null)
    .slice(0, MAX_ASSIGNMENTS);
  try {
    localStorage.setItem(AGI_ASSIGNMENT_STORE_KEY, JSON.stringify(bounded));
  } catch { /* storage unavailable — assignments stay in memory this session */ }
  return bounded;
}

/** Create or update one assignment. Refuses non-canonical
 *  principals (Angels included), non-assignable role labels and
 *  empty objectives; every change lands in stored history. */
export function upsertAgiAssignment(
  list: PersistentAssignment[],
  input: Omit<PersistentAssignment, 'history' | 'execution'>,
  by: 'owner' | 'star' | 'system' = 'owner',
): PersistentAssignment[] {
  const candidate = validAssignment({ ...input, history: [], execution: AGI_EXECUTION });
  if (!candidate) return list;
  if (input.roleLabel !== null && !isAssignableRole(input.roleLabel)) return list;
  const existing = list.find((a) => a.id === candidate.id);
  const entry = {
    at: new Date().toISOString(),
    by,
    change: existing ? `Assignment updated: ${candidate.objective}` : `Assignment created: ${candidate.objective}`,
  };
  const next: PersistentAssignment = {
    ...candidate,
    history: [...(existing?.history ?? []), entry].slice(-MAX_HISTORY),
  };
  return saveAgiAssignments(existing
    ? list.map((a) => (a.id === next.id ? next : a))
    : [...list, next]);
}

export function removeAgiAssignment(list: PersistentAssignment[], id: string): PersistentAssignment[] {
  return saveAgiAssignments(list.filter((a) => a.id !== id));
}

/* ------------------------------------------------------------------ */
/* Memory = actual stored history                                      */
/* ------------------------------------------------------------------ */

export interface StoredHistorySummary {
  /** null = UNMEASURED (UNKNOWN, never zero). */
  memoryRecords: number | null;
  assignmentHistoryEntries: number;
  line: string;
}

export function storedHistorySummary(
  memories: BotMemoryRecord[] | null,
  assignments: PersistentAssignment[],
): StoredHistorySummary {
  const entries = assignments.reduce((n, a) => n + a.history.length, 0);
  if (memories === null) {
    return {
      memoryRecords: null,
      assignmentHistoryEntries: entries,
      line: `Memory is the stored history: Bot Memory count UNKNOWN (unmeasured, never zero); ${entries} assignment history entr${entries === 1 ? 'y' : 'ies'} on record.`,
    };
  }
  const active = memories.filter((m) => m.status === 'ACTIVE').length;
  return {
    memoryRecords: active,
    assignmentHistoryEntries: entries,
    line: `Memory is the stored history: ${active} active Bot Memory record(s) and ${entries} assignment history entr${entries === 1 ? 'y' : 'ies'} — nothing remembered that was never recorded.`,
  };
}

/* ------------------------------------------------------------------ */
/* Invariants + STAR line                                              */
/* ------------------------------------------------------------------ */

export function agiModelViolations(assignments: PersistentAssignment[] = []): string[] {
  const v: string[] = [];
  const expected = ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
    'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN'];
  const tribe = AGI_CHAIN.find((t) => t.id === 'TRIBE')?.members ?? [];
  if (tribe.join(',') !== expected.join(',')) v.push('tribe-not-canonical-12');
  if (ANGEL_REGISTRY.some((a) => tribe.includes(a.name))) v.push('angel-in-tribe-chain');
  if (STAR_PROFILE.pronouns !== 'he/him') v.push('star-pronouns');
  if (AGI_CHAIN.map((t) => t.id).join('>') !== 'DANIEL>STAR>TRIBE>SPECIALISTS>WORKERS>WORLD_ENGINE') {
    v.push('chain-order');
  }
  for (const a of assignments) {
    if (!TRIBE_PRINCIPALS.some((p) => p.id === a.principalId)) v.push(`non-canonical-assignment:${a.id}`);
    if (a.roleLabel !== null && !isAssignableRole(a.roleLabel)) v.push(`bad-role-label:${a.id}`);
    if (!ASSIGNMENT_PRIORITIES.includes(a.priority)) v.push(`non-qualitative-priority:${a.id}`);
    if ((a as unknown as Record<string, unknown>).score !== undefined) v.push(`score-forbidden:${a.id}`);
    if (a.execution !== 'DISABLED') v.push(`execution-not-disabled:${a.id}`);
  }
  return v;
}

export function agiStarLine(
  assignments: PersistentAssignment[],
  evidence: MachineryEvidence,
  queue: HeldFindingsQueue,
  mode: CommunicationMode,
): string {
  const states = assignments.map((a) => deriveAssignmentState(a, evidence).state);
  const count = (s: AssignmentState) => states.filter((x) => x === s).length;
  return `STAR (he/him, Chief Coordinator): Daniel -> STAR -> the 12 Tribe principals -> specialists (assignments only) -> recorded workers -> World Engine. Mode ${mode} (derived from conversational-v3 levels — one setting store). Assignments: ${count('ACTIVE')} ACTIVE on real machinery with evidence in hand, ${count('PLANNED')} PLANNED, ${count('NOT_CONNECTED')} NOT_CONNECTED. Findings: ${queue.state}. Angels remain a separate registry. Execution DISABLED; UNKNOWN is never zero; no score anywhere.`;
}
