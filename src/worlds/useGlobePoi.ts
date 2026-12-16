/* World Globe — POI/business layer (split from WorldGlobe.tsx, v262).
 * Real businesses from OpenStreetMap via Nominatim, one explicit query. */
import { useState } from 'react';
import type { MapMarker, MapViewReport } from './WorldMapEngine';
import { POI_CATEGORIES, type PoiRecord } from './WorldGlobe-data';

export function useGlobePoi({ mapView }: { mapView: MapViewReport }) {
  const [poiMarkers, setPoiMarkers] = useState<MapMarker[]>([]);

  const [poiRecords, setPoiRecords] = useState<Record<string, PoiRecord>>({});

  const [selectedPoi, setSelectedPoi] = useState<PoiRecord | null>(null);

  const [poiQuery, setPoiQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT QUERIED — Nominatim is ready; nothing has been polled.', fetchedAt: null });

  const queryPlaces = async () => {
    if (typeof fetch !== 'function') {
      setPoiQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    const lat = mapView.lat;
    const lon = mapView.lon;
    const minLon = (lon - 0.02).toFixed(5);
    const minLat = (lat - 0.02).toFixed(5);
    const maxLon = (lon + 0.02).toFixed(5);
    const maxLat = (lat + 0.02).toFixed(5);
    setPoiQuery({ state: 'loading', message: 'QUERYING PLACES… 0/5', fetchedAt: null });
    const seen = new Set<string>();
    const markers: MapMarker[] = [];
    const records: Record<string, PoiRecord> = {};
    let failed = 0;
    for (let i = 0; i < POI_CATEGORIES.length; i++) {
      const cat = POI_CATEGORIES[i];
      setPoiQuery({
        state: 'loading',
        message: `QUERYING PLACES… ${i + 1}/5 — ${cat.label}`,
        fetchedAt: null,
      });
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=8&${cat.param}=${cat.value}&viewbox=${minLon},${minLat},${maxLon},${maxLat}&bounded=1`,
          { headers: { 'Accept-Language': 'en' } },
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as {
          place_id?: number;
          lat?: string;
          lon?: string;
          display_name?: string;
          class?: string;
          type?: string;
          address?: { road?: string; house_number?: string; suburb?: string; city?: string; town?: string; postcode?: string };
        }[];
        if (Array.isArray(data)) {
          for (const r of data) {
            if (!r || typeof r.place_id !== 'number') continue;
            const key = String(r.place_id);
            if (seen.has(key)) continue;
            const rLat = typeof r.lat === 'string' ? parseFloat(r.lat) : NaN;
            const rLon = typeof r.lon === 'string' ? parseFloat(r.lon) : NaN;
            if (!Number.isFinite(rLat) || !Number.isFinite(rLon)) continue;
            if (typeof r.display_name !== 'string' || r.display_name.length === 0) continue;
            seen.add(key);
            const name = r.display_name.split(',')[0].trim();
            const rec: PoiRecord = {
              id: `poi-${key}`,
              label: name,
              lat: rLat,
              lon: rLon,
              kind: `${r.class ?? 'place'}:${r.type ?? 'unknown'}`,
              road: r.address?.road
                ? r.address.house_number
                  ? `${r.address.house_number} ${r.address.road}`
                  : r.address.road
                : undefined,
              suburb: r.address?.suburb,
              postcode: r.address?.postcode,
              city: r.address?.city ?? r.address?.town,
            };
            records[rec.id] = rec;
            markers.push({ id: rec.id, lat: rLat, lon: rLon, label: name });
            if (markers.length >= 25) break;
          }
        }
        // Fair use: 1 req/s — wait only after a request that
        // actually reached the server.
        if (i < POI_CATEGORIES.length - 1) {
          await new Promise((r) => setTimeout(r, 1100));
        }
      } catch {
        failed += 1;
      }
      if (markers.length >= 25) break;
    }
    const limited = markers.slice(0, 25);
    setPoiMarkers(limited);
    setPoiRecords(records);
    if (limited.length === 0) {
      setPoiQuery({
        state: 'error',
        message:
          failed === POI_CATEGORIES.length
            ? 'QUERY FAILED (NETWORK) — Nominatim did not answer; no places are shown.'
            : 'NO_DATA (MEASURED EMPTY) — NO PLACES FOUND — Nominatim answered but returned no named businesses in this area.',
        fetchedAt: null,
      });
      return;
    }
    setPoiQuery({
      state: 'ok',
      message:
        failed > 0
          ? `SNAPSHOT · ${limited.length} PLACES · ${failed} of 5 categories failed — partial results.`
          : `SNAPSHOT · ${limited.length} PLACES`,
      fetchedAt: Date.now(),
    });
  };

  return { poiMarkers, setPoiMarkers, poiRecords, setPoiRecords, selectedPoi, setSelectedPoi, poiQuery, queryPlaces };
}
