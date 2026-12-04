/* Worker Runtime — the in-page execution engine (worker-runtime
 * phase, owner-called 2026-11-23). This is the platform's first
 * REAL worker activity, and its limits are stated on its face:
 *
 *  - It runs IN THIS PAGE, only while the page is open. A closed
 *    page runs nothing. There is still no remote/always-on
 *    runtime; that stays NOT_CONNECTED.
 *  - It executes only the executor kinds defined here — real
 *    computations and governed fetches against the platform's
 *    own data and pipelines. It cannot execute financial actions;
 *    the ladder still ends at PREPARED.
 *  - Every run moves its task through the canonical transitions
 *    (worker-tasks.ts) and completes it with the run's own
 *    evidence — the words the run actually produced. A failed
 *    run marks the task FAILED with the reason.
 *  - Every completed run writes ONE Bot Memory record
 *    (ASSIGNMENT_OUTCOME, UNVERIFIED, source 'worker-runtime') —
 *    the memory layer's first governed producer, the wiring the
 *    v165 port deliberately held for this phase.
 *
 * Which queue tasks are runtime-executable lives in a small
 * registry of its own (mti6_runtime_kinds_v1: taskId → executor
 * id), so the canonical task record keeps its exact shape.
 */
import { fetchPrice, fmtTime, fmtUsd } from './live-data';
import { CANONICAL_60, ENCYCLOPEDIA_COUNTS, ENCYCLOPEDIA_FAMILIES, ENCYCLOPEDIA_INDEX } from './encyclopedia-data';
import { ENTITY_UNIVERSE } from './entity-data';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import { recordMemory, recordRunFailureLesson } from './bot-memory';
import { consultLessons } from './bot-lessons';
import { mistakeAlertForLesson } from './mistake-alerts';
import { createTask, loadTasks, transitionTask, type WorkerTask } from './worker-tasks';
import { parseEvidenceSummary, recordTelemetryRun } from './mission-telemetry';

export interface RuntimeExecutor {
  id: string;
  label: string;
  does: string;
  run: () => Promise<string>;
}

export const EXECUTORS: RuntimeExecutor[] = [
  {
    id: 'price-check',
    label: 'PRICE CHECK',
    does: 'Fetches governed BTC/ETH/SOL prices through the live-data chains and reports each value with its source and status.',
    run: async () => {
      const parts: string[] = [];
      let anyData = false;
      for (const sym of ['BTC', 'ETH', 'SOL']) {
        const obs = await fetchPrice(sym);
        if (obs.value) {
          anyData = true;
          parts.push(
            `${sym} ${fmtUsd(obs.value.price)}${obs.value.change24h !== null ? ` (${obs.value.change24h >= 0 ? '+' : ''}${obs.value.change24h.toFixed(2)}% 24h)` : ''} · ${obs.source ?? 'unknown source'} · ${obs.status} · fetched ${fmtTime(obs.fetchedAt)}`,
          );
        } else {
          parts.push(`${sym}: NO_DATA (chain ${obs.chain.join(' → ')} exhausted)`);
        }
      }
      if (!anyData) throw new Error('Every price chain returned NO_DATA.');
      return parts.join(' · ');
    },
  },
  {
    id: 'provider-status',
    label: 'PROVIDER STATUS',
    does: 'Asks the gateway which API pipelines are configured (presence only) and reports the connection state of each.',
    run: async () => {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'gateway.status' }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: { providersConfigured?: Record<string, boolean>; star?: { configured?: boolean; model?: string | null } } }
        | null;
      if (!env?.ok || !env.data?.providersConfigured) {
        throw new Error('The gateway did not answer a status report.');
      }
      const cfg = env.data.providersConfigured;
      const line = Object.entries(cfg)
        .map(([k, v]) => `${k.toUpperCase()}: ${v ? 'KEY PRESENT' : 'NOT SET'}`)
        .join(' · ');
      return `${line} · STAR: ${env.data.star?.configured ? `CONNECTED (${env.data.star.model ?? 'model unnamed'})` : 'DEMO (no key)'}`;
    },
  },
  {
    id: 'coverage-report',
    label: 'COVERAGE REPORT',
    does: 'Computes the backbone coverage picture from the canonical records: workspace links, zero-strategy majors, empty families.',
    run: async () => {
      const rows = Object.values(WORKSPACE_COVERAGE);
      const primary = rows.reduce((n, w) => n + w.majors.length, 0);
      const secondary = rows.reduce((n, w) => n + w.secondaryMajors.length, 0);
      const childrenOf = (pid: string) => ENCYCLOPEDIA_INDEX.filter((e) => e.parent === pid);
      const zeroStrategy = CANONICAL_60.filter((m) => {
        const types = childrenOf(m.id).filter((c) => c.level === 'TYPE');
        const direct = childrenOf(m.id).filter((c) => c.level === 'STRATEGY').length;
        const under = types.reduce((n, t) => n + childrenOf(t.id).filter((c) => c.level === 'STRATEGY').length, 0);
        return direct + under === 0;
      }).map((m) => m.title);
      const famsWith = new Set(CANONICAL_60.map((m) => m.family));
      const emptyFams = ENCYCLOPEDIA_FAMILIES.filter((f) => !famsWith.has(f.id)).length;
      return `${CRYPTO_WORKSPACES.length} workspaces · ${primary} primary + ${secondary} secondary backbone links · zero-strategy majors: ${zeroStrategy.join(', ') || 'none'} · ${emptyFams} families hold no backbone major · encyclopedia ${ENCYCLOPEDIA_COUNTS.total} records`;
    },
  },
  {
    id: 'link-integrity',
    label: 'LINK INTEGRITY',
    does: 'Walks every encyclopedia parent link and entity record and counts anything that does not resolve.',
    run: async () => {
      const ids = new Set(ENCYCLOPEDIA_INDEX.map((e) => e.id));
      let unresolved = 0;
      for (const e of ENCYCLOPEDIA_INDEX) {
        if (e.parent && !ids.has(e.parent)) unresolved += 1;
      }
      const registries = { chains: 0, assets: 0, protocols: 0 } as Record<string, number>;
      for (const ent of ENTITY_UNIVERSE) registries[ent.registry] = (registries[ent.registry] ?? 0) + 1;
      return `${ENCYCLOPEDIA_INDEX.length} encyclopedia records walked · ${unresolved} unresolved parent links · ${ENTITY_UNIVERSE.length} entities (${registries.chains} networks / ${registries.assets} assets / ${registries.protocols} protocols)`;
    },
  },
];


