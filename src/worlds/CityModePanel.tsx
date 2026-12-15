import React, { useMemo, useState } from 'react';
import {
  CITY_SECTIONS, CITY_SHELLS, SCRAPE_GLOBAL_STATE, SCRAPE_HARD_GATES,
  SOURCE_LADDER, beaconLegend, cityOpportunities, starEarningsGuidance,
} from '../city-mode';
import { loadOpportunities } from '../earnings-world';

/* City Mode mini-worlds + STAR guidance + scraping readiness.
 * Recorded data only; interiors NOT_CONNECTED; beacons blue
 * Researching until verification exists; scrape switch OFF. */
export const CityModePanel: React.FC = () => {
  const [cityId, setCityId] = useState('new-york');
  const city = CITY_SHELLS.find((c) => c.id === cityId) ?? CITY_SHELLS[0];
  const records = useMemo(() => loadOpportunities(), []);
  const beacons = beaconLegend(records);
  const guidance = starEarningsGuidance({
    recordedOpportunities: records.length,
    discoverySeams: 23, earningSources: 100, miningSources: 61, workersActive: 0,
  });
  return (
    <section className="space-y-3 rounded-xl border border-[#D9A441]/30 bg-[#060B1E] p-4">
      <p className="font-mono text-xs text-[#FFD76A]">🏙 CITY MODE · MINI-WORLDS</p>
      <div className="flex flex-wrap gap-2">
        {CITY_SHELLS.map((c) => (
          <button key={c.id} onClick={() => setCityId(c.id)}
            className={`min-h-[44px] rounded-full border px-4 font-mono text-[11px] ${c.id === cityId ? 'border-[#00B7FF] text-[#00B7FF]' : 'border-white/15 text-[#C7CEDA]'}`}>
            {c.name}
          </button>
        ))}
      </div>
      <p className="font-mono text-[11px] leading-relaxed text-[#C7CEDA]">
        {city.name}, {city.country} — {city.note}
      </p>
      {city.recordedPlaces.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {city.recordedPlaces.map((p) => (
            <span key={p} className="rounded border border-[#2E7CF6]/40 bg-[#0B1226] px-3 py-2 font-mono text-[11px] text-white">
              {p} · <span className="text-[#FFB020]">INTERIOR NOT_CONNECTED</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[11px] text-[#FFB020]">NO_PINS · businesses NONE_RECORDED · skyline CONCEPTUAL ART</p>
      )}
      <p className="font-mono text-[11px] text-[#93A0B8]">
        Recorded opportunities pinned here: {cityOpportunities(city, records)} (UNVERIFIED)
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {CITY_SECTIONS.map((s) => (
          <div key={s.id} className="rounded-lg border border-white/10 bg-[#0B1226] p-3">
            <p className="font-mono text-[11px] text-white">{s.label}
              <span className={s.state === 'NOT_CONNECTED' ? ' text-[#FFB020]' : ' text-[#00B7FF]'}> · {s.state}</span>
            </p>
            <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#93A0B8]">{s.detail}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {beacons.map((b) => (
          <span key={b.beacon} className="rounded-full border border-white/15 px-3 py-2 font-mono text-[10px] text-[#C7CEDA]">
            <span style={{ color: b.colour }}>●</span> {b.label}: {b.count === null ? 'NONE_RECORDED' : b.count}
          </span>
        ))}
      </div>
      <div className="rounded-lg border border-[#8B5CFF]/40 bg-[#0B1226] p-3">
        <p className="font-mono text-[11px] text-[#8B5CFF]">⭐ STAR EARNINGS GUIDANCE — RECORDED COUNTS ONLY</p>
        {guidance.map((g) => (
          <p key={g.id} className="mt-1 font-mono text-[10px] leading-relaxed text-[#C7CEDA]">
            {g.text} <span className="text-[#FFD76A]">Next: {g.next}</span>
          </p>
        ))}
      </div>
      <div className="rounded-lg border border-white/10 bg-[#0B1226] p-3">
        <p className="font-mono text-[11px] text-[#00B7FF]">SCRAPING READINESS · GLOBAL SWITCH {SCRAPE_GLOBAL_STATE}</p>
        {SOURCE_LADDER.map((r) => (
          <p key={r.rung} className="mt-1 font-mono text-[10px] leading-relaxed text-[#C7CEDA]">{r.label} — {r.rule}</p>
        ))}
        {SCRAPE_HARD_GATES.map((g) => (
          <p key={g} className="mt-1 font-mono text-[10px] leading-relaxed text-[#93A0B8]">Gate: {g}</p>
        ))}
      </div>
    </section>
  );
};
