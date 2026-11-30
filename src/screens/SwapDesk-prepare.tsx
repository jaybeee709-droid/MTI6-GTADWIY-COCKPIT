/* Swap Desk panel — prepare section (split from SwapDeskPanel.tsx, Tier A 2026-11-30).
 *
 * SwapDesk-prepare.tsx — SwapDeskPrepare: the F2 radar-candidate strip
 * (prepare from a Money Radar candidate) and quote + prepare. The
 * candidate resolution is computed here from the selected candidate,
 * so the panel core only carries the selection itself.
 */
import React from 'react';
import {
  CANDIDATE_FROM_SYMBOL,
  DESK_CAPITAL_BOUNDARY_USD,
  resolveCandidateAsset,
  type DeskNetwork,
  type SwappableToken,
} from '../swap-desk';
import type { RadarCandidate } from '../money-radar';
import { fmtUsd, type Observation, type SwapQuote } from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';
import { btn, inputCls, micro } from './SwapDesk-watch';

export const SwapDeskPrepare: React.FC<{
  network: DeskNetwork;
  tokensOn: SwappableToken[];
  fromSym: string;
  toSym: string;
  amount: string;
  onFromSymChange: (value: string) => void;
  onToSymChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  quote: Observation<SwapQuote> | null;
  quoteBusy: boolean;
  prepBusy: boolean;
  onGetQuote: () => void;
  onPrepare: () => void;
  candidates: RadarCandidate[];
  selectedCandidate: RadarCandidate | null;
  selectedCandidateId: string | null;
  onSelectedCandidateChange: (value: string) => void;
  candidateAmount: string;
  onCandidateAmountChange: (value: string) => void;
  candidateBusy: boolean;
  onPrepareFromCandidate: () => void;
  onRefreshCandidates: () => void;
  msg: string | null;
}> = ({
  network,
  tokensOn,
  fromSym,
  toSym,
  amount,
  onFromSymChange,
  onToSymChange,
  onAmountChange,
  quote,
  quoteBusy,
  prepBusy,
  onGetQuote,
  onPrepare,
  candidates,
  selectedCandidate,
  selectedCandidateId,
  onSelectedCandidateChange,
  candidateAmount,
  onCandidateAmountChange,
  candidateBusy,
  onPrepareFromCandidate,
  onRefreshCandidates,
  msg,
}) => {
  const selectedResolution = selectedCandidate ? resolveCandidateAsset(selectedCandidate) : null;

  return (
    <>
      {/* From Money Radar — F2 (v247): prepare from a candidate.
          Strongest first (shared listRadarCandidates ranking).
          A candidate is an UNVERIFIED radar record, not a
          recommendation; preparing it runs a Honeypot.is pre-check
          and the sign handoff runs the gate again. Gap, stated
          honestly: the shared candidate shape carries no network,
          so a candidate resolves Base-first by preference, not by
          its pool's chain — and assets that are not catalogue
          tokens (SOL, DOGE, new-protocol symbols, LP symbols)
          refuse instead of preparing. */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={micro}>FROM MONEY RADAR — PREPARE FROM CANDIDATE (F2)</span>
          <button type="button" className={btn} onClick={onRefreshCandidates}>
            REFRESH CANDIDATES
          </button>
        </div>
        {candidates.length === 0 ? (
          <p className="text-[11px] text-[#B8B8B8]">
            No radar candidates yet — run Money Radar first. Candidates are UNVERIFIED records in the opportunity
            store; preparing one is not a trade.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-end gap-2">
              <label className="block min-w-0 flex-1">
                <span className={micro}>CANDIDATE — STRONGEST FIRST (BY EVIDENCE)</span>
                <select
                  className={inputCls}
                  value={selectedCandidate?.id ?? ''}
                  onChange={(e) => onSelectedCandidateChange(e.target.value)}
                  aria-label="Radar candidate"
                >
                  {candidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.asset} · {c.boardState} · EVIDENCE {c.evidenceCount} · {c.freshness}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block w-24">
                <span className={micro}>AMOUNT ({CANDIDATE_FROM_SYMBOL} $)</span>
                <input
                  className={inputCls}
                  value={candidateAmount}
                  onChange={(e) => onCandidateAmountChange(e.target.value)}
                  aria-label="Candidate amount in USDC"
                />
              </label>
              <button
                type="button"
                className={btn}
                onClick={onPrepareFromCandidate}
                disabled={candidateBusy || !selectedCandidate || (selectedResolution !== null && !selectedResolution.ok)}
              >
                {candidateBusy ? 'PREPARING…' : 'PREPARE FROM CANDIDATE'}
              </button>
            </div>
            {selectedCandidate && selectedResolution && (
              selectedResolution.ok ? (
                <p className="font-mono text-[11px] text-[#E8EAF0]">
                  RESOLVES TO {selectedResolution.token.symbol} ON {selectedResolution.network.toUpperCase()} —
                  CATALOGUED, SWAPPABLE · {CANDIDATE_FROM_SYMBOL} → {selectedResolution.token.symbol} · $
                  {candidateAmount} (INSIDE THE ${DESK_CAPITAL_BOUNDARY_USD} BOUNDARY)
                  {selectedResolution.aliasedFrom
                    ? ` · ${selectedResolution.aliasedFrom} → ${selectedResolution.token.symbol} (WRAPPED FORM)`
                    : ''}
                </p>
              ) : (
                <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{selectedResolution.reason}</p>
              )
            )}
            <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
              A candidate is an UNVERIFIED radar record, not a recommendation. Preparing it runs a Honeypot.is
              pre-check on the token you would receive (a honeypot flag refuses the preparation); the sign handoff
              runs the gate again with a fresh quote. A prepared swap is not a trade — it still needs your approval
              and your own signature in your wallet.
            </p>
          </>
        )}
      </div>

      {/* Quote + prepare */}
      <div className="space-y-1.5">
        <div className={micro}>QUOTE + PREPARE ({tokensOn.length} SWAPPABLE TOKENS ON {network.toUpperCase()})</div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className={micro}>FROM</span>
            <select className={inputCls} value={fromSym} onChange={(e) => onFromSymChange(e.target.value)} aria-label="From token">
              {tokensOn.map((t) => (
                <option key={`${t.network}-${t.symbol}`} value={t.symbol}>{t.symbol}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={micro}>TO</span>
            <select className={inputCls} value={toSym} onChange={(e) => onToSymChange(e.target.value)} aria-label="To token">
              {tokensOn.map((t) => (
                <option key={`${t.network}-${t.symbol}`} value={t.symbol}>{t.symbol}</option>
              ))}
            </select>
          </label>
          <label className="block w-28">
            <span className={micro}>AMOUNT</span>
            <input className={inputCls} value={amount} onChange={(e) => onAmountChange(e.target.value)} aria-label="Amount" />
          </label>
          <button type="button" className={btn} onClick={onGetQuote} disabled={quoteBusy}>
            {quoteBusy ? 'QUOTING…' : 'GET QUOTE'}
          </button>
          <button type="button" className={btn} onClick={onPrepare} disabled={prepBusy}>
            {prepBusy ? 'PREPARING…' : 'PREPARE SWAP'}
          </button>
        </div>
        {quote && (
          <div className="space-y-1">
            {quote.value ? (
              <div className="font-mono text-[11px] text-[#E8EAF0]">
                {amount} {fromSym} → ~{quote.value.toAmount} {toSym}
                {quote.value.gasCostUsd !== null ? ` · EST. GAS ${fmtUsd(quote.value.gasCostUsd)}` : ''}
              </div>
            ) : (
              <div className={micro}>QUOTE: NO_DATA — NO AGGREGATOR ANSWERED</div>
            )}
            <ProvenanceChip obs={quote} compact />
          </div>
        )}
        {msg && <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{msg}</p>}
      </div>

    </>
  );
};
