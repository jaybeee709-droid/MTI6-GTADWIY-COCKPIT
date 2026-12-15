/* STAR Command panel (Lane H, 2026-12-14): STAR's one-screen
 * command reading over real recorded state — DEX counts
 * derived from CRYPTO_COUNTS_PRESERVED via starCommandSummary,
 * approved Angels derived from APPROVED_ANGELS,
 * Earnings discovery seams NOT_CONNECTED, wallet NOT_CONNECTED,
 * measured presence, Tribe boards with UNASSIGNED honesty, and
 * a read-only mission census. WORKERS ACTIVE = 0 ·
 * NOT_CONNECTED — no worker runtime, no fabricated activity.
 * Quest bars show recorded counts only. Violet = STAR/AI,
 * green = verified/live only, amber = caution/standby, red
 * never appears here (no confirmed active alert). */
import React, { useEffect, useMemo, useState } from 'react';
import { derivePresence } from '../bot-presence-v4';
import { loadAssignments } from '../principal-assignments';
import { loadMissions } from '../missions';
import { fetchServerBotStatus, type ServerBotStatus } from '../server-bot-runtime';
import {
  starCommandHonestyViolations, starCommandSummary,
  type TribeBoardRow,
} from '../star-command';

const BAND_STYLE: Record<string, string> = {
  COMPLETE_RECORDED: 'bg-[#32D74B]/20 text-[#32D74B] border-[#32D74B]/60',
  IN_PROGRESS: 'bg-[#00B7FF]/15 text-[#00B7FF] border-[#00B7FF]/50',
  NOT_STARTED: 'bg-[#FFB020]/10 text-[#FFB020] border-[#FFB020]/50',
  NOT_CONNECTED: 'bg-zinc-700/30 text-zinc-400 border-zinc-600/50',
};

