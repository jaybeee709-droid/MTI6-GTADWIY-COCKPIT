/* Workspace live panels — mount component (2026-12-12, package 2).
 *
 * Renders the recorded mapping in src/workspace-live-panels.ts inside
 * a workspace detail: existing governed read-only panels only
 * (CryptoLiveSurfaces panels, LendingLivePanel) plus a yields strip
 * over the existing fetchYields fetcher, filtered to the projects
 * recorded for that workspace. No new source, key, or fetch path.
 *
 * Honesty: a yields feed that answered but carries no pool for the
 * recorded filter reads NO ROWS (absence in the watched top 10 is
 * not absence in the market); a feed that could not be read reads
 * NO DATA. NOT_CONNECTED legs render with their recorded reason.
 * Nothing here writes, signs, trades, or moves funds.
 */
import React from 'react';
import { fetchAddressBalances, fetchBitcoinTip, fetchYields, fmtUsd, useObservation } from '../live-data';
import { fetchUngate, type UngateKind } from '../live-data-ungate';
import { fetchDexDepth, type DexDepthKind } from '../live-data-dexdepth';
import { fetchDepth2, type Depth2Kind } from '../live-data-depth2';
import { fetchMiningLive, MINING_COST_TRUTH, MINING_PREPARE_PIPELINE } from '../live-data-mining';
import { fetchRpcFederation } from '../live-data-rpc';
import { RPC_TIERS, rpcFederationSummary, rpcStarLine, type RpcTier } from '../rpc-federation';
import { FEDERATED_CATEGORIES, federatedStarLine, federatedSummary, privacyFor, type FederatedWorld } from '../federated-data';
import { fetchCmcQuotes } from '../live-data-cmc';
import { sovereignStarLine } from '../sovereign-federation';
import { fetchSovereignHealth, fetchSovereignPrices } from '../live-data-sovereign';
import { acquisitionStarLine, compliantCrawlerStarLine } from '../data-acquisition';
import { fetchAcquisition } from '../live-data-acquisition';
import {
  WORKSPACE_MODES, assignedMode, botAssistPlan, loadModes, modeFor, modeRationale, modeSuitable, resetMode, setMode,
  type WorkspaceMode,
} from '../workspace-modes';
import { loadWatchWallet } from '../swap-desk';
import { fetchServerBotStatus } from '../server-bot-runtime';
import { ProvenanceChip } from '../ProvenanceChip';
import { MonoLine, Panel } from './shared';
import { LendingLivePanel } from './LendingLivePanel';
import {
  CryptoLiveSurfaces,
  DexVolumesPanel,
  GovernancePanel,
  PendleMarketsPanel,
  ProtocolFeesPanel,
  ProtocolIndexPanel,
  StablecoinsPanel,
} from '../worlds/CryptoLiveSurfaces';
import {
  workspaceLiveMountFor,
  type WorkspaceLivePanelMount,
} from '../workspace-live-panels';
import { StructuredDepth } from './WorkspaceStructuredPanel';

/** Yields strip over fetchYields, filtered to the recorded projects
 *  (absent filter = every watched pool). Same row shape and APY
 *  labelling as LendingLivePanel / LiveYieldsPanel. */
