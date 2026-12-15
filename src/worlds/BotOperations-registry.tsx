/* RegistrySection — Tribe Registry (Priority 2 of the owner's
 * multi-track bot plan).
 *
 * The Registry section in Bot Operations, directly after the
 * Missions section: the 12 canonical Tribe principals — identity
 * (permanent, from the roster), assignment role (changeable, from
 * the snapshot — the single role store), permission class and
 * knowledge-access table (Registry-owned), and derived mission
 * queues, status, tasks, workers, and history. Reads the joined
 * Registry record at render the same way the Missions section
 * reads the mission store — counts and lists from records,
 * nothing invented. A fresh device shows 12 UNASSIGNED
 * principals — NEVER a seeded assignment.
 *
 * State hook (useBotOpsStateRegistry) owns the Registry rows /
 * events state and the handlers; it receives hook A's state
 * (assignments + tasks, shared — never a second copy) and the
 * missions hook's state (missions + assignments, shared — the
 * Registry never loads its own stale copy of the mission store).
 * Mission events are re-read whenever the missions state changes,
 * so the merged history never lags a mission action in the same
 * session. Merged into BotOpsState by the composer
 * (BotOperations-core.tsx), same pattern as the missions hook.
 *
 * Truth boundary: these are OWNER-RECORDED management states. A
 * principal marked ACTIVE is a record that its mission is ACTIVE
 * — it is NOT a live worker claim. Workers are 0 recorded /
 * NOT_CONNECTED until Priority 6. Knowledge access is enforced
 * by the Knowledge Layer (Priority 3) — every workforce read is
 * checked at read time. Nothing here spawns a worker, runs an
 * executor, or executes anything financial.
 */
import { useEffect, useState } from 'react';
import {
  ROLE_LABELS,
  assignRole,
  assignTask,
  loadAssignments,
  unassign,
} from '../principal-assignments';
import {
  DEFAULT_KNOWLEDGE_ACCESS,
  KNOWLEDGE_DOMAINS,
  allPrincipalRecords,
  loadRegistryAuditEvents,
  loadRegistryRows,
  registrySummary,
  setKnowledgeAccess,
  setPermissionClass,
  unassignRefusalFor,
  type KnowledgeAccess,
  type KnowledgeAccessLevel,
  type RegistrySummary,
  type TribePrincipalRecord,
} from '../tribe-registry';
import { GRANTABLE_PERMISSIONS, type Permission } from '../permissions';
import { loadMissionEvents } from '../mission-events';
import { loadWorkerProjection } from '../worker-adapter';
import { loadKnowledgeEvents } from '../knowledge-events';
import { auditActorLabel, auditTrailCounts, loadAuditEvents, loadAuditView } from '../audit-trail';
import { missionProgressLine } from '../missions';
import type { BotOpsStateA } from './BotOperations-state-a';
import type { BotOpsStateMissions } from './BotOperations-missions';
import type { BotOpsState } from './BotOperations-core';

