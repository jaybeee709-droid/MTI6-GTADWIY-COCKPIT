/* STAR Workbench — commander + worker lanes over existing stores. */
import type { BotOpsState } from './BotOperations-core';
import { SPACE_BG } from './CryptoWorld';
import { useEffect } from 'react';
import { buildWorkbench, dependencyGraph, saveWorkbenchOverlay, supervisorReport } from '../star-workbench';
import { parallelStatus } from '../worker-runtime';

export function WorkbenchSection({ ops }: { ops: BotOpsState }) {
  const { tasks, missions, assignments, kinds, runningIds, runLog, doRunParallel, workbenchMsg, workbenchOverlay, doPauseDuplicates } = ops;
  const bench = buildWorkbench({ tasks, missions, assignments, kinds, runningIds, runLog, overlay: workbenchOverlay });
  const graph = dependencyGraph(tasks).filter((g) => g.blockedBy.length || g.unlocks.length);
  const supervisor = supervisorReport({ tasks, kinds, runningIds, assignments });
  useEffect(() => { saveWorkbenchOverlay(bench.assignments); }, [bench.assignments]);
  const parallel = parallelStatus();
  return (
    <div className="rounded-xl border border-[#8B5CFF]/40 p-4 space-y-3" style={SPACE_BG}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#8B5CFF]">STAR WORKBENCH — MULTI-TASK COMMAND</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          STAR: COMMANDER · LIVE IN THIS PAGE: {bench.liveCount} · OPEN ASSIGNMENTS: {bench.openCount} · SERVER RUNTIME: HOLD
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        STAR DELEGATES; WORKER LANES CARRY THE WORK. LANES MAP EXISTING ROLES, PRINCIPALS,
        MISSIONS, TASKS AND EXECUTORS — NO SECOND TASK STORE. RUNNING MEANS A REAL IN-FLIGHT
        RUN IN THIS OPEN PAGE ONLY. CLOSING THE PAGE STOPS WORK; RECORDED STATE RESTORES ON RELOAD
        AND INTERRUPTED RUNTIME TASKS RECOVER AS PAUSED. FINANCIAL EXECUTION IS DISABLED.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void doRunParallel()} disabled={runningIds.length > 0}
          className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50">
          ▶ RUN PARALLEL SAFE BATCH
        </button>
        <span className="font-mono text-[9px] text-[#B8B8B8]">
          MODE: {parallel.mode} · {parallel.reason}
        </span>
        <button type="button" onClick={doPauseDuplicates}
          className="flex min-h-[44px] items-center rounded border border-white/20 px-3 font-mono text-[10px] text-white">
          SUPERVISOR: PAUSE DUPLICATES
        </button>
      </div>
      {workbenchMsg && <p className="font-mono text-[10px] text-white">{workbenchMsg}</p>}
      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {bench.lanes.map((lane) => (
          <div key={lane.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[11px] text-white">STAR ├─ {lane.label}</p>
              <span className="font-mono text-[9px]" style={{ color: lane.state === 'RUNNING' ? '#32D74B' : '#B8B8B8' }}>{lane.state}</span>
            </div>
            <p className="font-mono text-[9px] text-[#B8B8B8]">
              PRINCIPALS: {lane.principals.join(', ') || 'NONE ASSIGNED TO LANE ROLE'} · OPEN {lane.open} · COMPLETE {lane.complete} · FAILED {lane.failed}
            </p>
            {lane.assignments.slice(0, 4).map((a) => (
              <div key={a.id} className="rounded border border-white/10 px-2 py-1.5">
                <p className="font-mono text-[10px] text-white">{a.title}</p>
                <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                  {a.id} · OWNER {a.owner} · {a.status} · PRIORITY {a.priority}
                  {a.executor ? ` · EXECUTOR ${a.executor}` : ''}{a.missionId ? ` · MISSION ${a.missionId}` : ''}
                </p>
                <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                  STARTED {a.startedAt ? new Date(a.startedAt).toLocaleString('en-US', { hour12: false }) : 'NOT STARTED'} · {a.progress}
                  {a.blockedBy.length ? ` · BLOCKED BY ${a.blockedBy.join(', ')}` : ''}{a.unlocks.length ? ` · UNLOCKS ${a.unlocks.join(', ')}` : ''}
                </p>
                <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">RESULT: {a.result}</p>
              </div>
            ))}
            {lane.assignments.length === 0 && <p className="font-mono text-[9px] text-[#B8B8B8]">NO ASSIGNMENTS RECORDED IN THIS LANE.</p>}
          </div>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div className="rounded border border-white/10 bg-[#050505] px-3 py-2 space-y-1">
          <p className="font-mono text-[11px] text-white">DEPENDENCY GRAPH</p>
          {graph.length === 0 && <p className="font-mono text-[9px] text-[#B8B8B8]">NO TASK DEPENDENCIES RECORDED.</p>}
          {graph.slice(0, 12).map((g) => (
            <p key={g.id} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              {g.title} [{g.status}] {g.blockedBy.length ? `← BLOCKED BY ${g.blockedBy.join(', ')}` : '· READY'}{g.unlocks.length ? ` → UNLOCKS ${g.unlocks.join(', ')}` : ''}
            </p>
          ))}
          <p className="font-mono text-[9px] text-[#B8B8B8]">CYCLES ARE REFUSED. BLOCKED WORK AUTO-UNLOCKS TO WAITING WHEN PREREQUISITES COMPLETE WITH EVIDENCE.</p>
        </div>
        <div className="rounded border border-white/10 bg-[#050505] px-3 py-2 space-y-1">
          <p className="font-mono text-[11px] text-white">STAR SUPERVISOR</p>
          {supervisor.summary.map((line) => <p key={line} className="font-mono text-[9px] text-[#B8B8B8]">{line}</p>)}
          {supervisor.alerts.length === 0 && <p className="font-mono text-[9px] text-[#B8B8B8]">NO STALLED, DUPLICATE, OR BLOCKED ASSIGNMENTS DETECTED.</p>}
          {supervisor.alerts.slice(0, 12).map((a, i) => (
            <p key={`${a.kind}-${a.taskId}-${i}`} className="font-mono text-[9px] leading-relaxed" style={{ color: a.kind === 'BLOCKER' ? '#FFB020' : '#B8B8B8' }}>
              {a.kind}: {a.message}
            </p>
          ))}
        </div>
      </div>
      <p className="font-mono text-[9px] text-[#B8B8B8]">
        PERSISTENCE: CANONICAL TASKS/MISSIONS/KINDS + WORKBENCH OVERLAY IN LOCALSTORAGE. COCKPITDB INDEXEDDB VERSION/SCHEMA UNCHANGED.
      </p>
    </div>
  );
}
