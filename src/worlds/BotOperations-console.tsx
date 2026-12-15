/* ConsoleSection — Command Console HUD (Priority 4).
 *
 * The owner's single view of the workforce: twelve Tribe
 * principals and (from Priority 6) the workers spawned under
 * them. A section inside Bot Operations — NOT a screen, NOT a
 * route, NOT a nav button, NOT a WorldId (the route smoke test
 * hard-codes 22 routes; this section adds none).
 *
 * The console is a READ surface with action buttons
 * (contract §1): it renders the joined records
 * (command-console.ts, the one derivation — D1) and offers the
 * owner's actions in the principal detail — assign/change role,
 * set task note, unassign, set permissions, set knowledge —
 * through the same existing mutating functions the Registry
 * detail calls (assignRole / assignTask / unassign /
 * setPermissionClass / setKnowledgeAccess, actor 'owner'), and
 * re-reads after every mutation. It never writes a store
 * directly and never keeps a private copy of a record.
 * financialExecution is never offered as an option or editable.
 * Ref resolution is the one other interaction: an on-demand
 * RESOLVE REFS button per held mission, through the Knowledge
 * Layer, gated to missions the viewed principal holds.
 *
 * State hook (useBotOpsStateConsole) owns the console's own
 * state — selection, log filter, ref results, the read time,
 * and the heartbeat-age tick — and is merged into BotOpsState
 * by the composer (BotOperations-core.tsx), same pattern as
 * the missions and registry hooks.
 *
 * Decision 1 (heartbeat age): the 30-second timer bumps a
 * tick that re-renders the section. It updates ONLY the
 * displayed age calculation — the store loads are memoized
 * on the underlying state, so a tick re-render reuses the
 * same point-in-time inputs and only the ages move. The
 * console re-reads on navigation (mount) and on change (the
 * read-time effect below). No other polling exists.
 *
 * Decision 3 (worker slot): a worker row appears ONLY under
 * the parent principal that owns the worker. A principal
 * that owns no worker shows NO worker slot — twelve
 * principals never render twelve empty worker panels. No
 * workers exist yet, so every list row today shows the
 * honest-empty workers line and no slot.
 *
 * Truth boundary: status is derived from records — ACTIVE
 * means a mission record is ACTIVE, not a live worker claim.
 * Workers are 0 recorded / NOT_CONNECTED until Priority 6.
 * No financial data anywhere (D12).
 */
import { useEffect, useMemo, useState } from 'react';
import {
  CONSOLE_HEARTBEAT_TICK_MS,
  consoleHeader,
  consoleList,
  dependencyLabel,
  formatAgeMs,
  listScopes,
  loadToolDecisions,
  loadToolGrantEvents,
  principalProfile,
  resolvableRefsFor,
  toolRouterAggregate,
  toolRouterStoreFingerprint,
  workerProfile,
  type ConsoleInputs,
} from '../command-console';
import {
  KNOWLEDGE_DOMAINS,
  loadRegistryAuditEvents,
  loadRegistryRows,
  setKnowledgeAccess,
  setPermissionClass,
  unassignRefusalFor,
  type KnowledgeAccess,
  type KnowledgeAccessLevel,
  type TribePrincipalRecord,
} from '../tribe-registry';
import {
  ROLE_LABELS,
  assignRole,
  assignTask,
  isAssignableRole,
  loadAssignments,
  unassign,
} from '../principal-assignments';
import { GRANTABLE_PERMISSIONS, type Permission } from '../permissions';
import { loadMissionEvents } from '../mission-events';
import { loadKnowledgeEvents } from '../knowledge-events';
import { loadTelemetryRuns } from '../mission-telemetry';
import { missionProgressLine } from '../missions';
import { resolveMissionRefs, type RefResolution } from '../knowledge-layer';
import type { BotOpsStateMissions } from './BotOperations-missions';
import type { BotOpsStateRegistry } from './BotOperations-registry';
import type { BotOpsState } from './BotOperations-core';
import type { WorkerRecord } from '../worker-engine-types';
import { loadWorkerProjection } from '../worker-adapter';

