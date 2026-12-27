/* Social + landscape live feeds (owner Dec 26 22:26 EST).
 * Facebook / Instagram / Kick / Twitter-X / Twitch / TikTok /
 * YouTube: OFFICIAL embeds only, click-to-load, public posts and
 * public live pages only. No scraping, no restreaming, no private
 * accounts, no login walls bypassed. A platform that does not
 * offer a live embed says LINK_OUT / BLOCKED plainly — blocked
 * is a gate until unblocked, not a failure. Catalog = UNMEASURED
 * until the official player itself shows current state. Daniel
 * can add any public live URL from any country; the builder
 * validates the official host before an embed is ever made. */

export type SocialPlatform =
  | 'facebook' | 'instagram' | 'kick' | 'twitter-x' | 'twitch'
  | 'tiktok' | 'youtube' | 'rumble';
export type EmbedState =
  | 'OFFICIAL_EMBED'        // official player embed exists
  | 'POST_EMBED_ONLY'       // posts/reels embed; live does not
  | 'LINK_OUT_ONLY'         // no official embed; open at source
  | 'BLOCKED_GATE';         // platform gate until unblocked

export interface SocialPlatformRow {
  id: SocialPlatform; name: string; state: EmbedState;
  frameHost: string | null; // CSP frame-src host, null = no embed
  liveNote: string; addHint: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformRow[] = [
  { id: 'facebook', name: 'Facebook Live', state: 'OFFICIAL_EMBED',
    frameHost: 'https://www.facebook.com',
    liveNote: 'Public Page/profile live videos embed with the official video plugin. Private/friends-only never embeds.',
    addHint: 'Paste a public facebook.com/…/videos/… or /watch live link.' },
  { id: 'instagram', name: 'Instagram', state: 'POST_EMBED_ONLY',
    frameHost: 'https://www.instagram.com',
    liveNote: 'Official embed covers public posts/reels. Instagram Live has no official live embed — live opens at source (gate, not failure).',
    addHint: 'Paste a public instagram.com/p/… or /reel/… link; live = link out.' },
  { id: 'kick', name: 'Kick', state: 'OFFICIAL_EMBED',
    frameHost: 'https://player.kick.com',
    liveNote: 'Official Kick player embeds a public channel live.',
    addHint: 'Paste kick.com/<channel>.' },
  { id: 'twitter-x', name: 'Twitter / X', state: 'POST_EMBED_ONLY',
    frameHost: 'https://platform.twitter.com',
    liveNote: 'Official embed covers public posts. X live broadcasts have no general official live embed — live opens at source.',
    addHint: 'Paste a public x.com/<user>/status/<id> post link; live = link out.' },
  { id: 'twitch', name: 'Twitch', state: 'OFFICIAL_EMBED',
    frameHost: 'https://player.twitch.tv',
    liveNote: 'Official Twitch player embeds a public channel live (parent = this site).',
    addHint: 'Paste twitch.tv/<channel>.' },
  { id: 'tiktok', name: 'TikTok', state: 'POST_EMBED_ONLY',
    frameHost: 'https://www.tiktok.com',
    liveNote: 'Official embed covers public videos. TikTok LIVE has no general official live embed — live opens at source.',
    addHint: 'Paste a public tiktok.com/@<user>/video/<id> link; live = link out.' },
  { id: 'youtube', name: 'YouTube Live', state: 'OFFICIAL_EMBED',
    frameHost: 'https://www.youtube-nocookie.com',
    liveNote: 'Official nocookie embed, owner embedding on, click-to-load. 119-stream catalog + NASA ISS already in.',
    addHint: 'Paste a youtube.com/watch?v=… live link.' },
  { id: 'rumble', name: 'Rumble', state: 'OFFICIAL_EMBED',
    frameHost: 'https://rumble.com',
    liveNote: 'Official Rumble embed for public videos/live where the owner allows embedding.',
    addHint: 'Paste a public rumble.com/… link with its embed id.' },
];

export const socialPlatform = (id: SocialPlatform): SocialPlatformRow =>
  SOCIAL_PLATFORMS.find((p) => p.id === id) ?? SOCIAL_PLATFORMS[0];

/** CSP frame-src hosts for every official embed above. */
export const SOCIAL_FRAME_HOSTS: string[] = SOCIAL_PLATFORMS
  .map((p) => p.frameHost).filter((h): h is string => !!h);

export interface SocialEmbed {
  platform: SocialPlatform; embedUrl: string | null;
  pageUrl: string; state: EmbedState; label: string;
}

const ok = (u: URL, hosts: string[]): boolean =>
  u.protocol === 'https:' && hosts.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));

