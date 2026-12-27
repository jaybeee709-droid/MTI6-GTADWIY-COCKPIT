/* Live video straightened panel: satellites + cameras + HLS +
 * embeds + stills in ONE honest count. Key stored is not
 * connected; catalog is UNMEASURED; still is still. */
import { useMemo } from 'react';
import { LIVE_STREAMS } from '../../worlds/WorldGlobe-streams-data';
import { worldCameraCounts } from '../../world-camera-registry';
import { satCounts } from '../../satellite-live-feed-census';
import { LIVE_VIDEO_RULES, SATELLITE_VIDEO_TRUTH, STREAM_CATALOG_VERIFIED_ON } from '../../live-video';
import { OfficialYouTubeEmbed } from '../LiveVideoPlayer';

export function LiveVideoPanel() {
  const cam = useMemo(worldCameraCounts, []);
  const sat = useMemo(satCounts, []);
  const byMedia = Object.entries(cam.byMedia).map(([k, v]) => `${k} ${v}`).join(' · ');
  return (
    <section aria-label="Live video straightened">
      <h3>📺 Live video — straightened</h3>
      <p>
        <strong>Satellites:</strong> {sat.total} providers ({sat.wiredFree} wired free ·{' '}
        {sat.keyStored} key stored not connected · {sat.notConnected} not connected ·{' '}
        {sat.skipPaid} paid skip · {sat.park} park/verify · {sat.dead} dead). {SATELLITE_VIDEO_TRUTH}
      </p>
      <p>
        <strong>Cameras:</strong> {cam.total} free authorized sources ({byMedia}) ·{' '}
        {cam.wiredMapLegs} on map · {cam.candidates} free next to wire ·{' '}
        {cam.linkOut} link-out only · {cam.blocked} blocked (gate until unblocked).
        Authorized HLS plays inline (native or hls.js on Galaxy); stills carry
        timestamp + age; blocked/link-out never play inline.
      </p>
      <p>
        <strong>Official embeds:</strong> {LIVE_STREAMS.length} YouTube place streams,
        verified live + embeddable {STREAM_CATALOG_VERIFIED_ON}, state UNMEASURED until
        the player shows it. Click-to-load, youtube-nocookie, open-at-source always shown.
        Twitch channels same rule: live/offline at last check, with check time.
      </p>
      <p>
        <strong>Fallback:</strong> authorized HLS → official embed → dated still →
        link out → map marker → NO_DATA. Never a fake still, never dated called live.
      </p>
      <p><strong>NASA ISS live video</strong> — official NASA stream, verified 2026-12-26.
        Black = orbital night, blue/grey = signal handover, may show previously-recorded
        views; player state UNMEASURED until playing. Fallback: <a href="https://www.nasa.gov/live/" target="_blank" rel="noreferrer">nasa.gov/live</a> + dated GEO stills above.</p>
      <OfficialYouTubeEmbed videoId="zY-ep8L9KGQ" title="Live video from the International Space Station (NASA)" channel="NASA" />
      <ul>{LIVE_VIDEO_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  );
}
export default LiveVideoPanel;
