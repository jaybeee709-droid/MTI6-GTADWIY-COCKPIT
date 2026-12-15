import React, { useState } from 'react';
import {
  COMMAND_CENTER, CLOUD_PROTECTION, EARN_VS_MINE, FAMILY_61_MINING,
  MINING_QUESTS, MOBILE_MINING_FACTS, STAR_ADVISOR_QUESTIONS,
  earnVsMineRecommendation, miningPerfectionSummary, projectReality, rankableCloud,
} from '../mining-perfection';

/* Mining Operations Command Center (owner Dec 14, 2026):
 * Family 61 tiers, cloud protection, reality engine, mobile
 * facts, earn-vs-mine, quests, STAR advisor, command
 * categories. Colour law: violet STAR, gold value, amber
 * caution, cyan data; green/red absent (nothing verified-safe,
 * no critical alert). 44px targets, wraps at 360px. */
const chip: React.CSSProperties = { border: '1px solid #1E3A6E', borderRadius: 999, padding: '4px 10px', fontSize: 11, color: '#B9D6FF' };
const card: React.CSSProperties = { background: '#0A1B3D', border: '1px solid #1E3A6E', borderRadius: 14, padding: 12 };

export const MiningPerfectionPanel: React.FC = () => {
  const s = miningPerfectionSummary();
  const [cat, setCat] = useState(COMMAND_CENTER[0].id);
  const reality = projectReality({ dailyGrossUsd: null, electricityDailyUsd: null, hardwareWearDailyUsd: null, internetDailyUsd: null, poolFeesDailyUsd: null });
  const active = COMMAND_CENTER.find((c) => c.id === cat)!;
  return (
    <section aria-label="Mining Operations Command Center" style={{ ...card, display: 'grid', gap: 12 }}>
      <header>
        <h3 style={{ margin: 0, color: '#D9A441' }}>⛏ Mining Operations Command Center</h3>
        <p style={{ margin: '4px 0 0', color: '#B9D6FF', fontSize: 13 }}>
          Family 61 Mining · {s.tierNodes} tier nodes · {s.commandCategories} categories · {s.miningBots} mining bots (MANUAL, prepare-only) ·
          {' '}{s.miningApps} mining apps · cloud verified: {s.cloudVerified} · UNKNOWN never ranked, never $0.
        </p>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="tablist" aria-label="Command categories">
        {COMMAND_CENTER.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)}
            style={{ minHeight: 44, borderRadius: 999, padding: '8px 14px', cursor: 'pointer',
              border: `1px solid ${cat === c.id ? '#00B7FF' : '#1E3A6E'}`,
              background: cat === c.id ? '#12305F' : '#060B1E', color: '#EAF4FF' }}>{c.label}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gap: 8 }}>
        {active.nodes.map((n) => (
          <div key={n.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'baseline' }}>
            <strong style={{ color: '#EAF4FF', fontSize: 13 }}>{n.label}</strong>
            <span style={chip}>{n.state}</span>
            <span style={{ color: '#8FB4E8', fontSize: 12 }}>{n.note}</span>
          </div>
        ))}
      </div>

      {FAMILY_61_MINING.map((t) => (
        <div key={t.id}>
          <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>{t.label}</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {t.nodes.map((n) => <span key={n.id} style={chip} title={n.note}>{n.label} · {n.state}</span>)}
          </div>
        </div>
      ))}

      <div>
        <h4 style={{ margin: '4px 0', color: '#FFB020', fontSize: 13 }}>☁ Cloud Mining Protection — {rankableCloud().length} verified, UNKNOWN never ranked</h4>
        {CLOUD_PROTECTION.map((r) => (
          <p key={r.id} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{r.label}</strong> · {r.status} — {r.note}</p>
        ))}
      </div>

      <div>
        <h4 style={{ margin: '4px 0', color: '#D9A441', fontSize: 13 }}>Earnings Reality Engine ({reality.label})</h4>
        <p style={{ margin: 0, fontSize: 12, color: '#B9D6FF' }}>{reality.verdict} Daily/weekly/monthly/annual gross − electricity − wear − internet − pool fees = net, only from recorded inputs.</p>
      </div>

      {MOBILE_MINING_FACTS.map((f) => (
        <div key={f.app} style={{ border: '1px solid #FFB020', borderRadius: 12, padding: 10 }}>
          <strong style={{ color: '#FFB020', fontSize: 13 }}>📱 Mobile Mining Facts — {f.app} · {f.safety}</strong>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#B9D6FF' }}>
            Battery: {f.batteryImpact} Heat: {f.heatImpact} Data: {f.dataUsage} RAM: {f.ramRequirement}{' '}
            Range: {f.estimatedMonthlyRange} Compatibility: {f.deviceCompatibility} ({f.source})</p>
        </div>
      ))}

      <div>
        <h4 style={{ margin: '4px 0', color: '#00B7FF', fontSize: 13 }}>Earn vs Mine</h4>
        {EARN_VS_MINE.map((r) => (
          <p key={r.method} style={{ margin: '2px 0', fontSize: 12, color: '#B9D6FF' }}>
            <strong>{r.method}</strong> · {r.kind} · effort {r.effort} · cost {r.cost} · risk {r.risk} — {r.note}</p>
        ))}
        <p style={{ margin: '6px 0 0', fontSize: 12, color: '#D9A441' }}>{earnVsMineRecommendation()}</p>
      </div>

      <div>
        <h4 style={{ margin: '4px 0', color: '#D9A441', fontSize: 13 }}>Mining Quest Chain — recorded actions only</h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {MINING_QUESTS.map((q) => <span key={q.id} style={chip} title={q.requiresRecorded}>{q.title}: {q.action}</span>)}
        </div>
      </div>

      <div style={{ border: '1px solid #8B5CFF', borderRadius: 12, padding: 10 }}>
        <strong style={{ color: '#8B5CFF', fontSize: 13 }}>⭐ STAR Mining Advisor</strong>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#B9D6FF' }}>
          Ranks profitability → reliability → risk → hardware impact from recorded data; UNKNOWN honest, never zero.
          {' '}{STAR_ADVISOR_QUESTIONS.join(' ')}</p>
      </div>
    </section>
  );
};
