/* OpportunityReadinessPanel (Track 8, 2026-12-13) — the recording
 * path the Opportunity dashboard's cost/risk panels always pointed
 * at ("record dimensions with notes to fill this panel").
 *
 * Drop-in for the static COSTS + RISK blocks in
 * OpportunityDashboardScreen's DetailView:
 *   <OpportunityReadinessPanel recordId={r.id}
 *     pipelineState={r.pipelineState}
 *     simulationRecorded={simulations.length > 0} />
 *
 * Owner-recorded only: every non-UNKNOWN assessment needs its
 * source (risk also its note). UNKNOWN cost is null, never zero.
 * Risk is the 19 dimensions, never a score. Readiness is a gate
 * checklist with named blockers; the pipeline ends at PREPARED
 * and nothing here executes or recommends. */
import React, { useMemo, useState } from 'react';
import { COST_KINDS, RISK_DIMENSIONS } from '../cost-risk-data';
import {
  deriveReadiness,
  latestAssessments,
  loadAssessments,
  recordAssessment,
  type AssessmentKind,
  type OpportunityAssessment,
} from '../opportunity-readiness';

const inputCls =
  'min-h-[44px] w-full rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/60 focus:border-[#00B7FF]';
const labelCls = 'font-mono text-[10px] text-[#B8B8B8]';

const gateColour = (state: string): string =>
  state === 'RECORDED'
    ? 'border-[#00B7FF]/50 text-white'
    : state === 'BLOCKED'
      ? 'border-[#FFB020] text-[#FFB020]'
      : 'border-white/15 text-[#B8B8B8]';

