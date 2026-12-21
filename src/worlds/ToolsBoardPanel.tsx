/* TOOLS BOARD — Lane W (Dec 14, 2026): every registered tool, its
 * equipment metadata, per-actor capability profiles and worker
 * ceilings, read from src/tool-router-equip.ts.
 *
 * Honesty: registration is not authorization. Tools ship DISABLED
 * with grant null; proposals are not grants — the owner confirms.
 * Reliability/risk show recorded probe evidence or UNKNOWN, never
 * a score. This panel calls nothing, grants nothing, executes
 * nothing: enforcement lives in enforceToolUse() at run time,
 * never in the UI. Colour law: violet identity, blue wired,
 * amber approval, neutral absence — denial is the system working,
 * not an alert, so no red here. */
import React, { useMemo, useState } from 'react';
import { ShieldCheck, Wrench } from 'lucide-react';
import {
  capabilityProfile,
  listEquipment,
  type ActorKind,
  type ToolEquipment,
} from '../tool-router-equip';
import { getDecisionLog, summary } from '../tool-router';
import {
  confirmStarGrants, revokeStarGrants, starGrantState,
} from '../tool-router-grants';
import { SPACE_BG } from '../space-bg';
import { TRIBES, ASSIGNMENTS, planEquipment, type Assignment, type EquipMode } from '../universal-capability';

const CONNECTED_STYLE: Record<ToolEquipment['connected'], string> = {
  WIRED: 'border-[#00B7FF]/40 bg-[#00B7FF]/10 text-[#00B7FF]',
  NOT_CONNECTED: 'border-white/15 bg-[#101010] text-white/50',
  STRUCTURED: 'border-zinc-600/50 bg-zinc-700/30 text-zinc-300',
};

const ACTORS: ActorKind[] = ['star', 'principal', 'angel', 'worker', 'micro-worker'];

