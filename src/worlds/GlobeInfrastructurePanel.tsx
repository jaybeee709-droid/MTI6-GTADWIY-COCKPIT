/* Globe Infrastructure panel (Track B, 2026-12-13).
 *
 * Mounted ONLY while the Infrastructure edge tab is open, so
 * the governed gateway reads (rpc.federation allowlist probe +
 * acquisition.priority/vault) run on Daniel's explicit open /
 * refresh — never on Globe load, never as background activity.
 * Existing reads only (live-data-rpc / live-data-acquisition);
 * no new source, key, endpoint, pin or node is invented.
 *
 * Colour law on the Globe: cyan a measured LIVE row (green is
 * verified/profit only — freshness is not verification),
 * amber UNREACHABLE / CHAIN_MISMATCH, grey UNMEASURED /
 * NOT_CONNECTED / NO_DATA. Red stays reserved for a CONFIRMED
 * + ACTIVE alert and is never used here. */
import React, { useEffect, useState } from 'react';
import { useObservation } from '../live-data';
import { fetchRpcFederation } from '../live-data-rpc';
import { fetchAcquisition } from '../live-data-acquisition';
import { rpcStarLine, type RpcTier } from '../rpc-federation';
import { acquisitionStarLine, compliantCrawlerStarLine } from '../data-acquisition';
import { ProvenanceChip } from '../ProvenanceChip';
import { WirelessRpcPanel } from './WirelessRpcPanel';
import {
  INFRA_LAW_LINE, INFRA_NO_PINS_LINE, infraAcquisitionLine,
  infraHeadline, infraMeasuredCounts, infraTierRows,
  type InfraMeasuredCounts,
} from '../globe-infrastructure';

const stateColor = (st: string) =>
  st === 'LIVE' ? 'text-[#00B7FF]'
    : st === 'UNREACHABLE' || st === 'CHAIN_MISMATCH' ? 'text-[#FFB020]'
      : 'text-[#B8B8B8]';

