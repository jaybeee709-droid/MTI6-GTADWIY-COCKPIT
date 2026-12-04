/* Bot Operations — state hook B (split from BotOperations.tsx, v263).
 *
 * Second half of the old component's state/handlers, verbatim:
 * task message, web harvest, loop counts, build queue, bot browser,
 * takeovers, demo command console. Receives hook A's state as `a`
 * and destructures the A-names its body references; everything else
 * it declares itself. Called by the composer in ./BotOperations-core,
 * after state A (same hook order as the original component).
 */
import type { BotOpsStateA } from './BotOperations-state-a';
import React, { useEffect, useRef, useState } from 'react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { assignRole } from '../principal-assignments';
import { createTask, loadTasks, transitionTask, type TaskState, type WorkerTask } from '../worker-tasks';
import { learnFromHarvest } from '../bot-learning';
import { runAdHocTask, runtimeStoreSummary } from '../worker-runtime';
import { addBuildEvidence, addBuildItem, buildQueueSummary, ensureBuildQueueSeeded, loadBuildQueue, setBuildItemStatus, type BuildItem, type BuildItemKind, type BuildItemStatus } from '../build-queue';
import { BOT_BROWSER_REPO_URL, approveBuildForBrowser, botBrowserSummary, endBotBrowserSession, loadBotBrowserSession, loadBrowserLog, markBotBrowserSignedIn, requestBrowserAction, revokeBuildForBrowser, type BotBrowserAction, type BotBrowserSession } from '../bot-browser';
import { listRadarCandidates } from '../money-radar';
import { swapDeskSummary } from '../swap-desk';
import { loadExecutorRuns } from '../executor';
import { loadTakeovers, recordTakeover, type TakeoverRecord } from '../bot-theater';
import { HARVEST_INTERVAL_MS, loadHarvestAssignments, loadHarvestAuto, loadHarvestRecords, runHarvestAssignments, saveHarvestAssignments, saveHarvestAuto, type HarvestAssignment, type HarvestKind, type HarvestRecord } from '../web-harvest';

