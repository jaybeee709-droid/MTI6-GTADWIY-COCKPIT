/* MissionsSection — WF-2 Mission System (Priority 1 of the
 * owner's multi-track bot plan).
 *
 * The Missions section in Bot Operations, alongside TEAM LOOP:
 * list, detail, create form, assign control, transition controls,
 * history (last 5 in the list, full log in the detail view),
 * progress (derived). Reads the mission store at render the same
 * way TEAM LOOP reads its stores — counts and lists from records,
 * nothing invented. A fresh device shows 0 missions — NEVER a
 * seeded demo mission.
 *
 * State hook (useBotOpsStateMissions) owns the missions /
 * assignments state and the handlers; it receives hook A's state
 * for the task list (progress derivation and task linking) and
 * setTasks (link/unlink updates the shared task store, so the
 * work queue stays in sync). Merged into BotOpsState by the
 * composer (BotOperations-core.tsx), same pattern as state B.
 *
 * Truth boundary: these are OWNER-RECORDED management states. A
 * mission marked ACTIVE is a record that the owner moved it to
 * ACTIVE — it is NOT a live worker claim. Nothing here spawns a
 * worker, runs an executor, or executes anything financial.
 */
import { useMemo, useState } from 'react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { ROLE_LABELS } from '../principal-assignments';
import { GRANTABLE_PERMISSIONS, type Permission } from '../permissions';
import {
  approveMission,
  assignMission,
  createMission,
  currentAssignment,
  denyMission,
  linkTask,
  loadAssignmentStore,
  loadMissionAssignments,
  loadMissionStore,
  loadMissions,
  missionProgressLine,
  MISSION_LINKABLE_TASK_STATES,
  MISSION_PRIORITIES,
  MISSION_TRANSITIONS,
  principalDisplayName,
  releaseAssignment,
  transitionMission,
  unlinkTask,
  type Mission,
  type MissionAssignment,
  type MissionPriority,
  type MissionState,
} from '../missions';
import { loadTasks } from '../worker-tasks';
import {
  classifyRefs,
  parseRefsInput,
  refsOutcomeText,
  refsSummaryText,
  summarizeRefClassifications,
} from '../command-console';
import type { BotOpsStateA } from './BotOperations-state-a';
import type { BotOpsState } from './BotOperations-core';

