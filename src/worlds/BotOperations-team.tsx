/* TeamLoopSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { Bot } from 'lucide-react';

export function TeamLoopSection({ ops }: { ops: BotOpsState }) {
  const { assignedCount, radarBusy, doRadarRun, radar, starConfigured, starModel, dryRunBusy, dryRunMsg, doLoopDryRun, loopCandidates, loopDesk, loopRuns, loopOpenTasks, loopDryRuns } = ops;
  return (
    <>
      {/* TEAM LOOP (v242) — the bot team as ONE working loop:
          Radar finds → Tribe is assigned → runtime runs →
          evidence lands in Bot Memory → STAR sees it → dry-run
          evaluates → the owner approves. Every count is read
          from the real stores at render; nothing here is a live
          claim and nothing here executes. */}
      <div className="rounded-xl border border-[#8B5CFF]/40 bg-[#101010] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">
            TEAM LOOP — RADAR → TRIBE → RUNS → STAR → DRY-RUN → OWNER
          </span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">ONE LOOP · PAGE-OPEN ONLY · NOTHING HERE EXECUTES</span>
        </div>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-lg border border-white/10 bg-[#050505] p-3">
            <p className="font-mono text-[10px] text-[#8B5CFF]">1 · RADAR</p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-white">
              {radar.totalSignals} signal(s) · {loopCandidates.length} candidate(s)
            </p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">{radar.dispatchedOpen} work order(s) open</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#050505] p-3">
            <p className="font-mono text-[10px] text-[#8B5CFF]">2 · TRIBE TASKS</p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-white">{loopOpenTasks} open task(s)</p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">{assignedCount} principal(s) assigned</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#050505] p-3">
            <p className="font-mono text-[10px] text-[#8B5CFF]">3 · RUNS</p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-white">
              {loopRuns.completed} completed / {loopRuns.recorded} recorded
            </p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">evidence in Bot Memory</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#050505] p-3">
            <p className="font-mono text-[10px] text-[#8B5CFF]">4 · STAR</p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-white">
              {starConfigured === null ? 'CHECKING…' : starConfigured ? 'LIVE' : 'DEMO'}
            </p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">
              {starConfigured === true ? (starModel ?? 'model unnamed') : 'answers from the records'}
            </p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#050505] p-3">
            <p className="font-mono text-[10px] text-[#8B5CFF]">5 · DRY-RUN</p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-white">{loopDryRuns} dry-run(s) recorded</p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">paper only — never a trade</p>
          </div>
          <div className="rounded-lg border border-white/10 bg-[#050505] p-3">
            <p className="font-mono text-[10px] text-[#8B5CFF]">6 · OWNER</p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-white">
              {loopDesk.prepared} prepared · {loopDesk.approved} approved · {loopDesk.handedOff} handed off
            </p>
            <p className="font-mono text-[9px] text-[#B8B8B8]">
              {loopDesk.prepared > 0 ? 'AWAITING YOUR APPROVAL' : 'nothing awaiting approval'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void doRadarRun()}
            disabled={radarBusy}
            className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
          >
            {radarBusy ? 'RADAR RUNNING…' : '▶ RUN MONEY RADAR'}
          </button>
          <button
            type="button"
            onClick={() => void doLoopDryRun()}
            disabled={dryRunBusy}
            className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
          >
            {dryRunBusy ? 'DRY-RUNNING…' : '▶ RUN DRY-RUN'}
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            {loopCandidates.length > 0
              ? `STRONGEST CANDIDATE: ${loopCandidates[0].asset} · ${loopCandidates[0].boardState} · EVIDENCE ${loopCandidates[0].evidenceCount} · ${loopCandidates[0].freshness}`
              : 'NO RADAR CANDIDATES YET — RUN MONEY RADAR FIRST.'}
          </span>
        </div>
        {dryRunMsg && <p className="font-mono text-[10px] leading-relaxed text-white">{dryRunMsg}</p>}
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          THE LOOP, END TO END: MONEY RADAR FINDS WHAT IS CHANGING · THE TRIBE RESEARCHES AND
          VERIFIES IT · THE RUNTIME RUNS THE CHECKS WHILE THIS PAGE IS OPEN · EVIDENCE LANDS IN
          BOT MEMORY · STAR SAYS WHAT DESERVES ATTENTION · THE DRY-RUN SHOWS WHAT WOULD HAVE
          HAPPENED · DANIEL APPROVES EACH PREPARED ACTION HIMSELF. NOTHING IN THIS LOOP SIGNS,
          SENDS, OR MOVES FUNDS.
        </p>
      </div>
    </>
  );
}