export const executorById = (id: string): RuntimeExecutor | null =>
  EXECUTORS.find((e) => e.id === id) ?? null;

/* Continuous-discovery rotation (v202, Fabric Phase 4) — the
 * governed scan order, one executor every five minutes while the
 * page is open. Exported so BotOperations runs it and the
 * build-spec executor can verify membership. Dry-run joined as
 * the 7th step in v251 (F3 in the Build Queue, now built) — the
 * paper evaluation runs on its own cadence; it prepares nothing,
 * signs nothing, moves nothing. */
export const CONTINUOUS_DISCOVERY_ROTATION: string[] = [
  'money-radar',
  'dex-scan',
  'bridge-scan',
  'pool-vault-scan',
  'opportunity-scan',
  'catalog-check',
  'dry-run',
];

/* Conditional parallel execution (v247, owner direction #7,
 * 2026-11-25): ALL 12 Tribe principals run at once ONLY IF THE
 * WORK NEEDS IT — parallel execution is conditional, decided
 * by the work itself, never the default. The queue runs in
 * rotation (one task at a time) unless a batch passes BOTH
 * checks below. The auto-dispatch path in BotOperations
 * consults decideExecutionMode() before running a batch; it
 * keeps its sequential loop unless the policy says PARALLEL. */
export const PARALLEL_POLICY =
  'ROTATION is the default: the queue runs one task at a time. A batch runs in parallel ONLY when the work itself needs it: every task in the batch is marked needsParallel (set by the owner or the dispatcher when the work genuinely needs it, e.g. a time-boxed multi-source verification), AND the tasks are independent — different executors, different principals, and no task shares a record or depends on another task in the batch. A batch of fewer than 2 tasks, or larger than the 12 Tribe principals, never runs in parallel. Parallel is never the default; all 12 at once happens only when the work meets every condition.';

export type ExecutionMode = 'ROTATION' | 'PARALLEL';

export interface ParallelBatchTask {
  task: WorkerTask;
  executor: string;
  /** Set by the owner or the dispatcher when this task's work genuinely needs parallel execution. */
  needsParallel: boolean;
  /** Why this task needs parallel work (e.g. 'time-boxed multi-source verification'). */
  parallelReason?: string;
}

