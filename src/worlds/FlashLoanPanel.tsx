/* Flash Loan Area — PAPER/FORK ONLY. Real: NOT SUITABLE yet. */
import React, { useMemo, useState } from 'react';
import { FLASH_PROVIDERS, FLASH_GAPS, FLASH_READY, evaluateFlashRoute,
  rankFlashRoutes, planGas, newPaperFlashArena, paperFlashAttempt } from '../flash-loan-infra';

const AREAS = ['PROVIDERS NOT_CONNECTED','ROUTES net of costs','FORK NOT PASSED','RECEIVER NOT deployed','ORACLE stale=REJECT','MEV NOT_CONNECTED','NONCE/GAS no signer','$10 GATE kill HALTED','WALLETS watch-only'] as const;

export const FlashLoanPanel: React.FC = () => {
  const [bots, setBots] = useState(newPaperFlashArena);
  const [log, setLog] = useState<string[]>(['PAPER only, kill HALTED.']);
  const routes = useMemo(() => rankFlashRoutes(FLASH_PROVIDERS.map((p) => ({
    providerId: p.id, principalUsd: 1000, grossProfitUsd: 8, dexFeeUsd: 1.2,
    slippageUsd: 0.8, gasUsd: 0.4, oracleAgeSec: 5, liquidityUsd: 50000,
    killHalted: true, forkSimPassed: false }))), []);
  const gas = planGas(0.05, 0.01, 300000, 3000);
  const speak = () => { try { const u = new SpeechSynthesisUtterance(
    'Flash loans paper only. Real not suitable. Kill halted. Ten dollar cap.');
    window.speechSynthesis.speak(u); } catch { /* read-to-me unavailable */ } };
  const tryPaper = () => {
    const next = bots.map((b) => ({ ...b, seen: [...b.seen] }));
    const d = paperFlashAttempt(next[0], { providerId: 'balancer-v2', principalUsd: 1000,
      grossProfitUsd: 8, dexFeeUsd: 1.2, slippageUsd: 0.8, gasUsd: 0.4,
      oracleAgeSec: 5, liquidityUsd: 50000, killHalted: true, forkSimPassed: false });
    setBots(next);
    setLog((l) => [`STAR PAPER_FLASH ${d.decision} ${d.reasons.join(',')} net $${d.netUsd} PAPER executed:false`, ...l].slice(0, 8));
  };
  const btn = 'min-h-[52px] rounded-lg border px-4 py-3 text-base font-bold';
  const board = [...bots].sort((a, b) => (b.attempts > 0 ? b.paperUsd : -1) - (a.attempts > 0 ? a.paperUsd : -1) || a.name.localeCompare(b.name));
  const rankOf = (b: typeof bots[number]) => b.attempts === 0 ? null
    : 1 + board.filter((x) => x.attempts > 0 && x.paperUsd > b.paperUsd).length;
  return (
    <section aria-label="Flash Loan Area" className="rounded-xl border-2 border-[#FF3B30]/60 bg-[#101010] p-4 space-y-4 text-white">
      <h3 className="text-2xl font-bold">⚡ FLASH LOAN AREA — PAPER ONLY</h3>
      <p className="text-lg font-bold text-[#FFB020]">REAL NOT SUITABLE · NO SIGNING · KILL HALTED · $10 CAP</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${btn} bg-[#FFB020] text-black`} onClick={tryPaper}>STAR PAPER FLASH ($50 PAPER)</button>
        <button type="button" className={`${btn} bg-[#00B7FF] text-black`} onClick={speak}>🔊 READ TO ME</button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {AREAS.map((t) => (
          <div key={t} className="rounded-lg border border-white/15 p-3">
            <p className="text-base font-bold">{t}</p>
          </div>))}
      </div>
      <div className="space-y-1 text-base">
        <p className="font-bold">PROVIDERS</p>
        {FLASH_PROVIDERS.map((p) => (
          <p key={p.id}>{p.name}: <b>{p.status}</b> · fee {p.feeBps === null ? 'UNMEASURED read on-chain' : `${p.feeBps} bps`} · {p.chains.join('/')}</p>))}
      </div>
      <div className="space-y-1 text-base">
        <p className="font-bold">ROUTES (sample PAPER)</p>
        {routes.map(({ input, decision }) => (
          <p key={input.providerId}>{input.providerId}: {decision.decision} net ${decision.netUsd} PAPER · {decision.reasons.join(', ') || 'all checks pass'}</p>))}
        <p>Gas sample: worst ${gas.worstUsd} · cap: {String(gas.withinCap)}</p>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-base">
        <caption className="text-left text-lg font-bold">🏆 PAPER FLASH LEADERBOARD ARENA A — NO_DATA UNTIL ATTEMPT</caption>
        <thead><tr><th>#</th><th>Bot</th><th>Arena</th><th>PAPER</th><th>Attempts</th><th>Would</th><th>Rejected</th><th>Net PAPER</th></tr></thead>
        <tbody>{board.map((b) => (
          <tr key={b.name} className="border-t border-white/10">
            <td>{rankOf(b) === null ? '— NO_DATA' : `=${rankOf(b)}`}</td><td className="font-bold">{b.name}</td><td>{b.arena}</td><td>${b.paperUsd.toFixed(2)} PAPER</td>
            <td>{b.attempts}</td><td>{b.wouldTrade}</td><td>{b.rejected}</td><td>${b.paperNetUsd.toFixed(2)} PAPER</td>
          </tr>))}</tbody>
      </table></div>
      <div aria-live="polite" className="space-y-1 text-base text-[#00B7FF]">
        <p className="font-bold text-white">TRADE LOG (PAPER)</p>
        {log.map((l, i) => <p key={i}>{l}</p>)}
      </div>
      <p className="text-sm text-[#00C853]">READY: {FLASH_READY.join(' · ')}</p>
      <p className="text-sm text-[#FFB020]">GAPS: {FLASH_GAPS.join(' · ')}</p>
    </section>
  );
};
