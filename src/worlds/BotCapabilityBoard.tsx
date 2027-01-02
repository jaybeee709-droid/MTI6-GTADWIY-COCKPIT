/* AGI capability board + embodied roster (2026-12-12, pkg 3).
 * Everything-a-bot-can-do matrix for STAR + the 12 Tribe
 * principals, honest states only (src/bot-embodiment.ts).
 * Server-bot status is MEASURED on mount via bots.serverStatus;
 * until that read lands (or if it fails) server cells stay
 * PAGE_OPEN/PLANNED — never dressed up. Lessons + job cards
 * come from the existing stores. Execution NOT_CONNECTED for
 * every bot: prepare → Daniel approves and signs. */
import React, { useEffect, useMemo, useState } from 'react';
import {
  CAPABILITY_DOMAINS, buildCapabilityMatrix, serverTickMeasured,
  type CapabilityState,
} from '../bot-embodiment';
import { loadAssignments } from '../principal-assignments';
import { loadLessons } from '../bot-lessons';
import { fetchServerBotStatus, type ServerBotStatus } from '../server-bot-runtime';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { AngelFigure, BotBodiesGallery, BotPresenter, StarFigure, TribeFigure, speakLines } from './BotEmbodiment';
import { APPROVED_ANGELS } from '../bot-presence-v4';
import { LiveDigitalHumansPanel } from './LiveDigitalHumansPanel';

const STATE_STYLE: Record<CapabilityState, string> = {
  LIVE: 'bg-[#00B7FF]/20 text-[#00B7FF] border-[#00B7FF]/60',
  PAGE_OPEN: 'bg-[#00B7FF]/15 text-[#00B7FF] border-[#00B7FF]/50',
  SERVER_TICK: 'bg-[#8B5CFF]/20 text-[#c4a8ff] border-[#8B5CFF]/60',
  PLANNED: 'bg-[#FFB020]/10 text-[#FFB020] border-[#FFB020]/50',
  NOT_CONNECTED: 'bg-zinc-700/30 text-zinc-400 border-zinc-600/50',
};

