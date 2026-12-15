/* DEX Practice panel — mounted on EVERY Crypto workspace detail
 * (all 58), so each workspace shows its practice mode at its
 * recorded ladderTop. Practice is page-open and user-triggered:
 * outcomes are recorded only when Daniel presses RUN on a task
 * during an ACTIVE session, from the real read-only legs in
 * src/dex-practice.ts. Closing the page stops practice; an
 * interrupted session is recovered as INTERRUPTED, never claimed
 * to have kept running. Nothing here signs, sends, or earns. */
import React, { useEffect, useMemo, useState } from 'react';
import { MonoLine, Panel, StatusPill } from './shared';
import {
  PRACTICE_CURRICULUM, PRACTICE_LAW, advancePracticeDay, buildPracticeTasks,
  loadPracticeState, pausePractice, practiceCurriculumProgress, practiceDepthKindsFor, practiceEvidenceLedger,
  practiceModeFor, practiceSummary,
  recoverInterruptedPractice, resumePractice, runAndRecordPracticeTask,
  startPractice, type PracticeState, type PracticeTask,
} from '../dex-practice';
import { practiceEvidenceDepth, workspaceEvidenceDepth } from '../dex-practice-evidence';

const btn = 'flex min-h-[44px] items-center rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-[11px] text-white disabled:opacity-40';

