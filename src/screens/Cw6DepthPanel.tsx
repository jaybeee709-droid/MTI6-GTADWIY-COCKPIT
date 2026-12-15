/* CW-6 — Routing + Derivatives depth panel (2026-12-11).
 *
 * Mounted inside WorkspaceSurface for exactly the seven CW-6
 * workspaces. Reuses already-governed observations only:
 * fetchBridgeFee (Across), fetchDebridgeBridgeQuote (deBridge DLN
 * quote-only, tx discarded), fetchPerpFunding (Hyperliquid),
 * fetchStablecoins (DefiLlama peg leg), and the local Bridge
 * candidate registry. No new source, key, or fetch path.
 * Legs without a wired source render NOT_CONNECTED /
 * NOT_IMPLEMENTED with the recorded reason — never filled.
 * Prepare-only: nothing here bridges, trades, margins, or signs.
 */
import React from 'react';
import {
  fetchBridgeFee,
  fetchDebridgeBridgeQuote,
  fetchPerpFunding,
  fetchStablecoins,
  fmtUsd,
  useObservation,
} from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';
import { MonoLine, Panel } from './shared';
import { bridgeRegistrySummary, loadBridgeCandidates } from '../bridge-registry';
import { cw6DepthFor, type Cw6FeedState } from '../cw6-routing-derivatives';

const STATE_TONE: Record<Cw6FeedState, string> = {
  LIVE_CAPABLE: 'text-[#00B7FF]',
  LOCAL_RECORDS: 'text-white',
  NOT_CONNECTED: 'text-[#FFB020]',
  NOT_IMPLEMENTED: 'text-[#FFB020]',
};

const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]">
    {children}
  </div>
);

