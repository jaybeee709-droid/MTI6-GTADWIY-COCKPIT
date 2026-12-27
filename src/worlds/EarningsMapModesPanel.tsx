/* Earnings World map modes panel (2026-12-14, Lane AA).
 * Earnings World as its own lens: black/deep-blue planet,
 * VIEW orb, map styles, filters, opportunity beacons, special
 * modes, building panel — all from the single-home registry
 * (src/earnings-map-modes) and recorded opportunities only.
 * Unavailable layers named NOT_CONNECTED; no fake flows,
 * routes, glowing cities, or opportunities. Colour law:
 * gold wealth, green verified only, violet STAR, amber
 * caution, red verified risk only, cyan live/researching. */
import React, { useMemo, useState } from 'react';
import {
  EARNINGS_VIEW_CATEGORIES, EARNINGS_MAP_STYLES, EARNINGS_MAP_FILTERS,
  EARNINGS_BEACON_CLASSES, EARNINGS_SPECIAL_MODES, deriveBeacons, deriveCityBeacons, buildingPanelFor,
  type EarningsLayerState,
} from '../earnings-map-modes';
import type { EarningsOpportunity, EarningsSummary } from '../earnings-world';
import { beaconIntelComponents } from '../beacons';

const STATE_COLOR: Record<EarningsLayerState, string> = {
  LIVE: '#00B7FF', PARTIAL: '#FFB020', NOT_CONNECTED: '#B8B8B8', NO_DATA: '#B8B8B8',
};

const chip = (state: EarningsLayerState) => (
  <span className="rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold"
    style={{ borderColor: STATE_COLOR[state], color: STATE_COLOR[state] }}>{state}</span>
);

