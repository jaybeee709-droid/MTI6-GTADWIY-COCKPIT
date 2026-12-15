/**
 * Bots / AGI monitoring + DEX practice evidence panel
 * (Daniel, 2026-12-13). One board joining records that already
 * exist: persistent assignments, server tick evidence, lawful
 * harvester lanes, DEX practice curriculum evidence, job cards,
 * Bot Memory + lessons. Canonical 12 in Revelation-7 order,
 * never ranked; UNKNOWN renders as UNKNOWN, never zero;
 * execution DISABLED. See src/bot-agi-monitoring.ts.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { buildBotAgiMonitoringBoard } from '../bot-agi-monitoring';
import { loadAgiAssignments } from '../agi-operating-model';
import { fetchServerBotStatus, type ServerBotStatus } from '../server-bot-runtime';
import { loadPracticeState } from '../dex-practice';
import { loadMemories } from '../bot-memory';
import { loadLessons } from '../bot-lessons';

const unknown = (v: number | string | null | undefined): string =>
  v === null || v === undefined ? 'UNKNOWN' : String(v);

export function BotAgiMonitoringPanel() {
  const [serverStatus, setServerStatus] = useState<ServerBotStatus | null>(null);
  const assignments = useMemo(() => loadAgiAssignments(), []);
  const practice = useMemo(() => loadPracticeState(), []);
  const memories = useMemo(() => loadMemories(), []);
  const lessons = useMemo(() => loadLessons(), []);

  useEffect(() => {
    let live = true;
    fetchServerBotStatus().then((s) => { if (live) setServerStatus(s); });
    return () => { live = false; };
  }, []);

  const board = buildBotAgiMonitoringBoard({
    assignments, serverStatus, practice, memories, lessons, rpcLive: null,
  });
  const tick = board.tickEvidence;

  return (
    <div className="rounded-lg border border-[#2a2a3a] bg-[#0b0b12] p-4">
      <div className="mb-1 text-sm font-bold tracking-wide text-white">
        BOTS / AGI MONITORING — ASSIGNMENTS · SERVER TICK · HARVESTERS · DEX PRACTICE · MEMORY
      </div>
      <p className="mb-3 text-xs leading-relaxed text-zinc-400">{board.starLine}</p>

      <div className="mb-3 grid gap-2 md:grid-cols-2">
        {board.flags.map((f) => (
          <div key={f.id} className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
            <span className="rounded bg-[#8B5CFF]/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#8B5CFF]">
              {f.state}
            </span>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">{f.line}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
        <div className="text-xs font-bold tracking-wide text-white">
          SERVER TICK EVIDENCE — STAR SUPERVISES, RECORDS ONLY
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
          State {tick.state} · ticks recorded {unknown(tick.tickCount)} · latest tick{' '}
          {tick.latestTickIndex === null ? 'UNKNOWN' : `#${tick.latestTickIndex}`} · last run{' '}
          {unknown(tick.lastRunAt)} ({unknown(tick.lastTrigger)}, {unknown(tick.deployContext)}) ·
          enabled principals {unknown(tick.enabledPrincipals)} × workers per principal{' '}
          {unknown(tick.workersPerPrincipal)}. History: {unknown(tick.historyTicksRecorded)} tick(s),{' '}
          {unknown(tick.historyTasksRecorded)} task(s), WOULD_WATCH {unknown(tick.historyWouldWatch)} /{' '}
          WOULD_SKIP {unknown(tick.historyWouldSkip)} (practice signals, never trades), quote
          observations {unknown(tick.quoteObservations)}, last quote USDC {unknown(tick.lastQuoteUsdc)}.
          {tick.kindCoverage
            ? ` Task kinds recorded ${tick.kindCoverage.recorded.length}/${tick.kindCoverage.totalKinds}; not yet recorded: ${tick.kindCoverage.notYetRecorded.join(', ') || 'none'}.`
            : ' Task-kind coverage UNKNOWN.'}
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{tick.note}</p>
        <p className="mt-2 text-[11px] leading-relaxed text-zinc-400">
          Harvester lanes ({board.harvesters.policyId}): covered on latest tick{' '}
          {unknown(board.harvesters.lanesCoveredOnLatestTick)}/{board.harvesters.laneCount}
          {board.harvesters.principalsMissingLaneRecord
            ? `; principals without a lane record on that tick: ${board.harvesters.principalsMissingLaneRecord.join(', ') || 'none'}.`
            : '; lane holders UNKNOWN — no tick record in hand.'}
        </p>
        <div className="mt-2 flex flex-wrap gap-1">
          {board.harvesters.lanes.map((lane) => (
            <span key={lane.laneId} className="rounded bg-[#8B5CFF]/10 px-1.5 py-0.5 text-[10px] tracking-wide text-zinc-300">
              {lane.laneId} ({lane.domain}) → {lane.holderOnLatestTick ?? 'UNKNOWN'}
            </span>
          ))}
        </div>
      </div>

      {board.curriculum && (
        <div className="mb-3 rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
          <div className="text-xs font-bold tracking-wide text-white">
            DEX PRACTICE CURRICULUM EVIDENCE — DAYS 1–7, THIS DEVICE&apos;S RECORDED OUTCOMES
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
            Status {board.curriculum.status}, current day {board.curriculum.currentDay}. Scheduled
            tasks recorded {board.curriculum.recordedTasks}/{board.curriculum.scheduledTasks}{' '}
            ({board.curriculum.remainingTasks} remaining; repeats never inflate coverage). Outcomes{' '}
            {board.curriculum.totalOutcomes}, depth-check outcomes {board.curriculum.depthOutcomes}{' '}
            across {board.curriculum.depthWorkspacesPracticed}/{board.curriculum.depthWorkspacesTotal}{' '}
            depth workspaces.
            {board.curriculum.unknownTally.length > 0
              ? ` Recorded unknowns: ${board.curriculum.unknownTally.map((u) => `${u.unknown} ×${u.count}`).join(' · ')}.`
              : ' No unknowns recorded yet.'}
          </p>
          <div className="mt-2 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {board.curriculum.days.map((d) => (
              <div key={d.day} className="rounded border border-[#2a2a3a] bg-[#0b0b12] p-2">
                <div className="text-[11px] font-bold text-white">
                  Day {d.day} — {d.title}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  {d.exitState} · recorded {d.recordedTasks}/{d.scheduledTasks} scheduled ·{' '}
                  {d.outcomesRecorded} outcome(s) · OBSERVED {d.byState.OBSERVED} · NO_DATA{' '}
                  {d.byState.NO_DATA} · NOT_CONNECTED {d.byState.NOT_CONNECTED} · GATED{' '}
                  {d.byState.GATED} · BLOCKED_BY_LADDER {d.byState.BLOCKED_BY_LADDER} · FAILED{' '}
                  {d.byState.FAILED}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{d.exitCriteriaNote}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-zinc-400">{board.curriculum.note}</p>
        </div>
      )}

      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {board.rows.map((row) => (
          <div key={row.principalId} className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
            <div className="text-xs font-bold tracking-wide text-white">{row.principal}</div>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">{row.job}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
              Job-card APIs (names only): {row.jobApis.join(', ') || 'UNKNOWN'}
            </p>
            {row.assignments === null ? (
              <p className="mt-1 text-[11px] text-zinc-400">Assignments UNKNOWN.</p>
            ) : row.assignments.length === 0 ? (
              <p className="mt-1 text-[11px] text-zinc-400">No persistent assignment on record.</p>
            ) : row.assignments.map((a) => (
              <p key={a.id} className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                <span className="font-bold text-[#8B5CFF]">{a.state}</span> · role{' '}
                {a.roleLabel ?? 'UNASSIGNED'} · priority {a.priority} · {a.machinery} · queue{' '}
                {a.queueLength} · knowledge refs {a.knowledgeRefs} · history {a.historyEntries}.{' '}
                {a.reason}
              </p>
            ))}
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
              Harvester: {row.harvester.state}
              {row.harvester.latestLaneId ? ` (${row.harvester.latestLaneId})` : ''}
              {row.harvester.nextScheduledLaneId
                ? `; next scheduled lane ${row.harvester.nextScheduledLaneId} (assignment only, not activity)`
                : '; next lane UNKNOWN (no tick index in hand)'}.
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
              Server tick: {row.serverTick.latestTasks === null
                ? 'UNKNOWN — no tick record in hand'
                : `${row.serverTick.latestTasks.length} task record(s) on latest tick (${row.serverTick.latestTasks.filter((t) => t.hasEvidence).length} with evidence)`}
              {' · '}history tasks {unknown(row.serverTick.historyTasks)} · WOULD_WATCH{' '}
              {unknown(row.serverTick.wouldWatch)} / WOULD_SKIP {unknown(row.serverTick.wouldSkip)} ·
              lesson candidates {unknown(row.serverTick.lessonCandidates)} (candidates, not lessons learned).
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
              {row.practice === null
                ? 'DEX practice evidence UNKNOWN on this device.'
                : `DEX practice: ${row.practice.outcomes} outcome(s) (OBSERVED ${row.practice.byState.OBSERVED}, NO_DATA ${row.practice.byState.NO_DATA}, NOT_CONNECTED ${row.practice.byState.NOT_CONNECTED}, FAILED ${row.practice.byState.FAILED}), depth ${row.practice.depthOutcomes}, workspaces ${row.practice.workspaces.length}, curriculum remaining ${row.practice.curriculumRemaining}${row.practice.nextRemaining ? `; next: Day ${row.practice.nextRemaining.day} ${row.practice.nextRemaining.title}` : ''}.`}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
              {row.memory === null
                ? 'Memory/lessons UNKNOWN.'
                : `Memory naming ${row.principal}: ${row.memory.activeNamingPrincipal} active (${row.memory.staleNamingPrincipal} stale); active lessons naming ${row.principal} in source: ${row.memory.activeLessonsNamingPrincipal}.`}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-zinc-400">
        Angels stay in their separate registry — never Tribe members, never rows here. Counts are
        counts of records, never a ranking or grade; UNKNOWN is never zero. Execution DISABLED;
        IndexedDB unchanged (v3).
      </p>
    </div>
  );
}
