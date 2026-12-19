/* DEX58 gated / no-feed seat observation legs (Lane F, 2026-12-15).
 * Rendered evidence inside the shell: each strip fetches only on
 * its own seat (child components), carries provenance, and is
 * labelled observation-only. Seat classification and counts do
 * NOT flip here — ai-compute/modular stay GATED, cex-intelligence
 * stays NO_FEED, partition stays 53+2+3+0 until the owner rules.
 * No account, key, order, signing, or execution anywhere. */
import React from 'react';
import { useObservation } from '../live-data';
import {
  fetchAiComputeInference, fetchModularDa, fetchCexObservation,
} from '../live-data-gated';
import { dex58FlipIntelFor } from '../dex58-flip-intel';
import { ProvenanceChip } from '../ProvenanceChip';
import { MonoLine, Panel } from './shared';

const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]">
    {children}
  </div>
);

const Head: React.FC<{ title: string; obs: Parameters<typeof ProvenanceChip>[0]['obs']; refresh: () => void; loading: boolean }> = ({ title, obs, refresh, loading }) => (
  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
    <p className="font-mono text-[11px] font-semibold text-white">{title}</p>
    <span className="flex items-center gap-2">
      <ProvenanceChip obs={obs} compact />
      <button type="button" onClick={refresh} disabled={loading} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60 disabled:opacity-50">
        {loading ? 'LOADING…' : 'REFRESH'}
      </button>
    </span>
  </div>
);

const usd = (v: number | null) => (v === null ? 'UNKNOWN' : `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`);
const per1M = (v: number | null) => (v === null ? 'UNKNOWN' : `$${v.toFixed(v < 0.1 ? 4 : 2)}/1M`);

const AiComputeStrip: React.FC = () => {
  const o = useObservation(() => fetchAiComputeInference(), []);
  const v = o.obs.value;
  return (
    <div className="space-y-2">
      <Head title="AI INFERENCE LIST PRICING (OPENROUTER) — OBSERVATION ONLY" obs={o.obs} refresh={o.refresh} loading={o.loading} />
      {!v ? (
        <MonoLine>{o.loading ? 'FETCHING — OPENROUTER PUBLIC MODELS LIST…' : 'NO DATA — THE OPENROUTER MODELS LIST COULD NOT BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.'}</MonoLine>
      ) : (
        <>
          <Row>
            <span className="font-semibold text-white">{v.totalModels} MODELS LISTED</span>
            <span className="text-[#B8B8B8]">{v.pricedModels} PRICED · {v.freeModels} FREE IDS · CHEAPEST PROMPT PRICE FIRST (NOT A RECOMMENDATION)</span>
          </Row>
          {v.rows.map((r) => (
            <Row key={r.id}>
              <span className="min-w-0 text-white">{r.id}
                <span className="block text-[10px] text-[#B8B8B8]">CONTEXT {r.contextLength === null ? 'UNKNOWN' : r.contextLength.toLocaleString('en-US')} TOKENS{r.free ? ' · FREE ID' : ''}</span>
              </span>
              <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
                <span>PROMPT {per1M(r.promptUsdPer1M)}</span>
                <span>COMPLETION {per1M(r.completionUsdPer1M)}</span>
              </span>
            </Row>
          ))}
        </>
      )}
      <MonoLine>INFERENCE LIST PRICE ONLY — NO GPU LEASE PRICE, NO QUALITY CLAIM. AKASH/VAST GPU DATA IS CORS-ABSENT (BROWSER-BLOCKED), NEVER WIRED DIRECT.</MonoLine>
    </div>
  );
};

const ModularStrip: React.FC = () => {
  const o = useObservation(() => fetchModularDa(), []);
  const v = o.obs.value;
  return (
    <div className="space-y-2">
      <Head title="CELESTIA DATA-AVAILABILITY LAYER (CELENIUM) — OBSERVATION ONLY" obs={o.obs} refresh={o.refresh} loading={o.loading} />
      {!v ? (
        <MonoLine>{o.loading ? 'FETCHING — CELENIUM CELESTIA INDEXER…' : 'NO DATA — THE CELENIUM INDEXER COULD NOT BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.'}</MonoLine>
      ) : (
        <>
          <Row>
            <span className="font-semibold text-white">DA HEAD {v.lastHeight === null ? 'UNKNOWN' : v.lastHeight.toLocaleString('en-US')}</span>
            <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
              <span>CHAIN {v.chainId ?? 'UNKNOWN'}</span>
              <span>SYNCED {v.synced === null ? 'UNKNOWN' : String(v.synced).toUpperCase()}</span>
              <span>{v.lastTime ?? 'TIME UNKNOWN'}</span>
            </span>
          </Row>
          <Row>
            <span className="text-white">TOTAL BLOBS {v.totalBlobsSize === null ? 'UNKNOWN' : `${(v.totalBlobsSize / 1e12).toFixed(2)} TB`}</span>
            <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
              <span>NAMESPACES {v.totalNamespaces === null ? 'UNKNOWN' : v.totalNamespaces.toLocaleString('en-US')}</span>
              <span>VALIDATORS {v.totalValidators === null ? 'UNKNOWN' : v.totalValidators.toLocaleString('en-US')}</span>
            </span>
          </Row>
          {v.blobs.map((b, i) => (
            <Row key={`${b.height}-${i}`}>
              <span className="text-white">BLOB @ HEIGHT {b.height === null ? 'UNKNOWN' : b.height.toLocaleString('en-US')}</span>
              <span className="text-[#B8B8B8]">SIZE {b.size === null ? 'UNKNOWN' : `${b.size.toLocaleString('en-US')} B`} · {b.time ?? 'TIME UNKNOWN'}</span>
            </Row>
          ))}
        </>
      )}
      <MonoLine>DA LAYER ONLY — NO SEQUENCING OR SETTLEMENT FIGURE IS BLENDED IN. INDEXER-REPORTED, NOT A DA PROOF. L2BEAT API SHUT DOWN 2026-12-15, NEVER WIRED.</MonoLine>
    </div>
  );
};

