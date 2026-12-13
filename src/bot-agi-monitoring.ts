/**
 * Bots / AGI monitoring + DEX practice evidence board
 * (Daniel, 2026-12-13: AGI assignments/monitoring/memory,
 * server tick evidence, DEX practice curriculum evidence,
 * job cards, harvesters — build parallel on development).
 *
 * This module JOINS records that already exist; it creates no
 * work and claims none:
 *  - persistent AGI assignments (agi-operating-model) with their
 *    derived ACTIVE / PLANNED / NOT_CONNECTED state,
 *  - the server bot runtime's own tick record + practice-evidence
 *    history (server-bot-runtime types; Netlify Blobs record),
 *  - the lawful harvester rotation (bot-harvester-rotation),
 *  - this device's DEX practice curriculum evidence
 *    (dex-practice ledger + per-day progress),
 *  - each principal's job card (principal-jobs),
 *  - Bot Memory + lessons actually stored on this device.
 *
 * Honesty law:
 *  - STAR (he/him) is Chief Coordinator; the 12 canonical Tribe
 *    principals are listed in Revelation-7 order and are NEVER
 *    re-ordered by any count. There is no ranking, score,
 *    winrate, grade or return figure anywhere in this board.
 *  - Angels are a separate registry and never appear as rows.
 *  - A null input means UNMEASURED: every count derived from it
 *    is null and renders UNKNOWN — never zero. A measured zero
 *    (records in hand, none matching) stays 0 and is labelled
 *    as a count of records, not a capability claim.
 *  - A harvester lane or assignment is a recorded assignment,
 *    not activity. Activity is claimed only from a tick task
 *    record / practice outcome carrying evidence.
 *  - Execution is DISABLED. Nothing here executes, signs,
 *    broadcasts, trades or moves money. IndexedDB stays v3;
 *    this board reads existing localStorage/server records only.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { ANGEL_REGISTRY } from './angel-registry';
import {
  AGI_EXECUTION,
  deriveAssignmentState,
  type AssignmentState,
  type PersistentAssignment,
} from './agi-operating-model';
import { getJobForPrincipal } from './principal-jobs';
import { HARVEST_LANES, harvesterAssignmentFor } from './bot-harvester-rotation';
import type { ServerBotStatus } from './server-bot-runtime';
import {
  practiceCurriculumProgress,
  practiceEvidenceLedger,
  type PracticeOutcomeState,
  type PracticeState,
} from './dex-practice';
import { isStale, type BotMemoryRecord } from './bot-memory';
import type { Lesson } from './bot-lessons';

export const MONITORING_EXECUTION = AGI_EXECUTION;

/** Every input is nullable: null = not measured / not in hand.
 *  Counts derived from a null input stay null (UNKNOWN). */
export interface MonitoringInputs {
  assignments: PersistentAssignment[] | null;
  serverStatus: ServerBotStatus | null;
  practice: PracticeState | null;
  memories: BotMemoryRecord[] | null;
  lessons: Lesson[] | null;
  /** Measured live rpc.federation endpoints, or null = UNMEASURED. */
  rpcLive?: number | null;
  now?: string;
}

export interface PrincipalAssignmentEvidence {
  id: string;
  objective: string;
  roleLabel: string | null;
  priority: string;
  machinery: string;
  state: AssignmentState;
  reason: string;
  queueLength: number;
  knowledgeRefs: number;
  historyEntries: number;
}

export interface PrincipalMonitoringRow {
  principal: string;
  principalId: string;
  /** Job-card one-liner (principal-jobs); role stays UNASSIGNED
   *  unless the owner assigned one — never invented here. */
  job: string;
  jobApis: string[];
  assignments: PrincipalAssignmentEvidence[] | null;
  harvester: {
    /** Lane on the latest tick record, or null. */
    latestLaneId: string | null;
    state: 'RECORDED_ON_LATEST_TICK' | 'NO_TICK_RECORD' | 'UNKNOWN';
    /** Deterministic rotation for the NEXT tick index, only when
     *  the latest tick index is known. A scheduled assignment,
     *  never claimed activity. Null when tick index is UNKNOWN. */
    nextScheduledLaneId: string | null;
  };
  serverTick: {
    latestTasks: { kind: string; label: string; state: string; hasEvidence: boolean }[] | null;
    /** From the server practice-evidence history, when present. */
    historyTasks: number | null;
    wouldWatch: number | null;
    wouldSkip: number | null;
    lessonCandidates: number | null;
  };
  practice: {
    outcomes: number;
    byState: Record<PracticeOutcomeState, number>;
    kinds: string[];
    workspaces: string[];
    depthOutcomes: number;
    lastOutcomeAt: string | null;
    /** Scheduled curriculum tasks for this principal with no
     *  recorded outcome yet (all 7 days). */
    curriculumRemaining: number;
    nextRemaining: { day: number; title: string; workspaceId: string; kind: string } | null;
  } | null;
  memory: {
    /** ACTIVE Bot Memory records explicitly naming this principal
     *  (subject / summary / refs / recordedBy). */
    activeNamingPrincipal: number;
    staleNamingPrincipal: number;
    /** ACTIVE lessons whose source explicitly names this principal. */
    activeLessonsNamingPrincipal: number;
  } | null;
  execution: typeof MONITORING_EXECUTION;
}

