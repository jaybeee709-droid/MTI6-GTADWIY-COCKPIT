/* Sidebar PAPER scoreboard (Daniel 2026-12-19) — STAR + 12 Tribes,
 * Arena A fair scorecard from the live server board
 * (paper.arenaStatus, read-only). Arena B Academy shown separate,
 * never ranked against A. PAPER ONLY: no real money, no signing,
 * no orders. Big readable rows + READ TO ME for Daniel. Stale or
 * missing data stays NO_DATA unranked — nothing invented. */
import React, { useCallback, useEffect, useState } from 'react';

type Row = {
  rank: number | null; bot: string; strategy?: string; symbol?: string;
  equityUsd: number | null; pnlUsd: number | null; pnlPct?: number | null;
  trades: number; status?: string; activityCoverage?: string;
  lastDecision?: { action?: string; reason?: string } | null;
};
type Board = {
  seasonId?: string; tickSeq?: number; lastTickAt?: string | null;
  status?: string;
  arenaA?: { startUsd?: number; board?: Row[] };
  arenaB?: { startUsd?: number; note?: string; board?: Row[] };
};

const money = (n: number | null | undefined) =>
  n === null || n === undefined || !Number.isFinite(n)
    ? 'NO_DATA'
    : `${n < 0 ? '-' : ''}$${Math.abs(n).toFixed(2)} PAPER`;

export const SidebarScoreboard: React.FC = () => {
  const [board, setBoard] = useState<Board | null>(null);
  const [state, setState] = useState<'LOADING' | 'LIVE' | 'UNREACHABLE'>('LOADING');

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/mti6', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'paper.arenaStatus', payload: {} }),
      });
      const j = await r.json();
      if (j?.data?.arenaA?.board) { setBoard(j.data); setState('LIVE'); }
      else setState('UNREACHABLE');
    } catch { setState('UNREACHABLE'); }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => { void load(); }, 60000);
    return () => clearInterval(t);
  }, [load]);

  const rowsA = board?.arenaA?.board ?? [];
  const rowsB = board?.arenaB?.board ?? [];
  const speak = () => {
    try {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const lines = rowsA.length
        ? rowsA.map((r) => `${r.rank === null ? 'Unranked' : `Rank ${r.rank}`}, ${r.bot}, `
          + `${money(r.equityUsd)}, profit ${money(r.pnlUsd)}, ${r.trades} paper trades.`)
        : ['Paper scoreboard has no data yet. Nothing invented.'];
      const u = new SpeechSynthesisUtterance(
        `Paper scoreboard, Arena A, fifty paper dollars each, no real money. ${lines.join(' ')}`
        + ' Arena B Academy is separate paper practice.');
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    } catch { /* read-to-me unavailable on this device */ }
  };

  const row = (r: Row, arena: 'A' | 'B') => (
    <li key={`${arena}-${r.bot}`}
      className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#101010] px-3 py-2">
      <span aria-label={r.rank === null ? 'unranked' : `rank ${r.rank}`}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-black ${
          r.rank === 1 ? 'bg-[#FFB020] text-black' : 'bg-white/10 text-white'}`}>
        {r.rank === null ? '—' : r.rank}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-lg font-black leading-tight text-white">
          {r.bot} <span className="text-xs font-bold text-[#FFB020]">PAPER</span>
        </span>
        <span className="block truncate text-sm text-[#B8B8B8]">
          {r.strategy ?? ''} {r.symbol ?? ''} · {r.trades} trades
          {r.activityCoverage ? ` · activities ${r.activityCoverage}` : ''}
          {r.status && r.status !== 'SCORED' ? ` · ${r.status}` : ''}
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span className="block text-lg font-black leading-tight text-white">{money(r.equityUsd)}</span>
        <span className={`block text-sm font-bold ${
          r.pnlUsd === null || r.pnlUsd === undefined || r.pnlUsd === 0
            ? 'text-[#B8B8B8]' : r.pnlUsd > 0 ? 'text-[#00C853]' : 'text-[#FF3B30]'}`}>
          {r.pnlUsd === null || r.pnlUsd === undefined
            ? 'NO_DATA' : `${money(r.pnlUsd)}${r.pnlPct != null ? ` (${r.pnlPct}%)` : ''}`}
        </span>
      </span>
    </li>
  );

  return (
    <section aria-label="Paper bot scoreboard"
      className="rounded-2xl border-2 border-[#FFB020]/60 bg-[#0d1a12] p-3">
      <h3 className="text-xl font-black text-white">🏆 BOT SCOREBOARD — PAPER ONLY</h3>
      <p className="text-sm font-bold text-[#FFB020]">
        Arena A: STAR referee, 12 Tribe teams, $60 PAPER each toward $2,000 · NO REAL MONEY
      </p>
      <p className="font-mono text-xs text-[#B8B8B8]" role="status">
        {state === 'LOADING' && 'Loading live server board…'}
        {state === 'UNREACHABLE' && 'Server board UNREACHABLE — NO_DATA, no standings invented.'}
        {state === 'LIVE' && `Server board LIVE · tick #${board?.tickSeq ?? '—'}`
          + `${board?.lastTickAt ? ` · last ${new Date(board.lastTickAt).toLocaleTimeString()}` : ''}`
          + ` · fair scorecard, ties share, NO_DATA unranked`}
      </p>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={speak}
          className="min-h-[48px] flex-1 rounded-xl bg-[#00B7FF] px-3 text-base font-black text-black">
          🔊 READ TO ME
        </button>
        <button type="button" onClick={() => { void load(); }}
          className="min-h-[48px] flex-1 rounded-xl border border-white/25 bg-[#151515] px-3 text-base font-black text-white">
          ↻ REFRESH
        </button>
      </div>
      {rowsA.length > 0
        ? <ol className="mt-2 space-y-1.5">{rowsA.map((r) => row(r, 'A'))}</ol>
        : <p className="mt-2 text-base text-[#B8B8B8]">No Arena A standings yet — nothing invented.</p>}
      <h4 className="mt-3 text-base font-black text-white">
        🎓 Arena B Academy — separate $1,000 PAPER practice, UNRANKED (never vs Arena A or within B)
      </h4>
      {rowsB.length > 0
        ? <ol className="mt-1.5 space-y-1.5">{rowsB.slice(0, 5).map((r) => row(r, 'B'))}</ol>
        : <p className="mt-1 text-sm text-[#B8B8B8]">No Arena B standings yet — nothing invented.</p>}
      {rowsB.length > 5 && (
        <p className="mt-1 text-sm text-[#B8B8B8]">
          + {rowsB.length - 5} more Academy bots PAPER (full board in DEX and CEX World).
        </p>
      )}
    </section>
  );
};
