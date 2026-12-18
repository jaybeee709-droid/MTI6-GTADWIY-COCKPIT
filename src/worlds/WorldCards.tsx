/* MTI6 landmark/feed cards (lane 10 staged, landed do-all2 lane 1) — LandmarkCard + LiveFeedCard.
 * Wired via NycFreeRoamPanel in GtadwiyWorld roam stage. Main FROZEN,
 * PR #1 HOLD, execution DISABLED.
 * Rules: real photos only with credit always visible; GAP = no
 * image ever; BLOCKED / link-out = zero media requests (no img,
 * no video, no fetch — this file contains no fetch at all);
 * STALE downgrade hides the frame, never frozen-frame-as-live.
 * Daniel: >=56px targets, >=20px headings, credits >=14px,
 * icon+word badges (never color alone), read-to-me, no red. */
import React, { useEffect, useState } from 'react';
import { REAL_PHOTO_PACK, type RealPhoto } from '../real-photo-pack';
import {
  classifyFeedFreshness,
  type LandmarkEntry, type PublicFeedEntry,
} from '../world-landmarks-feeds';

/* ---- shared Daniel-first primitives (panel imports these too) ---- */
export const bigBtn = (on = false, star = false): React.CSSProperties => ({
  minHeight: 56, minWidth: 56, padding: '12px 16px', borderRadius: 12,
  cursor: 'pointer', fontSize: 18, fontWeight: 700, textAlign: 'center',
  border: `2px solid ${star ? '#8b5cf6' : on ? '#1e9bff' : 'rgba(192,192,192,.55)'}`,
  background: star ? 'rgba(139,92,246,.28)' : on ? 'rgba(30,155,255,.22)' : 'transparent',
  color: '#fff',
});
export const cardBox: React.CSSProperties = {
  border: '1px solid rgba(192,192,192,.4)', borderRadius: 14,
  padding: 16, display: 'grid', gap: 12, fontSize: 17, lineHeight: 1.45,
};
export const creditStyle: React.CSSProperties = { fontSize: 14, color: '#d7d7d7' };
export const speak = (text: string): boolean => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
  return true;
};
export const stopSpeaking = (): void => {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
};
export const ReadBtn: React.FC<{ text: string; label?: string }> = ({ text, label }) => {
  const ok = typeof window !== 'undefined' && 'speechSynthesis' in window;
  return (
    <button type="button" style={bigBtn()} disabled={!ok}
      onClick={() => speak(text)}>
      {ok ? `▶ ${label ?? 'READ THIS TO ME'}` : 'Read-to-me not available on this device'}
    </button>
  );
};

/** Credit block: verbatim attribution + license + source link.
 *  A photo without attribution/sourceUrl must never reach here —
 *  callers refuse it (see verifiedPhoto). */
export const PhotoCredit: React.FC<{ photo: RealPhoto }> = ({ photo }) => (
  <p style={creditStyle}>
    REAL PHOTO · {photo.attribution} ·{' '}
    {photo.licenseUrl
      ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer" style={{ color: '#9fd4ff' }}>{photo.license}</a>
      : photo.license}{' · '}
    <a href={photo.sourceUrl} target="_blank" rel="noreferrer" style={{ color: '#9fd4ff' }}>SOURCE</a>
  </p>
);

/** Join + verify: missing id or empty credit = null (GAP card). */
export const verifiedPhoto = (id: string): RealPhoto | null => {
  const p = REAL_PHOTO_PACK.find((x) => x.id === id);
  return p && p.attribution.trim() && p.sourceUrl.trim() && p.imageUrl.trim() ? p : null;
};

