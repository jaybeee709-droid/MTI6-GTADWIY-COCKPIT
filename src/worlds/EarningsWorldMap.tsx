/* Earnings World map (2026-12-12, package 3).
 * Clicking Earnings World opens this world map view. Pins come
 * ONLY from recorded opportunities whose category D4 allows to
 * carry geography and which carry a real recorded location
 * (src/earnings-world.ts pinForRecord). Zero recorded locations
 * = zero pins, said plainly, with how discovery adds one.
 * Base geography is the vendored Natural Earth floor — no tiles,
 * no invented places. */
import React, { useMemo, useState } from 'react';
import { getWorldGeo } from '../world-data';
import { MovementLayerBar } from '../WirelessLivePanel';
import {
  pinForRecord, pinRefusalReason,
  type EarningsOpportunity, type EarningsSummary,
} from '../earnings-world';
import type { EarningsLocationRule } from '../world-data';
import { BEACON_CLASSES, beaconColorFor, classifyBeacon, deriveBeacons } from '../beacons';

const RULE_META: Record<EarningsLocationRule, { label: string; color: string; blurb: string }> = {
  PLACE_BOUND: {
    // D1: rule legend is neutral silver — pin colour is the
    // beacon class (gold only High Potential with evidence),
    // never the D4 rule. A place-bound UNVERIFIED pin is blue.
    label: 'PLACE-BOUND', color: '#C8CFD8',
    blurb: 'Gig Economy · Local Money-Making · Rental — place-bound by nature; a pin still needs a specific recorded opportunity.',
  },
  PIN_FROM_RECORD: {
    label: 'PIN FROM RECORD ONLY', color: '#C8CFD8',
    blurb: 'Freelance · Side Hustles · Commerce · Content Creation · AI Service — pin only from a specific recorded opportunity\u2019s real location.',
  },
  NEVER: {
    label: 'NEVER LOCATION', color: '#B8B8B8',
    blurb: 'The other 12 categories never carry location — records can exist, pins never do.',
  },
};

const W = 960;
const H = 480;
const px = (lon: number) => ((lon + 180) / 360) * W;
const py = (lat: number) => ((90 - Math.max(-60, Math.min(85, lat))) / 145) * H;