export const StarCommandPanel: React.FC = () => {
  const [serverStatus, setServerStatus] = useState<ServerBotStatus | null>(null);
  const [measured, setMeasured] = useState(false);
  const [detail, setDetail] = useState<TribeBoardRow | null>(null);

  useEffect(() => {
    let alive = true;
    fetchServerBotStatus().then((s) => { if (alive) { setServerStatus(s); setMeasured(true); } });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDetail(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detail]);

  const summary = useMemo(() => starCommandSummary({
    presence: derivePresence({
      pageOpen: true, runningBotIds: [], speakingBotId: null, joinedBotIds: [],
      server: {
        state: measured ? serverStatus?.state ?? null : null,
        tickCount: serverStatus?.tickCount ?? null,
        lastRunAt: serverStatus?.lastRunAt ?? null,
        latestPrincipals: serverStatus?.latest?.tasks.map((t) => t.principal) ?? [],
      },
    }),
    assignments: loadAssignments(),
    missions: loadMissions().map((m) => ({
      title: m.title, principalId: m.principalId,
      state: m.state, approvalStatus: m.approvalStatus,
    })),
  }), [measured, serverStatus]);

  const violations = starCommandHonestyViolations();

  return (
    <section className="rounded-2xl border border-[#8B5CFF]/50 bg-gradient-to-b from-[#120a2e] to-[#050505] p-4 space-y-4 min-w-0">
      <header className="space-y-1">
        <h2 className="text-lg font-bold tracking-wide text-[#c4a8ff]">★ STAR COMMAND</h2>
        <p className="text-xs text-zinc-300 break-words">{summary.star.display}</p>
        <p className="text-xs font-semibold text-[#FFB020] break-words">{summary.workers.display}</p>
        <p className="text-[11px] text-zinc-400 break-words">{summary.workers.reason}</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {[
          ['DEX WORLD', summary.dex.display],
          ['ANGELS', summary.angels.display],
          ['EARNINGS DISCOVERY', summary.earnings.display],
          ['WALLET', summary.wallet.display],
          ['PRESENCE', summary.presence.display],
          ['MISSIONS', summary.missions.display],
        ].map(([label, line]) => (
          <div key={label} className="rounded-xl border border-zinc-700/60 bg-black/40 p-3 min-w-0">
            <div className="text-[10px] tracking-widest text-[#8B5CFF]">{label}</div>
            <div className="mt-1 text-zinc-200 break-words">{line}</div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-bold tracking-widest text-[#c4a8ff]">COMMAND QUESTS · RECORDED COUNTS ONLY</h3>
        {summary.quests.map((q) => (
          <div key={q.id} className="flex items-center gap-2 min-w-0">
            <div className="flex-1 min-w-0">
              <div className="flex justify-between gap-2 text-[11px]">
                <span className="min-w-0 truncate text-zinc-200">{q.title}</span>
                <span className="shrink-0 text-zinc-400">{q.recorded}/{q.total}</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className={q.band === 'COMPLETE_RECORDED' ? 'h-full bg-[#32D74B]'
                    : q.band === 'IN_PROGRESS' ? 'h-full bg-[#00B7FF]'
                    : q.band === 'NOT_STARTED' ? 'h-full bg-[#FFB020]' : 'h-full bg-zinc-600'}
                  style={{ width: `${q.total > 0 ? Math.min(100, (q.recorded / q.total) * 100) : 0}%` }}
                />
              </div>
            </div>
            <span className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] ${BAND_STYLE[q.band]}`}>{q.band}</span>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="text-xs font-bold tracking-widest text-[#c4a8ff]">TRIBE PRINCIPAL BOARDS · TAP FOR DETAIL</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {summary.tribe.map((t) => (
            <button
              key={t.id} type="button" onClick={() => setDetail(t)}
              className="min-h-[44px] rounded-xl border border-[#8B5CFF]/40 bg-black/40 p-2 text-left min-w-0 active:border-[#8B5CFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CFF]"
            >
              <div className="text-xs font-bold text-white truncate">{t.name}</div>
              <div className={`text-[10px] truncate ${t.assignment === 'UNASSIGNED' ? 'text-[#FFB020]' : 'text-[#00B7FF]'}`}>
                {t.assignment}
              </div>
              <div className="text-[10px] text-zinc-400 truncate">
                {t.missionsRecorded} mission(s) recorded
                {t.missionsAwaitingOwner > 0 ? ` · ${t.missionsAwaitingOwner} awaiting Daniel` : ''}
              </div>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-zinc-400 break-words">
          Assignments are records, not activity — an assigned principal is not claimed working.
          Identity is permanent; role labels never rename a principal.
        </p>
      </div>

      <p className="text-[11px] text-zinc-400 break-words">{summary.law}</p>
      {violations.length > 0 && (
        <p className="text-[11px] font-semibold text-[#FFB020] break-words">
          Honesty audit flags: {violations.join(' · ')}
        </p>
      )}

      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-3"
          role="dialog" aria-modal="true" aria-label={`${detail.name} detail`}
          onClick={() => setDetail(null)}
        >
          <div
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#8B5CFF]/60 bg-[#0b0620] p-4 space-y-2 min-w-0"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#c4a8ff] break-words">{detail.name}</h3>
            <p className="text-xs text-zinc-200 break-words">{detail.display}</p>
            <p className="text-xs text-zinc-400 break-words">
              Assignment: {detail.assignment}
              {detail.currentTask ? ` · recorded task: ${detail.currentTask}` : ' · no recorded task'}
            </p>
            <p className="text-xs text-zinc-400 break-words">
              Missions recorded: {detail.missionsRecorded} · awaiting Daniel: {detail.missionsAwaitingOwner}.
              Read-only census — STAR prepares, Daniel approves.
            </p>
            <button
              type="button" autoFocus onClick={() => setDetail(null)}
              className="min-h-[44px] w-full rounded-xl border border-[#8B5CFF]/60 text-sm font-semibold text-[#c4a8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CFF]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
