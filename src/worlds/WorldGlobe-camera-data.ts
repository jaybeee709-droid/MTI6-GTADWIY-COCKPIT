/* World Globe — camera registry (split from WorldGlobe.tsx, v262).
 *
 * The camera source list (v233/v236), the coverage line the UI quotes when
 * no source covers the map centre, and the per-query caps. Data only — the
 * camera fetchers in WorldGlobe-camera-sources-*.ts own the fetching. */
import type { CameraRecord } from './WorldGlobe-data';

// v233 — camera registry: max distance + per-query cap, the source list and
// the coverage line the UI quotes when no source covers the map centre.
export const CAMERA_MAX_DIST_M = 50000;

export const MAX_CAMERA_MARKERS = 40;

export const CAMERA_SOURCES: { id: 'nycdot' | 'caltrans' | 'gdot' | 'tfl' | 'fl511' | 'kytc' | 'ortrip' | 'iadot' | 'idot' | 'wsdotarc' | 'modot' | 'mdchart' | 'atd' | 'mctx' | 'mto' | 'nzta' | 'txdot' | 'cdot' | 'hidot' | 'la511' | 'utibi' | 'carsmn' | 'carsin' | 'carsks' | 'carsma' | 'carsne' | 'windy'; label: string; bbox: [number, number, number, number] }[] = [
  { id: 'nycdot', label: 'NYCDOT', bbox: [-74.35, 40.45, -73.65, 40.95] },
  // v251 (F6) — Windy webcams cover the whole world (the
  // worldwide bbox always covers the centre), via the
  // gateway (cameras.windy). Free tier: image URLs expire
  // ~10 min after fetch, so each query re-fetches.
  { id: 'windy', label: 'WINDY', bbox: [-180, -90, 180, 90] },
  { id: 'caltrans', label: 'CALTRANS', bbox: [-124.5, 32.5, -114.0, 42.0] },
  { id: 'gdot', label: 'GDOT', bbox: [-85.6, 30.3, -80.8, 35.0] },
  { id: 'tfl', label: 'TFL', bbox: [-0.6, 51.2, 0.3, 51.8] },
  { id: 'fl511', label: 'FL511', bbox: [-87.7, 24.5, -79.9, 31.0] },
  { id: 'kytc', label: 'KYTC', bbox: [-89.6, 36.5, -81.9, 39.2] },
  { id: 'ortrip', label: 'OR-TRIPCHECK', bbox: [-124.6, 41.9, -116.5, 46.3] },
  { id: 'iadot', label: 'IADOT', bbox: [-96.7, 40.4, -90.1, 43.5] },
  { id: 'idot', label: 'IDOT', bbox: [-91.5, 36.9, -87.5, 42.5] },
  { id: 'wsdotarc', label: 'WSDOT-ARC', bbox: [-124.8, 45.5, -116.9, 49.1] },
  { id: 'modot', label: 'MODOT', bbox: [-95.8, 35.9, -89.1, 40.6] },
  { id: 'mdchart', label: 'MD-CHART', bbox: [-79.5, 37.9, -75.0, 39.8] },
  { id: 'atd', label: 'ATD', bbox: [-98.0, 30.1, -97.6, 30.5] },
  { id: 'mctx', label: 'MCTX', bbox: [-95.8, 30.0, -95.2, 30.5] },
  { id: 'mto', label: 'MTO', bbox: [-95.2, 41.7, -74.3, 56.9] },
  { id: 'nzta', label: 'NZTA', bbox: [166.0, -47.5, 178.6, -34.4] },
  { id: 'txdot', label: 'TXDOT', bbox: [-106.6, 25.8, -93.5, 36.6] },
  { id: 'cdot', label: 'CDOT', bbox: [-109.1, 36.9, -102.0, 41.0] },
  { id: 'hidot', label: 'HI-DOT', bbox: [-160.3, 18.9, -154.8, 22.3] },
  { id: 'la511', label: 'LA-511', bbox: [-91.4, 30.2, -90.8, 30.7] },
  { id: 'utibi', label: 'UT-IBI', bbox: [-114.1, 36.9, -109.0, 42.0] },
  { id: 'carsmn', label: 'CARS-MN', bbox: [-97.3, 43.4, -89.4, 49.1] },
  { id: 'carsin', label: 'CARS-IN', bbox: [-88.1, 37.7, -84.8, 41.8] },
  { id: 'carsks', label: 'CARS-KS', bbox: [-102.1, 36.9, -94.6, 40.0] },
  { id: 'carsma', label: 'CARS-MA', bbox: [-73.5, 41.2, -69.9, 42.9] },
  { id: 'carsne', label: 'CARS-NE', bbox: [-104.1, 39.9, -95.3, 43.0] },
];

export const CAMERA_COVERAGE_LINE =
  'NEW YORK CITY + CALIFORNIA + GEORGIA + FLORIDA + KENTUCKY + OREGON + IOWA + ILLINOIS + WASHINGTON + MISSOURI + MARYLAND + TEXAS (STATEWIDE) + COLORADO + HAWAII + LOUISIANA (BATON ROUGE) + UTAH (10 FEATURED) + MINNESOTA + INDIANA + KANSAS + MASSACHUSETTS + NEBRASKA + LONDON + ONTARIO + NEW ZEALAND + WINDY WEBCAMS (WORLDWIDE)';

/** One camera source from the registry. */
export type CameraSource = (typeof CAMERA_SOURCES)[number];