/** Build an official embed from a public URL Daniel pastes.
 *  Returns null embedUrl + LINK_OUT/BLOCKED when the platform
 *  offers no live embed for that link — never a scraped player. */
export function buildSocialEmbed(raw: string, hostname = ''): SocialEmbed | null {
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  const path = u.pathname;
  if (ok(u, ['facebook.com'])) {
    if (!/\/(videos|watch|live)\b/.test(path) && !u.searchParams.get('v'))
      return { platform: 'facebook', embedUrl: null, pageUrl: u.href, state: 'LINK_OUT_ONLY',
        label: 'Facebook — open at source (not a public video/live link)' };
    const href = encodeURIComponent(u.href);
    return { platform: 'facebook', state: 'OFFICIAL_EMBED', pageUrl: u.href,
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${href}&show_text=false&autoplay=false`,
      label: 'Facebook Live — official embed · UNMEASURED until player shows' };
  }
  if (ok(u, ['instagram.com'])) {
    const m = path.match(/^\/(p|reel|tv)\/([\w-]+)/);
    if (m) return { platform: 'instagram', state: 'POST_EMBED_ONLY', pageUrl: u.href,
      embedUrl: `https://www.instagram.com/${m[1]}/${m[2]}/embed`,
      label: 'Instagram post/reel — official embed · not live video' };
    return { platform: 'instagram', embedUrl: null, pageUrl: u.href, state: 'BLOCKED_GATE',
      label: 'Instagram Live — no official live embed, open at source (gate)' };
  }
  if (ok(u, ['kick.com'])) {
    const ch = path.split('/').filter(Boolean)[0] ?? '';
    if (!/^[\w-]{2,40}$/.test(ch)) return null;
    return { platform: 'kick', state: 'OFFICIAL_EMBED', pageUrl: u.href,
      embedUrl: `https://player.kick.com/${ch}?autoplay=false&muted=true`,
      label: `Kick · ${ch} — official player · UNMEASURED until player shows` };
  }
  if (ok(u, ['x.com', 'twitter.com'])) {
    const m = path.match(/\/status\/(\d{5,})/);
    if (m) return { platform: 'twitter-x', state: 'POST_EMBED_ONLY', pageUrl: u.href,
      embedUrl: `https://platform.twitter.com/embed/Tweet.html?id=${m[1]}&theme=dark`,
      label: 'X post — official embed · not live video' };
    return { platform: 'twitter-x', embedUrl: null, pageUrl: u.href, state: 'BLOCKED_GATE',
      label: 'X Live — no official live embed, open at source (gate)' };
  }
  if (ok(u, ['twitch.tv'])) {
    const ch = path.split('/').filter(Boolean)[0] ?? '';
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(ch) || !hostname) return null;
    return { platform: 'twitch', state: 'OFFICIAL_EMBED', pageUrl: u.href,
      embedUrl: `https://player.twitch.tv/?channel=${ch}&parent=${encodeURIComponent(hostname)}&autoplay=false&muted=true`,
      label: `Twitch · ${ch} — official player · UNMEASURED until player shows` };
  }
  if (ok(u, ['tiktok.com'])) {
    const m = path.match(/\/video\/(\d{5,})/);
    if (m) return { platform: 'tiktok', state: 'POST_EMBED_ONLY', pageUrl: u.href,
      embedUrl: `https://www.tiktok.com/embed/v2/${m[1]}`,
      label: 'TikTok video — official embed · not live video' };
    return { platform: 'tiktok', embedUrl: null, pageUrl: u.href, state: 'BLOCKED_GATE',
      label: 'TikTok LIVE — no official live embed, open at source (gate)' };
  }
  if (ok(u, ['youtube.com', 'youtu.be'])) {
    const id = u.searchParams.get('v') ?? path.split('/').filter(Boolean).pop() ?? '';
    if (!/^[\w-]{6,20}$/.test(id)) return null;
    return { platform: 'youtube', state: 'OFFICIAL_EMBED', pageUrl: u.href,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&rel=0`,
      label: 'YouTube Live — official nocookie embed · UNMEASURED until player shows' };
  }
  if (ok(u, ['rumble.com'])) {
    const m = path.match(/\/embed\/([\w-]+)/);
    if (m) return { platform: 'rumble', state: 'OFFICIAL_EMBED', pageUrl: u.href,
      embedUrl: `https://rumble.com/embed/${m[1]}/`,
      label: 'Rumble — official embed · UNMEASURED until player shows' };
    return { platform: 'rumble', embedUrl: null, pageUrl: u.href, state: 'LINK_OUT_ONLY',
      label: 'Rumble — open at source (embed id not in link)' };
  }
  return null;
}