export const EarningsMapModesPanel: React.FC<{
  records: EarningsOpportunity[];
  summary: EarningsSummary;
}> = ({ records, summary }) => {
  const [orbOpen, setOrbOpen] = useState(false);
  const [viewCat, setViewCat] = useState('map-style');
  const [style, setStyle] = useState('earnings-command');
  const [filters, setFilters] = useState<Record<string, boolean>>(
    () => Object.fromEntries(EARNINGS_MAP_FILTERS.map((f) => [f.id, f.state !== 'NOT_CONNECTED'])));
  const [picked, setPicked] = useState<string | null>(null);
  const beacons = useMemo(() => deriveBeacons(records), [records]);
  const city = useMemo(() => deriveCityBeacons(records), [records]);
  const intel = useMemo(() => beaconIntelComponents(records), [records]);
  const building = buildingPanelFor(records.find((r) => r.id === picked) ?? null);
  const activeStyle = EARNINGS_MAP_STYLES.find((s) => s.id === style);

  return (
    <section aria-label="Earnings World map modes"
      className="relative space-y-3 overflow-hidden rounded-xl border border-[#D9A441]/40 p-4"
      style={{ background: 'radial-gradient(720px 380px at 50% 0%, rgba(0,40,90,.55), transparent 65%), #020617' }}>
      <div className="flex flex-wrap items-start gap-2 pr-16">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-white">
            💰 EARNINGS WORLD — PLANET OPPORTUNITIES
          </p>
          <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            Earth&apos;s economic nervous system, honest layers only: {beacons.total} recorded
            opportunit{beacons.total === 1 ? 'y' : 'ies'} (UNVERIFIED), {beacons.pinned} honest
            pin(s), {summary.discovered}/{summary.total} categories discovered. Cities glow
            only where recorded pins exist; money routes are never invented.
          </p>
          <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            INTEL COMPONENTS (prepare/rank only, no score, CAN_EXECUTE=false): profitability{' '}
            {intel.profitability.state} · reliability {intel.reliability.state} · risk{' '}
            {intel.risk.state} · effort {intel.effort.state} · hardware {intel.hardware.state}.
            Provenance: {intel.provenance} UNKNOWN is never zero.
          </p>
        </div>
      </div>

      {/* VIEW orb — top-right floating control */}
      <button type="button" aria-expanded={orbOpen} aria-label="Earnings VIEW orb — map style and layers"
        onClick={() => setOrbOpen((o) => !o)}
        className="absolute right-3 top-3 flex h-12 w-12 flex-col items-center justify-center rounded-full border border-[#00B7FF] bg-[#001a33] font-mono text-[10px] font-bold text-white shadow-[0_0_18px_rgba(0,183,255,.55)]">
        <span aria-hidden>⚡</span>VIEW
      </button>

      {orbOpen && (
        <div className="space-y-3 rounded-xl border border-[#00B7FF]/40 bg-black/70 p-3" role="group" aria-label="Earnings view categories">
          <div className="flex flex-wrap gap-1.5">
            {EARNINGS_VIEW_CATEGORIES.map((c) => (
              <button key={c.id} type="button" aria-pressed={viewCat === c.id}
                onClick={() => setViewCat(c.id)}
                className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${viewCat === c.id ? 'border-[#00B7FF] bg-[#00B7FF]/20 text-white' : 'border-white/20 text-[#B8B8B8]'}`}>
                {c.label} {chip(c.state)}
              </button>
            ))}
          </div>
          <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            {EARNINGS_VIEW_CATEGORIES.find((c) => c.id === viewCat)?.note}
          </p>
        </div>
      )}

      {/* Map styles */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Earnings map styles">
        {EARNINGS_MAP_STYLES.map((s) => (
          <button key={s.id} type="button" aria-pressed={style === s.id}
            onClick={() => setStyle(s.id)}
            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${style === s.id ? 'border-[#D9A441] bg-[#D9A441]/15 text-white' : 'border-white/20 text-[#B8B8B8]'}`}>
            {s.label}{s.isDefault ? ' ★' : ''} {chip(s.state)}
          </button>
        ))}
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        {activeStyle?.note}
        {activeStyle?.state === 'NOT_CONNECTED' && ' Selecting it changes no map — the layer does not exist yet.'}
      </p>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Earnings map filters">
        {EARNINGS_MAP_FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={!!filters[f.id]}
            title={f.note}
            onClick={() => setFilters((v) => ({ ...v, [f.id]: !v[f.id] }))}
            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${filters[f.id] ? 'bg-[#151515] text-white' : 'border-white/10 text-white/60 line-through'}`}
            style={{ borderColor: filters[f.id] ? STATE_COLOR[f.state] : undefined }}>
            {f.label} {chip(f.state)}
          </button>
        ))}
      </div>

      {/* Opportunity beacons */}
      <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-5" aria-label="Opportunity beacons">
        {EARNINGS_BEACON_CLASSES.map((b) => (
          <p key={b.id} className="rounded-lg bg-black/60 p-2.5 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            <span style={{ color: b.color }}>● {b.label.toUpperCase()}</span>
            <span className="block text-white">
              {beacons.byClass[b.id] === 0 ? 'NONE_RECORDED' : beacons.byClass[b.id]}
            </span>
            <span className="mt-1 block">{b.evidence}</span>
          </p>
        ))}
      </div>

      {/* City Mode — clusters only where recorded pins cluster,
          same beacon derivation home as Opportunity Mode */}
      <div className="rounded-lg bg-black/60 p-3" aria-label="City Mode beacon clusters">
        <p className="font-mono text-[10px] text-[#D9A441]">CITY MODE — RECORDED PIN CLUSTERS ONLY</p>
        {city.clusters.length === 0 ? (
          <p className="mt-1 font-mono text-[11px] text-[#B8B8B8]">
            NO_DATA — no city mini-world until recorded pins cluster at a recorded place.
            {city.unpinned > 0 ? ` ${city.unpinned} recorded opportunit${city.unpinned === 1 ? 'y has' : 'ies have'} no honest pin (D4 / no recorded location).` : ''}
          </p>
        ) : (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {city.clusters.map((c) => (
              <span key={c.label} className="rounded border border-white/15 px-2 py-1 font-mono text-[10px] text-white">
                {c.label} · {c.total} beacon{c.total === 1 ? '' : 's'}
                {c.byClass.researching > 0 ? ` · ${c.byClass.researching} researching` : ''}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Special modes */}
      <div className="grid gap-1.5 md:grid-cols-3" aria-label="Earnings special modes">
        {EARNINGS_SPECIAL_MODES.map((m) => (
          <p key={m.id} className="rounded-lg bg-black/60 p-2.5 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            <span className="text-white">{m.label}</span> {chip(m.state)}
            <span className="mt-1 block">{m.note}</span>
          </p>
        ))}
      </div>

      {/* Building view — recorded records only */}
      <div className="rounded-lg bg-black/60 p-3">
        <p className="font-mono text-[10px] text-[#D9A441]">BUILDING VIEW — RECORDED OPPORTUNITIES ONLY</p>
        {records.length === 0 ? (
          <p className="mt-1 font-mono text-[11px] text-[#B8B8B8]">
            NO_DATA — no building panel until discovery records a real opportunity with title +
            source. Shop / delivery stay NOT_CONNECTED until a real merchant is recorded.
          </p>
        ) : (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {records.slice(0, 8).map((r) => (
              <button key={r.id} type="button" onClick={() => setPicked(r.id)}
                className="min-h-[44px] rounded-lg border border-white/20 px-3 text-left font-mono text-[11px] text-white">
                {r.title} · {r.category}
              </button>
            ))}
          </div>
        )}
        {building && (
          <div className="mt-2 border-t border-white/10 pt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            <p className="text-white">{building.name} — {building.category}</p>
            <p>SOURCE: {building.source} · RECORDED: {building.recordedAt} · TRUTH: {building.truthState}
              {building.place ? ` · PLACE: ${building.place}` : ' · NO PIN (D4 / no recorded location)'}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {building.actions.map((a) => (
                <span key={a.id} className="rounded border border-white/15 px-2 py-1">{a.label} {chip(a.state)}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        WORLD ENGINE = PLANET EARTH · EARNINGS WORLD = PLANET OPPORTUNITIES · DEX AND CEX WORLD =
        PLANET CRYPTO · YAHAWAH'S WORLD = PLANET EXPLORATION — same Earth, different lens, one tap apart.
      </p>
    </section>
  );
};
