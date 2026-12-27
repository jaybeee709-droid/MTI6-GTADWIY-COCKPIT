/* World cameras panel: every free authorized camera source,
 * honest live/still/blocked words. Search + region filter.
 * Blocked = gate until unblocked, not a failure. */
import { useMemo, useState } from 'react';
import {
  WORLD_CAMERA_REGISTRY, WORLD_CAMERA_RULES, US_CAMERA_COVERAGE, WORLD_CAMERA_COVERAGE, searchWorldCameras, worldCameraCounts,
} from '../../world-camera-registry';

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
