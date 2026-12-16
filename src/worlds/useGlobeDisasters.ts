/* World Globe — disasters (split from WorldGlobe.tsx, v262).
 * GDACS global events via the gateway + NWS severe alerts at the centre. */
import { useState } from 'react';
import type { MapMarker, MapViewReport } from './WorldMapEngine';
import { MAX_DISASTER_MARKERS, SEVERE_NWS_EVENTS, type DisasterRecord } from './WorldGlobe-data';

export function useGlobeDisasters({ mapView }: { mapView: MapViewReport }) {
  const [disasterMarkers, setDisasterMarkers] = useState<MapMarker[]>([]);

  const [disasterRecords, setDisasterRecords] = useState<Record<string, DisasterRecord>>({});

  const [selectedDisaster, setSelectedDisaster] = useState<DisasterRecord | null>(null);

  const [disasterQuery, setDisasterQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT QUERIED — GDACS + NWS are ready; nothing has been polled.', fetchedAt: null });

  const queryDisasters = async () => {
    if (typeof fetch !== 'function') {
      setDisasterQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    setDisasterQuery({ state: 'loading', message: 'QUERYING GDACS + NWS…', fetchedAt: null });
    const fetchGdacs = async (): Promise<DisasterRecord[]> => {
      const res = await fetch('/api/mti6', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disasters.gdacs', payload: {} }),
      });
      const env = (await res.json().catch(() => null)) as
        | { ok?: boolean; data?: unknown; error?: { code?: string } }
        | null;
      if (!env || !env.ok) throw new Error(env?.error?.code ?? 'UPSTREAM_ERROR');
      const data = env.data as { events?: unknown[] } | null;
      const out: (DisasterRecord & { score: number; modified: string })[] = [];
      if (data && Array.isArray(data.events)) {
        for (const raw of data.events) {
          if (!raw || typeof raw !== 'object') continue;
          const e = raw as Record<string, unknown>;
          const type = typeof e.type === 'string' ? e.type : null;
          const id = typeof e.id === 'string' ? e.id : null;
          const name = typeof e.name === 'string' ? e.name : null;
          const lat = typeof e.lat === 'number' ? e.lat : null;
          const lon = typeof e.lon === 'number' ? e.lon : null;
          if (!type || !id || !name || lat === null || lon === null) continue;
          const alertlevel = typeof e.alertlevel === 'string' ? e.alertlevel : null;
          out.push({
            id: `dis-${id}`,
            label: `${type} — ${name}${alertlevel !== null ? ` (${alertlevel})` : ''}`,
            type,
            name,
            country: typeof e.country === 'string' ? e.country : null,
            alertlevel,
            iscurrent: e.iscurrent === true,
            fromdate: typeof e.fromdate === 'string' ? e.fromdate : null,
            todate: typeof e.todate === 'string' ? e.todate : null,
            severitytext: typeof e.severitytext === 'string' ? e.severitytext : null,
            headline: null,
            lat,
            lon,
            reportUrl: typeof e.reportUrl === 'string' ? e.reportUrl : null,
            source: 'GDACS',
            score: typeof e.alertscore === 'number' ? e.alertscore : 0,
            modified: typeof e.todate === 'string' ? e.todate : '',
          });
        }
      }
      out.sort((a, b) => {
        if (a.iscurrent !== b.iscurrent) return a.iscurrent ? -1 : 1;
        if (b.score !== a.score) return b.score - a.score;
        return b.modified.localeCompare(a.modified);
      });
      return out.map(({ score: _s, modified: _m, ...rec }) => rec);
    };
    const fetchNws = async (): Promise<{ recs: DisasterRecord[]; skipped: number }> => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10000);
      let res: Response;
      try {
        res = await fetch(
          `https://api.weather.gov/alerts/active?status=actual&message_type=alert&point=${mapView.lat.toFixed(4)},${mapView.lon.toFixed(4)}`,
          { signal: controller.signal },
        );
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        features?: {
          id?: string;
          properties?: { event?: unknown; headline?: unknown; areaDesc?: unknown; expires?: unknown };
          geometry?: { type?: string; coordinates?: unknown } | null;
        }[];
      };
      const recs: DisasterRecord[] = [];
      let skipped = 0;
      let n = 0;
      if (data && Array.isArray(data.features)) {
        for (const f of data.features) {
          const event = typeof f?.properties?.event === 'string' ? f.properties.event : null;
          if (!event || !SEVERE_NWS_EVENTS.has(event)) continue;
          const geom = f?.geometry ?? null;
          let lon: number | null = null;
          let lat: number | null = null;
          if (geom && geom.type === 'Polygon' && Array.isArray(geom.coordinates) && Array.isArray(geom.coordinates[0]) && geom.coordinates[0].length > 0) {
            const ring = geom.coordinates[0] as unknown[];
            let sx = 0;
            let sy = 0;
            let cnt = 0;
            for (const pt of ring) {
              if (Array.isArray(pt) && typeof pt[0] === 'number' && typeof pt[1] === 'number') {
                sx += pt[0];
                sy += pt[1];
                cnt += 1;
              }
            }
            if (cnt > 0) {
              lon = sx / cnt;
              lat = sy / cnt;
            }
          } else if (geom && geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates) && Array.isArray(geom.coordinates[0]) && Array.isArray(geom.coordinates[0][0]) && geom.coordinates[0][0].length > 0) {
            const ring = geom.coordinates[0][0] as unknown[];
            let sx = 0;
            let sy = 0;
            let cnt = 0;
            for (const pt of ring) {
              if (Array.isArray(pt) && typeof pt[0] === 'number' && typeof pt[1] === 'number') {
                sx += pt[0];
                sy += pt[1];
                cnt += 1;
              }
            }
            if (cnt > 0) {
              lon = sx / cnt;
              lat = sy / cnt;
            }
          }
          if (lat === null || lon === null) {
            skipped += 1;
            continue;
          }
          n += 1;
          const headline = typeof f?.properties?.headline === 'string' ? f.properties.headline : null;
          const areaDesc = typeof f?.properties?.areaDesc === 'string' ? f.properties.areaDesc : null;
          recs.push({
            id: `dis-nws-${n}`,
            label: `${event.toUpperCase()} — ${areaDesc ?? 'AT THE CENTRE'}`,
            type: event,
            name: headline ?? event,
            country: 'United States',
            alertlevel: null,
            iscurrent: true,
            fromdate: null,
            todate: typeof f?.properties?.expires === 'string' ? f.properties.expires : null,
            severitytext: null,
            headline,
            lat,
            lon,
            reportUrl: null,
            source: 'NWS',
          });
        }
      }
      return { recs, skipped };
    };
    const results = await Promise.allSettled([fetchGdacs(), fetchNws()]);
    const gdacs = results[0].status === 'fulfilled' ? results[0].value : null;
    const nws = results[1].status === 'fulfilled' ? results[1].value : null;
    if (gdacs === null && nws === null) {
      setDisasterQuery({
        state: 'error',
        message: 'GDACS QUERY FAILED · NWS QUERY FAILED — no disasters are shown.',
        fetchedAt: null,
      });
      setDisasterMarkers([]);
      setDisasterRecords({});
      return;
    }
    const all = [...(gdacs ?? []), ...(nws?.recs ?? [])];
    const kept = all.slice(0, MAX_DISASTER_MARKERS);
    setDisasterMarkers(kept.map((d) => ({ id: d.id, lat: d.lat, lon: d.lon, label: d.label, color: '#FFB020' })));
    const records: Record<string, DisasterRecord> = {};
    for (const d of kept) records[d.id] = d;
    setDisasterRecords(records);
    const typeCounts: Record<string, number> = {};
    for (const d of gdacs ?? []) typeCounts[d.type] = (typeCounts[d.type] ?? 0) + 1;
    const gdacsPart =
      gdacs === null
        ? 'GDACS FAILED'
        : `GDACS ${gdacs.length} EVENTS (${['TC', 'VO', 'FL', 'WF', 'EQ', 'DR'].map((t) => `${t} ${typeCounts[t] ?? 0}`).join(' · ')})`;
    const nwsPart =
      nws === null
        ? 'NWS FAILED'
        : `NWS AT CENTRE: ${nws.recs.length} SEVERE ALERT${nws.recs.length === 1 ? '' : 'S'}${nws.skipped > 0 ? ` · ${nws.skipped} WITHOUT A MAPPABLE AREA NOT PLACED` : ''}`;
    setDisasterQuery({
      state: 'ok',
      message: `SNAPSHOT · ${gdacsPart} · ${nwsPart}`,
      fetchedAt: Date.now(),
    });
  };

  return { disasterMarkers, setDisasterMarkers, disasterRecords, setDisasterRecords, selectedDisaster, setSelectedDisaster, disasterQuery, queryDisasters };
}
