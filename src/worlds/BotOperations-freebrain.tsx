/* FreeBrainLadderSection — the bots' free-route brains
 * (owner Dec 28, 2026): many free models, limit guardrails,
 * fallback ladder, local floor. Interactive route planner is
 * a session-only SIMULATION of the decision rules — it calls
 * no provider, spends no credits, and authorizes nothing.
 * Real inference stays INFERENCE_GATED until Daniel
 * authorizes routing per provider. Data: ../free-brain-ladder. */
import { useMemo, useState, type FC } from 'react';
import {
  FREE_BRAINS,
  LIMIT_RULES,
  LADDER_TRUTH,
  freeBrainCounts,
  planBrainRoute,
  type BrainTask,
} from '../free-brain-ladder';

const TASKS: { id: BrainTask; label: string }[] = [
  { id: 'quick-chat', label: 'Quick chat' },
  { id: 'reasoning', label: 'Reasoning' },
  { id: 'code', label: 'Code / building' },
  { id: 'research', label: 'Research' },
  { id: 'vision', label: 'Vision' },
  { id: 'voice', label: 'Voice' },
  { id: 'long-context', label: 'Long context' },
];

const stateChip = (state: string): string => {
  if (state === 'LOCAL_READY') return 'border-[#00B7FF]/60 bg-[#00B7FF]/15 text-cyan-100';
  if (state === 'RECORDED_LIVE_RECHECK') return 'border-emerald-300/60 bg-emerald-400/15 text-emerald-100';
  if (state === 'EXCLUDED' || state === 'GATED') return 'border-red-400/60 bg-red-500/15 text-red-200';
  if (state === 'NOT_CONNECTED') return 'border-white/25 bg-white/5 text-white/70';
  return 'border-amber-300/60 bg-amber-400/15 text-amber-100';
};

const decisionChip = (d: string): string =>
  d === 'ANSWER'
    ? 'border-emerald-300/60 bg-emerald-400/15 text-emerald-100'
    : d === 'FALLBACK'
      ? 'border-[#00B7FF]/60 bg-[#00B7FF]/15 text-cyan-100'
      : 'border-white/25 bg-white/5 text-white/60';

export const FreeBrainLadderSection: FC = () => {
  const counts = freeBrainCounts();
  const [task, setTask] = useState<BrainTask>('reasoning');
  const [sensitive, setSensitive] = useState(false);
  const [groqUsed, setGroqUsed] = useState(20);
  const [groqCooling, setGroqCooling] = useState(false);
  const [authorized, setAuthorized] = useState<string[]>([]);
  const toggleAuth = (id: string) =>
    setAuthorized((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const route = useMemo(
    () =>
      planBrainRoute({
        task,
        sensitive,
        routingAuthorized: authorized,
        usage: [{ brainId: 'groq', usedFraction: groqUsed / 100, coolingDown: groqCooling }],
      }),
    [task, sensitive, authorized, groqUsed, groqCooling],
  );
  const brainOf = (id: string) => FREE_BRAINS.find((b) => b.id === id);

  return (
    <section aria-label="Free brain ladder" className="w-full">
      <div className="overflow-hidden rounded-3xl border border-emerald-300/40 bg-[#050505] shadow-[0_0_40px_rgba(52,211,153,0.15)]">
        <div className="border-b border-white/10 bg-[#101010] px-4 py-3 md:px-6">
          <h2 className="text-2xl font-black text-white">Free Brain Ladder — many brains, never over limits</h2>
          <p className="mt-1 text-base text-white/80">{LADDER_TRUTH.claim}</p>
          <p className="mt-2 text-sm font-bold text-amber-100">
            {counts.total} brains: {counts.localReady} local ready + {counts.recordedLive} recorded live
            (dated) + {counts.keyStored} key stored + {counts.configuredUntested} configured untested +{' '}
            {counts.notConnected} free candidates to get + {counts.gated} gated + {counts.excluded} excluded.
            Inference {LADDER_TRUTH.inference}. Execution {LADDER_TRUTH.execution}.
          </p>
        </div>

        <div className="grid gap-4 p-4 md:p-6 lg:grid-cols-2">
          <div>
            <h3 className="text-lg font-black text-white">The brains, in ladder order</h3>
            <ul className="mt-3 space-y-2">
              {[...FREE_BRAINS].sort((a, b) => a.rank - b.rank).map((b) => (
                <li key={b.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-black text-white">{b.name}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${stateChip(b.state)}`}>
                      {b.state.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-bold text-white/60">
                      {b.freeClass.replace(/_/g, ' ')} · quota {b.quota.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-white/80">{b.models}</p>
                  <p className="mt-1 text-sm text-white/70">{b.note}</p>
                  <p className="mt-1 text-sm font-bold text-cyan-100">Next: {b.nextStep}</p>
                  {b.envVar && (
                    <p className="mt-1 text-xs text-white/50">Key home: Netlify {b.envVar} (name only)</p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <h3 className="text-lg font-black text-white">Try the router (simulation, calls nothing)</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {TASKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTask(t.id)}
                    className={`min-h-[44px] rounded-full border px-3 py-2 text-sm font-bold ${
                      task === t.id
                        ? 'border-emerald-300/70 bg-emerald-400/20 text-emerald-50'
                        : 'border-white/25 bg-white/5 text-white/80'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-2 text-sm text-white/85">
                <label className="flex min-h-[44px] items-center gap-3">
                  <input type="checkbox" checked={sensitive} onChange={(e) => setSensitive(e.target.checked)} />
                  Sensitive / private data
                </label>
                <label className="flex min-h-[44px] items-center gap-3">
                  <input type="checkbox" checked={groqCooling} onChange={(e) => setGroqCooling(e.target.checked)} />
                  Groq just hit 429 (cooling down)
                </label>
                <label className="block">
                  Groq daily cap used: {groqUsed}% (switch down at 80%)
                  <input
                    type="range" min={0} max={100} value={groqUsed}
                    onChange={(e) => setGroqUsed(Number(e.target.value))}
                    className="mt-1 w-full"
                  />
                </label>
              </div>
              <p className="mt-3 text-sm font-bold text-white/85">
                Simulate Daniel authorizing routing (real authorization is Daniel's ruling, not this tap):
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {FREE_BRAINS.filter((b) =>
                  ['groq', 'openrouter-free', 'gemini', 'ollama-cloud', 'edenai'].includes(b.id),
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleAuth(b.id)}
                    className={`min-h-[44px] rounded-full border px-3 py-2 text-sm font-bold ${
                      authorized.includes(b.id)
                        ? 'border-emerald-300/70 bg-emerald-400/20 text-emerald-50'
                        : 'border-white/25 bg-white/5 text-white/80'
                    }`}
                  >
                    {authorized.includes(b.id) ? '✓ ' : ''}{b.name}
                  </button>
                ))}
              </div>
              <ol className="mt-4 space-y-2">
                {route.map((step) => (
                  <li key={step.brainId} className="flex flex-wrap items-start gap-2 rounded-xl border border-white/10 bg-black/40 p-2">
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${decisionChip(step.decision)}`}>
                      {step.decision}
                    </span>
                    <span className="text-sm text-white/85">
                      <strong className="text-white">{brainOf(step.brainId)?.name ?? step.brainId}</strong>
                      {' — '}{step.reason}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <h3 className="text-lg font-black text-white">Limit rules — never over</h3>
              <ul className="mt-2 space-y-2">
                {LIMIT_RULES.map((r) => (
                  <li key={r.id} className="text-sm text-white/85">
                    <strong className="text-white">{r.title}:</strong> {r.rule}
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
