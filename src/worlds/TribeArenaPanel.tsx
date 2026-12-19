/* Master Training Arena — PAPER only, big readable. */
import React, { useState } from 'react';
import { fairScore, rankScores, SCORECARD_RULES } from '../fair-scorecard';
import { ALL_STRATEGIES, TIER_SHIELD, SESSION_RULES, registryCoverage, ORACLES } from '../session-policy';
import { ARENA_ACTIVITIES, ARENA_ALT, ARENA_NET, ARENA_B_BUDGETS, ARENA_PIPELINE, ARENA_STAGES,
  CHAMPIONSHIP_CATEGORIES, newTribeArena, arenaRecord, starQuery } from '../tribe-arena';
export const TribeArenaPanel: React.FC = () => {
  const [bots, setBots] = useState(newTribeArena);
  const [msg, setMsg] = useState('A $50 PAPER. B hypothetical.');
  const [cycle, setCycle] = useState(0);
  const run = () => { const c = cycle + 1; setCycle(c);
    const next = bots.map(b => ({ ...b, history: [...b.history], activityIds: [...b.activityIds], seen: [...b.seen] }));
    /* Same activity for every bot each cycle (same data); distinct only. */
    next.forEach(b => arenaRecord(b, ((c - 1) % 60) + 1, 'research cycle', `cycle-${c}`));
    setBots(next); setMsg(starQuery(next)); };
  const speak = () => { try { window.speechSynthesis.speak(new SpeechSynthesisUtterance(
    'Master Arena. Fifty paper each. Kill halted.')); } catch {} };
  const btn = 'min-h-[52px] rounded-lg border px-4 py-3 text-base font-bold';
  return (
    <section aria-label="Master Training Arena" className="rounded-xl border-2 border-[#7C4DFF]/60 bg-[#101010] p-4 space-y-4 text-white">
      <h3 className="text-2xl font-bold">🏆 12-TRIBE ARENA — PAPER</h3>
      <p className="text-lg font-bold text-[#FFB020]">A $50 PAPER · B: {ARENA_B_BUDGETS.map(b=>`$${b.toLocaleString()}`).join(' / ')} hypothetical · REAL $10 HALTED</p>
      <p className="text-base">{ARENA_PIPELINE.join(' → ')}</p>
      <p className="text-base">Stages: {ARENA_STAGES.join(' → ')}</p>
      <p className="text-base">Championship net/risk/coverage.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${btn} bg-[#FFB020] text-black`} onClick={run}>RUN CYCLE</button>
        <button type="button" className={`${btn} bg-[#00B7FF] text-black`} onClick={speak}>🔊 READ TO ME</button>
      </div>
      <div className="overflow-x-auto"><table className="w-full text-left text-base">
        <caption className="text-left text-lg font-bold">TRIBES — $50 PAPER</caption>
        <thead><tr><th>Bot</th><th>Arena A</th><th>Stage</th><th>Score</th><th>Records</th></tr></thead>
        <tbody>{[...bots].sort((a,b)=>b.activityIds.length-a.activityIds.length||a.name.localeCompare(b.name)).map(b=>(
          <tr key={b.name} className="border-t border-white/10"><td className="font-bold">{b.name}</td>
          <td>Arena {b.arena} ${b.arenaAUsd} PAPER</td><td>{b.stage}</td><td>{b.activityIds.length}/60 distinct</td><td>{b.history.length}</td></tr>))}</tbody>
      </table></div>
      <p aria-live="polite" className="text-base text-[#00B7FF]">{msg}</p>
      <aside aria-label="Fair Scorecard Sidebar" className="rounded-lg border-2 border-[#00C853]/60 p-3">
        <p className="text-lg font-bold">📋 SCORECARD A PAPER NO_DATA</p>
        <p className="text-sm">{SCORECARD_RULES.join(' · ')}</p>
        <div className="overflow-x-auto"><table className="w-full text-left text-base">
          <thead><tr><th>#</th><th>Bot</th><th>Arena</th><th>Score</th><th>Net PAPER</th><th>Drawdown</th><th>Decisions</th><th>Coverage</th></tr></thead>
          <tbody>{rankScores(bots.map(b=>fairScore({name:b.name,arena:b.arena,grossUsd:0,feesUsd:0,gasUsd:0,slippageUsd:0,peakUsd:50,troughUsd:50,decisions:0,goodDecisions:0,capitalUsedUsd:50,activitiesCovered:0,activityIds:b.activityIds}))).map(sc=>(
            <tr key={sc.name} className="border-t border-white/10"><td>{sc.rank===null?'—':`=${sc.rank}`}</td><td className="font-bold">{sc.name}</td><td>{sc.arena}</td><td>{sc.total??'NO_DATA'}</td><td>{sc.netUsd===null?'NO_DATA':`$${sc.netUsd} PAPER`}</td><td>{sc.drawdownPct===null?'NO_DATA':`${sc.drawdownPct}%`}</td><td>{sc.decisionQuality===null?'NO_DATA':`${sc.decisionQuality}%`}</td><td>{sc.activitiesCovered}/60 · {sc.knowledgeCoverage}%</td></tr>))}</tbody>
        </table></div>
      </aside>
      <aside aria-label="Session policy" className="border p-3">
        <h4 className="text-xl font-bold">🧭 AUTOMATION CENTER REGISTRY</h4>
        <p className="text-base font-bold">{SESSION_RULES}</p>
        <p className="text-base">Registry {registryCoverage().covered}/{registryCoverage().major} · sub {registryCoverage().subActivities} · query by ID</p>
        <p className="text-base">Oracle: {ORACLES.map(o=>`${o.id} ${o.status}`).join(' · ')} · stale/deviation=REJECT</p>
        <p className="text-base">Shields: {Object.entries(TIER_SHIELD).map(([k,v])=>`${k} ≤${v.slipBps}bps`).join(' · ')}</p>
        <div className="max-h-64 overflow-auto text-base">
          {ALL_STRATEGIES.map((x)=>(<p key={x.id}><b>{x.id}</b> v{x.version} · {x.name} · Arena {x.arena} · {x.tier} · {x.trigger.human} · caps ${x.caps.perTradeUsd}/${x.caps.sessionUsd}/${x.caps.dayUsd}/${x.caps.totalUsd} · {x.approval}{x.humanSignature?' +sig':''} · {x.status}</p>))}
        </div>
      </aside>
      <details><summary className="text-lg font-bold">60 ACTIVITIES</summary>
        <div className="space-y-1 text-base">{ARENA_ACTIVITIES.map(a=>(
          <p key={a.id}>{a.id}. {a.name} — capital ${a.capitalRequiredUsd} · {ARENA_ALT} · {ARENA_NET}</p>))}</div>
      </details>
    </section>);
};
