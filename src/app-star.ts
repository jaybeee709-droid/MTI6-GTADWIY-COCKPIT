// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { fetchStarStatus, recordLocalReply, starChat, StarError } from './star-client';
import { answerGpsQuery } from './gps/star-queries';
import { reportWrongAnswer } from './instant-lessons';
import { parseCryptoRoute, storePendingRoute } from './crypto-routing';

// Lane 30 (2026-12-15) lazy perf: the STAR send path's heavy
// modules (star-context snapshot, local brain, worker runtime,
// task/mission/role chat flows) statically pulled the 2,784-record
// encyclopedia index into the precached entry via knowledge-layer.
// They are only needed when the owner actually sends a message, so
// they load as a lazy world-* chunk on first send (runtime-cached
// after first visit, like the worlds). Behaviour is unchanged:
// same order, same replies, same records — only the load timing
// moves. If the chunk cannot load (offline, never visited), STAR
// says so honestly instead of answering from nothing.
async function loadStarSendModules() {
  const [context, local, runtime, tasks, starTasks, starMissions, starRegistry, assignments, missions] =
    await Promise.all([
      import('./star-context'),
      import('./star-local'),
      import('./worker-runtime'),
      import('./worker-tasks'),
      import('./star-tasks'),
      import('./star-missions'),
      import('./star-registry'),
      import('./principal-assignments'),
      import('./missions'),
    ]);
  return {
    buildStarSystemPrompt: context.buildStarSystemPrompt,
    answerLocally: local.answerLocally,
    executorById: runtime.executorById,
    runAdHocTask: runtime.runAdHocTask,
    runtimeCommandFor: runtime.runtimeCommandFor,
    loadTasks: tasks.loadTasks,
    clearPendingProposal: starTasks.clearPendingProposal,
    confirmPendingProposal: starTasks.confirmPendingProposal,
    createTaskFromChat: starTasks.createTaskFromChat,
    getPendingProposal: starTasks.getPendingProposal,
    isChatConfirmation: starTasks.isChatConfirmation,
    isChatDecline: starTasks.isChatDecline,
    parseChatTaskRequest: starTasks.parseChatTaskRequest,
    principalDisplayName: starTasks.principalDisplayName,
    proposeTaskFromChat: starTasks.proposeTaskFromChat,
    clearPendingMissionProposal: starMissions.clearPendingMissionProposal,
    confirmPendingMissionProposal: starMissions.confirmPendingMissionProposal,
    createMissionFromChat: starMissions.createMissionFromChat,
    filterProposalRefs: starMissions.filterProposalRefs,
    getPendingMissionProposal: starMissions.getPendingMissionProposal,
    parseChatMissionRequest: starMissions.parseChatMissionRequest,
    proposeMissionFromChat: starMissions.proposeMissionFromChat,
    applyRoleChangeFromChat: starRegistry.applyRoleChangeFromChat,
    clearPendingRoleChange: starRegistry.clearPendingRoleChange,
    confirmPendingRoleChange: starRegistry.confirmPendingRoleChange,
    getPendingRoleChange: starRegistry.getPendingRoleChange,
    parseChatRoleRequest: starRegistry.parseChatRoleRequest,
    proposeRoleChangeFromChat: starRegistry.proposeRoleChangeFromChat,
    loadAssignments: assignments.loadAssignments,
    loadMissionAssignments: missions.loadMissionAssignments,
    loadMissions: missions.loadMissions,
  };
}