export const GlobeInfrastructurePanel: React.FC<{
  onOpenCrypto?: () => void;
  /** Lifts measured counts to the edge-tab badge. Called only
   *  with a real gateway read — the badge stays absent
   *  (UNMEASURED) until then, never a fake 0. */
  onMeasured?: (counts: InfraMeasuredCounts) => void;
}> = ({ onOpenCrypto, onMeasured }) => {
  const rpc = useObservation(() => fetchRpcFederation(), []);
  const acq = useObservation(() => fetchAcquisition(), []);
  const [tier, setTier] = useState<RpcTier | null>(null);
  const rows = rpc.obs.value?.rows ?? [];
  const hasRead = rows.length > 0;
  const counts = hasRead ? infraMeasuredCounts(rows) : null;
  const tiers = infraTierRows(hasRead ? rows : null);
  const shown = tier ? rows.filter((r) => r.tier === tier) : rows;

  useEffect(() => {
    if (counts) onMeasured?.(counts);
    // counts identity changes per render; key on its values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [counts?.live, counts?.unreachable, counts?.mismatch, counts?.measured, counts?.total]);

  return (
    <div className="space-y-3" aria-label="Infrastructure layer — RPC federation and data acquisition">
      <p className="font-mono text-[11px] leading-relaxed text-white">{infraHeadline(hasRead ? rows : null)}</p>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{INFRA_NO_PINS_LINE}</p>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
        <span className="font-bold text-[#8B5CFF]">STAR:</span> {rpcStarLine(hasRead ? rows : undefined)}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ProvenanceChip obs={rpc.obs} compact />
        <button type="button" disabled={rpc.loading}
          onClick={() => { rpc.refresh(); acq.refresh(); }}
          className="min-h-[44px] rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] font-bold text-white disabled:opacity-50">
          {rpc.loading ? 'PROBING…' : 'PROBE HEALTH'}
        </button>
        {rpc.obs.value?.cached && (
          <span className="font-mono text-[9px] text-[#B8B8B8]">gateway cache (60s) — measured read, labelled cached</span>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="RPC federation tiers">
        {tiers.map((t) => (
          <button key={t.tier} type="button" aria-pressed={tier === t.tier}
            onClick={() => setTier(tier === t.tier ? null : t.tier)}
            className={tier === t.tier
              ? 'rounded-lg border border-[#00B7FF] bg-[#00B7FF]/10 p-2.5 text-left'
              : 'rounded-lg border border-white/10 bg-[#151515] p-2.5 text-left hover:border-[#00B7FF]/50'}>
            <span className="block font-mono text-[11px] font-bold text-white">{t.room.toUpperCase()}</span>
            <span className="block font-mono text-[10px] text-[#00B7FF]">
              {t.title} · {t.endpoints} endpoints · {t.verified} verified
            </span>
            <span className={`mt-1 block font-mono text-[10px] font-bold ${t.measured && t.measured.live > 0 ? 'text-[#00B7FF]' : t.measured && (t.measured.unreachable > 0 || t.measured.mismatch > 0) ? 'text-[#FFB020]' : 'text-[#B8B8B8]'}`}>
              {t.measured
                ? `${t.measured.live} LIVE · ${t.measured.unreachable} UNREACHABLE · ${t.measured.mismatch} MISMATCH · ${t.measured.unmeasured} UNMEASURED · ${t.measured.notConnected} NOT_CONNECTED`
                : t.stateLabel}
            </span>
            <span className="mt-1 block text-[10px] leading-snug text-[#B8B8B8]">{t.blurb}</span>
          </button>
        ))}
      </div>

      {hasRead ? (
        <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1" aria-label="Measured RPC health rows">
          {shown.map((r) => (
            <div key={r.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]">
              <span className="min-w-0">
                <span className="font-semibold text-white">{r.chain}</span>
                <span className="block text-[10px] text-[#B8B8B8]">{r.tier} · {r.detail}</span>
              </span>
              <span className="text-right">
                <span className={`font-bold ${stateColor(r.state)}`}>{r.state}</span>
                <span className="block text-[10px] text-[#B8B8B8]">
                  {r.blockHeight !== null ? `height ${r.blockHeight.toLocaleString()}` : 'height UNKNOWN'}
                  {r.latencyMs !== null ? ` · ${r.latencyMs}ms` : ' · latency UNKNOWN'}
                </span>
              </span>
            </div>
          ))}
          {shown.length === 0 && (
            <p className="font-mono text-[11px] text-[#B8B8B8]">NO ROWS in this tier in the measured read — absence stated, nothing invented.</p>
          )}
        </div>
      ) : (
        <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
          {rpc.loading
            ? 'PROBING gateway allowlist (rpc.federation)… health is UNMEASURED until it answers.'
            : 'NO_DATA — gateway rpc.federation could not be read (preview may not serve it yet). Recorded federation above stands; every endpoint stays UNMEASURED, no health invented.'}
        </p>
      )}

      <div className="rounded-lg border border-[#FFB020]/25 bg-[#181208] px-3 py-2 space-y-1.5">
        <p className="font-mono text-[10px] font-bold text-[#FFB020]">DATA ACQUISITION FEDERATION · LAWFUL HARVESTERS</p>
        <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{acquisitionStarLine()}</p>
        <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{compliantCrawlerStarLine()}</p>
        <p className="font-mono text-[11px] leading-relaxed text-white">
          {infraAcquisitionLine(acq.obs.value, acq.loading)}
        </p>
        <ProvenanceChip obs={acq.obs} compact />
      </div>

      <WirelessRpcPanel />
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{INFRA_LAW_LINE}</p>
      {onOpenCrypto && (
        <button type="button" onClick={onOpenCrypto}
          className="min-h-[44px] w-full rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-[11px] font-bold text-white">
          OPEN RPC INFRASTRUCTURE WORKSHOP (DEX AND CEX WORLD) →
        </button>
      )}
    </div>
  );
};