export interface MonitoringFlag {
  id: string;
  state: 'ATTENTION' | 'UNKNOWN' | 'RECORDED';
  line: string;
}

export interface BotAgiMonitoringBoard {
  supervisor: 'STAR';
  starPronouns: 'he/him';
  rows: PrincipalMonitoringRow[];
  tickEvidence: {
    state: string;
    tickCount: number | null;
    lastRunAt: string | null;
    lastTrigger: string | null;
    deployContext: string | null;
    latestTickIndex: number | null;
    enabledPrincipals: number | null;
    workersPerPrincipal: number | null;
    historyTicksRecorded: number | null;
    historyTasksRecorded: number | null;
    historyWouldWatch: number | null;
    historyWouldSkip: number | null;
    quoteObservations: number | null;
    lastQuoteUsdc: number | null;
    kindCoverage: { recorded: string[]; notYetRecorded: string[]; totalKinds: number } | null;
    note: string;
  };
  harvesters: {
    laneCount: number;
    lanesCoveredOnLatestTick: number | null;
    principalsWithLaneRecord: string[] | null;
    principalsMissingLaneRecord: string[] | null;
    lanes: { laneId: string; domain: string; collectorRole: string; holderOnLatestTick: string | null }[];
    policyId: 'LAWFUL_PUBLIC_ONLY_V1';
  };
  curriculum: {
    status: string;
    currentDay: number;
    scheduledTasks: number;
    recordedTasks: number;
    remainingTasks: number;
    totalOutcomes: number;
    depthOutcomes: number;
    depthWorkspacesPracticed: number;
    depthWorkspacesTotal: number;
    unknownTally: { unknown: string; count: number }[];
    days: {
      day: number; title: string; exitState: string;
      scheduledTasks: number; recordedTasks: number; remainingTasks: number;
      outcomesRecorded: number;
      byState: Record<PracticeOutcomeState, number>;
      exitCriteriaNote: string;
    }[];
    note: string;
  } | null;
  memory: {
    activeRecords: number;
    staleRecords: number;
    activeLessons: number;
    resolvedLessons: number;
  } | null;
  flags: MonitoringFlag[];
  starLine: string;
  execution: typeof MONITORING_EXECUTION;
}

const namesPrincipal = (text: string, principal: string, principalId: string): boolean => {
  const t = text.toLowerCase();
  return t.includes(principal.toLowerCase()) || t.includes(principalId.toLowerCase());
};

