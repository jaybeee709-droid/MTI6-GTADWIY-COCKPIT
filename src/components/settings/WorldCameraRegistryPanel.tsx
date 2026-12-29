/* World cameras panel: every free authorized camera source,
 * honest live/still/blocked words. Search + region filter.
 * Blocked = gate until unblocked, not a failure. */
import { useMemo, useState } from 'react';
import {
  WORLD_CAMERA_REGISTRY, WORLD_CAMERA_RULES, US_CAMERA_COVERAGE, WORLD_CAMERA_COVERAGE, searchWorldCameras, worldCameraCounts,
} from '../../world-camera-registry';
import { WORLD_CAM_ROWS, WORLD_CAM_REGION_NAMES, worldCamCounts, worldCamPickerId } from '../../research2928-worldcams';

const stateWord = (s: string) =>
  s === 'WIRED_MAP' ? 'ON MAP'
  : s === 'WIRED_GATEWAY' ? 'WIRED — GATEWAY'
  : s === 'RECORDED_LIVE_DATED' ? 'SNAPSHOT TESTED (DATED)'
  : s === 'CONNECTION_TESTED_DATED' ? 'TESTED 2026-12-27 — STILLS, NOT LIVE'
  : s === 'KEY_STORED_NOT_TESTED' ? 'KEY STORED — NOT TESTED'
  : s === 'CANDIDATE_FREE' ? 'FREE — NEXT TO WIRE'
  : s === 'LINK_OUT' ? 'LINK OUT ONLY'
  : s === 'EMPTY_UPSTREAM' ? 'EMPTY UPSTREAM'
  : 'BLOCKED — GATE';

export function WorldCameraRegistryPanel() {
  const [q, setQ] = useState('');
  const counts = useMemo(worldCameraCounts, []);
  const rows = useMemo(() => searchWorldCameras(q), [q]);
  return (
    <section aria-label="World camera registry">
      <h3>📹 World cameras — free + authorized</h3>
      <p>
        {counts.total} sources · {counts.wiredMapLegs} on map ·{' '}
        {counts.connectionTestedDated} tested 2026-12-27 (dated stills, {counts.locationOnly} location-only) · {counts.candidates} free next · {counts.linkOut} link-out ·{' '}
        {counts.blocked} blocked (gate until unblocked, not bad).
        Still is still — never called live video.
      </p>
      <input
        aria-label="Search camera sources" value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search country, region, blocked…"
        style={{ minHeight: 56, width: '100%', fontSize: 18 }}
      />
      <ul>
        {rows.map((c) => (
          <li key={c.id}>
            <strong>{c.label}</strong> — {c.country} · {c.media} · {stateWord(c.state)}
            <br />{c.consumer} · {c.refresh} · {c.licence}
            <br />Credit: {c.attribution}. {c.note}{' '}
            <a href={c.docsUrl} target="_blank" rel="noreferrer">Source</a>
          </li>
        ))}
      </ul>
      <h4>Whole-world traffic cameras (owner Dec 29)</h4>
      <p>
        {worldCamCounts().total} country rows ({worldCamCounts().spine} spine + {worldCamCounts().supplemental} supplemental):
        {' '}{Object.entries(worldCamCounts().byClass).map(([k, v]) => `${k} ${v}`).join(', ')}.
        Whole-world is NOT done: {worldCamCounts().gapCountries.length} NO_DATA gap countries named below, faded keyed/agreement rows inert until owner tap.
        Picker id worldcam:&lt;country&gt; attaches at country level in country-state-town picker; map pins carry class/label/licence, image only for NEAR-LIVE stills.
      </p>
      <ul>
        {Object.entries(worldCamCounts().byRegion).map(([r, g]) => (
          <li key={r}><strong>{WORLD_CAM_REGION_NAMES[r as keyof typeof WORLD_CAM_REGION_NAMES]}</strong> {g.total}:
            {' '}{Object.entries(g.byClass).map(([k, v]) => `${k} ${v}`).join(', ')}</li>
        ))}
      </ul>
      <ul>
        {WORLD_CAM_ROWS.filter((r) => r.cls !== 'NO_DATA_GAP').map((r) => (
          <li key={r.country} style={r.cls === 'KEYED_OR_AGREEMENT_FADED' ? { opacity: 0.65 } : undefined}>
            <strong>{r.country}</strong> [{worldCamPickerId(r.country)}] {r.cls} · {r.label} · {r.provider} · {r.licence}
            {r.action ? ` · ${r.action}` : ''} — {r.note}
            {r.url !== 'UNKNOWN' ? <> <a href={r.url} target="_blank" rel="noreferrer">Official</a></> : null}
          </li>
        ))}
      </ul>
      <p>NO_DATA gap countries ({worldCamCounts().gapCountries.length}): {worldCamCounts().gapCountries.join(', ')}.</p>
      <h4>Every US state accounted for</h4>
      <p>{Object.entries(US_CAMERA_COVERAGE).map(([k,v])=>`${k}: ${v}`).join(' · ')}</p>
      <h4>World coverage</h4>
      <ul>{Object.entries(WORLD_CAMERA_COVERAGE).map(([k,v])=><li key={k}><strong>{k}</strong> — {v}</li>)}</ul>
      <p>YouTube: YES — official embeds only, click-to-load, owner embedding on, UNMEASURED until player shows. Private/enforcement cameras excluded.</p>
      <ul>{WORLD_CAMERA_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  );
}
export default WorldCameraRegistryPanel;
