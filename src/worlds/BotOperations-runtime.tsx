/* WorkerRuntimeSection — JSX section moved verbatim from BotOperations.tsx (v263 split).
 * Receives the whole operations state as `ops` and destructures only
 * the names this section references. No JSX, wording, or behaviour change. */
import type { BotOpsState } from './BotOperations-core';
import { SPACE_BG } from './CryptoWorld';
import { EXECUTORS, executorById } from '../worker-runtime';
import { useEffect, useState } from 'react';
import { fetchServerBotStatus, runServerBotTickNow, type ServerBotStatus } from '../server-bot-runtime';

/* SERVER BOT RUNTIME (2026-12-12, Daniel: "Server bots now") —
 * STAR/Tribe practice+research ticks running server-side in a
 * Netlify Function, recorded in Netlify Blobs. Honest state:
 * the Netlify schedule fires only on published production;
 * preview ticks are driven by the Muse scheduled worker or
 * the button below (rate-limited server-side). Execution
 * DISABLED — observation and practice signals only. */
function ServerBotRuntimeSection() {
  const [status, setStatus] = useState<ServerBotStatus | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const refresh = async () => setStatus(await fetchServerBotStatus());
  useEffect(() => { void refresh(); }, []);
  const tick = async () => {
    setBusy(true);
    const r = await runServerBotTickNow();
    setBusy(false);
    if (!r) setMsg('TICK FAILED — gateway unreachable; nothing recorded as done.');
    else if (!r.ran) setMsg(`TOO SOON — last server tick ${r.lastRunAt ?? 'UNKNOWN'}, next allowed ${r.nextAllowedAt ?? 'UNKNOWN'} (5-minute server rate limit).`);
    else setMsg(`SERVER TICK #${r.run?.tickIndex} COMPLETE — ${r.run?.tasks.length} Tribe tasks recorded server-side.`);
    await refresh();
  };
  const latest = status?.latest ?? null;
  return (
    <div className="rounded-xl border border-[#8B5CFF]/40 p-4 space-y-3" style={SPACE_BG}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#8B5CFF]">SERVER BOT RUNTIME — NETLIFY FUNCTION + BLOBS</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          STATE: {status ? status.state : 'LOADING'} · TICKS: {status?.tickCount ?? 'UNKNOWN'} ·
          LAST: {status?.lastRunAt ?? 'NEVER'} · EXECUTION: DISABLED
        </span>
      </div>
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        STAR SUPERVISES ALL 12 TRIBE PRINCIPALS + 12 WORKERS ON THE SERVER — DEX PRACTICE,
        PAIR/POOL/RPC/NETWORK/MARKET RESEARCH — WHILE THIS PAGE IS CLOSED. SCHEDULE */15
        FIRES ONLY ON PUBLISHED PRODUCTION (NETLIFY RULE); PREVIEW TICKS ARE DRIVEN BY
        THE MUSE SCHEDULED WORKER OR THE BUTTON BELOW UNTIL A PRODUCTION/VPS RULING.
        PRACTICE SIGNALS ARE WOULD_WATCH / WOULD_SKIP — NO ORDERS, NO FILLS, NO EARNINGS. EACH PRINCIPAL ALSO RUNS A RECORDED API DISCOVERY/ACQUISITION TASK (CRYPTO / EARNINGS / WORLD): KEYLESS PROBED LIVE, FREE-KEY QUEUED FOR EXISTING-ACCOUNT CHECK → VAULT SIGNUP → NETLIFY ENV. NO BYPASS, CARD, KYC OR PAID TIER.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void tick()}
          disabled={busy}
          className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
        >
          ▶ RUN SERVER TICK NOW
        </button>
        <button
          type="button"
          onClick={() => void refresh()}
          className="flex min-h-[44px] items-center rounded border border-white/20 px-3 font-mono text-[10px] text-white"
        >
          REFRESH SERVER STATE
        </button>
        {msg && <span className="font-mono text-[9px] text-[#B8B8B8]">{msg}</span>}
      </div>
      {latest ? (
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] text-white">
            LATEST SERVER TICK #{latest.tickIndex} · {latest.trigger} · {latest.deployContext} · {latest.finishedAt}
          </p>
          {status?.practiceEvidence && (
            <p className="font-mono text-[9px] text-[#B8B8B8]">
              PRACTICE EVIDENCE (RECORDED HISTORY): {status.practiceEvidence.ticksRecorded} TICK(S) · {status.practiceEvidence.tasksRecorded} TASK(S) · WOULD_WATCH {status.practiceEvidence.wouldWatch} · WOULD_SKIP {status.practiceEvidence.wouldSkip} · QUOTE OBSERVATIONS {status.practiceEvidence.quoteObservations} · LAST QUOTE {status.practiceEvidence.lastQuoteUsdc === null ? 'UNKNOWN' : `${status.practiceEvidence.lastQuoteUsdc.toFixed(6)} USDC/SOL`} — COUNTS OF RECORDS ONLY, NO SCORE/WINRATE/P&L.
            </p>
          )}
          {status?.practiceEvidence?.byPrincipal && status.practiceEvidence.tasksRecorded > 0 && (
            <p className="font-mono text-[9px] text-[#B8B8B8]">
              PER-PRINCIPAL RECORDED EVIDENCE (CANONICAL ORDER, NEVER RANKED):{' '}
              {status.practiceEvidence.byPrincipal
                .map((x) => `${x.principal} ${x.tasks} TASK(S) · OBS ${x.byState.OBSERVED ?? 0} · NO_DATA ${x.byState.NO_DATA ?? 0} · KINDS ${x.kinds.length} · LESSON CANDIDATES ${x.lessonCandidates}`)
                .join(' · ')}
              {status.practiceEvidence.kindCoverage
                ? ` · TASK-KIND COVERAGE ${status.practiceEvidence.kindCoverage.recorded.length}/${status.practiceEvidence.kindCoverage.totalKinds}${status.practiceEvidence.kindCoverage.notYetRecorded.length ? ` · NOT YET RECORDED: ${status.practiceEvidence.kindCoverage.notYetRecorded.join(', ')}` : ''}`
                : ''}
            </p>
          )}
          {!!status?.practiceEvidence?.lessonCandidateSummary?.length && (
            <p className="font-mono text-[9px] text-[#FFB020]">
              LESSON CANDIDATES FROM RECORDED TICKS (NOT YET LESSONS LEARNED):{' '}
              {status.practiceEvidence.lessonCandidateSummary.slice(0, 6)
                .map((c) => `${c.kind} ${c.state} ×${c.count} (${c.principals.join('/') || 'PRINCIPAL UNKNOWN'}${c.lastTickIndex !== null ? `, LAST TICK #${c.lastTickIndex}` : ''})`)
                .join(' · ')}
            </p>
          )}
          {latest.practiceEvidenceSummary && (
            <p className="font-mono text-[9px] text-[#FFB020]">
              THIS TICK: {Object.entries(latest.practiceEvidenceSummary.byState).map(([k, v]) => `${k} ${v}`).join(' · ')} · QUOTE DELTA {latest.practiceEvidenceSummary.quoteDeltaPct === null ? 'UNKNOWN (needs two measured quotes)' : `${latest.practiceEvidenceSummary.quoteDeltaPct >= 0 ? '+' : ''}${latest.practiceEvidenceSummary.quoteDeltaPct.toFixed(3)}%`} · {latest.practiceEvidenceSummary.lessonCandidates.length} LESSON CANDIDATE(S) RECORDED (NOT YET LESSONS LEARNED)
            </p>
          )}
          {latest.harvesterSummary && (
            <p className="font-mono text-[9px] text-[#00B7FF]">
              HARVESTER ROTATION (STAR SUPERVISES): {latest.harvesterSummary.lanesCovered}/{latest.harvesterSummary.laneCount} LANES COVERED · {latest.harvesterSummary.rotation.toUpperCase()} · LAWFUL PUBLIC ONLY — ASSIGNMENT IS A RECORDED TASK, NOT CLAIMED ACTIVITY.
            </p>
          )}
          {latest.apiDiscoverySummary && (
            <p className="font-mono text-[9px] text-[#00B7FF]">
              API DISCOVERY (STAR SUPERVISES): {latest.apiDiscoverySummary.keylessObserved} KEYLESS OBSERVED · {latest.apiDiscoverySummary.freeKeyQueued} FREE-KEY QUEUED · CATALOG {latest.apiDiscoverySummary.catalogSize}
            </p>
          )}
          {latest.tasks.map((t, i) => (
            <div key={i} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
              <p className="font-mono text-[10px] text-white">
                {t.principal} · {t.workerId ?? 'WORKER UNKNOWN'} · {t.label} · {t.state}
                {t.practiceSignal ? ` · ${t.practiceSignal}` : ''}
              </p>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">{t.evidence}</p>
              {t.harvester && (
                <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                  HARVEST {t.harvester.laneId} · {t.harvester.domain} · {t.harvester.collectorRole} (assignment only) · {t.harvester.sourceType} · {t.harvester.refreshTier} — {t.harvester.collects}
                </p>
              )}
              {t.apiDiscovery && (
                <p className="font-mono text-[9px] leading-relaxed text-[#00B7FF]">
                  API {t.apiDiscovery.domain} · {t.apiDiscovery.provider} · {t.apiDiscovery.costClass} · {t.apiDiscovery.acquisitionState} — {t.apiDiscovery.evidence}
                </p>
              )}
              {t.practiceNote && (
                <p className="font-mono text-[9px] leading-relaxed text-[#FFB020]">{t.practiceNote}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          NO SERVER TICK RECORDED YET — press RUN SERVER TICK NOW or wait for the
          scheduled worker. NOTHING IS CLAIMED UNTIL A TICK RECORDS ITSELF.
        </p>
      )}
    </div>
  );
}

export function WorkerRuntimeSection({ ops }: { ops: BotOpsState }) {
  const { runningIds, runLog, doRunAll, completedRuns, autoDispatch, setAutoDispatch, continuousDiscovery, setContinuousDiscovery, discoveryMsg } = ops;
  return (
    <>
      <ServerBotRuntimeSection />
      {/* WORKER RUNTIME (v171) — the in-page engine, phase 1.
          It executes the executor kinds below against the
          platform's own data and pipelines, in this page, only
          while the page is open. Runs are real: the evidence on
          a completed task is the run's own output, and each
          completed run writes one governed Bot Memory record. */}
      <div className="rounded-xl border border-white/10 p-4 space-y-3" style={SPACE_BG}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-[#8B5CFF]">WORKER RUNTIME — IN-PAGE ENGINE</span>
          <span className="font-mono text-[10px] text-[#B8B8B8]">
            ENGINE: LOADED · RUNS ONLY WHILE THIS PAGE IS OPEN · ACTIVE NOW: {runningIds.length} ·
            RUNS THIS SESSION: {runLog.length}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void doRunAll()}
            disabled={runningIds.length > 0}
            className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50"
          >
            ▶ RUN ALL QUEUED RUNTIME TASKS
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            OR ASK STAR: “RUN A PRICE CHECK” — HE RECORDS AND RUNS THE TASK HIMSELF.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoDispatch((v) => !v)}
            className="flex min-h-[44px] items-center rounded border px-3 font-mono text-[10px] text-white"
            style={{ borderColor: autoDispatch ? '#32D74B' : 'rgba(255,255,255,0.2)' }}
          >
            AUTO-DISPATCH: {autoDispatch ? 'ON' : 'OFF'}
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            WHILE ON AND THIS PAGE IS OPEN, QUEUED RUNTIME TASKS RUN ON THEIR OWN — CHECKED
            EVERY MINUTE. CLOSING THE PAGE STOPS IT. IT NEVER RUNS FINANCIAL ACTIONS.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setContinuousDiscovery((v) => !v)}
            className="flex min-h-[44px] items-center rounded border px-3 font-mono text-[10px] text-white"
            style={{ borderColor: continuousDiscovery ? '#32D74B' : 'rgba(255,255,255,0.2)' }}
          >
            CONTINUOUS DISCOVERY: {continuousDiscovery ? 'ON' : 'OFF'}
          </button>
          <span className="font-mono text-[9px] text-[#B8B8B8]">
            WHILE ON AND THIS PAGE IS OPEN, THE DISCOVERY SCANS ROTATE ON THEIR OWN — MONEY
            RADAR → DEX → BRIDGE → POOL+VAULT → OPPORTUNITY → CATALOGUE → DRY-RUN, ONE EVERY FIVE
            MINUTES, EACH RECORDED AS A TASK WITH EVIDENCE. CLOSING THE PAGE STOPS IT.
          </span>
        </div>
        {discoveryMsg && (
          <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            LATEST ROTATION RUN: {discoveryMsg}
          </p>
        )}
        <div className="grid gap-2 md:grid-cols-2">
          {EXECUTORS.map((e) => (
            <div key={e.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
              <p className="font-mono text-[11px] text-white">{e.label}</p>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">{e.does}</p>
            </div>
          ))}
        </div>
        <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          COMPLETED RUNS — ALL TIME, FROM THE TASK STORE: {completedRuns.length}
          {completedRuns.length > 0 && completedRuns[0].completionEvidence
            ? ` · LATEST: ${completedRuns[0].title} — ${completedRuns[0].completionEvidence}`
            : ''}
        </p>
        {runLog.length === 0 ? (
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            NO RUNS YET THIS SESSION — record a task with a runtime executor above and press RUN.
            NOTHING RUNS ON ITS OWN, AND NOTHING RUNS WHILE THE PAGE IS CLOSED.
          </p>
        ) : (
          <div className="space-y-1.5">
            {runLog.map((r, i) => (
              <div key={i} className="rounded border border-white/10 bg-[#050505] px-3 py-2">
                <p className="font-mono text-[10px] text-white">
                  {r.outcome === 'COMPLETE' ? '✓' : '✗'} {r.title} ·{' '}
                  {executorById(r.executor)?.label ?? r.executor} · {r.outcome} ·{' '}
                  {new Date(r.finishedAt).toLocaleTimeString('en-US', { hour12: false })}
                </p>
                <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">{r.evidence}</p>
              </div>
            ))}
          </div>
        )}
        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          EVERY COMPLETED RUN WRITES ONE BOT MEMORY RECORD (ASSIGNMENT_OUTCOME, UNVERIFIED,
          SOURCE: WORKER-RUNTIME) — THE MEMORY LAYER'S FIRST GOVERNED PRODUCER. THE ENGINE
          PERFORMS RESEARCH AND CHECKS ONLY; IT SIGNS NOTHING, SENDS NOTHING, AND MOVES NO
          FUNDS — THE LADDER STILL ENDS AT PREPARED.
        </p>
      </div>
    </>
  );
}