const YieldsStrip: React.FC<{ projects?: string[] }> = ({ projects }) => {
  const yields = useObservation(() => fetchYields(), []);
  const all = yields.obs.value ?? [];
  const rows = (projects ? all.filter((p) => projects.includes(p.project)) : all).slice(0, 8);
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">
          LIVE DATA — YIELDS · {projects ? projects.join(' · ').toUpperCase() : 'TOP WATCHED POOLS BY TVL'}
        </p>
        <span className="flex items-center gap-2">
          <ProvenanceChip obs={yields.obs} compact />
          <button
            type="button"
            onClick={yields.refresh}
            disabled={yields.loading}
            className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60 disabled:opacity-50"
          >
            {yields.loading ? 'LOADING…' : 'REFRESH'}
          </button>
        </span>
      </div>
      {rows.length > 0 ? (
        <div className="space-y-1.5">
          {rows.map((p, i) => (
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
        <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
          {yields.loading
            ? 'FETCHING — the DefiLlama pool index (one fetch, governor-cached)…'
            : yields.obs.value !== null
              ? `NO ROWS — DefiLlama Yields answered, but no ${projects ? projects.join(' / ') : 'watched'} pool is in the watched top 10 by TVL right now. Absence here is not absence in the market, and no figure is invented to fill it.`
              : 'NO DATA — DefiLlama Yields could not be reached. No yield figure is invented.'}
        </p>
      )}
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        APY IS SOURCE-REPORTED IN PERCENT, VARIABLE, OBSERVED AT FETCH TIME — NOT A PROMISE AND
        NOT A PLATFORM FIGURE. UNKNOWN IS NEVER SHOWN AS ZERO.
      </p>
    </div>
  );
};

/** Bitcoin tip strip over the existing fetchBitcoinTip fetcher
 *  (Blockstream Esplora public read API, keyless, read-only). */
const BitcoinTipStrip: React.FC = () => {
  const tip = useObservation(() => fetchBitcoinTip(), []);
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">
          LIVE DATA — BITCOIN BLOCK HEIGHT · BLOCKSTREAM ESPLORA
        </p>
        <span className="flex items-center gap-2">
          <ProvenanceChip obs={tip.obs} compact />
          <button type="button" onClick={tip.refresh} disabled={tip.loading}
            className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60 disabled:opacity-50">
            {tip.loading ? 'LOADING…' : 'REFRESH'}
          </button>
        </span>
      </div>
      <p className="font-mono text-xs text-white">
        {tip.obs.value
          ? `BLOCK HEIGHT ${tip.obs.value.height.toLocaleString('en-US')} — observed at fetch time, read-only.`
          : tip.loading
            ? 'FETCHING — Blockstream Esplora tip height…'
            : 'NO DATA — Blockstream Esplora could not be reached. No height is invented.'}
      </p>
    </div>
  );
};

/** Server bot status strip over the existing bots.serverStatus
 *  gateway read. State renders exactly as the server records it. */
const ServerBotsStrip: React.FC = () => {
  const [status, setStatus] = React.useState<Awaited<ReturnType<typeof fetchServerBotStatus>> | null>(null);
  const load = React.useCallback(() => { void fetchServerBotStatus().then(setStatus); }, []);
  React.useEffect(load, [load]);
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">
          LIVE DATA — SERVER BOT RUNTIME · STAR + ROTATING TRIBE PRINCIPALS
        </p>
        <button type="button" onClick={load}
          className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60">
          REFRESH
        </button>
      </div>
      {status === null ? (
        <p className="font-mono text-[11px] text-[#B8B8B8]">QUERYING bots.serverStatus…</p>
      ) : (
        <div className="space-y-1 font-mono text-[11px] text-[#B8B8B8]">
          <p><span className="font-semibold text-white">{status.state}</span> · schedule {status.scheduleCron} · ticks recorded: {status.tickCount ?? 'UNKNOWN'} · last run: {status.lastRunAt ?? 'NOT RECORDED'}</p>
          {status.latest && (
            <p>LATEST RUN {status.latest.id}: {status.latest.tasks.map((t) => `${t.principal} ${t.kind}=${t.state}`).join(' · ') || 'NO TASKS RECORDED'}</p>
          )}
          <p>EXECUTION DISABLED — PRACTICE/RESEARCH ONLY, NO EARNINGS CLAIMED.{status.note ? ` ${status.note}` : ''}</p>
        </div>
      )}
    </div>
  );
};


