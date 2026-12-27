/* World tile sections panel: all 40 sections, honest states.
 * Simulated ambient is never real live; dated mesh/imagery is
 * never live; trains/boats/planes stay NOT_CONNECTED candidate. */
import { useMemo, useState } from 'react';
import {
  TILE_SECTIONS, SECTION_GROUPS, tileSectionCounts, planTileSections,
  type GraphicsTier,
} from '../../world-tile-sections';

const btn: React.CSSProperties = {
  fontSize: 18, fontWeight: 700, padding: '10px 14px', margin: '4px 6px 4px 0',
  borderRadius: 10, cursor: 'pointer',
};

export function TileSectionsPanel() {
  const [q, setQ] = useState('');
  const [tier, setTier] = useState<GraphicsTier>('HIGH');
  const c = useMemo(() => tileSectionCounts(), []);
  const plan = useMemo(() => planTileSections({
    altitudeM: 60, tier, mode: 'FREE_ROAM', googleLoaded: false, online: true,
  }), [tier]);
  const rows = TILE_SECTIONS.filter((s) =>
    !q || `${s.section} ${s.id} ${s.state} ${s.truth} ${SECTION_GROUPS[s.id]}`
      .toLowerCase().includes(q.toLowerCase()));

  return (
    <section aria-label="World tile sections">
      <h3>🧩 World tile sections — all {c.total}</h3>
      <p>
        <strong>{c.total} sections:</strong>{' '}
        {c.byState.WIRED_LOCAL} wired local · {c.byState.WIRED_FREE} wired free ·{' '}
        {c.byState.BAKED_WHEN_GOOGLE_LOADED} baked when Google mesh loads ·{' '}
        {c.byState.PROCEDURAL_CANDIDATE} procedural simulated ·{' '}
        {c.byState.CANDIDATE_NOT_CONNECTED} candidate not connected.
        Truth: {c.byTruth.SIMULATED_AMBIENT} simulated ambient ·{' '}
        {c.byTruth.BAKED_DATED} baked dated · {c.byTruth.REAL_DATED} real dated ·{' '}
        {c.byTruth.REAL_LIVE_CANDIDATE} real-live candidate (not connected).
        Simulated life is never real live; dated imagery is never live.
      </p>
      <p>
        At street height (60m, Free-Roam, {tier}, no Google mesh):{' '}
        <strong>{plan.active.length} sections on</strong>, {plan.skipped.length} off
        (altitude band, device cap, or baked mesh not loaded).
      </p>
      <div>
        {(['LOW', 'MEDIUM', 'HIGH', 'ULTRA'] as GraphicsTier[]).map((t) => (
          <button key={t} style={btn} onClick={() => setTier(t)}
            aria-pressed={tier === t}>{t}</button>
        ))}
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)}
        placeholder="Search sections…" aria-label="Search tile sections"
        style={{ fontSize: 18, padding: 10, width: '100%', margin: '8px 0' }} />
      <ul>
        {rows.map((s) => (
          <li key={s.id} style={{ marginBottom: 10 }}>
            <strong>{s.section}</strong> — {SECTION_GROUPS[s.id]} · {s.state} ·{' '}
            {s.truth} · visible {s.minAltM}–{s.maxAltM}m · density LOW{' '}
            {s.densityCap.LOW} / HIGH {s.densityCap.HIGH}
            <br />{s.howReal}
            <br /><em>Fallback:</em> {s.fallback} · <em>Source:</em> {s.provider}
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p>No section matches that search.</p>}
    </section>
  );
}
