/* World Globe — live flights (split from WorldGlobe.tsx, v262).
 * Aircraft snapshot from adsb.lol via the gateway, one explicit query. */
import { useState } from 'react';
import type { MapMarker, MapViewReport } from './WorldMapEngine';
import type { FlightRecord } from './WorldGlobe-data';

export function useGlobeFlights({ mapView }: { mapView: MapViewReport }) {
  const [flightMarkers, setFlightMarkers] = useState<MapMarker[]>([]);

  const [flightRecords, setFlightRecords] = useState<Record<string, FlightRecord>>({});

  const [selectedFlight, setSelectedFlight] = useState<FlightRecord | null>(null);

  const [flightQuery, setFlightQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT_CONNECTED — tap query; nothing polled.', fetchedAt: null });

  const queryFlights = async () => {
    if (typeof fetch !== 'function') {
      setFlightQuery({ state: 'error', message: 'ERROR — NO FETCH.', fetchedAt: null });
      return;
    }
    setFlightQuery({ state: 'loading', message: 'QUERYING…', fetchedAt: null });
    try {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'flights.nearby',
          payload: { lat: mapView.lat, lon: mapView.lon, dist: 25 },
        }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: unknown; error?: { code?: string; message?: string } }
        | null;
      if (!env || !env.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        setFlightQuery({
          state: 'error',
          message:
            code === 'RATE_LIMITED'
              ? 'RATE_LIMITED — wait, retry.'
              : `ERROR (${code}) — none shown.`,
          fetchedAt: null,
        });
        setFlightMarkers([]);
        setFlightRecords({});
        return;
      }
      const data = env.data as { aircraft?: unknown[] } | null;
      const markers: MapMarker[] = [];
      const records: Record<string, FlightRecord> = {};
      if (data && Array.isArray(data.aircraft)) {
        for (const raw of data.aircraft) {
          if (!raw || typeof raw !== 'object') continue;
          const a = raw as Record<string, unknown>;
          const lat = typeof a.lat === 'number' ? a.lat : null;
          const lon = typeof a.lon === 'number' ? a.lon : null;
          const hex = typeof a.hex === 'string' ? a.hex : null;
          if (lat === null || lon === null || !hex) continue;
          const callsign = typeof a.callsign === 'string' && a.callsign.length > 0 ? a.callsign : 'UNKNOWN';
          const rec: FlightRecord = {
            id: `flt-${hex}`,
            label: callsign,
            lat,
            lon,
            alt: a.alt === 'ground' ? 'ground' : typeof a.alt === 'number' ? a.alt : null,
            speed: typeof a.speed === 'number' ? a.speed : null,
            heading: typeof a.heading === 'number' ? a.heading : null,
            reg: typeof a.reg === 'string' ? a.reg : null,
            type: typeof a.type === 'string' ? a.type : null,
            vrate: typeof a.vrate === 'number' ? a.vrate : null,
            distKm: typeof a.distKm === 'number' ? a.distKm : null,
          };
          records[rec.id] = rec;
          markers.push({ id: rec.id, lat, lon, label: callsign });
        }
      }
      setFlightMarkers(markers);
      setFlightRecords(records);
      if (markers.length === 0) {
        setFlightQuery({
          state: 'ok',
          message: 'NO_DATA — adsb.lol answered; none within 25 NM.',
          fetchedAt: Date.now(),
        });
        return;
      }
      setFlightQuery({
        state: 'ok',
        message: `${markers.length} AIRCRAFT WITHIN 25 NM`,
        fetchedAt: Date.now(),
      });
    } catch {
      setFlightQuery({ state: 'error', message: 'ERROR (NETWORK) — none shown.', fetchedAt: null });
      setFlightMarkers([]);
      setFlightRecords({});
    }
  };

  return { flightMarkers, setFlightMarkers, flightRecords, setFlightRecords, selectedFlight, setSelectedFlight, flightQuery, queryFlights };
}