export function useBotOpsStateConsole(m: BotOpsStateMissions, r: BotOpsStateRegistry) {
  /** Worker records handed to the console. In-memory only,
   *  always [] in the app — there is no canonical worker key
   *  yet (contract §9) and nothing here spawns, persists, or
   *  authorizes a worker (workforce hold). Priority 6 wires
   *  this state to the engine when it lands; until then the
   *  console renders the honest-empty worker forms. */
  const [consoleWorkers, setConsoleWorkers] = useState<WorkerRecord[]>(() => loadWorkerProjection().records);
  const [consoleReadAtMs, setConsoleReadAtMs] = useState(() => Date.now());
  /** Decision 1 tick: bumps every 30s so the displayed
   *  heartbeat age re-ages. It re-renders only; the section
   *  memoizes its store loads, so no source is re-read. */
  const [consoleAgeTick, setConsoleAgeTick] = useState(0);
  const [consoleSelectedPrincipalId, setConsoleSelectedPrincipalId] = useState<string | null>(null);
  const [consoleSelectedWorkerId, setConsoleSelectedWorkerId] = useState<string | null>(null);
  const [consoleLogKind, setConsoleLogKind] = useState<'all' | 'registry' | 'mission' | 'telemetry' | 'tool-router'>('all');
  const [consoleRefResults, setConsoleRefResults] = useState<Record<string, RefResolution[]>>({});
  const [consoleRefError, setConsoleRefError] = useState<string | null>(null);
  const [consoleMsg, setConsoleMsg] = useState<string | null>(null);

  // Owner-action inputs for the console detail (contract §6).
  // Separate from the Registry detail's pickers: the console
  // detail syncs these from the selected record on open, and
  // its handlers call the same existing mutating functions the
  // Registry detail calls — no new mutation function, no second
  // store write path. TRANSACTIONAL and UNAVAILABLE are never
  // offered (the picker lists GRANTABLE_PERMISSIONS only);
  // financialExecution is never offered as a knowledge domain.
  const [consoleRolePick, setConsoleRolePick] = useState<string>(ROLE_LABELS[0]);
  const [consoleTaskText, setConsoleTaskText] = useState('');
  const [consoleNote, setConsoleNote] = useState('');
  const [consolePerms, setConsolePerms] = useState<Permission[]>(['INFORMATIONAL', 'READ_ONLY']);
  const [consoleKnowledgeDomain, setConsoleKnowledgeDomain] = useState<keyof KnowledgeAccess>('search');
  const [consoleKnowledgeLevel, setConsoleKnowledgeLevel] = useState<KnowledgeAccessLevel>('RESTRICTED');

  useEffect(() => {
    const t = setInterval(
      () => setConsoleAgeTick((n) => n + 1),
      CONSOLE_HEARTBEAT_TICK_MS,
    );
    return () => clearInterval(t);
  }, []);

  // Refresh on change: a mission, assignment, or registry
  // change re-reads the console (new read time). Navigation
  // refresh is the mount itself. The deps are stable values
  // (state-array identities, a summary string, a message) —
  // never the per-render records array, so this cannot loop.
  // consoleMsg is a dep so a console owner action — which sets
  // the message — re-reads even when the counts line does not
  // move (e.g. a role change that keeps the status ASSIGNED).
  useEffect(() => {
    setConsoleReadAtMs(Date.now());
  }, [m.missions, m.missionAssignments, r.registrySummary.countsLine, r.registryMsg, consoleMsg]);

  /** Resolve one held mission's refs through the Knowledge
   *  Layer. Ownership gate (Build 1 deviation 6): the layer's
   *  mission/task ref steps are ungated, so the HUD resolves
   *  refs ONLY for missions the viewed principal holds. A
   *  mission another principal holds is refused here, never
   *  resolved. Results live in component state only — they are
   *  never written to a store. */
  const doConsoleResolveRefs = async (missionId: string, principalId: string) => {
    const record = r.registryRecords.find((rec) => rec.id === principalId) ?? null;
    if (!record) {
      setConsoleRefError(`Unknown principal id: ${principalId}.`);
      return;
    }
    const held = resolvableRefsFor(record).find((x) => x.missionId === missionId);
    if (!held) {
      setConsoleRefError(
        `Mission ${missionId} is not held by ${record.displayName} — refs resolve only within the viewed principal's own held missions.`,
      );
      return;
    }
    setConsoleRefError(null);
    const res = await resolveMissionRefs(
      missionId,
      { kind: 'principal', principalId },
      'owner',
    );
    setConsoleRefResults((prev) => ({ ...prev, [missionId]: res }));
    setConsoleMsg(
      `Refs for mission ${missionId}: ${res.filter((x) => x.status === 'RESOLVED').length} resolved, ${res.filter((x) => x.status !== 'RESOLVED').length} not resolved.`,
    );
  };

  /** Owner actions for the console detail (contract §6). Each
   *  calls the existing mutating function from its own module,
   *  actor 'owner', with the same call shapes and messages the
   *  Registry detail handlers use — including the ACTIVE-mission
   *  unassign guard (unassignRefusalFor, one source for the
   *  message). Shared state is updated through the Registry
   *  hook's setters, so the console and the Registry section
   *  read the same assignments and Registry rows; the console
   *  re-reads through the read-time effect above. */
  const doConsoleAssignRole = (principalId: string) => {
    const record = r.registryRecords.find((rec) => rec.id === principalId);
    const next = assignRole(loadAssignments(), principalId, consoleRolePick, consoleNote, 'owner');
    r.setAssignments(next);
    setConsoleMsg(
      next[principalId]?.currentRole === consoleRolePick
        ? `${record?.displayName ?? principalId} now carries the ${consoleRolePick} role.`
        : `Role not assigned — ${consoleRolePick} is not an assignable role.`,
    );
  };

  const doConsoleAssignTask = (principalId: string) => {
    if (!consoleTaskText.trim()) {
      setConsoleMsg('Write the task note first.');
      return;
    }
    const record = r.registryRecords.find((rec) => rec.id === principalId);
    const next = assignTask(loadAssignments(), principalId, consoleTaskText, consoleNote, 'owner');
    r.setAssignments(next);
    setConsoleTaskText('');
    setConsoleMsg(`Task note recorded for ${record?.displayName ?? principalId}.`);
  };

  const doConsoleUnassign = (principalId: string) => {
    const record = r.registryRecords.find((rec) => rec.id === principalId);
    const refusal = record ? unassignRefusalFor(record) : null;
    if (refusal) {
      setConsoleMsg(refusal);
      return;
    }
    const next = unassign(loadAssignments(), principalId, consoleNote, 'owner');
    r.setAssignments(next);
    setConsoleMsg(
      `${record?.displayName ?? principalId} is now UNASSIGNED (role and task note cleared; mission assignments untouched).`,
    );
  };

  const doConsoleSetPermissions = (principalId: string) => {
    const res = setPermissionClass(loadRegistryRows(), principalId, consolePerms, 'owner', consoleNote);
    if (res.error) {
      r.setRegistryEvents(loadRegistryAuditEvents());
      setConsoleMsg(res.error);
      return;
    }
    r.setRegistryRows(res.rows);
    r.setRegistryEvents(loadRegistryAuditEvents());
    const permName = r.registryRecords.find((rec) => rec.id === principalId)?.displayName ?? principalId;
    setConsoleMsg(
      `${permName} permission class is now ${consolePerms.join(' · ') || 'none'}.`,
    );
  };

  const doConsoleSetKnowledge = (principalId: string) => {
    const res = setKnowledgeAccess(
      loadRegistryRows(),
      principalId,
      consoleKnowledgeDomain,
      consoleKnowledgeLevel,
      'owner',
      consoleNote,
    );
    if (res.error) {
      r.setRegistryEvents(loadRegistryAuditEvents());
      setConsoleMsg(res.error);
      return;
    }
    r.setRegistryRows(res.rows);
    r.setRegistryEvents(loadRegistryAuditEvents());
    const label =
      KNOWLEDGE_DOMAINS.find((d) => d.key === consoleKnowledgeDomain)?.label ?? consoleKnowledgeDomain;
    const knowName = r.registryRecords.find((rec) => rec.id === principalId)?.displayName ?? principalId;
    setConsoleMsg(`${knowName} knowledge access: ${label} → ${consoleKnowledgeLevel}.`);
  };

  const toggleConsolePerm = (p: Permission) =>
    setConsolePerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  return {
    consoleWorkers,
    setConsoleWorkers,
    consoleReadAtMs,
    consoleAgeTick,
    consoleSelectedPrincipalId,
    setConsoleSelectedPrincipalId,
    consoleSelectedWorkerId,
    setConsoleSelectedWorkerId,
    consoleLogKind,
    setConsoleLogKind,
    consoleRefResults,
    consoleRefError,
    setConsoleRefError,
    consoleMsg,
    setConsoleMsg,
    doConsoleResolveRefs,
    consoleRolePick,
    setConsoleRolePick,
    consoleTaskText,
    setConsoleTaskText,
    consoleNote,
    setConsoleNote,
    consolePerms,
    setConsolePerms,
    toggleConsolePerm,
    consoleKnowledgeDomain,
    setConsoleKnowledgeDomain,
    consoleKnowledgeLevel,
    setConsoleKnowledgeLevel,
    doConsoleAssignRole,
    doConsoleAssignTask,
    doConsoleUnassign,
    doConsoleSetPermissions,
    doConsoleSetKnowledge,
  };
}

export type BotOpsStateConsole = ReturnType<typeof useBotOpsStateConsole>;

