/* WorkQueueSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { SPACE_BG } from '../space-bg';
import { ROLE_LABELS } from '../principal-assignments';
import { TASK_TRANSITIONS, createTask, removeTask } from '../worker-tasks';
import { EXECUTORS, executorById, saveKinds } from '../worker-runtime';

export function WorkQueueSection({ ops }: { ops: BotOpsState }) {
  const { tasks, setTasks, taskTitle, setTaskTitle, taskRole, setTaskRole, taskPrincipal, setTaskPrincipal, taskExecutor, setTaskExecutor, kinds, setKinds, runningIds, doRun, taskMsg, setTaskMsg, evidenceText, setEvidenceText, principalName, doTransition } = ops;
  return (
    <>
      {/* BOT WORK QUEUE (v151) — canonical worker-task store. States
          are owner-recorded workflow states under the model's
          transition allowlist; the runtime line below the header
          keeps records distinct from live activity. */}
      <div className="rounded-xl border border-white/10 p-4 space-y-3" style={SPACE_BG}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">BOT WORK QUEUE</span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            TASKS RECORDED: {tasks.length} · WORKER RUNTIME: IN-PAGE ENGINE · REMOTE RUNTIME:
            NOT_CONNECTED · WORKERS ACTIVE: {runningIds.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            placeholder="Task title — e.g. Research Lido stETH rate sources"
            aria-label="New task title"
            className="h-9 min-w-[220px] flex-1 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#8B5CFF]"
          />
          <select
            value={taskRole}
            onChange={(e) => setTaskRole(e.target.value)}
            aria-label="Task role"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            {ROLE_LABELS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            value={taskPrincipal}
            onChange={(e) => setTaskPrincipal(e.target.value)}
            aria-label="Task principal"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="">Unassigned pool</option>
            {TRIBE_PRINCIPALS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.displayName}
              </option>
            ))}
          </select>
          <select
            value={taskExecutor}
            onChange={(e) => setTaskExecutor(e.target.value)}
            aria-label="Runtime executor (optional)"
            className="h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none focus:border-[#8B5CFF]"
          >
            <option value="">Owner-recorded (no runtime)</option>
            {EXECUTORS.map((e) => (
              <option key={e.id} value={e.id}>
                Runtime: {e.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (!taskTitle.trim()) return setTaskMsg('A task title is required.');
              const next = createTask(tasks, {
                title: taskTitle,
                role: taskRole,
                principal: taskPrincipal || null,
              });
              if (taskExecutor && next.length > tasks.length) {
                const nk = { ...kinds, [next[0].id]: taskExecutor };
                setKinds(nk);
                saveKinds(nk);
              }
              setTasks(next);
              setTaskTitle('');
              setTaskMsg('');
            }}
            className="flex min-h-[44px] items-center rounded-lg bg-[#8B5CFF] px-4 text-xs font-semibold text-[#050505]"
          >
            RECORD TASK
          </button>
        </div>
        {taskMsg && <p className="font-mono text-[10px] text-[#FFB020]">{taskMsg}</p>}

        {tasks.length === 0 ? (
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            QUEUE EMPTY — NO TASKS RECORDED. NOTHING IS INVENTED TO FILL IT.
          </p>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="rounded-lg border border-white/10 bg-[#050505] p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{task.title}</span>
                  <span className="rounded border border-[#8B5CFF]/50 px-2 py-0.5 font-mono text-[9px] text-white">
                    {task.state} · {task.role.toUpperCase()} · {principalName(task.principal)}
                  </span>
                </div>
                <p className="font-mono text-[9px] text-[#B8B8B8]">
                  {task.id} · APPROVAL: {task.approvalStatus}
                  {task.approvalRequired ? ' (REQUIRED)' : ''} · CREATED {task.createdAt.slice(0, 10)}
                  {kinds[task.id]
                    ? ` · RUNTIME: ${executorById(kinds[task.id])?.label ?? kinds[task.id]}`
                    : ''}
                  {task.completionEvidence ? ` · EVIDENCE: ${task.completionEvidence}` : ''}
                  {task.blockerReason ? ` · BLOCKER: ${task.blockerReason}` : ''}
                </p>
                {task.state === 'ACTIVE' && (
                  <input
                    value={evidenceText[task.id] ?? ''}
                    onChange={(e) => setEvidenceText((m) => ({ ...m, [task.id]: e.target.value }))}
                    placeholder="Completion evidence (required to mark COMPLETE) — what was produced, in words"
                    aria-label={`Completion evidence for ${task.title}`}
                    className="h-9 w-full rounded-lg border border-white/15 bg-[#101010] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#8B5CFF]"
                  />
                )}
                <div className="flex flex-wrap gap-1.5">
                  {TASK_TRANSITIONS[task.state].map((to) => (
                    <button
                      key={to}
                      type="button"
                      onClick={() => doTransition(task, to)}
                      className="flex min-h-[44px] items-center rounded border border-white/15 px-2.5 font-mono text-[9px] text-[#B8B8B8] hover:text-white"
                    >
                      → {to}
                    </button>
                  ))}
                  {kinds[task.id] && (task.state === 'UNASSIGNED' || task.state === 'QUEUED') && (
                    <button
                      type="button"
                      onClick={() => void doRun(task)}
                      disabled={runningIds.includes(task.id)}
                      className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-2.5 font-mono text-[9px] text-white disabled:opacity-50"
                    >
                      {runningIds.includes(task.id) ? 'RUNNING…' : '▶ RUN (WORKER RUNTIME)'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTasks((prev) => removeTask(prev, task.id))}
                    className="flex min-h-[44px] items-center rounded border border-white/10 px-2.5 font-mono text-[9px] text-[#B8B8B8]"
                  >
                    REMOVE RECORD
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          OWNER-RECORDED TASKS MOVE UNDER THE CANONICAL TRANSITION ALLOWLIST AND COMPLETING
          REQUIRES EVIDENCE. RUNTIME TASKS ARE EXECUTED FOR REAL BY THE IN-PAGE ENGINE BELOW —
          THEIR EVIDENCE IS THE RUN'S OWN OUTPUT. FINANCIAL EXECUTION IS NOT A TASK STATE AND
          DOES NOT EXIST HERE.
        </p>
      </div>
    </>
  );
}
