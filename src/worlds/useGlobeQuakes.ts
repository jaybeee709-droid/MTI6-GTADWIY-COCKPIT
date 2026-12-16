/* World Globe — live earthquakes (split from WorldGlobe.tsx, v262).
 * USGS past-day feed, direct browser fetch, magnitude 2.5 and up. */
import { useState } from 'react';
import type { MapMarker } from './WorldMapEngine';
import { MAX_QUAKE_MARKERS, QUAKE_MIN_MAG, type QuakeRecord } from './WorldGlobe-data';

export function useGlobeQuakes() {
  const [quakeMarkers, setQuakeMarkers] = useState<MapMarker[]>([]);

  const [quakeRecords, setQuakeRecords] = useState<Record<string, QuakeRecord>>({});

  const [selectedQuake, setSelectedQuake] = useState<QuakeRecord | null>(null);

  const [quakeQuery, setQuakeQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT QUERIED — USGS is ready; nothing has been polled.', fetchedAt: null });

  const queryQuakes = async () => {
    if (typeof fetch !== 'function') {
      setQuakeQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    setQuakeQuery({ state: 'loading', message: 'QUERYING USGS…', fetchedAt: null });
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let res: Response;
      try {
        res = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson', {
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        features?: {
          id?: string;
          properties?: { mag?: unknown; place?: unknown; time?: unknown; url?: unknown };
          geometry?: { coordinates?: unknown };
        }[];
      };
      const found: QuakeRecord[] = [];
      if (data && Array.isArray(data.features)) {
        for (const f of data.features) {
          const mag = typeof f?.properties?.mag === 'number' ? f.properties.mag : null;
          const place = typeof f?.properties?.place === 'string' ? f.properties.place : null;
          const time = typeof f?.properties?.time === 'number' ? f.properties.time : null;
          const coords = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : null;
          const lon = coords && typeof coords[0] === 'number' ? coords[0] : null;
          const lat = coords && typeof coords[1] === 'number' ? coords[1] : null;
          const depth = coords && typeof coords[2] === 'number' ? coords[2] : null;
          const id = typeof f?.id === 'string' && f.id.length > 0 ? f.id : null;
          if (mag === null || !Number.isFinite(mag) || mag < QUAKE_MIN_MAG || !place || time === null || lat === null || lon === null || !id) continue;
          found.push({
            id: `quake-${id}`,
            label: `M${mag.toFixed(1)} — ${place}`,
            mag,
            place,
            time,
            lat,
            lon,
            depth,
            url: typeof f?.properties?.url === 'string' ? f.properties.url : null,
          });
        }
      }
      found.sort((a, b) => b.mag - a.mag);
      const kept = found.slice(0, MAX_QUAKE_MARKERS);
      setQuakeMarkers(kept.map((q) => ({ id: q.id, lat: q.lat, lon: q.lon, label: q.label, color: '#FFB020' })));
      const records: Record<string, QuakeRecord> = {};
      for (const q of kept) records[q.id] = q;
      setQuakeRecords(records);
      if (kept.length === 0) {
        setQuakeQuery({
          state: 'ok',
          message: 'NO_DATA (MEASURED EMPTY) — NO QUAKES — USGS answered; nothing at magnitude 2.5 or above in the past day.',
          fetchedAt: Date.now(),
        });
        return;
      }
      setQuakeQuery({
        state: 'ok',
        message: `SNAPSHOT · ${kept.length} QUAKES, PAST 24 H · STRONGEST FIRST, MAG ${kept[kept.length - 1].mag.toFixed(1)} AND UP`,
        fetchedAt: Date.now(),
      });
    } catch {
      setQuakeQuery({
        state: 'error',
        message: 'QUERY FAILED (NETWORK) — USGS did not answer; no quakes are shown.',
        fetchedAt: null,
      });
      setQuakeMarkers([]);
      setQuakeRecords({});
    }
  };

  return { quakeMarkers, setQuakeMarkers, quakeRecords, setQuakeRecords, selectedQuake, setSelectedQuake, quakeQuery, queryQuakes };
}