/* ---------------- Landmark card ---------------- */
export const LandmarkCard: React.FC<{
  entry: LandmarkEntry;
  hasFeed?: boolean;
  onGo?: (e: LandmarkEntry) => void;
  onSpawnTeam?: (e: LandmarkEntry) => void;
  onWatchFeed?: (e: LandmarkEntry) => void;
}> = ({ entry, hasFeed = false, onGo, onSpawnTeam, onWatchFeed }) => {
  const photos = entry.photoIds.map(verifiedPhoto).filter((p): p is RealPhoto => !!p);
  const photo = photos[0] ?? null;
  const coordsKnown = !!photo && photo.lat !== null && photo.lng !== null;
  const readText = photo
    ? `${entry.label}. ${entry.kind} in ${entry.area}, ${entry.country}. ` +
      `Real photo: ${photo.attribution}, ${photo.license}. ` +
      `${hasFeed ? 'Live feed available.' : 'No live feed here.'} ` +
      'Buttons: Go here. Spawn team here. Read to me.'
    : `${entry.label}. ${entry.kind} in ${entry.area}, ${entry.country}. ` +
      'Photo not verified yet — no picture shown rather than a fake one.';
  return (
    <article style={cardBox} aria-label={entry.label}>
      {photo ? (
        <>
          <img src={photo.imageUrl} alt={`${photo.title}, ${photo.area}`}
            loading="lazy" decoding="async"
            style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 10 }} />
          <PhotoCredit photo={photo} />
        </>
      ) : (
        <div style={{ ...cardBox, borderStyle: 'dashed', textAlign: 'center' }}>
          <strong style={{ fontSize: 20 }}>No real photo here yet</strong>
          <span>Photo not verified yet — no picture shown rather than a fake one.</span>
        </div>
      )}
      <h3 style={{ fontSize: 26, margin: 0 }}>{entry.label}</h3>
      <p style={{ margin: 0 }}>{entry.kind} · {entry.area} · {entry.country} · {entry.coverage}</p>
      <p style={{ margin: 0 }}>
        {coordsKnown ? 'Location recorded.' : 'Exact spot UNKNOWN — not guessed.'} {entry.note}
      </p>
      <button type="button" style={bigBtn()} disabled={!coordsKnown || !onGo}
        onClick={() => onGo?.(entry)}>
        ● GO HERE{coordsKnown ? '' : ' — spot unknown'}
      </button>
      <button type="button" style={bigBtn(false, true)} disabled={!coordsKnown || !onSpawnTeam}
        onClick={() => onSpawnTeam?.(entry)}>
        ★ SPAWN TEAM HERE (STAR + 5){coordsKnown ? '' : ' — spot unknown'}
      </button>
      <button type="button" style={bigBtn()} disabled={!onWatchFeed}
        onClick={() => onWatchFeed?.(entry)}>
        {hasFeed ? '● WATCH LIVE FEED' : '✕ NO LIVE FEED HERE'}
      </button>
      <ReadBtn text={readText} />
    </article>
  );
};

/* ---------------- Live-feed card ---------------- */
export type FeedCardState =
  | 'BLOCKED' | 'LINK_OUT' | 'NO_FEED' | 'UNMEASURED' | 'LIVE' | 'SNAPSHOT' | 'STALE';
export interface FeedFrame {
  mediaUrl: string;
  /** Source publish/update time (age math uses this, not fetch). */
  sourceUpdatedAtMs: number;
  fetchedAtMs: number;
  /** True only while a stream is actually playing, time advancing. */
  playing?: boolean;
}

/** Pure truth resolver — integrator unit-tests this with a fake
 *  clock. Fail-closed order: BLOCKED and LINK_OUT win over any
 *  frame (mediaUrl is ignored, never rendered/requested).
 *  STALE when age > 2x refresh; recovery needs a fresh frame
 *  with a newer sourceUpdatedAtMs (caller replaces the frame). */
export function resolveFeedCardState(
  entry: PublicFeedEntry | null,
  frame: FeedFrame | null,
  nowMs: number,
  opts: { linkOut?: boolean; refreshSec?: number } = {},
): FeedCardState {
  if (!entry) return 'NO_FEED';
  if (entry.rightsGate !== 'PUBLIC_TERMS') return 'BLOCKED';
  if (opts.linkOut) return 'LINK_OUT';
  if (!frame || !frame.mediaUrl) return 'UNMEASURED';
  const staleAfterMs = 2 * (opts.refreshSec ?? 60) * 1000;
  const label = classifyFeedFreshness(frame.sourceUpdatedAtMs, nowMs, {
    liveWithinMs: staleAfterMs, staleAfterMs, kind: entry.feedKind,
  });
  if (label === 'STALE') return 'STALE';
  if (label === 'UNMEASURED') return 'UNMEASURED';
  return label === 'LIVE' && frame.playing ? 'LIVE' : 'SNAPSHOT';
}

