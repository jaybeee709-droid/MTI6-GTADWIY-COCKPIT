/* World Globe — social live streams + Twitch IRL (split from WorldGlobe.tsx, v262).
 * Curated public YouTube live streams of places + Twitch channels with Helix
 * live status via the gateway. Players embed; live status is observation only. */
import { useState } from 'react';
import type { MapMarker } from './WorldMapEngine';
import type { LiveStreamRecord, TwitchChannel, TwitchLiveStatus } from './WorldGlobe-data';
import { LIVE_STREAMS, TWITCH_CHANNELS } from './WorldGlobe-streams-data';

export function useGlobeStreams() {
  const streamMarkers: MapMarker[] = LIVE_STREAMS.map((s) => ({ id: s.id, lat: s.lat, lon: s.lon, label: `STREAM — ${s.title}`, color: '#00B7FF' }));

  const [selectedStream, setSelectedStream] = useState<LiveStreamRecord | null>(null);

  const twitchMarkers: MapMarker[] = TWITCH_CHANNELS.filter((c) => c.lat !== null && c.lon !== null).map((c) => ({ id: c.id, lat: c.lat as number, lon: c.lon as number, label: `TWITCH — ${c.channel.toUpperCase()} (${(c.place as string).toUpperCase()})`, color: '#00B7FF' }));

  const [selectedTwitch, setSelectedTwitch] = useState<TwitchChannel | null>(null);

  const [twitchLive, setTwitchLive] = useState<Record<string, TwitchLiveStatus>>({});

  const [twitchLiveQuery, setTwitchLiveQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'LIVE STATUS NOT CHECKED — HELIX IS READY; NOTHING HAS BEEN POLLED.', fetchedAt: null });

  const queryTwitchLive = async () => {
    if (typeof fetch !== 'function') {
      setTwitchLiveQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    setTwitchLiveQuery({ state: 'loading', message: 'CHECKING TWITCH LIVE STATUS (HELIX)…', fetchedAt: null });
    let res: Response;
    try {
      res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'streams.twitch', payload: {} }),
      });
    } catch {
      setTwitchLiveQuery({ state: 'error', message: 'TWITCH HELIX: QUERY FAILED (NETWORK) — LIVE STATUS UNKNOWN; THE PLAYER STILL SHOWS LIVE/OFFLINE.', fetchedAt: null });
      return;
    }
    const env = (await res.json().catch(() => null)) as
      | { ok?: boolean; data?: { channels?: unknown[] }; error?: { code?: string } }
      | null;
    if (!env || !env.ok) {
      if (env?.error?.code === 'NOT_CONFIGURED') {
        setTwitchLiveQuery({ state: 'error', message: 'TWITCH HELIX: NOT_CONFIGURED — THE TWITCH KEYS ARE NOT SET ON THE SERVER, SO LIVE STATUS IS UNAVAILABLE; THE PLAYER STILL SHOWS LIVE/OFFLINE.', fetchedAt: null });
      } else {
        setTwitchLiveQuery({ state: 'error', message: `TWITCH HELIX: QUERY FAILED (${env?.error?.code ?? 'UPSTREAM_ERROR'}) — LIVE STATUS UNKNOWN; THE PLAYER STILL SHOWS LIVE/OFFLINE.`, fetchedAt: null });
      }
      return;
    }
    const data = env.data as { channels?: unknown[] } | null;
    const next: Record<string, TwitchLiveStatus> = {};
    let liveCount = 0;
    if (data && Array.isArray(data.channels)) {
      for (const raw of data.channels) {
        if (!raw || typeof raw !== 'object') continue;
        const c = raw as Record<string, unknown>;
        const channel = typeof c.channel === 'string' ? c.channel : null;
        if (channel === null || typeof c.isLive !== 'boolean') continue;
        if (c.isLive) liveCount += 1;
        next[channel] = {
          channel,
          isLive: c.isLive,
          title: typeof c.title === 'string' ? c.title : null,
          viewers: typeof c.viewers === 'number' ? c.viewers : null,
          startedAt: typeof c.startedAt === 'string' ? c.startedAt : null,
        };
      }
    }
    setTwitchLive(next);
    setTwitchLiveQuery({
      state: 'ok',
      message: `TWITCH HELIX: ${liveCount} OF ${Object.keys(next).length} RECORDED CHANNELS LIVE AT THIS CHECK — ONE-SHOT, NOT POLLED.`,
      fetchedAt: Date.now(),
    });
  };

  return { streamMarkers, selectedStream, setSelectedStream, twitchMarkers, selectedTwitch, setSelectedTwitch, twitchLive, twitchLiveQuery, queryTwitchLive };
}
