/* Live video straightened (owner Dec 26 21:21 EST).
 * ONE taxonomy for satellites, cameras, HLS, embeds, stills.
 * Two axes, never one word: WHAT it is x HOW FRESH it is.
 * LIVE is reserved: video actually playing, or a check <=60s old.
 * A catalog entry is UNMEASURED. A still is a still. Satellite
 * imagery is dated/near-live stills, never live video. Blocked
 * is a gate: fallback never routes around rights/scraping. */

export type MediaKind =
  | 'LIVE_VIDEO' | 'STILL' | 'DATED_IMAGERY' | 'PHOTO'
  | 'LINK_OUT' | 'SIMULATED' | 'NONE';
export type Freshness =
  | 'LIVE_PLAYING' | 'LIVE_AT_CHECK' | 'NEAR_LIVE_STILL' | 'DATED'
  | 'STALE' | 'OFFLINE_AT_CHECK' | 'UNMEASURED' | 'NO_DATA'
  | 'NOT_CONNECTED' | 'BLOCKED' | 'NO_FEED';

export interface FeedStamp {
  media: MediaKind; freshness: Freshness;
  /** epoch ms of frame/check; null = unknown, never invented */
  at: number | null;
  source: string; attribution: string;
  verifiedOn?: string; // catalog verification date (ISO day)
}

export const LIVE_CHECK_MAX_MS = 60_000;
export const NEAR_LIVE_STILL_MAX_MS = 20 * 60_000;

export function ageWords(at: number | null, now = Date.now()): string {
  if (at === null || !Number.isFinite(at)) return 'age unknown';
  const ms = Math.max(0, now - at);
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s old`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min old`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h old`;
  return `${Math.floor(h / 24)}d old`;
}

export const stampWords = (at: number | null): string =>
  at === null ? 'time unknown' : new Date(at).toLocaleString();

/** Classify from evidence only. playing=true is the only route
 *  to LIVE_PLAYING; a fresh check is LIVE_AT_CHECK with its time;
 *  stills age into STALE; no evidence stays UNMEASURED. */
export function classifyLive(input: {
  media: MediaKind; playing?: boolean; checkedLive?: boolean | null;
  at?: number | null; blocked?: boolean; connected?: boolean;
  now?: number;
}): Freshness {
  const now = input.now ?? Date.now();
  if (input.blocked) return 'BLOCKED';
  if (input.media === 'NONE') return 'NO_FEED';
  if (input.connected === false) return 'NOT_CONNECTED';
  if (input.playing && input.media === 'LIVE_VIDEO') return 'LIVE_PLAYING';
  const at = input.at ?? null;
  if (input.checkedLive === false) return 'OFFLINE_AT_CHECK';
  if (input.checkedLive === true && at !== null && now - at <= LIVE_CHECK_MAX_MS)
    return 'LIVE_AT_CHECK';
  if (input.media === 'STILL' || input.media === 'PHOTO') {
    if (at === null) return 'UNMEASURED';
    return now - at <= NEAR_LIVE_STILL_MAX_MS ? 'NEAR_LIVE_STILL' : 'STALE';
  }
  if (input.media === 'DATED_IMAGERY') return at === null ? 'UNMEASURED' : 'DATED';
  return 'UNMEASURED';
}

const FRESH_WORDS: Record<Freshness, string> = {
  LIVE_PLAYING: 'LIVE VIDEO — playing now',
  LIVE_AT_CHECK: 'LIVE at last check',
  NEAR_LIVE_STILL: 'NEAR-LIVE STILL — not video',
  DATED: 'DATED — not live',
  STALE: 'STALE — not live',
  OFFLINE_AT_CHECK: 'OFFLINE at last check',
  UNMEASURED: 'UNMEASURED — player/source shows current state',
  NO_DATA: 'NO DATA',
  NOT_CONNECTED: 'NOT CONNECTED',
  BLOCKED: 'BLOCKED — gate until unblocked',
  NO_FEED: 'NO FEED',
};

export function liveLabel(f: FeedStamp, now = Date.now()): string {
  const base = FRESH_WORDS[f.freshness];
  const when = f.at !== null
    ? ` · ${stampWords(f.at)} · ${ageWords(f.at, now)}`
    : f.verifiedOn ? ` · verified ${f.verifiedOn}` : '';
  return `${base}${when} · ${f.source}`;
}

/** Fallback chain, rights first: authorized HLS -> official embed
 *  -> dated still -> link out -> marker/unavailable. A blocked or
 *  link-out-only source NEVER falls through to inline playback. */
export type PlaybackLeg = 'HLS' | 'EMBED' | 'STILL' | 'LINK_OUT' | 'MARKER' | 'UNAVAILABLE';
export function planPlayback(input: {
  blocked?: boolean; linkOutOnly?: boolean;
  hlsUrl?: string | null; embedId?: string | null;
  stillUrl?: string | null; pageUrl?: string | null;
}): PlaybackLeg[] {
  if (input.blocked) return ['MARKER', 'UNAVAILABLE'];
  if (input.linkOutOnly) return input.pageUrl ? ['LINK_OUT', 'MARKER'] : ['MARKER', 'UNAVAILABLE'];
  const legs: PlaybackLeg[] = [];
  if (input.hlsUrl) legs.push('HLS');
  if (input.embedId) legs.push('EMBED');
  if (input.stillUrl) legs.push('STILL');
  if (input.pageUrl) legs.push('LINK_OUT');
  legs.push('MARKER');
  return legs;
}

/* Official embeds only, privacy first: nocookie host, rel=0,
 * click-to-load (nothing third-party loads until Daniel taps),
 * open-at-source always beside the player. */
export const STREAM_CATALOG_VERIFIED_ON = '2026-11-25';
export const youtubeEmbedUrl = (videoId: string): string | null =>
  /^[\w-]{6,20}$/.test(videoId)
    ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&mute=1&rel=0`
    : null;
export const youtubeWatchUrl = (videoId: string): string =>
  `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
export function twitchEmbedUrl(channel: string, hostname: string): string | null {
  if (!/^[a-zA-Z0-9_]{3,30}$/.test(channel) || !hostname) return null;
  return `https://player.twitch.tv/?channel=${channel}&parent=${encodeURIComponent(hostname)}&autoplay=true&muted=true`;
}
export const EMBED_ALLOW = 'autoplay; encrypted-media; picture-in-picture';
export const EMBED_REFERRER_POLICY = 'strict-origin-when-cross-origin';

