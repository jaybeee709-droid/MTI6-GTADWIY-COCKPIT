import { useState } from 'react';
import { PAPER_KEY, parsePaperState, standings, winningTeam, ownerCommand } from './paper-standings';
import { parsePaperArena, paperLeaderboard } from './paper-dex-arena';

/* Paper Standings: what every bot is doing, paper P&L (NO_DATA honest),
   winning team highlighted, owner command prepare-only. One-tap a11y. */
export function PaperStandingsPanel({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState(() => {
    try {
      const base = parsePaperState(localStorage.getItem(PAPER_KEY));
      // Real paper ledger (read-only): merge recorded trades/P&L.
      // NO_DATA rows keep pnl null — never display raw $0.
      const board = paperLeaderboard(
        parsePaperArena(localStorage.getItem('mti6_paper_dex_arena_v1')), {}, new Date());
      for (const row of board) {
        const b = base.bots.find((x) => x.name === row.bot);
        if (!b) continue;
        b.records = Math.max(b.records, row.trades);
        if (row.status === 'SCORED' && row.pnlUsd !== null) b.paperPnlUsd = row.pnlUsd;
        if (row.trades > 0) b.task = `Paper arena: ${row.trades} paper trades, ${row.openPositions} open`;
      }
      return base;
    } catch { return parsePaperState(null); }
  });
  const [cmd, setCmd] = useState('');
  const rows = standings(state);
  const winner = winningTeam(state);
  const send = () => {
    const next = ownerCommand(state, cmd);
    setState(next); setCmd('');
    try { localStorage.setItem(PAPER_KEY, JSON.stringify(next)); } catch { /* honest: session only */ }
  };
  return (
    <section role="dialog" aria-label="Paper Standings" className="border-b border-white/10 bg-[#070b14] p-4">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-black">🏆 Paper Standings</h2>
          <span className="font-mono text-xs text-[#00B7FF]">STAR REFEREE · 12 TEAMS · $60 PAPER EACH → $2,000 GOAL · CAN_EXECUTE=false</span>
          <button type="button" onClick={onClose} className="ml-auto min-h-[56px] rounded-xl border border-white/30 px-5 text-base font-bold">Close</button>
        </div>
        <p aria-live="polite" className="mt-2 text-lg font-bold text-[#D9A441]">
          Winning team: {winner === 'NO_WINNER_YET' ? 'No winner yet — paper results NO_DATA' : winner}
        </p>
        <ol className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((b, i) => (
            <li key={b.name} aria-label={`${b.name}, rank ${i + 1}`}
              className="rounded-xl border p-3"
              style={{ borderColor: winner === b.name ? '#D9A441' : 'rgba(255,255,255,.15)',
                background: winner === b.name ? 'rgba(217,164,65,.12)' : 'rgba(255,255,255,.03)' }}>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-sm">#{i + 1}</span>
                <strong className="text-lg">{winner === b.name ? '👑 ' : ''}{b.name}</strong>
                <span className="ml-auto font-mono text-sm" style={{ color: b.paperPnlUsd === null ? '#FFB020' : b.paperPnlUsd >= 0 ? '#32D74B' : '#FF453A' }}>
                  {b.paperPnlUsd === null ? 'P&L NO_DATA' : `PAPER ${b.paperPnlUsd >= 0 ? '+' : ''}$${b.paperPnlUsd.toFixed(2)}`}
                </span>
              </div>
              <p className="mt-1 text-sm text-white/85">Doing: {b.task}</p>
              <p className="font-mono text-xs text-white/60">
                Activity: {b.activity} · Coverage {b.distinct}/60 · Records {b.records}
                {b.updatedAt ? ` · Updated ${b.updatedAt}` : ' · Not started yet'}
              </p>
            </li>
          ))}
        </ol>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label className="sr-only" htmlFor="paper-cmd">Tell your bots what to do (prepare only)</label>
          <input id="paper-cmd" value={cmd} onChange={(e) => setCmd(e.target.value)}
            placeholder="Tell your bots what to do — e.g. JUDAH research DEX swaps"
            className="min-h-[56px] min-w-[260px] flex-1 rounded-xl border border-white/30 bg-black/40 px-4 text-base" />
          <button type="submit" className="min-h-[56px] rounded-xl border border-[#8B5CFF] bg-[#8B5CFF]/20 px-6 text-base font-bold">
            Send direction (prepare only)
          </button>
        </form>
        {state.commands.length > 0 && (
          <p className="mt-2 font-mono text-xs text-white/60">Last direction: {state.commands[state.commands.length - 1]}</p>
        )}
      </div>
    </section>
  );
}
