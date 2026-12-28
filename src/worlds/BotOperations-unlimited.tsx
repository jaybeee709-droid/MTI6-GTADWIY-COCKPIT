/* UnlimitedWorkersSection — Daniel ruled "Make them
 * unlimited" (Dec 28, 2026). Design-unlimited roster,
 * honest scheduler window, queue-never-drop. The spawn
 * planner is a session-only SIMULATION: runtime OFF,
 * nothing spawns live, no provider is called.
 * Data: ../unlimited-workers. */
import { useMemo, useState, type FC } from 'react';
import {
  HONEST_CAPS,
  HOST_WINDOWS,
  SPAWNERS,
  UNLIMITED_RULES,
  UNLIMITED_TRUTH,
  planSpawn,
  type HostProfile,
} from '../unlimited-workers';

const PRESETS = [10, 50, 500, 5000, 100000];

export const UnlimitedWorkersSection: FC = () => {
  const [requested, setRequested] = useState(500);
  const [host, setHost] = useState<HostProfile>('galaxy-phone');
  const plan = useMemo(() => planSpawn(requested, host), [requested, host]);

  return (
    <section aria-label="Unlimited workers" className="w-full">
      <div className="overflow-hidden rounded-3xl border border-amber-300/40 bg-[#050505] shadow-[0_0_40px_rgba(251,191,36,0.15)]">
        <div className="border-b border-white/10 bg-[#101010] px-4 py-3 md:px-6">
          <h2 className="text-2xl font-black text-white">Unlimited Workers — no roster cap</h2>
          <p className="mt-1 text-base text-white/80">{UNLIMITED_TRUTH.claim}</p>
          <p className="mt-2 text-sm font-bold text-amber-100">
            Design {UNLIMITED_TRUTH.design} · roster cap {UNLIMITED_TRUTH.rosterCap} · depth cap{' '}
            {UNLIMITED_TRUTH.spawnDepthCap} · queue {UNLIMITED_TRUTH.queueCap}. Runtime{' '}
            {UNLIMITED_TRUTH.runtime}. Execution {UNLIMITED_TRUTH.execution}. Galaxy window{' '}
            {UNLIMITED_TRUTH.galaxyWindow}.
          </p>
        </div>

        <div className="grid gap-4 p-4 md:p-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-black text-white">Who can spawn — all unlimited</h3>
              <ul className="mt-3 space-y-2">
                {SPAWNERS.map((s) => (
                  <li key={s.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                    <p className="text-base font-black text-white">{s.who}</p>
                    <p className="mt-1 text-sm text-emerald-100">{s.canSpawn}</p>
                    <p className="mt-1 text-sm text-white/70">Window limit: {s.limit}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <h3 className="text-lg font-black text-white">Unlimited rules</h3>
              <ul className="mt-2 space-y-2">
                {UNLIMITED_RULES.map((r) => (
                  <li key={r.id} className="text-sm text-white/85">
                    <strong className="text-white">{r.title}:</strong> {r.rule}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <h3 className="text-lg font-black text-white">Try spawning (simulation, spawns nothing live)</h3>
              <p className="mt-1 text-sm text-white/70">
                Pick how many workers. Every number is accepted — design cap NONE. The window runs
                first, the rest queue in waves. Runtime OFF, so this is the plan only.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRequested(n)}
                    className={`min-h-[44px] rounded-full border px-3 py-2 text-sm font-bold ${
                      requested === n
                        ? 'border-amber-300/70 bg-amber-400/20 text-amber-50'
                        : 'border-white/25 bg-white/5 text-white/80'
                    }`}
                  >
                    {n.toLocaleString()} workers
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(Object.keys(HOST_WINDOWS) as HostProfile[]).map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHost(h)}
                    className={`min-h-[44px] rounded-full border px-3 py-2 text-sm font-bold ${
                      host === h
                        ? 'border-[#00B7FF]/70 bg-[#00B7FF]/20 text-cyan-50'
                        : 'border-white/25 bg-white/5 text-white/80'
                    }`}
                  >
                    {HOST_WINDOWS[h].label}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center sm:grid-cols-3">
                {[
                  ['Requested', plan.requested.toLocaleString()],
                  ['Design cap', plan.designCap],
                  ['Window', String(plan.window)],
                  ['First wave', String(plan.runningFirstWave)],
                  ['Queued', plan.queuedAfterFirstWave.toLocaleString()],
                  ['Waves', plan.waves.toLocaleString()],
                  ['Dropped', String(plan.dropped)],
                  ['Refused', String(plan.refused)],
                  ['State', 'QUEUED · RUNTIME OFF'],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-black/40 p-2">
                    <p className="text-xs font-bold text-white/60">{label}</p>
                    <p className="text-base font-black text-white">{value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm font-bold text-amber-100">{plan.note}</p>
              <p className="mt-1 text-sm text-white/70">
                Window truth: {HOST_WINDOWS[host].truth}. Planning defaults are not measurements.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <h3 className="text-lg font-black text-white">Honest caps — window only, never roster</h3>
              <ul className="mt-2 space-y-2">
                {HONEST_CAPS.map((c) => (
                  <li key={c.id} className="text-sm text-white/85">
                    <strong className="text-white">{c.cap}:</strong> {c.truth}.{' '}
                    <span className="text-cyan-100">Scales: {c.howItScales}.</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