/* World coverage: every region has a slot on every platform.
 * A slot is a place to put a public feed, never a claim a feed
 * is connected. Seeded official channels only where verified;
 * the rest say ADD PUBLIC FEED until Daniel/bots add one. */
export const WORLD_FEED_REGIONS = [
  'North America', 'South America', 'Europe', 'Africa', 'Middle East',
  'Asia', 'Oceania', 'Caribbean', 'Polar / ISS', 'Oceans',
] as const;

export interface SavedSocialFeed {
  id: string; title: string; url: string; region: string; addedAt: number;
}
export const SOCIAL_FEEDS_KEY = 'mti6.social-feeds.v1';
export function loadSocialFeeds(): SavedSocialFeed[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SOCIAL_FEEDS_KEY) ?? '[]') as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter((f): f is SavedSocialFeed =>
      !!f && typeof f === 'object'
      && typeof (f as SavedSocialFeed).url === 'string'
      && buildSocialEmbed((f as SavedSocialFeed).url, 'x') !== null);
  } catch { return []; }
}
export function saveSocialFeeds(feeds: SavedSocialFeed[]): void {
  try { localStorage.setItem(SOCIAL_FEEDS_KEY, JSON.stringify(feeds.slice(0, 200))); } catch { /* device full */ }
}

/* Live photos: dated stills from official sources. A photo is a
 * photo — timestamp/age shown, never called live video. */
export interface LivePhotoSource {
  id: string; name: string; kind: 'NEAR_LIVE_STILL' | 'DATED_PHOTO' | 'WEBCAM_STILL';
  state: string; note: string;
}
export const LIVE_PHOTO_SOURCES: LivePhotoSource[] = [
  { id: 'nasa-apod', name: 'NASA Astronomy Picture of the Day', kind: 'DATED_PHOTO',
    state: 'KEY_STORED — dated probe owed', note: 'One dated space photo a day, NASA key in Netlify.' },
  { id: 'nasa-gibs', name: 'NASA GIBS satellite stills', kind: 'NEAR_LIVE_STILL',
    state: 'PLAN_ONLY — dated tiles', note: 'GEO/weather stills ~10-15 min, dated, never live video.' },
  { id: 'nps-webcams', name: 'NPS park webcams', kind: 'WEBCAM_STILL',
    state: 'KEY_STORED — /webcams leg next', note: 'US national park webcam stills, NPS key in Netlify.' },
  { id: 'windy', name: 'Windy webcams worldwide', kind: 'WEBCAM_STILL',
    state: 'RECORDED_LIVE_DATED 2026-12-18', note: 'Snapshot + age, ~10-min token, credit/link-back.' },
  { id: 'usgs-ashcam', name: 'USGS volcano Ashcam', kind: 'WEBCAM_STILL',
    state: 'CANDIDATE_FREE — keyless', note: 'Public volcano webcam stills.' },
  { id: 'noaa-buoy', name: 'NOAA buoy / GML stills', kind: 'WEBCAM_STILL',
    state: 'CANDIDATE_FREE — keyless', note: 'Ocean/atmosphere camera stills, dated.' },
  { id: 'traffic-stills', name: 'Traffic camera stills (81-source registry)', kind: 'WEBCAM_STILL',
    state: '28 ON MAP — stills', note: 'Agency stills with fetch timestamp; still is still.' },
  { id: 'entry-landscapes', name: 'Entry landscape sections (generated)', kind: 'DATED_PHOTO',
    state: 'SIMULATED — generated moving artwork', note: 'Beautiful generated scenes, labelled SIMULATED, never a real photo/live.' },
];

export const SOCIAL_FEED_RULES = [
  'Official embeds only, click-to-load; nothing third-party loads until Daniel taps.',
  'Public live/posts only — private, friends-only, login-walled = never embedded, never scraped.',
  'No restreaming/download; open-at-source always beside the player.',
  'Platform with no live embed = LINK_OUT/BLOCKED gate, said plainly, fallback is the source link.',
  'Catalog/saved feed = UNMEASURED until the official player shows current state.',
  'Live photos are dated stills with timestamp/age, never live video.',
] as const;

export function socialFeedCounts(): { platforms: number; embed: number; postOnly: number; regions: number; photoSources: number } {
  return {
    platforms: SOCIAL_PLATFORMS.length,
    embed: SOCIAL_PLATFORMS.filter((p) => p.state === 'OFFICIAL_EMBED').length,
    postOnly: SOCIAL_PLATFORMS.filter((p) => p.state === 'POST_EMBED_ONLY').length,
    regions: WORLD_FEED_REGIONS.length,
    photoSources: LIVE_PHOTO_SOURCES.length,
  };
}