export const EarningsWorldMap: React.FC<{
  records: EarningsOpportunity[];
  summary: EarningsSummary;
  selectedCategory: string | null;
  onSelectCategory: (category: string) => void;
}> = ({ records, summary, selectedCategory, onSelectCategory }) => {
  const [enabled, setEnabled] = useState<Record<EarningsLocationRule, boolean>>({
    PLACE_BOUND: true, PIN_FROM_RECORD: true, NEVER: true,
  });
  const [picked, setPicked] = useState<string | null>(null);

  const landPath = useMemo(() => {
    const geo = getWorldGeo();
    if (!geo) return '';
    const parts: string[] = [];
    for (const f of geo.countries)
      for (const ring of f.p) {
        if (ring.length < 6) continue;
        let d = '';
        for (let i = 0; i + 1 < ring.length; i += 2)
          d += `${i === 0 ? 'M' : 'L'}${px(ring[i]).toFixed(1)},${py(ring[i + 1]).toFixed(1)}`;
        parts.push(d + 'Z');
      }
    return parts.join('');
  }, []);

  const ruleOf = (category: string) =>
    summary.categories.find((c) => c.category === category)?.rule ?? 'NEVER';
  const pins = records
    .map((r) => ({ rec: r, pin: pinForRecord(r) }))
    .filter((x): x is { rec: EarningsOpportunity; pin: { lat: number; lon: number } } => !!x.pin)
    .filter((x) => enabled[ruleOf(x.rec.category)])
    .filter((x) => !selectedCategory || x.rec.category === selectedCategory);
  const pickedRec = records.find((r) => r.id === picked) ?? null;
  const pct = Math.min(100, Math.round((summary.xpIntoLevel / Math.max(1, summary.xpForNextLevel)) * 100));

  return (
    <div className="space-y-3 rounded-xl border border-[#00B7FF]/30 bg-[#0B1226] p-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-bold tracking-widest text-white">
          EARNINGS WORLD MAP — WHERE RECORDED EARNING LIVES
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          {summary.totalPins} PIN{summary.totalPins === 1 ? '' : 'S'} · {summary.totalRecords} RECORDED
          OPPORTUNIT{summary.totalRecords === 1 ? 'Y' : 'IES'}
        </span>
        <span className="rounded border border-[#8B5CFF]/50 bg-[#8B5CFF]/15 px-2 py-0.5 font-mono text-[10px] text-white">
          LEVEL {summary.level} · {summary.xp} XP · DISCOVERED {summary.discovered}/{summary.total}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#0E1834]/80" role="progressbar"
        aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Earnings discovery progress">
        <div className="h-full bg-gradient-to-r from-[#00B7FF] to-[#8B5CFF]" style={{ width: `${pct}%` }} />
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        XP FROM RECORDED PROGRESS ONLY — CATEGORY DISCOVERY + RECORDED OPPORTUNITIES. XP IS A
        PROGRESS MARKER, NEVER EARNINGS. NO AMOUNT, RATE, OR PROMISE IS SHOWN ANYWHERE HERE.
      </p>

      {/* D4 layer toggles */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Earnings location layers (D4)">
        {(Object.keys(RULE_META) as EarningsLocationRule[]).map((rule) => (
          <button key={rule} type="button" aria-pressed={enabled[rule]}
            onClick={() => setEnabled((e) => ({ ...e, [rule]: !e[rule] }))}
            className={`min-h-[44px] rounded-full border px-3 font-mono text-[10px] ${enabled[rule] ? 'bg-[#0E1834]/80 text-white' : 'border-[#2E7CF6]/20 text-white/60 line-through'}`}
            style={{ borderColor: enabled[rule] ? RULE_META[rule].color : undefined }}>
            <span style={{ color: RULE_META[rule].color }}>●</span> {RULE_META[rule].label} ·{' '}
            {summary.categories.filter((c) => c.rule === rule).length} LANES ·{' '}
            {summary.categories.filter((c) => c.rule === rule).reduce((n, c) => n + c.pins, 0)} PINS
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 font-mono text-[10px] text-[#B8B8B8]">
          SELECT LANE
          <select aria-label="Select one of the 20 Earnings categories"
            value={selectedCategory ?? ''}
            onChange={(e) => { if (e.target.value) onSelectCategory(e.target.value); }}
            className="min-h-[44px] rounded-lg border border-[#00B7FF]/50 bg-[#050505] px-2 font-mono text-[11px] text-white">
            <option value="">— all 20 categories —</option>
            {summary.categories.map((c) => (
              <option key={c.category} value={c.category}>
                {c.category} ({RULE_META[c.rule].label} · {c.state})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* The map */}
      <div className="relative overflow-hidden rounded-xl border border-[#2E7CF6]/20 bg-[#050505]"
        style={{ backgroundImage: 'radial-gradient(700px 360px at 50% 45%, rgba(0,183,255,.12), transparent 65%)' }}>
        <MovementLayerBar />
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" style={{ height: 'min(88dvh,980px)' }} preserveAspectRatio="xMidYMid slice"
          aria-label={`World map with ${pins.length} recorded Earnings pin(s). Zero pins means no recorded opportunity carries a real location yet.`}>
          {landPath
            ? <path d={landPath} fill="#0a2540" stroke="#00B7FF" strokeWidth={0.7} />
            : <text x={W / 2} y={H / 2} textAnchor="middle" fill="#B8B8B8" fontSize={16} fontFamily="monospace">
                MAP FLOOR UNAVAILABLE — NO_DATA
              </text>}
          {pins.map(({ rec, pin }) => (
            <g key={rec.id} onClick={() => setPicked(rec.id)} style={{ cursor: 'pointer' }}>
              <circle cx={px(pin.lon)} cy={py(pin.lat)} r={11} fill={beaconColorFor(rec)} opacity={0.25} />
              <circle cx={px(pin.lon)} cy={py(pin.lat)} r={5} fill={beaconColorFor(rec)} stroke="#050505" strokeWidth={1.5} />
              <title>{`${rec.title} — ${rec.category}${rec.placeLabel ? ` · ${rec.placeLabel}` : ''} · ${classifyBeacon(rec).toUpperCase()} · UNVERIFIED · source: ${rec.source}`}</title>
            </g>
          ))}
        </svg>
        {summary.totalPins === 0 && (
          <div className="absolute inset-x-3 bottom-3 rounded-lg border border-[#FFB020]/50 bg-black/85 p-3">
            <p className="font-mono text-[11px] font-bold text-white">
              0 PINS — HONESTLY EMPTY. NO RECORDED OPPORTUNITY CARRIES A REAL LOCATION YET.
            </p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              HOW DISCOVERY ADDS A PIN: a bot scout or Daniel records a specific opportunity below
              (title + source required) in a place-bound or pin-from-record lane, with the real
              place it resides (label + latitude/longitude). The pin appears here, UNVERIFIED,
              with its source. The 12 NEVER lanes can hold records but can never pin. Nothing is
              invented to fill this map.
            </p>
          </div>
        )}
      </div>

      {/* D4 legend */}
      <div className="grid gap-1.5 md:grid-cols-3">
        {(Object.keys(RULE_META) as EarningsLocationRule[]).map((rule) => (
          <p key={rule} className="rounded-lg bg-[#0E1834]/80 p-2.5 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            <span style={{ color: RULE_META[rule].color }}>● {RULE_META[rule].label}</span>
            <span className="mt-1 block">{RULE_META[rule].blurb}</span>
          </p>
        ))}
      </div>

      {/* Beacon legend — pin colour law (D1), counts derived */}
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        PIN COLOUR = BEACON CLASS:{' '}
        {BEACON_CLASSES.map((b) => {
          const n = deriveBeacons(records).byClass[b.id];
          return (
            <span key={b.id} className="mr-2">
              <span style={{ color: b.color }}>●</span> {b.label}{' '}
              {n === 0 ? 'NONE_RECORDED' : n}
            </span>
          );
        })}
        <span className="block">Gold only as High Potential with recorded evidence + provenance; UNVERIFIED records pin blue Researching whatever their D4 rule.</span>
      </p>

      {/* Missions — recorded progress only */}
      <div className="grid gap-2 md:grid-cols-2">
        <div className="space-y-1 rounded-lg bg-[#0E1834]/80 p-3">
          <p className="font-mono text-[10px] text-[#00B7FF]">MISSIONS — RECORDED PROGRESS ONLY</p>
          {summary.missions.map((m) => (
            <p key={m.id} className="font-mono text-[11px] text-[#B8B8B8]">
              <span className={m.done ? 'text-[#D9A441]' : 'text-[#FFB020]'}>{m.done ? '✓' : '○'}</span>{' '}
              {m.label} <span className="text-white/60">({m.progress})</span>
            </p>
          ))}
        </div>
        <div className="space-y-1 rounded-lg bg-[#0E1834]/80 p-3">
          <p className="font-mono text-[10px] text-[#00B7FF]">RECORDED OPPORTUNITIES — NEWEST FIRST</p>
          {records.length === 0 ? (
            <p className="font-mono text-[11px] text-[#B8B8B8]">
              NO_DATA — no opportunity recorded yet. Structured empty state: records appear here
              only when discovery records one with title + source.
            </p>
          ) : records.slice(0, 6).map((r) => (
            <button key={r.id} type="button" onClick={() => setPicked(r.id)}
              className="block min-h-[44px] w-full py-2 text-left font-mono text-[11px] text-[#B8B8B8]">
              <span className="text-white">{r.title}</span> — {r.category} · UNVERIFIED ·{' '}
              {pinForRecord(r) ? `📍 ${r.placeLabel ?? `${r.lat}, ${r.lon}`}` : 'no pin'}
            </button>
          ))}
          {pickedRec && (
            <div className="mt-2 border-t border-[#2E7CF6]/20 pt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              <p className="text-white">{pickedRec.title} — {pickedRec.category}</p>
              <p>SOURCE: {pickedRec.source} · RECORDED: {pickedRec.recordedAt.slice(0, 10)} · TRUTH: UNVERIFIED</p>
              <p>{pinForRecord(pickedRec)
                ? `PIN: ${pickedRec.placeLabel ?? 'recorded coordinates'} (${pickedRec.lat}, ${pickedRec.lon}) — from this record only.`
                : pinRefusalReason(pickedRec)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
