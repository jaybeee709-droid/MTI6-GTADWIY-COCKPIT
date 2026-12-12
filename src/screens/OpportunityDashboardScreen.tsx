/* OpportunityDashboardScreen — the opportunity pipeline surface
 * (Lane 2 build, Dec 4, 2026; spec MTI6-Money-Radar-Opportunity-
 * Dashboard-Spec-Draft-2026-12-04.md §3).
 *
 * A derived view over the SAME opportunity store the Opportunities
 * world writes (mti6_opportunities_v1, same record shape, same
 * 10-stage store pipeline ending at PREPARED). It shows every
 * recorded opportunity, where it sits in the pipeline, what is
 * known and unknown about its costs and risks, what the simulator
 * says, and what — if anything — is recommended, without ever
 * presenting a discovered opportunity as an earning claim.
 *
 * NOT an execution surface. Terminal pipeline stage is PREPARED;
 * there is no EXECUTED stage and no buy/supply/borrow/swap/bridge
 * action anywhere on this screen. No wallet connect. No amount
 * entry that could become a transaction.
 *
 * Honesty rules carried here (spec §1.5, §3.5–§3.8):
 *  - Expected gross is UNKNOWN by rule; numeric return fields
 *    are FORBIDDEN in opportunity records. Expected net reads
 *    "UNKNOWN (gross UNKNOWN; 14 of 14 cost kinds unknown)".
 *  - UNKNOWN cost is never silently zero: all 14 canonical cost
 *    kinds are listed by name as UNKNOWN.
 *  - Risk is dimensions, never a score. Records carry no risk
 *    dimensions — the panel says so; the 19-dimension vocabulary
 *    is shown only as the vocabulary, never as this record's risks.
 *  - Rank basis is NOT RECORDED (D-9 undecided); a RECOMMENDED
 *    record without a recorded recommendation renders its
 *    recommendation as NOT RECORDED.
 *  - Records carry no eligibility field — eligibility renders
 *    UNKNOWN, never inferred from the pipeline state.
 *
 * The 13-state board (spec §3.3) is the canonical vocabulary
 * from js/opportunity-intelligence-constants.js; the React store
 * records only 10 of those states (see
 * opportunity-dashboard-data.ts) — the four it never records
 * render as 0 with the reason named.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Telescope } from 'lucide-react';
import { CANONICAL_60 } from '../encyclopedia-data';
import {
  loadOppRecords,
  saveOppRecords,
  OPP_STAGES,
  type OppRecord,
} from '../worlds/OtherWorlds-opportunities';
import {
  loadSimulations,
  saveSimulations,
  simulate,
  type SimulationRecord,
} from '../simulator';
import { MONEY_BOX_EVENT, loadMoneyBox, type MoneyBoxSelection } from '../money-box';
import {
  COST_KINDS_14,
  ELIGIBILITY_STATES,
  PIPELINE_PHASES,
  PIPELINE_STATES_13,
  STATES_NEVER_RECORDED_BY_STORE,
  consumeFocusOpportunity,
  eligibilityOf,
  freshnessOf,
  loadPipelineHistory,
  phaseOf,
  pipelineCounts,
  rankBasisOf,
  recommendationOf,
  recordPipelineEvent,
  RISK_DIMENSIONS_19,
  type PipelinePhaseId,
} from './opportunity-dashboard-data';
import { feedSlugForRecord, resolveCatalogJoin } from './lending-catalog-map';

const inputCls =
  'h-9 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/60 focus:border-[#00B7FF]';

const FRESH_ORDER: Record<string, number> = { CURRENT: 0, STALE: 1, UNKNOWN: 2 };

export const OpportunityDashboardScreen: React.FC<{
  onAskStar: (question: string) => void;
}> = ({ onAskStar }) => {
  const [records, setRecords] = useState<OppRecord[]>(() => loadOppRecords());
  const [simulations, setSimulations] = useState<SimulationRecord[]>(() => loadSimulations());
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | PipelinePhaseId>('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [majorFilter, setMajorFilter] = useState('ALL');
  const [eligibilityFilter, setEligibilityFilter] = useState('ALL');
  const [verificationFilter, setVerificationFilter] = useState('ALL');
  const [freshnessFilter, setFreshnessFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [titleQuery, setTitleQuery] = useState('');
  const [sort, setSort] = useState<'recorded' | 'stage' | 'freshness'>('recorded');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [simFor, setSimFor] = useState('');
  /* Money box: FAKE/PAPER selection pre-fills the simulation
   * amount/currency ASSUMPTIONS (simulation only, never real). */
  const [simAmount, setSimAmount] = useState(() => {
    const m = loadMoneyBox();
    return m.source === 'PAPER' ? String(m.paperAmount) : '';
  });
  const [simCurrency, setSimCurrency] = useState(() => {
    const m = loadMoneyBox();
    return m.source === 'PAPER' ? m.paperAsset : 'USD';
  });
  useEffect(() => {
    const onMoneyBox = (e: Event) => {
      const m = (e as CustomEvent<MoneyBoxSelection>).detail;
      if (m?.source === 'PAPER') {
        setSimAmount(String(m.paperAmount));
        setSimCurrency(m.paperAsset);
      }
    };
    window.addEventListener(MONEY_BOX_EVENT, onMoneyBox);
    return () => window.removeEventListener(MONEY_BOX_EVENT, onMoneyBox);
  }, []);
  const [simGateMsg, setSimGateMsg] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [showRiskVocab, setShowRiskVocab] = useState(false);

  /* Cross-screen focus: Money Radar's VIEW CANDIDATE sets the
   * pending focus id before navigating here; consume it once and
   * open that record's detail view. */
  useEffect(() => {
    const id = consumeFocusOpportunity();
    if (id && loadOppRecords().some((r) => r.id === id)) setDetailId(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (next: OppRecord[]) => {
    setRecords(next);
    saveOppRecords(next);
  };

  const counts = useMemo(() => pipelineCounts(records), [records]);

  const majorsPresent = useMemo(() => {
    const ids = new Set(records.map((r) => r.majorActivityId).filter(Boolean));
    return CANONICAL_60.filter((m) => ids.has(m.id));
  }, [records]);

  const sourcesPresent = useMemo(() => [...new Set(records.map((r) => r.source))], [records]);

  const verificationsPresent = useMemo(
    () => [...new Set(records.map((r) => r.verificationStatus))],
    [records],
  );

  const filtered = useMemo(() => {
    const q = titleQuery.trim().toLowerCase();
    let list = records.filter((r) => {
      if (phaseFilter !== 'ALL' && phaseOf(r.pipelineState) !== phaseFilter) return false;
      if (stateFilter !== 'ALL' && r.pipelineState !== stateFilter) return false;
      if (majorFilter !== 'ALL' && r.majorActivityId !== majorFilter) return false;
      if (eligibilityFilter !== 'ALL' && eligibilityOf(r) !== eligibilityFilter) return false;
      if (verificationFilter !== 'ALL' && r.verificationStatus !== verificationFilter) return false;
      if (freshnessFilter !== 'ALL' && freshnessOf(r) !== freshnessFilter) return false;
      if (sourceFilter !== 'ALL' && r.source !== sourceFilter) return false;
      if (q && !r.title.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'stage') {
      list = [...list].sort(
        (a, b) =>
          OPP_STAGES.indexOf(a.pipelineState as (typeof OPP_STAGES)[number]) -
          OPP_STAGES.indexOf(b.pipelineState as (typeof OPP_STAGES)[number]),
      );
    } else if (sort === 'freshness') {
      list = [...list].sort(
        (a, b) => (FRESH_ORDER[freshnessOf(a)] ?? 2) - (FRESH_ORDER[freshnessOf(b)] ?? 2),
      );
    }
    return list;
  }, [
    records,
    phaseFilter,
    stateFilter,
    majorFilter,
    eligibilityFilter,
    verificationFilter,
    freshnessFilter,
    sourceFilter,
    titleQuery,
    sort,
  ]);

  const grouped = useMemo(() => {
    const map = new Map<PipelinePhaseId, OppRecord[]>();
    for (const r of filtered) {
      const p = phaseOf(r.pipelineState);
      if (!p) continue;
      map.set(p, [...(map.get(p) ?? []), r]);
    }
    return PIPELINE_PHASES.map((p) => ({ phase: p, rows: map.get(p.id) ?? [] })).filter(
      (g) => phaseFilter === 'ALL' || g.phase.id === phaseFilter,
    );
  }, [filtered, phaseFilter]);

  /* Advance — the SAME rules as the Opportunities world: forward
   * only; SIMULATED is never reached by manual advance (the
   * gate message names the rule). Advances from this build on
   * are appended to the pipeline history (actor 'owner'). */
  const advanceOpp = (id: string) => {
    const target = records.find((r) => r.id === id);
    if (!target) return;
    const i = OPP_STAGES.indexOf(target.pipelineState as (typeof OPP_STAGES)[number]);
    if (i >= 0 && i < OPP_STAGES.length - 1 && OPP_STAGES[i + 1] === 'SIMULATED') {
      setSimGateMsg(id);
      return;
    }
    setSimGateMsg('');
    persist(
      records.map((r) => {
        if (r.id !== id) return r;
        const j = OPP_STAGES.indexOf(r.pipelineState as (typeof OPP_STAGES)[number]);
        if (j < 0 || j >= OPP_STAGES.length - 1) return r;
        recordPipelineEvent({
          oppId: r.id,
          from: r.pipelineState,
          to: OPP_STAGES[j + 1],
          note: 'Advanced by the owner (Opportunity dashboard) — forward-only; SIMULATED is never reached this way.',
          reason: 'NOT RECORDED',
        });
        return { ...r, pipelineState: OPP_STAGES[j + 1] };
      }),
    );
    setActionMsg(`Advanced ${id} — pipeline history appended.`);
  };

  const runSimulation = (r: OppRecord) => {
    const sim = simulate(r, simAmount, simCurrency);
    const nextSims = [sim, ...simulations];
    setSimulations(nextSims);
    saveSimulations(nextSims);
    const simIdx = OPP_STAGES.indexOf('SIMULATED');
    const curIdx = OPP_STAGES.indexOf(r.pipelineState as (typeof OPP_STAGES)[number]);
    if (curIdx >= 0 && curIdx < simIdx) {
      persist(records.map((x) => (x.id === r.id ? { ...x, pipelineState: 'SIMULATED' } : x)));
      recordPipelineEvent({
        oppId: r.id,
        from: r.pipelineState,
        to: 'SIMULATED',
        note: 'Simulation run by the owner (Opportunity dashboard) — SIMULATED is reached only by running a simulation, never by manual advance.',
        reason: 'NOT RECORDED',
      });
    }
    setSimFor('');
    setSimAmount('');
    setSimGateMsg('');
    setActionMsg(`Simulation recorded for ${r.id} — SIMULATION_ONLY, nothing executed, nothing written to positions or earnings.`);
  };

  const dismissOpp = (id: string) => {
    persist(records.filter((r) => r.id !== id));
    if (detailId === id) setDetailId(null);
    setActionMsg(`Dismissed ${id} — the record was removed from the opportunity store.`);
  };

  const detailRecord = detailId ? records.find((r) => r.id === detailId) ?? null : null;
  const detailHistory = useMemo(
    () => (detailId ? loadPipelineHistory().filter((h) => h.oppId === detailId) : []),
    [detailId, records],
  );

  return (
    <div className="space-y-5 text-white">
      {/* Header — spec §19 contract */}
      <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CFF]/15 text-[#8B5CFF] border border-[#8B5CFF]/30">
              <Telescope className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">OPPORTUNITY DASHBOARD</h2>
              <p className="text-xs text-[#B8B8B8]">
                Pipeline surface — every recorded opportunity, where it sits, what is known and unknown
                about it
              </p>
              <p className="text-xs text-[#B8B8B8] mt-0.5">
                A discovered opportunity is never presented as an earning claim. Terminal stage is
                PREPARED — preparation is not authorization and not execution.
              </p>
            </div>
          </div>
          <span className="rounded border border-[#8B5CFF]/50 px-2 py-0.5 font-mono text-[9px] text-white">
            STORE: {records.length} RECORD(S) · TERMINAL: PREPARED · EXECUTION DISABLED
          </span>
        </div>

        {/* Pipeline counts by recorded state (spec §3.3) */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {PIPELINE_STATES_13.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStateFilter(stateFilter === s ? 'ALL' : s)}
              title={
                STATES_NEVER_RECORDED_BY_STORE.includes(s)
                  ? `${s} is never recorded by this store — the React intake advances past it. Count is 0 by construction.`
                  : `Filter to ${s}`
              }
              className={`shrink-0 rounded-lg px-2.5 py-1.5 font-mono text-[10px] transition ${
                stateFilter === s
                  ? 'bg-[#8B5CFF] text-white font-semibold'
                  : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
              }`}
            >
              {s} {counts[s]}
              {STATES_NEVER_RECORDED_BY_STORE.includes(s) ? ' †' : ''}
            </button>
          ))}
        </div>
        <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          † Never recorded by this store — the React opportunity intake records 10 of the 13 canonical
          states and advances past ELIGIBILITY_CHECKED, GROSS_ESTIMATED, COSTS_ESTIMATED and
          FRESHNESS_CHECKED. Tap a state chip to filter the board to it; tap again to clear.
        </p>

        {/* Phase filter chips + filters (spec §3.9) */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setPhaseFilter('ALL')}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              phaseFilter === 'ALL'
                ? 'bg-[#8B5CFF] text-white font-semibold'
                : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
            }`}
          >
            ALL PHASES
          </button>
          {PIPELINE_PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPhaseFilter(p.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                phaseFilter === p.id
                  ? 'bg-[#8B5CFF] text-white font-semibold'
                  : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={titleQuery}
            onChange={(e) => setTitleQuery(e.target.value)}
            placeholder="Filter by title…"
            aria-label="Filter opportunities by title"
            className={`${inputCls} w-56`}
          />
          <select
            value={majorFilter}
            onChange={(e) => setMajorFilter(e.target.value)}
            aria-label="Filter by major activity"
            className={inputCls}
          >
            <option value="ALL">MAJOR: ALL</option>
            <option value="">MAJOR: NONE RECORDED</option>
            {majorsPresent.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
          <select
            value={eligibilityFilter}
            onChange={(e) => setEligibilityFilter(e.target.value)}
            aria-label="Filter by eligibility"
            className={inputCls}
          >
            <option value="ALL">ELIGIBILITY: ALL</option>
            {ELIGIBILITY_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            aria-label="Filter by verification state"
            className={inputCls}
          >
            <option value="ALL">VERIFICATION: ALL</option>
            {verificationsPresent.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={freshnessFilter}
            onChange={(e) => setFreshnessFilter(e.target.value)}
            aria-label="Filter by freshness"
            className={inputCls}
          >
            <option value="ALL">FRESHNESS: ALL</option>
            <option value="CURRENT">CURRENT</option>
            <option value="STALE">STALE</option>
            <option value="UNKNOWN">UNKNOWN</option>
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            aria-label="Filter by source"
            className={inputCls}
          >
            <option value="ALL">SOURCE: ALL</option>
            {sourcesPresent.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recorded' | 'stage' | 'freshness')}
            aria-label="Sort opportunities"
            className={inputCls}
          >
            <option value="recorded">SORT: RECORDED ORDER (NEWEST FIRST)</option>
            <option value="stage">SORT: PIPELINE STAGE</option>
            <option value="freshness">SORT: FRESHNESS</option>
          </select>
        </div>
        {actionMsg && <p className="mt-3 font-mono text-[10px] text-[#B8B8B8]">{actionMsg}</p>}
        <p className="mt-3 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          OPPORTUNITIES: {records.length} RECORD(S) · SORT HAS NO “BEST RETURN” — NO SUCH FIELD EXISTS
          AND NONE IS INVENTED · RECORD ORDER IS INSERTION ORDER: RECORDS CARRY NO UPDATED-AT TIMESTAMP
        </p>
      </div>

      {/* Board — phase-grouped sections (spec §3.3, §3.10) */}
      {records.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
          <p className="text-sm font-semibold">No opportunities recorded yet.</p>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            Candidates arrive from Money Radar scans and discovery. The opportunity store starts empty
            (max 200 persisted) — zero records is an honest empty state, not a zero-filled board and not a
            demo row. Record one on the Opportunities world, or run a Money Radar scan.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-5">
          <p className="text-sm font-semibold">No records match these filters.</p>
          <p className="mt-1 text-xs text-[#B8B8B8]">
            {records.length} record(s) exist — loosen a filter to see them.
          </p>
        </div>
      ) : (
        grouped.map(({ phase, rows }) => (
          <div key={phase.id} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-mono text-[11px] font-semibold tracking-wide text-white">
                {phase.label}
              </h3>
              <span className="font-mono text-[10px] text-[#B8B8B8]">
                {rows.length} record(s) ·{' '}
                {phase.states.map((s) => `${s} ${counts[s]}`).join(' · ')}
              </span>
            </div>
            {rows.map((r) => {
              const major = CANONICAL_60.find((m) => m.id === r.majorActivityId);
              const stageIdx = OPP_STAGES.indexOf(r.pipelineState as (typeof OPP_STAGES)[number]);
              const isDetail = detailId === r.id;
              return (
                <div key={r.id} className="rounded-2xl border border-white/10 bg-[#101010] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold break-words">{r.title}</span>
                    <span className="flex flex-wrap gap-1.5">
                      <span className="rounded border border-[#FFB020]/50 px-2 py-0.5 font-mono text-[9px] text-white">
                        {r.pipelineState} · {r.verificationStatus}
                      </span>
                      <span className="rounded border border-white/15 px-2 py-0.5 font-mono text-[9px] text-[#B8B8B8]">
                        FRESHNESS: {freshnessOf(r)}
                      </span>
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-[#B8B8B8]">
                    {r.id}
                    {major ? ` · MAJOR: ${major.title}` : ' · MAJOR: NONE RECORDED'}
                    {r.assetRef.chain ? ` · CHAIN: ${r.assetRef.chain}` : ''}
                    {r.protocolRef ? ` · PROTOCOL: ${r.protocolRef.name}` : ''}
                    {r.radar ? ' · SOURCE: MONEY RADAR CANDIDATE' : ''}
                  </p>
                  <p className="text-xs text-[#B8B8B8]">
                    Verification: {r.verificationStatus} · Eligibility: {eligibilityOf(r)} (UNKNOWN —
                    records carry no eligibility field) · Expected net: UNKNOWN (gross UNKNOWN; all 14
                    cost kinds unknown)
                  </p>
                  {r.returnSource && (
                    <p className="text-xs text-[#B8B8B8]">
                      Why it pays (recorded, in words): {r.returnSource.description} — source:{' '}
                      {r.returnSource.source}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setDetailId(isDetail ? null : r.id)}
                      className="flex min-h-[44px] items-center rounded-lg bg-[#8B5CFF] px-3 font-mono text-[10px] font-semibold text-white"
                    >
                      {isDetail ? 'CLOSE DETAIL' : 'OPEN DETAIL'}
                    </button>
                    {stageIdx >= 0 && stageIdx < OPP_STAGES.indexOf('SIMULATED') ? (
                      <button
                        type="button"
                        onClick={() => setSimFor(simFor === r.id ? '' : r.id)}
                        className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
                      >
                        SIMULATE
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSimFor(simFor === r.id ? '' : r.id)}
                        className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
                      >
                        RE-SIMULATE
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onAskStar(
                          `Opportunity: ${r.title} — pipeline ${r.pipelineState}, ${r.verificationStatus}. Expected net is UNKNOWN and every cost kind is unknown. What should I look at here?`,
                        )
                      }
                      className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
                    >
                      ASK STAR
                    </button>
                    <button
                      type="button"
                      onClick={() => dismissOpp(r.id)}
                      className="flex min-h-[44px] items-center rounded-lg border border-white/15 px-3 font-mono text-[10px] text-[#B8B8B8]"
                    >
                      DISMISS
                    </button>
                    {stageIdx >= 0 && stageIdx < OPP_STAGES.length - 1 && (
                      <button
                        type="button"
                        onClick={() => advanceOpp(r.id)}
                        className="flex min-h-[44px] items-center rounded-lg border border-[#00B7FF]/50 px-3 font-mono text-[10px] text-white"
                      >
                        ADVANCE → {OPP_STAGES[stageIdx + 1]}
                      </button>
                    )}
                  </div>
                  {simGateMsg === r.id && (
                    <p className="font-mono text-[10px] text-[#FFB020]">
                      SIMULATED IS REACHED ONLY BY RUNNING A SIMULATION — THE CANONICAL RULE. USE
                      SIMULATE ON THIS RECORD.
                    </p>
                  )}
                  {simFor === r.id && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        aria-label="Simulation amount assumption"
                        placeholder="Amount assumption — blank = UNKNOWN"
                        inputMode="decimal"
                        value={simAmount}
                        onChange={(e) => setSimAmount(e.target.value)}
                        className="h-9 w-52 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/60"
                      />
                      <input
                        aria-label="Simulation currency"
                        value={simCurrency}
                        onChange={(e) => setSimCurrency(e.target.value)}
                        className="h-9 w-20 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => runSimulation(r)}
                        className="flex min-h-[44px] items-center rounded-lg bg-[#8B5CFF] px-3 font-mono text-[10px] font-semibold text-white"
                      >
                        RUN SIMULATION
                      </button>
                    </div>
                  )}

                  {/* Detail view — full-width sheet (spec §3.10) */}
                  {isDetail && (
                    <DetailView
                      record={r}
                      simulations={simulations.filter((s) => s.opportunityId === r.id)}
                      history={detailHistory}
                      showRiskVocab={showRiskVocab}
                      onToggleRiskVocab={() => setShowRiskVocab((v) => !v)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))
      )}

      {/* Detail record rendered when the focused record is filtered out */}
      {detailRecord && !filtered.some((r) => r.id === detailRecord.id) && (
        <p className="font-mono text-[10px] text-[#B8B8B8]">
          The open detail ({detailRecord.id}) is hidden by the current filters — clear a filter to see
          it again.
        </p>
      )}
    </div>
  );
};

/* ---------------- detail view ---------------- */

const DetailView: React.FC<{
  record: OppRecord;
  simulations: SimulationRecord[];
  history: { from: string; to: string; at: number; by: string; note: string; reason: string }[];
  showRiskVocab: boolean;
  onToggleRiskVocab: () => void;
}> = ({ record: r, simulations, history, showRiskVocab, onToggleRiskVocab }) => {
  const feedSlug = feedSlugForRecord(r);
  const join = feedSlug ? resolveCatalogJoin(feedSlug) : null;
  const cur13 = PIPELINE_STATES_13.indexOf(r.pipelineState as (typeof PIPELINE_STATES_13)[number]);
  const curOpp = OPP_STAGES.indexOf(r.pipelineState as (typeof OPP_STAGES)[number]);
  const rec = recommendationOf(r);
  const major = CANONICAL_60.find((m) => m.id === r.majorActivityId);

  return (
    <div className="mt-2 space-y-4 rounded-xl border border-[#8B5CFF]/30 bg-[#0b0b0b] p-4">
      {/* Pipeline stepper — the 13 states in order, current marked */}
      <div>
        <h4 className="text-xs font-semibold">PIPELINE — 13 CANONICAL STATES</h4>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PIPELINE_STATES_13.map((s) => {
            const isCurrent = s === r.pipelineState;
            const oppIdx = OPP_STAGES.indexOf(s as (typeof OPP_STAGES)[number]);
            const passed = oppIdx >= 0 && curOpp >= 0 && oppIdx < curOpp;
            const neverRecorded = STATES_NEVER_RECORDED_BY_STORE.includes(s);
            return (
              <span
                key={s}
                title={
                  neverRecorded
                    ? `${s} is never recorded by this store.`
                    : isCurrent
                      ? `Current recorded state.`
                      : passed
                        ? `Passed.`
                        : `Not reached.`
                }
                className={`rounded border px-2 py-1 font-mono text-[9px] ${
                  isCurrent
                    ? 'border-[#8B5CFF] bg-[#8B5CFF] font-semibold text-white'
                    : passed
                      ? 'border-[#32D74B]/50 text-white'
                      : neverRecorded
                        ? 'border-white/10 text-[#B8B8B8]/50'
                        : 'border-white/15 text-[#B8B8B8]'
                }`}
              >
                {s}
                {neverRecorded ? ' †' : ''}
                {isCurrent ? ' ●' : passed ? ' ✓' : ''}
              </span>
            );
          })}
        </div>
        <p className="mt-1.5 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
          Exact recorded state: {r.pipelineState}
          {cur13 < 0 ? ' (not one of the 13 canonical states — recorded as-is, never rewritten)' : ''} ·
          Forward-only; SIMULATED only via a simulation. † Never recorded by this store.
        </p>
      </div>

      {/* Catalog join — entity + taxonomy + feed at the mapping layer */}
      <div>
        <h4 className="text-xs font-semibold">CATALOG JOIN — ENTITY + TAXONOMY + FEED</h4>
        {!feedSlug || !join ? (
          <p className="mt-1 text-xs text-[#B8B8B8]">
            No catalog join — this is an owner-entered record without a feed source. It carries no
            protocol feed slug, so no entity / taxonomy / feed join resolves for it.
          </p>
        ) : (
          <div className="mt-1 space-y-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            <p>
              <span className="text-white">FEED SLUG:</span> {join.row.feedSlug} ·{' '}
              <span className="text-white">FEED SOURCE:</span> {join.row.feedSource} ·{' '}
              <span className="text-white">ENTITY:</span>{' '}
              {join.entityTitle ?? 'NO DATA — no frozen entity record'}
              {join.row.entityNote ? ` — ${join.row.entityNote}` : ''}
            </p>
            <p>
              <span className="text-white">TAXONOMY:</span>{' '}
              {join.majorTitle ?? 'NO DATA'} → {join.typeTitle ?? 'NO DATA'} →{' '}
              {join.strategyTitle ?? 'NO DATA'}
              {join.row.typeNote ? ` — ${join.row.typeNote}` : ''}
            </p>
            <p>
              <span className="text-white">BORROW LEG:</span> {join.borrowMajorTitle ?? 'NO DATA'} →{' '}
              {join.borrowTypeTitle ?? 'NO DATA'}
              {join.row.borrowNote ? ` — ${join.row.borrowNote}` : ''}
            </p>
            <p>
              <span className="text-white">IF THE AGGREGATOR DIES:</span> {join.row.ifAggregatorDies}
            </p>
            {join.row.displayGatedD4 && (
              <p className="text-[#FFB020]">
                NOT DISPLAYED — aave-v4 / morpho-blue rows join the display set only on the owner’s
                display-set decision (D4, undecided). This join is structural, not a live row.
              </p>
            )}
            {join.row.exclusion && <p className="text-[#FFB020]">{join.row.exclusion}</p>}
            {!major && (
              <p>
                Record’s own majorActivityId: NONE RECORDED — the join above is derived from the feed
                slug at the mapping layer; the record itself was not rewritten.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Cost panel — UNKNOWN is never silently zero (spec §3.5) */}
      <div>
        <h4 className="text-xs font-semibold">COSTS — EXPECTED NET</h4>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          Expected net: UNKNOWN (gross UNKNOWN; 14 of 14 cost kinds unknown:{' '}
          {COST_KINDS_14.join(', ')}). No cost kind is omitted, zeroed, or folded into a total.
        </p>
        <div className="mt-2 space-y-1">
          {COST_KINDS_14.map((kind) => (
            <div
              key={kind}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#151515] px-3 py-1.5"
            >
              <span className="font-mono text-[10px] text-white">{kind}</span>
              <span className="font-mono text-[10px] text-[#B8B8B8]">
                UNKNOWN · currency — · source —
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Risk panel — dimensions, never a score (spec §3.6) */}
      <div>
        <h4 className="text-xs font-semibold">RISK</h4>
        <p className="mt-1 text-xs text-[#B8B8B8]">
          Risk is shown as named dimensions with notes. There is no single risk score.
        </p>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          No risk dimensions recorded for this opportunity — unrecorded dimensions are not shown as
          “low”; they are simply not recorded. Record dimensions with notes to fill this panel.
        </p>
        <button
          type="button"
          onClick={onToggleRiskVocab}
          aria-expanded={showRiskVocab}
          className="mt-2 rounded-lg border border-white/15 px-3 py-1.5 font-mono text-[10px] text-[#B8B8B8]"
        >
          {showRiskVocab ? 'HIDE' : 'SHOW'} CANONICAL RISK VOCABULARY (19 DIMENSIONS — NONE RECORDED
          FOR THIS RECORD)
        </button>
        {showRiskVocab && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {RISK_DIMENSIONS_19.map((d) => (
              <span
                key={d}
                className="rounded border border-white/10 px-2 py-1 font-mono text-[9px] text-[#B8B8B8]"
              >
                {d} — NOT RECORDED
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Simulation panel (spec §3.7) */}
      <div>
        <h4 className="text-xs font-semibold">SIMULATION</h4>
        {simulations.length === 0 ? (
          <p className="mt-1 text-xs text-[#B8B8B8]">
            No simulation run for this record yet. A simulation is SIMULATION_ONLY — it writes nothing
            into positions or earnings and executes nothing.
          </p>
        ) : (
          <div className="mt-2 space-y-2">
            {simulations.map((s) => (
              <div
                key={s.id}
                className="rounded-lg border border-[#8B5CFF]/30 bg-[#151515] px-3 py-2 space-y-1"
              >
                <p className="font-mono text-[10px] text-white">
                  SIMULATION · SIMULATED — NOT EXECUTED · SIMULATION_ONLY ·{' '}
                  {new Date(s.createdAt).toLocaleString()}
                </p>
                <p className="font-mono text-[10px] text-[#B8B8B8]">
                  ASSUMED AMOUNT: {s.inputs.amount} {s.inputs.currency} · PRICES: {s.pricesUsed.state} ·{' '}
                  COSTS: {s.costsUsed.state} (ALL {s.unknownCosts.length} KINDS UNKNOWN) · EXPECTED
                  OUTCOME: {s.expectedOutcome.state} — EXPECTED NET IS NULL WHILE THE GROSS OR ANY
                  REQUIRED COST IS UNKNOWN.
                </p>
                <p className="font-mono text-[9px] text-[#B8B8B8]">
                  A SIMULATION WRITES NOTHING INTO POSITIONS OR EARNINGS AND EXECUTES NOTHING.
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ranking & recommendation (spec §3.8) */}
      <div>
        <h4 className="text-xs font-semibold">RANKING &amp; RECOMMENDATION</h4>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          Rank basis: {rankBasisOf(r)} (D-9 undecided — no ranking basis is recorded). Recommendation:{' '}
          {rec.recommendation} · Reason: {rec.reason}. “Recommended” is what the pipeline recorded; it
          is never upgraded to “you should do this” or to an earning claim.
        </p>
        {r.pipelineState === 'PREPARED' && (
          <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#32D74B]">
            PREPARED — TERMINAL. Prepared for a future decision. Preparation is not authorization and
            not execution, and this screen offers no execution action. The next step after PREPARED is
            the owner’s decision outside this screen (D-5 choice: nothing offered here).
          </p>
        )}
      </div>

      {/* Pipeline history — append-only, from this build on */}
      <div>
        <h4 className="text-xs font-semibold">PIPELINE HISTORY</h4>
        {history.length === 0 ? (
          <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            No pipeline moves recorded for this record yet. Advances made before this build were not
            recorded — history starts with this build, and every advance or simulation from now appends
            here (from → to, at, by owner, note, reason).
          </p>
        ) : (
          <div className="mt-2 space-y-1">
            {history.map((h, i) => (
              <p
                key={`${h.at}-${i}`}
                className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]"
              >
                {new Date(h.at).toLocaleString()} · {h.from} → {h.to} · by {h.by} · reason:{' '}
                {h.reason} · {h.note}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