const UngateStrip: React.FC<{ kind: string }> = ({ kind }) => {
  const obs = useObservation(() => fetchUngate(kind as UngateKind), [kind]);
  const rows = obs.obs.value ?? [];
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">LIVE DATA — {kind.toUpperCase()} · KEYLESS READ-ONLY</p>
        <span className="flex items-center gap-2"><ProvenanceChip obs={obs.obs} compact />
        <button type="button" onClick={obs.refresh} disabled={obs.loading} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50">{obs.loading ? 'LOADING…' : 'REFRESH'}</button></span>
      </div>
      {rows.length ? rows.map((r,i)=>(<div key={i} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]"><span className="min-w-0"><span className="font-semibold text-white">{r.label}</span>{r.detail && <span className="block text-[10px] text-[#B8B8B8]">{r.detail}</span>}</span><span className="font-bold text-white">{r.value}</span></div>))
      : <p className="font-mono text-[11px] text-[#B8B8B8]">{obs.loading ? 'FETCHING keyless source…' : 'NO DATA — source could not be read. Nothing invented, UNKNOWN never zero.'}</p>}
    </div>
  );
};

/** RPC Federation workshop — tier rooms + measured health
 *  intelligence. STAR line renders recorded federation; live
 *  counts only from the measured gateway read. No score. */
const RpcFederationStrip: React.FC = () => {
  const [tier, setTier] = React.useState<RpcTier | undefined>(undefined);
  const obs = useObservation(() => fetchRpcFederation(tier), [tier]);
  const read = obs.obs.value;
  const rows = read?.rows ?? [];
  const summary = rpcFederationSummary(rows.length ? rows : undefined);
  const stateColor = (st: string) => st === 'LIVE' ? 'text-[#00B7FF]' : st === 'CHAIN_MISMATCH' ? 'text-[#FFB020]' : st === 'UNREACHABLE' ? 'text-[#FFB020]' : 'text-[#B8B8B8]';
  return (
    <div className="rounded-xl border border-[#00B7FF]/30 bg-[#101010] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">RPC FEDERATION WORKSHOP · {summary.endpoints} ENDPOINTS · {summary.chains} CHAINS · 6 TIERS</p>
        <span className="flex items-center gap-2"><ProvenanceChip obs={obs.obs} compact />
        <button type="button" onClick={obs.refresh} disabled={obs.loading} className="min-h-[44px] rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50">{obs.loading ? 'PROBING…' : 'PROBE HEALTH'}</button></span>
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]"><span className="font-bold text-[#8B5CFF]">STAR:</span> {rpcStarLine(rows.length ? rows : undefined)}</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {summary.byTier.map((t) => (
          <button key={t.tier} type="button" aria-pressed={tier === t.tier}
            onClick={() => setTier(tier === t.tier ? undefined : t.tier)}
            className={tier === t.tier ? 'rounded-lg border border-[#00B7FF] bg-[#00B7FF]/10 p-3 text-left' : 'rounded-lg border border-white/10 bg-[#151515] p-3 text-left hover:border-[#00B7FF]/50'}>
            <span className="block font-mono text-[11px] font-bold text-white">{t.room.toUpperCase()}</span>
            <span className="block font-mono text-[10px] text-[#00B7FF]">{t.title} · {t.endpoints} endpoints · {t.verified} verified</span>
            <span className="mt-1 block text-[10px] leading-snug text-[#B8B8B8]">{t.blurb}</span>
          </button>
        ))}
      </div>
      {rows.length ? (
        <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]">
              <span className="min-w-0"><span className="font-semibold text-white">{r.chain}</span>
                <span className="block text-[10px] text-[#B8B8B8]">{r.tier} · {r.detail}</span></span>
              <span className="text-right"><span className={`font-bold ${stateColor(r.state)}`}>{r.state}</span>
                <span className="block text-[10px] text-[#B8B8B8]">{r.blockHeight !== null ? `height ${r.blockHeight.toLocaleString()}` : 'height UNKNOWN'}{r.latencyMs !== null ? ` · ${r.latencyMs}ms` : ''}</span></span>
            </div>
          ))}
        </div>
      ) : <p className="font-mono text-[11px] text-[#B8B8B8]">{obs.loading ? 'PROBING gateway allowlist…' : 'NO DATA — gateway rpc.federation could not be read (preview may not serve it yet). Federation record above stands; no health invented.'}</p>}
      <p className="font-mono text-[10px] text-[#B8B8B8]">INFRASTRUCTURE LAYER: gateway allowlist probes only · keyed Alchemy/Helius server-only · self-hosted VPS PLANNED · no signing/broadcast · UNKNOWN never zero.</p>
    </div>
  );
};


/** Federated Data Architecture — 48 domains x 5 slots, bots
 *  catalog (Daniel 2026-12-13). Recorded catalog renders always;
 *  the CMC leg reads measured gateway quotes only (NO_DATA until
 *  MTI6_CMC_API_KEY is placed in Netlify and answers). No score. */

/** Sovereign layer inside the federated strip: super-fallback
 *  prices with the serving lane + every measured attempt, last
 *  measured lane health, and the permission law in one line. */