export function useBotOpsStateRegistry(a: BotOpsStateA, m: BotOpsStateMissions) {
  const { assignments, setAssignments, tasks } = a;
  const { missions, missionAssignments } = m;
  const [registryRows, setRegistryRows] = useState(() => loadRegistryRows());
  const [registryEvents, setRegistryEvents] = useState(() => loadRegistryAuditEvents());
  const [missionEvents, setMissionEvents] = useState(() => loadMissionEvents());
  // Mission events change whenever a mission action runs; the
  // missions hook's state changes with it, so re-read the events
  // on the same beat — the merged history never lags a mission
  // action in this session.
  useEffect(() => {
    setMissionEvents(loadMissionEvents());
  }, [missions, missionAssignments]);

  const records = allPrincipalRecords({
    assignments,
    registryRows,
    missions,
    missionAssignments,
    tasks,
    missionEvents,
    registryEvents,
    workers: loadWorkerProjection().records,
  });
  const summary: RegistrySummary = registrySummary(records);
  const [registryMsg, setRegistryMsg] = useState<string | null>(null);
  const [selectedRegistryPrincipalId, setSelectedRegistryPrincipalId] = useState<string | null>(null);

  // Detail-view inputs.
  const [registryRolePick, setRegistryRolePick] = useState<string>(ROLE_LABELS[0]);
  const [registryTaskText, setRegistryTaskText] = useState('');
  const [registryNote, setRegistryNote] = useState('');
  const [registryPerms, setRegistryPerms] = useState<Permission[]>(['INFORMATIONAL', 'READ_ONLY']);
  const [registryKnowledgeDomain, setRegistryKnowledgeDomain] = useState<keyof KnowledgeAccess>('search');
  const [registryKnowledgeLevel, setRegistryKnowledgeLevel] = useState<KnowledgeAccessLevel>('RESTRICTED');

  const selectedRegistryRecord =
    records.find((r) => r.id === selectedRegistryPrincipalId) ?? null;

  const doRegistryAssignRole = (principalId: string) => {
    const record = records.find((r) => r.id === principalId);
    const next = assignRole(loadAssignments(), principalId, registryRolePick, registryNote, 'owner');
    setAssignments(next);
    setRegistryMsg(
      next[principalId]?.currentRole === registryRolePick
        ? `${record?.displayName ?? principalId} now carries the ${registryRolePick} role.`
        : `Role not assigned — ${registryRolePick} is not an assignable role.`,
    );
  };

  const doRegistryAssignTask = (principalId: string) => {
    if (!registryTaskText.trim()) {
      setRegistryMsg('Write the task note first.');
      return;
    }
    const record = records.find((r) => r.id === principalId);
    const next = assignTask(loadAssignments(), principalId, registryTaskText, registryNote, 'owner');
    setAssignments(next);
    setRegistryTaskText('');
    setRegistryMsg(`Task note recorded for ${record?.displayName ?? principalId}.`);
  };

  const doRegistryUnassign = (principalId: string) => {
    const record = records.find((r) => r.id === principalId);
    const refusal = record ? unassignRefusalFor(record) : null;
    if (refusal) {
      setRegistryMsg(refusal);
      return;
    }
    const next = unassign(loadAssignments(), principalId, registryNote, 'owner');
    setAssignments(next);
    setRegistryMsg(
      `${record?.displayName ?? principalId} is now UNASSIGNED (role and task note cleared; mission assignments untouched).`,
    );
  };

  const doRegistrySetPermissions = (principalId: string) => {
    const res = setPermissionClass(loadRegistryRows(), principalId, registryPerms, 'owner', registryNote);
    if (res.error) {
      setRegistryEvents(loadRegistryAuditEvents());
      setRegistryMsg(res.error);
      return;
    }
    setRegistryRows(res.rows);
    setRegistryEvents(loadRegistryAuditEvents());
    const permName = records.find((r) => r.id === principalId)?.displayName ?? principalId;
    setRegistryMsg(
      `${permName} permission class is now ${registryPerms.join(' · ') || 'none'}.`,
    );
  };

  const doRegistrySetKnowledge = (principalId: string) => {
    const res = setKnowledgeAccess(
      loadRegistryRows(),
      principalId,
      registryKnowledgeDomain,
      registryKnowledgeLevel,
      'owner',
      registryNote,
    );
    if (res.error) {
      setRegistryEvents(loadRegistryAuditEvents());
      setRegistryMsg(res.error);
      return;
    }
    setRegistryRows(res.rows);
    setRegistryEvents(loadRegistryAuditEvents());
    const label =
      KNOWLEDGE_DOMAINS.find((d) => d.key === registryKnowledgeDomain)?.label ?? registryKnowledgeDomain;
    const knowName = records.find((r) => r.id === principalId)?.displayName ?? principalId;
    setRegistryMsg(`${knowName} knowledge access: ${label} → ${registryKnowledgeLevel}.`);
  };

  const toggleRegistryPerm = (p: Permission) =>
    setRegistryPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  return {
    registryRecords: records,
    registrySummary: summary,
    registryMsg,
    setRegistryMsg,
    // Shared state setters, exposed so the console detail's
    // owner actions (BotOperations-console.tsx) update the same
    // assignments / Registry rows the Registry section reads —
    // one state, never a second copy.
    setAssignments,
    setRegistryRows,
    setRegistryEvents,
    selectedRegistryPrincipalId,
    setSelectedRegistryPrincipalId,
    selectedRegistryRecord,
    registryRolePick,
    setRegistryRolePick,
    registryTaskText,
    setRegistryTaskText,
    registryNote,
    setRegistryNote,
    registryPerms,
    setRegistryPerms,
    toggleRegistryPerm,
    registryKnowledgeDomain,
    setRegistryKnowledgeDomain,
    registryKnowledgeLevel,
    setRegistryKnowledgeLevel,
    doRegistryAssignRole,
    doRegistryAssignTask,
    doRegistryUnassign,
    doRegistrySetPermissions,
    doRegistrySetKnowledge,
  };
}