const CexStrip: React.FC = () => {
  const o = useObservation(() => fetchCexObservation(), []);
  const rows = o.obs.value ?? [];
  return (
    <div className="space-y-2">
      <Head title="CEX PUBLIC BTC TICKERS — OBSERVATION ONLY, NO CANONICAL FEED" obs={o.obs} refresh={o.refresh} loading={o.loading} />
      {rows.length === 0 ? (
        <MonoLine>{o.loading ? 'FETCHING — PUBLIC VENUE TICKERS…' : 'NO DATA — NO VENUE TICKER COULD BE READ. NOTHING IS INVENTED TO FILL THIS STRIP.'}</MonoLine>
      ) : rows.map((r) => (
        <Row key={r.venue}>
          <span className="min-w-0 text-white">{r.venue} {r.pair}
            <span className="block text-[10px] text-[#B8B8B8]">PUBLIC TICKER · NO ACCOUNT/KEY/ORDER{r.pair.includes('USDT') ? ' · USDT PAIR, NOT USD' : ''}</span>
          </span>
          <span className="flex flex-wrap items-center gap-3 text-[#B8B8B8]">
            <span>LAST <span className="font-bold text-white">{usd(r.last)}</span></span>
            <span>BID {usd(r.bid)}</span>
            <span>ASK {usd(r.ask)}</span>
          </span>
        </Row>
      ))}
      <MonoLine>TICKERS ARE NOT CEX INTELLIGENCE — NO RESERVE, FLOW, OR MARKET-STRUCTURE CLAIM. COINGECKO TRUST_SCORE IS THEIR SCORE, NOT CARRIED.</MonoLine>
    </div>
  );
};

/* Flip intelligence: five shown components, no single score,
 * UNKNOWN never zero, assignment PROPOSED_NOT_ASSIGNED. */
const FlipIntelStrip: React.FC<{ id: string }> = ({ id }) => {
  const i = dex58FlipIntelFor(id);
  if (!i) return null;
  const rows: Array<[string, string]> = [
    ['EVIDENCE', i.evidence], ['COVERAGE', i.coverage],
    ['SOURCE RISK', i.sourceRisk], ['FLIP RISK', i.flipRisk],
    ['ASSIGNMENT', `${i.assignment} — PREPARE-ONLY, EXECUTION ${i.execution}, OWNER RULING OWED`],
  ];
  return (
    <div className="space-y-2">
      <MonoLine>FLIP INTELLIGENCE — FIVE COMPONENTS SHOWN, NO SINGLE SCORE</MonoLine>
      {rows.map(([k, v]) => (
        <Row key={k}>
          <span className="font-semibold text-white">{k}</span>
          <span className="min-w-0 text-[#B8B8B8]">{v}</span>
        </Row>
      ))}
    </div>
  );
};

export const Dex58GatedLegPanel: React.FC<{ id: string }> = ({ id }) => {
  if (id !== 'ai-compute' && id !== 'modular' && id !== 'cex-intelligence') return null;
  return (
    <Panel title="Gated seat — keyless observation leg (rendered, classification unchanged)">
      <div className="space-y-3">
        <MonoLine>
          THIS SEAT STAYS {id === 'cex-intelligence' ? 'NO_FEED' : 'GATED'} AND THE COUNT STAYS
          53+2+3+0 — THE LEG BELOW IS RENDERED EVIDENCE FOR THE OWNER FLIP RULING, NOT THE FLIP
          ITSELF. FREE_WITH_LIMITS, EXACT LIMITS UNKNOWN. EXECUTION DISABLED.
        </MonoLine>
        {id === 'ai-compute' && <AiComputeStrip />}
        {id === 'modular' && <ModularStrip />}
        {id === 'cex-intelligence' && <CexStrip />}
        <FlipIntelStrip id={id} />
      </div>
    </Panel>
  );
};
