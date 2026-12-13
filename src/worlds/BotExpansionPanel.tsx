/* Bot Expansion Engine UI (Track D, 2026-12-13).
 * Chain: new category -> business database -> opportunity
 * engine -> World Engine Map layer -> knowledge base ->
 * immersive store -> assign bots -> present to Daniel.
 * Framework generation stays locked until Daniel's approval
 * is recorded; shells are empty and honest. Contract:
 * src/bot-expansion-engine.ts (shared package). */
import React, { useMemo, useState } from 'react';
import {
  EXPANSION_BOTS, EXPANSION_SITEMAP, EXPANSION_STAGE_RULES,
  expansionSummary, generateExpansionFramework,
  validateCategoryCandidate, type ExpansionStage,
} from '../bot-expansion-engine';

const btn = (on: boolean): React.CSSProperties => ({
  minHeight: 44, padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
  border: `1px solid ${on ? '#00B7FF' : 'rgba(255,255,255,.2)'}`,
  background: on ? 'rgba(0,183,255,.15)' : 'transparent',
  color: on ? '#fff' : '#B8B8B8', fontFamily: 'monospace', fontSize: 11,
});

export const BotExpansionPanel: React.FC<{ surface?: string }> = ({ surface = 'earnings' }) => {
  const [stage, setStage] = useState<ExpansionStage>('CATEGORY_DISCOVERED');
  const [label, setLabel] = useState('');
  const [provenance, setProvenance] = useState('');
  const [discoveredBy, setDiscoveredBy] = useState<string>('STAR');
  const [msg, setMsg] = useState<string | null>(null);
  const summary = useMemo(() => expansionSummary([]), []);
  const rule = EXPANSION_STAGE_RULES.find((s) => s.stage === stage) ?? EXPANSION_STAGE_RULES[0];

  const propose = () => {
    const v = validateCategoryCandidate({ label, provenance, discoveredBy });
    if (!v.candidate) { setMsg(v.errors.join(' ')); return; }
    const fw = generateExpansionFramework(v.candidate);
    setMsg(fw.ok
      ? 'Framework generated as DRAFT_OWNER_REVIEW.'
      : `Candidate "${v.candidate.label}" recorded UNVERIFIED / DRAFT_OWNER_REVIEW. ${fw.errors.join(' ')} ` +
        'No framework, businesses, inventory or prices are created before Daniel approves.');
  };

  return (
    <section aria-label="Bot Expansion Engine" className="space-y-3 rounded-xl border border-[#8B5CFF]/30 bg-[#101010] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">
          BOT EXPANSION ENGINE — {surface.toUpperCase()}
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          {summary.state} · DISCOVERY {summary.discoveryFeed} · EARNINGS {summary.earnings} · {summary.candidates} CANDIDATES RECORDED
        </span>
      </div>
      <p className="text-sm text-[#B8B8B8]">
        New category found → business database → opportunity engine → World Engine Map layer →
        knowledge base → immersive store → assign bots → present to Daniel. A framework is
        generated only after Daniel's approval is recorded, and it starts empty: no seeded
        businesses, inventory or prices. STAR (he/him) coordinates; bots prepare only.
      </p>
      <div className="flex flex-wrap gap-2">
        {EXPANSION_STAGE_RULES.map((s, i) => (
          <button key={s.stage} type="button" style={btn(stage === s.stage)}
            aria-pressed={stage === s.stage} onClick={() => setStage(s.stage)}>
            {i + 1}. {s.label} · {s.readiness}
          </button>
        ))}
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
        {rule.label} — {rule.readiness} · disconnected: {rule.disconnectedState}. Gate: {rule.gate}
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="font-mono text-[10px] text-[#B8B8B8]">CATEGORY CANDIDATE
          <input value={label} onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. recorded category name"
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
        </label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">PROVENANCE (REQUIRED)
          <input value={provenance} onChange={(e) => setProvenance(e.target.value)}
            placeholder="source of the discovery"
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
        </label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">DISCOVERED BY
          <select value={discoveredBy} onChange={(e) => setDiscoveredBy(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15">
            {EXPANSION_BOTS.map((b) => <option key={b} value={b}>{b}</option>)}
            <option value="Daniel">Daniel</option>
          </select>
        </label>
      </div>
      <button type="button" style={btn(false)} onClick={propose}>
        RECORD CANDIDATE (UNVERIFIED — FRAMEWORK STAYS LOCKED)
      </button>
      {msg ? <p className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">{msg}</p> : null}
      <div className="space-y-1">
        <p className="font-mono text-[10px] tracking-widest text-[#B8B8B8]">UNIVERSAL DASHBOARD SITEMAP — LIVE vs FRAMEWORK vs PLANNED</p>
        {EXPANSION_SITEMAP.map((s) => (
          <p key={s.surface} className="font-mono text-[11px] leading-relaxed text-[#B8B8B8]">
            [{s.readiness}] {s.surface} — {s.note}
          </p>
        ))}
      </div>
    </section>
  );
};