export type BotOpsStateRegistry = ReturnType<typeof useBotOpsStateRegistry>;

const STATUS_PILL: Record<string, string> = {
  UNASSIGNED: 'border-white/20 bg-white/5 text-[#B8B8B8]',
  ASSIGNED: 'border-[#8B5CFF]/40 bg-[#8B5CFF]/10 text-[#8B5CFF]',
  ACTIVE: 'border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]',
  BLOCKED: 'border-[#FFB020]/40 bg-[#FFB020]/10 text-[#FFB020]',
  PAUSED: 'border-white/20 bg-white/5 text-[#B8B8B8]',
};

const inputCls =
  'w-full min-h-[44px] rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-xs text-white placeholder:text-[#B8B8B8]';
const btnCls =
  'flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50';

const KNOWLEDGE_LEVELS: KnowledgeAccessLevel[] = ['READ', 'RESTRICTED', 'PROHIBITED'];

/** Workers line for a record: honest about the engine state.
 *  0 recorded until Priority 6; a recorded worker shows its
 *  canonical name (or NAME_PENDING) and the live count, which is
 *  0 / NOT_CONNECTED until a real runtime exists. */
function workerLine(record: TribePrincipalRecord): string {
  const w = record.workers;
  if (w.count === 0) return '0 workers recorded — engine not connected';
  return `${w.count} recorded · live ${w.liveCount} (${w.runtimeState}) · ${w.names.join(', ')}`;
}

