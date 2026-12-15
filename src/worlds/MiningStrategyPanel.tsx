import React, { useState } from 'react';
import {
  MINING_KNOWLEDGE, MINING_KNOWLEDGE_CATEGORIES, OWNER_SITUATION,
  STRATEGY_DECISION_RULES, TOP_STRATEGY, TOP_STRATEGY_EXCLUDED,
  miningAdvisorAnswer, miningKnowledgeSummary, miningWhatIf,
  type MiningKnowledgeCategory,
} from '../mining-knowledge';

/* STAR Mining Knowledge + Top Strategy (owner Dec 14, 2026).
 * Colour law: violet #8B5CFF STAR, gold #d4a017 value, amber
 * #FFB020 caution, cyan #00B7FF data; green/red absent
 * (nothing verified, no critical alert). 44px, wraps 360px. */
const chip: React.CSSProperties = { border: '1px solid #1E3A6E', borderRadius: 999, padding: '4px 10px', fontSize: 11, color: '#B9D6FF' };
const card: React.CSSProperties = { background: '#0A1B3D', border: '1px solid #1E3A6E', borderRadius: 14, padding: 12 };
const btn = (active: boolean): React.CSSProperties => ({
  minHeight: 44, borderRadius: 999, padding: '8px 14px', cursor: 'pointer',
  border: `1px solid ${active ? '#00B7FF' : '#1E3A6E'}`,
  background: active ? '#12305F' : '#060B1E', color: '#EAF4FF',
});

export const MiningStrategyPanel: React.FC = () => {
  const s = miningKnowledgeSummary();
  const [cat, setCat] = useState<MiningKnowledgeCategory>('concepts');
  const [question, setQuestion] = useState('Is Honeygain better than Kryptex on my phone?');
  const [answer, setAnswer] = useState(() => miningAdvisorAnswer('Is Honeygain better than Kryptex on my phone?'));
  const whatIf = miningWhatIf({
    dailyGrossUsd: null, watts: null, electricityRatePerKwh: null,
    poolFeePct: null, dailyWearUsd: null, dailyDataUsd: null,
  });
  const entries = MINING_KNOWLEDGE.filter((k) => k.category === cat);
  return (
    <section aria-label="STAR Mining Knowledge and Top Strategy" style={{ ...card, display: 'grid', gap: 12 }}>
      <header>
        <h3 style={{ margin: 0, color: '#d4a017' }}>⭐⛏ STAR Mining Knowledge + Top Strategy</h3>
        <p style={{ margin: '4px 0 0', color: '#B9D6FF', fontSize: 13 }}>
          {s.entries} knowledge entries · {s.categories} categories · {s.playbooks} ranked playbooks for {OWNER_SITUATION.profile} ·
          checked {s.checkedAt} · returns vary, not guaranteed · UNKNOWN never $0.
        </p>
      </header>

      <div>
        <h4 style={{ margin: '4px 0', color: '#8B5CFF', fontSize: 13 }}>🏆 Top Strategy — ranked playbooks</h4>
        <div style={{ display: 'grid', gap: 8 }}>
          {TOP_STRATEGY.map((p) => (
            <div key={p.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline' }}>
              <strong style={{ color: '#EAF4FF', fontSize: 13 }}>#{p.rank} {p.title}</strong>
              <span style={chip}>effort {p.effort}</span>
              <span style={chip}>risk {p.risk}</span>
              <span style={{ color: '#8FB4E8', fontSize: 12 }}>{p.play} Rule: {p.decisionRule}</span>
            </div>
          ))}
        </div>
        <p style={{ color: '#FFB020', fontSize: 12, margin: '8px 0 0' }}>
          Excluded: {TOP_STRATEGY_EXCLUDED.join(' · ')}
        </p>
      </div>

      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>⚖ Decision rules — in this order</h4>
        {STRATEGY_DECISION_RULES.map((r) => (
          <p key={r.order} style={{ color: '#B9D6FF', fontSize: 12, margin: '2px 0' }}>
            {r.order}. <strong style={{ color: '#EAF4FF' }}>{r.rule}:</strong> {r.detail}
          </p>
        ))}
        <p style={{ color: '#FFB020', fontSize: 12, margin: '6px 0 0' }}>
          What-if calculator: {whatIf.label} — {whatIf.verdict}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="tablist" aria-label="Mining knowledge categories">
        {MINING_KNOWLEDGE_CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)} style={btn(cat === c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {entries.map((k) => (
          <div key={k.id}>
            <strong style={{ color: '#EAF4FF', fontSize: 13 }}>{k.title}</strong>{' '}
            <span style={chip}>{k.provenance}</span>{' '}
            <span style={chip}>risk {k.risk}</span>{' '}
            <span style={chip}>checked {k.checkedAt}</span>
            <p style={{ color: '#8FB4E8', fontSize: 12, margin: '2px 0 0' }}>{k.body}</p>
          </div>
        ))}
      </div>

      <div>
        <h4 style={{ margin: '4px 0', color: '#8B5CFF', fontSize: 13 }}>⭐ Ask STAR (recorded knowledge only)</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <input aria-label="Ask STAR about mining" value={question} onChange={(ev) => setQuestion(ev.target.value)}
            style={{ minHeight: 44, flex: '1 1 200px', borderRadius: 10, padding: '8px 12px', background: '#060B1E', color: '#EAF4FF', border: '1px solid #1E3A6E' }} />
          <button onClick={() => setAnswer(miningAdvisorAnswer(question))} style={btn(true)}>Ask</button>
        </div>
        <p style={{ color: '#B9D6FF', fontSize: 12, margin: '6px 0 0' }}>
          [{answer.truth}] {answer.answer}
        </p>
      </div>
    </section>
  );
};
