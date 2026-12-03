/* Lending Center — live panel (Phase 1, 2026-12-03; spec §5 phase 1).
 *
 * Reuses the already-wired, keyless DefiLlama feeds — fetchYields,
 * fetchProtocolIndex, fetchStablecoins — via useObservation +
 * ProvenanceChip, lending-filtered, inside the Lending Center surface.
 * No new source, no new key, no new dependency, no new taxonomy.
 *
 * Verified live 2026-12-03 while building this panel:
 * - Protocol slugs are versioned: aave-v3, aave-v2, compound-v3,
 *   kamino-lend. No parent 'aave' / 'compound-finance' / 'kamino' rows
 *   exist in the index — the slice filters on the versioned slugs.
 * - The yields feed carries NO borrow-rate fields anywhere
 *   (apyBaseBorrow absent from every row). The borrow leg is shown as
 *   NO DATA; borrow APYs are never derived from supply APYs.
 * - Yields arrive in percent, labelled source-reported variable rate,
 *   observed at fetch time — never a promise, never a platform figure.
 *
 * Rows use flex-wrap + min-w-0 throughout (the Positions money-rows
 * lesson): a row must wrap inside its cell, never stretch the page.
 * Read-only: no supply/borrow action, no wallet connect, no amount
 * entry. Execution DISABLED (ladder top RECOMMEND).
 */
import React from 'react';
import { fetchProtocolIndex, fetchStablecoins, fetchYields, fmtUsd, useObservation } from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';
import { MonoLine, Panel } from './shared';

/** Lending projects in the yields watched set (spec §4.1). */
const LENDING_PROJECTS = new Set(['aave-v3', 'aave-v2', 'compound-v3', 'kamino']);

/** Protocol slugs for Aave / Compound / Kamino (versioned — verified live). */
const LENDING_PROTOCOL_SLUGS = new Set(['aave-v3', 'aave-v2', 'compound-v3', 'kamino-lend']);

/** Collateral stablecoins for the strip (spec §4.1 / §4.5). */
const COLLATERAL_STABLECOINS = new Set(['USDC', 'DAI', 'USDT']);