export function RegistrySection({ ops }: { ops: BotOpsState }) {
  const records = ops.registryRecords;
  const summary = ops.registrySummary;
  const selected = ops.selectedRegistryRecord;

  const openRegistryDetail = (record: TribePrincipalRecord) => {
    ops.setSelectedRegistryPrincipalId(record.id);
    ops.setRegistryRolePick(record.currentRole ?? ROLE_LABELS[0]);
    ops.setRegistryTaskText(record.currentTask ?? '');
    ops.setRegistryPerms([...record.permissionClass]);
    ops.setRegistryKnowledgeDomain('search');
    ops.setRegistryKnowledgeLevel(record.knowledgeAccess.search);
    ops.setRegistryNote('');
    ops.setRegistryMsg(null);
  };

  const knowledgeCounts = (record: TribePrincipalRecord) => {
    const levels = Object.values(record.knowledgeAccess) as KnowledgeAccessLevel[];
    const read = levels.filter((l) => l === 'READ').length;
    const restricted = levels.filter((l) => l === 'RESTRICTED').length;
    const prohibited = levels.filter((l) => l === 'PROHIBITED').length;
    return `${read} READ · ${restricted} RESTRICTED · ${prohibited} PROHIBITED`;
  };

  const renderRegistryCard = (record: TribePrincipalRecord) => {
    const q = record.missionQueue;
    const legacy = record.currentRoleIsLegacy;
    const noteMismatch =
      record.currentTask &&
      !record.openTasks.open.some(
        (t) => t.title.trim().toLowerCase() === record.currentTask!.trim().toLowerCase(),
      );
    return (
      <div key={record.id} className="rounded border border-white/10 bg-white/[0.02] p-3">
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
              {legacy ? ' (legacy)' : ''}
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
        {legacy ? (
          <div className="mt-2 rounded border border-[#FFB020]/40 bg-[#FFB020]/10 p-2">
            <div className="font-mono text-[10px] text-[#FFB020]">
              Analysis is a legacy role — reassign to one of the 12 current roles.
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <select
                className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
                value={ops.registryRolePick}
                onChange={(e) => ops.setRegistryRolePick(e.target.value)}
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
                onClick={() => {
                  ops.doRegistryAssignRole(record.id);
                  openRegistryDetail(record);
                }}
              >
                REASSIGN
              </button>
            </div>
          </div>
        ) : null}
        <div className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          {record.currentTask ? (
            <>
              <span className="text-white">TASK NOTE:</span> {record.currentTask}
            </>
          ) : (
            'No task note recorded.'
          )}{' '}
          · {record.openTasks.openCount} open task{record.openTasks.openCount === 1 ? '' : 's'} derived ·{' '}
          {record.openTasks.completed.length} completed
        </div>
        {noteMismatch ? (
          <div className="mt-1 font-mono text-[10px] text-[#FFB020]">
            Current task note: "{record.currentTask}" — no matching task record. The note and the
            derived tasks disagree; nothing was silently corrected.
          </div>
        ) : null}
        {record.openTasks.open.length > 0 ? (
          <div className="mt-1 space-y-0.5">
            {record.openTasks.open.slice(0, 3).map((t) => (
              <div key={t.id} className="break-all font-mono text-[10px] text-[#B8B8B8]">
                • {t.title} — {t.state}
              </div>
            ))}
          </div>
        ) : null}
        <div className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
          Workers: {workerLine(record)}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <span className="font-mono text-[10px] text-[#B8B8B8]">PERMISSIONS:</span>
          {record.permissionClass.length > 0 ? (
            record.permissionClass.map((p) => (
              <span
                key={p}
                className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-white"
              >
                {p}
              </span>
            ))
          ) : (
            <span className="font-mono text-[10px] text-[#B8B8B8]">none</span>
          )}
          <span className="font-mono text-[10px] text-[#B8B8B8]">· ceiling for workers under {record.displayName}</span>
        </div>
        <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
          KNOWLEDGE: {knowledgeCounts(record)} · Enforced by the Knowledge Layer — reads checked at read time.
        </div>
        <div className="mt-2 border-t border-white/10 pt-2">
          <div className="font-mono text-[10px] font-bold text-white">HISTORY — LAST 5</div>
          {record.history.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No history recorded yet.</div>
          ) : (
            record.history.slice(0, 5).map((h, i) => (
              <div key={`${h.source}-${h.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                [{h.source}] {new Date(h.at).toLocaleString()} — {h.change}
                {h.note ? ` — ${h.note}` : ''}
                {h.by ? ` — by ${h.by}` : ''}
              </div>
            ))
          )}
        </div>
        <div className="mt-2">
          <button type="button" className={btnCls} onClick={() => openRegistryDetail(record)}>
            OPEN DETAIL
          </button>
        </div>
      </div>
    );
  };

  const renderQueueList = (
    label: string,
    list: TribePrincipalRecord['missionQueue']['queued'],
  ) => {
    if (list.length === 0) return null;
    return (
      <div className="mt-3">
        <div className="font-mono text-[10px] font-bold text-white">
          {label} — {list.length}
        </div>
        {list.map((m) => (
          <div key={m.id} className="mt-1 rounded border border-white/10 bg-white/[0.02] p-2">
            <div className="break-all font-mono text-[11px] text-white">{m.title}</div>
            <div className="mt-0.5 break-all font-mono text-[10px] text-[#B8B8B8]">{m.id}</div>
            <div className="mt-0.5 font-mono text-[10px] text-[#B8B8B8]">
              {m.state} · {m.priority} · {missionProgressLine(m, ops.tasks)}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderRegistryDetail = (record: TribePrincipalRecord) => {
    const q = record.missionQueue;
    const stored = record.registryRowStored;
    return (
      <div className="rounded border border-[#8B5CFF]/40 bg-[#8B5CFF]/[0.04] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm font-bold text-white">{record.displayName} — REGISTRY DETAIL</span>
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
            onClick={() => ops.setSelectedRegistryPrincipalId(null)}
          >
            CLOSE
          </button>
        </div>
        <div className="mt-1 break-all font-mono text-[10px] text-[#B8B8B8]">{record.id}</div>
        <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{record.statusDerivation}</div>
        <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
          {stored
            ? 'Registry row stored — permission class and knowledge table below are recorded for this principal.'
            : 'No Registry row stored yet — permission class and knowledge table below are the defaults, not a recorded row.'}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">MISSION QUEUE</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            {q.counts.queued} queued · {q.counts.active} active · {q.counts.blocked} blocked · {q.counts.completed} completed
          </div>
          {renderQueueList('QUEUED', q.queued)}
          {renderQueueList('ACTIVE', q.active)}
          {renderQueueList('BLOCKED', q.blocked)}
          {renderQueueList('COMPLETED', q.completed)}
          {q.counts.queued + q.counts.active + q.counts.blocked + q.counts.completed === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">0 missions — this principal holds no mission.</div>
          ) : null}
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">KNOWLEDGE ACCESS</div>
          <div className="mt-1 font-mono text-[10px] text-[#FFB020]">
            Enforced by the Knowledge Layer — reads checked at read time. These rows are
            stored per principal; every workforce read is checked against them.
          </div>
          <div className="mt-2 space-y-1">
            {KNOWLEDGE_DOMAINS.map((d) => {
              const level = record.knowledgeAccess[d.key];
              const isDefault = level === DEFAULT_KNOWLEDGE_ACCESS[d.key];
              return (
                <div key={d.key} className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                  <span className="text-white">{d.label}</span>
                  <span className={level === 'PROHIBITED' ? 'text-[#FF5A5A]' : level === 'RESTRICTED' ? 'text-[#FFB020]' : 'text-[#00B7FF]'}>
                    {level}
                  </span>
                  <span className="text-[#B8B8B8]">
                    {isDefault ? '(default)' : '(changed)'}
                    {d.reserved ? ' — reserved placeholder, source does not exist yet' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">OWNER ACTIONS — ROLE &amp; TASK</div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select
              className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
              value={ops.registryRolePick}
              onChange={(e) => ops.setRegistryRolePick(e.target.value)}
              aria-label={`Role for ${record.displayName}`}
            >
              {ROLE_LABELS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button type="button" className={btnCls} onClick={() => ops.doRegistryAssignRole(record.id)}>
              ASSIGN ROLE
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              className={inputCls}
              value={ops.registryTaskText}
              onChange={(e) => ops.setRegistryTaskText(e.target.value)}
              placeholder="Task note (free text)…"
              aria-label={`Task note for ${record.displayName}`}
            />
            <button type="button" className={btnCls} onClick={() => ops.doRegistryAssignTask(record.id)}>
              SET TASK NOTE
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" className={btnCls} onClick={() => ops.doRegistryUnassign(record.id)}>
              UNASSIGN
            </button>
            <span className="font-mono text-[10px] text-[#B8B8B8]">
              Clears the role and task note only — never releases a mission assignment. A principal
              holding an ACTIVE mission cannot be unassigned until the mission is released or
              completes.
            </span>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">OWNER ACTIONS — PERMISSIONS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Owner-only. STAR cannot grant permissions via chat. TRANSACTIONAL and UNAVAILABLE are refused always —
            no option is offered for either. The class is a ceiling for workers spawned under this
            principal.
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {GRANTABLE_PERMISSIONS.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={ops.registryPerms.includes(p)}
                onClick={() => ops.toggleRegistryPerm(p)}
                className={`min-h-[44px] rounded border px-3 font-mono text-[10px] text-white ${
                  ops.registryPerms.includes(p)
                    ? 'border-[#8B5CFF] bg-[#8B5CFF]/20'
                    : 'border-white/20 bg-white/5'
                }`}
              >
                {p}
              </button>
            ))}
            <button type="button" className={btnCls} onClick={() => ops.doRegistrySetPermissions(record.id)}>
              SET PERMISSIONS
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">OWNER ACTIONS — KNOWLEDGE ACCESS</div>
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            Owner-only. STAR cannot change knowledge access via chat. Financial Execution is
            PROHIBITED and is not editable — it is never offered here.
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <select
              className="min-h-[44px] rounded border border-white/10 bg-[#050505] px-2 py-1 font-mono text-xs text-white"
              value={ops.registryKnowledgeDomain}
              onChange={(e) => {
                const key = e.target.value as keyof KnowledgeAccess;
                ops.setRegistryKnowledgeDomain(key);
                ops.setRegistryKnowledgeLevel(record.knowledgeAccess[key] ?? 'RESTRICTED');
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
              value={ops.registryKnowledgeLevel}
              onChange={(e) => ops.setRegistryKnowledgeLevel(e.target.value as KnowledgeAccessLevel)}
              aria-label="Knowledge access level"
            >
              {KNOWLEDGE_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            <button type="button" className={btnCls} onClick={() => ops.doRegistrySetKnowledge(record.id)}>
              SET KNOWLEDGE
            </button>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">CHANGE NOTE (OPTIONAL)</div>
          <input
            className={inputCls}
            value={ops.registryNote}
            onChange={(e) => ops.setRegistryNote(e.target.value)}
            placeholder="Why this change — recorded in history…"
            aria-label="Change note"
          />
          <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            The note is attached to the next role, task, permission, or knowledge change made here.
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-3">
          <div className="font-mono text-[10px] font-bold text-white">FULL HISTORY</div>
          {record.history.length === 0 ? (
            <div className="mt-1 font-mono text-[10px] text-[#B8B8B8]">No history recorded yet.</div>
          ) : (
            record.history.map((h, i) => (
              <div key={`${h.source}-${h.at}-${i}`} className="mt-1 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                [{h.source}] {new Date(h.at).toLocaleString()} — {h.change}
                {h.note ? ` — ${h.note}` : ''}
                {h.by ? ` — by ${h.by}` : ''}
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
        <span className="font-mono text-xs font-bold tracking-widest text-white">TRIBE REGISTRY</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">IDENTITY PERMANENT · ASSIGNMENT CHANGEABLE</span>
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        TRIBE REGISTRY — {summary.countsLine} — {summary.holdingMissions} principals hold missions
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        The 12 canonical Tribe principals. A principal's identity never changes; its role, task
        note, permission class, and knowledge access are owner-recorded and changeable. Status is
        derived from live records — a principal marked ACTIVE holds an ACTIVE mission record; it is
        NOT a live worker claim. Workers: 0 recorded — engine not connected (Priority 6).
        Knowledge access is enforced by the Knowledge Layer — every workforce read is checked at read time.
      </div>
      {ops.registryMsg ? (
        <div className="mt-2 rounded border border-[#FFB020]/40 bg-[#FFB020]/10 p-2 font-mono text-[10px] text-[#FFB020]">
          {ops.registryMsg}
        </div>
      ) : null}
      <div className="mt-3 space-y-3">
        {records.map((record) => renderRegistryCard(record))}
      </div>
      {selected ? <div className="mt-3">{renderRegistryDetail(selected)}</div> : null}
      {renderKnowledgeAudit()}
      {renderAuditTrail()}
    </div>
  );
}

/** Knowledge Layer audit view (Knowledge Layer spec §19.2) —
 *  read-only: the newest 20 knowledge events (denials,
 *  failures, ref resolutions), each with its actor, domain, and
 *  reason. It exists so the owner can see the gate working: a
 *  gate that never denies is either untested or bypassed. The
 *  view writes nothing and offers no actions. Events are read
 *  from the store at render time, so opening the section always
 *  shows the current audit. */
const renderKnowledgeAudit = () => {
  const events = loadKnowledgeEvents().slice(-20).reverse();
  return (
    <div className="mt-3 rounded border border-white/10 bg-black/40 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">KNOWLEDGE LAYER — AUDIT</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">READ-ONLY · NEWEST 20</span>
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        Enforced by the Knowledge Layer — reads checked at read time. Denials, failures, and ref
        resolutions, each with its actor, domain, and reason. This view writes nothing and offers
        no actions.
      </div>
      {events.length === 0 ? (
        <div className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
          No knowledge events recorded yet — no denial, failure, or ref resolution has happened in
          this profile.
        </div>
      ) : (
        events.map((e, i) => (
          <div
            key={`${e.kind}-${e.at}-${i}`}
            className="mt-2 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]"
          >
            [{e.kind}] {new Date(e.at).toLocaleString()} — {e.detail}
            {e.note ? ` — ${e.note}` : ''} — actor{' '}
            {e.angelId ? `ANGEL ${e.angelId}` : e.principalId} · by {e.by}
          </div>
        ))
      )}
    </div>
  );
};

/** Audit trail view (P3 Audit Trail Design §3.3; OQ-P3-2–OQ-P3-5
 *  RULED Dec 4 ~17:20) — read-only: the newest 20 audit
 *  records, each with its actor, action, gate, and reason, plus
 *  the approval where one applies. Modelled on the KL §19.2
 *  audit view above: this view writes nothing and offers no
 *  actions. It exists so the owner can answer "who approved
 *  what, when, why" after the fact. The counts are stated
 *  honestly: protected approval records are never evicted
 *  (Ruling 3), operational records rotate under the 200-cap,
 *  and the store may grow past 200 on protected records
 *  alone. When the operational list is at its cap, the oldest
 *  operational records are dropped first — the counts make
 *  that rotation visible; no record is selectively removed. */
const renderAuditTrail = () => {
  // The view is the newest 20; the counts cover the whole
  // store, so the rotation is visible even when the view is
  // only a slice of it.
  const view = loadAuditView();
  const counts = auditTrailCounts(loadAuditEvents());
  return (
    <div className="mt-3 rounded border border-white/10 bg-black/40 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">AUDIT TRAIL</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">READ-ONLY · NEWEST 20</span>
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        One record per auditable action — who approved what, when, why. Approval records are
        protected from silent eviction; operational records rotate under the 200-cap, oldest
        first. This view writes nothing and offers no actions.
      </div>
      <div className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {counts.total} record{counts.total === 1 ? '' : 's'} — {counts.protectedCount} protected
        approval{counts.protectedCount === 1 ? '' : 's'} retained · {counts.operationalCount}{' '}
        operational (cap {counts.operationalCap})
        {counts.total > counts.operationalCap
          ? ' — store past 200 on protected approvals alone'
          : ''}
        {counts.operationalCount >= counts.operationalCap
          ? ' — operational records are at the cap; the oldest operational records are dropped first, approval records never.'
          : ''}
      </div>
      {view.length === 0 ? (
        <div className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
          No audit events recorded yet — no approval-gated action has been recorded in this
          profile. An empty trail is an absent record, not a clean one.
        </div>
      ) : (
        view.map((e) => (
          <div
            key={e.recordId}
            className="mt-2 break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]"
          >
            [{e.action}] {new Date(e.at).toLocaleString()} — {e.reason} — actor{' '}
            {auditActorLabel(e.actor)} · gate {e.gateType}
            {e.retention === 'protected' ? ' · protected' : ''}
            {e.approval
              ? ` — approved by owner: ${e.approval.scope} · reason: ${e.approval.reason} · ${e.approval.channel} · ${new Date(e.approval.approvedAt).toLocaleString()}${e.approval.approvalRef ? ` · ref ${e.approval.approvalRef}` : ''}`
              : ''}
          </div>
        ))
      )}
    </div>
  );
};
