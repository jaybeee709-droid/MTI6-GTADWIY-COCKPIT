import React from 'react';
import { BarChart3, Layers, Network, ShieldCheck, Sparkles } from 'lucide-react';
import { fetchYields, fmtUsd, useObservation } from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';
import {
  COST_KINDS,
  COST_STATES,
  DIMENSION_STATES,
  PENDING_DIMENSIONS,
  RISK_DIMENSIONS,
  RISK_RECONCILIATION,
  RISK_SUBJECT_TYPES,
} from '../cost-risk-data';
import { WORLD_ENGINE_STATS, WORLD_ENGINE_UNRESOLVED_SAMPLE } from '../world-engine-data';

/** LIVE DATA — yields (A1, 2026-11-23; the owner's CW-5 pattern:
 *  capability → approved source → normalized observation → panel).
 *  DefiLlama Yields is keyless and free; APY arrives in PERCENT and
 *  is shown in percent, labelled source-reported — a variable rate
 *  observed at fetch time, never a promise and never a platform
 *  figure. EigenLayer and Babylon do not appear in this source, so
 *  they remain NOT_CONNECTED and are not listed. */
export const LiveYieldsPanel: React.FC = () => {
  const { obs, refresh, loading } = useObservation(() => fetchYields(), []);
  const pools = obs.value;
  return (
    <div className="rounded-xl border border-[#00B7FF]/25 bg-[#101010] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
          <BarChart3 className="h-4 w-4" />
          <span>LIVE DATA — YIELDS · TOP WATCHED POOLS BY TVL</span>
        </div>
        <div className="flex items-center gap-2">
          <ProvenanceChip obs={obs} />
          <button
            type="button"
            onClick={refresh}
            className="rounded border border-white/15 bg-[#151515] min-h-[44px] px-2 py-1 font-mono text-[10px] text-white hover:border-[#00B7FF]/60"
          >
            REFRESH
          </button>
        </div>
      </div>
      {pools ? (
        <div className="space-y-1.5">
          {pools.map((p, i) => (
            <div
              key={`${p.project}-${p.symbol}-${p.chain}-${i}`}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#151515] px-3 py-2"
            >
              <span className="font-mono text-xs">
                <span className="font-semibold text-white">{p.project}</span>{' '}
                <span className="text-[#B8B8B8]">
                  {p.symbol} · {p.chain}
                </span>
              </span>
              <span className="flex items-center gap-3 font-mono text-xs">
                <span className="text-[#B8B8B8]">TVL {fmtUsd(p.tvlUsd)}</span>
                <span className="font-bold text-white">{p.apy.toFixed(2)}%</span>
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[11px] text-[#B8B8B8]">
          {loading
            ? 'FETCHING — the DefiLlama pool index (one fetch, governor-cached)…'
            : 'NO DATA — DefiLlama Yields could not be reached. No yield figure is invented.'}
        </p>
      )}
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        APY IS SOURCE-REPORTED IN PERCENT, VARIABLE, OBSERVED AT FETCH TIME —
        NOT A PROMISE AND NOT A PLATFORM FIGURE. EIGENLAYER AND BABYLON DO NOT
        APPEAR IN THIS SOURCE: THEY REMAIN NOT_CONNECTED.
      </p>
    </div>
  );
};

/** COST & RISK INTELLIGENCE (v157; CW-0 Gap 9 full surface) — the
 *  recorded frameworks of js/cost-intelligence.js and
 *  js/risk-intelligence.js, generated mechanically into
 *  cost-risk-data.ts. Framework only: the engines hold NO amounts
 *  and NO profiles in this surface — an UNKNOWN cost is null,
 *  never zero, and no risk dimension ever carries a score. */
export const CostRiskPanel: React.FC = () => (
  <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
        <ShieldCheck className="h-4 w-4" />
        <span>COST &amp; RISK INTELLIGENCE — THE RECORDED FRAMEWORKS</span>
      </div>
      <span className="font-mono text-[10px] text-[#B8B8B8]">
        {COST_KINDS.length} COST KINDS · {RISK_DIMENSIONS.length} RISK DIMENSIONS · NO AMOUNTS · NO SCORES
      </span>
    </div>

    <div className="space-y-1.5">
      <p className="font-mono text-[10px] text-[#B8B8B8]">
        COST KINDS (STATES: {COST_STATES.join(' · ')}) — A COST IS KNOWN ONLY WITH A SOURCED VALUE;
        UNKNOWN MEANS VALUE NULL, NEVER ZERO, AND NEVER COUNTED AS ZERO IN A TOTAL.
      </p>
      <div className="grid gap-1.5 md:grid-cols-2">
        {COST_KINDS.map((k) => (
          <div key={k.kind} className="rounded-lg bg-[#151515] px-3 py-2">
            <p className="text-xs font-semibold text-white">{k.label}</p>
            <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{k.description}</p>
          </div>
        ))}
      </div>
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        EXPECTED NET = EXPECTED GROSS − KNOWN COSTS, COMPUTED ONLY WHEN THE GROSS AND EVERY
        REQUIRED COST ARE KNOWN IN ONE CURRENCY; OTHERWISE THE NET IS NULL — INSUFFICIENT_DATA.
        CURRENCIES ARE NEVER MIXED IN A TOTAL BECAUSE NO CONVERSION RATES ARE HELD.
      </p>
    </div>

    <div className="space-y-1.5">
      <p className="font-mono text-[10px] text-[#B8B8B8]">
        RISK DIMENSIONS (SUBJECTS: {RISK_SUBJECT_TYPES.join(' · ').toUpperCase()}; STATES:{' '}
        {DIMENSION_STATES.join(' · ')}) — A DIMENSION IS PRESENT ONLY WITH EVIDENCE (A DETAIL AND A
        CHECKED-AT TIME); WITHOUT BOTH IT IS RECORDED UNKNOWN, NEVER GUESSED.
      </p>
      <div className="flex flex-wrap gap-1.5">
        {RISK_DIMENSIONS.map((d) => (
          <span key={d} className="rounded border border-white/15 px-2 py-1 font-mono text-[9px] text-white">
            {d}
          </span>
        ))}
      </div>
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        PENDING (D6-APPROVED, BATCH D ONLY — NOT USABLE DIMENSION KEYS YET):{' '}
        {PENDING_DIMENSIONS.map((p) => p.code).join(' · ')}. SPEC RECONCILIATION:{' '}
        {RISK_RECONCILIATION.filter((r) => r.status === 'MAPPED').length} OF{' '}
        {RISK_RECONCILIATION.length} SPEC DIMENSIONS MAP TO THE CANONICAL VOCABULARY; THE{' '}
        {RISK_RECONCILIATION.filter((r) => r.status === 'UNMAPPED').length} UNMAPPED (
        {RISK_RECONCILIATION.filter((r) => r.status === 'UNMAPPED')
          .map((r) => r.specDimension)
          .join(', ')}
        ) ARE RECORDED AS NOTES ONLY AND NEVER BECOME DIMENSIONS.
      </p>
    </div>

    <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
      NO COST RECORDS OR RISK PROFILES EXIST IN THIS SURFACE — THE FRAMEWORKS ARE WHAT THE
      WORKSPACES' COST AND RISK LINES ARE READ AGAINST. RECORDING A RISK IS INFORMATIONAL ONLY:
      IT AUTHORIZES NOTHING AND EXECUTES NOTHING.
    </p>
  </div>
);

/** WORLD ENGINE (v158; CW-0 Gap 5) — the canonical relationship
 *  engine (js/world-engine.js) run over the frozen canonical
 *  records at build time: every figure below is the engine's own
 *  output over that snapshot, not a typed figure. Scope is stated
 *  on the panel: the live graph additionally carries the
 *  intelligence views and owner/session records, which are not
 *  frozen data and are not in this run. */
export const WorldEnginePanel: React.FC = () => (
  <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
        <Network className="h-4 w-4" />
        <span>WORLD ENGINE — RELATIONSHIP GRAPH OVER THE CANONICAL RECORDS</span>
      </div>
      <span className="font-mono text-[10px] text-[#B8B8B8]">
        {WORLD_ENGINE_STATS.nodeCount} NODES · {WORLD_ENGINE_STATS.edgeCount} RELATIONSHIPS ·{' '}
        {WORLD_ENGINE_STATS.unresolvedCount} UNRESOLVED
      </span>
    </div>
    <div className="grid gap-1.5 md:grid-cols-2">
      <div className="rounded-lg bg-[#151515] px-3 py-2">
        <p className="font-mono text-[10px] text-[#B8B8B8]">NODES BY KIND</p>
        <p className="mt-1 font-mono text-[11px] text-white">
          {Object.entries(WORLD_ENGINE_STATS.byKind)
            .map(([k, n]) => `${k} ${n}`)
            .join(' · ')}
        </p>
      </div>
      <div className="rounded-lg bg-[#151515] px-3 py-2">
        <p className="font-mono text-[10px] text-[#B8B8B8]">RELATIONSHIPS BY TYPE</p>
        <p className="mt-1 font-mono text-[11px] text-white">
          {Object.entries(WORLD_ENGINE_STATS.byEdgeType)
            .map(([k, n]) => `${k} ${n}`)
            .join(' · ')}
        </p>
      </div>
    </div>
    {WORLD_ENGINE_UNRESOLVED_SAMPLE.length > 0 && (
      <div className="space-y-1">
        <p className="font-mono text-[10px] text-[#FFB020]">UNRESOLVED REFERENCES (NAMED, NEVER INVENTED INTO NODES)</p>
        {WORLD_ENGINE_UNRESOLVED_SAMPLE.map((u, i) => (
          <p key={i} className="font-mono text-[9px] text-[#B8B8B8]">
            {u.from} —{u.type}→ {u.ref}
          </p>
        ))}
      </div>
    )}
    <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
      COMPUTED BY THE CANONICAL ENGINE OVER THE FROZEN RECORDS (826 ENCYCLOPEDIA + 48 ENTITIES),
      THE 12 PRINCIPALS, AND THE 7 APPROVED ANGELS. THE LIVE GRAPH ALSO CARRIES THE INTELLIGENCE
      VIEWS (ASSETS / NETWORKS / PROTOCOLS) AND OWNER RECORDS (OPPORTUNITIES, POSITIONS,
      ASSIGNMENTS, PROFILES) AS THEY ARE RECORDED — THOSE ARE SESSION DATA, NOT FROZEN RECORDS,
      SO THEY ARE NOT IN THIS RUN. A REFERENCE TO SOMETHING UNREGISTERED IS COUNTED AS
      UNRESOLVED, NEVER PROMOTED INTO AN INVENTED NODE.
    </p>
  </div>
);

/** The per-family STAR presenter card (Gemini concept pattern),
 *  bound to the real STAR: STAR's face is the owner's portrait, and
 *  its replies live in the STAR panel — labelled DEMO until the owner
 *  configures MTI6_STAR_API_KEY in Netlify. No mock analyst persona. */
export const StarPresenterCard: React.FC = () => (
  <div className="rounded-xl border border-[#8B5CFF]/50 bg-[#101010] p-4 space-y-2">
    <div className="flex items-center gap-2 text-xs font-mono text-[#8B5CFF]">
      <Sparkles className="h-4 w-4" />
      <span>STAR — PRESENTER OF THIS WORLD</span>
    </div>
    <p className="text-xs leading-relaxed text-[#B8B8B8]">
      STAR presents DEX and CEX World and answers for it in the STAR panel
      (bottom-right). STAR sits above the 12 Tribe principals; the
      principals are embodied Israelite elders in robes — never the
      robot analysts or invented personas shown in concept art. Until
      the owner adds the STAR key in Netlify, STAR's replies are
      labelled DEMO.
    </p>
    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
      <span className="rounded border border-[#8B5CFF]/40 bg-[#8B5CFF]/10 px-2 py-0.5 text-[#8B5CFF]">
        STAR · PURPLE #8B5CFF · NEVER A STATUS COLOUR
      </span>
      <span className="rounded border border-white/15 bg-[#151515] px-2 py-0.5 text-[#B8B8B8]">
        EXECUTION: DISABLED
      </span>
    </div>
  </div>
);

/** SPECIALIZED ECONOMIES — the Gemini families 14–16 surfaced as
 *  cards (they already exist as workspaces in the registry; this is
 *  their family view). This family view carries no figures itself.
 *  SocialFi and GameFi were opened honest-live by owner ruling
 *  2026-12-14 on governed keyless category legs in their workspace
 *  details. GameFi observation is not the GTADWIY game, which
 *  stays deferred by owner ruling. */
const SPECIALIZED_FAMILY: {
  name: string;
  state: string;
  note: string;
}[] = [
  { name: 'Prediction Markets', state: 'NOT CONNECTED', note: 'MARKET DATA UNAVAILABLE · NO DATA' },
  { name: 'Oracles', state: 'NOT CONNECTED', note: 'DATA FEEDS: NO DATA' },
  { name: 'Gauges / Incentive Markets', state: 'NOT IMPLEMENTED', note: 'GAUGE WEIGHTS: NO DATA · ANALYZE ONLY' },
  { name: 'SocialFi', state: 'OPEN · HONEST-LIVE', note: 'OPENED 2026-12-14 · DEFILLAMA SOFI CATEGORY IN WORKSPACE DETAIL · NOT FOLLOWER COUNTS OR A SOCIAL FEED' },
  { name: 'GameFi', state: 'OPEN · HONEST-LIVE', note: "OPENED 2026-12-14 · DEFILLAMA GAMING CATEGORY IN WORKSPACE DETAIL · NOT PLAYER ACTIVITY OR THE YAHAWAH'S WORLD GAME BUILD" },
];

export const SpecializedFamilyPanel: React.FC = () => (
  <div className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-xs font-mono text-[#00B7FF]">
        <Layers className="h-4 w-4" />
        <span>SPECIALIZED ECONOMIES — FAMILY VIEW</span>
      </div>
      <span className="font-mono text-[10px] text-[#B8B8B8]">
        ADOPTED FROM THE OWNER'S CONCEPT SET · 2026-11-23
      </span>
    </div>
    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-5">
      {SPECIALIZED_FAMILY.map((f) => (
        <div key={f.name} className="space-y-1.5 rounded-lg border border-white/10 bg-[#151515] p-3">
          <div className="text-xs font-semibold text-white">{f.name}</div>
          <span className="inline-block rounded border border-white/15 bg-[#050505] px-1.5 py-0.5 font-mono text-[9px] text-[#B8B8B8]">
            {f.state}
          </span>
          <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">{f.note}</p>
        </div>
      ))}
    </div>
    <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
      CONCEPT FIGURES (TVL, APY, FEED COUNTS) ARE NOT CARRIED OVER — EACH
      CARD SHOWS ITS REAL STATE; OPENED HONEST-LIVE WORKSPACES SHOW THEIR
      GOVERNED LIVE PANEL IN THE WORKSPACE DETAIL, NOT HERE.
    </p>
  </div>
);