export const LendingLivePanel: React.FC = () => {
  const yields = useObservation(() => fetchYields(), []);
  const protocols = useObservation(() => fetchProtocolIndex(), []);
  const stablecoins = useObservation(() => fetchStablecoins(), []);

  const lendingPools = (yields.obs.value ?? []).filter((p) => LENDING_PROJECTS.has(p.project)).slice(0, 8);
  const lendingProtocols = (protocols.obs.value ?? []).filter((p) => LENDING_PROTOCOL_SLUGS.has(p.slug));
  const collateral = (stablecoins.obs.value ?? []).filter((s) => COLLATERAL_STABLECOINS.has(s.symbol));

  return (
    <Panel title="Live — lending rates (supply)">
      <div className="space-y-4">
        {/* Supply-APY strip (spec §4.1): lending-filtered yields, top by TVL. */}
        <div className="space-y-2">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] font-semibold text-white">
              SUPPLY APY — LENDING POOLS · TOP BY TVL
            </p>
            <span className="flex items-center gap-2">
              <ProvenanceChip obs={yields.obs} />
              <button
                type="button"
                onClick={yields.refresh}
                className="rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60"
              >
                REFRESH
              </button>
            </span>
          </div>
          {lendingPools.length > 0 ? (
            <div className="space-y-1.5">
              {lendingPools.map((p, i) => (
                <div
                  key={`${p.project}-${p.symbol}-${p.chain}-${i}`}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2"
                >
                  <span className="min-w-0 font-mono text-xs">
                    <span className="font-semibold text-white">{p.project}</span>{' '}
                    <span className="text-[#B8B8B8]">
                      {p.symbol} · {p.chain}
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-3 font-mono text-xs">
                    <span className="text-[#B8B8B8]">TVL {fmtUsd(p.tvlUsd)}</span>
                    <span className="font-bold text-white">{p.apy.toFixed(2)}%</span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-[#B8B8B8]">
              {yields.loading
                ? 'FETCHING — the DefiLlama pool index (one fetch, governor-cached)…'
                : 'NO DATA — DefiLlama Yields could not be reached, or no lending pool was in the watched top 10. No yield figure is invented.'}
            </p>
          )}
          <MonoLine>
            BORROW LEG: NO DATA — BORROW RATES ARE NOT AVAILABLE FROM THE CURRENT SOURCE
            (DEFILLAMA YIELDS CARRIES NO BORROW-RATE FIELDS). BORROW APYS ARE NEVER DERIVED
            FROM SUPPLY APYS.
          </MonoLine>
        </div>

        {/* Protocol identity slice (spec §4.1/4.2): Aave / Compound / Kamino. */}
        <div className="space-y-2">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] font-semibold text-white">
              PROTOCOLS — IDENTITY &amp; AUDIT EVIDENCE
            </p>
            <span className="flex items-center gap-2">
              <ProvenanceChip obs={protocols.obs} />
              <button
                type="button"
                onClick={protocols.refresh}
                className="rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60"
              >
                REFRESH
              </button>
            </span>
          </div>
          {lendingProtocols.length > 0 ? (
            <div className="space-y-1.5">
              {lendingProtocols.map((p) => (
                <div
                  key={p.slug}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2"
                >
                  <span className="min-w-0 font-mono text-xs">
                    <span className="font-semibold text-white">{p.name}</span>{' '}
                    <span className="text-[#B8B8B8]">{p.category ?? 'NO CATEGORY RECORDED'}</span>
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-3 font-mono text-xs text-[#B8B8B8]">
                    <span>CHAINS {p.chains.length}</span>
                    <span>AUDITS {p.audits === null ? 'NO DATA' : p.audits}</span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-[#B8B8B8]">
              {protocols.loading
                ? 'FETCHING — the DefiLlama protocol index…'
                : 'NO DATA — DefiLlama Protocols could not be reached. No protocol identity is invented.'}
            </p>
          )}
        </div>

        {/* Stablecoin collateral strip (spec §4.1/4.5): USDC, DAI, USDT. */}
        <div className="space-y-2">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] font-semibold text-white">
              COLLATERAL — STABLECOIN PEG &amp; CIRCULATING SUPPLY
            </p>
            <span className="flex items-center gap-2">
              <ProvenanceChip obs={stablecoins.obs} />
              <button
                type="button"
                onClick={stablecoins.refresh}
                className="rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60"
              >
                REFRESH
              </button>
            </span>
          </div>
          {collateral.length > 0 ? (
            <div className="space-y-1.5">
              {collateral.map((s) => (
                <div
                  key={s.symbol}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2"
                >
                  <span className="min-w-0 font-mono text-xs">
                    <span className="font-semibold text-white">{s.symbol}</span>{' '}
                    <span className="text-[#B8B8B8]">{s.name}</span>
                  </span>
                  <span className="flex min-w-0 flex-wrap items-center gap-3 font-mono text-xs">
                    <span className="text-[#B8B8B8]">
                      CIRC {s.circulatingUsd === null ? 'NO DATA' : fmtUsd(s.circulatingUsd)}
                    </span>
                    <span className="text-white">{s.price === null ? 'NO DATA' : fmtUsd(s.price)}</span>
                    <span className="text-[#B8B8B8]">
                      PEG {s.pegDeviationPct === null ? 'NO DATA' : `${s.pegDeviationPct.toFixed(3)}%`}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-[#B8B8B8]">
              {stablecoins.loading
                ? 'FETCHING — the DefiLlama stablecoin index…'
                : 'NO DATA — DefiLlama Stablecoins could not be reached. No peg or price is invented.'}
            </p>
          )}
        </div>

        <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          APY IS SOURCE-REPORTED IN PERCENT, VARIABLE, OBSERVED AT FETCH TIME — NOT A PROMISE
          AND NOT A PLATFORM FIGURE. READ-ONLY: NO SUPPLY OR BORROW ACTION, NO WALLET CONNECT,
          NO AMOUNT ENTRY — EXECUTION IS DISABLED.
        </p>
      </div>
    </Panel>
  );
};