interface ParallelDecision {
  mode: ExecutionMode;
  reason: string;
  at: string | null;
  batchSize: number;
}

let lastParallelDecision: ParallelDecision = {
  mode: 'ROTATION',
  reason:
    'ROTATION is the default: the queue runs one task at a time; parallel runs only when the work itself needs it.',
  at: null,
  batchSize: 0,
};

/** The independence + need check. A batch runs in parallel
 *  ONLY when every condition holds; the reason names the first
 *  condition that fails, so a rotation decision is explainable. */
export function canRunParallel(batch: ParallelBatchTask[]): { ok: boolean; reason: string } {
  if (batch.length < 2) {
    return { ok: false, reason: `ROTATION: ${batch.length} task(s) — parallel needs a batch of at least 2 independent tasks.` };
  }
  if (batch.length > 12) {
    return { ok: false, reason: `ROTATION: batch of ${batch.length} exceeds the 12 Tribe principals — never run more than 12 at once.` };
  }
  const unflagged = batch.filter((b) => !b.needsParallel);
  if (unflagged.length > 0) {
    return {
      ok: false,
      reason: `ROTATION: ${unflagged.length} task(s) not marked needsParallel (${unflagged.map((b) => b.task.title).join(', ')}) — the work itself has not said it needs parallel execution.`,
    };
  }
  const executors = new Set(batch.map((b) => b.executor));
  if (executors.size !== batch.length) {
    return { ok: false, reason: 'ROTATION: two or more tasks share an executor — the tasks are not independent.' };
  }
  const principals = batch.map((b) => b.task.principal);
  const seen = new Set<string>();
  for (const p of principals) {
    const key = p ?? 'unassigned';
    if (seen.has(key)) {
      return { ok: false, reason: 'ROTATION: two or more tasks share a principal — the tasks are not independent.' };
    }
    seen.add(key);
  }
  const ids = new Set(batch.map((b) => b.task.id));
  for (const b of batch) {
    for (const dep of b.task.dependencies ?? []) {
      if (ids.has(dep)) {
        return {
          ok: false,
          reason: `ROTATION: "${b.task.title}" depends on another task in the batch — the tasks share work and are not independent.`,
        };
      }
    }
  }
  const reasons = [...new Set(batch.map((b) => b.parallelReason).filter((r): r is string => !!r))];
  return {
    ok: true,
    reason: `PARALLEL: all ${batch.length} tasks marked needsParallel and independent (different executors, different principals, no shared records)${reasons.length ? ` — ${reasons.join('; ')}` : ''}.`,
  };
}

/** The auto-dispatch consult: decide the mode for a batch and
 *  record the decision so parallelStatus() can report it. */
export function decideExecutionMode(batch: ParallelBatchTask[]): { mode: ExecutionMode; reason: string } {
  const check = canRunParallel(batch);
  lastParallelDecision = {
    mode: check.ok ? 'PARALLEL' : 'ROTATION',
    reason: check.reason,
    at: new Date().toISOString(),
    batchSize: batch.length,
  };
  return { mode: lastParallelDecision.mode, reason: check.reason };
}

/** Current mode: ROTATION or PARALLEL, plus why — the last
 *  decision decideExecutionMode() recorded, or the default. */
export function parallelStatus(): {
  mode: ExecutionMode;
  reason: string;
  lastDecisionAt: string | null;
  lastBatchSize: number;
} {
  return {
    mode: lastParallelDecision.mode,
    reason: lastParallelDecision.reason,
    lastDecisionAt: lastParallelDecision.at,
    lastBatchSize: lastParallelDecision.batchSize,
  };
}

/** Run a batch under the policy. A batch that fails the check
 *  falls back to sequential rotation runs (one at a time, as
 *  today); a batch that passes runs its executors concurrently
 *  and records PARALLEL + the reason on every run record's
 *  evidence. The per-run apply is merged by task id before the
 *  caller's apply runs, so concurrent completions never clobber
 *  each other's task transitions. */
