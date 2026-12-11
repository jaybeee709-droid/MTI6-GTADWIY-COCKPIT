/* Candidate Discovery — governed cross-registry read index.
 * Existing stores remain the only stores; this panel merges nothing,
 * promotes nothing, and executes nothing. */
import { useMemo, useState } from 'react';
import {
  buildCandidateDiscoveryIndex,
  DISCOVERY_ROUTES,
} from '../candidate-discovery';

export function CandidateDiscoverySection() {
  const [refresh, setRefresh] = useState(0);
  const index = useMemo(() => buildCandidateDiscoveryIndex(), [refresh]);
  const s = index.summary;
  const gapRows = index.candidates.filter((c) => c.gaps.length > 0).slice(0, 12);
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#8B5CFF]">CANDIDATE DISCOVERY · GOVERNED INDEX</span>
        <span className="font-mono text-[10px] text-white">
          {s.total} CANDIDATES · {s.clusters} REVIEW CLUSTERS · {s.withGaps} WITH GAPS
        </span>
      </div>
      <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        DEX {s.byLane.DEX} · BRIDGE {s.byLane.BRIDGE} · POOL {s.byLane.POOL} · VAULT {s.byLane.VAULT} ·
        RELATIONSHIP {s.byLane.RELATIONSHIP} · CONTRACT {s.byLane.CONTRACT} · MONEY RADAR {s.byLane.MONEY_RADAR}
        {' '}· PROVENANCE {s.withProvenance}/{s.total} · NETWORK-QUALIFIED ANCHORS {s.withAnchor} · STALE {s.stale}
      </p>
      {s.total === 0 ? (
        <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          NO CANDIDATES RECORDED ON THIS DEVICE YET. RUN THE EXISTING DISCOVERY SCANS; NEW
          PROPOSALS ROUTE INTO THE EXISTING ENTITY, RESOURCE, OPPORTUNITY, OR CONTRACT PIPELINES —
          NO DUPLICATE UNIVERSE IS CREATED HERE.
        </p>
      ) : (
        <div className="mt-2 space-y-1.5">
          {index.clusters.slice(0, 8).map((cl) => (
            <p key={`${cl.kind}:${cl.signal}`} className="font-mono text-[10px] leading-relaxed text-[#FFB020]">
              {cl.kind} · {cl.signal} · {cl.candidateKeys.join(' + ')} · REVIEW ONLY — NOT MERGED
            </p>
          ))}
          {gapRows.map((c) => (
            <p key={c.key} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              <span className="text-white">{c.name}</span> · {c.lane} · {c.candidateClass} ·
              UNVERIFIED · gaps {c.gaps.join(', ')} · next: {c.nextAction} · source {c.source || 'UNKNOWN'}
            </p>
          ))}
        </div>
      )}
      <div className="mt-3 space-y-1">
        {Object.entries(DISCOVERY_ROUTES).map(([kind, route]) => (
          <p key={kind} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            {kind} → {route}
          </p>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRefresh((n) => n + 1)}
        className="mt-3 flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
      >
        REFRESH INDEX
      </button>
      <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        DISCOVERY ≠ VERIFICATION. NAME/TICKER MATCHES ARE REVIEW COLLISIONS, NEVER IDENTITY PROOF.
        EVERY CANDIDATE STAYS UNVERIFIED UNTIL DANIEL'S GATE; EXECUTION STAYS DISABLED.
      </p>
    </div>
  );
}
