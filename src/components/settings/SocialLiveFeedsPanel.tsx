/* Social + landscape live feeds panel (owner Dec 26): Facebook,
 * Instagram, Kick, Twitter/X, Twitch, TikTok, YouTube, Rumble —
 * official embeds, click-to-load, public only. Daniel adds any
 * public live link from any country; builder validates host.
 * Live photos = dated stills. UNMEASURED until player shows. */
import React, { useMemo, useState } from 'react';
import {
  LIVE_PHOTO_SOURCES, SOCIAL_FEED_RULES, SOCIAL_PLATFORMS, WORLD_FEED_REGIONS,
  buildSocialEmbed, loadSocialFeeds, saveSocialFeeds, socialFeedCounts,
  type SavedSocialFeed, type SocialEmbed,
} from '../../social-live-feeds';
import { EMBED_ALLOW, EMBED_REFERRER_POLICY } from '../../live-video';
import { LandscapePrefsPanel } from '../LandscapeTiles';

const btn: React.CSSProperties = {
  minHeight: 56, padding: '10px 16px', borderRadius: 14, fontSize: 16, fontWeight: 800,
  border: '2px solid #00B7FF', background: 'rgba(0,183,255,.12)', color: '#fff', cursor: 'pointer',
};
const inp: React.CSSProperties = {
  minHeight: 56, fontSize: 16, borderRadius: 14, padding: '0 14px', flex: 1, minWidth: 220,
  border: '2px solid #00B7FF', background: '#101010', color: '#fff',
};

export const OfficialSocialEmbed: React.FC<{ embed: SocialEmbed; title: string }> = ({ embed, title }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <p style={{ fontSize: 14, margin: 0 }}>{embed.label}</p>
      {embed.embedUrl && loaded ? (
        <iframe title={title} src={embed.embedUrl} loading="lazy"
          referrerPolicy={EMBED_REFERRER_POLICY as React.HTMLAttributeReferrerPolicy}
          style={{ width: '100%', aspectRatio: '16/9', border: 0, borderRadius: 14, background: '#000' }}
          allow={EMBED_ALLOW} allowFullScreen />
      ) : embed.embedUrl ? (
        <button type="button" style={btn} onClick={() => setLoaded(true)}>
          ▶ Load official player — {title}
        </button>
      ) : (
        <p style={{ fontSize: 14, margin: 0 }}>
          {embed.state === 'BLOCKED_GATE' ? 'BLOCKED — platform gate until unblocked. ' : 'LINK OUT only. '}
          <a href={embed.pageUrl} target="_blank" rel="noreferrer">Open at source</a>
        </p>
      )}
      {embed.embedUrl && (
        <p style={{ fontSize: 13, margin: 0 }}>
          If the player shows offline, the stream ended.{' '}
          <a href={embed.pageUrl} target="_blank" rel="noreferrer">Open at source</a>
        </p>
      )}
    </div>
  );
};