export async function runParallelBatch(
  tasks: WorkerTask[],
  batch: ParallelBatchTask[],
  apply: (tasks: WorkerTask[]) => void,
): Promise<RunRecord[]> {
  const decision = decideExecutionMode(batch);
  if (decision.mode !== 'PARALLEL') {
    const out: RunRecord[] = [];
    for (const b of batch) {
      out.push(
        await runRuntimeTask(tasks, b.task.id, b.executor, apply, {
          mode: 'ROTATION',
          modeReason: decision.reason,
        }),
      );
    }
    return out;
  }
  let merged = tasks;
  const mergingApply = (next: WorkerTask[]) => {
    const byId = new Map(merged.map((t) => [t.id, t]));
    for (const t of next) byId.set(t.id, t);
    merged = [...byId.values()];
    apply(merged);
  };
  const results = await Promise.all(
    batch.map((b) =>
      runRuntimeTask(tasks, b.task.id, b.executor, mergingApply, {
        mode: 'PARALLEL',
        modeReason: decision.reason,
      }),
    ),
  );
  return results;
}

/* STAR chat command matching (v172): "run a price check" and
 * its kin map to an executor. Deliberately narrow — a run verb
 * plus an executor keyword — so ordinary questions never fire
 * a run by accident. */
export function runtimeCommandFor(text: string): string | null {
  const q = text.toLowerCase();
  if (!/(run|execute|start|do)\b/.test(q)) return null;
  if (q.includes('price')) return 'price-check';
  if (q.includes('dry') || q.includes('paper trade') || q.includes('test trade')) return 'dry-run';
  if (q.includes('build') && (q.includes('spec') || q.includes('queue') || q.includes('ready'))) return 'build-spec';
  if (q.includes('yield')) return 'yield-scan';
  if (q.includes('history')) return 'history-check';
  if (q.includes('transit') || q.includes('stop')) return 'transit-check';
  if (q.includes('geocode') || q.includes('place')) return 'geocode-check';
  if (q.includes('memory')) return 'memory-report';
  if (q.includes('posture') || q.includes('security')) return 'posture-check';
  if (q.includes('freshness') || q.includes('stale')) return 'freshness-check';
  if (q.includes('sweep')) return 'security-sweep';
  if (q.includes('catalog')) return 'catalog-check';
  if (q.includes('universe')) return 'universe-check';
  if (q.includes('approval package')) return 'approval-package';
  if (q.includes('replay')) return 'archive-replay';
  if (q.includes('quote')) return 'quote-check';
  if (q.includes('bridge')) return 'bridge-scan';
  if ((q.includes('pool') || q.includes('vault')) && (q.includes('scan') || q.includes('registr') || q.includes('place'))) return 'pool-vault-scan';
  if (q.includes('dex') && (q.includes('scan') || q.includes('classif') || q.includes('registr'))) return 'dex-scan';
  if (q.includes('money radar') || q.includes('radar') || q.includes('capital flow') || q.includes('money move')) return 'money-radar';
  if (q.includes('opportunit') && (q.includes('scan') || q.includes('discover'))) return 'opportunity-scan';
  if (q.includes('opportunit')) return 'opportunity-digest';
  if (q.includes('explorer') || q.includes('blockscout') || q.includes('contract')) return 'explorer-check';
  if (q.includes('provider') || q.includes('connection')) return 'provider-status';
  if (q.includes('coverage')) return 'coverage-report';
  if (q.includes('link') || q.includes('integrity')) return 'link-integrity';
  return null;
}

// --- Runtime-kind registry (taskId → executor id) ----------------

export const RUNTIME_KINDS_KEY = 'mti6_runtime_kinds_v1';
export type RuntimeKindMap = Record<string, string>;

