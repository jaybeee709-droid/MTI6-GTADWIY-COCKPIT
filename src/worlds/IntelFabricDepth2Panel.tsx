import React, { useMemo } from 'react';
import { intelOpportunities, rankIntel, type IntelLane } from '../intel-fabric';
import {
  categoryConcentration, componentDistributions, evidenceGapQueue, explainRank,
  lockCoverage, playReadiness,
} from '../intel-fabric-depth2';

/* Intelligence Fabric depth 2: scoring distributions,
 * evidence-gap queue, pairwise rank explanation, category
 * concentration, risk-lock coverage, play readiness.
 * Five components side by side — NO single score. UNKNOWN
 * never zero. Prepare/rank/recommend only, CAN_EXECUTE=false.
 * Colour law: gold value, amber caution, cyan data; no
 * green/red (nothing verified, no verified-active alert).
 * 44px targets, wraps at 360px. */
const chip: React.CSSProperties = { border: '1px solid #1E3A6E', borderRadius: 999, padding: '4px 10px', fontSize: 11, color: '#B9D6FF' };
const card: React.CSSProperties = { background: '#0A1B3D', border: '1px solid #1E3A6E', borderRadius: 14, padding: 12 };
const p: React.CSSProperties = { color: '#B9D6FF', fontSize: 12, margin: '6px 0', lineHeight: 1.5 };

export const IntelFabricDepth2Panel: React.FC<{ lane?: 'ALL' | IntelLane }> = ({ lane = 'ALL' }) => {
  const view = useMemo(() => {
    const all = intelOpportunities();
    const opps = lane === 'ALL' ? all : all.filter((o) => o.lane === lane);
    const ranked = rankIntel(opps);
    return {
      opps, dist: componentDistributions(opps), gaps: evidenceGapQueue(opps),
      cats: categoryConcentration(opps).slice(0, 6), locks: lockCoverage(opps),
      plays: playReadiness(all),
      why: ranked.length >= 2 ? explainRank(ranked[0], ranked[1]) : null,
    };
  }, [lane]);
  return (
    <section aria-label="Intelligence Fabric depth 2 scoring risk strategy" style={{ ...card, display: 'grid', gap: 10 }}>
      <header>
        <h3 style={{ margin: 0, color: '#d4a017', fontSize: 15 }}>🧠 Intel Fabric Depth 2 — Scoring · Risk Locks · Strategy{lane !== 'ALL' ? ` (${lane})` : ''}</h3>
        <p style={p}>
          {view.opps.length} opportunities read component-by-component — no single score,
          UNKNOWN is an evidence gap (never $0, never safe). Prepare / rank / recommend
          only — CAN_EXECUTE=false, owner acts himself.
        </p>
      </header>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {view.dist.map((d) => (
          <span key={d.component} style={chip}>
            {d.component}: {Object.entries(d.counts).filter(([, n]) => n > 0).map(([s, n]) => `${s} ${n}`).join(' · ')}
          </span>
        ))}
      </div>
      {view.why && <p style={p}><strong style={{ color: '#EAF4FF' }}>Why #1 leads #2:</strong> {view.why.detail}</p>}
      <div>
        <h4 style={{ margin: '4px 0', color: '#FFB020', fontSize: 13 }}>🕳️ Evidence-gap queue — research closes these, estimates never do</h4>
        {view.gaps.map((g) => (
          <p key={g.component} style={p}>
            <strong style={{ color: '#EAF4FF' }}>{g.component}</strong> UNKNOWN {g.unknownCount}
            {g.blockedCount ? ` · BLOCKED ${g.blockedCount}` : ''} — closes with {g.closesWith}.
            {g.sampleTitles.length ? ` First: ${g.sampleTitles.join(' · ')}.` : ''}
          </p>
        ))}
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>🗂️ Category concentration (cap-per-source watch)</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {view.cats.map((c) => (
            <span key={`${c.lane}:${c.category}`} style={chip}>
              {c.category} {c.count} · profitability UNKNOWN {c.unknownProfitability}{c.blocked ? ` · blocked ${c.blocked}` : ''}
            </span>
          ))}
        </div>
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#FFB020', fontSize: 13 }}>🔒 Risk-lock coverage — which locks bite where</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {view.locks.locks.map((l) => (
            <span key={l.id} style={chip}>{l.title}: bites {l.biting}/{view.locks.total}</span>
          ))}
        </div>
        <p style={p}>{view.locks.note} Never guarantee never-losing.</p>
      </div>
      <div>
        <h4 style={{ margin: '4px 0', color: '#d4a017', fontSize: 13 }}>♟️ Strategy play readiness — prepare-only, evidence-gated</h4>
        {view.plays.map((pl) => (
          <p key={pl.playId} style={p}>
            <strong style={{ color: '#EAF4FF' }}>{pl.title}</strong> [{pl.state}] — {pl.prepareRows} prepare-ready ·
            {' '}{pl.unknownProfitabilityRows} profitability UNKNOWN · {pl.blockedRows} blocked of {pl.rows}.
            {' '}Next evidence: {pl.nextEvidence} Downside: {pl.downside} Scale gate: {pl.scaleGate}
          </p>
        ))}
      </div>
    </section>
  );
};
