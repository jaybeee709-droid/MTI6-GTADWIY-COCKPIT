/* Private Multi-Cloud — architecture status, honest states only.
 * Green only for the dated gate verification; absence never green.
 * No secret values, no live claims for Oracle/Google/Azure. */
import type { FC } from 'react';
import { CLOUD_NODES, PRIVACY_RULES, multicloudSummary, type CloudState } from '../private-multicloud';

const BADGE: Record<CloudState, string> = {
  GATE_VERIFIED: 'text-[#32D74B] border-[#32D74B]/40',
  NOT_CONNECTED: 'text-white/50 border-white/20',
  BLOCKED_OWNER: 'text-[#FFB020] border-[#FFB020]/40',
  EXPOSED_FLAG: 'text-[#FFB020] border-[#FFB020]/40',
};

export const PrivateMultiCloudPanel: FC = () => {
  const s = multicloudSummary();
  return (
    <section aria-label="Private Multi-Cloud Architecture"
      className="rounded-2xl border border-[#8B5CFF]/40 bg-black/60 p-4 md:p-5 space-y-3">
      <header>
        <h2 className="text-lg font-bold">🌎 Private Multi-Cloud</h2>
        <p className="text-sm text-white/70">
          Netlify frontend behind the edge gate; Oracle backend/bots, Google
          AI/data, Azure speech/orchestration as supporting infrastructure.
          Daniel sole owner. Execution {s.execution}.
        </p>
        <p className="text-xs text-white/50">
          Recorded states Dec 29, 2026 — {s.gateVerified} gate-verified ·{' '}
          {s.notConnected} not connected/flagged · {s.identities} bot identities
          (STAR + 12 Tribe + 4 Angels + worker pool), restricted, no secret values.
        </p>
      </header>
      <ul className="divide-y divide-white/10">
        {CLOUD_NODES.map(n => (
          <li key={n.id} className="py-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-semibold">{n.provider}</span>
            <span className={`rounded border px-1.5 py-0.5 text-[11px] ${BADGE[n.state]}`}>{n.state}</span>
            <span className="w-full text-xs text-white/70">{n.role}</span>
            <span className="w-full text-xs text-white/50">{n.note}</span>
          </li>
        ))}
      </ul>
      <ul className="list-disc pl-5 text-xs text-white/60 space-y-1">
        {PRIVACY_RULES.map(r => <li key={r}>{r}</li>)}
      </ul>
    </section>
  );
};
