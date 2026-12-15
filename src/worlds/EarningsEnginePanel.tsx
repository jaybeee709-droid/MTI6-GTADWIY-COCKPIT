import React, { useMemo, useState } from 'react';
import {
  BOT_SCAN_CATEGORIES, BUILDABLE_KINDS, BUILD_LAYER_RULE, BUILD_PATH,
  CHAIN_LAW, CONFIDENCE_LEVELS, CONFIDENCE_RULES, DISCOVERY_LAYERS,
  DISCOVERY_LAYER_RULES, EARNINGS_ENGINE_LAWS, EARNINGS_PIN_TYPES,
  EARNINGS_PIN_TYPE_LABELS, EARNINGS_ZOOM_LADDER, EARNINGS_ZOOM_RULES,
  ECOSYSTEM_CHAIN, ECOSYSTEM_STATE, INTELLIGENCE_DIMENSIONS, OIS_FLOW,
  OPPORTUNITY_WORKFLOW, OWNERSHIP_BADGES, OWNERSHIP_BADGE_LABELS,
  SCAM_CHECKS, SCAN_LAW, TEXAS_STRUCTURE_EXAMPLE, VAULT_LAW, VAULT_SECTIONS,
  VERIFICATION_CHAIN, badgeAllowed, discoveryFeed, enginePinFor, heatState,
  premiumAllowed, renderLayerFor, scannerCounts, starCommandView,
  type ConfidenceLevel, type DiscoveryLayer, type EarningsEngineRecord,
  type EarningsZoomLevel,
} from '../earnings-engine';
import {
  DISCOVERY_SEAMS, EARNINGS_SEAM_LAWS, starEarningsSummary,
} from '../earnings-discovery-seams';

/** Earnings World Engine panel (Track E, screens first).
 *  Worldwide opportunity discovery — not owned-only — over the
 *  master map seam: zoom ladder, pin types, discovery layers,
 *  ownership badges, build-it-ourselves PROPOSED layer,
 *  ecosystem chain, Opportunity Scanner + Bot Discovery Feed,
 *  Trust & Verification (integrating the Bot Verification
 *  Pipeline), governed workflow, Opportunity Vault, heat map,
 *  and STAR Command View. Every count derives from recorded
 *  records passed in; with none recorded the panel honestly
 *  reads NO_PINS / NO_DATA / UNKNOWN. No invented listings,
 *  counts, income, scores, or guarantees. Bots prepare and
 *  recommend; Daniel approves and signs. */