export function buildBotAgiMonitoringBoard(inputs: MonitoringInputs): BotAgiMonitoringBoard {
  const { assignments, serverStatus, practice, memories, lessons } = inputs;
  const rpcLive = inputs.rpcLive ?? null;
  const run = serverStatus?.latest ?? null;
  const history = serverStatus?.practiceEvidence ?? null;
  const ledger = practice ? practiceEvidenceLedger(practice) : null;
  const curriculumProgress = practice ? practiceCurriculumProgress(practice) : null;

  const rows: PrincipalMonitoringRow[] = TRIBE_PRINCIPALS.map((p) => {
    const name = p.displayName;
    const job = getJobForPrincipal(p.id);
    const latestTasks = run ? run.tasks.filter((t) => t.principal === name) : null;
    const laneTask = latestTasks?.find((t) => t.harvester);
    const histRow = history?.byPrincipal?.find((r) => r.principal === name) ?? null;
    const practiceRow = ledger?.principals.find((r) => r.principal === name) ?? null;
    const remaining = curriculumProgress
      ? curriculumProgress.days.flatMap((d) => d.remainingTasks.filter((t) => t.principal === name))
      : null;
    const next = remaining && remaining.length > 0 ? remaining[0] : null;

    const memoryNaming = memories
      ? memories.filter((m) => m.status === 'ACTIVE' && (
          namesPrincipal(m.subject ?? '', name, p.id)
          || namesPrincipal(m.summary ?? '', name, p.id)
          || m.refs.some((r) => namesPrincipal(r, name, p.id))
          || namesPrincipal(m.provenance.recordedBy, name, p.id)))
      : null;

    return {
      principal: name,
      principalId: p.id,
      job: job?.job ?? 'UNKNOWN — no job card on record for this principal.',
      jobApis: job?.apis ?? [],
      assignments: assignments === null ? null : assignments
        .filter((a) => a.principalId === p.id)
        .map((a) => {
          const derived = deriveAssignmentState(a, { serverStatus, rpcLive });
          return {
            id: a.id,
            objective: a.objective,
            roleLabel: a.roleLabel,
            priority: a.priority,
            machinery: a.machinery,
            state: derived.state,
            reason: derived.reason,
            queueLength: a.queue.length,
            knowledgeRefs: a.knowledgeRefs.length,
            historyEntries: a.history.length,
          };
        }),
      harvester: {
        latestLaneId: laneTask?.harvester?.laneId ?? null,
        state: serverStatus === null || run === null
          ? 'UNKNOWN'
          : laneTask ? 'RECORDED_ON_LATEST_TICK' : 'NO_TICK_RECORD',
        nextScheduledLaneId: run
          ? harvesterAssignmentFor(name, run.tickIndex + 1)?.laneId ?? null
          : null,
      },
      serverTick: {
        latestTasks: latestTasks === null ? null : latestTasks.map((t) => ({
          kind: t.kind,
          label: t.label,
          state: t.state,
          hasEvidence: (t.evidence ?? '').trim().length > 0,
        })),
        historyTasks: histRow ? histRow.tasks : null,
        wouldWatch: histRow ? histRow.wouldWatch : null,
        wouldSkip: histRow ? histRow.wouldSkip : null,
        lessonCandidates: histRow ? histRow.lessonCandidates : null,
      },
      practice: practiceRow === null || remaining === null ? null : {
        outcomes: practiceRow.outcomes,
        byState: practiceRow.byState,
        kinds: practiceRow.kinds,
        workspaces: practiceRow.workspaces,
        depthOutcomes: practiceRow.depthOutcomes,
        lastOutcomeAt: practiceRow.lastOutcomeAt,
        curriculumRemaining: remaining.length,
        nextRemaining: next
          ? { day: next.day, title: next.title, workspaceId: next.workspaceId, kind: next.kind }
          : null,
      },
      memory: memoryNaming === null || lessons === null ? null : {
        activeNamingPrincipal: memoryNaming.length,
        staleNamingPrincipal: memoryNaming.filter((m) => isStale(m, inputs.now)).length,
        activeLessonsNamingPrincipal: lessons.filter(
          (l) => l.status === 'ACTIVE' && namesPrincipal(l.source, name, p.id)).length,
      },
      execution: MONITORING_EXECUTION,
    };
  });

  const laneHolders = new Map<string, string>();
  if (run) {
    for (const t of run.tasks) {
      if (t.harvester && TRIBE_PRINCIPALS.some((p) => p.displayName === t.principal)) {
        laneHolders.set(t.harvester.laneId, t.principal);
      }
    }
  }
  const principalsWithLane = run
    ? TRIBE_PRINCIPALS.map((p) => p.displayName).filter((n) => [...laneHolders.values()].includes(n))
    : null;

  const curriculum = practice && curriculumProgress && ledger ? {
    status: practice.status,
    currentDay: practice.currentDay,
    scheduledTasks: curriculumProgress.scheduledTasks,
    recordedTasks: curriculumProgress.recordedTasks,
    remainingTasks: curriculumProgress.remainingTasks,
    totalOutcomes: ledger.totalOutcomes,
    depthOutcomes: ledger.depthOutcomes,
    depthWorkspacesPracticed: ledger.depthWorkspacesPracticed,
    depthWorkspacesTotal: ledger.depthWorkspacesTotal,
    unknownTally: ledger.unknownTally,
    days: curriculumProgress.days.map((d) => ({
      day: d.day,
      title: d.title,
      exitState: d.exitState,
      scheduledTasks: d.scheduledTasks,
      recordedTasks: d.recordedTasks,
      remainingTasks: d.remainingTasks.length,
      outcomesRecorded: d.outcomesRecorded,
      byState: d.byState,
      exitCriteriaNote: d.exitState === 'ALL_SCHEDULED_TASKS_RECORDED'
        ? 'Every scheduled task has a recorded outcome — recorded evidence, not a pass; the day exit criteria still govern.'
        : 'Unrecorded scheduled tasks remain; advancing the day stays Daniel\u2019s call.',
    })),
    note: curriculumProgress.note,
  } : null;

  const memory = memories === null || lessons === null ? null : {
    activeRecords: memories.filter((m) => m.status === 'ACTIVE').length,
    staleRecords: memories.filter((m) => m.status === 'ACTIVE' && isStale(m, inputs.now)).length,
    activeLessons: lessons.filter((l) => l.status === 'ACTIVE').length,
    resolvedLessons: lessons.filter((l) => l.status === 'RESOLVED').length,
  };

  /* Monitoring flags: fixed checklist order, derived only from
   * recorded states. No severity score, no principal ranking. */
  const flags: MonitoringFlag[] = [];
  if (serverStatus === null) {
    flags.push({ id: 'server-status', state: 'UNKNOWN', line: 'Server bot status UNKNOWN — not fetched or gateway unreachable; no tick is claimed.' });
  } else if (run === null) {
    flags.push({ id: 'server-status', state: 'ATTENTION', line: `Server bot state ${serverStatus.state} with no tick record in hand — NOT_YET_RUN/STALE is shown as-is, never dressed up.` });
  } else {
    flags.push({ id: 'server-status', state: 'RECORDED', line: `Latest server tick #${run.tickIndex} recorded (${run.trigger}, ${run.deployContext}) under STAR; state ${serverStatus.state}.` });
  }
  if (assignments === null) {
    flags.push({ id: 'assignments', state: 'UNKNOWN', line: 'Persistent assignments UNKNOWN — store not read.' });
  } else {
    const states = rows.flatMap((r) => (r.assignments ?? []).map((a) => a.state));
    const count = (s: AssignmentState) => states.filter((x) => x === s).length;
    flags.push({
      id: 'assignments',
      state: count('NOT_CONNECTED') > 0 ? 'ATTENTION' : 'RECORDED',
      line: `Assignments: ${count('ACTIVE')} ACTIVE on real machinery with evidence in hand, ${count('PLANNED')} PLANNED, ${count('NOT_CONNECTED')} NOT_CONNECTED (lawful plans, not live work).`,
    });
  }
  if (principalsWithLane === null) {
    flags.push({ id: 'harvesters', state: 'UNKNOWN', line: 'Harvester lane coverage UNKNOWN — no tick record in hand; a scheduled lane is never claimed as activity.' });
  } else {
    flags.push({
      id: 'harvesters',
      state: principalsWithLane.length === 12 ? 'RECORDED' : 'ATTENTION',
      line: `Harvester lanes on latest tick: ${laneHolders.size}/${HARVEST_LANES.length} lanes held by ${principalsWithLane.length}/12 principals (LAWFUL_PUBLIC_ONLY_V1).`,
    });
  }
  if (curriculum === null) {
    flags.push({ id: 'dex-practice', state: 'UNKNOWN', line: 'DEX practice evidence UNKNOWN — practice store not read on this device.' });
  } else {
    const gaps = curriculum.days.reduce(
      (n, d) => n + d.byState.NO_DATA + d.byState.NOT_CONNECTED + d.byState.FAILED, 0);
    flags.push({
      id: 'dex-practice',
      state: gaps > 0 ? 'ATTENTION' : 'RECORDED',
      line: `DEX practice curriculum: ${curriculum.recordedTasks}/${curriculum.scheduledTasks} scheduled tasks recorded across Days 1–7 (${curriculum.totalOutcomes} outcomes incl. repeats); ${gaps} recorded NO_DATA/NOT_CONNECTED/FAILED outcome(s) are evidence about sources, not bot grades.`,
    });
  }
  if (memory === null) {
    flags.push({ id: 'memory-lessons', state: 'UNKNOWN', line: 'Bot Memory / lessons UNKNOWN — stores not read; nothing is remembered that was never recorded.' });
  } else {
    flags.push({
      id: 'memory-lessons',
      state: memory.staleRecords > 0 || memory.activeLessons > 0 ? 'ATTENTION' : 'RECORDED',
      line: `Memory: ${memory.activeRecords} active Bot Memory record(s), ${memory.staleRecords} stale; lessons ${memory.activeLessons} ACTIVE / ${memory.resolvedLessons} RESOLVED.`,
    });
  }

  const tickEvidence: BotAgiMonitoringBoard['tickEvidence'] = {
    state: serverStatus?.state ?? 'UNKNOWN',
    tickCount: serverStatus?.tickCount ?? null,
    lastRunAt: serverStatus?.lastRunAt ?? null,
    lastTrigger: serverStatus?.lastTrigger ?? run?.trigger ?? null,
    deployContext: run?.deployContext ?? null,
    latestTickIndex: run?.tickIndex ?? null,
    enabledPrincipals: serverStatus?.enabledBots?.principals.length
      ?? run?.enabledBots?.principals.length ?? null,
    workersPerPrincipal: serverStatus?.enabledBots?.workersPerPrincipal
      ?? run?.enabledBots?.workersPerPrincipal ?? null,
    historyTicksRecorded: history?.ticksRecorded ?? null,
    historyTasksRecorded: history?.tasksRecorded ?? null,
    historyWouldWatch: history?.wouldWatch ?? null,
    historyWouldSkip: history?.wouldSkip ?? null,
    quoteObservations: history?.quoteObservations ?? null,
    lastQuoteUsdc: history?.lastQuoteUsdc ?? null,
    kindCoverage: history?.kindCoverage ?? null,
    note: history?.note
      ?? 'No server practice-evidence history in hand — UNKNOWN, never zero, never invented.',
  };

  return {
    supervisor: 'STAR',
    starPronouns: 'he/him',
    rows,
    tickEvidence,
    harvesters: {
      laneCount: HARVEST_LANES.length,
      lanesCoveredOnLatestTick: run ? laneHolders.size : null,
      principalsWithLaneRecord: principalsWithLane,
      principalsMissingLaneRecord: principalsWithLane === null ? null
        : TRIBE_PRINCIPALS.map((p) => p.displayName).filter((n) => !principalsWithLane.includes(n)),
      lanes: HARVEST_LANES.map((lane) => ({
        laneId: lane.id,
        domain: lane.domain,
        collectorRole: lane.collectorRole,
        holderOnLatestTick: run ? laneHolders.get(lane.id) ?? null : null,
      })),
      policyId: 'LAWFUL_PUBLIC_ONLY_V1',
    },
    curriculum,
    memory,
    flags,
    starLine: `STAR (he/him, Chief Coordinator) monitoring board: 12 canonical Tribe principals in Revelation-7 order, never ranked. `
      + `Server tick ${tickEvidence.state}${tickEvidence.latestTickIndex !== null ? ` (latest #${tickEvidence.latestTickIndex})` : ' (no tick record in hand — UNKNOWN, never zero)'}. `
      + (curriculum
        ? `DEX practice ${curriculum.recordedTasks}/${curriculum.scheduledTasks} scheduled curriculum tasks recorded. `
        : 'DEX practice evidence UNKNOWN on this device. ')
      + 'Angels remain a separate registry. Execution DISABLED; no score, winrate or return anywhere.',
    execution: MONITORING_EXECUTION,
  };
}

/** Honesty self-check: [] = clean. */
export function botAgiMonitoringViolations(board: BotAgiMonitoringBoard): string[] {
  const v: string[] = [];
  const expected = ['JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
    'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN'];
  if (board.rows.map((r) => r.principal).join(',') !== expected.join(',')) {
    v.push('rows-not-canonical-12-order');
  }
  if (board.rows.some((r) => ANGEL_REGISTRY.some((a) => a.name === r.principal))) {
    v.push('angel-as-row');
  }
  if (board.supervisor !== 'STAR' || board.starPronouns !== 'he/him') v.push('star-identity');
  if (board.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (board.harvesters.laneCount !== 12) v.push('harvester-lanes-not-12');
  const text = JSON.stringify(board);
  if (/"score"|"rank"|"winrate"|"returnPct"|"apy"/i.test(text)) v.push('score-or-return-field');
  for (const row of board.rows) {
    if (row.execution !== 'DISABLED') v.push(`execution-not-disabled:${row.principal}`);
    if (row.harvester.state === 'RECORDED_ON_LATEST_TICK' && !row.harvester.latestLaneId) {
      v.push(`lane-claimed-without-record:${row.principal}`);
    }
  }
  return v;
}
