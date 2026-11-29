/* BotOpsHeader — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { Bot } from 'lucide-react';

export function BotOpsHeader({ ops }: { ops: BotOpsState }) {
  const { runningIds, starConfigured, starModel } = ops;
  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border border-[#00B7FF]/25 bg-[#101010] rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#050505] border border-[#00B7FF]/50 flex items-center justify-center text-[#00B7FF]">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-semibold tracking-wide">OPERATIONAL HUB · BOT OPERATIONS</h1>
              <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#8B5CFF]/15 border border-[#8B5CFF]/40 text-[#8B5CFF]">
                NON-CRYPTO DOMAIN
              </span>
            </div>
            <p className="text-xs text-[#B8B8B8]">3-Pane Operational Hub · Scanner, Bot Management & Command Console (Demo)</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-[#151515] border border-[#00B7FF]/40 text-[#00B7FF]">
            READ-ONLY
          </span>
          <span className="px-2.5 py-1 rounded text-[11px] font-mono bg-[#151515] border border-white/20 text-[#B8B8B8]">
            NOT CONNECTED
          </span>
        </div>
      </div>

      {/* Runtime truth band (Phase 2, step 8): STAR above the
          principals, workers beneath them — all of it record-keeping
          until a runtime connects. Nothing here is live. */}
      <div className="flex flex-col gap-2 rounded-xl border border-[#8B5CFF]/30 bg-[#101010] p-3 font-mono text-[11px] md:flex-row md:items-center md:justify-between">
        <span className="text-[#B8B8B8]">
          <span className="font-semibold text-[#8B5CFF]">STAR</span> —{' '}
          {starConfigured === null
            ? 'CHECKING…'
            : starConfigured
              ? `LIVE · ${starModel ?? 'MODEL UNNAMED'}`
              : 'DEMO · NO AI BACKEND CONNECTED'}{' '}
          · SITS ABOVE THE 12 PRINCIPALS
        </span>
        <span className="text-[#B8B8B8]">
          <span className="font-semibold text-[#8B5CFF]">TASK WORKERS</span> —
          IN-PAGE RUNTIME ENGINE (PHASE 1) · ACTIVE NOW: {runningIds.length} · REMOTE
          RUNTIME: NOT_CONNECTED
        </span>
      </div>
    </>
  );
}
