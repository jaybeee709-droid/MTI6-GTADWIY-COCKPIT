/* World Globe — live transit (split from WorldGlobe.tsx, v262).
 * Transitland stops + departures through the /api/mti6 proxy, on the owner's
 * explicit query only — never polled, never invented. */
import { useState } from 'react';
import type { MapMarker, MapViewReport } from './WorldMapEngine';
import { MTI6_LAYER } from '../tokens';

export function useGlobeTransit({ mapView }: { mapView: MapViewReport }) {
  // Live transit (A2): stops fetched through the /api/mti6 proxy
  // (Transitland) for the map centre, on the owner's explicit query —
  // never auto-polled. These are the map's first real markers: each
  // carries a location the source itself published.
  const [transitStops, setTransitStops] = useState<MapMarker[]>([]);

  const [transitQuery, setTransitQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT QUERIED — the proxy is ready; nothing has been polled.', fetchedAt: null });

  const [selectedStop, setSelectedStop] = useState<MapMarker | null>(null);

  // stop_key per marker id (Onestop ID or feed key from the stops
  // response) — the departures lookup key. A stop whose response
  // carried no key simply has no entry, and says so when asked.
  const [stopKeys, setStopKeys] = useState<Record<string, string>>({});

  const [departures, setDepartures] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    rows: { time: string; label: string }[];
    fetchedAt: number | null;
  }>({ state: 'idle', message: '', rows: [], fetchedAt: null });

  // The concept sheet's TODAY / TOMORROW tabs — the proxy already
  // accepts relative_date, so the tab is a real second query.
  const [departuresDay, setDeparturesDay] = useState<'TODAY' | 'TOMORROW'>('TODAY');

  const queryDepartures = async (stop: MapMarker, day: 'TODAY' | 'TOMORROW' = departuresDay) => {
    const key = stopKeys[stop.id];
    if (!key) {
      setDepartures({
        state: 'error',
        message: 'This stop carried no Transitland lookup key in the stops response — departures cannot be queried for it.',
        rows: [],
        fetchedAt: null,
      });
      return;
    }
    if (typeof fetch !== 'function') {
      setDepartures({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', rows: [], fetchedAt: null });
      return;
    }
    setDepartures({ state: 'loading', message: 'QUERYING DEPARTURES…', rows: [], fetchedAt: null });
    try {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'transit.departures',
          payload: { stop_key: key, limit: 8, include_alerts: false, relative_date: day },
        }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: unknown; error?: { code?: string } }
        | null;
      if (!env || !env.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        setDepartures({
          state: 'error',
          message:
            code === 'AUTH_REQUIRED'
              ? 'NOT_CONFIGURED — no Transitland key is set on the server.'
              : code === 'NOT_FOUND'
                ? 'NOT_FOUND — Transitland has no departures record for this stop.'
                : `DEPARTURES QUERY FAILED (${code}).`,
          rows: [],
          fetchedAt: null,
        });
        return;
      }
      const data = env.data as {
        departures?: unknown[];
        stop?: { departures?: unknown[] };
      } | null;
      const list = data?.departures ?? data?.stop?.departures ?? [];
      const rows: { time: string; label: string }[] = [];
      for (const raw of list) {
        if (!raw || typeof raw !== 'object') continue;
        const d = raw as Record<string, unknown>;
        const stopTime = d.stop_time as Record<string, unknown> | undefined;
        const trip = d.trip as Record<string, unknown> | undefined;
        const route = trip?.route as Record<string, unknown> | undefined;
        const rawTime =
          d.departure_time ?? d.arrival_time ?? stopTime?.departure_time ?? stopTime?.arrival_time;
        let time = '—';
        if (typeof rawTime === 'string') {
          const parsed = new Date(rawTime);
          time = Number.isNaN(parsed.getTime())
            ? rawTime
            : parsed.toLocaleTimeString('en-US', { hour12: false });
        } else if (typeof rawTime === 'number') {
          time = new Date(rawTime * 1000).toLocaleTimeString('en-US', { hour12: false });
        }
        const label =
          (typeof route?.route_short_name === 'string' && route.route_short_name) ||
          (typeof route?.route_long_name === 'string' && route.route_long_name) ||
          (typeof trip?.headsign === 'string' && trip.headsign) ||
          (typeof d.headsign === 'string' && d.headsign) ||
          'Route';
        rows.push({ time, label: String(label) });
        if (rows.length >= 8) break;
      }
      setDepartures({
        state: 'ok',
        message:
          rows.length > 0
            ? `${rows.length} UPCOMING DEPARTURE${rows.length === 1 ? '' : 'S'} (SCHEDULED FEED DATA).`
            : `NO_DATA (MEASURED EMPTY) — NO DEPARTURES RETURNED FOR THIS STOP ${day}.`,
        rows,
        fetchedAt: Date.now(),
      });
    } catch {
      setDepartures({ state: 'error', message: 'DEPARTURES QUERY FAILED (NETWORK).', rows: [], fetchedAt: null });
    }
  };

  const queryTransitStops = async () => {
    if (typeof fetch !== 'function') {
      setTransitQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    setTransitQuery({ state: 'loading', message: 'QUERYING TRANSITLAND VIA THE PROXY…', fetchedAt: null });
    try {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'transit.stopsNear',
          payload: { lat: mapView.lat, lon: mapView.lon, radius: 1500, limit: 25 },
        }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: unknown; error?: { code?: string; message?: string } }
        | null;
      if (!env || !env.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        setTransitQuery({
          state: 'error',
          message:
            code === 'AUTH_REQUIRED'
              ? 'NOT_CONFIGURED — no Transitland key is set on the server (Netlify TRANSITLAND_API_KEY). No stops are shown.'
              : `QUERY FAILED (${code}) — no stops are shown.`,
          fetchedAt: null,
        });
        setTransitStops([]);
        return;
      }
      const data = env.data as { stops?: unknown[] } | null;
      const stops: MapMarker[] = [];
      const keys: Record<string, string> = {};
      if (data && Array.isArray(data.stops)) {
        data.stops.forEach((raw, i) => {
          if (!raw || typeof raw !== 'object') return;
          const s = raw as Record<string, unknown>;
          let lat: number | null = null;
          let lon: number | null = null;
          const geom = s.geometry as { coordinates?: unknown } | undefined;
          if (geom && Array.isArray(geom.coordinates)) {
            lon = typeof geom.coordinates[0] === 'number' ? geom.coordinates[0] : null;
            lat = typeof geom.coordinates[1] === 'number' ? geom.coordinates[1] : null;
          }
          if (lat === null || lon === null) {
            const la = s.stop_lat ?? s.lat ?? s.latitude;
            const lo = s.stop_lon ?? s.lon ?? s.longitude;
            lat = typeof la === 'number' ? la : null;
            lon = typeof lo === 'number' ? lo : null;
          }
          if (lat === null || lon === null) return;
          const name =
            typeof s.stop_name === 'string'
              ? s.stop_name
              : typeof s.name === 'string'
                ? s.name
                : 'Transit stop';
          const id =
            typeof s.onestop_id === 'string'
              ? s.onestop_id
              : typeof s.id === 'string' || typeof s.id === 'number'
                ? String(s.id)
                : `stop-${i}`;
          stops.push({ id, lat, lon, label: name, color: MTI6_LAYER.all });
          const key =
            typeof s.onestop_id === 'string'
              ? s.onestop_id
              : typeof s.id === 'string' || typeof s.id === 'number'
                ? String(s.id)
                : null;
          if (key) keys[id] = key;
        });
      }
      setTransitStops(stops);
      setStopKeys(keys);
      setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
      setTransitQuery({
        state: 'ok',
        message: `${stops.length === 0 ? 'NO_DATA (MEASURED EMPTY) · ' : 'SNAPSHOT · '}${stops.length} STOP${stops.length === 1 ? '' : 'S'} WITHIN 1.5 KM OF THE MAP CENTRE.`,
        fetchedAt: Date.now(),
      });
    } catch {
      setTransitQuery({ state: 'error', message: 'QUERY FAILED (NETWORK) — no stops are shown.', fetchedAt: null });
      setTransitStops([]);
    }
  };

  return { transitStops, setTransitStops, transitQuery, selectedStop, setSelectedStop, stopKeys, departures, setDepartures, departuresDay, setDeparturesDay, queryDepartures, queryTransitStops };
}