export const OpportunityReadinessPanel: React.FC<{
  recordId: string;
  pipelineState: string;
  simulationRecorded?: boolean;
}> = ({ recordId, pipelineState, simulationRecorded = false }) => {
  const [assessments, setAssessments] = useState<OpportunityAssessment[]>(() => loadAssessments());
  const [msg, setMsg] = useState('');
  const [cost, setCost] = useState({ key: COST_KINDS[0]?.kind ?? '', state: 'UNKNOWN', amount: '', currency: 'USD', source: '', note: '' });
  const [risk, setRisk] = useState({ key: RISK_DIMENSIONS[0] ?? '', state: 'UNKNOWN', source: '', note: '' });
  const [check, setCheck] = useState({ kind: 'ELIGIBILITY' as AssessmentKind, state: 'UNKNOWN', source: '', note: '' });

  const readiness = useMemo(
    () => deriveReadiness(recordId, pipelineState, assessments, { simulationRecorded }),
    [recordId, pipelineState, assessments, simulationRecorded],
  );
  const latest = useMemo(() => latestAssessments(assessments, recordId), [assessments, recordId]);
  const history = assessments.filter((a) => a.opportunityId === recordId);

  const submit = (input: Parameters<typeof recordAssessment>[0]) => {
    const res = recordAssessment(input);
    if (res.ok) {
      setAssessments(res.records);
      setMsg('Recorded UNVERIFIED — latest assessment per key is shown; history is kept below.');
    } else {
      setMsg(res.errors.join(' '));
    }
  };

  return (
    <div className="space-y-4">
      {/* Readiness gates — checklist, never a score */}
      <div>
        <h4 className="text-xs font-semibold">READINESS — GATES, NOT A SCORE</h4>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          {readiness.readyToPrepare
            ? 'Every gate is recorded — ready to be PREPARED. Preparation is not authorization, not a recommendation, and not execution.'
            : pipelineState === 'PREPARED'
              ? 'PREPARED — terminal. The gates below are the recorded evidence behind it; nothing executes here.'
              : 'Not ready to prepare — blockers are named below. UNKNOWN is honest, never zero and never "low".'}
        </p>
        <div className="mt-2 space-y-1.5">
          {readiness.gates.map((g) => (
            <div key={g.id} className={`rounded-lg border bg-[#151515] px-3 py-2 ${gateColour(g.state)}`}>
              <p className="font-mono text-[10px]">
                {g.label.toUpperCase()} · {g.state}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#B8B8B8]">{g.detail}</p>
            </div>
          ))}
        </div>
        {readiness.blockers.length > 0 && (
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[11px] text-[#FFB020]">
            {readiness.blockers.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Costs — recorded or UNKNOWN (null, never zero) */}
      <div>
        <h4 className="text-xs font-semibold">COSTS — EXPECTED NET</h4>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          Expected net: UNKNOWN while the gross is unsourced or any of the {readiness.costsTotal}{' '}
          canonical cost kinds is UNKNOWN ({readiness.costsRecorded}/{readiness.costsTotal} recorded).
          No kind is omitted, zeroed, or folded into a total.
        </p>
        <div className="mt-2 space-y-1">
          {COST_KINDS.map((c) => {
            const a = latest.get(`COST:${c.kind}`);
            return (
              <div key={c.kind} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#151515] px-3 py-1.5">
                <span className="font-mono text-[10px] text-white">{c.label}</span>
                <span className="font-mono text-[10px] text-[#B8B8B8]">
                  {a && a.state !== 'UNKNOWN'
                    ? `${a.state} · ${a.amount} ${a.currency} · source: ${a.source}`
                    : 'UNKNOWN · amount null (never zero) · source —'}
                </span>
              </div>
            );
          })}
        </div>
        <form
          className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit({
              opportunityId: recordId, kind: 'COST', key: cost.key, state: cost.state,
              amount: cost.state === 'UNKNOWN' || cost.amount === '' ? null : Number(cost.amount),
              currency: cost.currency, source: cost.source, note: cost.note,
            });
          }}
        >
          <label className={labelCls}>COST KIND
            <select aria-label="Cost kind" value={cost.key} onChange={(e) => setCost({ ...cost, key: e.target.value })} className={inputCls}>
              {COST_KINDS.map((c) => <option key={c.kind} value={c.kind}>{c.label}</option>)}
            </select>
          </label>
          <label className={labelCls}>STATE
            <select aria-label="Cost state" value={cost.state} onChange={(e) => setCost({ ...cost, state: e.target.value })} className={inputCls}>
              <option value="UNKNOWN">UNKNOWN (amount stays null)</option>
              <option value="KNOWN">KNOWN (sourced amount)</option>
              <option value="ESTIMATED">ESTIMATED (sourced estimate)</option>
            </select>
          </label>
          <label className={labelCls}>AMOUNT (NOT FOR UNKNOWN)
            <input aria-label="Cost amount" inputMode="decimal" disabled={cost.state === 'UNKNOWN'} value={cost.amount}
              onChange={(e) => setCost({ ...cost, amount: e.target.value })} placeholder="Recorded amount" className={`${inputCls} disabled:opacity-40`} />
          </label>
          <label className={labelCls}>CURRENCY
            <input aria-label="Cost currency" disabled={cost.state === 'UNKNOWN'} value={cost.currency}
              onChange={(e) => setCost({ ...cost, currency: e.target.value })} className={`${inputCls} disabled:opacity-40`} />
          </label>
          <label className={labelCls}>SOURCE (REQUIRED UNLESS UNKNOWN)
            <input aria-label="Cost source" value={cost.source} onChange={(e) => setCost({ ...cost, source: e.target.value })}
              placeholder="Where was this cost seen?" className={inputCls} />
          </label>
          <label className={labelCls}>NOTE
            <input aria-label="Cost note" value={cost.note} onChange={(e) => setCost({ ...cost, note: e.target.value })} className={inputCls} />
          </label>
          <button type="submit" className="min-h-[44px] rounded-lg bg-[#00B7FF] px-4 font-mono text-[11px] font-bold text-black">
            RECORD COST ASSESSMENT
          </button>
        </form>
      </div>

      {/* Risk — 19 dimensions with notes, never a score */}
      <div>
        <h4 className="text-xs font-semibold">RISK — 19 DIMENSIONS, NO SCORE</h4>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          {readiness.riskAssessed}/{readiness.riskTotal} assessed. Unassessed dimensions are UNKNOWN —
          not shown as “low”, never averaged into a number.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {RISK_DIMENSIONS.map((d) => {
            const a = latest.get(`RISK:${d}`);
            const state = a?.state ?? 'UNKNOWN';
            return (
              <span key={d} title={a ? `${a.note} — source: ${a.source}` : 'Not recorded'}
                className={`rounded border px-2 py-1 font-mono text-[9px] ${state === 'PRESENT' ? 'border-[#FFB020] text-[#FFB020]' : state === 'ABSENT' ? 'border-[#00B7FF]/50 text-white' : 'border-white/10 text-[#B8B8B8]'}`}>
                {d} — {state}
              </span>
            );
          })}
        </div>
        <form
          className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit({ opportunityId: recordId, kind: 'RISK', key: risk.key, state: risk.state, source: risk.source, note: risk.note });
          }}
        >
          <label className={labelCls}>DIMENSION
            <select aria-label="Risk dimension" value={risk.key} onChange={(e) => setRisk({ ...risk, key: e.target.value })} className={inputCls}>
              {RISK_DIMENSIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <label className={labelCls}>STATE
            <select aria-label="Risk state" value={risk.state} onChange={(e) => setRisk({ ...risk, state: e.target.value })} className={inputCls}>
              <option value="UNKNOWN">UNKNOWN</option>
              <option value="PRESENT">PRESENT</option>
              <option value="ABSENT">ABSENT</option>
            </select>
          </label>
          <label className={labelCls}>NOTE (REQUIRED UNLESS UNKNOWN)
            <input aria-label="Risk note" value={risk.note} onChange={(e) => setRisk({ ...risk, note: e.target.value })}
              placeholder="What was actually observed?" className={inputCls} />
          </label>
          <label className={labelCls}>SOURCE (REQUIRED UNLESS UNKNOWN)
            <input aria-label="Risk source" value={risk.source} onChange={(e) => setRisk({ ...risk, source: e.target.value })} className={inputCls} />
          </label>
          <button type="submit" className="min-h-[44px] rounded-lg border border-[#8B5CFF]/60 px-4 font-mono text-[11px] font-bold text-white">
            RECORD RISK ASSESSMENT
          </button>
        </form>
      </div>

      {/* Eligibility / freshness checks */}
      <div>
        <h4 className="text-xs font-semibold">ELIGIBILITY &amp; FRESHNESS CHECKS</h4>
        <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
          Eligibility: {readiness.eligibility} · Freshness: {readiness.freshness} — recorded checks
          only, never inferred from pipeline state.
        </p>
        <form
          className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit({
              opportunityId: recordId, kind: check.kind,
              key: check.kind === 'ELIGIBILITY' ? 'eligibility' : 'freshness',
              state: check.state, source: check.source, note: check.note,
            });
          }}
        >
          <label className={labelCls}>CHECK
            <select aria-label="Check kind" value={check.kind}
              onChange={(e) => setCheck({ ...check, kind: e.target.value as AssessmentKind, state: 'UNKNOWN' })} className={inputCls}>
              <option value="ELIGIBILITY">Eligibility</option>
              <option value="FRESHNESS">Freshness</option>
            </select>
          </label>
          <label className={labelCls}>STATE
            <select aria-label="Check state" value={check.state} onChange={(e) => setCheck({ ...check, state: e.target.value })} className={inputCls}>
              {check.kind === 'ELIGIBILITY' ? (
                <>
                  <option value="UNKNOWN">UNKNOWN</option>
                  <option value="POSSIBLE">POSSIBLE</option>
                  <option value="ELIGIBLE">ELIGIBLE</option>
                  <option value="NOT_ELIGIBLE">NOT_ELIGIBLE</option>
                </>
              ) : (
                <>
                  <option value="UNKNOWN">UNKNOWN</option>
                  <option value="CURRENT">CURRENT</option>
                  <option value="STALE">STALE</option>
                </>
              )}
            </select>
          </label>
          <label className={labelCls}>SOURCE (REQUIRED UNLESS UNKNOWN)
            <input aria-label="Check source" value={check.source} onChange={(e) => setCheck({ ...check, source: e.target.value })} className={inputCls} />
          </label>
          <label className={labelCls}>NOTE
            <input aria-label="Check note" value={check.note} onChange={(e) => setCheck({ ...check, note: e.target.value })} className={inputCls} />
          </label>
          <button type="submit" className="min-h-[44px] rounded-lg border border-white/20 px-4 font-mono text-[11px] font-bold text-white">
            RECORD CHECK
          </button>
        </form>
      </div>

      {msg && <p className="font-mono text-[10px] text-[#FFB020]">{msg}</p>}

      {/* Append-only history for this record */}
      <div>
        <h4 className="text-xs font-semibold">ASSESSMENT HISTORY — APPEND-ONLY</h4>
        {history.length === 0 ? (
          <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
            No assessments recorded for this opportunity yet — every gate above reads UNKNOWN /
            NOT RECORDED, honestly.
          </p>
        ) : (
          <div className="mt-2 space-y-1">
            {history.map((a) => (
              <p key={a.id} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
                {new Date(a.recordedAt).toLocaleString()} · {a.kind} {a.key} · {a.state}
                {a.amount !== null ? ` · ${a.amount} ${a.currency}` : ''}
                {a.source ? ` · source: ${a.source}` : ''}
                {a.note ? ` · ${a.note}` : ''} · UNVERIFIED
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