export const Cw6DepthPanel: React.FC<{ id: string }> = ({ id }) => {
  const depth = cw6DepthFor(id);
  const isRouting = depth?.group === 'routing';
  const wantsPerp = id === 'perpetuals' || id === 'margin-leverage';
  const wantsPeg = id === 'synthetics-cdp';
  // Hooks run unconditionally; governed cache dedupes, and only the
  // strips for this workspace render.
  const bridge = useObservation(() => fetchBridgeFee(), []);
  const debridge = useObservation(() => fetchDebridgeBridgeQuote(), []);
  const perp = useObservation(() => fetchPerpFunding(), []);
  const peg = useObservation(() => fetchStablecoins(), []);
  if (!depth) return null;

  const bridgeSummary = bridgeRegistrySummary();
  const bridgeTop = loadBridgeCandidates()
    .slice()
    .sort((a, b) => b.chains.length - a.chains.length)
    .slice(0, 6);
  const perpRows = (perp.obs.value ?? []).slice(0, 8);
  const pegRows = (peg.obs.value ?? []).slice(0, 8);
  const fee = bridge.obs.value;
  const dlQuote = debridge.obs.value;

  return (
    <Panel title={`CW-6 depth — ${depth.group === 'routing' ? 'Routing' : 'Derivatives'} (recorded legs, prepare-only)`}>
      <div className="space-y-4">
        <div className="space-y-1.5">
          {depth.legs.map((leg) => (
            <Row key={leg.id}>
              <span className="min-w-0">
                <span className="font-semibold text-white">{leg.title}</span>
                <span className="block text-[10px] text-[#B8B8B8]">
                  SOURCE: {leg.source} — {leg.note}
                </span>
              </span>
              <span className={`shrink-0 font-semibold ${STATE_TONE[leg.state]}`}>{leg.state}</span>
            </Row>
          ))}
        </div>

        {isRouting && (
          <div className="space-y-2">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold text-white">
                BRIDGE FEE OBSERVATION — $50 USDC ETHEREUM → BASE (ACROSS)
              </p>
              <span className="flex items-center gap-2">
                <ProvenanceChip obs={bridge.obs} compact />
                <button type="button" onClick={bridge.refresh} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60">
                  REFRESH
                </button>
              </span>
            </div>
            {fee ? (
              <Row>
                <span className="text-white">{fee.token} {fee.fromChain} → {fee.toChain}</span>
                <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
                  <span>AMOUNT {fmtUsd(fee.amountUsd)}</span>
                  <span>FEE {fee.feeUsd === null ? 'NO_DATA' : fmtUsd(fee.feeUsd)}</span>
                  <span>OUTPUT {fee.outputUsd === null ? 'NO_DATA' : fmtUsd(fee.outputUsd)}</span>
                  <span>FILL {fee.fillTimeSec === null ? 'NO_DATA' : `~${fee.fillTimeSec}s`}</span>
                </span>
              </Row>
            ) : (
              <MonoLine>NO DATA — THE BRIDGE FEE COULD NOT BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.</MonoLine>
            )}
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold text-white">
                BRIDGE QUOTE OBSERVATION — $50 USDC ETHEREUM → BASE (DEBRIDGE DLN, QUOTE-ONLY)
              </p>
              <span className="flex items-center gap-2">
                <ProvenanceChip obs={debridge.obs} compact />
                <button type="button" onClick={debridge.refresh} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60">
                  REFRESH
                </button>
              </span>
            </div>
            {dlQuote ? (
              <Row>
                <span className="text-white">{dlQuote.token} {dlQuote.fromChain} → {dlQuote.toChain}</span>
                <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
                  <span>AMOUNT {fmtUsd(dlQuote.amountUsd)}</span>
                  <span>OUTPUT {dlQuote.outputUsd === null ? 'NO_DATA' : fmtUsd(dlQuote.outputUsd)}</span>
                  <span>OPERATING EXPENSE {dlQuote.operatingExpenseUsd === null ? 'NO_DATA' : fmtUsd(dlQuote.operatingExpenseUsd)}</span>
                  <span>FEE NO_DATA · FILL NO_DATA</span>
                </span>
              </Row>
            ) : (
              <MonoLine>NO DATA — THE DEBRIDGE QUOTE COULD NOT BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.</MonoLine>
            )}
            <MonoLine>QUOTE-ONLY OBSERVATIONS SIDE BY SIDE — NO BEST ROUTE IS SELECTED OR RECOMMENDED, AND NO TRANSACTION IS BUILT, SIGNED, OR SENT.</MonoLine>
            <MonoLine>
              BRIDGE CANDIDATES ON THIS DEVICE: {bridgeSummary.bridgeCount} RECORDED · {bridgeSummary.chainsCovered} CHAINS COVERED · ALL UNVERIFIED
              {bridgeSummary.bridgeCount === 0 ? ' — NO DISCOVERY SCAN HAS RECORDED CANDIDATES HERE YET; THAT IS A LOCAL RECORD STATE, NOT A CLAIM THAT NO BRIDGES EXIST.' : ''}
            </MonoLine>
            {bridgeTop.map((b) => (
              <Row key={b.id}>
                <span className="min-w-0 text-white">{b.name} <span className="text-[#B8B8B8]">{b.subclass}</span></span>
                <span className="text-[#B8B8B8]">{b.chains.length} CHAINS · {b.truthState} · SRC {b.source}</span>
              </Row>
            ))}
          </div>
        )}

        {wantsPerp && (
          <div className="space-y-2">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold text-white">
                PERPETUAL FUNDING · 8H (HYPERLIQUID) — HOLDING-COST OBSERVATION
              </p>
              <span className="flex items-center gap-2">
                <ProvenanceChip obs={perp.obs} compact />
                <button type="button" onClick={perp.refresh} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60">
                  REFRESH
                </button>
              </span>
            </div>
            {perpRows.length === 0 ? (
              <MonoLine>NO DATA — THE PERPETUAL FUNDING FEED COULD NOT BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.</MonoLine>
            ) : (
              perpRows.map((p) => (
                <Row key={p.coin}>
                  <span className="font-semibold text-white">{p.coin}</span>
                  <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
                    <span>OI {p.openInterest === null ? 'NO_DATA' : fmtUsd(p.openInterest)}</span>
                    <span>MARK {p.markPrice === null ? 'NO_DATA' : fmtUsd(p.markPrice)}</span>
                    <span className={p.fundingPct8h >= 0 ? 'text-white' : 'text-[#FFB020]'}>
                      {p.fundingPct8h >= 0 ? '+' : ''}{p.fundingPct8h.toFixed(4)}% / 8h
                    </span>
                  </span>
                </Row>
              ))
            )}
            <MonoLine>FUNDING IS WHAT A POSITION PAYS OR RECEIVES TO BE HELD — NOT A RETURN, NOT A RECOMMENDATION. NO POSITION EXISTS HERE.</MonoLine>
          </div>
        )}

        {wantsPeg && (
          <div className="space-y-2">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-semibold text-white">
                SYNTHETIC / STABLECOIN PEG OBSERVATION (DEFILLAMA) — PEG LEG ONLY
              </p>
              <span className="flex items-center gap-2">
                <ProvenanceChip obs={peg.obs} compact />
                <button type="button" onClick={peg.refresh} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60">
                  REFRESH
                </button>
              </span>
            </div>
            {pegRows.length === 0 ? (
              <MonoLine>NO DATA — THE STABLECOIN INDEX COULD NOT BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.</MonoLine>
            ) : (
              pegRows.map((s, i) => (
                <Row key={`${s.symbol}-${i}`}>
                  <span className="min-w-0 text-white">{s.symbol} <span className="text-[#B8B8B8]">{s.name}</span></span>
                  <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
                    <span>{s.price === null ? 'NO_DATA' : fmtUsd(s.price)}</span>
                    <span className={s.pegDeviationPct !== null && Math.abs(s.pegDeviationPct) >= 1 ? 'text-[#FFB020]' : ''}>
                      PEG {s.pegDeviationPct === null ? 'NO_DATA' : `${s.pegDeviationPct.toFixed(3)}%`}
                    </span>
                  </span>
                </Row>
              ))
            )}
            <MonoLine>PEG OBSERVATION ONLY — CDP COLLATERAL, DEBT AND LIQUIDATION STATE ARE NOT READ AND NEVER DERIVED FROM PEG DATA.</MonoLine>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-semibold text-white">PREPARE CHECKLIST (OWNER ANALYSIS — EXECUTION DISABLED)</p>
          {depth.prepareChecklist.map((step, i) => (
            <MonoLine key={i}>{i + 1}. {step}</MonoLine>
          ))}
        </div>
      </div>
    </Panel>
  );
};
