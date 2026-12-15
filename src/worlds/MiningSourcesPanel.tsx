/* Mining Sources registry panel — Mining Store depth (owner
 * Dec 14, 2026). Pools, network APIs, public RPC, mining apps,
 * profitability inputs. LIVE_PROBED only where keyless probe
 * evidence exists; KEY_REQUIRED seams hold no keys; cloud
 * mining flagged, zero catalogued. Colour law: gold value,
 * cyan live, amber caution, green verified only (none claimed
 * verified here), red none. ≥44px, 360px-safe wrapping. */
import React, { useState } from 'react';
import {
  MINING_SOURCES, MINING_CLOUD_WARNING, miningSourcesSummary,
  type MiningSourceKind,
} from '../mining-sources';

const KINDS: { id: MiningSourceKind; label: string }[] = [
  { id: 'NETWORK_API', label: 'Network APIs' },
  { id: 'POOL_PUBLIC_API', label: 'Pool APIs' },
  { id: 'POOL_ACCOUNT_API', label: 'Pool Accounts' },
  { id: 'PUBLIC_RPC', label: 'Public RPC' },
  { id: 'MINING_APP', label: 'Mining Apps' },
  { id: 'PROFITABILITY_INPUT', label: 'Profit Inputs' },
  { id: 'AGGREGATOR', label: 'Aggregators' },
];

const chip = 'rounded-full border border-white/15 bg-[#151515] px-2.5 py-1 text-[11px] text-[#B8B8B8]';
const card = 'rounded-2xl border border-white/10 bg-[#101010] p-4';

function stateTone(state: string): string {
  if (state === 'LIVE_PROBED') return 'border-[#00B7FF]/50 text-[#00B7FF]';
  if (state === 'KEY_REQUIRED') return 'border-[#FFB020]/50 text-[#FFB020]';
  if (state === 'NOT_MOUNTED' || state === 'UNREACHABLE_FROM_PROBE') return 'border-white/20 text-[#8A8A8A]';
  return 'border-[#D9A441]/50 text-[#D9A441]';
}

export const MiningSourcesPanel: React.FC = () => {
  const [kind, setKind] = useState<MiningSourceKind>('NETWORK_API');
  const [openId, setOpenId] = useState<string | null>(null);
  const summary = miningSourcesSummary();
  const rows = MINING_SOURCES.filter((s) => s.kind === kind);
  const open = MINING_SOURCES.find((s) => s.id === openId) ?? null;

  return (
    <section className="space-y-4" aria-label="Mining Sources APIs and RPC registry">
      <div className={card}>
        <h3 className="text-base font-semibold text-white">⛏ Mining Sources — APIs · Pools · RPC</h3>
        <p className="mt-1 text-sm text-[#B8B8B8]">
          {summary.total} real sources registered · {summary.byState.LIVE_PROBED ?? 0} live-probed keyless ·{' '}
          {summary.byState.KEY_REQUIRED ?? 0} key-required seams (no keys held) · cloud mining catalogued: 0.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => setKind(k.id)}
              aria-pressed={kind === k.id}
              className={`min-h-[44px] rounded-full border px-3 text-sm ${kind === k.id ? 'border-[#D9A441] text-[#D9A441]' : 'border-white/15 text-[#B8B8B8]'}`}
            >
              {k.label} ({summary.byKind[k.id] ?? 0})
            </button>
          ))}
        </div>
        <div className="mt-3 space-y-2">
          {rows.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setOpenId(openId === s.id ? null : s.id)}
              aria-expanded={openId === s.id}
              className="flex min-h-[44px] w-full flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#151515] px-3 py-2 text-left"
            >
              <span className="font-medium text-white">{s.name}</span>
              <span className={chip}>{s.coins.join(' · ')}</span>
              <span className={`rounded-full border px-2.5 py-1 text-[11px] ${stateTone(s.state)}`}>{s.state}</span>
              <span className={chip}>auth {s.auth}</span>
            </button>
          ))}
        </div>
        {open && (
          <div className="mt-3 rounded-xl border border-[#D9A441]/30 bg-[#151515] p-3 text-sm text-[#D8D8D8]" role="region" aria-label={`${open.name} detail`}>
            <p className="font-semibold text-white">{open.name}</p>
            <p className="mt-1 break-words">{open.data}</p>
            <p className="mt-1 break-words text-[#B8B8B8]">{open.probe}</p>
            {open.endpoint && <p className="mt-1 break-all text-[#00B7FF]">{open.endpoint}</p>}
            {open.risk && <p className="mt-1 break-words text-[#FFB020]">⚠ {open.risk}</p>}
            <a className="mt-2 inline-flex min-h-[44px] items-center text-[#00B7FF] underline" href={open.officialUrl} target="_blank" rel="noreferrer">
              Official source ↗
            </a>
          </div>
        )}
        <p className="mt-3 text-xs text-[#8A8A8A]">{MINING_CLOUD_WARNING.rule}</p>
      </div>
    </section>
  );
};
