/* Bot Presence v4 board (Track 3, 2026-12-13): measured
 * presence for STAR (he/him, Daniel's portrait) + canonical 12
 * Tribe + 7 approved Angels, the conversational turn queue
 * over recorded lines, presence-aware lane picks, and the AGI
 * unlock board. Server presence is claimed only from a fresh
 * measured bots.serverStatus read; page presence only while
 * this page is open; standby is PLANNED, never dressed up.
 * Photoreal Phase 2 PLANNED. Voice mimic consent-only for
 * Daniel's own voice; cloning others NOT_CONNECTED. Execution
 * NOT_CONNECTED for every bot — prepare, Daniel signs. */
import React, { useEffect, useMemo, useState } from 'react';
import {
  AGI_UNLOCK_BOARD, composeTurn, derivePresence, presenceCounts,
  presenceHonestyViolations, recommendForLane, recordTurn, turnQueue,
  type PresenceState, type RecordedLine, type TurnSeat,
} from '../bot-presence-v4';
import { loadConversationalPrefs } from '../conversational-v3';
import { loadAssignments } from '../principal-assignments';
import { fetchServerBotStatus, type ServerBotStatus } from '../server-bot-runtime';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { APPROVED_ANGELS } from '../principal-registry';
import { AngelFigure, StarFigure, TribeFigure } from './BotEmbodiment';

const STATE_STYLE: Record<PresenceState, string> = {
  LIVE: 'bg-[#00B7FF]/20 text-[#00B7FF] border-[#00B7FF]/60',
  PAGE_OPEN: 'bg-[#00B7FF]/15 text-[#00B7FF] border-[#00B7FF]/50',
  SERVER_TICK: 'bg-[#8B5CFF]/20 text-[#c4a8ff] border-[#8B5CFF]/60',
  PLANNED: 'bg-[#FFB020]/10 text-[#FFB020] border-[#FFB020]/50',
  NOT_CONNECTED: 'bg-zinc-700/30 text-zinc-400 border-zinc-600/50',
};
const LANES = ['Research', 'DEX Practice', 'Risk', 'Security / Alerts', 'Knowledge / Lessons'];