/** HLS playback: native where the browser supports it (Safari),
 *  hls.js (MSE) elsewhere (Galaxy Chrome). Loaded only on tap.
 *  Returns a cleanup fn. onState reports playing/error honestly. */
export async function attachHls(
  video: HTMLVideoElement, url: string,
  onState: (s: 'playing' | 'paused' | 'error') => void,
): Promise<() => void> {
  const onPlaying = () => onState('playing');
  const onPause = () => onState('paused');
  const onError = () => onState('error');
  video.addEventListener('playing', onPlaying);
  video.addEventListener('pause', onPause);
  video.addEventListener('error', onError);
  let destroy: (() => void) | null = null;
  try {
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
    } else {
      const { default: Hls } = await import('hls.js');
      if (!Hls.isSupported()) { onState('error'); }
      else {
        const hls = new Hls({ enableWorker: true });
        hls.on(Hls.Events.ERROR, (_e, data) => { if (data.fatal) onState('error'); });
        hls.loadSource(url);
        hls.attachMedia(video);
        destroy = () => hls.destroy();
      }
    }
    await video.play().catch(() => { /* controls remain; label stays not-playing */ });
  } catch { onState('error'); }
  return () => {
    video.removeEventListener('playing', onPlaying);
    video.removeEventListener('pause', onPause);
    video.removeEventListener('error', onError);
    destroy?.();
    video.removeAttribute('src');
    video.load();
  };
}

/* Satellite truth in one place: no live satellite video of a
 * place exists in MTI6. GEO = near-live stills ~10-15 min;
 * optical/SAR = dated scenes; live = tracking/cameras/radar. */
export const SATELLITE_VIDEO_TRUTH =
  'No live satellite video: GEO weather stills every ~10-15 min (dated), ' +
  'optical/SAR dated scenes, live only tracking, planes/ships, cameras and radar.';

export const LIVE_VIDEO_RULES = [
  'LIVE only while video is actually playing, or a check <=60s old with its time shown.',
  'Catalog stream = UNMEASURED + verified date until the player shows current state.',
  'Still/snapshot/clip = STILL with timestamp + age, never live video. Old still = STALE.',
  'Satellite imagery = dated/near-live stills, never live video; frame date shown or age unknown.',
  'Authorized only: official HLS, official embeds (nocookie, click-to-load), agency stills.',
  'Fallback: HLS -> embed -> dated still -> link out -> marker -> NO_DATA. Blocked/link-out never inline.',
  'Source + attribution + timestamp/age with every frame. No source = GAP, never invented.',
] as const;