const SovereignSection: React.FC = () => {
  const prices = useObservation(() => fetchSovereignPrices(), []);
  const health = useObservation(() => fetchSovereignHealth(), []);
  const read = prices.obs.value;
  const rows = health.obs.value?.rows ?? [];
  return (
    <div className="rounded-lg border border-[#00B7FF]/25 bg-[#101820] px-3 py-2 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-bold text-[#00B7FF]">SOVEREIGN SUPER FALLBACK · GATEWAY CACHE + HEALTH + PERMISSION</p>
        <button type="button" onClick={() => { prices.refresh(); health.refresh(); }} disabled={prices.loading}
          className="min-h-[44px] rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50">
          {prices.loading ? 'ROUTING…' : 'ROUTE PRICES'}
        </button>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{sovereignStarLine()}</p>
      {read ? (
        <>
          <p className="font-mono text-[11px] text-white">
            {Object.entries(read.prices).map(([sym, v]) => `${sym} $${v.priceUsd.toLocaleString()}`).join(' · ')}
            <span className="text-[#B8B8B8]"> · lane {read.lane} · cache {read.cacheState}
              {read.missing.length ? ` · missing ${read.missing.join(',')} UNKNOWN` : ''}</span>
          </p>
          {read.attempts.length ? (
            <p className="font-mono text-[10px] text-[#B8B8B8]">
              ATTEMPTS: {read.attempts.map((a) => `${a.provider} ${a.state}${a.latencyMs != null ? ` ${a.latencyMs}ms` : ''}`).join(' → ')}
            </p>
          ) : null}
        </>
      ) : (
        <p className="font-mono text-[11px] text-[#B8B8B8]">{prices.loading ? 'ROUTING super fallback lanes…' : 'NO DATA — sovereign.prices not answering yet (preview redeploy pending) or every lane failed. UNKNOWN, never zero.'}</p>
      )}
      <p className="font-mono text-[10px] text-[#B8B8B8]">
        LANE HEALTH: {rows.length
          ? rows.map((r) => `${r.provider} ${r.state}${r.latencyMs !== null ? ` ${r.latencyMs}ms` : ''}`).join(' · ')
          : 'UNMEASURED — no lane probed since gateway start.'}
      </p>
      <p className="font-mono text-[10px] text-[#B8B8B8]">PERMISSION: Daniel CONFIGURE_KEY + ENABLE_DISABLE · STAR/Tribe ROUTE · workers PROBE · EXECUTE/SIGN/BROADCAST forbidden for every role.</p>
    </div>
  );
};


/** Data Acquisition Federation: P1 free-key queue + vault counts
 *  from the gateway, lawful harvesters + archive law in one line. */
const AcquisitionSection: React.FC = () => {
  const acq = useObservation(() => fetchAcquisition(), []);
  const read = acq.obs.value;
  return (
    <div className="rounded-lg border border-[#FFB020]/25 bg-[#181208] px-3 py-2 space-y-1.5">
      <p className="font-mono text-[10px] font-bold text-[#FFB020]">DATA ACQUISITION FEDERATION · COMPLIANT CRAWLER · CACHE · REFRESH</p>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{acquisitionStarLine()}</p>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">{compliantCrawlerStarLine()}</p>
      {read ? (
        <>
          <p className="font-mono text-[11px] text-white">
            VAULT: {read.vault.configured} CONFIGURED · {read.vault.rejected} REJECTED · {read.vault.planned} PLANNED · {read.vault.unknown} UNKNOWN
            <span className="text-[#B8B8B8]"> (key NAMES only, values in Netlify env)</span>
          </p>
          <p className="font-mono text-[10px] text-[#B8B8B8]">
            P1 FREE-KEY QUEUE: {read.p1.length
              ? read.p1.map((q) => `${q.title} (${q.owner})`).join(' · ')
              : 'empty — every domain wired or gated.'}
          </p>
        </>
      ) : (
        <p className="font-mono text-[11px] text-[#B8B8B8]">{acq.loading ? 'READING acquisition queue…' : 'NO DATA — acquisition.* not answering yet (preview redeploy pending). Recorded law above stands.'}</p>
      )}
      <p className="font-mono text-[10px] text-[#B8B8B8]">HARVESTERS: STAR + Tribe owners, lawful methods only — no scraping people. ARCHIVE: provenance + recovery points; backup uploads paused until Daniel resumes.</p>
    </div>
  );
};

