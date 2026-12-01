/* Mission Telemetry panel — Phase 1 (read-only view).
 *
 * Shows, for each of the four mission executors, its last
 * recorded run: when it ran, how long it took, whether it
 * succeeded, and the counts its own evidence reported. An
 * executor with no recorded run shows NEVER RUN — never a
 * zero, never a guessed figure.
 *
 * The panel reads the localStorage telemetry store
 * (mti6_mission_telemetry_v1) when it mounts and on REFRESH.
 * Runs happen on Bot Operations; this screen only reads what
 * was recorded there. No network, no executor is run from here.
 */
import { useState } from 'react';
import { MISSION_EXECUTORS } from '../mission-executors';
import {
  MISSION_TELEMETRY_MAX_RUNS,
  loadTelemetryRuns,
  type MissionTelemetryRun,
} from '../mission-telemetry';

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

function lastRunFor(runs: MissionTelemetryRun[], executorId: string): MissionTelemetryRun | null {
  for (let i = runs.length - 1; i >= 0; i -= 1) {
    if (runs[i].executorId === executorId) return runs[i];
  }
  return null;
}

export const MissionTelemetryPanel: React.FC = () => {
  const [runs, setRuns] = useState<MissionTelemetryRun[]>(() => loadTelemetryRuns());

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-white">MISSION TELEMETRY — LAST RUN PER EXECUTOR</span>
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
        RECORDED. NOTHING HERE RUNS AN EXECUTOR — THIS ONLY READS THE RECORD.
      </p>
      {MISSION_EXECUTORS.map((e) => {
        const last = lastRunFor(runs, e.id);
        return (
          <div key={e.id} className="rounded-lg border border-white/10 bg-[#050505] p-3 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-white">{e.label}</span>
              {last ? (
                <span
                  className="font-mono text-[9px]"
                  style={{ color: last.status === 'success' ? '#32D74B' : '#FF453A' }}
                >
                  {last.status === 'success' ? '✓ SUCCESS' : '✗ FAILED'}
                </span>
              ) : (
                <span className="font-mono text-[9px] text-[#FFB020]">NEVER RUN</span>
              )}
            </div>
            {last ? (
              <>
                <p className="font-mono text-[9px] text-[#B8B8B8]">
                  LAST RUN: {fmtRunTime(last.finishedAt)} · DURATION: {last.durationMs.toLocaleString()} ms
                </p>
                {last.summary.length > 0 ? (
                  <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                    {last.summary
                      .map((c) => `${c.value.toLocaleString()} ${c.label}`)
                      .join(' · ')}
                  </p>
                ) : (
                  <p className="font-mono text-[9px] text-[#B8B8B8]">
                    NO COUNTS IN THE RUN&apos;S EVIDENCE.
                  </p>
                )}
                {last.error && (
                  <p className="font-mono text-[9px] leading-relaxed text-[#FF453A]">
                    ERROR: {last.error}
                  </p>
                )}
              </>
            ) : (
              <p className="font-mono text-[9px] text-[#B8B8B8]">
                NO RECORDED RUN YET — RUN IT FROM BOT OPERATIONS AND THE RESULT APPEARS HERE.
              </p>
            )}
          </div>
        );
      })}
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        RUNS RECORDED (ALL EXECUTORS, THIS DEVICE): {runs.length} · KEPT: LAST{' '}
        {MISSION_TELEMETRY_MAX_RUNS} RUNS · STORED LOCALLY ONLY — NOTHING LEAVES THIS DEVICE.
      </p>
    </div>
  );
};
