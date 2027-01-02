/* Shared live-video player (owner Dec 26): click-to-load official
 * embeds + authorized HLS, canonical labels from live-video.ts.
 * Nothing third-party loads until Daniel taps. LIVE only while
 * actually playing; embed catalog state stays UNMEASURED. */
import { useEffect, useRef, useState } from 'react';
import {
  attachHls, classifyLive, liveLabel, youtubeEmbedUrl, youtubeWatchUrl,
  EMBED_ALLOW, EMBED_REFERRER_POLICY, STREAM_CATALOG_VERIFIED_ON,
} from '../live-video';

const btn: React.CSSProperties = {
  minHeight: 56, borderRadius: 14, padding: '12px 16px', fontSize: 17,
  fontWeight: 800, border: '1px solid #00B7FF', background: 'rgba(0,183,255,.12)',
  color: '#fff', cursor: 'pointer', width: '100%',
};

export function OfficialYouTubeEmbed({ videoId, title, channel }: {
  videoId: string; title: string; channel?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const src = youtubeEmbedUrl(videoId);
  const label = liveLabel({
    media: 'LIVE_VIDEO', freshness: 'UNMEASURED', at: null,
    source: channel ? `YouTube · ${channel}` : 'YouTube',
    attribution: channel ?? 'channel owner',
    verifiedOn: STREAM_CATALOG_VERIFIED_ON,
  });
  if (!src) return <p>NOT_CONNECTED — bad stream id. <a href={youtubeWatchUrl(videoId)} target="_blank" rel="noreferrer">Open on YouTube</a></p>;
  return (
    <div>
      <p style={{ fontSize: 14, margin: '4px 0' }}>{label}</p>
      {loaded ? (
        <iframe title={title} src={src} loading="lazy"
          referrerPolicy={EMBED_REFERRER_POLICY as React.HTMLAttributeReferrerPolicy}
          style={{ width: '100%', aspectRatio: '16/9', border: 0, borderRadius: 14, background: '#000' }}
          allow={EMBED_ALLOW} allowFullScreen />
      ) : (
        <button type="button" style={btn} onClick={() => setLoaded(true)}>
          ▶ Load YouTube player (Google) — {title}
        </button>
      )}
      <p style={{ fontSize: 14, margin: '4px 0' }}>
        If the player shows offline, the stream ended.{' '}
        <a href={youtubeWatchUrl(videoId)} target="_blank" rel="noreferrer">Open on YouTube</a>
      </p>
    </div>
  );
}

export function AuthorizedHlsPlayer({ url, title, source, stillUrl }: {
  url: string; title: string; source: string; stillUrl?: string | null;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'error'>('idle');
  const [stamp, setStamp] = useState<number | null>(null);
  useEffect(() => {
    if (state !== 'playing' && state !== 'paused') return;
    // attach once on first tap (idle -> paused kick below)
  }, [state]);
  const start = async () => {
    if (!ref.current || state === 'playing') return;
    setState('paused');
    const cleanup = await attachHls(ref.current, url, (s) => {
      setState(s);
      if (s === 'playing') setStamp(Date.now());
    });
    (ref as { cleanup?: () => void }).cleanup = cleanup;
  };
  useEffect(() => () => { (ref as { cleanup?: () => void }).cleanup?.(); }, []);
  const freshness = state === 'error' ? 'NOT_CONNECTED' as const
    : classifyLive({ media: 'LIVE_VIDEO', playing: state === 'playing', at: stamp });
  return (
    <div>
      <p style={{ fontSize: 14, margin: '4px 0' }}>
        {liveLabel({ media: 'LIVE_VIDEO', freshness, at: stamp, source, attribution: source })}
      </p>
      <video ref={ref} title={title} playsInline muted controls={state !== 'idle'}
        style={{ width: '100%', aspectRatio: '16/9', borderRadius: 14, background: '#000', display: state === 'idle' ? 'none' : 'block' }} />
      {state === 'idle' && (
        <button type="button" style={btn} onClick={() => void start()}>▶ Play authorized HLS — {title}</button>
      )}
      {state === 'error' && stillUrl && (
        <img decoding="async" src={stillUrl} alt={`${title} still (stream unavailable)`}
          style={{ width: '100%', borderRadius: 14 }} />
      )}
      {state === 'error' && (
        <p style={{ fontSize: 14 }}>Stream NOT_CONNECTED right now{stillUrl ? ' — dated still above, not live video' : ''}.</p>
      )}
    </div>
  );
}