const FederatedDataStrip: React.FC = () => {
  const [world, setWorld] = React.useState<FederatedWorld | 'ALL'>('ALL');
  const cmc = useObservation(() => fetchCmcQuotes(), []);
  const summary = federatedSummary();
  const cats = FEDERATED_CATEGORIES.filter((c) => world === 'ALL' || c.world === world);
  const stateColor = (st: string) => st === 'WIRED' ? 'text-[#00B7FF]' : st === 'PLANNED' ? 'text-[#FFB020]' : st === 'NOT_CONNECTED' ? 'text-[#B8B8B8]' : 'text-[#B8B8B8]';
  const quotes = cmc.obs.value?.quotes ?? [];
  return (
    <div className="rounded-xl border border-[#8B5CFF]/30 bg-[#101010] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#8B5CFF]">FEDERATED DATA ARCHITECTURE · {summary.categories} CATEGORIES × 5 SLOTS · {summary.wired} WIRED / {summary.documented} DOCUMENTED / {summary.planned} PLANNED / {summary.notConnected} NOT_CONNECTED</p>
        <span className="flex items-center gap-2"><ProvenanceChip obs={cmc.obs} compact />
        <button type="button" onClick={cmc.refresh} disabled={cmc.loading} className="min-h-[44px] rounded border border-white/15 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50">{cmc.loading ? 'READING…' : 'READ CMC'}</button></span>
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]"><span className="font-bold text-[#8B5CFF]">STAR:</span> {federatedStarLine()}</p>
      <div className="rounded-lg bg-[#151515] px-3 py-2 space-y-1">
        <p className="font-mono text-[10px] font-bold text-white">COINMARKETCAP BASIC · GATEWAY cmc.quotesLatest · PRICES SECONDARY</p>
        {quotes.length ? quotes.map((q) => (
          <p key={q.symbol ?? q.name} className="flex flex-wrap justify-between gap-2 font-mono text-[11px]">
            <span className="text-white">{q.symbol} <span className="text-[#B8B8B8]">{q.name}</span></span>
            <span className="text-white">{q.priceUsd !== null ? `$${q.priceUsd.toLocaleString()}` : 'UNKNOWN'}
              <span className="text-[#B8B8B8]">{q.change24hPct !== null ? ` · 24h ${q.change24hPct.toFixed(2)}%` : ' · 24h UNKNOWN'}</span></span>
          </p>
        )) : <p className="font-mono text-[11px] text-[#B8B8B8]">{cmc.loading ? 'READING gateway cmc.quotesLatest…' : 'NO DATA — CMC leg not answering this read (preview redeploy or upstream). Price chain keeps serving; nothing invented, UNKNOWN never zero.'}</p>}
      </div>
      <SovereignSection />
      <AcquisitionSection />
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Federated world filter">
        {(['ALL', 'CRYPTO', 'EARNINGS', 'GLOBE', 'INFRA', 'STAR'] as const).map((w) => (
          <button key={w} type="button" aria-pressed={world === w} onClick={() => setWorld(w)}
            className={world === w ? 'min-h-[44px] rounded border border-[#8B5CFF] bg-[#8B5CFF]/15 px-2.5 py-1 font-mono text-[10px] font-bold text-white' : 'rounded border border-white/15 bg-[#151515] px-2.5 py-1 font-mono text-[10px] text-[#B8B8B8] hover:border-[#8B5CFF]/60'}>
            {w}
          </button>
        ))}
      </div>
      <div className="max-h-96 space-y-1.5 overflow-y-auto pr-1">
        {cats.map((c) => (
          <div key={c.id} className="rounded-lg bg-[#151515] px-3 py-2">
            <p className="font-mono text-[11px]"><span className="font-semibold text-white">{c.title}</span>
              <span className="text-[#B8B8B8]"> · {c.world} · owner {c.owner} ({c.workerRole}) · STAR supervises · privacy {privacyFor(c.id)} · ultimate NO_DATA</span></p>
            <p className="mt-0.5 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              {c.routes.map((r, i) => (
                <span key={r.slot}>{i > 0 ? ' → ' : ''}<span className="text-white/50">{r.slot}</span>{' '}
                  <span className="text-white">{r.provider}</span>{' '}
                  <span className={stateColor(r.state)}>{r.state}</span>
                  {r.keyName ? <span className="text-white/50"> [{r.keyName}]</span> : null}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <p className="font-mono text-[10px] text-[#B8B8B8]">EMERGENCY = recorded/cache or UNKNOWN/NO_DATA, never invented · key NAMES only · health dimensions separate, no score · quote/observation only, execution disabled.</p>
    </div>
  );
};

const Depth2Strip: React.FC<{ kind: string }> = ({ kind }) => {
  const obs = useObservation(() => fetchDepth2(kind as Depth2Kind), [kind]);
  const rows = obs.obs.value ?? [];
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">DEPTH — {kind.toUpperCase()} · KEYLESS READ-ONLY</p>
        <span className="flex items-center gap-2"><ProvenanceChip obs={obs.obs} compact />
        <button type="button" onClick={obs.refresh} disabled={obs.loading} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50">{obs.loading ? 'LOADING…' : 'REFRESH'}</button></span>
      </div>
      {rows.length ? rows.map((r,i)=>(<div key={i} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]"><span className="min-w-0"><span className="font-semibold text-white">{r.label}</span>{r.detail && <span className="block text-[10px] text-[#B8B8B8]">{r.detail}</span>}</span><span className="font-bold text-white">{r.value}</span></div>))
      : <p className="font-mono text-[11px] text-[#B8B8B8]">{obs.loading ? 'FETCHING keyless source…' : 'NO DATA — source could not be read. Nothing invented, UNKNOWN never zero.'}</p>}
    </div>
  );
};

/** DEX mining turned on (2026-12-14): classy gamified quest
 *  panel — gold #D9A441 value, cyan #00B7FF live, violet STAR/bot,
 *  green verified/profit only (none claimed here), amber caution. Rows are governed
 *  keyless observation; the quest ladder caps at PREPARED and
 *  the owner acts himself. 360px-safe: min-w-0 + flex-wrap. */
const MiningLiveStrip: React.FC = () => {
  const obs = useObservation(() => fetchMiningLive(), []);
  const rows = obs.obs.value ?? [];
  const sections = [...new Set(rows.map((r) => r.section))];
  const stageColor = (st: string) =>
    st === 'LIVE' ? 'border-[#00B7FF]/60 text-[#00B7FF]'
    : st === 'PREPARED' ? 'border-[#00B7FF]/60 text-[#00B7FF]'
    : 'border-[#FFB020]/60 text-[#FFB020]';
  return (
    <div className="rounded-xl border border-[#D9A441]/35 bg-gradient-to-b from-[#14110a] to-[#101010] p-4 space-y-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-bold tracking-wide text-[#D9A441]">
          ⛏ MINING QUEST — LIVE NETWORKS · KEYLESS READ-ONLY
        </p>
        <span className="flex items-center gap-2"><ProvenanceChip obs={obs.obs} compact />
        <button type="button" onClick={obs.refresh} disabled={obs.loading}
          className="min-h-[44px] rounded border border-[#D9A441]/40 bg-[#151515] px-2 py-1 font-mono text-[10px] text-white hover:border-[#D9A441] disabled:opacity-50">
          {obs.loading ? 'SCANNING…' : 'RESCAN'}
        </button></span>
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
        <span className="font-bold text-[#8B5CFF]">STAR:</span> five proof-of-work networks under
        observation — pools, rewards, blocks, fees. Bots observe and prepare; nothing mines,
        downloads, connects, or collects here.
      </p>
      {rows.length ? sections.map((sec) => (
        <div key={sec} className="space-y-1.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#00B7FF]">{sec}</p>
          {rows.filter((r) => r.section === sec).map((r, i) => (
            <div key={i} className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-white/5 bg-[#151515] px-3 py-2 font-mono text-[11px]">
              <span className="min-w-0">
                <span className="font-semibold text-white">{r.label}</span>
                <span className="block text-[10px] leading-snug text-[#B8B8B8]">{r.detail}</span>
              </span>
              <span className="shrink-0 font-bold text-[#D9A441]">{r.value}</span>
            </div>
          ))}
        </div>
      )) : (
        <p className="font-mono text-[11px] text-[#B8B8B8]">
          {obs.loading ? 'SCANNING keyless mining sources…' : 'NO DATA — no mining source could be read. Nothing invented, UNKNOWN never zero.'}
        </p>
      )}
      <div className="space-y-1.5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#8B5CFF]">Quest ladder — prepare only</p>
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {MINING_PREPARE_PIPELINE.map((s, i) => (
            <span key={s.id} title={s.detail}
              className={`rounded-full border bg-[#151515] px-2.5 py-1 font-mono text-[10px] font-bold ${stageColor(s.state)}`}>
              {i + 1}. {s.label.toUpperCase()} · {s.state}
            </span>
          ))}
        </div>
        {MINING_PREPARE_PIPELINE.map((s) => (
          <p key={s.id} className="font-mono text-[10px] leading-snug text-[#B8B8B8]">
            <span className="font-semibold text-white">{s.label}:</span> {s.detail}
          </p>
        ))}
      </div>
      <p className="rounded-lg border border-[#FFB020]/30 bg-[#181208] px-3 py-2 font-mono text-[10px] leading-relaxed text-[#FFB020]">
        {MINING_COST_TRUTH} CAN_EXECUTE=false.
      </p>
    </div>
  );
};

export const DexDepthStrip: React.FC<{ kind: string }> = ({ kind }) => {
  const obs = useObservation(() => fetchDexDepth(kind as DexDepthKind), [kind]);
  const rows = obs.obs.value ?? [];
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#00B7FF]">DEX DEPTH — {kind.toUpperCase()} · KEYLESS READ-ONLY</p>
        <span className="flex items-center gap-2"><ProvenanceChip obs={obs.obs} compact />
        <button type="button" onClick={obs.refresh} disabled={obs.loading} className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white disabled:opacity-50">{obs.loading ? 'LOADING…' : 'REFRESH'}</button></span>
      </div>
      {rows.length ? rows.map((r,i)=>(<div key={i} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]"><span className="min-w-0"><span className="font-semibold text-white">{r.label}</span>{r.detail && <span className="block text-[10px] text-[#B8B8B8]">{r.detail}</span>}</span><span className="font-bold text-white">{r.value}</span></div>))
      : <p className="font-mono text-[11px] text-[#B8B8B8]">{obs.loading ? 'FETCHING keyless DEX source…' : 'NO DATA — source could not be read. Nothing invented, UNKNOWN never zero.'}</p>}
    </div>
  );
};

/** Automatic / Manual / Manual+Bot Assist segmented control
 *  (Daniel 2026-12-12: gamified, professional, easy). Persisted
 *  per workspace on this device. Automatic and Bot Assist are
 *  observation/practice/prepare-only — execution disabled in
 *  every mode, owner signs in his own wallet. */
export const WorkspaceModeBar: React.FC<{ id: string }> = ({ id }) => {
  const [mode, setModeState] = React.useState<WorkspaceMode>(() => modeFor(id, loadModes()));
  if (!modeSuitable(id)) return null;
  const active = WORKSPACE_MODES.find((m) => m.id === mode);
  const choose = (m: WorkspaceMode) => { setMode(id, m); setModeState(m); };
  const recommended = assignedMode(id);
  return (
    <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-semibold text-[#8B5CFF]">OPERATING MODE</p>
        <p className="font-mono text-[9px] text-[#B8B8B8]">SAVED ON THIS DEVICE · EXECUTION DISABLED IN EVERY MODE</p>
      </div>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Operating mode">
        {WORKSPACE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={mode === m.id}
            onClick={() => choose(m.id)}
            className={mode === m.id
              ? 'rounded-lg border border-[#8B5CFF] bg-[#8B5CFF]/20 px-2 py-2.5 font-mono text-[11px] font-bold text-white'
              : 'rounded-lg border border-white/15 bg-[#151515] px-2 py-2.5 font-mono text-[11px] text-[#B8B8B8] hover:border-[#8B5CFF]/60 hover:text-white'}
          >
            {m.label.toUpperCase()}
          </button>
        ))}
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{active?.blurb}</p>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        RECOMMENDED FOR THIS SCREEN: <span className="font-bold text-white">{WORKSPACE_MODES.find((m) => m.id === recommended)?.label.toUpperCase()}</span>
        {' — '}{modeRationale(id)}
        {mode !== recommended && (
          <button type="button" onClick={() => { resetMode(id); setModeState(recommended); }}
            className="ml-2 rounded border border-white/15 bg-[#151515] px-2 py-0.5 text-[9px] text-white hover:border-[#8B5CFF]/60">
            RESET TO RECOMMENDED
          </button>
        )}
      </p>
      {mode !== 'MANUAL' && (
        <div className="space-y-1">
          {botAssistPlan(id, mode).map((step, i) => (
            <p key={i} className="rounded-lg bg-[#151515] px-3 py-1.5 font-mono text-[10px] text-[#B8B8B8]">
              <span className="font-bold text-[#00B7FF]">{i + 1}.</span> {step}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

const WalletStrip: React.FC = () => {
  const watch = loadWatchWallet();
  const obs = useObservation(() => watch ? fetchAddressBalances(watch.address) : Promise.resolve({ value: null, status: 'NO_DATA' as const, source: null, fetchedAt: null, chain: ['watch wallet'], note: 'No address recorded.' }), []);
  if (!watch) return <div className="rounded-xl border border-white/10 bg-[#101010] p-4 font-mono text-[11px] text-[#B8B8B8]">NO DATA — no wallet connected and no public watch address recorded. Connect in preview or record a public address (never seed/private key). No balance invented.</div>;
  const v = obs.obs.value;
  return <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-2 font-mono text-[11px] text-[#B8B8B8]">
    <p className="text-[#00B7FF] font-semibold">WATCH WALLET {watch.address.slice(0,6)}…{watch.address.slice(-4)} · READ-ONLY</p>
    {v ? <><p>ETH: <span className="text-white font-bold">{v.eth ?? 'UNKNOWN'}</span></p>{v.tokens.map(tk=><p key={tk.address}>{tk.symbol}: <span className="text-white">{tk.amount}</span></p>)}</> : <p>{obs.loading ? 'FETCHING balances…' : 'NO DATA — balances could not be read.'}</p>}
  </div>;
};

function renderPanel(mount: WorkspaceLivePanelMount): React.ReactNode {
  switch (mount.kind) {
    case 'yields':
      return <YieldsStrip projects={mount.projects} />;
    case 'pendle':
      return <PendleMarketsPanel />;
    case 'governance':
      return <GovernancePanel />;
    case 'dex-volumes':
      return <DexVolumesPanel />;
    case 'protocol-fees':
      return <ProtocolFeesPanel />;
    case 'protocol-index':
      return <ProtocolIndexPanel />;
    case 'stablecoins':
      return <StablecoinsPanel />;
    case 'lending':
      return <LendingLivePanel />;
    case 'bitcoin-tip':
      return <BitcoinTipStrip />;
    case 'server-bots':
      return <ServerBotsStrip />;
    case 'live-surfaces':
      return <CryptoLiveSurfaces />;
    case 'ungate':
      return <UngateStrip kind={mount.ungate ?? ''} />;
    case 'wallet':
      return <WalletStrip />;
    case 'dexdepth':
      return <DexDepthStrip kind={mount.dexdepth ?? ''} />;
    case 'depth2':
      return <Depth2Strip kind={mount.depth2 ?? ''} />;
    case 'mining-live':
      return <MiningLiveStrip />;
    case 'rpc-federation':
      return <RpcFederationStrip />;
    case 'federated-data':
      return <FederatedDataStrip />;
  }
}

export const WorkspaceLivePanels: React.FC<{ id: string }> = ({ id }) => {
  const mount = workspaceLiveMountFor(id);
  if (!mount) return null;
  return (
    <Panel title="Live — governed read-only observation (existing feeds, mounted here)">
      <div className="space-y-4">
        {mount.panels.map((p, i) => (
          <div key={`${p.kind}-${i}`} className="space-y-2">
            <MonoLine>{p.note.toUpperCase()}</MonoLine>
            {renderPanel(p)}
          </div>
        ))}
        {mount.notConnectedLegs.length > 0 && (
          <div className="space-y-1.5">
            {mount.notConnectedLegs.map((leg) => (
              <div
                key={leg.id}
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2 font-mono text-[11px]"
              >
                <span className="min-w-0">
                  <span className="font-semibold text-white">{leg.title}</span>
                  <span className="block text-[10px] text-[#B8B8B8]">{leg.reason}</span>
                </span>
                <span className="shrink-0 font-semibold text-[#FFB020]">{leg.state}</span>
              </div>
            ))}
          </div>
        )}
        <MonoLine>
          READ-ONLY OBSERVATION — NO EXECUTION, NO WALLET ACTION, NO SCORE. EVERY FIGURE CARRIES
          ITS PROVENANCE CHIP; NO_DATA IS SHOWN AS NO_DATA, NEVER AS ZERO.
        </MonoLine>
        {(id === 'opportunities' || id === 'risk') && (
          <div className="space-y-2">
            <MonoLine>
              RECORDED DEPTH — KEPT UNDER THE LIVE PANEL: THE BOARD / RECORDER BELOW IS OWNER+BOT
              RECORDS, NEVER REPLACED BY THE CONTEXT FEED ABOVE.
            </MonoLine>
            <StructuredDepth id={id} />
          </div>
        )}
      </div>
    </Panel>
  );
};
