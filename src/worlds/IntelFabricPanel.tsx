import React, { useMemo, useState } from 'react';
import {
  CAPITAL_LADDER, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities, intelSummary, rankIntel,
  type IntelLane,
} from '../intel-fabric';
import { intelEvidenceAudit } from '../intel-fabric-audit';
import { IntelFabricDepth2Panel } from './IntelFabricDepth2Panel';

/* Intelligence Fabric (Lane 40): earning + DEX unified
 * ranking, five SHOWN components, no single score.
 * Prepare/rank/recommend only, CAN_EXECUTE=false.
 * Colour law: violet STAR, gold value, amber caution,
 * cyan data, green/red absent (nothing verified, no
 * verified-active alert). 44px, wraps 360px. */
const chip: React.CSSProperties = { border: '1px solid #1E3A6E', borderRadius: 999, padding: '4px 10px', fontSize: 11, color: '#B9D6FF' };
const card: React.CSSProperties = { background: '#0A1B3D', border: '1px solid #1E3A6E', borderRadius: 14, padding: 12 };
const btn = (active: boolean): React.CSSProperties => ({
  minHeight: 44, borderRadius: 999, padding: '8px 14px', cursor: 'pointer',
  border: `1px solid ${active ? '#00B7FF' : '#1E3A6E'}`,
  background: active ? '#12305F' : '#060B1E', color: '#EAF4FF',
});
const stateColor = (s: string) =>
  s === 'STRONG' ? '#00B7FF' : s === 'MODERATE' ? '#B9D6FF' : s === 'UNKNOWN' ? '#FFB020' : '#FFB020';

export const IntelFabricPanel: React.FC = () => {
  const s = intelSummary();
  const audit = intelEvidenceAudit();
  const [lane, setLane] = useState<'ALL' | IntelLane>('ALL');
  const ranked = useMemo(
    () => rankIntel(intelOpportunities().filter((o) => lane === 'ALL' || o.lane === lane)).slice(0, 10),
    [lane],
  );
  return (
    <section aria-label="Intelligence Fabric earning and DEX strategy" style={{ ...card, display: 'grid', gap: 12 }}>
      <header>
        <h3 style={{ margin: 0, color: '#d4a017' }}>🧠 Intelligence Fabric — Earning + DEX Strategy</h3>
        <p style={{ margin: '4px 0 0', color: '#B9D6FF', fontSize: 13 }}>
          {s.total} opportunities ranked ({s.earning} earning · {s.dex} DEX) · {s.blocked} blocked closed ·
          {' '}{s.unknownProfitability} profitability UNKNOWN (never $0) · checked {s.checkedAt}.
          Prepare / rank / recommend only — CAN_EXECUTE=false, no guaranteed returns, owner acts himself.
        </p>
      </header>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {(['ALL', 'EARNING', 'DEX'] as const).map((l) => (
          <button key={l} type="button" style={btn(lane === l)} onClick={() => setLane(l)}>{l}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gap: 10 }}>
        {ranked.map((o, i) => (
          <div key={o.id} style={{ borderTop: '1px solid #1E3A6E', paddingTop: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline' }}>
              <strong style={{ color: '#EAF4FF', fontSize: 13 }}>#{i + 1} {o.title}</strong>
              <span style={chip}>{o.lane} · {o.category}</span>
              <span style={chip}>{o.truth}</span>
              <span style={chip}>live {o.seams.live}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {(Object.entries(o.components) as [string, { state: string; evidence: string }][]).map(([k, c]) => (
                <span key={k} style={{ ...chip, color: stateColor(c.state) }} title={c.evidence}>
                  {k} {c.state}
                </span>
              ))}
            </div>
            <p style={{ color: '#8FB4E8', fontSize: 12, margin: '6px 0 0' }}>
              Why here: {o.rankReason} <span style={{ color: '#8B5CFF' }}>⭐ Proposed: {o.assignmentProposal.tribe} — {o.assignmentProposal.role} ({o.assignmentProposal.state}).</span>
              {' '}Next: {o.nextOwnerStep}
            </p>
          </div>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#d4a017', fontSize: 13 }}>🪜 Capital Ladder — seed → stack → compound → scale</h4>
        {CAPITAL_LADDER.map((st) => (
          <p key={st.id} style={{ color: '#B9D6FF', fontSize: 12, margin: '6px 0' }}>
            <strong style={{ color: '#EAF4FF' }}>{st.stage}. {st.title}</strong> — entry: {st.entryEvidence}
            {' '}Plays: {st.plays.join(' · ')}. {st.honestRange} Guardrail: {st.guardrail}
          </p>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#FFB020', fontSize: 13 }}>🔒 Strategies + Risks — tight lock, every corner</h4>
        {STRATEGY_PLAYS.map((pl) => (
          <p key={pl.id} style={{ color: '#B9D6FF', fontSize: 12, margin: '6px 0' }}>
            <strong style={{ color: '#EAF4FF' }}>{pl.title}</strong> — {pl.play}
            {' '}Downside: {pl.downside} Scale gate: {pl.scaleGate}
          </p>
        ))}
        {RISK_LOCKS.map((r) => (
          <p key={r.id} style={{ color: '#8FB4E8', fontSize: 12, margin: '4px 0' }}>
            <strong style={{ color: '#FFB020' }}>{r.title}:</strong> {r.rule} Downside: {r.downside}
          </p>
        ))}
        <p style={{ color: '#FFB020', fontSize: 12 }}>Never guarantee never-losing — every play can lose; that is stated, not hidden.</p>
      </div>
      <p style={{ color: '#8FB4E8', fontSize: 12, margin: 0 }}>
        Audit (depth-3, measured): integrity {audit.integrity} · evidence {audit.evidenceCoverage.named}/{audit.evidenceCoverage.measured} named ·
        {' '}{audit.gapProfile.anyUnknown} records carry an UNKNOWN component · live seam NOT_CONNECTED {audit.seams.liveNotConnected}/{audit.total} ·
        proposals PROPOSED_NOT_ASSIGNED {audit.proposals.proposedNotAssigned}/{audit.total} · workers {audit.workers} · canExecute {String(audit.canExecute)}.
      </p>
      <p style={{ color: '#FFB020', fontSize: 12, margin: 0 }}>{s.note}</p>
      <IntelFabricDepth2Panel />
    </section>
  );
};
