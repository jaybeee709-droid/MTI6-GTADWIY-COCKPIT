/**
 * Bot Ops depth board (Overnight Lane 37, 2026-12-15):
 * Departments board, worker-adapter orphan bucket, heartbeat
 * board. Reads the one governed worker store (mti6_workers_v1)
 * through the adapter in bot-ops-depth; re-ages every 15s so an
 * ACTIVE worker goes STALE on screen when its beat ages out.
 *
 * Honesty: WORKERS ACTIVE = fresh heartbeat <=60s only; orphans
 * named, never silently filtered; department assignment NOT
 * RECORDED reads UNKNOWN; divisions are attributes, never
 * principals (roster stays 1+12+7=20). Colour law: violet
 * STAR/AI, amber orphan caution, green verified-fresh only,
 * no red on this board.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { listWorkers } from '../runtime-core';
import { loadMissions } from '../missions';
import { TRIBES } from '../workforce/tribes';
import {
  adaptRuntimeWorker,
  deriveDepartmentBoard,
  deriveHeartbeatBoard,
  deriveOrphanBucket,
  type BotOpsWorkerRow,
  type DivisionInput,
} from '../bot-ops-depth';

const VIOLET = '#8B5CFF';
const GOLD = '#D9A441';
const GREEN = '#32D74B';
const AMBER = '#FFB020';
const CYAN = '#00B7FF';

const DIVISIONS: DivisionInput[] = TRIBES.flatMap((t) =>
  t.divisions.map((d) => ({
    tribeId: t.id,
    tribeName: t.name,
    divisionId: d.id,
    divisionName: d.name,
    reconciliationPending: d.reconciliationPending,
  })),
);

export const BotOpsDepthPanel: React.FC = () => {
  const [now, setNow] = useState(() => Date.now());
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => { setNow(Date.now()); setTick((n) => n + 1); }, 15_000);
    return () => clearInterval(t);
  }, []);

  const { heartbeat, orphans, departments } = useMemo(() => {
    void tick; // re-read stores on each re-age tick
    const rows = listWorkers()
      .map((w) => adaptRuntimeWorker(w))
      .filter((r): r is BotOpsWorkerRow => r !== null);
    let missionIds: ReadonlySet<string> | null = null;
    try {
      const missions = loadMissions();
      missionIds = new Set(missions.map((m) => m.id));
    } catch {
      missionIds = null; // unreadable: dangling not judged (UNKNOWN)
    }
    return {
      heartbeat: deriveHeartbeatBoard(rows, now),
      orphans: deriveOrphanBucket(rows, missionIds),
      departments: deriveDepartmentBoard(DIVISIONS, rows),
    };
  }, [now, tick]);

  return (
    <section
      id="bot-ops-depth"
      className="rounded-2xl border p-4 space-y-4"
      style={{ borderColor: `${VIOLET}55`, background: 'rgba(10,16,40,0.72)' }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-bold tracking-widest" style={{ color: VIOLET }}>
          BOT OPS DEPTH — DEPARTMENTS · ORPHANS · HEARTBEAT
        </h2>
        <span className="text-[10px] px-2 py-1 rounded-full border" style={{ color: CYAN, borderColor: `${CYAN}66` }}>
          mti6_workers_v1
        </span>
      </div>

      {/* Heartbeat board — fresh only counts ACTIVE */}
      <div className="space-y-2">
        <p className="text-xs font-semibold" style={{ color: heartbeat.workersActive > 0 ? GREEN : AMBER }}>
          {heartbeat.line}
        </p>
        {heartbeat.rows.length === 0 ? (
          <p className="text-xs text-slate-400">
            No worker records recorded. Solomon (JUDAH, MANUAL, archive-only) is a spec until the
            owner spawns it with a real mission — no worker is invented here.
          </p>
        ) : (
          <ul className="space-y-1">
            {heartbeat.rows.map((r) => (
              <li key={r.workerId} className="flex flex-wrap gap-x-2 text-xs min-h-[44px] items-center">
                <span className="font-semibold text-slate-100">{r.name}</span>
                <span style={{ color: r.state === 'ACTIVE_FRESH' ? GREEN : AMBER }}>{r.line}</span>
                <span className="text-slate-500">{r.source}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Orphan bucket — named, never silently filtered */}
      <div className="space-y-2">
        <p className="text-xs font-semibold" style={{ color: orphans.rows.length > 0 ? AMBER : CYAN }}>
          {orphans.line}
        </p>
        {orphans.rows.length > 0 && (
          <ul className="space-y-1">
            {orphans.rows.map((o, i) => (
              <li key={`${o.workerId}-${o.category}-${i}`} className="text-xs min-h-[44px] flex flex-wrap items-center gap-x-2">
                <span className="font-semibold" style={{ color: AMBER }}>{o.category}</span>
                <span className="text-slate-100">{o.name}</span>
                <span className="text-slate-400">{o.line}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-[11px] text-slate-500">
          Department assignment: {orphans.departmentState === 'RECORDED' ? 'RECORDED on worker rows' : 'NOT RECORDED (UNKNOWN) — not bucketed as an orphan count until persisted'}.
          Server-tick workers are scoped in the Worker Runtime section, not summed here.
        </p>
      </div>

      {/* Departments board — registered structure, recorded evidence */}
      <div className="space-y-2">
        <p className="text-xs font-semibold" style={{ color: GOLD }}>{departments.line}</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {departments.rows.map((d) => (
            <div
              key={`${d.tribeId}-${d.divisionId}`}
              className="rounded-xl border border-slate-700/60 p-3 min-h-[44px]"
            >
              <p className="text-xs font-semibold text-slate-100">
                {d.divisionName} <span className="text-slate-500">· {d.tribeName}</span>
              </p>
              <p className="text-[11px] text-slate-400">{d.line}</p>
              {d.reconciliationPending && (
                <p className="text-[11px]" style={{ color: AMBER }}>
                  Reconciliation OPEN — carried, not settled.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