const STATUS_PILL: Record<string, string> = {
  UNASSIGNED: 'border-white/20 bg-white/5 text-[#B8B8B8]',
  ASSIGNED: 'border-[#8B5CFF]/40 bg-[#8B5CFF]/10 text-[#8B5CFF]',
  ACTIVE: 'border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]',
  BLOCKED: 'border-[#FFB020]/40 bg-[#FFB020]/10 text-[#FFB020]',
  PAUSED: 'border-white/20 bg-white/5 text-[#B8B8B8]',
};

const btnCls =
  'flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50';
const inputCls =
  'w-full min-h-[44px] rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-xs text-white placeholder:text-[#B8B8B8]';

const KNOWLEDGE_LEVELS: KnowledgeAccessLevel[] = ['READ', 'RESTRICTED', 'PROHIBITED'];

function knowledgeSummaryLine(record: TribePrincipalRecord): string {
  const levels = Object.values(record.knowledgeAccess) as string[];
  const read = levels.filter((l) => l === 'READ').length;
  const restricted = levels.filter((l) => l === 'RESTRICTED').length;
  const prohibited = levels.filter((l) => l === 'PROHIBITED').length;
  return `${read} READ · ${restricted} RESTRICTED · ${prohibited} PROHIBITED`;
}

function workerLine(record: TribePrincipalRecord): string {
  const w = record.workers;
  if (w.count === 0) return '0 workers recorded — engine not connected';
  return `${w.count} recorded · live ${w.liveCount} (${w.runtimeState}) · ${w.names.join(', ')}`;
}

const LOG_KINDS = [
  { key: 'all', label: 'ALL' },
  { key: 'registry', label: 'REGISTRY' },
  { key: 'mission', label: 'MISSION' },
  { key: 'telemetry', label: 'TELEMETRY' },
  { key: 'tool-router', label: 'TOOL ROUTER' },
] as const;

/** Display label for a router actor (mirrors the router's own
 *  actor labels; kept local — this is presentational). */
function routerActorLabel(actor: { kind: string; principalId?: string; workerId?: string; parentPrincipalId?: string } | null): string {
  if (!actor) return 'unknown actor';
  if (actor.kind === 'owner') return 'owner';
  if (actor.kind === 'star') return 'star';
  if (actor.kind === 'principal') return actor.principalId ?? 'unknown principal';
  if (actor.kind === 'worker') return `worker ${actor.workerId ?? '?'} of ${actor.parentPrincipalId ?? '?'}`;
  return 'unknown actor';
}