export const EarningsEnginePanel: React.FC<{
  records?: EarningsEngineRecord[];
  /** Jump-to-map seam: scanner/feed clicks hand the integrator
   *  the exact recorded record (or layer) to centre on the
   *  master World Engine Map. No destination is invented. */
  onJumpToMap?: (target: { recordId?: string; layer?: DiscoveryLayer; zoom?: EarningsZoomLevel }) => void;
}> = ({ records = [], onJumpToMap }) => {
  const [zoom, setZoom] = useState<EarningsZoomLevel>('WORLD');
  const [layerFilter, setLayerFilter] = useState<DiscoveryLayer | undefined>(undefined);
  const [confidenceFilter, setConfidenceFilter] = useState<ConfidenceLevel | undefined>(undefined);
  const counts = useMemo(() => scannerCounts(records), [records]);
  const feed = useMemo(
    () => discoveryFeed(records, { layer: layerFilter, confidence: confidenceFilter }),
    [records, layerFilter, confidenceFilter],
  );
  const star = useMemo(
    () => starCommandView(records, new Date().toISOString().slice(0, 10)),
    [records],
  );
  const zoomRule = EARNINGS_ZOOM_RULES.find((r) => r.level === zoom);
  const pinsAtZoom = records.filter((r) => enginePinFor(r) && (r.zoomLevel ?? 'WORLD') === zoom).length;
  const chip = 'min-h-[44px] rounded-lg border px-3 py-2 font-mono text-[11px] text-left';
  const section = 'rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4 space-y-3';
  const head = 'font-mono text-xs text-[#00B7FF]';
  const dim = 'font-mono text-[10px] leading-relaxed text-[#B8B8B8]';

  return (
    <div className="space-y-4" aria-label="Earnings World Engine">
      <div className={section}>
        <p className={head}>EARNINGS WORLD ENGINE · EVERY OPPORTUNITY WORLDWIDE, NOT OWNED-ONLY</p>
        <p className={dim}>
          {counts.state === 'NO_DATA'
            ? 'NO_DATA · NO_PINS — no sourced opportunities recorded yet. Discovery records; it never invents.'
            : `${counts.total} RECORDED · ${counts.pins} PINS (sourced + provenance + real location only)`}
          {' '}· D4 + canonical 20 untouched · bots prepare, Daniel approves and signs.
        </p>
        <p className={dim}>OPPORTUNITY INTELLIGENCE SYSTEM: {OIS_FLOW.join(' > ')}</p>
      </div>

      {/* World Earnings Map zoom ladder */}
      <div className={section}>
        <p className={head}>WORLD EARNINGS MAP · ZOOM LADDER</p>
        <div className="flex flex-wrap gap-1.5">
          {EARNINGS_ZOOM_LADDER.map((level, i) => (
            <button key={level} type="button" aria-pressed={zoom === level}
              onClick={() => { setZoom(level); onJumpToMap?.({ zoom: level }); }}
              className={`${chip} ${zoom === level ? 'border-[#00B7FF] text-white' : 'border-white/15 text-[#B8B8B8]'}`}>
              {i > 0 ? '> ' : ''}{EARNINGS_ZOOM_RULES[i].label}
            </button>
          ))}
        </div>
        <p className={dim}>
          {zoomRule?.label}: {zoomRule?.requires}{' '}
          {pinsAtZoom === 0 ? 'NO_PINS at this level.' : `${pinsAtZoom} recorded pin(s) at this level.`}
        </p>
        <p className={dim}>
          {TEXAS_STRUCTURE_EXAMPLE.label}: {TEXAS_STRUCTURE_EXAMPLE.place} ·{' '}
          {TEXAS_STRUCTURE_EXAMPLE.state} — {TEXAS_STRUCTURE_EXAMPLE.note}
        </p>
        <p className={dim}>
          HEAT MAP: {heatState(counts.state === 'NO_DATA' ? null : counts.pins)} — measured
          recorded-pin density only; red is never density alone.
        </p>
      </div>

      {/* Opportunity Scanner + discovery layers */}
      <div className={section}>
        <p className={head}>OPPORTUNITY SCANNER · RECORDED COUNTS ONLY · TAP = JUMP TO MAP</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {DISCOVERY_LAYERS.map((layer) => {
            const rule = DISCOVERY_LAYER_RULES[layer];
            return (
              <button key={layer} type="button"
                onClick={() => { setLayerFilter(layerFilter === layer ? undefined : layer); onJumpToMap?.({ layer }); }}
                className={`${chip} ${layerFilter === layer ? 'border-white' : 'border-white/15'}`}
                style={{ color: rule.colour }}>
                {rule.label.toUpperCase()} · {counts.state === 'NO_DATA' ? 'NO_DATA' : counts.byLayer[layer]}
                <span className="block text-[10px] text-[#B8B8B8]">{rule.gate}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {OWNERSHIP_BADGES.map((badge) => (
            <span key={badge} className="rounded border border-white/15 min-h-[44px] px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
              {OWNERSHIP_BADGE_LABELS[badge]} · {counts.state === 'NO_DATA' ? 'NO_DATA' : counts.byBadge[badge]}
            </span>
          ))}
        </div>
        <p className={dim}>Producing Income only from recorded verified income (green profits law). Owned green only when ownership VERIFIED.</p>
      </div>

      {/* Bot Discovery Feed */}
      <div className={section}>
        <p className={head}>BOT DISCOVERY FEED · RECORDED ONLY</p>
        <div className="flex flex-wrap gap-1.5">
          {CONFIDENCE_LEVELS.map((c) => (
            <button key={c} type="button" aria-pressed={confidenceFilter === c}
              onClick={() => setConfidenceFilter(confidenceFilter === c ? undefined : c)}
              className={`${chip} ${confidenceFilter === c ? 'border-[#00B7FF] text-white' : 'border-white/15 text-[#B8B8B8]'}`}>
              {c.replace('_', ' ')} · {counts.state === 'NO_DATA' ? 'NO_DATA' : counts.byConfidence[c]}
            </button>
          ))}
        </div>
        {feed.length === 0 ? (
          <p className={dim}>NO_DATA — no recorded discoveries match. Nothing is seeded or invented.</p>
        ) : feed.map((rec) => (
          <button key={rec.id} type="button" onClick={() => onJumpToMap?.({ recordId: rec.id })}
            className="block w-full rounded-lg border border-[#2E7CF6]/20 bg-[#0E1834]/80 p-3 text-left min-h-[44px]">
            <span className="text-xs font-semibold text-white">{rec.title}</span>{' '}
            <span className="font-mono text-[10px]" style={{ color: DISCOVERY_LAYER_RULES[renderLayerFor(rec)].colour }}>
              {DISCOVERY_LAYER_RULES[renderLayerFor(rec)].label}
            </span>{' '}
            <span className="font-mono text-[10px] text-[#B8B8B8]">
              {OWNERSHIP_BADGE_LABELS[rec.badge]}{badgeAllowed(rec) ? '' : ' (UNVERIFIED — badge not earned)'}
              {' '}· {EARNINGS_PIN_TYPE_LABELS[rec.pinType]} · {rec.confidence.replace('_', ' ')}
              {premiumAllowed(rec.confidence) ? ' · PREMIUM (verified)' : ''}
              {' '}· {enginePinFor(rec) ? `PIN ${rec.placeLabel ?? ''}` : 'NO_PIN (no sourced location)'}
              {' '}· source: {rec.source} · found by {rec.discoveredBy}
            </span>
            <span className="block font-mono text-[10px] text-white/50">
              {INTELLIGENCE_DIMENSIONS.map((d) => `${d.replace(/_/g, ' ')}: ${rec.intelligence[d]}`).join(' · ')}
            </span>
          </button>
        ))}
      </div>

      {/* Pin types + build-it-ourselves + ecosystem */}
      <div className={section}>
        <p className={head}>EARNINGS PIN TYPES · PINS ONLY SOURCED + PROVENANCE</p>
        <div className="flex flex-wrap gap-1.5">
          {EARNINGS_PIN_TYPES.map((t) => (
            <span key={t} className="rounded border border-white/15 min-h-[44px] px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
              {EARNINGS_PIN_TYPE_LABELS[t]}
            </span>
          ))}
        </div>
        <p className={head}>BUILD IT OURSELVES · PROPOSED</p>
        <p className={dim}>{BUILD_PATH.join(' > ')} — {BUILDABLE_KINDS.join(' · ').toLowerCase()}</p>
        <p className={dim}>{BUILD_LAYER_RULE} Bots may recommend even where nothing exists yet, labelled PROPOSED.</p>
        <p className={head}>ECOSYSTEM · {ECOSYSTEM_STATE}</p>
        <p className={dim}>{ECOSYSTEM_CHAIN.join(' > ')} — planned chain; links light only on recorded connections.</p>
      </div>

      {/* Trust & Verification */}
      <div className={section}>
        <p className={head}>TRUST &amp; VERIFICATION · BOT VERIFICATION PIPELINE (INTEGRATED, NOT DUPLICATED)</p>
        <p className={dim}>{VERIFICATION_CHAIN.join(' > ')} — canonical Tribe assignments; {CHAIN_LAW}</p>
        {CONFIDENCE_LEVELS.map((c) => (
          <p key={c} className={dim}><span className="text-white">{c.replace('_', ' ')}</span> — {CONFIDENCE_RULES[c]}</p>
        ))}
        <p className={dim}>SCAM CHECKS: {SCAM_CHECKS.join(' · ')} — unrun/failed checks are named, never assumed passed. Premium only after verification. Confidence is qualitative, never a percent.</p>
        <p className={dim}>WORKFLOW (NO JUMPS): {OPPORTUNITY_WORKFLOW.join(' > ')} — APPROVED/PURSUED Daniel only.</p>
      </div>

      {/* Vault + STAR Command + scan lanes */}
      <div className={section}>
        <p className={head}>OPPORTUNITY VAULT · PERMANENT PROVENANCE</p>
        <div className="flex flex-wrap gap-1.5">
          {VAULT_SECTIONS.map((v) => (
            <span key={v} className="rounded border border-white/15 min-h-[44px] px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
              {v.replace('_', ' ')} · {counts.state === 'NO_DATA' ? 'NO_DATA' : counts.byVault[v]}
            </span>
          ))}
        </div>
        <p className={dim}>{VAULT_LAW}</p>
        <p className={head}>STAR COMMAND VIEW</p>
        <p className={dim}>
          {star.state === 'NO_DATA'
            ? 'NO_DATA — nothing recorded today; STAR ranks recorded priority bands only (UNKNOWN last), no numeric score.'
            : `${star.recordedToday} recorded today · top recorded priority: ${star.ranked[0]?.title ?? 'NO_DATA'} (${star.ranked[0]?.intelligence.PRIORITY ?? 'UNKNOWN'})`}
        </p>
        <p className={head}>STAR / EARNINGS BOT SCAN LANES · LAWFUL DISCOVERY</p>
        <p className={dim}>{BOT_SCAN_CATEGORIES.join(' · ').replace(/_/g, ' ')}</p>
        <p className={dim}>{SCAN_LAW}</p>
        <p className={head}>DISCOVERY PIPELINE SEAMS · NOT CONNECTED</p>
        <p className={dim}>
          {starEarningsSummary(records, new Date().toISOString().slice(0, 10)).discoverySeams.display}
        </p>
        {DISCOVERY_SEAMS.map((s) => (
          <p key={s.category} className={dim}>
            <span className="text-white">{s.category.replace(/_/g, ' ')}</span> · {s.access.replace(/_/g, ' ')} · {s.costClass.replace(/_/g, ' ')} · NOT CONNECTED — {s.candidateSource}
          </p>
        ))}
        {EARNINGS_SEAM_LAWS.map((law) => <p key={law} className={dim}>· {law}</p>)}
        {EARNINGS_ENGINE_LAWS.map((law) => <p key={law} className={dim}>· {law}</p>)}
      </div>
    </div>
  );
};