export function loadKinds(): RuntimeKindMap {
  try {
    const raw = localStorage.getItem(RUNTIME_KINDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: RuntimeKindMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && executorById(v)) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveKinds(kinds: RuntimeKindMap): void {
  try {
    localStorage.setItem(RUNTIME_KINDS_KEY, JSON.stringify(kinds));
  } catch {
    /* storage unavailable — the registry simply does not persist */
  }
}

// --- Running a task ----------------------------------------------

export interface RunRecord {
  taskId: string;
  title: string;
  executor: string;
  startedAt: string;
  finishedAt: string;
  outcome: 'COMPLETE' | 'FAILED';
  evidence: string;
}

/* Execute one runtime task end to end. Intermediate task states
 * are pushed through `apply` as they happen, so the queue shows
 * QUEUED → ACTIVE while the work runs. The task must start in
 * UNASSIGNED or QUEUED. Completion carries the run's evidence;
 * failure marks FAILED with the reason. A completed run also
 * writes its Bot Memory record (best-effort: a memory refusal
 * never fails the run — the task record is the primary record). */
export async function runRuntimeTask(
  tasks: WorkerTask[],
  taskId: string,
  executorId: string,
  apply: (tasks: WorkerTask[]) => void,
  opts?: { mode?: ExecutionMode; modeReason?: string },
): Promise<RunRecord> {
  const startedAt = new Date().toISOString();
  // v247 — conditional parallel execution: the mode that ran
  // this task is recorded on every run record's evidence.
  // ROTATION is the default; PARALLEL only when the policy
  // check passed for the batch this task ran in.
  const mode: ExecutionMode = opts?.mode ?? 'ROTATION';
  const modeLine =
    mode === 'PARALLEL'
      ? `[PARALLEL — ${opts?.modeReason ?? 'batch passed the parallel policy check'}]`
      : `[ROTATION — ${opts?.modeReason ?? 'rotation is the default: one task at a time'}]`;
  if (mode === 'PARALLEL') {
    lastParallelDecision = { mode, reason: opts?.modeReason ?? '', at: startedAt, batchSize: 0 };
  }
  const task = tasks.find((t) => t.id === taskId);
  const executor = executorById(executorId);
  if (!task || !executor) {
    return {
      taskId,
      title: task?.title ?? taskId,
      executor: executorId,
      startedAt,
      finishedAt: new Date().toISOString(),
      outcome: 'FAILED',
      evidence: `${modeLine} Task or executor not found.`,
    };
  }
  let cur = tasks;
  const step = (to: 'QUEUED' | 'ACTIVE', note: string) => {
    const r = transitionTask(cur, taskId, to, { note });
    if (!r.error) {
      cur = r.tasks;
      apply(cur);
    }
  };
  if (task.state === 'UNASSIGNED') step('QUEUED', 'Queued by the worker runtime.');
  step('ACTIVE', `Worker runtime executing: ${executor.label}.`);
  try {
    // v247 — Bot Lessons: consult the ACTIVE lessons before
    // acting, so a run repeats no known mistake (e.g. a lesson
    // about a dead model/endpoint is consulted before the
    // provider call). Matching lessons are named in the run's
    // evidence so the consultation is visible, not silent.
    const lessons = consultLessons(`${executor.id} ${executor.label} ${task.title}`);
    // The note is its own ' · '-separated segment, not a sentence
    // glued to the first count with ". " — the glued form hid the
    // first count from parseEvidenceSummary on every
    // lesson-consulted run (Gate B, Dec 4). The parser now handles
    // the old glued form for already-stored runs; new runs are
    // written clean.
    const lessonNote =
      lessons.length > 0
        ? `Lessons consulted (${lessons.length}): ${lessons.map((l) => l.title).join(' | ')}`
        : '';
    const runEvidence = await executor.run();
    const evidence = `${modeLine} ${lessonNote ? `${lessonNote} · ` : ''}${runEvidence}`;
    const r = transitionTask(cur, taskId, 'COMPLETE', {
      note: `Completed by the worker runtime (${executor.label}).`,
      evidence,
    });
    // v230 — handover: if Daniel took the task over mid-run (it
    // moved to BLOCKED or PAUSED), the COMPLETE transition is
    // correctly refused — but the run's evidence is real and
    // must not come back as a FAILED record. The run completes
    // with a handover note; the bot simply starts nothing new
    // on that task.
    let handedOver = false;
    if (r.error) {
      const nowState = cur.find((t) => t.id === taskId)?.state;
      if (nowState === 'BLOCKED' || nowState === 'PAUSED') {
        handedOver = true;
      } else {
        throw new Error(r.error);
      }
    } else {
      cur = r.tasks;
      apply(cur);
    }
    try {
      recordMemory(
        {
          kind: 'ASSIGNMENT_OUTCOME',
          subject: task.title,
          summary: evidence.slice(0, 400),
          truthState: 'UNVERIFIED',
          refs: [task.id],
          source: 'worker-runtime',
        },
        task.principal ?? 'worker-runtime',
      );
    } catch {
      /* memory write is best-effort; the task record stands */
    }
    // Mission telemetry (Phase 1): every run through this
    // function is recorded — RUN, RUN ALL, auto-dispatch, STAR
    // ad-hoc runs, continuous discovery — so a run cannot happen
    // without a record. The hook reads the run's own evidence;
    // it changes nothing about the run or its evidence.
    const finishedAt = new Date().toISOString();
    recordTelemetryRun({
      executorId,
      startedAt,
      finishedAt,
      durationMs: Math.max(0, Date.parse(finishedAt) - Date.parse(startedAt)),
      status: 'success',
      summary: parseEvidenceSummary(evidence),
    });
    return {
      taskId,
      title: task.title,
      executor: executorId,
      startedAt,
      finishedAt,
      outcome: 'COMPLETE',
      evidence: handedOver
        ? `${evidence} — handed to Daniel mid-run (task ${cur.find((t) => t.id === taskId)?.state ?? 'BLOCKED'} by takeover); no further bot action.`
        : evidence,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'The run failed.';
    // v247 — Bot Lessons: a failed run records a lesson when the
    // error is new (duplicate-guarded by title in the lessons
    // store), so the next run consults the failure before acting.
    // v247 direction #10 — a newly recorded failure lesson also
    // raises an immediate owner ALERT (in-app; no mail provider
    // is wired). A deduped repeat raises no second alert.
    try {
      const lf = recordRunFailureLesson(executor.label, reason);
      if (lf.ok && !lf.deduped && lf.lesson) mistakeAlertForLesson(lf.lesson);
    } catch {
      /* lesson/alert recording is best-effort; the task record stands */
    }
    const r = transitionTask(cur, taskId, 'FAILED', {
      note: `Worker runtime run failed: ${reason}`,
    });
    if (!r.error) {
      cur = r.tasks;
      apply(cur);
    }
    // Mission telemetry (Phase 1): a failed run is recorded
    // too, with its reason — a missing record would look like
    // a run that never happened.
    const finishedAt = new Date().toISOString();
    recordTelemetryRun({
      executorId,
      startedAt,
      finishedAt,
      durationMs: Math.max(0, Date.parse(finishedAt) - Date.parse(startedAt)),
      status: 'error',
      summary: [],
      error: reason,
    });
    return {
      taskId,
      title: task.title,
      executor: executorId,
      startedAt,
      finishedAt,
      outcome: 'FAILED',
      evidence: `${modeLine} ${reason}`,
    };
  }
}

/* Store-derived runtime summary (v177) — counts and the latest
 * completed runs, read from the canonical stores. Shared by
 * STAR's local answers and any surface that needs the runtime's
 * all-time state without rendering Bot Operations. */
export function runtimeStoreSummary(): {
  recorded: number;
  completed: number;
  failed: number;
  latestCompleted: { title: string; evidence: string }[];
} {
  const tasks = loadTasks();
  const kinds = loadKinds();
  const runtime = tasks.filter((t) => kinds[t.id]);
  return {
    recorded: runtime.length,
    completed: runtime.filter((t) => t.state === 'COMPLETE').length,
    failed: runtime.filter((t) => t.state === 'FAILED').length,
    latestCompleted: runtime
      .filter((t) => t.state === 'COMPLETE')
      .slice(0, 3)
      .map((t) => ({ title: t.title, evidence: t.completionEvidence ?? '' })),
  };
}

/* Run an executor as a fresh queue task (v172) — the path STAR
 * commands take. The task is created in the canonical store,
 * registered with its kind, executed, and left in Bot
 * Operations as the permanent record of the run. */
export async function runAdHocTask(executorId: string, title: string): Promise<RunRecord> {
  const executor = executorById(executorId);
  if (!executor) {
    return {
      taskId: '',
      title,
      executor: executorId,
      startedAt: new Date().toISOString(),
      finishedAt: new Date().toISOString(),
      outcome: 'FAILED',
      evidence: '[ROTATION — rotation is the default: one task at a time] Unknown executor.',
    };
  }
  const before = loadTasks();
  const next = createTask(before, { title, role: 'Monitoring', principal: null });
  if (next.length === before.length) {
    return {
      taskId: '',
      title,
      executor: executorId,
      startedAt: new Date().toISOString(),
      finishedAt: new Date().toISOString(),
      outcome: 'FAILED',
      evidence: '[ROTATION — rotation is the default: one task at a time] The task could not be recorded.',
    };
  }
  const created = next[0];
  const kinds = loadKinds();
  kinds[created.id] = executorId;
  saveKinds(kinds);
  return runRuntimeTask(next, created.id, executorId, () => {});
}