export function useStarChat(args: {
  setStarOrbOpen: Dispatch<SetStateAction<boolean>>;
  onCryptoRoute?: () => void;
}) {
  const { setStarOrbOpen, onCryptoRoute } = args;
  // v224 — World Conversation Mode, first step: a place on the
  // globe asks STAR about itself. The orb opens with the question
  // prefilled; Daniel sends it.
  useEffect(() => {
    const onAskStar = (e: Event) => {
      const detail = (e as CustomEvent<{ text?: string }>).detail;
      if (!detail?.text) return;
      setStarInput(detail.text);
      setStarOrbOpen(true);
    };
    window.addEventListener('mti6:ask-star', onAskStar);
    return () => window.removeEventListener('mti6:ask-star', onAskStar);
  }, []);

  // STAR brain (2026-11-23): the panel is a real chat when the
  // gateway reports a configured provider key; until then every
  // answer is a labelled demo reply. starConfigured starts null
  // (checking) and resolves from gateway.status on mount.
  const [starConfigured, setStarConfigured] = useState<boolean | null>(null);
  const [starModel, setStarModel] = useState<string | null>(null);
  const [starThread, setStarThread] = useState<
    { role: 'user' | 'assistant'; content: string; kind: 'chat' | 'demo' | 'error' }[]
  >([]);
  const [starInput, setStarInput] = useState<string>('');
  const [starBusy, setStarBusy] = useState<boolean>(false);
  // v247 direction #8/#9 — STAR response time (measured provider +
  // round-trip ms, never invented) and wrong-answer feedback (the
  // owner flags a wrong answer with the correction; an instant
  // lesson + owner alert are recorded at once).
  const [starLastReply, setStarLastReply] = useState<{ provider: string; ms: number } | null>(null);
  const [starFeedbackFor, setStarFeedbackFor] = useState<number | null>(null);
  const [starCorrection, setStarCorrection] = useState('');

  // v247 direction #9 — the owner corrects a wrong STAR answer:
  // the question is the nearest user message before it, the
  // correction is what he typed. Records an instant WRONG_ANSWER
  // lesson (ACTIVE for STAR's next answer) + an owner alert.
  const submitStarCorrection = (index: number) => {
    const answer = starThread[index];
    if (!answer || answer.role !== 'assistant') return;
    const question =
      [...starThread.slice(0, index)].reverse().find((m) => m.role === 'user')?.content ?? '';
    const lesson = reportWrongAnswer(question, answer.content, starCorrection);
    setStarFeedbackFor(null);
    setStarCorrection('');
    setStarThread((prev) => [
      ...prev,
      {
        role: 'assistant',
        content: lesson
          ? `Noted — lesson recorded at once: "${lesson.title}". It is ACTIVE for my very next answer, and an owner alert was raised with it.`
          : 'I could not record that correction — the question, my answer, or the correction was missing. Nothing was recorded.',
        kind: 'demo',
      },
    ]);
  };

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

  const sendStar = async (raw: string) => {
    const text = raw.trim();
    if (!text || starBusy) return;
    const userMsg = { role: 'user' as const, content: text, kind: 'chat' as const };
    const threadWithUser = [...starThread, userMsg];
    setStarThread(threadWithUser);
    setStarInput('');
    // GPS Phase 1 — read-only location queries over existing
    // records (INFORMATIONAL + READ_ONLY only; TRANSACTIONAL is
    // never granted). Runs before either brain, so it works in
    // both STAR modes. A matched question is answered from the
    // platform's own records; anything else falls through to the
    // runtime commands, task creation, and the brains below.
    // Package 2 — STAR crypto routing: "show derivatives /
    // open staking / go to yield" opens the correct category /
    // workspace panel on the Globe overlay. Navigation only;
    // nothing is executed, signed, or sent.
    const cryptoRoute = parseCryptoRoute(text);
    if (cryptoRoute) {
      storePendingRoute(cryptoRoute);
      onCryptoRoute?.();
      setStarThread([
        ...threadWithUser,
        { role: 'assistant', content: cryptoRoute.reply, kind: 'chat' },
      ]);
      return;
    }
    const gpsAnswer = answerGpsQuery(text);
    if (gpsAnswer) {
      setStarThread([
        ...threadWithUser,
        { role: 'assistant', content: gpsAnswer, kind: 'demo' },
      ]);
      return;
    }
    // Lane 30: heavy send modules load here, after the light
    // crypto-route/GPS fast paths above.
    let heavy: Awaited<ReturnType<typeof loadStarSendModules>>;
    try {
      heavy = await loadStarSendModules();
    } catch {
      setStarThread([
        ...threadWithUser,
        {
          role: 'assistant',
          content:
            'My deeper records are not loaded on this device yet and could not be fetched (offline?). Nothing was acted on — reconnect and send again.',
          kind: 'error',
        },
      ]);
      return;
    }
    const {
      buildStarSystemPrompt, answerLocally, executorById, runAdHocTask, runtimeCommandFor,
      loadTasks, clearPendingProposal, confirmPendingProposal, createTaskFromChat,
      getPendingProposal, isChatConfirmation, isChatDecline, parseChatTaskRequest,
      principalDisplayName, proposeTaskFromChat, clearPendingMissionProposal,
      confirmPendingMissionProposal, createMissionFromChat, filterProposalRefs,
      getPendingMissionProposal, parseChatMissionRequest, proposeMissionFromChat,
      applyRoleChangeFromChat, clearPendingRoleChange, confirmPendingRoleChange,
      getPendingRoleChange, parseChatRoleRequest, proposeRoleChangeFromChat,
      loadAssignments, loadMissionAssignments, loadMissions,
    } = heavy;
    // Worker-runtime commands (v172): "run a price check" and
    // its kin execute locally through the runtime — a real task
    // is recorded in Bot Operations, run, and completed with
    // its own evidence, whichever STAR mode is active.
    const cmd = runtimeCommandFor(text);
    if (cmd) {
      const label = executorById(cmd)?.label ?? cmd;
      setStarBusy(true);
      runAdHocTask(cmd, `STAR command — ${label}`)
        .then((rec) => {
          setStarThread((prev) => [
            ...prev,
            {
              role: 'assistant',
              content:
                rec.outcome === 'COMPLETE'
                  ? `Done — I ran ${label} through the worker runtime. ${rec.evidence} The run is recorded in Bot Operations, and it wrote its Bot Memory record.`
                  : `The ${label} run failed: ${rec.evidence} The failure is recorded on its task in Bot Operations. Nothing else was acted on.`,
              kind: 'chat',
            },
          ]);
        })
        .catch(() => {
          setStarThread((prev) => [
            ...prev,
            { role: 'assistant', content: 'The runtime run could not start. Nothing was acted on.', kind: 'error' },
          ]);
        })
        .finally(() => setStarBusy(false));
      return;
    }
    // Tribe Registry — STAR role changes from chat. Runs BEFORE
    // the task flow: "assign JUDAH to Research" matches the task
    // parser's `assign <principal> to` pattern and would be
    // swallowed by it — the role parser is narrower (the role
    // word must be the last content word or followed only by
    // "role" or a "for ..." reason), so it runs first and only
    // claims messages that are really role requests. Same
    // discipline as the task/mission flows: a role is changed
    // ONLY from the owner's explicit words (a direct request, or
    // "yes" confirming a proposal STAR just made) — never
    // unprompted, never from STAR's own initiative, and a bare
    // "yes" with no pending proposal changes nothing. The change
    // is applied with by: 'star' (Registry D7 — the true actor).
    const pendingRole = getPendingRoleChange();
    if (pendingRole) {
      if (isChatConfirmation(text)) {
        const res = confirmPendingRoleChange(loadAssignments());
        setStarThread([
          ...threadWithUser,
          {
            role: 'assistant',
            content: res?.applied
              ? `Done — ${principalDisplayName(pendingRole.principal)} now carries the ${pendingRole.role} role. The change is recorded in the Tribe Registry in Bot Operations. Nothing has been executed.`
              : res?.duplicate
                ? `${principalDisplayName(pendingRole.principal)} already carries the ${pendingRole.role} role. I didn't change anything.`
                : `I could not change that role — ${res?.error ?? 'the role was not assignable.'} Nothing was recorded.`,
            kind: 'chat',
          },
        ]);
        return;
      }
      if (isChatDecline(text)) {
        clearPendingRoleChange();
        setStarThread([
          ...threadWithUser,
          { role: 'assistant', content: 'Understood — I won\'t change that role. Nothing was recorded.', kind: 'chat' },
        ]);
        return;
      }
      // Any other message is a change of topic: the proposal lapses.
      // At most one proposal (role, task, or mission) is pending at a time.
      clearPendingRoleChange();
      clearPendingProposal();
      clearPendingMissionProposal();
    }
    const chatRole = parseChatRoleRequest(text);
    if (chatRole) {
      if (chatRole.proposal) {
        clearPendingProposal();
        clearPendingMissionProposal();
        proposeRoleChangeFromChat(chatRole, text);
        setStarThread([
          ...threadWithUser,
          {
            role: 'assistant',
            content: `Here's the role change I'd make: ${principalDisplayName(chatRole.principal)} → ${chatRole.role}. Say "yes" to apply it, or "no" to drop it. Nothing is recorded until you confirm.`,
            kind: 'chat',
          },
        ]);
        return;
      }
      clearPendingProposal();
      clearPendingMissionProposal();
      const res = applyRoleChangeFromChat(loadAssignments(), {
        principal: chatRole.principal,
        role: chatRole.role,
        ownerMessage: text,
      });
      setStarThread([
        ...threadWithUser,
        {
          role: 'assistant',
          content: res.applied
            ? `Done — ${principalDisplayName(chatRole.principal)} now carries the ${chatRole.role} role. The change is recorded in the Tribe Registry in Bot Operations. Nothing has been executed.`
            : res.duplicate
              ? `${principalDisplayName(chatRole.principal)} already carries the ${chatRole.role} role. I didn't change anything.`
              : `I could not change that role — ${res.error ?? 'the role was not assignable.'} Nothing was recorded.`,
          kind: 'chat',
        },
      ]);
      return;
    }
    // v251 (F4) — STAR task creation from chat. Runs after the
    // runtime-command check and before either brain, so it works
    // in both STAR modes. A task is created ONLY from the owner's
    // explicit words here (a direct request, or "yes" confirming
    // a proposal STAR just made) — never unprompted, never from
    // STAR's own initiative, and a bare "yes" with no pending
    // proposal creates nothing.
    const pending = getPendingProposal();
    if (pending) {
      if (isChatConfirmation(text)) {
        const res = confirmPendingProposal(loadTasks());
        setStarThread([
          ...threadWithUser,
          {
            role: 'assistant',
            content: res?.created
              ? `Created — "${res.task?.title}" is now an UNASSIGNED task in Bot Operations (${res.task?.role} · ${principalDisplayName(res.task?.principal ?? null)}). Approval is still required before anything runs; nothing has been executed.`
              : res?.duplicate
                ? `That task already exists in Bot Operations — "${res.task?.title}" (${res.task?.state}). I didn't create a second one.`
                : 'I could not create that task — the title was missing. Nothing was recorded.',
            kind: 'chat',
          },
        ]);
        return;
      }
      if (isChatDecline(text)) {
        clearPendingProposal();
        setStarThread([
          ...threadWithUser,
          { role: 'assistant', content: 'Understood — I won\'t create that task. Nothing was recorded.', kind: 'chat' },
        ]);
        return;
      }
      // Any other message is a change of topic: the proposal lapses.
      // At most one proposal (role, task, or mission) is pending at a time.
      clearPendingProposal();
      clearPendingMissionProposal();
      clearPendingRoleChange();
    }
    const chatTask = parseChatTaskRequest(text);
    if (chatTask) {
      if (chatTask.proposal) {
        clearPendingMissionProposal();
        clearPendingRoleChange();
        proposeTaskFromChat(chatTask, text);
        setStarThread([
          ...threadWithUser,
          {
            role: 'assistant',
            content: `Here's the task I'd create: "${chatTask.title}" — ${chatTask.role} · ${principalDisplayName(chatTask.principal)}. Say "yes" to create it, or "no" to drop it. Nothing is recorded until you confirm.`,
            kind: 'chat',
          },
        ]);
        return;
      }
      clearPendingMissionProposal();
      clearPendingRoleChange();
      const res = createTaskFromChat(loadTasks(), {
        title: chatTask.title,
        role: chatTask.role,
        principal: chatTask.principal,
        ownerMessage: text,
      });
      setStarThread([
        ...threadWithUser,
        {
          role: 'assistant',
          content: res.created
            ? `Created — "${res.task?.title}" is now an UNASSIGNED task in Bot Operations (${res.task?.role} · ${principalDisplayName(res.task?.principal ?? null)}). Approval is still required before anything runs; nothing has been executed.`
            : res.duplicate
              ? `That task already exists in Bot Operations — "${res.task?.title}" (${res.task?.state}). I didn't create a second one.`
              : 'I could not create that task — the title was missing. Nothing was recorded.',
          kind: 'chat',
        },
      ]);
      return;
    }
    // WF-2 — STAR mission creation from chat. Runs after the task
    // flow and before either brain, so it works in both STAR modes.
    // Same discipline as the task flow: a mission is created ONLY
    // from the owner's explicit words (a direct request, or "yes"
    // confirming a proposal STAR just made) — never unprompted,
    // never from STAR's own initiative, and a bare "yes" with no
    // pending proposal creates nothing. A chat-created mission is
    // DRAFT with approval PENDING; the owner approves it in Bot
    // Operations before it can be queued.
    const pendingMission = getPendingMissionProposal();
    if (pendingMission) {
      if (isChatConfirmation(text)) {
        const res = confirmPendingMissionProposal(loadMissions(), loadMissionAssignments());
        setStarThread([
          ...threadWithUser,
          {
            role: 'assistant',
            content: res?.created
              ? `Created — "${res.mission?.title}" is now a DRAFT mission in Bot Operations (${principalDisplayName(res.mission?.principalId ?? null)}${res.mission?.role ? ` · ${res.mission.role}` : ''}).${res.refsOutcome ? ` ${res.refsOutcome}` : ''} It is PENDING your approval; approve it in Bot Operations before it can be queued. Nothing has been executed.`
              : res?.duplicate
                ? `That mission already exists in Bot Operations — "${res.mission?.title}" (${res.mission?.state}). I didn't create a second one.`
                : `I could not create that mission — ${res?.error ?? 'the title was missing.'} Nothing was recorded.`,
            kind: 'chat',
          },
        ]);
        return;
      }
      if (isChatDecline(text)) {
        clearPendingMissionProposal();
        setStarThread([
          ...threadWithUser,
          { role: 'assistant', content: 'Understood — I won\'t create that mission. Nothing was recorded.', kind: 'chat' },
        ]);
        return;
      }
      // Any other message is a change of topic: the proposal lapses.
      clearPendingMissionProposal();
      clearPendingRoleChange();
    }
    const chatMission = parseChatMissionRequest(text);
    if (chatMission) {
      if (chatMission.proposal) {
        clearPendingProposal();
        clearPendingRoleChange();
        proposeMissionFromChat(chatMission, text);
        // The proposal lists the refs with classifications;
        // STAR-proposed UNRESOLVED refs were dropped, never
        // stored (D-MR-3) — the owner is told so here.
        const proposalRefs = filterProposalRefs(chatMission.refs, chatMission.principal);
        const refsBlock =
          chatMission.refs.length > 0
            ? `\nRefs:\n${proposalRefs.lines.map((l) => `• ${l}`).join('\n')}${
                proposalRefs.dropped.length > 0
                  ? `\nDropped — names no record: ${proposalRefs.dropped.join(', ')}.`
                  : ''
              }`
            : '';
        const refsNoteBlock = chatMission.refsNote ? `\n${chatMission.refsNote}` : '';
        setStarThread([
          ...threadWithUser,
          {
            role: 'assistant',
            content: `Here's the mission I'd create: "${chatMission.title}" — ${chatMission.role} · ${principalDisplayName(chatMission.principal)}.${refsBlock}${refsNoteBlock} Say "yes" to create it, or "no" to drop it. Nothing is recorded until you confirm.`,
            kind: 'chat',
          },
        ]);
        return;
      }
      clearPendingProposal();
      clearPendingRoleChange();
      const res = createMissionFromChat(loadMissions(), loadMissionAssignments(), {
        title: chatMission.title,
        objective: chatMission.objective,
        role: chatMission.role,
        principal: chatMission.principal,
        ownerMessage: text,
        refs: chatMission.refs,
        refsNote: chatMission.refsNote,
        refsDuplicatesRemoved: chatMission.refsDuplicatesRemoved,
      });
      setStarThread([
        ...threadWithUser,
        {
          role: 'assistant',
          content: res.created
            ? `Created — "${res.mission?.title}" is now a DRAFT mission in Bot Operations (${principalDisplayName(res.mission?.principalId ?? null)}${res.mission?.role ? ` · ${res.mission.role}` : ''}).${res.refsOutcome ? ` ${res.refsOutcome}` : ''}${res.refsNote ? ` ${res.refsNote}` : ''} It is PENDING your approval; approve it in Bot Operations before it can be queued. Nothing has been executed.`
            : res.duplicate
              ? `That mission already exists in Bot Operations — "${res.mission?.title}" (${res.mission?.state}). I didn't create a second one.`
              : `I could not create that mission — ${res.error ?? 'the title was missing.'} Nothing was recorded.`,
          kind: 'chat',
        },
      ]);
      return;
    }
    if (starConfigured !== true) {
      // Local brain first (v146): deterministic answers from the
      // platform's own records, still labelled DEMO; the canned
      // reply remains the fallback for anything off-records.
      // v247 — the local brain is instant: measure it and record
      // the measured ms (never an invented figure).
      const localStart = typeof performance !== 'undefined' ? performance.now() : 0;
      const local = answerLocally(text);
      const localMs = localStart ? Math.max(0, Math.round(performance.now() - localStart)) : 0;
      const lastLocal = recordLocalReply(localMs);
      setStarLastReply({ provider: lastLocal.provider, ms: lastLocal.ms });
      setStarThread([
        ...threadWithUser,
        {
          role: 'assistant',
          content:
            local ??
            'Demo reply — no AI backend is configured on the server yet, and that is outside what my local brain can answer from the records. Once the provider key is added in Netlify (MTI6_STAR_API_KEY), I come fully online. Nothing was acted on; execution is disabled by design.',
          kind: 'demo',
        },
      ]);
      return;
    }
    setStarBusy(true);
    const history = threadWithUser
      .filter((m) => m.kind === 'chat')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));
    starChat(history, buildStarSystemPrompt()) // Lane C: context is labelled data, never system role
      .then(({ reply, model, provider, ms }) => {
        setStarModel(model);
        // v247 direction #8 — the measured provider + round-trip
        // ms for this reply (the proxy reports the provider; the
        // ms is measured around the gateway call).
        setStarLastReply({ provider, ms });
        setStarThread((prev) => [...prev, { role: 'assistant', content: reply, kind: 'chat' }]);
      })
      .catch((err) => {
        const code = err instanceof StarError ? err.code : 'UPSTREAM_ERROR';
        if (code === 'NOT_CONFIGURED') {
          setStarConfigured(false);
          setStarThread((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: `I could not answer (${code}). Nothing was acted on.`,
              kind: 'error',
            },
          ]);
          return;
        }
        // v242 — the live brain failed, STAR does not go silent:
        // answer from the platform's own records instead, labelled
        // DEMO, and say the live path failed (with the upstream
        // status when the gateway reports one). The key stays
        // configured — this is a provider failure, not a missing key.
        const upstream = err instanceof StarError && err.upstreamStatus ? `, upstream ${err.upstreamStatus}` : '';
        // v247 — the fallback local answer is measured the same
        // way as the configured local path (instant, measured ms).
        const localStart = typeof performance !== 'undefined' ? performance.now() : 0;
        const local = answerLocally(text);
        const localMs = localStart ? Math.max(0, Math.round(performance.now() - localStart)) : 0;
        const lastLocal = recordLocalReply(localMs);
        setStarLastReply({ provider: lastLocal.provider, ms: lastLocal.ms });
        setStarThread((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: local
              ? `Live brain unreachable (${code}${upstream}) — answering from the platform's own records instead: ${local}`
              : `Live brain unreachable (${code}${upstream}) — and that is outside what my local brain can answer from the records. Nothing was acted on.`,
            kind: local ? 'demo' : 'error',
          },
        ]);
      })
      .finally(() => setStarBusy(false));
  };

  return { starConfigured, starModel, starThread, starInput, setStarInput, starBusy, starLastReply, starFeedbackFor, setStarFeedbackFor, starCorrection, setStarCorrection, submitStarCorrection, sendStar };
}
