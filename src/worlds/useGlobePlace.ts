/* World Globe — GO TO PLACE + "What's here?" (split from WorldGlobe.tsx, v262).
 * Geocoding pipeline (Geoapify -> LocationIQ via the proxy) and Nominatim
 * reverse lookup for a tapped point. Provider-published coordinates only. */
import { useState, type Dispatch, type SetStateAction } from 'react';
import type { MapMarker } from './WorldMapEngine';
import type { useGlobeFlights } from './useGlobeFlights';
import type { useGlobePoi } from './useGlobePoi';
import type { useGlobeTransit } from './useGlobeTransit';

export function useGlobePlace({ setMapFocus, setSelectedStop, setSelectedPoi, setSelectedFlight, setDepartures, setDeparturesDay }: { setMapFocus: Dispatch<SetStateAction<{ lon: number; lat: number; nonce: number } | null>>; setSelectedStop: ReturnType<typeof useGlobeTransit>['setSelectedStop']; setSelectedPoi: ReturnType<typeof useGlobePoi>['setSelectedPoi']; setSelectedFlight: ReturnType<typeof useGlobeFlights>['setSelectedFlight']; setDepartures: ReturnType<typeof useGlobeTransit>['setDepartures']; setDeparturesDay: ReturnType<typeof useGlobeTransit>['setDeparturesDay'] }) {
  // Geocoding pipeline (v170): GO TO PLACE runs geo.geocode
  // through the proxy (Geoapify → LocationIQ chain). Results are
  // provider-published coordinates — choosing one places a real
  // marker and centres the map on it. With no key configured the
  // pipeline answers NOT_CONFIGURED and places nothing.
  const [placeText, setPlaceText] = useState('');

  const [placeSearch, setPlaceSearch] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    results: { label: string; lat: number; lon: number }[];
    provider: string | null;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT SEARCHED — the geocoding pipeline is ready; nothing has been polled.', results: [], provider: null, fetchedAt: null });

  const [placeMarker, setPlaceMarker] = useState<MapMarker | null>(null);

  // v231 — Command Mode "What's here?": the point the owner
  // tapped on empty map, named by Nominatim reverse. tapNamed
  // is false while the lookup is out or failed — the point
  // then reads as its coordinates, honestly.
  const [tappedPoint, setTappedPoint] = useState<MapMarker | null>(null);

  const [tapNamed, setTapNamed] = useState(false);

  const searchPlace = async () => {
    const q = placeText.trim();
    if (!q) return;
    if (typeof fetch !== 'function') {
      setPlaceSearch({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', results: [], provider: null, fetchedAt: null });
      return;
    }
    setPlaceSearch({ state: 'loading', message: 'SEARCHING…', results: [], provider: null, fetchedAt: null });
    try {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'geo.geocode', payload: { q } }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: { results?: { label: string; lat: number; lon: number }[]; provider?: string }; error?: { code?: string } }
        | null;
      if (!env || !env.ok) {
        const code = env?.error?.code ?? 'UPSTREAM_ERROR';
        setPlaceSearch({
          state: 'error',
          message:
            code === 'NOT_CONFIGURED'
              ? 'NOT_CONFIGURED — no geocoding key is set on the server (MTI6_GEOAPIFY_KEY / MTI6_LOCATIONIQ_KEY). Nothing was placed.'
              : code === 'NOT_FOUND'
                ? 'NOT_FOUND — no geocoding provider found that place.'
                : `PLACE SEARCH FAILED (${code}).`,
          results: [],
          provider: null,
          fetchedAt: null,
        });
        return;
      }
      const results = Array.isArray(env.data?.results) ? env.data.results : [];
      setPlaceSearch({
        state: 'ok',
        message: `${results.length} RESULT${results.length === 1 ? '' : 'S'} — pick one to place it on the map.`,
        results,
        provider: env.data?.provider ?? null,
        fetchedAt: Date.now(),
      });
    } catch {
      setPlaceSearch({ state: 'error', message: 'PLACE SEARCH FAILED (NETWORK).', results: [], provider: null, fetchedAt: null });
    }
  };

  const choosePlace = (r: { label: string; lat: number; lon: number }) => {
    setPlaceMarker({ id: 'place-1', lon: r.lon, lat: r.lat, label: r.label });
    setMapFocus((f) => ({ lon: r.lon, lat: r.lat, nonce: (f?.nonce ?? 0) + 1 }));
  };

  // v231 — Command Mode "What's here?": tapping anywhere on
  // the map names the point (Nominatim reverse — the same
  // provider the POI layer already uses) and focuses it, so
  // the Place Intelligence card answers for that exact spot.
  // The point shows its coordinates at once; the name lands
  // when the lookup returns. A failed lookup keeps the
  // coordinates and says so — the point is never guessed.
  const handleMapTap = async (p: { lat: number; lon: number }) => {
    setSelectedStop(null);
    setSelectedPoi(null);
    setSelectedFlight(null);
    setDepartures({ state: 'idle', message: '', rows: [], fetchedAt: null });
    setDeparturesDay('TODAY');
    setTapNamed(false);
    const coordLabel = `${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`;
    setTappedPoint({ id: 'tap-1', lon: p.lon, lat: p.lat, label: coordLabel });
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${p.lat}&lon=${p.lon}&zoom=18&addressdetails=1`,
        { signal: ctrl.signal },
      );
      window.clearTimeout(timer);
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      const addr = data?.address as Record<string, string> | undefined;
      const name =
        (addr?.road && addr?.house_number ? `${addr.house_number} ${addr.road}` : addr?.road) ||
        addr?.suburb ||
        addr?.neighbourhood ||
        addr?.city ||
        addr?.town ||
        addr?.village ||
        (typeof data?.display_name === 'string' ? data.display_name.split(',')[0] : null);
      if (name) {
        setTappedPoint({ id: 'tap-1', lon: p.lon, lat: p.lat, label: name });
        setTapNamed(true);
      }
    } catch {
      /* reverse lookup failed — the coordinates stand, labelled honestly */
    }
  };

  return { placeText, setPlaceText, placeSearch, placeMarker, setPlaceMarker, tappedPoint, setTappedPoint, tapNamed, searchPlace, choosePlace, handleMapTap };
}
