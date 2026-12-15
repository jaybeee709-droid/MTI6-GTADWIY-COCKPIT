/**
 * AGI Operating Model panel (Daniel, 2026-12-13) — the chain
 * Daniel -> STAR -> 12 Tribe -> specialists (assignments only)
 * -> recorded workers -> World Engine, STAR's gatekeeper held
 * findings, communication mode derived from conversational-v3
 * (one setting store), and persistent assignments whose ACTIVE
 * state requires real machinery evidence in hand.
 *
 * Everything shown is derived from records: worker tasks, the
 * server-tick status record, Bot Memory. No record, no claim —
 * NO_FINDINGS / PLANNED / NOT_CONNECTED / UNKNOWN say so plainly.
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  AGI_CHAIN,
  COMMUNICATION_MODES,
  STAR_PROFILE,
  agiStarLine,
  applyCommunicationMode,
  deriveAssignmentState,
  deriveCommunicationMode,
  heldFindingsQueue,
  loadAgiAssignments,
  principalWorkLine,
  speakingOrder,
  storedHistorySummary,
  type CommunicationMode,
} from '../agi-operating-model';
import { loadConversationalPrefs, saveConversationalPrefs } from '../conversational-v3';
import { loadTasks } from '../worker-tasks';
import { loadMemories } from '../bot-memory';
import { fetchServerBotStatus, type ServerBotStatus } from '../server-bot-runtime';
import { TRIBE_PRINCIPALS } from '../worlds-data';

export function AgiOperatingModelPanel() {
  const [prefs, setPrefs] = useState(() => loadConversationalPrefs());
  const [summoned, setSummoned] = useState(false);
  const [serverStatus, setServerStatus] = useState<ServerBotStatus | null>(null);
  const [assignments] = useState(() => loadAgiAssignments());
  const tasks = useMemo(() => loadTasks(), []);
  const memories = useMemo(() => loadMemories(), []);

  useEffect(() => {
    let live = true;
    fetchServerBotStatus().then((s) => { if (live) setServerStatus(s); });
    return () => { live = false; };
  }, []);

  const mode = deriveCommunicationMode(prefs.levels);
  const queue = heldFindingsQueue(tasks, serverStatus?.latest ?? null, { summoned });
  /* rpc.federation health is not probed by this panel, so it
   * stays UNMEASURED (null = UNKNOWN, never zero, never live). */
  const evidence = { serverStatus, rpcLive: null };
  const history = storedHistorySummary(memories, assignments);

  const applyMode = (next: CommunicationMode) => {
    const selected = TRIBE_PRINCIPALS.map((p) => p.displayName)
      .filter((n) => prefs.levels[n] === 'active');
    const updated = applyCommunicationMode(prefs, next,
      selected.length > 0 ? selected : TRIBE_PRINCIPALS.slice(0, 3).map((p) => p.displayName));
    saveConversationalPrefs(updated);
    setPrefs(updated);
  };

  return (
    <div className="rounded-lg border border-[#2a2a3a] bg-[#0b0b12] p-4">
      <div className="mb-1 text-sm font-bold tracking-wide text-white">
        AGI OPERATING MODEL — DANIEL → STAR → TRIBE → SPECIALISTS → WORKERS → WORLD ENGINE
      </div>
      <p className="mb-3 text-xs leading-relaxed text-zinc-400">
        {agiStarLine(assignments, evidence, queue, mode)}
      </p>

      <div className="mb-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {AGI_CHAIN.map((tier) => (
          <div key={tier.id} className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
            <div className="text-xs font-bold tracking-wide text-[#8B5CFF]">{tier.label}</div>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">{tier.members.join(' · ')}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{tier.note}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
        <div className="text-xs font-bold tracking-wide text-white">
          STAR — {STAR_PROFILE.titles.join(' · ')} ({STAR_PROFILE.pronouns})
        </div>
        <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-zinc-400">
          {STAR_PROFILE.gatekeeperDuties.map((d) => <li key={d}>{d}</li>)}
        </ul>
        <p className="mt-2 text-xs leading-relaxed text-zinc-200">{queue.starLine}</p>
        {queue.state !== 'NO_FINDINGS' && (
          <button
            type="button"
            onClick={() => setSummoned((s) => !s)}
            className="mt-2 rounded bg-[#8B5CFF]/20 px-2 py-1 text-[11px] font-bold tracking-wide text-[#8B5CFF]"
          >
            {summoned ? 'HOLD FINDINGS AGAIN' : 'SUMMON FINDINGS'}
          </button>
        )}
        {queue.state === 'REPORTED' && (
          <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-zinc-300">
            {queue.findings.map((f) => (
              <li key={f.id}>
                <span className="font-bold text-white">{f.principal}</span> — {f.title}: {f.evidence}
                <span className="text-zinc-400"> ({f.source}{f.at ? `, ${f.at}` : ''})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mb-3 rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
        <div className="text-xs font-bold tracking-wide text-white">
          COMMUNICATION MODE: {mode} — derived from conversational-v3 levels (one setting store, no competing setting)
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {COMMUNICATION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              title={m.note}
              onClick={() => applyMode(m.id)}
              className={`rounded px-2 py-1 text-[11px] font-bold tracking-wide ${
                mode === m.id ? 'bg-[#8B5CFF] text-[#050505]' : 'bg-[#8B5CFF]/15 text-[#8B5CFF]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-zinc-400">
          {COMMUNICATION_MODES.find((m) => m.id === mode)?.note} Speaking order (conversational-v3
          priority): {speakingOrder(prefs.levels).join(' → ') || 'nobody — observer/muted never speak'}.
        </p>
      </div>

      <div className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
        <div className="text-xs font-bold tracking-wide text-white">
          PERSISTENT ASSIGNMENTS — ACTIVE ONLY ON REAL MACHINERY WITH EVIDENCE IN HAND
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{history.line}</p>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {assignments.map((a) => {
            const name = TRIBE_PRINCIPALS.find((p) => p.id === a.principalId)?.displayName ?? a.principalId;
            const derived = deriveAssignmentState(a, evidence);
            return (
              <div key={a.id} className="rounded border border-[#2a2a3a] bg-[#0b0b12] p-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-white">{name}</span>
                  <span className="rounded bg-[#8B5CFF]/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-[#8B5CFF]">
                    {derived.state}
                  </span>
                  <span className="text-[10px] tracking-wide text-zinc-400">
                    ROLE: {a.roleLabel ?? 'UNASSIGNED'} · PRIORITY: {a.priority} · {a.machinery}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-300">{a.objective}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  Frequency: {a.frequency}. Dependencies: {a.dependencies.join('; ') || 'none recorded'}.
                  Knowledge refs: {a.knowledgeRefs.length > 0 ? a.knowledgeRefs.join(', ') : 'none recorded'}.
                  Queue: {a.queue.length > 0 ? a.queue.join(', ') : 'empty'}.
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{derived.reason}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                  {principalWorkLine(name, tasks, serverStatus?.latest ?? null)}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-zinc-400">
          Angels stay in their separate registry — never Tribe members, never in this chain.
          Execution DISABLED; IndexedDB unchanged (v3); UNKNOWN is never zero; priority is
          qualitative — no 0–100 score anywhere.
        </p>
      </div>
    </div>
  );
}
