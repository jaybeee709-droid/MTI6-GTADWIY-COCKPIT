/* Bot Operations — state hook A (split from BotOperations.tsx, v263).
 *
 * First half of the old component's state/handlers, verbatim:
 * console tabs, principal assignments, bot work queue, source catalog,
 * worker runtime (kinds/running/run log), auto-dispatch + Money Radar
 * dispatch, STAR status, loop dry-run, approval package, contract
 * discovery, continuous discovery. Also owns ConsoleTab/CONSOLE_TABS.
 * Called by the composer in ./BotOperations-core, before state B.
 */
import { useEffect, useRef, useState } from 'react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { ROLE_LABELS, loadAssignments, type AssignmentMap } from '../principal-assignments';
import { loadTasks, type WorkerTask } from '../worker-tasks';
import { RESOURCE_PROVIDERS } from '../resource-catalog-data';
import { CONTINUOUS_DISCOVERY_ROTATION, decideExecutionMode, loadKinds, runAdHocTask, runParallelBatch, runRuntimeTask, type ParallelBatchTask, type RunRecord, type RuntimeKindMap } from '../worker-runtime';
import { autoUnlockDependencies, loadWorkbenchOverlay, pauseDuplicateAssignments, recoverInterruptedTasks, selectParallelBatch } from '../star-workbench';
import { moneyRadarSummary } from '../money-radar';
import { runDryRunCycle } from '../executor';
import { fetchStarStatus } from '../star-client';
import { checkContractOnExplorer, normalizeEvmAddress, recordContractCheck } from '../contract-registry';

export type ConsoleTab =
  | 'Overview'
  | 'Tasks'
  | 'Dependencies'
  | 'Resources'
  | 'Outputs'
  | 'Logs'
  | 'Knowledge'
  | 'Settings'
  | 'Performance'
  | 'History';

export const CONSOLE_TABS: ConsoleTab[] = [
  'Overview',
  'Tasks',
  'Dependencies',
  'Resources',
  'Outputs',
  'Logs',
  'Knowledge',
  'Settings',
  'Performance',
  'History',
];

// No scanner feed is connected: no opportunity names, sectors, or scores
// are shown. The scanner panel renders an honest empty state.
// No earnings feed is connected either: no weekly trend bars are shown.


