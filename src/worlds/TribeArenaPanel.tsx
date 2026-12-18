/* Master Training Arena — PAPER only, big readable. */
import React, { useState } from 'react';
import { fairScore, SCORECARD_RULES } from '../fair-scorecard';
import { ARENA_ACTIVITIES, ARENA_ALT, ARENA_NET, ARENA_B_BUDGETS, ARENA_PIPELINE, ARENA_STAGES,
  CHAMPIONSHIP_CATEGORIES, newTribeArena, arenaRecord, starQuery } from '../tribe-arena';
export const TribeArenaPanel: React.FC = () => {
  const [bots, setBots] = useState(newTribeArena);
  const [msg, setMsg] = useState('Arena A $50 PAPER challenge. Arena B Academy hypothetical, not competition.');
  const run = () => { const next = bots.map(b => ({ ...b, history: [...b.history] }));
    next.forEach((b, i) => arenaRecord(b, (i % 60) + 1, 'research cycle'));
    setBots(next); setMsg(starQuery(next)); };
  const speak = () => { try { window.speechSynthesis.speak(new SpeechSynthesisUtterance(
    'Twelve Tribe Master Training Arena. Fifty dollars paper each. Sixty activities. Real money gated, kill halted.')); } catch {} };
  const btn = 'min-h-[52px] rounded-lg border px-4 py-3 text-base font-bold';
  return (
    <section aria-label="Master Training Arena" className="rounded-xl border-2 border-[#7C4DFF]/60 bg-[#101010] p-4 space-y-4 text-white">
      <h3 className="text-2xl font-bold">🏆 12-TRIBE MASTER TRAINING ARENA — PAPER</h3>
      <p className="text-lg font-bold text-[#FFB020]">ARENA A: $50 PAPER EACH · ARENA B ACADEMY: {ARENA_B_BUDGETS.map(b=>`$${b.toLocaleString()}`).join(' / ')} HYPOTHETICAL, NOT COMPETITION · REAL GATED $10 CAP KILL HALTED</p>
      <p className="text-base">{ARENA_PIPELINE.join(' → ')}</p>
      <p className="text-base">Stages: {ARENA_STAGES.join(' → ')}</p>
      <p className="text-base">Championship: {CHAMPIONSHIP_CATEGORIES.join(' · ')}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${btn} bg-[#FFB020] text-black`} onClick={run}>RUN RESEARCH CYCLE (PAPER)</button>
        <button type="button" className={`${btn} bg-[#00B7FF] text-black`} onClick={speak}>🔊 READ TO ME</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-base">
        <caption className="text-left text-lg font-bold">TRIBES — $50 PAPER, SPECIALIST WORKERS</caption>
        <thead><tr><th>Bot</th><th>Arena A</th><th>Stage</th><th>Score</th><th>Records</th></tr></thead>
        <tbody>{[...bots].sort((a,b)=>b.score-a.score).map(b=>(
          <tr key={b.name} className="border-t border-white/10"><td className="font-bold">{b.name}</td>
          <td>${b.arenaAUsd} PAPER</td><td>{b.stage}</td><td>{b.score}</td><td>{b.history.length}</td></tr>))}</tbody>
      </table></div>
      <p aria-live="polite" className="text-base text-[#00B7FF]">{msg}</p>
      <aside aria-label="Fair Scorecard Sidebar" className="rounded-lg border-2 border-[#00C853]/60 p-3">
        <p className="text-lg font-bold">📋 FAIR SCORECARD — PAPER ONLY, NOT REAL MONEY</p>
        <p className="text-sm">{SCORECARD_RULES.join(' · ')}</p>
        <div className="overflow-x-auto"><table className="w-full text-left text-base">
          <thead><tr><th>Bot</th><th>Score</th><th>Net PAPER</th><th>Drawdown</th><th>Decisions</th><th>Coverage</th></tr></thead>
          <tbody>{bots.map(b=>{const sc=fairScore({name:b.name,grossUsd:0,feesUsd:0,gasUsd:0,slippageUsd:0,peakUsd:50,troughUsd:50,decisions:b.history.length-1,goodDecisions:b.score,capitalUsedUsd:50,activitiesCovered:Math.min(60,b.score)});
            return (<tr key={b.name} className="border-t border-white/10"><td className="font-bold">{b.name}</td><td>{sc.total}</td><td>${sc.netUsd} PAPER</td><td>{sc.drawdownPct}%</td><td>{sc.decisionQuality}%</td><td>{sc.knowledgeCoverage}%</td></tr>);})}</tbody>
        </table></div>
      </aside>
      <details><summary className="text-lg font-bold">60 ACTIVITIES ENCYCLOPEDIA (nothing deleted for affordability)</summary>
        <div className="space-y-1 text-base">{ARENA_ACTIVITIES.map(a=>(
          <p key={a.id}>{a.id}. {a.name} — capital ${a.capitalRequiredUsd} · {ARENA_ALT} · {ARENA_NET}</p>))}</div>
      </details>
    </section>);
};