export function ToolsBoardPanel() {
  const [tick, setTick] = useState(0);
  const equipment = useMemo(() => listEquipment(), [tick]);
  const s = useMemo(() => summary(), [tick]);
  const decisions = useMemo(() => getDecisionLog(), [tick]);
  const profiles = useMemo(() => ACTORS.map((k) => capabilityProfile(k)), [tick]);
  const grantState = useMemo(() => starGrantState(), [tick]);
  const [grantMsg, setGrantMsg] = useState('');
  const [sel, setSel] = useState<ToolEquipment | null>(null);
  const [bot, setBot] = useState<string>('JOSEPH');
  const [assign, setAssign] = useState<Assignment>('research');
  const [mode, setMode] = useState<EquipMode>('AUTOMATIC');
  const plan = planEquipment(bot, assign, mode);

  return (
    <div className="rounded-xl border border-[#8B5CFF]/25 p-4 space-y-4" style={SPACE_BG}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-[#8B5CFF]">
          <Wrench className="h-4 w-4" />
          <span>TOOLS BOARD · EQUIPMENT, CAPABILITIES &amp; CEILINGS</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px] text-white/60">
          <ShieldCheck className="h-3.5 w-3.5 text-[#00B7FF]" />
          <span>REGISTRATION ≠ AUTHORIZATION — GRANT NULL RUNS NOTHING</span>
        </div>
      </div>

      <p className="font-mono text-[11px] leading-relaxed text-white/70">
        {s.totalTools} tools registered · {s.enabledTools} enabled · {decisions.length} decisions
        logged. Tool Router is the single source of truth for execution rights: Request →
        Permission Law → Tool Router → Execute or Deny, enforced at run time, never UI-only.
        Capability comes from the router, not identity; roles are assignments only.
      </p>

      <div className="rounded-lg border border-[#00B7FF]/40 bg-[#0b0b12] p-3 font-mono text-[11px] text-white/75">
        <div className="text-xs font-semibold text-[#00B7FF]">UNIVERSAL CAPABILITY · ANY BOT · ANY AUTHORIZED ASSIGNMENT</div>
        <div>Preference, never lock.</div>
        <div className="mt-2 flex flex-wrap gap-1">{['STAR',...TRIBES].map(b=><button key={b} type="button" onClick={()=>setBot(b)} className="min-h-[44px] rounded border border-white/20 px-2" style={bot===b?{background:'#00B7FF',color:'#000'}:{}}>{b}</button>)}</div>
        <div className="mt-2 flex flex-wrap gap-1">{ASSIGNMENTS.map(a=><button key={a} type="button" onClick={()=>setAssign(a)} className="min-h-[44px] rounded border border-white/20 px-2" style={assign===a?{background:'#8B5CFF',color:'#fff'}:{}}>{a}</button>)}</div>
        <div className="mt-2 flex flex-wrap gap-1">{(['AUTOMATIC','MANUAL','STAR_COORDINATED'] as EquipMode[]).map(m=><button key={m} type="button" onClick={()=>setMode(m)} className="min-h-[44px] rounded border border-white/20 px-2" style={mode===m?{background:'#FFB020',color:'#000'}:{}}>{m}</button>)}</div>
        <div className="mt-2">{plan.bot} → {plan.assignment} · {plan.crossTribe?'CROSS-TRIBE OK':'PREFERRED'} · {plan.status} · equip: {plan.tools.join(', ')}</div>
        <div className="text-white/50">{plan.note}</div>
      </div>
      <div className="space-y-2">
        {equipment.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setSel(sel?.id === e.id ? null : e)}
            className="block w-full min-h-[44px] rounded-lg bg-[#151515] px-3 py-2.5 text-left"
          >
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-white">{e.name}</span>
              <span className={`rounded border px-2 py-0.5 font-mono text-[10px] ${CONNECTED_STYLE[e.connected]}`}>
                {e.connected}
              </span>
              <span className="rounded border border-white/15 bg-[#101010] px-2 py-0.5 font-mono text-[10px] text-white/60">
                {e.governingSystem} · {e.permissions.join('/')}
              </span>
              {e.disabled && (
                <span className="rounded border border-[#FFB020]/40 bg-[#FFB020]/10 px-2 py-0.5 font-mono text-[10px] text-[#FFB020]">
                  DISABLED · NO GRANT
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {sel && (
        <div className="rounded-lg border border-[#8B5CFF]/40 bg-[#0b0b12] p-3 font-mono text-[11px] leading-relaxed text-white/75">
          <div className="text-xs font-semibold text-white">{sel.name}</div>
          <div className="break-words">id {sel.id} · provider {sel.provider} · version {sel.version}</div>
          <div>connected {sel.connected} · disabled {String(sel.disabled)} · permissions {sel.permissions.join(', ')}</div>
          <div>cost {sel.cost} · reliability {sel.reliability} · risk {sel.risk}</div>
          <div className="text-white/50">
            UNKNOWN never zero.
          </div>
        </div>
      )}

      <div className="rounded-lg border border-[#FFB020]/40 bg-[#0b0b12] p-3 font-mono text-[11px] leading-relaxed text-white/75">
        <div className="text-xs font-semibold text-[#FFB020]">
          OWNER GRANT CONFIRMATION — STAR (PREP)
        </div>
        <div>
          proposed {grantState.proposed} · confirmable {grantState.confirmable} · available{' '}
          {grantState.available} · scope {grantState.scopeInForce ? 'IN-FORCE' : 'NOT CONFIRMED'}
        </div>
        <div className="text-white/50">
          Availability is 0 until you confirm. Grants are session-only (in-memory): a reload
          returns availability to 0, grant events remain as history. wallet-watch-read stays
          excluded while NOT_CONNECTED. Angel tools stay proposal-only (RQ5). Nothing grants
          on mount — only your tap below.
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className="min-h-[44px] rounded-lg border border-[#00B7FF]/50 bg-[#00B7FF]/10 px-4 font-mono text-xs text-[#00B7FF]"
            onClick={() => {
              try {
                const r = confirmStarGrants('owner');
                setGrantMsg(
                  'Confirmed ' + r.confirmedTools.length + ' tool(s); already granted ' +
                  r.alreadyGranted.length + '; skipped NOT_CONNECTED ' +
                  r.skippedNotConnected.join(', ') + '.',
                );
              } catch (e) { setGrantMsg(String(e)); }
              setTick((t) => t + 1);
            }}
          >
            CONFIRM STAR GRANTS (OWNER)
          </button>
          <button
            type="button"
            className="min-h-[44px] rounded-lg border border-white/20 bg-[#101010] px-4 font-mono text-xs text-white/70"
            onClick={() => {
              try {
                const r = revokeStarGrants('owner');
                setGrantMsg('Revoked ' + r.revokedTools.length + ' tool(s); availability back to 0.');
              } catch (e) { setGrantMsg(String(e)); }
              setTick((t) => t + 1);
            }}
          >
            REVOKE
          </button>
        </div>
        {grantMsg && <div className="mt-2 break-words text-white/60">{grantMsg}</div>}
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {profiles.map((p) => (
          <div key={p.actorKind} className="rounded-lg bg-[#151515] px-3 py-2.5 font-mono text-[11px] leading-relaxed text-white/70">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase text-[#8B5CFF]">{p.actorKind}</span>
              <span className="rounded border border-white/15 bg-[#101010] px-2 py-0.5 text-[10px] text-white/60">
                maxWorkers {p.maxWorkers}
              </span>
            </div>
            <div>
              available {p.availableTools.length} · proposed {p.proposedTools.length} · lens{' '}
              {p.knowledgeLens.join(', ')}
            </div>
            <div className="break-words text-white/50">{p.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