export function useBotOpsStateB(a: BotOpsStateA) {
  const { consoleInput, setConsoleInput, setAssignments, tasks, setTasks, setRunLog } = a;
  const [taskMsg, setTaskMsg] = useState('');

  // v229 — Tribe Web Harvest: principals scraping every source
  // the owner adds, saving excerpts to a bounded RAW store.
  // Same page-open discipline as auto-dispatch: it runs when
  // this page is open and never while the app is closed.
  const [harvestAssignments, setHarvestAssignments] = useState<HarvestAssignment[]>(() => loadHarvestAssignments());
  const [harvestRecords, setHarvestRecords] = useState<HarvestRecord[]>(() => loadHarvestRecords());
  const [harvestAuto, setHarvestAutoState] = useState<boolean>(() => loadHarvestAuto());
  const [harvestBusy, setHarvestBusy] = useState(false);
  const [harvestCurrentId, setHarvestCurrentId] = useState<string | null>(null);
  const [harvestMsg, setHarvestMsg] = useState<string | null>(null);
  const [lastHarvestAt, setLastHarvestAt] = useState<number | null>(null);
  const [nextHarvestAt, setNextHarvestAt] = useState<number | null>(null);
  const harvestBusyRef = useRef(false);
  const [newPrincipal, setNewPrincipal] = useState('tribe-judah');
  const [newSource, setNewSource] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newKind, setNewKind] = useState<HarvestKind>('OTHER');
  const [harvestFormMsg, setHarvestFormMsg] = useState('');
  const runHarvestNow = async () => {
    if (harvestBusyRef.current) return;
    harvestBusyRef.current = true;
    setHarvestBusy(true);
    try {
      const made = await runHarvestAssignments(loadHarvestAssignments(), (a) => setHarvestCurrentId(a.id));
      setHarvestRecords(loadHarvestRecords());
      // v247 direction #8 — web-source learning: every harvest
      // run distills its new OK records into Bot Memory (as
      // UNVERIFIED research evidence) and, where project-relevant,
      // into the project-knowledge feed. Best-effort: a learning
      // failure never breaks the harvest record itself.
      try {
        learnFromHarvest();
      } catch {
        /* learning is best-effort; the harvest records stand */
      }
      setLastHarvestAt(Date.now());
      setNextHarvestAt(Date.now() + HARVEST_INTERVAL_MS);
      const ok = made.filter((r) => r.status === 'OK').length;
      setHarvestMsg(
        made.length === 0
          ? 'NO ACTIVE ASSIGNMENTS — add one below or switch an assignment on.'
          : `${made.length} SOURCE${made.length === 1 ? '' : 'S'} FETCHED — ${ok} OK, ${made.length - ok} FAILED. Failed sources leave a record, not silence.`,
      );
    } finally {
      harvestBusyRef.current = false;
      setHarvestBusy(false);
      setHarvestCurrentId(null);
    }
  };
  useEffect(() => {
    if (!harvestAuto) return;
    const iv = setInterval(() => {
      void runHarvestNow();
    }, HARVEST_INTERVAL_MS);
    void runHarvestNow();
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [harvestAuto]);
  const setHarvestAuto = (on: boolean) => {
    setHarvestAutoState(on);
    saveHarvestAuto(on);
  };
  const [evidenceText, setEvidenceText] = useState<Record<string, string>>({});
  const principalName = (id: string | null) =>
    id ? (TRIBE_PRINCIPALS.find((t) => t.id === id)?.displayName ?? id) : 'UNASSIGNED POOL';
  const doTransition = (task: WorkerTask, to: TaskState) => {
    const res = transitionTask(tasks, task.id, to, { evidence: evidenceText[task.id] ?? '' });
    if (res.error) setTaskMsg(res.error);
    else {
      setTasks(res.tasks);
      setTaskMsg('');
    }
  };
  // v242 — TEAM LOOP: live counts for the loop panel, read from
  // the real stores at render. Nothing here is a live claim —
  // the numbers are what the stores hold right now.
  const loopCandidates = listRadarCandidates();
  const loopDesk = swapDeskSummary();
  const loopRuns = runtimeStoreSummary();
  const loopOpenTasks = tasks.filter((t) => !['COMPLETE', 'FAILED', 'CANCELED'].includes(t.state)).length;
  const loopDryRuns = loadExecutorRuns().length;
  // v243 — BUILDER track: what the team prepared for Muse to
  // build. The bots do NOT write code — each item is research,
  // spec, and verification with evidence. Seeded once from the
  // v242 follow-ons (F2/F3/F4/F6), each verified still unbuilt
  // before it was listed. Muse implements; the owner marks
  // IMPLEMENTED when it lands.
  const [buildQueue, setBuildQueue] = useState<BuildItem[]>(() => ensureBuildQueueSeeded());
  const [buildSpecBusy, setBuildSpecBusy] = useState(false);
  const [buildSpecMsg, setBuildSpecMsg] = useState<string | null>(null);
  const [buildMsg, setBuildMsg] = useState('');
  const [newBuildTitle, setNewBuildTitle] = useState('');
  const [newBuildKind, setNewBuildKind] = useState<BuildItemKind>('SPEC');
  const [newBuildPrincipal, setNewBuildPrincipal] = useState('tribe-judah');
  const [newBuildSpec, setNewBuildSpec] = useState('');
  const [evItemId, setEvItemId] = useState('');
  const [evChecked, setEvChecked] = useState('');
  const [evFinding, setEvFinding] = useState('');
  const [evSource, setEvSource] = useState('');
  const buildSummary = buildQueueSummary();
  const doBuildSpecRun = async () => {
    if (buildSpecBusy) return;
    setBuildSpecBusy(true);
    setBuildSpecMsg(null);
    try {
      const rec = await runAdHocTask('build-spec', 'Build spec verification');
      setTasks(loadTasks());
      setRunLog((log) => [rec, ...log].slice(0, 10));
      setBuildQueue(loadBuildQueue());
      setBuildSpecMsg(rec.evidence);
    } finally {
      setBuildSpecBusy(false);
    }
  };
  const createBuildTaskFor = (item: BuildItem) => {
    const title = `BUILD: ${item.title}`;
    const existing = tasks.find((t) => t.title === title);
    if (existing) {
      setBuildMsg(`BUILD TASK ALREADY OPEN — "${title}" is ${existing.state}.`);
      return;
    }
    const next = createTask(tasks, { title, role: 'Builder', principal: item.principalId });
    setTasks(next);
    setBuildMsg(
      `BUILD TASK RECORDED — "${title}" (Builder${item.principalId ? ` · ${principalName(item.principalId)}` : ''}) · UNASSIGNED.`,
    );
  };
  const setBuilderRoleFor = (item: BuildItem) => {
    if (!item.principalId) {
      setBuildMsg('Pick a principal for this item first.');
      return;
    }
    setAssignments((m) =>
      assignRole(
        m,
        item.principalId as string,
        'Builder',
        `BUILDER track — assigned to build work: ${item.title}`,
        'system',
      ),
    );
    setBuildMsg(
      `${principalName(item.principalId)} now carries the BUILDER role for "${item.title}".`,
    );
  };
  const markBuildItem = (item: BuildItem, status: BuildItemStatus) => {
    setBuildQueue(setBuildItemStatus(loadBuildQueue(), item.id, status));
    setBuildMsg(`"${item.title}" marked ${status}.`);
  };
  const addEvidenceTo = () => {
    if (!evItemId) return setBuildMsg('Pick a build item for the evidence.');
    if (!evChecked.trim() || !evFinding.trim())
      return setBuildMsg('Evidence needs what was checked and what was found.');
    setBuildQueue(
      addBuildEvidence(loadBuildQueue(), evItemId, {
        checked: evChecked,
        finding: evFinding,
        source: evSource,
      }),
    );
    setEvChecked('');
    setEvFinding('');
    setEvSource('');
    setBuildMsg('EVIDENCE RECORDED on the build item.');
  };
  const addNewBuildItem = () => {
    if (!newBuildTitle.trim()) return setBuildMsg('A build item title is required.');
    setBuildQueue(
      addBuildItem(loadBuildQueue(), {
        title: newBuildTitle,
        kind: newBuildKind,
        principalId: newBuildPrincipal || null,
        spec: newBuildSpec,
      }),
    );
    setNewBuildTitle('');
    setNewBuildSpec('');
    setBuildMsg('BUILD ITEM ADDED — PREPARED, awaiting verification and Muse to implement.');
  };
  // v245 — BOT BROWSER: governed in-app browser session for GitHub
  // build work (Universal Search spec Phase 3). Daniel signs in
  // once in the browser; bots act only on build items he approves;
  // every action is requested, scope-checked, and logged —
  // including refusals. The bot never acts inside GitHub: an
  // approved in-scope page opens in a new tab for the owner to
  // perform and verify. No commit or push action exists here.
  const [browserSession, setBrowserSession] = useState<BotBrowserSession>(() =>
    loadBotBrowserSession(),
  );
  const [browserLog, setBrowserLog] = useState<BotBrowserAction[]>(() => loadBrowserLog());
  const [browserMsg, setBrowserMsg] = useState('');
  const [browserItemId, setBrowserItemId] = useState('');
  const [browserActionKind, setBrowserActionKind] = useState<'VIEW_REPO' | 'VIEW_PULLS' | 'CUSTOM'>(
    'VIEW_REPO',
  );
  const [browserCustomUrl, setBrowserCustomUrl] = useState('');
  const browserSummary = botBrowserSummary();
  const openGithubSignIn = () => {
    window.open(BOT_BROWSER_REPO_URL, '_blank', 'noopener,noreferrer');
    setBrowserMsg(
      'GITHUB OPENED IN A NEW TAB — SIGN IN THERE, THEN TAP "I SIGNED IN — CONFIRM SESSION". THE APP NEVER ASKS FOR YOUR PASSWORD.',
    );
  };
  const confirmBrowserSignIn = () => {
    setBrowserSession(markBotBrowserSignedIn());
    setBrowserMsg(
      'SESSION MARKED SIGNED IN — OWNER-CONFIRMED IN THIS BROWSER. THE APP CANNOT VERIFY A GITHUB SIGN-IN ITSELF; NO PASSWORD, TOKEN, OR COOKIE WAS STORED.',
    );
  };
  const endBrowserSession = () => {
    setBrowserSession(endBotBrowserSession());
    setBrowserMsg(
      'SESSION ENDED — NOT SIGNED IN. APPROVALS FOR BUILD ITEMS STAY (THEY ARE YOUR DECISIONS) UNTIL REVOKED.',
    );
  };
  const toggleBrowserApproval = (itemId: string) => {
    const s = loadBotBrowserSession();
    if (s.approvedBuildIds.includes(itemId)) {
      setBrowserSession(revokeBuildForBrowser(itemId));
      setBrowserMsg(`Browser approval revoked for "${itemId}".`);
    } else {
      setBrowserSession(approveBuildForBrowser(itemId));
      setBrowserMsg(
        `Approved for browser work: "${itemId}". The bot may request in-scope GitHub pages for this item only.`,
      );
    }
  };
  const doBrowserAction = () => {
    const item = buildQueue.find((b) => b.id === browserItemId) ?? null;
    const url =
      browserActionKind === 'VIEW_REPO'
        ? `${BOT_BROWSER_REPO_URL}/tree/development`
        : browserActionKind === 'VIEW_PULLS'
          ? `${BOT_BROWSER_REPO_URL}/pulls`
          : browserCustomUrl.trim();
    const action =
      browserActionKind === 'VIEW_REPO'
        ? 'View repo code at development'
        : browserActionKind === 'VIEW_PULLS'
          ? 'View open pull requests'
          : `Open custom page ${url}`;
    if (browserActionKind === 'CUSTOM' && !url) {
      setBrowserMsg('A custom page needs a GitHub URL.');
      return;
    }
    const verdict = requestBrowserAction({
      principalId: item?.principalId ?? null,
      buildItemId: browserItemId || null,
      action,
      url,
    });
    setBrowserLog(loadBrowserLog());
    if (verdict.openUrl) {
      window.open(verdict.openUrl, '_blank', 'noopener,noreferrer');
      setBrowserMsg(`OPENED FOR YOU — ${verdict.page}. ${verdict.detail}`);
    } else {
      setBrowserMsg(`REFUSED — ${verdict.detail}`);
    }
  };
  // v230 — TAKE OVER: Daniel takes a step himself (a sign-in, a
  // verification click, a password). The takeover is recorded
  // the moment it happens, and the task is BLOCKED until he
  // hands it back. A run already in flight finishes on its own
  // and its evidence is kept — the bot starts nothing new.
  const [takeovers, setTakeovers] = useState<TakeoverRecord[]>(() => loadTakeovers());
  const takeOverTask = (task: WorkerTask) => {
    const res = transitionTask(tasks, task.id, 'BLOCKED', {
      note: 'Daniel took over — he will do this step himself.',
      blockerReason: 'OWNER TAKEOVER — Daniel took the step himself (sign-in or human step).',
    });
    if (res.error) {
      setTaskMsg(res.error);
      return;
    }
    setTasks(res.tasks);
    setTakeovers(
      recordTakeover({
        kind: 'TASK',
        refId: task.id,
        title: task.title,
        principal: principalName(task.principal),
        reason: 'OWNER TAKEOVER — Daniel took the step himself (sign-in or human step).',
      }),
    );
    setTaskMsg('');
  };
  const takeOverHarvest = (a: HarvestAssignment) => {
    const next = harvestAssignments.map((x) => (x.id === a.id ? { ...x, active: false } : x));
    setHarvestAssignments(next);
    saveHarvestAssignments(next);
    setTakeovers(
      recordTakeover({
        kind: 'HARVEST',
        refId: a.id,
        title: `${a.sourceName} (${a.principalName} scout)`,
        principal: a.principalName,
        reason:
          'OWNER TAKEOVER — scout paused; Daniel will fetch this source himself. A fetch already in flight finishes and is recorded.',
      }),
    );
  };
  // Demo console only: no AI backend is connected. Entries are logged
  // locally and nothing is executed.
  const [consoleHistory, setConsoleHistory] = useState<string[]>([
    '[DEMO] Command console — no AI backend connected',
    '[POLICY] Strict Non-Crypto Operational Domain enforced',
    '[STATUS] Tribe Principals staged as UNASSIGNED · NOT CONNECTED',
  ]);

  const handleSendCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = consoleInput.trim();
    if (!cmd) return;
    setConsoleHistory((prev) => [
      `> ${cmd}`,
      `[DEMO] Logged "${cmd}" locally only — no AI backend, nothing executed.`,
      ...prev.slice(0, 8),
    ]);
    setConsoleInput('');
  };

  return {
    taskMsg,
    setTaskMsg,
    harvestAssignments,
    setHarvestAssignments,
    harvestRecords,
    setHarvestRecords,
    harvestAuto,
    setHarvestAutoState,
    harvestBusy,
    setHarvestBusy,
    harvestCurrentId,
    setHarvestCurrentId,
    harvestMsg,
    setHarvestMsg,
    lastHarvestAt,
    setLastHarvestAt,
    nextHarvestAt,
    setNextHarvestAt,
    harvestBusyRef,
    newPrincipal,
    setNewPrincipal,
    newSource,
    setNewSource,
    newUrl,
    setNewUrl,
    newKind,
    setNewKind,
    harvestFormMsg,
    setHarvestFormMsg,
    runHarvestNow,
    setHarvestAuto,
    evidenceText,
    setEvidenceText,
    principalName,
    doTransition,
    loopCandidates,
    loopDesk,
    loopRuns,
    loopOpenTasks,
    loopDryRuns,
    buildQueue,
    setBuildQueue,
    buildSpecBusy,
    setBuildSpecBusy,
    buildSpecMsg,
    setBuildSpecMsg,
    buildMsg,
    setBuildMsg,
    newBuildTitle,
    setNewBuildTitle,
    newBuildKind,
    setNewBuildKind,
    newBuildPrincipal,
    setNewBuildPrincipal,
    newBuildSpec,
    setNewBuildSpec,
    evItemId,
    setEvItemId,
    evChecked,
    setEvChecked,
    evFinding,
    setEvFinding,
    evSource,
    setEvSource,
    buildSummary,
    doBuildSpecRun,
    createBuildTaskFor,
    setBuilderRoleFor,
    markBuildItem,
    addEvidenceTo,
    addNewBuildItem,
    browserSession,
    setBrowserSession,
    browserLog,
    setBrowserLog,
    browserMsg,
    setBrowserMsg,
    browserItemId,
    setBrowserItemId,
    browserActionKind,
    setBrowserActionKind,
    browserCustomUrl,
    setBrowserCustomUrl,
    browserSummary,
    openGithubSignIn,
    confirmBrowserSignIn,
    endBrowserSession,
    toggleBrowserApproval,
    doBrowserAction,
    takeovers,
    setTakeovers,
    takeOverTask,
    takeOverHarvest,
    consoleHistory,
    setConsoleHistory,
    handleSendCommand,
  };
}

export type BotOpsStateB = ReturnType<typeof useBotOpsStateB>;
