/* Queued intelligence panel (2026-12-12) — renders
 * src/queued-intelligence.ts inside the workspaces each
 * package belongs to: dependency/failure-cascade (risk,
 * intelligence, security, oracle, bridge, protocols,
 * networks), tokenomics/treasury (governance, protocols,
 * markets-assets), MEV (trading, swap, dex-aggregation,
 * arbitrage, flash-loans), simulator path comparison
 * (opportunities, trading), per-token surface
 * (markets-assets, portfolio, positions).
 * Qualitative / recorded truth only — UNKNOWN, UNMEASURED,
 * NOT_CONNECTED and NO_DATA render as themselves, never as
 * zero, never green, never scored. Execution DISABLED. */
import React, { useMemo, useState } from 'react';
import { MonoLine, Panel } from './shared';
import {
  CASCADE_PATHS, DEPENDENCY_NODES, MEV_ROWS, TOKENOMICS_ROWS, TREASURY_ROWS,
  cascadeReach, compareSimulationPaths, dependencyForWorkspace,
  perTokenSurface, perTokenSymbols, type EvidenceRow,
} from '../queued-intelligence';
import { loadSimulations } from '../simulator';
import { observeTokenAddress, type TokenObservation } from '../platform-evidence-depth';

const Row: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="min-w-0 break-words rounded bg-[#151515] px-2 py-1.5 font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
    {children}
  </p>
);
const Head: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="break-words font-mono text-[9px] leading-relaxed text-[#00B7FF]">{children}</p>
);

const EvidenceList: React.FC<{ title: string; rows: EvidenceRow[] }> = ({ title, rows }) => (
  <div className="space-y-1.5">
    <Head>{title} — NO FIGURE WITHOUT THE EVIDENCE NAMED</Head>
    <div className="grid gap-1.5 sm:grid-cols-2">
      {rows.map((r) => (
        <Row key={r.item}>
          <span className="text-white">{r.item}</span> —{' '}
          <span className="text-[#FFB020]">{r.state}</span>
          <br />
          {r.evidenceNeeded}
        </Row>
      ))}
    </div>
  </div>
);

const DependencySection: React.FC<{ id: string }> = ({ id }) => {
  const { nodes, cascades } = dependencyForWorkspace(id);
  const shownNodes = nodes.length ? nodes : DEPENDENCY_NODES;
  const shownCascades = cascades.length ? cascades : CASCADE_PATHS;
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Head>
          DEPENDENCY MAP — {shownNodes.length} OF {DEPENDENCY_NODES.length} RECORDED NODES WATCHED
          HERE; EVERY NODE UNMEASURED UNTIL A GOVERNED SOURCE MEASURES IT; NO SCORE
        </Head>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {shownNodes.map((n) => (
            <Row key={n.id}>
              <span className="text-white">{n.label}</span> — {n.state}
              <br />
              If it breaks: {n.breaks}
              <br />
              Depends on: {n.dependsOn.join(', ') || 'nothing recorded above it'} · downstream
              reach: {cascadeReach(n.id).join(', ') || 'none recorded'}
            </Row>
          ))}
        </div>
      </div>
      <div className="space-y-1.5">
        <Head>
          FAILURE CASCADES — {shownCascades.length} QUALITATIVE CHAINS; ORDER OF PROPAGATION,
          NEVER A PROBABILITY
        </Head>
        {shownCascades.map((c) => (
          <Row key={c.id}>
            <span className="text-white">{c.name}</span> — trigger: {c.trigger} · {c.state}
            <br />
            {c.steps.join(' → ')}
            <br />
            Owner check: {c.ownerCheck}
          </Row>
        ))}
      </div>
    </div>
  );
};

