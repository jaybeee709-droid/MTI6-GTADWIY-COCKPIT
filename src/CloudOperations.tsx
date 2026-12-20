// Cloud Operations panel — lazy chunk, shell surface (screens stay 25).
// Registry + simulated failover only. No connect/provision/fund buttons.
import { useEffect, useMemo, useState } from 'react';
import { Cloud, PauseCircle, PlayCircle, ShieldCheck, X } from 'lucide-react';
import {
  CLOUD_PANELS, COST_POLICY, EXCLUDED_GPU, PROVIDER_REGISTRY, VPS_ONBOARDING_TEMPLATE,
  continuitySummary, enqueueStarMission, loadStarFailover, newFailoverState, routeSimulated,
  saveStarFailover, setSimNodeHealth, starFailoverSummary, tickStarFailover,
  STAR_FAILOVER_CHAIN, type BackendNode, type StarFailoverSim,
} from './cloud-continuity';
import { MasterCommandPanel } from './MasterCommandPanel';
import { GATEWAY_BACKENDS, GATEWAY_PACKAGE, RECOVERY_SCENARIOS, STAR_FAILOVER_CONTROLS, routeGatewayStatus } from './failover-starter';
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
  const [gwLog, setGwLog] = useState<string[]>([]);
  const sum = useMemo(() => continuitySummary(), []);
  const [star, setStar] = useState<StarFailoverSim>(() => loadStarFailover(
    typeof localStorage !== 'undefined' ? localStorage : null, Date.now()).sim);
  useEffect(() => { saveStarFailover(typeof localStorage !== 'undefined' ? localStorage : null, star); }, [star]);
  const starSum = starFailoverSummary(star);
  const demoMission = () => setStar((s) => enqueueStarMission(s, {
    id:`mission-${s.seq + s.queue.length + 1}`, principal:'STAR', title:'World Engine sync (simulated)',
    steps:['collect','checkpoint','verify','report'], idempotencyKey:`demo-${s.seq + s.queue.length + 1}`, financial:false }));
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

      <section aria-label="STAR Automatic Failover simulation" className="mt-4 rounded-2xl border p-3">
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="h-5 w-5 text-[#00B7FF]" /> ⭐ STAR Automatic Failover — SIMULATED</h3>
        <p className="mt-1 text-sm text-[#B8B8B8]">Netlify → Cloudflare controller (sim) → STAR command bus → PRIMARY railway-1 / BACKUP railway-2 → mission queue → persistent checkpoint recovery. <strong>No extra accounts</strong> (accounts created: 0) — redundancy from failover + resume, not duplicate free accounts. Render reserve stays BLOCKED (card) and out of the chain. Auto-failover live: OFF · CAN_EXECUTE=false · queue/checkpoints persist on this device only ({'mti6_star_failover_sim_v1'}); reload recovers stale missions to CHECKPOINTED. No 24/7 or live-server claim.</p>
        <div className="mt-2 flex flex-wrap gap-2" aria-label="Failover chain">
          {STAR_FAILOVER_CHAIN.map((n) => <span key={n.id} className="rounded-xl border px-3 py-2 text-xs font-bold">{n.id}: {n.role}{star.health[n.id] ? ` — ${star.health[n.id]} (sim)` : ''}</span>)}
        </div>
        <p className="mt-2 font-mono text-xs" aria-live="polite">Outcome: {star.lastOutcome} · missions {starSum.total} = queued {starSum.queued} + checkpointed {starSum.checkpointed} + completed {starSum.completed} + running {starSum.running}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" onClick={demoMission} className={`${btn} border-[#00B7FF] bg-[#00B7FF]/15`}>Queue STAR mission (sim)</button>
          <button type="button" onClick={() => setStar((s) => tickStarFailover(s, Date.now()))} className={`${btn} border-[#32D74B]`}>Controller tick — run one checkpointed step</button>
          {(['railway-1','railway-2'] as const).map((id) => (
            <button key={id} type="button" aria-pressed={star.health[id] !== 'healthy'}
              onClick={() => setStar((s) => setSimNodeHealth(s, id, s.health[id] === 'healthy' ? 'down' : 'healthy'))}
              className={`${btn} border-white/20`}>{id}: {star.health[id]} (sim) — tap to toggle</button>
          ))}
          <button type="button" aria-pressed={star.health['railway-2'] === 'sleeping'}
            onClick={() => setStar((s) => setSimNodeHealth(s, 'railway-2', s.health['railway-2'] === 'sleeping' ? 'healthy' : 'sleeping'))}
            className={`${btn} border-[#FFB020]`}>Backup sleeping (sim): {star.health['railway-2'] === 'sleeping' ? 'ON' : 'OFF'}</button>
          <button type="button" aria-pressed={star.paused} onClick={() => setStar((s) => ({ ...s, paused:!s.paused }))} className={`${btn} border-[#FFB020]`}>Failover pause: {star.paused ? 'ON' : 'OFF'}</button>
        </div>
        {star.queue.length > 0 && <ul className="mt-2 font-mono text-xs">{star.queue.map((q) => (
          <li key={q.id}>{q.id} {q.principal} {q.state} step {q.stepIndex}/{q.steps.length} on {q.assignedNode ?? 'unassigned'} attempts {q.attempts}</li>))}</ul>}
        <ul className="mt-2 font-mono text-xs" aria-live="polite">{star.audit.slice(-12).map((l, i) => <li key={i}>{l}</li>)}</ul>
      </section>
      <section aria-label="Failover Starter gateway" className="mt-4 rounded-2xl border p-3">
        <h3 className="font-bold">📦 Failover Starter — in-repo, NOT deployed</h3>
        <p className="mt-1 text-sm text-[#B8B8B8]">Cloudflare gateway → primary/secondary/tertiary read-only status routing. Auth placeholder only (owner sets secret in provider, never in repo). No external download, no live providers, no 24/7 claim, CAN_EXECUTE=false.</p>
        <div className="mt-2 flex flex-wrap gap-2">{GATEWAY_BACKENDS.map((b)=><span key={b.id} className="rounded-xl border px-3 py-2 text-xs font-bold">{b.tier}: {b.id} {b.status}</span>)}</div>
        <div className="mt-2 flex flex-wrap gap-2">{STAR_FAILOVER_CONTROLS.map((c)=><span key={c.id} className="rounded-xl border px-3 py-2 text-xs font-bold">{c.label}: {c.state}</span>)}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button type="button" className={`${btn} border-[#00B7FF]`} onClick={()=>{const r=routeGatewayStatus({'railway-1':'down','railway-2':'ok'},{authorized:true,paused:false});setGwLog([`Primary down sim → ${r.outcome} via ${r.backendId??'none'}`,...r.attempts]);}}>Simulate primary down</button>
          <button type="button" className={`${btn} border-[#FFB020]`} onClick={()=>{const r=routeGatewayStatus({'railway-1':'down','railway-2':'sleeping'},{authorized:true,paused:false});setGwLog([`All unavailable sim → ${r.outcome}`,...r.attempts]);}}>Simulate all unavailable</button>
        </div>
        {gwLog.length>0 && <ul className="mt-2 font-mono text-xs" aria-live="polite">{gwLog.map((l,i)=><li key={i}>{l}</li>)}</ul>}
        <ul className="mt-2 text-sm text-[#B8B8B8]">{RECOVERY_SCENARIOS.map((r)=><li key={r.id}><strong>{r.id}. {r.title}:</strong> {r.gateway} — {r.truth}</li>)}</ul>
        <ul className="mt-2 font-mono text-xs">{GATEWAY_PACKAGE.map((f)=><li key={f}>{f}</li>)}</ul>
      </section>
    <MasterCommandPanel />
    </div>
  );
}
