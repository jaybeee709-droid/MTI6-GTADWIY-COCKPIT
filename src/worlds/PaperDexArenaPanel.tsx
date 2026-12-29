/* Paper DEX Arena panel — PAPER ONLY, no real money/signing/orders.
 * Live prices via existing read-only fetchPrice chain; fees,
 * slippage and gas are PAPER estimates. Ledger is local only. */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchPrice } from '../live-data-prices';
import {
  PAPER_RULES, PAPER_SYMBOLS, newPaperArena, paperAlerts, paperCosts,
  markPaperArena, paperLeaderboard, paperTrade, parsePaperArena, spawnPaperWorker,
  type PaperArena, type PaperPrice,
} from '../paper-dex-arena';

const KEY = 'mti6_paper_dex_arena_v1';
const money = (n: number | null) => n === null ? 'NO_DATA' : `${n < 0 ? '-' : ''}$${Math.abs(n).toFixed(2)} PAPER`;

export const PaperDexArenaPanel: React.FC = () => {
  const [arena, setArena] = useState<PaperArena>(() => {
    try { return parsePaperArena(localStorage.getItem(KEY)); }
    catch { return newPaperArena(); }
  });
  const [prices, setPrices] = useState<Record<string, PaperPrice>>({});
  const [bot, setBot] = useState('STAR');
  const [symbol, setSymbol] = useState<string>('ETH');
  const [usd, setUsd] = useState(10);
  const [msg, setMsg] = useState('PAPER only — tap Refresh prices, then PAPER BUY/SELL.');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [expected, setExpected] = useState(''); // BUY edge claim %, never invented
  // Server PAPER competition (Daniel 2026-12-19): autonomous tick on
  // mount (server rate-limited), durable ledger, verified-live fills.
  const [server, setServer] = useState<any>(null);
  useEffect(() => {
    let live = true;
    fetch('/api/mti6', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'paper.arenaStatus', payload: {} }) }) // Lane C: mount is a read; arenaTick is an owner write
      .then((r) => r.json()).then((j) => { if (live) setServer(j?.data ?? null); })
      .catch(() => { if (live) setServer({ status: 'UNREACHABLE' }); });
    return () => { live = false; };
  }, []);

  const save = (a: PaperArena) => {
    setArena({ ...a });
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* local only */ }
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    const out: Record<string, PaperPrice> = {};
    await Promise.all(PAPER_SYMBOLS.map(async (s) => {
      try {
        const o = await fetchPrice(s);
        out[s] = {
          symbol: s, price: o.value?.price ?? null, source: o.source,
          status: o.status, fetchedAt: o.fetchedAt,
        };
      } catch {
        out[s] = { symbol: s, price: null, source: null, status: 'NO_DATA', fetchedAt: null };
      }
    }));
    setPrices(out);
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  // Equal-cadence mark: all bots marked on the same snapshot; the
  // leaderboard itself is a pure read and never moves peak/drawdown.
  useEffect(() => {
    if (!Object.keys(prices).length) return;
    markPaperArena(arena, prices);
    try { localStorage.setItem(KEY, JSON.stringify(arena)); } catch { /* local only */ }
  }, [arena, prices]);

  const board = useMemo(() => paperLeaderboard(arena, prices), [arena, prices]);
  const costs = paperCosts(usd);
  const px = prices[symbol];

  const act = (side: 'PAPER_BUY' | 'PAPER_SELL') => {
    if (busy || loading) return; // anti repeat-click
    setBusy(true); setTimeout(() => setBusy(false), 900);
    const t = paperTrade(arena, {
      bot, symbol, side, usd, reason: 'Daniel tap in Paper DEX Arena',
      expectedMovePct: side === 'PAPER_BUY' && expected !== '' ? Number(expected) : undefined,
      clientId: `${bot}|${symbol}|${side}|${usd}|${px?.fetchedAt ?? 0}`,
    }, prices);
    save(arena);
    setMsg(t.status === 'PAPER_FILLED'
      ? `${t.id} ${side} ${money(t.usd)} ${symbol} @ ${t.fillPrice} (${t.priceSource}) PAPER FILLED`
        + (t.netPnlUsd !== null ? ` · net PnL ${money(t.netPnlUsd)}` : '')
      : `${t.id} PAPER REJECTED: ${t.rejectReason}`);
  };

  const btn = 'min-h-[44px] rounded-lg border px-3 py-2 font-mono text-sm font-bold';
  return (
    <section aria-label="Paper DEX Arena" className="rounded-xl border-2 border-[#FFB020]/60 bg-[#101010] p-4 space-y-4 text-white">
      <div>
        <h3 className="text-xl font-bold">🏆 PAPER DEX ARENA — PAPER ONLY</h3>
        <p className="text-sm text-[#FFB020] font-semibold">
          NO REAL MONEY · NO SIGNING · NO REAL ORDERS · execution DISABLED.
          Arena A $50 PAPER. Workers B $0 unranked.
        </p>
      </div>

      <div className="rounded-lg border border-[#00C853]/50 bg-[#0d1a12] p-3 space-y-2">
        <p className="font-bold">🤖 SERVER PAPER COMPETITION — bots trading on their own, PAPER ONLY</p>
        {!server && <p className="font-mono text-sm">Loading server board…</p>}
        {server && !server.arenaA && <p className="font-mono text-sm">Status: {server.status ?? 'NO_DATA'} — no standings invented.
          {Array.isArray(server.reasons) && server.reasons.length > 0
            ? ` Ledger check failed closed (${server.reasons.join(', ')}); season not reset.` : ''}</p>}
        {server?.arenaA && (<>
          <p className="font-mono text-xs">Season {server.seasonId} · tick #{server.tickSeq} · last {server.lastTickAt ?? '—'} · {server.status} · Arena B Academy separate $1,000 PAPER hypothetical, unranked · execution {server.execution ?? 'DISABLED'} · flash {server.flash ?? 'HALTED'}
            {server.nextTickEarliestAt ? ` · next tick earliest ${new Date(server.nextTickEarliestAt).toLocaleTimeString()}` : ''}
            {server.priceFreshness ? ` · fresh prices ${server.priceFreshness.freshSymbols.join(' ') || 'none'}${server.priceFreshness.staleSymbols.length ? ` · stale/NO_DATA ${server.priceFreshness.staleSymbols.join(' ')}` : ''}` : ''}</p>
          <div className="overflow-x-auto"><table className="w-full text-left font-mono text-sm">
            <caption className="text-left font-bold pb-1">🏆 ARENA A $50 PAPER LEADERBOARD — fair, NO_DATA unranked</caption>
            <thead><tr className="text-[#B8B8B8]"><th>#</th><th>Bot</th><th>Strategy</th><th>PAPER Balance</th><th>PAPER PnL</th><th>Trades</th><th>Drawdown</th><th>Stage</th><th>Last decision</th></tr></thead>
            <tbody>{server.arenaA.board.map((r: any) => (
              <tr key={r.bot} className="border-t border-white/10">
                <td>{r.rank === null ? '—' : `=${r.rank}`}</td><td className="font-bold">{r.bot}</td>
                <td>{r.strategy} {r.symbol}</td><td>{money(r.equityUsd)}</td>
                <td>{r.pnlUsd === null ? 'NO_DATA' : `${money(r.pnlUsd)} (${r.pnlPct}%)`}</td>
                <td>{r.trades}</td><td>{money(r.maxDrawdownUsd)}</td>
                <td className="text-xs">{r.stage ?? 'Academy'} PAPER · live {r.liveReadiness ?? 'BLOCKED_HALTED'}</td>
                <td className="text-xs">{r.lastDecision?.action ?? '—'}: {r.lastDecision?.reason ?? ''}</td>
              </tr>))}</tbody></table></div>
          {server.arenaB?.board && (<div className="overflow-x-auto"><table className="w-full text-left font-mono text-sm">
            <caption className="text-left font-bold pb-1">🎓 ARENA B ACADEMY $1,000 PAPER — separate practice, UNRANKED, never vs Arena A</caption>
            <thead><tr className="text-[#B8B8B8]"><th>Bot</th><th>Strategy</th><th>PAPER Balance</th><th>PAPER PnL</th><th>Trades</th><th>Win%</th><th>Coverage</th><th>Stage</th></tr></thead>
            <tbody>{server.arenaB.board.map((r: any) => (
              <tr key={r.bot} className="border-t border-white/10">
                <td className="font-bold">{r.bot}</td><td>{r.strategy} {r.symbol}</td>
                <td>{money(r.equityUsd)}</td>
                <td>{r.pnlUsd === null ? 'NO_DATA' : `${money(r.pnlUsd)} (${r.pnlPct}%)`}</td>
                <td>{r.trades}</td><td>{r.winPct === null || r.winPct === undefined ? 'NO_DATA' : `${r.winPct}%`}</td>
                <td>{r.activityCoverage ?? 'NO_DATA'}</td>
                <td className="text-xs">{r.status} · {r.stage ?? 'Academy'} PAPER · live {r.liveReadiness ?? 'BLOCKED_HALTED'}</td>
              </tr>))}</tbody></table></div>)}
          <p className="font-mono text-xs">Championship categories are evidence-only PAPER (profit / risk / research / learning); verification, speed and teamwork are NO_DATA until tracked — nothing invented, no single score, live readiness BLOCKED_HALTED.</p>
          <p className="font-mono text-xs">📜 Server PAPER trades: {server.arenaA.trades.length === 0 ? 'none yet — nothing invented.' :
            server.arenaA.trades.slice(0, 13).map((t: any) => `${t.id} ${t.bot} ${t.side} ${money(t.usd)} ${t.symbol} @ ${t.fillPrice} (${t.priceSource}) ${t.status}`).join(' · ')}</p>
        </>)}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Live prices for paper">
        {PAPER_SYMBOLS.map((s) => {
          const p = prices[s];
          return (
            <button key={s} type="button" onClick={() => setSymbol(s)}
              className={`${btn} ${symbol === s ? 'bg-[#00B7FF] text-black' : 'border-white/20 bg-[#151515]'}`}>
              {s} {p?.price ? `$${p.price.toLocaleString()}` : '—'}{' '}
              <span className="text-[10px]">PAPER · {p?.source ?? 'NO SOURCE'} · {p?.status ?? 'LOADING'}</span>
            </button>
          );
        })}
        <button type="button" onClick={() => void refresh()} disabled={loading}
          className={`${btn} border-[#00B7FF]/60 bg-[#00B7FF]/10`}>
          {loading ? 'LOADING…' : '↻ REFRESH LIVE PRICES'}
        </button>
      </div>
      <p className="font-mono text-xs text-[#B8B8B8]">
        {symbol} price: {px?.price ?? 'NO_DATA'} · source {px?.source ?? 'NONE'} · {px?.status ?? 'LOADING'}
        {px?.fetchedAt ? ` · ${new Date(px.fetchedAt).toLocaleTimeString()}` : ''}
        {' '}· PAPER costs on {money(usd)}: fee {money(costs.feeUsd)} + slippage {money(costs.slippageUsd)}
        {' '}({costs.slippagePct.toFixed(2)}% PAPER est.) + gas {money(costs.gasUsd)} PAPER est.
        {' '}Fills only on LIVE prices.
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <label className="font-mono text-sm">Bot{' '}
          <select aria-label="Paper bot" value={bot} onChange={(e) => setBot(e.target.value)}
            className="min-h-[44px] rounded-lg bg-[#151515] border border-white/20 px-2 text-base">
            {arena.bots.map((b) => <option key={b.name} value={b.name}>{b.name} ({b.kind}) PAPER</option>)}
          </select>
        </label>
        {[5, 10].map((v) => (
          <button key={v} type="button" onClick={() => setUsd(v)}
            className={`${btn} ${usd === v ? 'bg-[#FFB020] text-black' : 'border-white/20 bg-[#151515]'}`}>
            ${v} PAPER
          </button>
        ))}
        <label className="font-mono text-sm">Expected move % (BUY, must beat 2x costs)
          <input aria-label="Expected move percent" type="number" inputMode="decimal"
            value={expected} onChange={(e) => setExpected(e.target.value)}
            className="min-h-[44px] w-24 rounded-lg bg-[#151515] border border-white/20 px-2 text-base" />
        </label>
        <button type="button" disabled={busy || loading || !px?.price} onClick={() => act('PAPER_BUY')}
          aria-label={px?.price ? `Paper buy ${symbol}` : `${symbol} faded off, no live price, paper buy inert`}
          className={`${btn} ${px?.price ? 'bg-[#00C853] text-black border-[#00C853]' : 'bg-[#151515] text-[#C9D4E3] border-white/20 opacity-70'}`}>PAPER BUY {symbol}{px?.price ? '' : ' · ◐ faded OFF'}</button>
        <button type="button" disabled={busy || loading || !px?.price} onClick={() => act('PAPER_SELL')}
          aria-label={px?.price ? `Paper sell ${symbol}` : `${symbol} faded off, no live price, paper sell inert`}
          className={`${btn} ${px?.price ? 'bg-[#FF3B30] text-black border-[#FF3B30]' : 'bg-[#151515] text-[#C9D4E3] border-white/20 opacity-70'}`}>PAPER SELL {symbol}{px?.price ? '' : ' · ◐ faded OFF'}</button>
        <button type="button" className={`${btn} border-white/20 bg-[#151515]`}
          onClick={() => { const w = spawnPaperWorker(arena, new Date(), bot); save(arena); setMsg(`${w.name} of ${w.parent} Arena B $0 exhibition, unranked.`); }}>
           + SPAWN WORKER (ARENA B $0)
        </button>
        <button type="button" className={`${btn} border-white/20 bg-[#151515]`}
          onClick={() => { save(newPaperArena()); setMsg('New PAPER season: every bot back to $50 PAPER.'); }}>
          RESET PAPER SEASON
        </button>
      </div>
      <p role="status" className="font-mono text-sm text-[#00B7FF]">{msg}</p>

      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-sm">
          <caption className="text-left font-bold pb-1">PAPER LEADERBOARD ARENA A — ties share, NO_DATA unranked</caption>
          <thead><tr className="text-[#B8B8B8]">
            <th>#</th><th>Bot</th><th>Arena</th><th>PAPER Balance</th><th>PAPER PnL</th><th>Cash</th>
            <th>Open</th><th>Trades</th><th>Win%</th><th>Drawdown</th><th>Status</th>
          </tr></thead>
          <tbody>
            {board.map((r) => (
              <tr key={r.bot} className="border-t border-white/10">
                <td>{r.rank === null ? '—' : `=${r.rank}`}</td><td className="font-bold">{r.bot} PAPER</td>
                <td>{r.arena}{r.parent ? ` of ${r.parent}` : ''}</td>
                <td>{money(r.equityUsd)}</td>
                <td className={r.pnlUsd === null || r.pnlUsd === 0 ? '' : r.pnlUsd > 0 ? 'text-[#00C853]' : 'text-[#FF3B30]'}>
                  {r.pnlUsd === null ? 'NO_DATA' : `${money(r.pnlUsd)} (${r.pnlPct}%)`}
                </td>
                <td>{money(r.cashUsd)}</td><td>{r.openPositions}</td><td>{r.trades}</td>
                <td>{r.winPct === null ? '—' : `${r.winPct}%`}</td>
                <td>{money(r.maxDrawdownUsd)}</td>
                <td>{r.status}{r.paused ? ` PAUSED ${r.pauseReason}` : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {arena.bots.flatMap((b) => paperAlerts(b, prices).map((a) => (
        <p key={`${b.name}-${a}`} className="font-mono text-sm text-[#FFB020]">⚠ {b.name}: {a}</p>
      )))}

      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <caption className="text-left font-bold text-sm pb-1">📜 PAPER TRADES LOG — NO REAL ORDERS</caption>
          <thead><tr className="text-[#B8B8B8]">
            <th>Time</th><th>ID</th><th>Bot</th><th>Pair</th><th>Side</th><th>PAPER Amount</th>
            <th>Fill + Source</th><th>Fee/Slip/Gas PAPER</th><th>Net PAPER PnL</th><th>Status</th>
          </tr></thead>
          <tbody>
            {arena.trades.slice(0, 30).map((t) => (
              <tr key={t.id} className="border-t border-white/10">
                <td>{new Date(t.at).toLocaleString()}</td><td>{t.id}</td><td>{t.bot}</td>
                <td>{t.symbol}/USD</td><td>{t.side}</td><td>{money(t.usd)}</td>
                <td>{t.fillPrice} · {t.priceSource}</td>
                <td>{money(t.feeUsd)}/{money(t.slippageUsd)}/{money(t.gasUsd)}</td>
                <td>{t.netPnlUsd === null ? '—' : money(t.netPnlUsd)}</td>
                <td>{t.status}{t.rejectReason ? `: ${t.rejectReason}` : ''}</td>
              </tr>
            ))}
            {arena.trades.length === 0 && (
              <tr><td colSpan={10} className="py-2 text-[#B8B8B8]">
                No PAPER trades yet. Nothing invented.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="font-mono text-xs leading-relaxed text-[#B8B8B8]">
        PAPER RULES: Arena A $50, exit costs in equity, stale=NO_DATA. </p>
    </section>
  );
};