export const BotCapabilityBoard: React.FC = () => {
  const [serverStatus, setServerStatus] = useState<ServerBotStatus | null>(null);
  const [measured, setMeasured] = useState(false);
  const [presenter, setPresenter] = useState<string>('star');
  const [speaking, setSpeaking] = useState(false);
  const [speakNote, setSpeakNote] = useState('');

  useEffect(() => {
    let alive = true;
    fetchServerBotStatus().then((s) => { if (alive) { setServerStatus(s); setMeasured(true); } });
    return () => { alive = false; };
  }, []);

  const totalLessons = useMemo(() => loadLessons().length, []);
  const rows = useMemo(() => buildCapabilityMatrix({
    assignments: loadAssignments(), serverStatus,
  }), [serverStatus]);

  const sel = rows.find((r) => r.botId === presenter) ?? rows[0];
  const presentLines = [
    `${sel.name} — ${sel.assignment}.`,
    sel.job,
    `Research: ${sel.cells.Research.state}. DEX Practice: ${sel.cells['DEX Practice'].state}. APIs: ${sel.apis.length ? sel.apis.join(', ') : 'gateway providers'}.`,
    `Lessons in shared memory: ${totalLessons}. Execution: NOT_CONNECTED — I prepare, Daniel approves and signs.`,
  ];
  const figure = sel.kind === 'STAR'
    ? <StarFigure size={170} speaking={speaking} expression={speaking ? 'talking' : 'idle'} />
    : <TribeFigure principalId={sel.botId} size={160} speaking={speaking} expression={speaking ? 'talking' : 'idle'} />;

  return (
    <div className="space-y-4 rounded-xl border border-[#8B5CFF]/40 bg-[#101010] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">
          AGI CAPABILITY BOARD — EVERYTHING A BOT CAN DO, HONESTLY STATED
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          SERVER BOTS: {!measured ? 'MEASURING…' : serverStatus
            ? `${serverStatus.state} · TICKS ${serverStatus.tickCount ?? 'UNKNOWN'} · LAST ${serverStatus.lastRunAt?.slice(0, 16).replace('T', ' ') ?? 'NEVER'}`
            : 'UNKNOWN'}
        </span>
        <span className="rounded border border-zinc-600/50 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
          EXECUTION: NOT_CONNECTED FOR EVERY BOT
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          LESSONS IN SHARED MEMORY: {totalLessons}
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        LIVE = measured running now · PAGE_OPEN = runs in this page while open · SERVER_TICK =
        server runtime, claimed only when a measured bots.serverStatus read proves ticks
        ({serverTickMeasured(serverStatus) ? 'measured: ticks exist' : 'not measured running — no SERVER_TICK claimed'}) ·
        PLANNED = designed/built, not running · NOT_CONNECTED = not wired. No fake autonomy:
        bots research, practice, monitor, and prepare proposals — Daniel approves and signs.
      </p>

      {/* Embodied roster: STAR + 12 Tribe + 7 Angels (derived from registry) */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Embodied bot roster">
        <button type="button" onClick={() => setPresenter('star')}
          className={`shrink-0 rounded-xl border p-2 text-center ${presenter === 'star' ? 'border-[#8B5CFF] bg-[#8B5CFF]/15' : 'border-white/10 bg-[#151515]'}`}>
          <StarFigure size={74} />
          <span className="block font-mono text-[10px] font-bold text-white">STAR</span>
          <span className="block font-mono text-[10px] text-[#B8B8B8]">body with a face</span>
        </button>
        {TRIBE_PRINCIPALS.map((p) => (
          <button key={p.id} type="button" onClick={() => setPresenter(p.id)}
            className={`shrink-0 rounded-xl border p-2 text-center ${presenter === p.id ? 'border-[#00B7FF] bg-[#00B7FF]/10' : 'border-white/10 bg-[#151515]'}`}>
            <TribeFigure principalId={p.id} size={68} />
            <span className="block font-mono text-[10px] font-bold text-white">{p.displayName}</span>
            <span className="block font-mono text-[10px] text-[#B8B8B8]">
              {rows.find((r) => r.botId === p.id)?.assignment.replace('Role: ', '') ?? 'UNASSIGNED'}
            </span>
          </button>
        ))}
        {APPROVED_ANGELS.map((name) => `angel-${name.toLowerCase()}`).map((id) => (
          <div key={id} className="shrink-0 rounded-xl border border-white/10 bg-[#0b0b12] p-2 text-center">
            <AngelFigure angelId={id} size={62} />
            <span className="block font-mono text-[10px] font-bold text-white">{id.replace('angel-', '').toUpperCase()}</span>
            <span className="block font-mono text-[10px] text-[#B8B8B8]">Angel · separate registry</span>
          </div>
        ))}
      </div>

      <LiveDigitalHumansPanel />

      <BotBodiesGallery />

      <BotPresenter figure={figure} name={sel.name}
        title={`${sel.name} PRESENTS — CAPABILITY + ASSIGNMENT (RECORDED STATE)`}
        lines={presentLines} speaking={speaking}
        onSpeak={() => {
          const ok = speakLines(presentLines, setSpeaking);
          setSpeakNote(ok ? '' : 'No browser voice available here — text presentation only, no talking animation faked.');
        }} />
      {speakNote && <p className="font-mono text-[10px] text-[#FFB020]">{speakNote}</p>}

      {/* Matrix */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr>
              <th className="border-b border-white/15 p-2 font-mono text-[10px] text-[#B8B8B8]">BOT · ASSIGNMENT · JOB CARD</th>
              {CAPABILITY_DOMAINS.map((d) => (
                <th key={d} className="border-b border-white/15 p-2 font-mono text-[9px] text-[#B8B8B8]">{d.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.botId} className={r.botId === presenter ? 'bg-[#8B5CFF]/10' : undefined}>
                <td className="border-b border-white/10 p-2 align-top">
                  <button type="button" onClick={() => setPresenter(r.botId)}
                    className="font-mono text-[11px] font-bold text-white underline-offset-2 hover:underline">
                    {r.name}
                  </button>
                  <span className="block font-mono text-[9px] text-[#00B7FF]">{r.assignment}</span>
                  <span className="block max-w-[240px] text-[10px] leading-snug text-[#B8B8B8]">{r.job}</span>
                  <span className="block font-mono text-[9px] text-white/50">
                    APIs: {r.apis.length ? r.apis.join(', ') : 'gateway'}
                  </span>
                </td>
                {CAPABILITY_DOMAINS.map((d) => (
                  <td key={d} className="border-b border-white/10 p-1.5 align-top">
                    <span title={r.cells[d].note}
                      className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${STATE_STYLE[r.cells[d].state]}`}>
                      {r.cells[d].state}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        HOVER A STATE FOR ITS EVIDENCE NOTE. ASSIGNMENT IS A ROLE THE OWNER SETS — IDENTITY IS
        PERMANENT; A PLANNED CELL BECOMES PAGE_OPEN WHEN THE OWNER ASSIGNS THAT ROLE. ANGELS
        HOLD SECURITY/ALERT WORK IN THEIR SEPARATE REGISTRY (BELOW) — NEVER TRIBE MEMBERS.
      </p>
    </div>
  );
};