export function ConsoleSection({ ops }: { ops: BotOpsState }) {
  // The tick is read here so the linter and the reader can see
  // it is the only thing the timer changes: it forces this
  // re-render, and the memoized inputs below do not reload.
  const _ageTick = ops.consoleAgeTick;
  void _ageTick;
  const nowMs = Date.now();

  // Point-in-time inputs, memoized on the underlying state.
  // The 30s tick re-render reuses these — only the ages
  // (computed from nowMs at render) move. A navigation or a
  // mutation changes the fingerprint / state and rebuilds.
  const recordsFingerprint = ops.registryRecords
    .map(
      (r) =>
        [
          r.id,
          r.status,
          r.currentRole,
          r.currentTask,
          r.permissionClass.join(','),
          JSON.stringify(r.knowledgeAccess),
          r.history.length,
          r.missionQueue.counts.queued,
          r.missionQueue.counts.active,
          r.missionQueue.counts.blocked,
          r.missionQueue.counts.completed,
          r.openTasks.openCount,
        ].join('~'),
    )
    .join('|');
  // Tool Router fingerprint (Step 4 fix, Dec 4): the router log's
  // writer is STAR, outside the Console's own mutations, so none
  // of the memo's existing deps moves when STAR logs a decision.
  // Without this dep the Tool Router section shows the log as of
  // the Console's first render in the session (proved by the
  // Dec 4 gate: 200 decisions stored, the view still showed 0
  // after a re-open). The fingerprint is a plain string — a stable
  // memo dep, like recordsFingerprint — and it changes on every
  // decision/grant append, cap rollover, and scope change, so the
  // next render after a log change rebuilds the inputs (the 30s
  // tick re-renders at most 30s later even if nothing else does).
  const toolRouterFingerprint = toolRouterStoreFingerprint();
  const inputs: ConsoleInputs = useMemo(
    () => {
      const toolDecisions = loadToolDecisions();
      const toolGrantEvents = loadToolGrantEvents();
      const toolScopes = listScopes();
      return {
        records: ops.registryRecords,
        missions: ops.missions,
        missionAssignments: ops.missionAssignments,
        tasks: ops.tasks,
        missionEvents: loadMissionEvents(),
        registryEvents: loadRegistryAuditEvents(),
        knowledgeEvents: loadKnowledgeEvents(),
        runs: loadTelemetryRuns(),
        workers: ops.consoleWorkers,
        readAtMs: ops.consoleReadAtMs,
        toolDecisions,
        toolGrantEvents,
        toolScopes,
        toolRouter: toolRouterAggregate(toolDecisions, toolGrantEvents, toolScopes),
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [recordsFingerprint, toolRouterFingerprint, ops.missions, ops.missionAssignments, ops.tasks, ops.consoleWorkers, ops.consoleReadAtMs],
  );

  const header = consoleHeader(inputs);
  const rows = consoleList(inputs, nowMs);
  const selected =
    rows.find((row) => row.record.id === ops.consoleSelectedPrincipalId)?.record ?? null;
  const selectedProfile = selected ? principalProfile(selected, inputs, nowMs) : null;
  const selectedWorker =
    ops.consoleSelectedWorkerId !== null
      ? ops.consoleWorkers.find((w) => w.workerId === ops.consoleSelectedWorkerId) ?? null
      : null;
  const selectedWorkerParent =
    selectedWorker !== null
      ? rows.find((row) => row.record.id === selectedWorker.parentTribeId)?.record ?? null
      : null;
  const selectedWorkerProfile =
    selectedWorker !== null && selectedWorkerParent !== null
      ? workerProfile(selectedWorker, selectedWorkerParent, inputs, nowMs)
      : null;

  const openPrincipalDetail = (record: TribePrincipalRecord) => {
    ops.setConsoleSelectedPrincipalId(record.id);
    ops.setConsoleSelectedWorkerId(null);
    // Sync the owner-action inputs from the selected record —
    // the role pick falls back to the first of the 12 roles
    // when the principal is unassigned or carries the legacy
    // 'Analysis' role (never offered as a pick).
    ops.setConsoleRolePick(
      record.currentRole !== null && isAssignableRole(record.currentRole)
        ? record.currentRole
        : ROLE_LABELS[0],
    );
    ops.setConsoleTaskText(record.currentTask ?? '');
    ops.setConsolePerms([...record.permissionClass]);
    ops.setConsoleKnowledgeDomain('search');
    ops.setConsoleKnowledgeLevel(record.knowledgeAccess.search);
    ops.setConsoleNote('');
    ops.setConsoleMsg(null);
    ops.setConsoleRefError(null);
  };

  const renderQueueList = (
    label: string,
    list: TribePrincipalRecord['missionQueue']['queued'],
    record: TribePrincipalRecord,
  ) => {
    if (list.length === 0) return null;
    return (
      <div className="mt-3">
        <div className="font-mono text-[10px] font-bold text-white">
          {label} — {list.length}
        </div>
        {list.map((m) => {
          const refs = resolvableRefsFor(record).find((x) => x.missionId === m.id);
          const results = ops.consoleRefResults[m.id];
          return (
            <div key={m.id} className="mt-1 rounded border border-white/10 bg-white/[0.02] p-2">
              <div className="break-all font-mono text-[11px] text-white">{m.title}</div>
              <div className="mt-0.5 break-all font-mono text-[10px] text-[#B8B8B8]">{m.id}</div>
              <div className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
                {m.state} · {m.priority} · {missionProgressLine(m, ops.tasks)}
              </div>
              {m.refs.length > 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  Refs (stored, unresolved): {m.refs.join(', ')}
                  <button
                    type="button"
                    className={`${btnCls} ml-2`}
                    onClick={() => void ops.doConsoleResolveRefs(m.id, record.id)}
                  >
                    RESOLVE REFS
                  </button>
                </div>
              ) : null}
              {refs && results ? (
                <div className="mt-1 space-y-0.5">
                  {results.map((res) => (
                    <div key={res.ref} className="break-all font-mono text-[10px] text-[#B8B8B8]">
                      • {res.ref} — {res.status}
                      {res.status === 'RESOLVED' ? ` via ${res.domain}` : ''}
                      {res.status !== 'RESOLVED' && res.reason ? ` — ${res.reason}` : ''}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  };

  const renderPrincipalDetail = (record: TribePrincipalRecord) => {
    const p = selectedProfile;
    if (!p) return null;
    const q = record.missionQueue;
    const ownedWorkers = rows.find((row) => row.record.id === record.id)?.workers ?? [];
    const tel = p.telemetry;
    return (
      <div className="rounded border border-[#8B5CFF]/40 bg-[#8B5CFF]/[0.04] p-3" data-console-detail="principal" data-console-principal={record.id}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-bold text-white">{record.displayName} — CONSOLE DETAIL</span>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
              STATUS_PILL[record.status] ?? STATUS_PILL.UNASSIGNED
            }`}
          >
            {record.status}
          </span>
          <button
            type="button"
            className="ml-auto flex min-h-[44px] items-center rounded border border-white/20 px-3 font-mono text-[10px] text-white"
            onClick={() => ops.setConsoleSelectedPrincipalId(null)}
          >
            CLOSE
          </button>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="identity">
          <div className="font-mono text-[10px] font-bold text-white">1 · IDENTITY</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {p.identity.displayName} · {p.identity.id} · roster order {p.identity.order}
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="assignment">
          <div className="font-mono text-[10px] font-bold text-white">2 · ASSIGNMENT</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {p.assignment.currentRole ? (
              <>
                Role: {p.assignment.currentRole}
                {p.assignment.currentRoleIsLegacy ? ' (legacy — reassign)' : ''}
              </>
            ) : (
              'Role: UNASSIGNED'
            )}
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {p.assignment.currentTask ? (
              <>Task note: {p.assignment.currentTask}</>
            ) : (
              'No task note recorded.'
            )}
          </div>
          {p.assignment.taskNoteMismatch ? (
            <div className="mt-1 font-mono text-[10px] text-[#FFB020]">
              Current task note: "{p.assignment.currentTask}" — no matching task record. The note
              and the derived tasks disagree; nothing was silently corrected.
            </div>
          ) : null}
          {p.assignment.assignments.length > 0 ? (
            <div className="mt-1 space-y-0.5">
              {p.assignment.assignments.map((a) => (
                <div key={`${a.missionId}-${a.assignedAt}`} className="break-all font-mono text-[10px] text-[#B8B8B8]">
                  • {a.missionId} — {a.role} · {a.state} · assigned by {a.assignedBy}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No mission assignments recorded.</div>
          )}
          <div className="mt-2 font-mono text-[10px] font-bold text-white">OWNER ACTIONS — ROLE &amp; TASK</div>
          {p.assignment.currentRoleIsLegacy ? (
            <div className="mt-2 rounded border border-[#FFB020]/40 bg-[#FFB020]/10 p-2">
              <div className="font-mono text-[10px] text-[#FFB020]">
                Analysis is a legacy role — reassign to one of the 12 current roles.
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <select
                  className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
                  value={ops.consoleRolePick}
                  onChange={(e) => ops.setConsoleRolePick(e.target.value)}
                  aria-label={`Reassign ${record.displayName} role`}
                >
                  {ROLE_LABELS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className={btnCls}
                  onClick={() => ops.doConsoleAssignRole(record.id)}
                >
                  REASSIGN
                </button>
              </div>
            </div>
          ) : null}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select
              className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
              value={ops.consoleRolePick}
              onChange={(e) => ops.setConsoleRolePick(e.target.value)}
              aria-label={`Role for ${record.displayName}`}
            >
              {ROLE_LABELS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button type="button" className={btnCls} onClick={() => ops.doConsoleAssignRole(record.id)}>
              ASSIGN ROLE
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              className={inputCls}
              value={ops.consoleTaskText}
              onChange={(e) => ops.setConsoleTaskText(e.target.value)}
              placeholder="Task note (free text)…"
              aria-label={`Task note for ${record.displayName}`}
            />
            <button type="button" className={btnCls} onClick={() => ops.doConsoleAssignTask(record.id)}>
              SET TASK NOTE
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" className={btnCls} onClick={() => ops.doConsoleUnassign(record.id)}>
              UNASSIGN
            </button>
            <span className="font-mono text-[10px] text-[#B8B8B8]">
              Clears the role and task note only — never releases a mission assignment. A principal
              holding an ACTIVE mission cannot be unassigned until the mission is released or
              completes.
            </span>
          </div>
          <div className="mt-2">
            <input
              className={inputCls}
              value={ops.consoleNote}
              onChange={(e) => ops.setConsoleNote(e.target.value)}
              placeholder="Change note (optional) — recorded in history…"
              aria-label="Change note"
            />
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              The note is attached to the next role, task, permission, or knowledge change made here.
            </div>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="missionCount">
          <div className="font-mono text-[10px] font-bold text-white">3 · MISSION COUNT</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {q.counts.queued} queued · {q.counts.active} active · {q.counts.blocked} blocked ·{' '}
            {q.counts.completed} completed
          </div>
          {renderQueueList('QUEUED', q.queued, record)}
          {renderQueueList('ACTIVE', q.active, record)}
          {renderQueueList('BLOCKED', q.blocked, record)}
          {renderQueueList('COMPLETED', q.completed, record)}
          {q.counts.queued + q.counts.active + q.counts.blocked + q.counts.completed === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">0 missions — this principal holds no mission.</div>
          ) : null}
          <div className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
            Executors Never Run: {header.neverRun}
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="status">
          <div className="font-mono text-[10px] font-bold text-white">4 · STATUS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {p.status.status} — {p.status.derivation}
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            ACTIVE means a mission record is ACTIVE, not a live worker claim.
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="telemetry">
          <div className="font-mono text-[10px] font-bold text-white">5 · TELEMETRY</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">{tel.summary.lastRunText}</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">{tel.summary.lastFailureText}</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Latest attributed run: {tel.latestRunText}
          </div>
          {tel.runs.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              No runs recorded for this principal's missions. Runs without a worker or mission
              id cannot be attributed to any principal — they live on Operations only.
            </div>
          ) : (
            <div className="mt-1 space-y-0.5">
              {tel.byMission.map((a) => (
                <div key={a.missionId} className="break-all font-mono text-[10px] text-[#B8B8B8]">
                  • {a.missionId} — {a.runCount} run{a.runCount === 1 ? '' : 's'} · {a.success}{' '}
                  success · {a.error} error · {a.denied} denied ({a.window})
                </div>
              ))}
            </div>
          )}
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Mission events (held missions): {tel.missionEvents.eventCount} · Registry events:{' '}
            {tel.registryEvents.eventCount} · Knowledge events: {tel.knowledgeEvents.eventCount} (
            {tel.missionEvents.window})
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="permissions">
          <div className="font-mono text-[10px] font-bold text-white">6 · PERMISSIONS</div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {p.permissions.permissionClass.map((perm) => (
              <span
                key={perm}
                className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white"
              >
                {perm}
              </span>
            ))}
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {p.permissions.registryRowStored
              ? 'Registry row stored — this class is recorded for this principal.'
              : 'Defaults — no Registry row stored.'}{' '}
            {p.permissions.ceilingNote}.
          </div>
          <div className="mt-2 font-mono text-[10px] font-bold text-white">OWNER ACTIONS — PERMISSIONS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Owner-only — set here by the owner, never via chat. TRANSACTIONAL and UNAVAILABLE are refused always —
            no option is offered for either. The class is a ceiling for workers spawned under this
            principal.
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {GRANTABLE_PERMISSIONS.map((perm) => (
              <button
                key={perm}
                type="button"
                aria-pressed={ops.consolePerms.includes(perm)}
                onClick={() => ops.toggleConsolePerm(perm)}
                className={`min-h-[44px] rounded border px-3 font-mono text-[10px] text-white ${
                  ops.consolePerms.includes(perm)
                    ? 'border-[#8B5CFF] bg-[#8B5CFF]/20'
                    : 'border-white/20 bg-white/5'
                }`}
              >
                {perm}
              </button>
            ))}
            <button type="button" className={btnCls} onClick={() => ops.doConsoleSetPermissions(record.id)}>
              SET PERMISSIONS
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="knowledgeAccess">
          <div className="font-mono text-[10px] font-bold text-white">7 · KNOWLEDGE ACCESS</div>
          <div className="mt-1 font-mono text-[10px] text-[#FFB020]">{p.knowledgeAccess.notice}</div>
          <div className="mt-2 space-y-1">
            {KNOWLEDGE_DOMAINS.map((d) => {
              const level = p.knowledgeAccess.access[d.key];
              return (
                <div key={d.key} className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                  <span className="text-white">{d.label}</span>
                  <span className={level === 'PROHIBITED' ? 'text-[#FF5A5A]' : level === 'RESTRICTED' ? 'text-[#FFB020]' : 'text-[#00B7FF]'}>
                    {level}
                  </span>
                  <span className="text-[#B8B8B8]">
                    {d.reserved ? '— reserved placeholder, source does not exist yet' : ''}
                    {d.key === 'financialExecution' ? '— always PROHIBITED, never editable' : ''}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 font-mono text-[10px] font-bold text-white">OWNER ACTIONS — KNOWLEDGE ACCESS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Owner-only — set here by the owner, never via chat. Financial Execution is
            PROHIBITED and is not editable — it is never offered here.
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select
              className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
              value={ops.consoleKnowledgeDomain}
              onChange={(e) => {
                const key = e.target.value as keyof KnowledgeAccess;
                ops.setConsoleKnowledgeDomain(key);
                ops.setConsoleKnowledgeLevel(record.knowledgeAccess[key] ?? 'RESTRICTED');
              }}
              aria-label="Knowledge domain"
            >
              {KNOWLEDGE_DOMAINS.filter((d) => d.key !== 'financialExecution').map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
            <select
              className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
              value={ops.consoleKnowledgeLevel}
              onChange={(e) => ops.setConsoleKnowledgeLevel(e.target.value as KnowledgeAccessLevel)}
              aria-label="Knowledge access level"
            >
              {KNOWLEDGE_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <button type="button" className={btnCls} onClick={() => ops.doConsoleSetKnowledge(record.id)}>
              SET KNOWLEDGE
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="history">
          <div className="font-mono text-[10px] font-bold text-white">8 · HISTORY — LIFECYCLE</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            What happened — assignment, role, and mission lifecycle. Evidence lives in Logs, not
            here.
          </div>
          {p.history.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              No recorded activity yet — no assignment, task, or history line is recorded for{' '}
              {record.displayName}.
            </div>
          ) : (
            p.history.map((h, i) => (
              <div key={`${h.source}-${h.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                [{h.source}] {new Date(h.at).toLocaleString()} — {h.change}
                {h.note ? ` — ${h.note}` : ''}
                {h.by ? ` — by ${h.by}` : ''}
              </div>
            ))
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="logs">
          <div className="font-mono text-[10px] font-bold text-white">9 · LOGS — EVIDENCE</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            What evidence do we have — raw audit streams and attributed telemetry runs. History
            and Logs are strictly separate.
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {LOG_KINDS.map((k) => (
              <button
                key={k.key}
                type="button"
                aria-pressed={ops.consoleLogKind === k.key}
                onClick={() => ops.setConsoleLogKind(k.key)}
                className={`min-h-[44px] rounded border px-3 font-mono text-[10px] text-white ${
                  ops.consoleLogKind === k.key
                    ? 'border-[#8B5CFF] bg-[#8B5CFF]/20'
                    : 'border-white/20 bg-white/5'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
          {(ops.consoleLogKind === 'all' || ops.consoleLogKind === 'registry') && (
            <div className="mt-2">
              <div className="font-mono text-[10px] font-bold text-white">
                REGISTRY EVENTS — {p.logs.registry.length}
              </div>
              {p.logs.registry.length === 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No registry events recorded.</div>
              ) : (
                p.logs.registry.map((e, i) => (
                  <div key={`${e.kind}-${e.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    [{e.kind}] {new Date(e.at).toLocaleString()} — {e.detail}
                    {e.note ? ` — ${e.note}` : ''} — by {e.by}
                  </div>
                ))
              )}
            </div>
          )}
          {(ops.consoleLogKind === 'all' || ops.consoleLogKind === 'mission') && (
            <div className="mt-2">
              <div className="font-mono text-[10px] font-bold text-white">
                MISSION EVENTS — {p.logs.mission.length}
              </div>
              {p.logs.mission.length === 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No mission events recorded.</div>
              ) : (
                p.logs.mission.map((e, i) => (
                  <div key={`${e.kind}-${e.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    [{e.kind}] {new Date(e.at).toLocaleString()} — {e.note} — by {e.by ?? 'unrecorded'}
                  </div>
                ))
              )}
            </div>
          )}
          {(ops.consoleLogKind === 'all' || ops.consoleLogKind === 'telemetry') && (
            <div className="mt-2">
              <div className="font-mono text-[10px] font-bold text-white">
                TELEMETRY RUNS — {p.logs.telemetry.length}
              </div>
              {p.logs.telemetry.length === 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  No attributed telemetry runs recorded.
                </div>
              ) : (
                p.logs.telemetry.map((run, i) => (
                  <div key={`${run.executorId}-${run.finishedAt}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    • {run.executorId} — {run.status} · {formatAgeMs(nowMs - Date.parse(run.finishedAt))} ·{' '}
                    {run.durationMs}ms
                    {run.error ? ` · error: ${run.error}` : ''}
                  </div>
                ))
              )}
            </div>
          )}
          {(ops.consoleLogKind === 'all' || ops.consoleLogKind === 'tool-router') && (
            <div className="mt-2">
              <div className="font-mono text-[10px] font-bold text-white">
                TOOL ROUTER — {inputs.toolRouter.totalDecisions} decisions ·{' '}
                {inputs.toolRouter.inForceScopeCount} in-force scopes ·{' '}
                {inputs.toolRouter.grantEventCount} grant events
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                Tool Router decisions are computed, logged, and displayed — not yet enforced in the run
                path (step 5, Runtime work, blocked on WF-1A-3).
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                ALLOWED {inputs.toolRouter.allowed} · REQUIRES_APPROVAL{' '}
                {inputs.toolRouter.requiresApproval} · DENIED {inputs.toolRouter.denied}
                {Object.entries(inputs.toolRouter.byDeniedBy).map(([k, n]) => ` · ${k} ${n}`).join('')}
              </div>
              <div className="mt-2 font-mono text-[10px] font-bold text-white">
                DECISION LOG — {inputs.toolDecisions.length}
              </div>
              {inputs.toolDecisions.length === 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  No Tool Router decisions recorded.
                </div>
              ) : (
                inputs.toolDecisions.slice(0, 50).map((d, i) => (
                  <div key={`${d.at}-${d.toolId}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    [{d.decision}] {d.toolId ?? 'unknown tool'} — {d.reason} — actor{' '}
                    {routerActorLabel(d.actor)}
                    {d.onBehalfOf ? ` on behalf of ${d.onBehalfOf}` : ''} — scope{' '}
                    {d.scope ? d.scope.grantId : 'none'} ({d.scopeMatch}) —{' '}
                    {new Date(d.at).toLocaleString()}
                  </div>
                ))
              )}
              <div className="mt-2 font-mono text-[10px] font-bold text-white">
                GRANT EVENTS — {inputs.toolGrantEvents.length}
              </div>
              {inputs.toolGrantEvents.length === 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  No Tool Router grant events recorded.
                </div>
              ) : (
                inputs.toolGrantEvents.slice(0, 50).map((e, i) => (
                  <div key={`${e.kind}-${e.scopeId}-${e.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    [{e.kind}] {e.scopeId} — {e.reason} — {new Date(e.at).toLocaleString()}
                  </div>
                ))
              )}
              <div className="mt-2 font-mono text-[10px] font-bold text-white">
                IN-FORCE SCOPES — {inputs.toolScopes.filter((s) => s.status === 'in-force').length}
              </div>
              {inputs.toolScopes.filter((s) => s.status === 'in-force').length === 0 ? (
                <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  No in-force scopes — nothing is granted for assisted use.
                </div>
              ) : (
                inputs.toolScopes
                  .filter((s) => s.status === 'in-force')
                  .map((s) => (
                    <div key={s.id} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                      {s.id} — actor {routerActorLabel(s.actor)} — tools {s.toolIds.join(', ')} —
                      kinds {s.accessKinds.join(', ')} — mission{' '}
                      {s.missionId ?? 'none (principal/star-bound)'} — granted{' '}
                      {s.grantedAt ? new Date(s.grantedAt).toLocaleString() : 'unrecorded'} — ends at
                      mission terminal{s.missionId ? ` (${s.missionId})` : ''}, when a named tool is
                      revoked, or by owner revocation.
                    </div>
                  ))
              )}
            </div>
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="warnings">
          <div className="font-mono text-[10px] font-bold text-white">10 · WARNINGS</div>
          {p.warnings.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No warnings recorded.</div>
          ) : (
            p.warnings.map((w, i) => (
              <div key={i} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#FFB020]">
                • {w}
              </div>
            ))
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="dependencies">
          <div className="font-mono text-[10px] font-bold text-white">11 · DEPENDENCIES — ROLL-UP</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Derived at display time from held missions, open tasks, and owned workers' tasks —
            never stored.
          </div>
          {p.dependencies.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No dependencies recorded.</div>
          ) : (
            p.dependencies.map((d) => (
              <div key={`${d.kind}:${d.id}`} className="mt-1 break-all font-mono text-[10px] text-[#B8B8B8]">
                • {dependencyLabel(d)}
              </div>
            ))
          )}
        </div>

        {ownedWorkers.length > 0 ? (
          <div className="mt-3 border-t border-white/10 pt-3" data-console-field="workerSlot">
            <div className="font-mono text-[10px] font-bold text-white">WORKER SLOT — OWNED BY {record.displayName}</div>
            {ownedWorkers.map((w) => {
              const wp = workerProfile(w, record, inputs, nowMs);
              return (
                <div key={w.workerId} className="mt-2 rounded border border-white/10 bg-white/[0.02] p-2" data-console-worker={w.workerId} data-console-parent={record.id}>
                  <div className="font-mono text-[11px] font-bold text-white">{wp.identity.canonicalName}</div>
                  <div className="mt-0.5 break-all font-mono text-[10px] text-[#B8B8B8]">{w.workerId}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
                    {wp.status.status} · heartbeat {wp.status.heartbeatText}
                  </div>
                  <div className="mt-2">
                    <button
                      type="button"
                      className={btnCls}
                      onClick={() => ops.setConsoleSelectedWorkerId(w.workerId)}
                    >
                      OPEN WORKER DETAIL
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  };

  const renderWorkerDetail = () => {
    const w = selectedWorker;
    const parent = selectedWorkerParent;
    const wp = selectedWorkerProfile;
    if (!w || !parent || !wp) return null;
    const tel = wp.telemetry;
    return (
      <div className="rounded border border-[#8B5CFF]/40 bg-[#8B5CFF]/[0.04] p-3" data-console-detail="worker" data-console-worker={w.workerId} data-console-parent={parent.id}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-bold text-white">
            {wp.identity.canonicalName} — WORKER DETAIL · under {parent.displayName}
          </span>
          <button
            type="button"
            className="ml-auto flex min-h-[44px] items-center rounded border border-white/20 px-3 font-mono text-[10px] text-white"
            onClick={() => ops.setConsoleSelectedWorkerId(null)}
          >
            CLOSE
          </button>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="identity">
          <div className="font-mono text-[10px] font-bold text-white">1 · IDENTITY</div>
          <div className="mt-1 break-all font-mono text-[10px] text-[#B8B8B8]">
            {w.workerId} · {wp.identity.canonicalName} · approval {wp.identity.approvalState} ·
            parent {wp.identity.parentTribeId} · origin {wp.identity.origin ?? 'owner-spawned'}
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="assignment">
          <div className="font-mono text-[10px] font-bold text-white">2 · ASSIGNMENT</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Role: {wp.assignment.currentRole ?? '—'} · Autonomy: {wp.assignment.autonomyLevel ?? 'MANUAL'}
          </div>
          {wp.assignment.currentTask ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              Current task: {wp.assignment.currentTask.title} — {wp.assignment.currentTask.state}
              {wp.assignment.currentTask.missionId ? ` · mission ${wp.assignment.currentTask.missionId}` : ''}
            </div>
          ) : wp.assignment.unknownTaskId ? (
            <div className="mt-1 font-mono text-[10px] text-[#FFB020]">unknown task: {wp.assignment.unknownTaskId}</div>
          ) : (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              No task assigned — worker is IDLE / between assignments.
            </div>
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="missionCount">
          <div className="font-mono text-[10px] font-bold text-white">3 · MISSION COUNT</div>
          {wp.missionCount.mission ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              {wp.missionCount.mission.title} — {wp.missionCount.mission.state} ·{' '}
              {wp.missionCount.mission.progressLine}
            </div>
          ) : (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">{wp.missionCount.emptyText}</div>
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="status">
          <div className="font-mono text-[10px] font-bold text-white">4 · STATUS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {wp.status.status} · health {wp.status.health} · heartbeat {wp.status.heartbeatText}
            {wp.status.stale ? ' · STALE' : ''}
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">{wp.status.derivation}</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Live 0 / NOT_CONNECTED until the heartbeat loop runs — a stale worker is never assumed
            active.
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="telemetry">
          <div className="font-mono text-[10px] font-bold text-white">5 · TELEMETRY</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Latest run: {tel.latestRunText}
          </div>
          {tel.byWorker ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              {tel.byWorker.runCount} run{tel.byWorker.runCount === 1 ? '' : 's'} ·{' '}
              {tel.byWorker.success} success · {tel.byWorker.error} error · {tel.byWorker.denied}{' '}
              denied ({tel.byWorker.window})
              {tel.byWorker.avgMs !== null ? ` · avg ${tel.byWorker.avgMs}ms` : ' · not enough runs for an average'}
            </div>
          ) : (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              No runs recorded for this worker — NEVER RUN, never a zero duration.
            </div>
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="permissions">
          <div className="font-mono text-[10px] font-bold text-white">6 · PERMISSIONS</div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {wp.permissions.permissionProfile.length > 0 ? (
              wp.permissions.permissionProfile.map((perm) => (
                <span
                  key={perm}
                  className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white"
                >
                  {perm}
                </span>
              ))
            ) : (
              <span className="font-mono text-[10px] text-[#B8B8B8]">
                Spawn default: INFORMATIONAL
              </span>
            )}
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Ceiling (parent {parent.displayName}): {wp.permissions.ceiling.join(' · ')}
          </div>
          {wp.permissions.exceeds.length > 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#FFB020]">
              Warning — permission profile exceeds the principal's ceiling:{' '}
              {wp.permissions.exceeds.join(', ')}
            </div>
          ) : null}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="knowledgeAccess">
          <div className="font-mono text-[10px] font-bold text-white">7 · KNOWLEDGE ACCESS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Inherited from {wp.knowledgeAccess.inheritedFrom} — the worker has no
            knowledge-access table of its own.
          </div>
          <div className="mt-1 font-mono text-[10px] text-[#FFB020]">{wp.knowledgeAccess.notice}</div>
          <div className="mt-2 space-y-1">
            {KNOWLEDGE_DOMAINS.map((d) => {
              const level = wp.knowledgeAccess.access[d.key];
              return (
                <div key={d.key} className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                  <span className="text-white">{d.label}</span>
                  <span className={level === 'PROHIBITED' ? 'text-[#FF5A5A]' : level === 'RESTRICTED' ? 'text-[#FFB020]' : 'text-[#00B7FF]'}>
                    {level}
                  </span>
                  <span className="text-[#B8B8B8]">
                    {d.reserved ? '— reserved placeholder, source does not exist yet' : ''}
                    {d.key === 'financialExecution' ? '— always PROHIBITED, never editable' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="history">
          <div className="font-mono text-[10px] font-bold text-white">8 · HISTORY — LIFECYCLE</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            What happened — Spawned, Assigned, Started, Paused, Resumed, Completed, Archived.
            Evidence lives in Logs, not here.
          </div>
          {wp.history.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No history recorded.</div>
          ) : (
            wp.history.map((h, i) => (
              <div key={`${h.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                {new Date(h.at).toLocaleString()} — {h.from ?? '—'} → {h.to}
                {h.note ? ` — ${h.note}` : ''}
              </div>
            ))
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="logs">
          <div className="font-mono text-[10px] font-bold text-white">9 · LOGS — EVIDENCE</div>
          <div className="mt-2">
            <div className="font-mono text-[10px] font-bold text-white">RUNTIME EVENTS — 0</div>
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No runtime events recorded.</div>
          </div>
          <div className="mt-2">
            <div className="font-mono text-[10px] font-bold text-white">
              MISSION EVENTS — {wp.logs.mission.length}
            </div>
            {wp.logs.mission.length === 0 ? (
              <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No mission events recorded.</div>
            ) : (
              wp.logs.mission.map((e, i) => (
                <div key={`${e.kind}-${e.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  [{e.kind}] {new Date(e.at).toLocaleString()} — {e.note} — by {e.by ?? 'unrecorded'}
                </div>
              ))
            )}
          </div>
          <div className="mt-2">
            <div className="font-mono text-[10px] font-bold text-white">
              TELEMETRY RUNS — {wp.logs.telemetry.length}
            </div>
            {wp.logs.telemetry.length === 0 ? (
              <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No telemetry runs recorded.</div>
            ) : (
              wp.logs.telemetry.map((run, i) => (
                <div key={`${run.executorId}-${run.finishedAt}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                  • {run.executorId} — {run.status} · {formatAgeMs(nowMs - Date.parse(run.finishedAt))} ·{' '}
                  {run.durationMs}ms
                  {run.error ? ` · error: ${run.error}` : ''}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="warnings">
          <div className="font-mono text-[10px] font-bold text-white">10 · WARNINGS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Warnings — {wp.warnings.warnings.length}
          </div>
          {wp.warnings.warnings.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No warnings recorded.</div>
          ) : (
            wp.warnings.warnings.map((warn, i) => (
              <div key={i} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#FFB020]">
                • {warn}
              </div>
            ))
          )}
          <div className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
            Errors — {wp.warnings.errors.length}
          </div>
          {wp.warnings.errors.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No errors recorded.</div>
          ) : (
            wp.warnings.errors.map((err, i) => (
              <div key={i} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#FF5A5A]">
                • {err}
              </div>
            ))
          )}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3" data-console-field="dependencies">
          <div className="font-mono text-[10px] font-bold text-white">11 · DEPENDENCIES</div>
          {wp.dependencies.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No dependencies recorded.</div>
          ) : (
            wp.dependencies.map((d) => (
              <div key={`${d.kind}:${d.id}`} className="mt-1 break-all font-mono text-[10px] text-[#B8B8B8]">
                • {dependencyLabel(d)}
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mt-4 rounded border border-white/10 bg-black/40 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">COMMAND CONSOLE</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">PRINCIPAL + WORKER PROFILES · READ SURFACE WITH ACTION BUTTONS</span>
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]" data-console-header="rollup">
        {header.line}
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        The owner's single view of the workforce. Status is derived from records — ACTIVE means a
        mission record is ACTIVE, not a live worker claim. Workers: 0 recorded — engine not
        connected (Priority 6). Owner actions (assign/change role, set task note, unassign, set
        permissions, set knowledge) are set here, in the console detail, through the same existing
        functions the Registry detail calls — financialExecution is never offered. Heartbeat ages
        re-age every 30 seconds; every other field is a point-in-time read.
      </div>
      {ops.consoleMsg ? (
        <div className="mt-2 rounded border border-[#FFB020]/40 bg-[#FFB020]/10 p-2 font-mono text-[10px] text-[#FFB020]">
          {ops.consoleMsg}
        </div>
      ) : null}
      {ops.consoleRefError ? (
        <div className="mt-2 rounded border border-[#FF5A5A]/40 bg-[#FF5A5A]/10 p-2 font-mono text-[10px] text-[#FF5A5A]">
          {ops.consoleRefError}
        </div>
      ) : null}
      <div className="mt-3 space-y-3" data-console-list="rows">
        {rows.map((row) => {
          const record = row.record;
          const q = record.missionQueue;
          return (
            <div key={record.id} className="rounded border border-white/10 bg-white/[0.02] p-3" data-console-principal={record.id}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-white">{record.displayName}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                    STATUS_PILL[record.status] ?? STATUS_PILL.UNASSIGNED
                  }`}
                >
                  {record.status}
                </span>
                {record.currentRole ? (
                  <span className="rounded-full border border-[#8B5CFF]/40 bg-[#8B5CFF]/10 px-2 py-0.5 font-mono text-[10px] text-[#8B5CFF]">
                    {record.currentRole}
                    {record.currentRoleIsLegacy ? ' (legacy)' : ''}
                  </span>
                ) : (
                  <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
                    UNASSIGNED
                  </span>
                )}
                <span className="ml-auto font-mono text-[10px] text-[#B8B8B8]">
                  {q.counts.queued} queued · {q.counts.active} active · {q.counts.blocked} blocked · {q.counts.completed} completed
                </span>
              </div>
              <div className="mt-1 break-all font-mono text-[10px] text-[#B8B8B8]">{record.id}</div>
              <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{record.statusDerivation}</div>
              <div className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
                Workers: {workerLine(record)}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1">
                <span className="font-mono text-[10px] text-[#B8B8B8]">PERMISSIONS:</span>
                {record.permissionClass.map((p) => (
                  <span
                    key={p}
                    className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white"
                  >
                    {p}
                  </span>
                ))}
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                KNOWLEDGE: {knowledgeSummaryLine(record)} · Enforced by the Knowledge Layer — reads checked at read time.
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                Latest attributed run: {row.latestRunText}
              </div>
              {row.workers.length > 0 ? (
                <div className="mt-2 border-t border-white/10 pt-2">
                  <div className="font-mono text-[10px] font-bold text-white">WORKER SLOT</div>
                  {row.workers.map((w) => {
                    const wp = workerProfile(w, record, inputs, nowMs);
                    const taskTitle = wp.assignment.currentTask?.title ?? null;
                    const missionTitle = wp.missionCount.mission?.title ?? null;
                    return (
                      <div key={w.workerId} className="mt-2 rounded border border-white/10 bg-white/[0.02] p-2" data-console-worker={w.workerId} data-console-parent={record.id}>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-white">{wp.identity.canonicalName}</span>
                          <span className="font-mono text-[10px] text-[#B8B8B8]">
                            {wp.status.status} · heartbeat {wp.status.heartbeatText}
                          </span>
                        </div>
                        <div className="mt-0.5 break-all font-mono text-[10px] text-[#B8B8B8]">{w.workerId}</div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
                          {taskTitle ? `Task: ${taskTitle}` : 'No task assigned — worker is IDLE / between assignments.'}
                          {missionTitle ? ` · Mission: ${missionTitle}` : ''}
                        </div>
                        <div className="mt-2">
                          <button
                            type="button"
                            className={btnCls}
                            onClick={() => {
                              ops.setConsoleSelectedPrincipalId(record.id);
                              ops.setConsoleSelectedWorkerId(w.workerId);
                            }}
                          >
                            OPEN WORKER DETAIL
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
              <div className="mt-2">
                <button type="button" className={btnCls} onClick={() => openPrincipalDetail(record)}>
                  OPEN DETAIL
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {selected ? <div className="mt-3">{renderPrincipalDetail(selected)}</div> : null}
      {selectedWorkerProfile ? <div className="mt-3">{renderWorkerDetail()}</div> : null}
    </div>
  );
}