const SimulatorComparison: React.FC = () => {
  const cmp = useMemo(() => compareSimulationPaths(loadSimulations()), []);
  return (
    <div className="space-y-1.5">
      <Head>
        SIMULATOR PATH COMPARISON — {cmp.rows.length} RECORDED PATH(S) ON THIS DEVICE;
        VERDICT {cmp.verdict}
      </Head>
      {cmp.rows.length > 0 && (
        <div className="overflow-x-auto rounded border border-white/10">
          <table className="w-full min-w-[560px] text-left font-mono text-[11px] text-[#B8B8B8]">
            <thead>
              <tr className="bg-[#151515] text-white">
                <th className="px-2 py-1.5 font-semibold">Path</th>
                <th className="px-2 py-1.5 font-semibold">Amount (assumption)</th>
                <th className="px-2 py-1.5 font-semibold">Network</th>
                <th className="px-2 py-1.5 font-semibold">Strategy</th>
                <th className="px-2 py-1.5 font-semibold">Unknowns recorded</th>
                <th className="px-2 py-1.5 font-semibold">Expected outcome</th>
              </tr>
            </thead>
            <tbody>
              {cmp.rows.map((r) => (
                <tr key={r.id} className="border-t border-white/10">
                  <td className="break-words px-2 py-1.5 text-white">{r.title}</td>
                  <td className="px-2 py-1.5">{r.amount} {r.currency}</td>
                  <td className="px-2 py-1.5">{r.networkId}</td>
                  <td className="break-words px-2 py-1.5">{r.strategyId}</td>
                  <td className="px-2 py-1.5">{r.unknownCount}</td>
                  <td className="px-2 py-1.5 text-[#FFB020]">{r.expectedOutcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {cmp.rows.length > 1 && (
        <MonoLine>
          SHARED ACROSS PATHS: {cmp.shared.join(', ') || 'NONE'} · DIVERGENT:{' '}
          {cmp.divergent.join(', ') || 'NONE'} — DIVERGENCE IS THE COMPARISON; OUTCOME NEVER RANKS.
        </MonoLine>
      )}
      <MonoLine>{cmp.note.toUpperCase()}</MonoLine>
    </div>
  );
};

const PerTokenSection: React.FC = () => {
  const symbols = useMemo(perTokenSymbols, []);
  const [symbol, setSymbol] = useState(symbols[0] ?? '');
  const surface = perTokenSurface(symbol);
  const [address, setAddress] = useState('');
  const [obs, setObs] = useState<TokenObservation | null>(null);
  const [observing, setObserving] = useState(false);
  const runObserve = async (addr: string) => {
    setObserving(true);
    try { setObs(await observeTokenAddress(addr)); } finally { setObserving(false); }
  };
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Head>
          PER-TOKEN SURFACE — {symbols.length} RECORDED SYMBOLS IN THE TIERED ASSET UNIVERSE;
          RECORDS UNVERIFIED; PRICE NO_DATA HERE
        </Head>
        <select
          aria-label="Select token"
          value={symbol}
          onChange={(e) => setSymbol(e.target.value)}
          className="min-h-[44px] w-full min-w-0 rounded-lg border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white sm:w-64"
        >
          {symbols.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <div className="space-y-1.5">
          <Head>PER-TOKEN OBSERVATION — EXPLICIT ADDRESS ONLY (USER-TYPED OR CATALOGUED CONTRACT); OBSERVATION-ONLY, NO_DATA ON FAILURE, IDENTITY STAYS UNVERIFIED</Head>
          <div className="flex flex-wrap gap-1.5">
            <input aria-label="Token contract address" value={address} onChange={(e) => setAddress(e.target.value)}
              placeholder="0x… contract address (never guessed from symbol)"
              className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white" />
            <button type="button" disabled={observing}
              className="min-h-[44px] rounded-lg border border-white/20 px-3 font-mono text-[11px] text-white disabled:opacity-50"
              onClick={() => void runObserve(address)}>
              {observing ? 'Observing…' : 'Observe address'}
            </button>
            {surface?.contract && (
              <button type="button" disabled={observing}
                className="min-h-[44px] rounded-lg border border-white/20 px-3 font-mono text-[11px] text-white disabled:opacity-50"
                onClick={() => { setAddress(surface.contract!.address); void runObserve(surface.contract!.address); }}>
                Observe catalogued {surface.symbol} contract
              </button>
            )}
          </div>
          {obs && (
            <Row>
              <span className="text-white">{obs.address || '(empty)'}</span> — {obs.state} · truthState {obs.truthState}
              <br />
              DexScreener pair intel: {obs.pairIntel?.value
                ? `${obs.pairIntel.value.chainId}/${obs.pairIntel.value.dexId} · price ${obs.pairIntel.value.priceUsd ?? 'NO_DATA'} · liquidity ${obs.pairIntel.value.liquidityUsd ?? 'NO_DATA'} · 24h volume ${obs.pairIntel.value.volume24h ?? 'NO_DATA'} · ${obs.pairIntel.value.pairCount} pair(s) · source ${obs.pairIntel.source ?? 'NO_DATA'}`
                : 'NO_DATA'}
              <br />
              GeckoTerminal (Ethereum network) price: {obs.geckoPrice?.value
                ? `${obs.geckoPrice.value.priceUsd} · source ${obs.geckoPrice.source ?? 'NO_DATA'}`
                : 'NO_DATA'}
              <br />
              {obs.note}
            </Row>
          )}
        </div>
        {surface ? (
          <Row>
            <span className="text-white">{surface.symbol}</span> — {surface.subclass} · tier(s){' '}
            {surface.tiers.join(', ')} · {surface.families.join(' · ')}
            <br />
            Contract: {surface.contractState}
            {surface.contract
              ? ` — ${surface.contract.address} on ${surface.contract.network} (${surface.contract.support})`
              : ' — discovery task, never guessed from the symbol'}
            <br />
            truthState {surface.truthState} · price {surface.priceState}
            <br />
            {surface.note}
          </Row>
        ) : (
          <Row>NO_DATA — that symbol is not in the recorded asset universe; no record is invented.</Row>
        )}
      </div>
      {surface && (
        <>
          <div className="space-y-1.5">
            <Head>DEPENDENCIES FOR {surface.symbol} — UNMEASURED, QUALITATIVE</Head>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {surface.dependencies.map((n) => (
                <Row key={n.id}>
                  <span className="text-white">{n.label}</span> — if it breaks: {n.breaks}
                </Row>
              ))}
            </div>
            {surface.cascades.map((c) => (
              <Row key={c.id}>
                <span className="text-white">{c.name}</span>: {c.steps.join(' → ')}
              </Row>
            ))}
          </div>
          <EvidenceList title={`TOKENOMICS — ${surface.symbol}`} rows={surface.tokenomics} />
          <EvidenceList title={`TREASURY — ${surface.symbol} PROTOCOL CONTEXT`} rows={surface.treasury} />
          <EvidenceList title={`MEV EXPOSURE — ${surface.symbol} ROUTES`} rows={surface.mev} />
        </>
      )}
    </div>
  );
};

const DEPENDENCY_IDS = new Set([
  'risk', 'intelligence', 'security', 'oracle', 'bridge', 'protocols', 'networks',
]);
const TOKENOMICS_IDS = new Set(['governance', 'protocols', 'markets-assets']);
const MEV_IDS = new Set(['trading', 'swap', 'dex-aggregation', 'arbitrage', 'flash-loans']);
const SIMULATOR_IDS = new Set(['opportunities', 'trading']);
const PER_TOKEN_IDS = new Set(['markets-assets', 'portfolio', 'positions']);

export function queuedPanelApplies(id: string): boolean {
  return (
    DEPENDENCY_IDS.has(id) || TOKENOMICS_IDS.has(id) || MEV_IDS.has(id) ||
    SIMULATOR_IDS.has(id) || PER_TOKEN_IDS.has(id)
  );
}

export const QueuedIntelligencePanel: React.FC<{ id: string }> = ({ id }) => {
  if (!queuedPanelApplies(id)) return null;
  return (
    <Panel title="Queued intelligence — dependency, tokenomics, treasury, MEV, simulator, per-token">
      <div className="min-w-0 space-y-4">
        {DEPENDENCY_IDS.has(id) && <DependencySection id={id} />}
        {TOKENOMICS_IDS.has(id) && (
          <>
            <EvidenceList title="TOKENOMICS SURFACE" rows={TOKENOMICS_ROWS} />
            <EvidenceList title="TREASURY SURFACE" rows={TREASURY_ROWS} />
          </>
        )}
        {MEV_IDS.has(id) && <EvidenceList title="MEV SURFACE — OBSERVATION ONLY" rows={MEV_ROWS} />}
        {SIMULATOR_IDS.has(id) && <SimulatorComparison />}
        {PER_TOKEN_IDS.has(id) && <PerTokenSection />}
        <MonoLine>
          ABSENCE RENDERS AS ITSELF — UNKNOWN / UNMEASURED / NOT_CONNECTED / NO_DATA, NEVER ZERO
          AND NEVER A SCORE. EXECUTION DISABLED; NOTHING HERE SIGNS, SENDS OR MOVES FUNDS.
        </MonoLine>
      </div>
    </Panel>
  );
};