const BADGE: Record<FeedCardState, string> = {
  LIVE: '● LIVE', SNAPSHOT: '◐ SNAPSHOT', STALE: '▲ STALE',
  NO_FEED: '✕ NO FEED', BLOCKED: '⛔ BLOCKED', LINK_OUT: '↗ LINK-OUT',
  UNMEASURED: '? UNMEASURED — not checked yet',
};
const ageWords = (ms: number): string => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 90 ? `${s} seconds old` : `${Math.round(s / 60)} minutes old`;
};

export const LiveFeedCard: React.FC<{
  entry: PublicFeedEntry | null;
  frame?: FeedFrame | null;
  linkOut?: boolean;
  refreshSec?: number;
  /** Official source page, integrator-supplied. No URL is ever
   *  invented here; absent = no link button. */
  officialUrl?: string;
  nearestWords?: string;
}> = ({ entry, frame = null, linkOut = false, refreshSec, officialUrl, nearestWords }) => {
  const [now, setNow] = useState(() => Date.now());
  const state = resolveFeedCardState(entry, frame, now, { linkOut, refreshSec });
  const showMedia = (state === 'LIVE' || state === 'SNAPSHOT') && !!frame;
  // Age tick only while a lawful frame is on screen; closing the
  // card unmounts and stops it. BLOCKED/link-out never tick/fetch.
  useEffect(() => {
    if (!frame || state === 'BLOCKED' || state === 'LINK_OUT' || state === 'NO_FEED') return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [frame, state === 'STALE']);
  const blockedWords = entry?.rightsGate === 'BLOCKED_AGREEMENT'
    ? 'Blocked until a signed data-sharing agreement. Not shown.'
    : entry?.rightsGate === 'BLOCKED_KEY_TAP'
      ? 'Needs your tap: free key first. Not shown yet.'
      : '';
  const readText = entry
    ? `${entry.label}, ${entry.area}. ${BADGE[state]}. ` +
      `${frame && showMedia ? `Picture ${ageWords(now - frame.sourceUpdatedAtMs)}. ` : ''}` +
      `Source: ${entry.source}. ${blockedWords} ${nearestWords ?? ''}`
    : 'No public camera on this street.';
  return (
    <article style={cardBox} aria-label={entry?.label ?? 'No feed'}>
      <strong style={{ fontSize: 22 }} role="status" aria-live="polite">
        {BADGE[state]}
        {frame && (showMedia || state === 'STALE')
          ? ` — ${ageWords(now - frame.sourceUpdatedAtMs)}` : ''}
      </strong>
      {showMedia && frame ? (
        entry?.feedKind === 'VIDEO_LINK'
          ? <video src={frame.mediaUrl} controls playsInline
              style={{ width: '100%', aspectRatio: '16/10', borderRadius: 10 }} />
          : <img src={frame.mediaUrl} alt={`${entry?.label} camera picture`}
              loading="lazy" decoding="async"
              style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 10 }} />
      ) : (
        <div style={{ ...cardBox, borderStyle: 'dashed', textAlign: 'center' }}>
          <strong style={{ fontSize: 20 }}>
            {state === 'BLOCKED' ? '⛔ Not shown — rights blocked'
              : state === 'LINK_OUT' ? '↗ Opens on the official site'
              : state === 'STALE' ? '▲ Feed went stale — old picture hidden'
              : state === 'NO_FEED' ? '✕ No public camera on this street'
              : '? Not checked yet — no picture claimed'}
          </strong>
          {blockedWords && <span>{blockedWords}</span>}
        </div>
      )}
      {entry && (
        <>
          <h3 style={{ fontSize: 24, margin: 0 }}>{entry.label}</h3>
          <p style={{ margin: 0 }}>{entry.area} · Source: {entry.source}</p>
          <p style={creditStyle}>{entry.termsNote} {entry.coverageNote}</p>
          {frame && showMedia && (
            <p style={creditStyle}>
              Updated {new Date(frame.sourceUpdatedAtMs).toLocaleTimeString()}
            </p>
          )}
        </>
      )}
      {nearestWords && <p style={{ margin: 0 }}>{nearestWords}</p>}
      {officialUrl && (
        <a href={officialUrl} target="_blank" rel="noreferrer"
          style={{ ...bigBtn(), display: 'block', textDecoration: 'none' }}>
          ↗ OPEN OFFICIAL SOURCE
        </a>
      )}
      <ReadBtn text={readText} />
    </article>
  );
};
