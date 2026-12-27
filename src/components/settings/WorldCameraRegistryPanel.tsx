/* World cameras panel: every free authorized camera source,
 * honest live/still/blocked words. Search + region filter.
 * Blocked = gate until unblocked, not a failure. */
import { useMemo, useState } from 'react';
import {
  WORLD_CAMERA_REGISTRY, WORLD_CAMERA_RULES, searchWorldCameras, worldCameraCounts,
} from '../../world-camera-registry';

const stateWord = (s: string) =>
  s === 'WIRED_MAP' ? 'ON MAP — STILLS'
  : s === 'WIRED_GATEWAY' ? 'WIRED — GATEWAY'
  : s === 'RECORDED_LIVE_DATED' ? 'TESTED LIVE (DATED)'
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
        {counts.candidates} free next · {counts.linkOut} link-out ·{' '}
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
      <ul>{WORLD_CAMERA_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  );
}
export default WorldCameraRegistryPanel;