export function useBotOpsStateA() {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('Overview');
  const [selectedTribe, setSelectedTribe] = useState<string>(TRIBE_PRINCIPALS[0]?.id ?? 'tribe-1');
  const [consoleInput, setConsoleInput] = useState('');
  // Principal assignments (v150) — the canonical assignment store
  // (mti6_principal_assignments_v1, same shape as js/tribe-principals.js).
  // Assignments are owner records: they change role/task only, never
  // identity, and they do not make a principal "live".
  const [assignments, setAssignments] = useState<AssignmentMap>(() => loadAssignments());
  const [rolePick, setRolePick] = useState<string>(ROLE_LABELS[0]);
  const [taskText, setTaskText] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const assignedCount = TRIBE_PRINCIPALS.filter((t) => assignments[t.id]?.currentRole || assignments[t.id]?.currentTask).length;
  const selectedAssignment = assignments[selectedTribe];
  // Bot work queue (v151) — canonical worker-task store
  // (mti6_worker_tasks_v1). Owner-recorded workflow states only.
  const [tasks, setTasks] = useState<WorkerTask[]>(() => autoUnlockDependencies(recoverInterruptedTasks(loadTasks(), loadKinds()).tasks).tasks);
  // Source catalog (v152) — read-only view over the generated
  // governed catalog; search + stage filter are local UI state.
  const [catalogQuery, setCatalogQuery] = useState('');
  const [catalogStage, setCatalogStage] = useState('');
  const catalogMatches = RESOURCE_PROVIDERS.filter((p) => {
    if (catalogStage && p.stage !== catalogStage) return false;
    const q = catalogQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.provider.toLowerCase().includes(q) ||
      p.domain.toLowerCase().includes(q) ||
      p.capabilities.some((c) => c.toLowerCase().includes(q))
    );
  });
  const [taskTitle, setTaskTitle] = useState('');
  const [taskRole, setTaskRole] = useState<string>(ROLE_LABELS[0]);
  const [taskPrincipal, setTaskPrincipal] = useState<string>('');
  // Worker runtime (v171) — the in-page engine. kinds maps a
  // queue task to its executor; runningIds is the REAL in-flight
  // set (the only honest "workers active" number); runLog is
  // this session's runs, newest first.
  const [taskExecutor, setTaskExecutor] = useState<string>('');
  const [kinds, setKinds] = useState<RuntimeKindMap>(() => loadKinds());
  const [runningIds, setRunningIds] = useState<string[]>([]);
  const [runLog, setRunLog] = useState<RunRecord[]>([]);
  // v230 — theater: when each in-flight run started, so the floor
  // can show live elapsed seconds.
  const [runStarts, setRunStarts] = useState<Record<string, number>>({});
  const doRun = async (task: WorkerTask) => {
    const ex = kinds[task.id];
    if (!ex || runningIds.includes(task.id)) return;
    setRunningIds((r) => [...r, task.id]);
    setRunStarts((m) => ({ ...m, [task.id]: Date.now() }));
    // Always run from the freshest store read — every transition
    // saves, so a run never overwrites a sibling run's result.
    const rec = await runRuntimeTask(loadTasks(), task.id, ex, (t) => setTasks(t));
    setRunningIds((r) => r.filter((x) => x !== task.id));
    setRunStarts((m) => {
      const n = { ...m };
      delete n[task.id];
      return n;
    });
    setRunLog((log) => [rec, ...log].slice(0, 10));
  };
  const doRunAll = async () => {
    const runnable = loadTasks().filter(
      (t) => kinds[t.id] && (t.state === 'UNASSIGNED' || t.state === 'QUEUED'),
    );
    for (const t of runnable) {
      await doRun(t);
    }
  };
  const [workbenchMsg, setWorkbenchMsg] = useState<string | null>(null);
  const [workbenchOverlay, setWorkbenchOverlay] = useState(() => loadWorkbenchOverlay());
  const doPauseDuplicates = () => {
    const r = pauseDuplicateAssignments(loadTasks(), kinds);
    setTasks(r.tasks);
    setWorkbenchMsg(r.paused.length ? `STAR Supervisor paused duplicate assignment(s): ${r.paused.join(', ')}.` : 'STAR Supervisor found no pausable duplicate assignments.');
  };
  const doRunParallel = async () => {
    if (runningIds.length > 0) return;
    const current = loadTasks();
    const selected = selectParallelBatch(current, kinds);
    if (selected.length < 2) {
      setWorkbenchMsg('PARALLEL NOT STARTED — need at least 2 queued runtime tasks with different executors and different principals. Queue independent work first; rotation remains available.');
      return;
    }
    const now = Date.now();
    setRunningIds(selected.map((t) => t.id));
    setRunStarts(Object.fromEntries(selected.map((t) => [t.id, now])));
    setWorkbenchMsg(`STAR dispatched ${selected.length} independent assignments in parallel in this page.`);
    try {
      const records = await runParallelBatch(current, selected.map((task) => ({
        task, executor: kinds[task.id] as string, needsParallel: true,
        parallelReason: 'owner pressed STAR Workbench parallel dispatch',
      })), (t) => setTasks(t));
      setRunLog((log) => [...records, ...log].slice(0, 10));
      setWorkbenchMsg(`Parallel batch finished: ${records.filter((r) => r.outcome === 'COMPLETE').length} complete, ${records.filter((r) => r.outcome === 'FAILED').length} failed. Evidence is on each task.`);
    } finally {
      setRunningIds([]); setRunStarts({}); setTasks(autoUnlockDependencies(loadTasks()).tasks);
    }
  };
  // All-time completed runtime runs, derived from the task
  // store itself (the session log below is only this page's).
  const completedRuns = tasks.filter((t) => kinds[t.id] && t.state === 'COMPLETE');
  // Auto-dispatch (v173) — a page-session switch, OFF by default
  // and never persisted: while ON and this page is open, queued
  // runtime tasks run on their own (checked every minute).
  // Closing the page stops it — the label says exactly that.
  const [autoDispatch, setAutoDispatch] = useState(false);
  /* Money Radar (v193) — STAR dispatch: one tap records and runs
   * the radar sweep through the runtime; the panel below reads
   * the radar stores directly. */
  const [radarBusy, setRadarBusy] = useState(false);
  const [radarMsg, setRadarMsg] = useState<string | null>(null);
  const doRadarRun = async () => {
    if (radarBusy) return;
    setRadarBusy(true);
    setRadarMsg(null);
    try {
      const rec = await runAdHocTask('money-radar', 'Money Radar sweep');
      setTasks(loadTasks());
      setRunLog((log) => [rec, ...log].slice(0, 10));
      setRadarMsg(rec.evidence);
    } finally {
      setRadarBusy(false);
    }
  };
  const radar = moneyRadarSummary();
  // v242 — TEAM LOOP: STAR's live/DEMO state for the truth band
  // and the loop panel. Same gateway read the Decision Board
  // already does; the panel says CHECKING until it answers.
  const [starConfigured, setStarConfigured] = useState<boolean | null>(null);
  const [starModel, setStarModel] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetchStarStatus()
      .then((s) => {
        if (live) {
          setStarConfigured(s.configured);
          setStarModel(s.model);
        }
      })
      .catch(() => {
        if (live) setStarConfigured(false);
      });
    return () => {
      live = false;
    };
  }, []);
  // v242 — TEAM LOOP: the D6 dry-run as a one-tap loop step.
  // It evaluates the strongest radar candidate and records what
  // WOULD have happened. DRY_RUN only — nothing is prepared,
  // signed, or moved.
  const [dryRunBusy, setDryRunBusy] = useState(false);
  const [dryRunMsg, setDryRunMsg] = useState<string | null>(null);
  const doLoopDryRun = async () => {
    if (dryRunBusy) return;
    setDryRunBusy(true);
    setDryRunMsg(null);
    try {
      const run = await runDryRunCycle();
      const d = run.decisions[0];
      setDryRunMsg(
        d
          ? `DRY-RUN ${d.decision} — ${d.fromSymbol} $${d.amountUsd} → ${d.toSymbol} on Base (${d.ruleFired}). ${d.reason}`
          : run.note,
      );
    } finally {
      setDryRunBusy(false);
    }
  };
  /* Approval Package (v203) — the placement pipeline's review
   * step: one tap assembles every placed candidate into the
   * package Daniel reviews at the gate. */
  const [pkgBusy, setPkgBusy] = useState(false);
  const [pkgVersion, setPkgVersion] = useState(0);
  const doPackageRun = async () => {
    if (pkgBusy) return;
    setPkgBusy(true);
    try {
      const rec = await runAdHocTask('approval-package', 'Approval package generation');
      setTasks(loadTasks());
      setRunLog((log) => [rec, ...log].slice(0, 10));
      setPkgVersion((v) => v + 1);
    } finally {
      setPkgBusy(false);
    }
  };
  void pkgVersion;
  /* Contract Discovery Registry (v185): a keyless explorer
   * checker over the registry store. */
  const [regNetwork, setRegNetwork] = useState('ethereum');
  const [regAddress, setRegAddress] = useState('');
  const [regRole, setRegRole] = useState('UNKNOWN');
  const [regBusy, setRegBusy] = useState(false);
  const [regMsg, setRegMsg] = useState<string | null>(null);
  const [regVersion, setRegVersion] = useState(0);
  const runContractCheck = async (network: string, rawAddress: string, role: string) => {
    if (regBusy) return;
    const addr = normalizeEvmAddress(rawAddress);
    if (!addr) {
      setRegMsg('UNCERTAINANCHOR: enter a valid EVM contract address (0x + 40 hex) — anchors are never guessed.');
      return;
    }
    setRegBusy(true);
    setRegMsg(null);
    try {
      const result = await checkContractOnExplorer(network, addr);
      recordContractCheck(network, addr, role, result, 'registry-panel');
      setRegMsg(
        `Recorded: ${result.name ?? 'unnamed contract'} · source verified: ${result.isVerified ? 'YES' : 'NO'} · compiler ${result.compilerVersion ?? 'not reported'}${result.implementationAddress ? ` · proxy → ${result.implementationAddress}` : ''}`,
      );
      setRegVersion((v) => v + 1);
    } catch (err) {
      setRegMsg(`Check failed, nothing recorded: ${err instanceof Error ? err.message : 'unknown error'}`);
    } finally {
      setRegBusy(false);
    }
  };
  const doContractCheck = () => {
    void runContractCheck(regNetwork, regAddress, regRole);
  };
  /* Continuous discovery (v202, Fabric Phase 4) — a second
   * page-session switch, OFF by default and never persisted:
   * while ON and this page is open, the discovery scans run in
   * a governed rotation — one scan every five minutes, each
   * recorded as a runtime task with evidence. Closing the page
   * stops it; an always-on remote runtime still does not exist
   * and this switch does not pretend otherwise. */
  const [continuousDiscovery, setContinuousDiscovery] = useState(false);
  const [discoveryMsg, setDiscoveryMsg] = useState<string | null>(null);
  const rotationRef = useRef(0);
  const discoveryBusy = useRef(false);
  // Rotation titles live here; the step order is the runtime's
  // exported CONTINUOUS_DISCOVERY_ROTATION (v243) so the
  // build-spec executor can verify membership — dry-run joined
  // as the 7th step in v251 (F3 in the Build Queue, now built).
  const ROTATION_TITLES: Record<string, string> = {
    'money-radar': 'Continuous discovery — Money Radar sweep',
    'dex-scan': 'Continuous discovery — DEX scan',
    'bridge-scan': 'Continuous discovery — Bridge scan',
    'pool-vault-scan': 'Continuous discovery — Pool + Vault scan',
    'opportunity-scan': 'Continuous discovery — Opportunity scan',
    'catalog-check': 'Continuous discovery — Catalogue check',
    'dry-run': 'Continuous discovery — Dry-run evaluation',
  };
  useEffect(() => {
    if (!continuousDiscovery) return;
    const ROTATION: { executor: string; title: string }[] = CONTINUOUS_DISCOVERY_ROTATION.map(
      (executor) => ({
        executor,
        title: ROTATION_TITLES[executor] ?? `Continuous discovery — ${executor}`,
      }),
    );
    const tick = async () => {
      if (discoveryBusy.current) return;
      discoveryBusy.current = true;
      try {
        const step = ROTATION[rotationRef.current % ROTATION.length];
        rotationRef.current += 1;
        const rec = await runAdHocTask(step.executor, step.title);
        setTasks(loadTasks());
        setRunLog((log) => [rec, ...log].slice(0, 10));
        setDiscoveryMsg(rec.evidence);
      } finally {
        discoveryBusy.current = false;
      }
    };
    const iv = setInterval(() => {
      void tick();
    }, 300000);
    void tick();
    return () => clearInterval(iv);
  }, [continuousDiscovery]);
  const dispatchBusy = useRef(false);
  useEffect(() => {
    if (!autoDispatch) return;
    const tick = async () => {
      if (dispatchBusy.current) return;
      const runnable = loadTasks().filter(
        (t) => kinds[t.id] && (t.state === 'UNASSIGNED' || t.state === 'QUEUED'),
      );
      if (runnable.length === 0) return;
      dispatchBusy.current = true;
      try {
        // v247 direction #7 — conditional parallel: consult the
        // policy before running the batch. Queue tasks carry no
        // needsParallel flag, so the work itself has not said it
        // needs parallel execution — the decision records ROTATION
        // with its reason and the loop runs one task at a time.
        // A batch only ever runs in parallel when every task in
        // it is marked needsParallel and independent.
        const batch: ParallelBatchTask[] = runnable.map((t) => ({
          task: t,
          executor: kinds[t.id] as string,
          needsParallel: false,
        }));
        decideExecutionMode(batch);
        for (const t of runnable) {
          await doRun(t);
        }
      } finally {
        dispatchBusy.current = false;
      }
    };
    const iv = setInterval(() => {
      void tick();
    }, 60000);
    void tick();
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoDispatch, kinds]);

  return {
    activeTab,
    setActiveTab,
    selectedTribe,
    setSelectedTribe,
    consoleInput,
    setConsoleInput,
    assignments,
    setAssignments,
    rolePick,
    setRolePick,
    taskText,
    setTaskText,
    assignNote,
    setAssignNote,
    assignedCount,
    selectedAssignment,
    tasks,
    setTasks,
    catalogQuery,
    setCatalogQuery,
    catalogStage,
    setCatalogStage,
    catalogMatches,
    taskTitle,
    setTaskTitle,
    taskRole,
    setTaskRole,
    taskPrincipal,
    setTaskPrincipal,
    taskExecutor,
    setTaskExecutor,
    kinds,
    setKinds,
    runningIds,
    setRunningIds,
    runLog,
    setRunLog,
    runStarts,
    setRunStarts,
    doRun,
    doRunAll,
    doRunParallel,
    workbenchMsg,
    workbenchOverlay,
    doPauseDuplicates,
    completedRuns,
    autoDispatch,
    setAutoDispatch,
    radarBusy,
    setRadarBusy,
    radarMsg,
    setRadarMsg,
    doRadarRun,
    radar,
    starConfigured,
    setStarConfigured,
    starModel,
    setStarModel,
    dryRunBusy,
    setDryRunBusy,
    dryRunMsg,
    setDryRunMsg,
    doLoopDryRun,
    pkgBusy,
    setPkgBusy,
    pkgVersion,
    setPkgVersion,
    doPackageRun,
    regNetwork,
    setRegNetwork,
    regAddress,
    setRegAddress,
    regRole,
    setRegRole,
    regBusy,
    setRegBusy,
    regMsg,
    setRegMsg,
    regVersion,
    setRegVersion,
    runContractCheck,
    doContractCheck,
    continuousDiscovery,
    setContinuousDiscovery,
    discoveryMsg,
    setDiscoveryMsg,
    rotationRef,
    discoveryBusy,
    ROTATION_TITLES,
    dispatchBusy,
  };
}

export type BotOpsStateA = ReturnType<typeof useBotOpsStateA>;
