/* Mission Telemetry panel — Phase 1 (read-only view), extended by
 * WF-3 Telemetry Reconciliation (Priority 5).
 *
 * Shows, for each of the four mission executors, its last
 * recorded run plus the WF-3 aggregates over the retained window
 * (last 50 runs): run counts as count pairs, avg/median duration,
 * and the last-vs-previous comparison. An executor with no
 * recorded run shows NEVER RUN — never a zero, never a guessed
 * figure. A denied run renders DENIED (amber, reason named) —
 * never FAILED: a denial is neither success (no read occurred)
 * nor error (nothing failed).
 *
 * The panel reads the localStorage telemetry store
 * (mti6_mission_telemetry_v1) when it mounts and on REFRESH.
 * Runs happen on Bot Operations; this screen only reads what
 * was recorded there. No network, no executor is run from here.
 * Aggregates are derived at display time (owner ruling D-WF3-2);
 * nothing derived is ever written back.
 */
import { useState } from 'react';
import { MISSION_EXECUTORS } from '../mission-executors';
import {
  MISSION_TELEMETRY_MAX_RUNS,
  lastRunFor,
  loadTelemetryRuns,
  type MissionTelemetryRun,
} from '../mission-telemetry';
import {
  aggregateExecutorRuns,
  executorsNeverRun,
  type ExecutorRunAggregate,
} from '../telemetry-aggregates';

function fmtRunTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function fmtAge(ageMs: number | null): string {
  if (ageMs === null) return 'unknown age';
  const s = Math.floor(ageMs / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function fmtMs(ms: number): string {
  return `${Math.round(ms).toLocaleString()} ms`;
}

function statusBadge(last: MissionTelemetryRun): { text: string; color: string } {
  if (last.status === 'success') return { text: '✓ SUCCESS', color: '#32D74B' };
  if (last.status === 'denied') return { text: '⚠ DENIED', color: '#FFB020' };
  return { text: '✗ FAILED', color: '#FF453A' };
}

function ExecutorCard({
  label,
  last,
  aggregate,
}: {
  label: string;
  last: MissionTelemetryRun | null;
  aggregate: ExecutorRunAggregate | null;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#050505] p-3 space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-white">{label}</span>
        {last ? (
          <span className="font-mono text-[9px]" style={{ color: statusBadge(last).color }}>
            {statusBadge(last).text}
          </span>
        ) : (
          <span className="font-mono text-[9px] text-[#FFB020]">NEVER RUN</span>
        )}
      </div>
      {last ? (
        <>
          <p className="font-mono text-[9px] text-[#B8B8B8]">
            LAST RUN: {fmtRunTime(last.finishedAt)} ({fmtAge(aggregate?.lastRunAgeMs ?? null)}) ·
            DURATION: {last.durationMs.toLocaleString()} ms
          </p>
          {last.summary.length > 0 ? (
            <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
              {last.summary.map((c) => `${c.value.toLocaleString()} ${c.label}`).join(' · ')}
            </p>
          ) : (
            <p className="font-mono text-[9px] text-[#B8B8B8]">NO COUNTS IN THE RUN&apos;S EVIDENCE.</p>
          )}
          {last.status === 'error' && last.error && (
            <p className="font-mono text-[9px] leading-relaxed text-[#FF453A]">
              ERROR: {last.error}
            </p>
          )}
          {last.status === 'denied' && (
            <p className="font-mono text-[9px] leading-relaxed text-[#FFB020]">
              DENIED{last.error ? `: ${last.error}` : ' — NO READ OCCURRED, NOTHING FAILED.'}
            </p>
          )}
          {aggregate && (
            <>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                LAST {MISSION_TELEMETRY_MAX_RUNS} RUNS: {aggregate.runCount} RUN
                {aggregate.runCount === 1 ? '' : 'S'} · {aggregate.success} SUCCESS ·{' '}
                {aggregate.error} ERROR · {aggregate.denied} DENIED
              </p>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                {aggregate.runCount >= 2 && aggregate.avgMs !== null && aggregate.medianMs !== null
                  ? `AVG: ${fmtMs(aggregate.avgMs)} · MEDIAN: ${fmtMs(aggregate.medianMs)} OVER ${aggregate.runCount} RUNS`
                  : `DURATION: ${fmtMs(last.durationMs)} (SINGLE RUN — NOT AN AVERAGE)`}
              </p>
              {aggregate.previousRun && aggregate.durationDeltaMs !== null && (
                <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                  LAST VS PREVIOUS: {aggregate.durationDeltaMs >= 0 ? '+' : ''}
                  {aggregate.durationDeltaMs.toLocaleString()} ms (
                  {last.durationMs.toLocaleString()} vs{' '}
                  {aggregate.previousRun.durationMs.toLocaleString()} ms)
                  {aggregate.countDeltas
                    .filter((d) => d.delta !== null && d.delta !== 0)
                    .map(
                      (d) =>
                        ` · ${d.label}: ${d.delta !== null && d.delta > 0 ? '+' : ''}${d.delta}`,
                    )
                    .join('')}
                </p>
              )}
            </>
          )}
        </>
      ) : (
        <p className="font-mono text-[9px] text-[#B8B8B8]">
          NO RECORDED RUN YET — RUN IT FROM BOT OPERATIONS AND THE RESULT APPEARS HERE.
        </p>
      )}
    </div>
  );
}

export const MissionTelemetryPanel: React.FC = () => {
  const [runs, setRuns] = useState<MissionTelemetryRun[]>(() => loadTelemetryRuns());
  const aggregates = aggregateExecutorRuns(runs);
  const neverRun = executorsNeverRun(runs);
  const aggregateFor = (executorId: string): ExecutorRunAggregate | null =>
    aggregates.find((a) => a.executorId === executorId) ?? null;
  const otherAggregates = aggregates.filter(
    (a) => !MISSION_EXECUTORS.some((e) => e.id === a.executorId),
  );

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-white">
          MISSION TELEMETRY — LAST RUN PER EXECUTOR · LAST {MISSION_TELEMETRY_MAX_RUNS} RUNS
        </span>
        <button
          type="button"
          onClick={() => setRuns(loadTelemetryRuns())}
          className="flex min-h-[32px] items-center rounded border border-white/15 px-2.5 font-mono text-[9px] text-[#B8B8B8] hover:text-white"
        >
          REFRESH
        </button>
      </div>
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        EVERY RUN OF THESE EXECUTORS FROM BOT OPERATIONS (RUN, RUN ALL, AUTO-DISPATCH, STAR) IS
        RECORDED. NOTHING HERE RUNS AN EXECUTOR — THIS ONLY READS THE RECORD. COUNTS ARE
        WINDOWED TO THE LAST {MISSION_TELEMETRY_MAX_RUNS} RUNS — NEVER A LIFETIME TOTAL.
      </p>
      {MISSION_EXECUTORS.map((e) => {
        const last = lastRunFor(e.id);
        return (
          <ExecutorCard
            key={e.id}
            label={e.label}
            last={last}
            aggregate={aggregateFor(e.id)}
          />
        );
      })}
      {otherAggregates.length > 0 && (
        <>
          <p className="font-mono text-[10px] text-white pt-1">
            OTHER RECORDED EXECUTORS (NOT MISSION EXECUTORS)
          </p>
          {otherAggregates.map((a) => (
            <ExecutorCard
              key={a.executorId}
              label={a.executorId}
              last={a.lastRun}
              aggregate={a}
            />
          ))}
        </>
      )}
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        RUNS RECORDED (ALL EXECUTORS, THIS DEVICE): {runs.length} · KEPT: LAST{' '}
        {MISSION_TELEMETRY_MAX_RUNS} RUNS · EXECUTORS NEVER RUN (OF{' '}
        {MISSION_EXECUTORS.length}): {neverRun.count} · STORED LOCALLY ONLY — NOTHING LEAVES THIS
        DEVICE.
      </p>
    </div>
  );
};