export const BotPresenceBoard: React.FC = () => {
  const [serverStatus, setServerStatus] = useState<ServerBotStatus | null>(null);
  const [measured, setMeasured] = useState(false);
  const [lane, setLane] = useState(LANES[0]);
  const [seats, setSeats] = useState<TurnSeat[]>(() => {
    const levels = loadConversationalPrefs().levels;
    const mk = (id: string, name: string, i: number): TurnSeat => ({
      id, name, rank: i, joinedAt: i, handRaisedAt: null, turnsTaken: 0,
      urgentAlert: false,
      level: levels[name] ?? (name === 'STAR' ? 'lead' : 'active'),
    });
    return [mk('star', 'STAR', 0),
      ...TRIBE_PRINCIPALS.map((p, i) => mk(p.id, p.displayName, i + 1))];
  });
  const [lastTurn, setLastTurn] = useState<string>('');

  useEffect(() => {
    let alive = true;
    fetchServerBotStatus().then((s) => { if (alive) { setServerStatus(s); setMeasured(true); } });
    return () => { alive = false; };
  }, []);

  const assignments = useMemo(() => loadAssignments(), []);
  const presence = useMemo(() => derivePresence({
    pageOpen: true, runningBotIds: [], speakingBotId: null,
    joinedBotIds: seats.map((s) => s.id),
    server: {
      state: measured ? serverStatus?.state ?? null : null,
      tickCount: serverStatus?.tickCount ?? null,
      lastRunAt: serverStatus?.lastRunAt ?? null,
      latestPrincipals: serverStatus?.latest?.tasks.map((t) => t.principal) ?? [],
    },
  }), [measured, serverStatus, seats]);
  const counts = presenceCounts(presence);
  const violations = presenceHonestyViolations();

  /* Recorded lines only: each seat's recorded assignment, or
   * STAR's supervisor line. No assignment recorded = no line,
   * and composeTurn honestly returns null for that speaker. */
  const lines: RecordedLine[] = useMemo(() => {
    const at = new Date().toISOString();
    const out: RecordedLine[] = [{
      botId: 'star', at, source: 'recorded supervisor role',
      text: 'STAR supervises the floor — assignments below are recorded state, execution stays DISABLED.',
    }];
    for (const p of TRIBE_PRINCIPALS) {
      const a = assignments[p.id];
      if (a?.currentRole || a?.currentTask) out.push({
        botId: p.id, at, source: 'recorded assignment',
        text: `${p.displayName} assignment: ${a.currentRole ?? 'no role'}${a.currentTask ? ` · task: ${a.currentTask}` : ''}. Identity permanent — the role is an assignment only.`,
      });
    }
    return out;
  }, [assignments]);

  const queue = turnQueue(seats);
  const nextTurn = composeTurn(seats, lines);
  const picks = recommendForLane({
    lane, presence, openTasks: {},
    assignments: Object.fromEntries(TRIBE_PRINCIPALS.map((p) =>
      [p.id, assignments[p.id]?.currentRole ?? null])),
  }).slice(0, 5);

  const toggleHand = (id: string) => setSeats((prev) => prev.map((s) =>
    s.id === id ? { ...s, handRaisedAt: s.handRaisedAt === null ? Date.now() : null } : s));
  const takeTurn = () => {
    if (!nextTurn) { setLastTurn('No recorded line for the next speaker — nothing invented. Record an assignment or line first.'); return; }
    setLastTurn(`${nextTurn.name}: ${nextTurn.text} (source: ${nextTurn.source})`);
    setSeats((prev) => recordTurn(prev, nextTurn.botId));
  };

  return (
    <div className="space-y-4 rounded-xl border border-[#00B7FF]/40 bg-[#101010] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">
          BOT PRESENCE V4 — WHO IS HERE, MEASURED · TURN QUEUE · AGI UNLOCK BOARD
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          SERVER: {!measured ? 'MEASURING…' : `${serverStatus?.state ?? 'UNKNOWN'} · TICKS ${serverStatus?.tickCount ?? 'UNKNOWN'}`}
        </span>
        {(Object.keys(counts) as PresenceState[]).map((s) => (
          <span key={s} className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${STATE_STYLE[s]}`}>
            {s} {counts[s]}
          </span>
        ))}
        <span className="rounded border border-zinc-600/50 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
          EXECUTION: NOT_CONNECTED · PHOTOREAL PHASE 2: PLANNED
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        STAR is he/him, his face is Daniel's own portrait; he supervises and is never assigned.
        The canonical 12 Tribe principals keep permanent identity — role labels are assignments,
        never renames. Angels ({APPROVED_ANGELS.join(' · ')}) are a separate security
        registry, never Tribe members. Presence below is measured: LIVE only for work/speech in
        this page now, SERVER_TICK only from a fresh measured server read, PAGE_OPEN only while
        this page is open, otherwise PLANNED standby. Voice mimic is consent-only for Daniel's
        own voice — cloning other people stays NOT_CONNECTED.
        {violations.length > 0 && <span className="text-[#FF3B30]"> HONESTY VIOLATIONS: {violations.join(', ')}</span>}
      </p>

      {/* Presence roster 1 + 12 + 7 */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6" role="group" aria-label="Measured bot presence roster">
        {presence.map((p) => (
          <div key={p.id} title={p.evidence}
            className="rounded-xl border border-white/10 bg-[#151515] p-2 text-center">
            {p.kind === 'STAR' ? <StarFigure size={64} />
              : p.kind === 'ANGEL' ? <AngelFigure angelId={p.id} size={58} />
              : <TribeFigure principalId={p.id} size={60} />}
            <span className="block font-mono text-[10px] font-bold text-white">{p.name}</span>
            <span className="block font-mono text-[10px] text-[#B8B8B8]">
              {p.kind === 'STAR' ? 'he/him · Daniel’s portrait · supervisor'
                : p.kind === 'ANGEL' ? 'Angel · separate registry'
                : assignments[p.id]?.currentRole ? `assignment: ${assignments[p.id]?.currentRole}` : 'UNASSIGNED'}
            </span>
            <span className={`mt-1 inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${STATE_STYLE[p.state]}`}>
              {p.state} · {p.label}
            </span>
          </div>
        ))}
      </div>

      {/* Conversational turn queue */}
      <div className="rounded-xl border border-[#8B5CFF]/40 bg-[#050505]/85 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-widest text-white">
            CONVERSATIONAL TURN QUEUE — RECORDED LINES ONLY, NOTHING INVENTED
          </span>
          <button type="button" onClick={takeTurn}
            className="rounded border border-[#8B5CFF]/60 px-2 py-0.5 font-mono text-[10px] text-[#c4a8ff]">
            TAKE NEXT TURN
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            ORDER: URGENT CONFIRMED ALERT → RAISED HANDS → LEAD → FEWEST TURNS. OBSERVER/MUTED NEVER SPEAK.
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {queue.map((s, i) => (
            <button key={s.id} type="button" onClick={() => toggleHand(s.id)}
              title="Toggle hand raise"
              className={`rounded border px-2 py-1 font-mono text-[9px] ${s.handRaisedAt !== null ? 'border-[#FFB020]/70 text-[#FFB020]' : 'border-white/15 text-[#B8B8B8]'}`}>
              {i + 1}. {s.name} · {s.level.toUpperCase()} · TURNS {s.turnsTaken}
              {s.handRaisedAt !== null ? ' · HAND UP' : ''}
            </button>
          ))}
        </div>
        <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#d7f3ff]">
          {lastTurn || (nextTurn
            ? `NEXT: ${nextTurn.name} — “${nextTurn.text}” (source: ${nextTurn.source})`
            : 'NEXT SPEAKER HAS NO RECORDED LINE — the queue waits; no response is fabricated.')}
        </p>
      </div>

      {/* Presence-aware lane picks */}
      <div className="rounded-xl border border-white/10 bg-[#151515] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] font-bold tracking-widest text-white">
            WORKBENCH PICKS BY MEASURED PRESENCE
          </span>
          <select value={lane} onChange={(e) => setLane(e.target.value)} aria-label="Workbench lane"
            className="rounded border border-white/20 bg-[#050505] px-2 py-0.5 font-mono text-[10px] text-white">
            {LANES.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            STAR SUPERVISES (NEVER PICKED) · ANGELS SECURITY ONLY · STANDBY NEVER DRESSED AS AVAILABLE
          </span>
        </div>
        <ul className="mt-2 space-y-1">
          {picks.map((pick) => (
            <li key={pick.botId} className="font-mono text-[10px] text-[#B8B8B8]">
              <span className="font-bold text-white">{pick.name}</span>
              {` · ${pick.availability} · assignment: ${pick.assignment} · ${pick.reason}`}
            </li>
          ))}
        </ul>
      </div>

      {/* AGI unlock board */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr>
              {['AGI CAPABILITY', 'STATE', 'UNLOCK CONDITION', 'OWNER GATE', 'EVIDENCE REQUIRED'].map((h) => (
                <th key={h} className="border-b border-white/15 p-2 font-mono text-[9px] text-[#B8B8B8]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AGI_UNLOCK_BOARD.map((row) => (
              <tr key={row.id}>
                <td className="border-b border-white/10 p-2 text-[10px] font-bold text-white">{row.capability}</td>
                <td className="border-b border-white/10 p-2">
                  <span className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${STATE_STYLE[row.state]}`}>
                    {row.state}
                  </span>
                </td>
                <td className="border-b border-white/10 p-2 text-[10px] leading-snug text-[#B8B8B8]">{row.unlock}</td>
                <td className="border-b border-white/10 p-2 text-[10px] leading-snug text-[#B8B8B8]">{row.ownerGate}</td>
                <td className="border-b border-white/10 p-2 text-[10px] leading-snug text-[#B8B8B8]">{row.evidenceRequired}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