export const DexPracticePanel: React.FC<{ workspaceId: string }> = ({ workspaceId }) => {
  const mode = practiceModeFor(workspaceId);
  const [state, setState] = useState<PracticeState>(() => loadPracticeState());
  const [running, setRunning] = useState<string | null>(null);
  const [lastNote, setLastNote] = useState<string>('');

  useEffect(() => {
    const { state: recovered, recovered: ids } = recoverInterruptedPractice(loadPracticeState());
    setState(recovered);
    if (ids.length) setLastNote(`Recovered ${ids.length} interrupted session(s) — practice did not run while the page was closed. Resume deliberately.`);
  }, []);

  const day = PRACTICE_CURRICULUM.find((d) => d.day === state.currentDay);
  const tasks = useMemo(
    () => buildPracticeTasks(state.currentDay).filter((t) => t.workspaceId === workspaceId),
    [state.currentDay, workspaceId],
  );
  const summary = practiceSummary(state);
  const ledger = practiceEvidenceLedger(state);
  const evidenceDepth = practiceEvidenceDepth(state);
  const myDepth = workspaceEvidenceDepth(state, workspaceId);
  const progress = practiceCurriculumProgress(state);
  const dayProgress = progress.currentDay;
  const depthKinds = practiceDepthKindsFor(workspaceId);
  const myOutcomes = state.outcomes.filter((o) => o.workspaceId === workspaceId).slice(-6).reverse();
  if (!mode) return null;

  const run = async (task: PracticeTask) => {
    if (state.status !== 'ACTIVE' || running) return;
    setRunning(task.id);
    try {
      const r = await runAndRecordPracticeTask(state, task);
      setState(r.state);
      setLastNote(`${task.principal} · ${task.kind} → ${r.outcome.state}: ${r.outcome.evidence}`);
    } finally {
      setRunning(null);
    }
  };
  const runAll = async () => {
    if (state.status !== 'ACTIVE' || running) return;
    let current = state;
    for (const task of tasks) {
      setRunning(task.id);
      const r = await runAndRecordPracticeTask(current, task);
      current = r.state;
      setState(current);
      setLastNote(`${task.principal} · ${task.kind} → ${r.outcome.state}`);
    }
    setRunning(null);
  };

  return (
    <Panel title="DEX Practice — read-only / simulate / prepare (all 58 workspaces)">
      <div className="flex flex-wrap items-center gap-2">
        <StatusPill status={`PRACTICE TOP: ${mode.ladderTop}`} tone="neutral" />
        <StatusPill status={mode.feedState} tone={mode.feedState === 'RECORDED' ? 'live' : 'warn'} />
        <StatusPill status={`PLAN: ${state.status} · DAY ${state.currentDay}/7`} tone={state.status === 'ACTIVE' ? 'live' : 'warn'} />
      </div>
      <MonoLine>{PRACTICE_LAW}</MonoLine>
      <MonoLine>{mode.note}</MonoLine>
      <MonoLine>
        ALLOWED RUNGS: {mode.allowedRungs.join(' → ')} · NO EXECUTE RUNG EXISTS · ALLOWED PRACTICE:{' '}
        {mode.allowedKinds.join(' · ').toUpperCase()}
      </MonoLine>
      <MonoLine>
        DEX DEPTH PRACTICE: {depthKinds.length
          ? `${depthKinds.join(' + ').toUpperCase()} MOUNTED HERE — DEPTH-CHECK RECORDS MEASURED + NO_DATA ROWS VERBATIM (OBSERVATION, NEVER A SIGNAL)`
          : 'NO DEPTH MOUNT RECORDED FOR THIS WORKSPACE — NO LEG INVENTED'}
        {' '}· DEPTH EVIDENCE SO FAR: {ledger.depthOutcomes} OUTCOME(S) ON {ledger.depthWorkspacesPracticed}/{ledger.depthWorkspacesTotal} DEPTH WORKSPACES
      </MonoLine>
      {day && (
        <MonoLine>
          DAY {day.day} — {day.title.toUpperCase()}: {day.focus} EXIT: {day.exitCriteria}
        </MonoLine>
      )}
      <MonoLine>
        CURRICULUM: {PRACTICE_CURRICULUM.map((d) => {
          const p = progress.days.find((x) => x.day === d.day);
          return `D${d.day} ${d.title} (${d.workspaceIds.length} ws${p ? `, ${p.recordedTasks}/${p.scheduledTasks} tasks recorded` : ''})`;
        }).join(' · ')}
      </MonoLine>
      {dayProgress && (
        <MonoLine>
          DAY {dayProgress.day} EXIT EVIDENCE: {dayProgress.exitState.replace(/_/g, ' ')} ·{' '}
          {dayProgress.recordedTasks}/{dayProgress.scheduledTasks} SCHEDULED TASK(S) RECORDED
          (REPEAT RUNS DO NOT INFLATE) · {dayProgress.workspacesWithOutcome}/
          {dayProgress.workspacesScheduled} WORKSPACE(S) WITH AN OUTCOME · OBSERVED{' '}
          {dayProgress.byState.OBSERVED} · NO_DATA {dayProgress.byState.NO_DATA} · NOT_CONNECTED{' '}
          {dayProgress.byState.NOT_CONNECTED} · GATED {dayProgress.byState.GATED}
          {dayProgress.nextRemainingTask
            ? ` · NEXT UNRECORDED: ${dayProgress.nextRemainingTask.principal} · ${dayProgress.nextRemainingTask.kind} ON ${dayProgress.nextRemainingTask.workspaceId} (${dayProgress.remainingTasks.length} REMAINING; ADVANCING THE DAY IS STILL YOUR CALL)`
            : ' · NO SCHEDULED TASK LEFT UNRECORDED — NO_DATA RECORDED IS EVIDENCE ABOUT A SOURCE, NOT A PASS'}
        </MonoLine>
      )}
      <MonoLine>
        RECORDED SO FAR (MEASURED FROM THIS DEVICE'S PRACTICE LOG): {summary.outcomes} OUTCOME(S) ·{' '}
        {summary.workspacesPracticed}/{summary.workspacesTotal} WORKSPACES PRACTICED · OBSERVED{' '}
        {summary.byState.OBSERVED} · NO_DATA {summary.byState.NO_DATA} · NOT_CONNECTED{' '}
        {summary.byState.NOT_CONNECTED} · GATED {summary.byState.GATED} · BLOCKED{' '}
        {summary.byState.BLOCKED_BY_LADDER} · FAILED {summary.byState.FAILED} · {summary.sessions}{' '}
        SESSION(S) · {summary.lessons} LESSON(S)
        {summary.principalsActive.length ? ` · PRINCIPALS WITH RECORDED PRACTICE: ${summary.principalsActive.join(', ')}` : ''}
      </MonoLine>

      <div className="mt-2 flex flex-wrap gap-2">
        {state.status !== 'ACTIVE' ? (
          <button type="button" className={btn} onClick={() => setState(state.status === 'PAUSED' ? resumePractice(state) : startPractice(state))}>
            {state.status === 'PAUSED' ? `▶ RESUME DAY ${state.currentDay} PRACTICE` : `▶ START DAY ${state.currentDay} PRACTICE`}
          </button>
        ) : (
          <button type="button" className={btn} onClick={() => setState(pausePractice(state))}>⏸ PAUSE PRACTICE</button>
        )}
        {state.currentDay < 7 && (
          <button type="button" className={btn} disabled={!!running} onClick={() => setState(advancePracticeDay(state))}>
            ADVANCE TO DAY {state.currentDay + 1} →
          </button>
        )}
        {tasks.length > 1 && (
          <button type="button" className={btn} disabled={state.status !== 'ACTIVE' || !!running} onClick={runAll}>
            RUN ALL {tasks.length} TASKS FOR THIS WORKSPACE
          </button>
        )}
      </div>
      {state.status !== 'ACTIVE' && (
        <MonoLine>START/RESUME A SESSION TO RUN TASKS — OUTCOMES RECORD ONLY FROM YOUR PRESSES WHILE THE PAGE IS OPEN.</MonoLine>
      )}

      <div className="mt-2 space-y-1.5">
        {tasks.length === 0 ? (
          <MonoLine>
            NO DAY-{state.currentDay} PRACTICE TASK IS SCHEDULED FOR THIS WORKSPACE — IT IS PRACTICED ON
            ITS CURRICULUM DAY (DAYS 1–5 COVER ALL 58; DAY 7 SWEEPS ALL 58).
          </MonoLine>
        ) : tasks.map((t) => (
          <div key={t.id} className="flex flex-wrap items-center gap-2 rounded border border-white/10 bg-[#050505] px-2.5 py-2">
            <span className="min-w-0 flex-1 font-mono text-[11px] text-white">
              {t.principal} · {t.title}
              <span className="block font-mono text-[9px] text-[#B8B8B8]">RUNG {t.rung} · ASSIGNMENT ONLY — IDENTITY PERMANENT · STAR COMMANDS{state.outcomes.some((o) => o.taskId === t.id) ? ` · ALREADY RECORDED (${state.outcomes.filter((o) => o.taskId === t.id).slice(-1)[0]?.state}) — RE-RUN RECORDS FRESH EVIDENCE, COVERAGE COUNTS IT ONCE` : ' · NOT YET RECORDED'}</span>
            </span>
            <button type="button" className={btn} disabled={state.status !== 'ACTIVE' || !!running} onClick={() => run(t)}>
              {running === t.id ? 'RUNNING…' : 'RUN'}
            </button>
          </div>
        ))}
      </div>

      {lastNote && <MonoLine>LAST RUN: {lastNote}</MonoLine>}

      {myOutcomes.length > 0 && (
        <div className="mt-2 space-y-1">
          <MonoLine>SESSION LOG — THIS WORKSPACE (NEWEST FIRST):</MonoLine>
          {myOutcomes.map((o) => (
            <p key={o.id} className="font-mono text-[10px] text-[#B8B8B8]">
              {o.at} · DAY {o.day} · {o.principal} · {o.kind} → <span className="text-white">{o.state}</span> — {o.evidence}
              {o.unknowns.length ? ` UNKNOWN: ${o.unknowns.join(', ')}.` : ''} [{o.source}]
            </p>
          ))}
        </div>
      )}
      {state.sessions.length > 0 && (
        <MonoLine>
          SESSIONS: {state.sessions.slice(-4).map((s) => `DAY ${s.day} ${s.status} ${s.startedAt}`).join(' · ')}
        </MonoLine>
      )}
      {ledger.totalOutcomes > 0 && (
        <MonoLine>
          PRACTICE EVIDENCE LEDGER (RECORDED COUNTS ONLY — NO SCORE/WINRATE/RANKING):{' '}
          {ledger.principals.filter((x) => x.outcomes > 0)
            .map((x) => `${x.principal} ${x.outcomes} (OBS ${x.byState.OBSERVED} · NO_DATA ${x.byState.NO_DATA} · DEPTH ${x.depthOutcomes})`)
            .join(' · ')}
          {ledger.unknownTally.length
            ? ` · TOP UNKNOWNS: ${ledger.unknownTally.slice(0, 5).map((u) => `${u.unknown} ×${u.count}`).join(' · ')}`
            : ''}
        </MonoLine>
      )}
      <MonoLine>
        EVIDENCE DEPTH (QUALITATIVE BANDS, NO SCORE/WINRATE/RANKING):{' '}
        {myDepth
          ? `this workspace ${myDepth.depthBand} · recency ${myDepth.recency} · kinds recorded ${myDepth.kindsRecorded.length} · remaining scheduled ${myDepth.remainingScheduledTasks.length}`
          : 'this workspace UNKNOWN'}
        {' '}· all {evidenceDepth.workspacesTotal}: NO_EVIDENCE {evidenceDepth.byDepthBand.NO_EVIDENCE} · THIN {evidenceDepth.byDepthBand.THIN} · DEVELOPING {evidenceDepth.byDepthBand.DEVELOPING} · BROAD {evidenceDepth.byDepthBand.BROAD}
        {' '}· gap-only {evidenceDepth.gapOnlyWorkspaces.length} · ladder violations {evidenceDepth.ladderViolations}
        {' '}· PREPARE IS THE CAP · EXECUTE DOES NOT EXIST
      </MonoLine>
      {state.lessonTitles.length > 0 && (
        <MonoLine>LESSONS RECORDED FROM PRACTICE GAPS: {state.lessonTitles.slice(-6).join(' · ')}</MonoLine>
      )}
    </Panel>
  );
};
