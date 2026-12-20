// Cloud Operations panel — lazy chunk, shell surface (screens stay 25).
// Registry + simulated failover only. No connect/provision/fund buttons.
import { useMemo, useState } from 'react';
import { Cloud, PauseCircle, PlayCircle, ShieldCheck, X } from 'lucide-react';
import {
  CLOUD_PANELS, COST_POLICY, EXCLUDED_GPU, PROVIDER_REGISTRY, VPS_ONBOARDING_TEMPLATE,
  continuitySummary, newFailoverState, routeSimulated, type BackendNode,
} from './cloud-continuity';
const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-4 text-sm font-bold';
const SIM_NODES: BackendNode[] = [
  { id:'railway-1', priority:1, healthy:true, version:'sim-1' },
  { id:'railway-2', priority:2, healthy:true, version:'sim-1' },
  { id:'approved-vps', priority:3, healthy:true, version:'sim-1' },
];
export function CloudOperations({ onClose }: { onClose: () => void }) {
  const [paused, setPaused] = useState(false);
  const [down, setDown] = useState<string[]>([]);
  const [log, setLog] = useState<string[]>([]);
  const sum = useMemo(() => continuitySummary(), []);
  const runSim = () => {
    const nodes = SIM_NODES.map((n) => ({ ...n, healthy: !down.includes(n.id) }));
    const r = routeSimulated(nodes, { id:'sim', idempotent:true, correlationId:'sim-1', expectedVersion:'sim-1', authorized:true },
      { ...newFailoverState(), emergencyPaused: paused });
    setLog([`Outcome: ${r.outcome}${r.backendId ? ` via ${r.backendId}` : ''} (SIMULATED)`, ...r.audit]);
  };
  return (
    <div role="dialog" aria-label="Cloud Operations" className="fixed z-50 overflow-y-auto rounded-2xl border bg-[#0A0A0A] p-3 text-white shadow-2xl" style={{left:8,right:8,bottom:8,top:64,borderColor:'rgba(0,183,255,.4)'}}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold"><Cloud className="h-5 w-5 text-[#00B7FF]" /> Cloud Operations — Multi-Cloud Continuity</h2>
        <button type="button" onClick={onClose} aria-label="Close Cloud Operations" className={`${btn} border-white/25`}><X className="h-5 w-5" /> Close</button>
      </div>
      <p className="mt-2 text-sm text-[#B8B8B8]">CONTINUITY: <strong className="text-[#FFB020]">{sum.readiness}</strong> · Connected {sum.connected}/{sum.total} · Verified {sum.verified}/{sum.total} · Usage NO_DATA · Auto-failover live: OFF (simulated only) · CAN_EXECUTE=false. {COST_POLICY.policy} · {COST_POLICY.card} · paid upgrades: {COST_POLICY.paidUpgrades}. No live bots, uptime or servers are claimed.</p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Cloud Operations panels">
        {CLOUD_PANELS.map((p) => <span key={p} className="rounded-xl border px-3 py-2 text-xs font-bold">{p}: <span className="font-mono text-[#FFB020]">NO_DATA</span></span>)}
      </div>
      <section aria-label="Provider registry" className="mt-4 flex flex-wrap gap-2" style={{gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))'}}>
        {PROVIDER_REGISTRY.map((s) => (
          <article key={s.id} className="rounded-2xl border p-3">
            <h3 className="font-bold">{s.provider}{s.slot ? ` ${s.slot}` : ''} <span className="rounded-xl border px-2 font-mono text-xs text-[#FFB020]">{s.status}</span></h3>
            <p className="mt-1 text-sm">{s.role}</p>
            <p className="font-mono text-[11px] text-[#B8B8B8]">{s.layer} · {s.verification} · {s.connection} · {s.provisioning} · {s.funding} · health {s.health} · usage NO_DATA · cost NO_DATA</p>
            <p className="mt-1 text-sm text-[#B8B8B8]">Risk: {s.risk}</p>
            <p className="text-sm">Next: {s.nextStep}</p>
          </article>
        ))}
      </section>
      <p className="mt-3 text-sm text-[#B8B8B8]">Excluded: {EXCLUDED_GPU[0].provider} — {EXCLUDED_GPU[0].reason}. VPS onboarding: {VPS_ONBOARDING_TEMPLATE.join(' → ')}.</p>
      <section aria-label="Simulated failover" className="mt-4 rounded-2xl border p-3">
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="h-5 w-5 text-[#00B7FF]" /> Simulated Failover + Emergency Controls</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {SIM_NODES.map((n) => (
            <button key={n.id} type="button" aria-pressed={down.includes(n.id)}
              onClick={() => setDown(down.includes(n.id) ? down.filter((d) => d !== n.id) : [...down, n.id])}
              className={`${btn} ${down.includes(n.id) ? 'border-white/20' : 'border-white/20'}`}>
              {n.id}: {down.includes(n.id) ? 'DOWN (sim)' : 'healthy (sim)'}</button>
          ))}
          <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className={`${btn} border-[#FFB020]`}>
            {paused ? <PlayCircle className="h-5 w-5" /> : <PauseCircle className="h-5 w-5" />} Emergency pause: {paused ? 'ON' : 'OFF'}</button>
          <button type="button" onClick={runSim} className={`${btn} border-[#00B7FF] bg-[#00B7FF]/15`}>Run simulated route</button>
        </div>
        {log.length > 0 && <ul className="mt-2 font-mono text-xs" aria-live="polite">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>}
        <p className="mt-2 text-sm text-[#B8B8B8]">STAR + 12 Tribe identities persist; workers run only when assigned. Task states QUEUED→AUTHORIZED→RUNNING→CHECKPOINTED→COMPLETED with heartbeat recovery and duplicate protection — architecture simulated, 24/7 not yet claimed.</p>
      </section>
    </div>
  );
}
