import { useState } from 'react';
import { PRACTICE_DRILLS, PRACTICE_ROSTER, PRACTICE_SCHEDULE, PRACTICE_STORAGE_KEY, practiceScore, practiceSummary, type DrillKind, type PracticeRecord } from './bot-practice';
const KINDS: DrillKind[] = ['toolbox','strategy','inventory','paper-competition'];
export function BotPracticePanel({ onClose }: { onClose: () => void }) {
  const [kind, setKind] = useState<DrillKind>('paper-competition');
  const [records, setRecords] = useState<PracticeRecord[]>(() => {
    try { const v = JSON.parse(localStorage.getItem(PRACTICE_STORAGE_KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch { return []; }
  });
  const s = practiceSummary();
  const complete = (drillId: string, bot: string) => {
    const next = [...records, { drillId, bot, doneAt: new Date().toISOString(), note: 'owner-recorded practice completion' }];
    setRecords(next);
    try { localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(next)); } catch { /* session only */ }
  };
  return (
    <section role="dialog" aria-label="Bot Practice Training Arena" className="border-b border-white/10 bg-[#070b14] p-4">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-black">🥋 Bot Practice — Training Arena</h2>
          <span className="font-mono text-xs text-[#00B7FF]">PAPER ONLY · STAR REFEREE · CAN_EXECUTE=false</span>
          <button type="button" onClick={onClose} className="ml-auto min-h-[56px] rounded-xl border border-white/30 px-5 text-base font-bold">Close</button>
        </div>
        <p className="mt-2 text-sm text-[#B8B8B8]">{s.drills} drills ({s.byKind.toolbox} toolbox · {s.byKind.strategy} strategy · {s.byKind.inventory} inventory · {s.byKind.paper} paper race). Scores come only from recorded completions — no record = NO_DATA, never 0.</p>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Practice schedule">
          {PRACTICE_SCHEDULE.map((x) => <span key={x.slot} className="rounded-xl border border-white/10 px-4 py-2 text-sm"><b>{x.slot}:</b> {x.what} <span className="font-mono text-[10px] text-[#FFB020]">{x.state}</span></span>)}
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {PRACTICE_ROSTER.map((b) => { const sc = practiceScore(b.name, records); return (
            <div key={b.id} className="rounded-xl border border-white/10 p-4">
              <b>{b.name}</b> <span className="font-mono text-[10px] text-[#00B7FF]">{b.group}</span>
              <div className="text-sm text-[#B8B8B8]">{b.role}</div>
              <div className="font-mono text-xs">{sc.state === 'NO_DATA' ? `Score NO_DATA · ${sc.assigned} drills assigned` : `Score ${sc.score}% · ${sc.completed}/${sc.assigned} recorded`}</div>
            </div>); })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Drill kinds">
          {KINDS.map((k) => <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)}
            className="min-h-[56px] rounded-xl border border-[#8B5CFF]/60 bg-[#8B5CFF]/10 px-4 text-sm font-bold">{k}</button>)}
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {PRACTICE_DRILLS.filter((d) => d.kind === kind).map((d) => (
            <article key={d.id} className="rounded-xl border border-white/10 p-4">
              <h3 className="font-bold">{d.title}</h3>
              <div className="font-mono text-xs text-[#00B7FF]">{d.bot} · {d.source}</div>
              <ol className="mt-2 list-decimal pl-5 text-sm text-[#B8B8B8]">{d.steps.map((x) => <li key={x}>{x}</li>)}</ol>
              <p className="mt-2 text-sm">Pass: {d.pass}<br />Cap: {d.cap}<br />Stop: {d.stop}</p>
              <button type="button" onClick={() => complete(d.id, d.bot)}
                className="mt-3 min-h-[56px] rounded-xl border border-[#32D74B]/60 bg-[#32D74B]/10 px-4 text-sm font-bold">Record practice done</button>
            </article>))}
        </div>
      </div>
    </section>
  );
}