export function useBotOpsStateMissions(a: BotOpsStateA) {
  const { tasks, setTasks } = a;
  const [missions, setMissions] = useState<Mission[]>(() => loadMissions());
  const [missionAssignments, setMissionAssignments] = useState<MissionAssignment[]>(() => loadMissionAssignments());
  // Load note, computed once at mount: invalid stored records are
  // dropped by the loaders (§5) and the drop is surfaced here —
  // never silently, never crashing the screen.
  const [missionLoadNote] = useState<string | null>(() => {
    const m = loadMissionStore();
    const s = loadAssignmentStore();
    const parts: string[] = [];
    if (m.dropped > 0)
      parts.push(`${m.dropped} stored mission record(s) did not validate and were not loaded`);
    if (s.dropped > 0)
      parts.push(`${s.dropped} stored assignment record(s) did not validate and were not loaded`);
    return parts.length > 0 ? parts.join(' · ') : null;
  });
  const [missionMsg, setMissionMsg] = useState<string | null>(null);
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);

  // Create form state.
  const [missionTitle, setMissionTitle] = useState('');
  const [missionObjective, setMissionObjective] = useState('');
  const [missionPrincipal, setMissionPrincipal] = useState('');
  const [missionRole, setMissionRole] = useState<string>(ROLE_LABELS[0]);
  const [missionPriority, setMissionPriority] = useState<MissionPriority>('Medium');
  const [missionDeps, setMissionDeps] = useState<string[]>([]);
  const [missionPerms, setMissionPerms] = useState<Permission[]>(['INFORMATIONAL', 'READ_ONLY']);
  // Refs input (Mission Refs Input, Dec 4): raw textarea text.
  // The preview below derives from it — live, display-only,
  // no events, no resolution (spec D-MR-2).
  const [missionRefsText, setMissionRefsText] = useState('');

  // Detail-view inputs (evidence to complete, reason to fail,
  // assignment controls, task linking).
  const [assignPrincipal, setAssignPrincipal] = useState('');
  const [assignRole, setAssignRole] = useState<string>(ROLE_LABELS[0]);
  const [missionEvidence, setMissionEvidence] = useState('');
  const [missionReason, setMissionReason] = useState('');
  const [linkTaskId, setLinkTaskId] = useState('');

  const missionCounts = (Object.keys(MISSION_TRANSITIONS) as MissionState[]).reduce(
    (acc, state) => ({ ...acc, [state]: missions.filter((m) => m.state === state).length }),
    {} as Record<MissionState, number>,
  );
  const draftMissions = missions.filter((m) => m.state === 'DRAFT');
  const liveMissions = missions.filter((m) => m.state !== 'DRAFT');
  const selectedMission = missions.find((m) => m.id === selectedMissionId) ?? null;
  // Named selectedMissionAssignment (not selectedAssignment) —
  // hook A already owns `selectedAssignment` (a PrincipalAssignment
  // snapshot); the two must never collide in the merged BotOpsState.
  const selectedMissionAssignment = selectedMission
    ? currentAssignment(missionAssignments, selectedMission.id)
    : null;

  // Refs preview (live, display-only): parse the textarea,
  // then classify against the live stores. The intended holder
  // is the principal pick — null while none is chosen, in
  // which case no "will DENY" consequence can be stated.
  const missionRefsParsed = useMemo(() => parseRefsInput(missionRefsText), [missionRefsText]);
  const missionRefsPreview = useMemo(
    () =>
      missionRefsParsed.refs.length > 0
        ? classifyRefs(missionRefsParsed.refs, missionPrincipal || null)
        : [],
    [missionRefsParsed, missionPrincipal],
  );

  const doCreateMission = () => {
    // Recompute at submit time (fresh stores, not the render
    // memo): parse, classify, then pass refs + meta to the
    // existing CreateMissionInput.refs field — no createMission
    // signature change.
    const parsed = parseRefsInput(missionRefsText);
    const preview =
      parsed.refs.length > 0 ? classifyRefs(parsed.refs, missionPrincipal || null) : [];
    const refs = parsed.refs;
    const refsMeta =
      refs.length > 0
        ? {
            summary: refsSummaryText(preview),
            classification: summarizeRefClassifications(preview).counts,
            duplicatesRemoved: parsed.duplicatesRemoved,
          }
        : undefined;
    const res = createMission(loadMissions(), {
      title: missionTitle,
      objective: missionObjective,
      priority: missionPriority,
      dependsOn: missionDeps,
      permissionClass: missionPerms,
      refs,
      refsMeta,
      createdBy: 'owner',
    });
    if (res.error || !res.mission) {
      setMissionMsg(res.error ?? 'Could not create the mission.');
      return;
    }
    let ms = res.missions;
    let as = loadMissionAssignments();
    let assignError: string | null = null;
    if (missionPrincipal) {
      const ar = assignMission(ms, as, {
        missionId: res.mission.id,
        principalId: missionPrincipal,
        role: missionRole,
        assignedBy: 'owner',
      });
      if (ar.error) assignError = ar.error;
      else {
        ms = ar.missions;
        as = ar.assignments;
      }
    }
    setMissions(ms);
    setMissionAssignments(as);
    setMissionTitle('');
    setMissionObjective('');
    setMissionPrincipal('');
    setMissionRefsText('');
    setMissionDeps([]);
    setMissionMsg(
      assignError
        ? `Created "${res.mission.title}" as DRAFT, but assignment failed: ${assignError}`
        : refs.length > 0
          ? `Created — "${res.mission.title}" is now a DRAFT mission. ${refsOutcomeText(preview, parsed.duplicatesRemoved)}`
          : `Created — "${res.mission.title}" is now a DRAFT mission.`,
    );
  };

  const doTransitionMission = (id: string, to: MissionState) => {
    // The reason input doubles as the blocker reason for BLOCKED
    // and the failure reason for FAILED; the evidence input is
    // used only for COMPLETE.
    const res = transitionMission(loadMissions(), loadMissionAssignments(), loadTasks(), id, to, {
      evidence: missionEvidence,
      reason: missionReason,
      blockerReason: missionReason,
    }, 'owner');
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setMissions(res.missions);
    setMissionAssignments(res.assignments);
    setMissionEvidence('');
    setMissionReason('');
    setMissionMsg(`"${id}" → ${to}.`);
  };

  const doApproveMission = (id: string) => {
    const res = approveMission(loadMissions(), id, 'owner');
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setMissions(res.missions);
    setMissionMsg(`"${id}" approved — it can now be queued.`);
  };

  const doDenyMission = (id: string) => {
    const res = denyMission(loadMissions(), id, 'owner');
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setMissions(res.missions);
    setMissionMsg(`"${id}" denied — it stays a draft and cannot be queued.`);
  };

  const doAssignMission = (missionId: string) => {
    if (!assignPrincipal) {
      setMissionMsg('Choose a principal to assign.');
      return;
    }
    const res = assignMission(loadMissions(), loadMissionAssignments(), {
      missionId,
      principalId: assignPrincipal,
      role: assignRole,
      assignedBy: 'owner',
    });
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setMissions(res.missions);
    setMissionAssignments(res.assignments);
    setMissionMsg(`Assigned to ${principalDisplayName(assignPrincipal)} (${assignRole}).`);
  };

  const doReleaseAssignment = (assignmentId: string) => {
    const res = releaseAssignment(loadMissions(), loadMissionAssignments(), assignmentId, 'owner');
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setMissions(res.missions);
    setMissionAssignments(res.assignments);
    setMissionMsg('Assignment released.');
  };

  const doLinkTask = (missionId: string) => {
    if (!linkTaskId) {
      setMissionMsg('Choose a task to link.');
      return;
    }
    const res = linkTask(loadTasks(), loadMissions(), missionId, linkTaskId, 'owner');
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setTasks(res.tasks);
    setLinkTaskId('');
    setMissionMsg(`Task ${linkTaskId} linked to the mission.`);
  };

  const doUnlinkTask = (missionId: string, taskId: string) => {
    const res = unlinkTask(loadTasks(), loadMissions(), missionId, taskId, 'owner');
    if (res.error) {
      setMissionMsg(res.error);
      return;
    }
    setTasks(res.tasks);
    setMissionMsg(`Task ${taskId} unlinked from the mission.`);
  };

  const toggleMissionDep = (id: string) =>
    setMissionDeps((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleMissionPerm = (p: Permission) =>
    setMissionPerms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  return {
    missions,
    missionAssignments,
    missionLoadNote,
    missionMsg,
    setMissionMsg,
    selectedMissionId,
    setSelectedMissionId,
    missionTitle,
    setMissionTitle,
    missionObjective,
    setMissionObjective,
    missionPrincipal,
    setMissionPrincipal,
    missionRole,
    setMissionRole,
    missionPriority,
    setMissionPriority,
    missionDeps,
    toggleMissionDep,
    missionPerms,
    toggleMissionPerm,
    missionRefsText,
    setMissionRefsText,
    missionRefsParsed,
    missionRefsPreview,
    assignPrincipal,
    setAssignPrincipal,
    assignRole,
    setAssignRole,
    missionEvidence,
    setMissionEvidence,
    missionReason,
    setMissionReason,
    linkTaskId,
    setLinkTaskId,
    missionCounts,
    draftMissions,
    liveMissions,
    selectedMission,
    selectedMissionAssignment,
    doCreateMission,
    doTransitionMission,
    doApproveMission,
    doDenyMission,
    doAssignMission,
    doReleaseAssignment,
    doLinkTask,
    doUnlinkTask,
  };
}

export type BotOpsStateMissions = ReturnType<typeof useBotOpsStateMissions>;

const STATE_PILL: Record<MissionState, string> = {
  DRAFT: 'border-white/20 bg-white/5 text-[#B8B8B8]',
  QUEUED: 'border-[#8B5CFF]/40 bg-[#8B5CFF]/10 text-[#8B5CFF]',
  ACTIVE: 'border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]',
  BLOCKED: 'border-[#FFB020]/40 bg-[#FFB020]/10 text-[#FFB020]',
  PAUSED: 'border-white/20 bg-white/5 text-[#B8B8B8]',
  COMPLETE: 'border-[#32D74B]/40 bg-[#32D74B]/10 text-[#32D74B]',
  FAILED: 'border-[#FFB020]/40 bg-[#FFB020]/10 text-[#FFB020]',
  CANCELED: 'border-white/20 bg-white/5 text-[#B8B8B8]',
};

const inputCls =
  'w-full min-h-[44px] rounded border border-white/10 bg-[#050505] px-3 py-2 font-mono text-xs text-white placeholder:text-[#B8B8B8]';
const btnCls =
  'flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50';

export function MissionsSection({ ops }: { ops: BotOpsState }) {
  const {
    tasks,
    missions,
    missionLoadNote,
    missionMsg,
    selectedMissionId,
    setSelectedMissionId,
    missionTitle,
    setMissionTitle,
    missionObjective,
    setMissionObjective,
    missionPrincipal,
    setMissionPrincipal,
    missionRole,
    setMissionRole,
    missionPriority,
    setMissionPriority,
    missionDeps,
    toggleMissionDep,
    missionPerms,
    toggleMissionPerm,
    missionRefsText,
    setMissionRefsText,
    missionRefsParsed,
    missionRefsPreview,
    assignPrincipal,
    setAssignPrincipal,
    assignRole,
    setAssignRole,
    missionEvidence,
    setMissionEvidence,
    missionReason,
    setMissionReason,
    linkTaskId,
    setLinkTaskId,
    missionCounts,
    draftMissions,
    liveMissions,
    selectedMission,
    selectedMissionAssignment,
    doCreateMission,
    doTransitionMission,
    doApproveMission,
    doDenyMission,
    doAssignMission,
    doReleaseAssignment,
    doLinkTask,
    doUnlinkTask,
  } = ops;

  const linkableTasks = tasks.filter(
    (t) => t.missionId === null && (MISSION_LINKABLE_TASK_STATES as readonly string[]).includes(t.state),
  );

  const renderMissionCard = (mission: Mission) => {
    const progress = missionProgressLine(mission, tasks);
    const unmetDeps = mission.dependsOn
      .map((d) => missions.find((m) => m.id === d))
      .filter((d): d is Mission => !!d && d.state !== 'COMPLETE');
    const isSelected = selectedMissionId === mission.id;
    return (
      <div key={mission.id} className="rounded-lg border border-white/10 bg-[#050505] p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold text-white">{mission.title}</span>
          <span className="flex flex-wrap items-center gap-2">
            <span className={`rounded border px-2 py-0.5 font-mono text-[10px] ${STATE_PILL[mission.state]}`}>
              {mission.state}
            </span>
            <span className="rounded border border-white/10 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
              {mission.priority}
            </span>
            {mission.approvalStatus === 'PENDING' && (
              <span className="rounded border border-[#FFB020]/40 bg-[#FFB020]/10 px-2 py-0.5 font-mono text-[10px] text-[#FFB020]">
                PENDING APPROVAL
              </span>
            )}
            {mission.approvalStatus === 'DENIED' && (
              <span className="rounded border border-[#FFB020]/40 bg-[#FFB020]/10 px-2 py-0.5 font-mono text-[10px] text-[#FFB020]">
                DENIED
              </span>
            )}
          </span>
        </div>
        <p className="font-mono text-[10px] text-[#B8B8B8] break-all">{mission.id}</p>
        <p className="font-mono text-[10px] leading-relaxed text-white">{mission.objective}</p>
        <p className="font-mono text-[10px] text-white">
          {mission.principalId
            ? `${principalDisplayName(mission.principalId)}${mission.role ? ` · ${mission.role}` : ''}`
            : 'UNASSIGNED'}
        </p>
        <p className="font-mono text-[10px] text-[#8B5CFF]">{progress}</p>
        {unmetDeps.map((d) => (
          <p key={d.id} className="font-mono text-[10px] text-[#FFB020]">
            WAITING ON: {d.title} ({d.state})
          </p>
        ))}
        {mission.state === 'BLOCKED' && mission.blockerReason && (
          <p className="font-mono text-[10px] text-[#FFB020]">BLOCKED: {mission.blockerReason}</p>
        )}
        <p className="font-mono text-[9px] text-[#B8B8B8]">
          PERMISSIONS: {mission.permissionClass.join(' · ')}
        </p>
        {mission.state === 'COMPLETE' && mission.completionEvidence && (
          <p className="font-mono text-[10px] leading-relaxed text-[#32D74B]">
            EVIDENCE: {mission.completionEvidence}
          </p>
        )}
        {mission.state === 'FAILED' && mission.blockerReason && (
          <p className="font-mono text-[10px] leading-relaxed text-[#FFB020]">
            FAILED: {mission.blockerReason}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={btnCls} onClick={() => setSelectedMissionId(isSelected ? null : mission.id)}>
            {isSelected ? 'CLOSE DETAIL' : 'OPEN DETAIL'}
          </button>
          {mission.approvalStatus === 'PENDING' && (
            <>
              <button type="button" className={btnCls} onClick={() => doApproveMission(mission.id)}>
                ✓ APPROVE
              </button>
              <button type="button" className={btnCls} onClick={() => doDenyMission(mission.id)}>
                ✕ DENY
              </button>
            </>
          )}
        </div>
        {/* History — last 5 in the list; the full log is in the detail view. */}
        <div className="space-y-1 border-t border-white/10 pt-2">
          {mission.history.length === 0 && (
            <p className="font-mono text-[9px] text-[#B8B8B8]">No history recorded.</p>
          )}
          {[...mission.history].slice(-5).reverse().map((h, i) => (
            <p key={`${h.at}-${i}`} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              {new Date(h.at).toLocaleString()} · {h.from ?? '—'} → {h.to} · {h.note}
            </p>
          ))}
        </div>
      </div>
    );
  };

  const renderDetail = (mission: Mission) => {
    const linked = tasks
      .filter((t) => t.missionId === mission.id)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
    const allowed = MISSION_TRANSITIONS[mission.state];
    return (
      <div className="rounded-lg border border-[#8B5CFF]/40 bg-[#050505] p-3 space-y-3">
        <p className="font-mono text-xs font-semibold text-[#8B5CFF]">MISSION DETAIL — {mission.title}</p>
        <p className="font-mono text-[10px] text-[#B8B8B8] break-all">ID: {mission.id}</p>
        <p className="font-mono text-[10px] leading-relaxed text-white">
          OBJECTIVE: {mission.objective}
        </p>
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          REFS: {mission.refs.length > 0 ? mission.refs.join(' · ') : 'No refs recorded'}
        </p>
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          CREATED: {new Date(mission.createdAt).toLocaleString()} · BY {mission.createdBy.toUpperCase()} · APPROVAL{' '}
          {mission.approvalStatus}
        </p>

        {/* Assign control */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <p className="font-mono text-[10px] text-[#8B5CFF]">ASSIGN TO A TRIBE PRINCIPAL</p>
          <div className="grid gap-2 md:grid-cols-2">
            <select
              className={inputCls}
              value={assignPrincipal}
              onChange={(e) => setAssignPrincipal(e.target.value)}
              aria-label="Principal to assign"
            >
              <option value="">— choose a principal —</option>
              {TRIBE_PRINCIPALS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                </option>
              ))}
            </select>
            <select
              className={inputCls}
              value={assignRole}
              onChange={(e) => setAssignRole(e.target.value)}
              aria-label="Assignment role"
            >
              {ROLE_LABELS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btnCls} onClick={() => doAssignMission(mission.id)}>
              ASSIGN
            </button>
            {selectedMissionAssignment && (
              <button
                type="button"
                className={btnCls}
                onClick={() => doReleaseAssignment(selectedMissionAssignment.id)}
              >
                RELEASE {principalDisplayName(selectedMissionAssignment.principalId)}
              </button>
            )}
            {selectedMissionAssignment && (
              <span className="font-mono text-[9px] text-[#B8B8B8]">
                CURRENT: {principalDisplayName(selectedMissionAssignment.principalId)} · {selectedMissionAssignment.role} ·{' '}
                {selectedMissionAssignment.state} · BY {selectedMissionAssignment.assignedBy.toUpperCase()} · WORKER: NONE (WF-2)
              </span>
            )}
          </div>
        </div>

        {/* Transition controls */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <p className="font-mono text-[10px] text-[#8B5CFF]">MOVE MISSION</p>
          {allowed.length === 0 && (
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              Terminal state — no moves out of {mission.state}.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {allowed.map((to) => (
              <button
                key={to}
                type="button"
                className={btnCls}
                onClick={() => doTransitionMission(mission.id, to)}
              >
                → {to}
              </button>
            ))}
          </div>
          {allowed.includes('COMPLETE') && (
            <input
              className={inputCls}
              value={missionEvidence}
              onChange={(e) => setMissionEvidence(e.target.value)}
              aria-label="Completion evidence (required to mark COMPLETE) — what was produced, in words" placeholder="Completion evidence (required to mark COMPLETE) — what was produced, in words"
            />
          )}
          {allowed.includes('FAILED') && (
            <input
              className={inputCls}
              value={missionReason}
              onChange={(e) => setMissionReason(e.target.value)}
              aria-label="Failure reason (required to mark FAILED)" placeholder="Failure reason (required to mark FAILED)"
            />
          )}
          {allowed.includes('BLOCKED') && (
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              To BLOCK, use the reason field above as the blocker reason. ACTIVE needs an assigned principal and
              all dependencies COMPLETE.
            </p>
          )}
        </div>

        {/* Linked tasks */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <p className="font-mono text-[10px] text-[#8B5CFF]">
            LINKED TASKS — {missionProgressLine(mission, tasks)}
          </p>
          {linked.length === 0 && (
            <p className="font-mono text-[10px] text-[#B8B8B8]">No tasks linked yet.</p>
          )}
          {linked.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-white/10 bg-[#101010] p-2">
              <span className="font-mono text-[10px] text-white">
                {t.title} · {t.state}
                {t.principal && mission.principalId && t.principal !== mission.principalId && (
                  <span className="text-[#FFB020]">
                    {' '}
                    · PRINCIPAL MISMATCH: task is {principalDisplayName(t.principal)}, mission is{' '}
                    {principalDisplayName(mission.principalId)}
                  </span>
                )}
              </span>
              <button
                type="button"
                className={btnCls}
                disabled={t.state === 'ACTIVE'}
                onClick={() => doUnlinkTask(mission.id, t.id)}
              >
                UNLINK
              </button>
            </div>
          ))}
          {linkableTasks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                className={inputCls}
                value={linkTaskId}
                onChange={(e) => setLinkTaskId(e.target.value)}
                aria-label="Task to link"
              >
                <option value="">— link an unassigned task —</option>
                {linkableTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.state})
                  </option>
                ))}
              </select>
              <button type="button" className={btnCls} onClick={() => doLinkTask(mission.id)}>
                LINK TASK
              </button>
            </div>
          )}
        </div>

        {/* Full history */}
        <div className="space-y-1 border-t border-white/10 pt-3">
          <p className="font-mono text-[10px] text-[#8B5CFF]">FULL HISTORY — {mission.history.length} entr(ies)</p>
          {[...mission.history].reverse().map((h, i) => (
            <p key={`${h.at}-${i}`} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              {new Date(h.at).toLocaleString()} · {h.from ?? '—'} → {h.to} · {h.note}
            </p>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* MISSIONS (WF-2) — the manager's ledger: STAR drafts, the
          owner confirms, Tribe principals are assigned, tasks link,
          progress is derived from records. Nothing here spawns a
          worker, runs an executor, or executes anything. */}
      <div className="rounded-xl border border-[#8B5CFF]/40 bg-[#101010] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">
            MISSIONS — WF-2 · STAR DRAFTS · OWNER CONFIRMS · PRINCIPALS ONLY
          </span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            {missions.length} mission(s) · RECORDS ONLY · NO WORKERS ACTIVE
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(MISSION_TRANSITIONS) as MissionState[]).map((state) => (
            <span
              key={state}
              className="rounded-lg border border-white/10 bg-[#050505] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white"
            >
              {state} {missionCounts[state] ?? 0}
            </span>
          ))}
        </div>
        {missions.length === 0 && (
          <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            No missions yet — create one below. Nothing is seeded; a fresh device shows 0 missions.
          </p>
        )}
        {missionLoadNote && (
          <p className="font-mono text-[10px] leading-relaxed text-[#FFB020]">{missionLoadNote}</p>
        )}
        {missionMsg && <p className="font-mono text-[10px] leading-relaxed text-white">{missionMsg}</p>}

        {/* Create form */}
        <div className="space-y-2 rounded-lg border border-white/10 bg-[#050505] p-3">
          <p className="font-mono text-[10px] text-[#8B5CFF]">CREATE A MISSION — DRAFT · OWNER-CREATED · APPROVED AT CREATION</p>
          <input
            className={inputCls}
            value={missionTitle}
            onChange={(e) => setMissionTitle(e.target.value)}
            placeholder="Mission title (required)"
            aria-label="Mission title"
          />
          <input
            className={inputCls}
            value={missionObjective}
            onChange={(e) => setMissionObjective(e.target.value)}
            placeholder="Objective — what success looks like (required)"
            aria-label="Mission objective"
          />
          <div className="grid gap-2 md:grid-cols-3">
            <select
              className={inputCls}
              value={missionPrincipal}
              onChange={(e) => setMissionPrincipal(e.target.value)}
              aria-label="Principal (optional)"
            >
              <option value="">— no principal yet —</option>
              {TRIBE_PRINCIPALS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                </option>
              ))}
            </select>
            <select
              className={inputCls}
              value={missionRole}
              onChange={(e) => setMissionRole(e.target.value)}
              aria-label="Role"
            >
              {ROLE_LABELS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <select
              className={inputCls}
              value={missionPriority}
              onChange={(e) => setMissionPriority(e.target.value as MissionPriority)}
              aria-label="Priority"
            >
              {MISSION_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          {missions.length > 0 && (
            <div className="space-y-1">
              <p className="font-mono text-[10px] text-[#B8B8B8]">DEPENDS ON (optional — ACTIVE is refused until these are COMPLETE)</p>
              <div className="flex flex-wrap gap-2">
                {missions.map((m) => (
                  <label key={m.id} className="flex items-center gap-1 font-mono text-[10px] text-white">
                    <input
                      type="checkbox"
                      checked={missionDeps.includes(m.id)}
                      onChange={() => toggleMissionDep(m.id)}
                    />
                    {m.title} ({m.state})
                  </label>
                ))}
              </div>
            </div>
          )}
          <div className="space-y-1">
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              REFS (optional — record ids, one per line; encyclopedia, World Engine, mission, or task)
            </p>
            <textarea
              className={`${inputCls} min-w-0`}
              value={missionRefsText}
              onChange={(e) => setMissionRefsText(e.target.value)}
              placeholder="family-lending-borrowing, mission-… (one per line)"
              aria-label="Mission refs"
              rows={3}
            />
            {missionRefsText.trim() !== '' && (
              <div className="space-y-0.5">
                {missionRefsParsed.refs.length === 0 ? (
                  <p className="break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                    No record ids entered yet.
                  </p>
                ) : (
                  missionRefsPreview.map((entry) => (
                    <p
                      key={entry.ref}
                      className={`break-all font-mono text-[10px] leading-relaxed ${
                        entry.warning ? 'text-[#FFB020]' : 'text-[#B8B8B8]'
                      }`}
                    >
                      • {entry.line}
                    </p>
                  ))
                )}
                {missionRefsParsed.duplicatesRemoved > 0 && (
                  <p className="break-all font-mono text-[10px] leading-relaxed text-[#FFB020]">
                    {missionRefsParsed.duplicatesRemoved} duplicate
                    {missionRefsParsed.duplicatesRemoved === 1 ? '' : 's'} removed.
                  </p>
                )}
              </div>
            )}
            <p className="break-all font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              Refs are stored as written and resolved by the Knowledge Layer at read time. A ref to another
              principal&apos;s mission will deny for this mission&apos;s holder. Refs cannot be edited after creation.
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              PERMISSION CLASS (TRANSACTIONAL and UNAVAILABLE are never offered — validated, never granted)
            </p>
            <div className="flex flex-wrap gap-2">
              {GRANTABLE_PERMISSIONS.map((p) => (
                <label key={p} className="flex items-center gap-1 font-mono text-[10px] text-white">
                  <input type="checkbox" checked={missionPerms.includes(p)} onChange={() => toggleMissionPerm(p)} />
                  {p}
                </label>
              ))}
            </div>
          </div>
          <button type="button" className={btnCls} onClick={doCreateMission}>
            + CREATE MISSION
          </button>
        </div>

        {/* Drafts — shown separately from live missions (§9). */}
        {draftMissions.length > 0 && (
          <div className="space-y-2">
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              DRAFTS — NOT YET WORK · {draftMissions.length} draft(s)
            </p>
            {draftMissions.map((m) => renderMissionCard(m))}
          </div>
        )}

        {/* Live missions. */}
        {liveMissions.length > 0 && (
          <div className="space-y-2">
            <p className="font-mono text-[10px] text-[#B8B8B8]">MISSIONS — {liveMissions.length} live</p>
            {liveMissions.map((m) => renderMissionCard(m))}
          </div>
        )}

        {/* Detail view for the selected mission. */}
        {selectedMission && renderDetail(selectedMission)}

        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          WF-2 DELIVERS THE MANAGER'S LEDGER, NOT THE WORKFORCE: missions are assigned to Tribe principals
          by canonical id only — workerId is always null until Priority 6 (first Worker Runtime). STAR drafts
          missions in chat; the owner confirms them here. Progress is counted from linked tasks, never stored
          as a percentage. Completion requires evidence. Nothing here runs, executes, or spends.
        </p>
      </div>
    </>
  );
}