export const SocialLiveFeedsPanel: React.FC = () => {
  const counts = socialFeedCounts();
  const [feeds, setFeeds] = useState<SavedSocialFeed[]>(loadSocialFeeds);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [region, setRegion] = useState<string>(WORLD_FEED_REGIONS[0]);
  const [msg, setMsg] = useState('');
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const preview = useMemo(() => (url.trim() ? buildSocialEmbed(url, host) : null), [url, host]);

  const add = () => {
    const embed = buildSocialEmbed(url, host);
    if (!embed) { setMsg('Not an official public link for FB/IG/Kick/X/Twitch/TikTok/YouTube/Rumble — nothing added.'); return; }
    const feed: SavedSocialFeed = {
      id: `${Date.now()}`, title: title.trim() || embed.label, url: url.trim(),
      region, addedAt: Date.now(),
    };
    const next = [feed, ...feeds];
    setFeeds(next); saveSocialFeeds(next); setUrl(''); setTitle('');
    setMsg(`Added: ${feed.title} (${region}) — UNMEASURED until player shows.`);
  };
  const remove = (id: string) => {
    const next = feeds.filter((f) => f.id !== id);
    setFeeds(next); saveSocialFeeds(next);
  };

  return (
    <section aria-label="Social and landscape live feeds" style={{ display: 'grid', gap: 12 }}>
      <strong style={{ fontSize: 20 }}>📡 Social + landscape live feeds — world</strong>
      <p style={{ fontSize: 15, margin: 0 }}>
        {counts.platforms} platforms ({counts.embed} official live embeds, {counts.postOnly} post-embed-only,
        live = link-out gate) · {counts.regions} world regions · {counts.photoSources} live-photo sources.
        Public official embeds only, click-to-load. Every country: add its public live link below —
        a slot is never claimed connected until the player shows.
      </p>
      <div style={{ display: 'grid', gap: 8 }}>
        {SOCIAL_PLATFORMS.map((p) => (
          <div key={p.id} style={{ border: '1px solid rgba(255,255,255,.2)', borderRadius: 14, padding: 12 }}>
            <strong style={{ fontSize: 17 }}>{p.name}</strong>{' '}
            <span style={{ fontSize: 13, fontWeight: 800 }}>
              {p.state === 'OFFICIAL_EMBED' ? 'OFFICIAL LIVE EMBED'
                : p.state === 'POST_EMBED_ONLY' ? 'POST EMBED · LIVE = LINK-OUT GATE' : p.state}
            </span>
            <p style={{ fontSize: 14, margin: '4px 0' }}>{p.liveNote}</p>
            <p style={{ fontSize: 13, margin: 0, opacity: .85 }}>{p.addHint}</p>
          </div>
        ))}
      </div>

      <strong style={{ fontSize: 18 }}>➕ Add a public live feed — any country</strong>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <input aria-label="Public live feed URL" style={inp} value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="facebook.com/…/videos/… · kick.com/channel · twitch.tv/channel · x.com/…/status/…" />
        <input aria-label="Feed title" style={{ ...inp, flex: '0 1 220px' }} value={title}
          onChange={(e) => setTitle(e.target.value)} placeholder="Title / city / country" />
        <select aria-label="World region" value={region} onChange={(e) => setRegion(e.target.value)}
          style={{ ...inp, flex: '0 1 200px' }}>
          {WORLD_FEED_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <button type="button" style={btn} onClick={add}>ADD FEED</button>
      </div>
      {url.trim() && (
        <p role="status" style={{ fontSize: 14, margin: 0 }}>
          {preview ? `✓ ${preview.label}` : '✗ Not an official public link — will not embed or scrape.'}
        </p>
      )}
      {msg && <p role="status" style={{ fontSize: 14, margin: 0 }}>{msg}</p>}

      <strong style={{ fontSize: 18 }}>🌍 Saved world feeds ({feeds.length})</strong>
      {feeds.length === 0
        ? <p style={{ fontSize: 14, margin: 0 }}>NO_DATA — no saved social feeds yet. YouTube 119-stream catalog + NASA ISS + 81 camera sources are already in their panels.</p>
        : feeds.map((f) => {
          const embed = buildSocialEmbed(f.url, host);
          return (
            <div key={f.id} style={{ border: '1px solid rgba(255,255,255,.2)', borderRadius: 14, padding: 12, display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 16 }}>{f.title}</strong>
                <span style={{ fontSize: 13 }}>{f.region}</span>
                <button type="button" style={{ ...btn, minHeight: 48, marginLeft: 'auto' }}
                  onClick={() => remove(f.id)}>Remove</button>
              </div>
              {embed
                ? <OfficialSocialEmbed embed={embed} title={f.title} />
                : <p style={{ fontSize: 14, margin: 0 }}>NOT_CONNECTED — link no longer validates. <a href={f.url} target="_blank" rel="noreferrer">Open at source</a></p>}
            </div>
          );
        })}

      <strong style={{ fontSize: 18 }}>📸 Live photos — dated stills, never live video</strong>
      <div style={{ display: 'grid', gap: 8 }}>
        {LIVE_PHOTO_SOURCES.map((s) => (
          <div key={s.id} style={{ border: '1px solid rgba(255,255,255,.2)', borderRadius: 14, padding: 12 }}>
            <strong style={{ fontSize: 16 }}>{s.name}</strong>{' '}
            <span style={{ fontSize: 13, fontWeight: 800 }}>{s.kind} · {s.state}</span>
            <p style={{ fontSize: 14, margin: '4px 0 0' }}>{s.note}</p>
          </div>
        ))}
      </div>

      <LandscapePrefsPanel />
      <ul style={{ fontSize: 13, margin: 0, paddingLeft: 18 }}>
        {SOCIAL_FEED_RULES.map((r) => <li key={r}>{r}</li>)}
      </ul>
    </section>
  );
};
