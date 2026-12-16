/* World Globe — cameras (split from WorldGlobe.tsx, v262).
 * Camera state + the query assembly: picks the sources covering the map
 * centre, fans out through fetchFor, keeps the nearest 40. The per-source
 * fetchers live in WorldGlobe-camera-sources-1/2.ts. */
import { useState } from 'react';
import type { MapMarker, MapViewReport } from './WorldMapEngine';
import { CAMERA_COVERAGE_LINE, CAMERA_SOURCES, MAX_CAMERA_MARKERS } from './WorldGlobe-camera-data';
import type { CameraRecord } from './WorldGlobe-data';
import { fetchFor } from './WorldGlobe-camera-sources-2';

export function useGlobeCameras({ mapView }: { mapView: MapViewReport }) {
  const [cameraMarkers, setCameraMarkers] = useState<MapMarker[]>([]);

  const [cameraRecords, setCameraRecords] = useState<Record<string, CameraRecord>>({});

  const [selectedCamera, setSelectedCamera] = useState<CameraRecord | null>(null);

  const [camImgNonce, setCamImgNonce] = useState(0);

  const [cameraQuery, setCameraQuery] = useState<{
    state: 'idle' | 'loading' | 'ok' | 'error';
    message: string;
    fetchedAt: number | null;
  }>({ state: 'idle', message: 'NOT QUERIED — NYCDOT is ready; nothing has been polled.', fetchedAt: null });

  const queryCameras = async () => {
    if (typeof fetch !== 'function') {
      setCameraQuery({ state: 'error', message: 'NO FETCH IN THIS ENVIRONMENT.', fetchedAt: null });
      return;
    }
    const inBox = (box: [number, number, number, number]): boolean =>
      mapView.lon >= box[0] - 0.6 && mapView.lon <= box[2] + 0.6 &&
      mapView.lat >= box[1] - 0.6 && mapView.lat <= box[3] + 0.6;
    const covering = CAMERA_SOURCES.filter((s) => inBox(s.bbox));
    if (covering.length === 0) {
      setCameraQuery({
        state: 'ok',
        message: `NO_DATA — NO CAMERA SOURCE COVERS THIS AREA — COVERAGE SO FAR: ${CAMERA_COVERAGE_LINE}. MOVE THE MAP INTO A COVERED AREA TO SEE CAMERAS.`,
        fetchedAt: Date.now(),
      });
      setCameraMarkers([]);
      setCameraRecords({});
      return;
    }
    setCameraQuery({ state: 'loading', message: `QUERYING ${covering.map((s) => s.label).join(' + ')}…`, fetchedAt: null });

    const results = await Promise.allSettled(covering.map((s) => fetchFor(s, mapView)));
    const perSource: string[] = [];
    const near: { rec: CameraRecord; dist: number }[] = [];
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        perSource.push(`${covering[i].label}: ${r.value.length}`);
        near.push(...r.value);
      } else {
        perSource.push(`${covering[i].label}: FAILED (${r.reason instanceof Error ? r.reason.message : 'UPSTREAM_ERROR'})`);
      }
    });
    near.sort((a, b) => a.dist - b.dist);
    const kept = near.slice(0, MAX_CAMERA_MARKERS);
    setCameraMarkers(kept.map((k) => ({ id: k.rec.id, lat: k.rec.lat, lon: k.rec.lon, label: k.rec.label, color: '#00B7FF' })));
    const records: Record<string, CameraRecord> = {};
    for (const k of kept) records[k.rec.id] = k.rec;
    setCameraRecords(records);
    if (kept.length === 0) {
      setCameraQuery({
        state: 'ok',
        message: `NO_DATA (MEASURED EMPTY) — NO CAMERAS WITHIN 50 KM — ${perSource.join(' · ')}. COVERAGE SO FAR: ${CAMERA_COVERAGE_LINE}.`,
        fetchedAt: Date.now(),
      });
      return;
    }
    setCameraQuery({
      state: 'ok',
      message: `SNAPSHOT · ${kept.length} CAMERAS WITHIN 50 KM OF THE CENTRE — ${perSource.join(' · ')}`,
      fetchedAt: Date.now(),
    });
  };

  return { cameraMarkers, setCameraMarkers, cameraRecords, setCameraRecords, selectedCamera, setSelectedCamera, camImgNonce, setCamImgNonce, cameraQuery, queryCameras };
}
