import type * as THREE from 'three';

import type { MTI6ZoomLevel } from '../tokens';
import type { MapBaseStyle } from '../world-data';

export interface MapMarker {
  id: string;
  lon: number;
  lat: number;
  label: string;
  color?: string;
}

export interface MapViewReport {
  lon: number;
  lat: number;
  zoom: number;
  level: MTI6ZoomLevel;
  // v239 — tilt/orbit: the camera pitch (0 = straight down) and
  // heading (0 = north up) the globe reports in its panel.
  tilt: number;
  yaw: number;
}

export interface MapEngineStatus {
  base: 'RASTER' | 'FLOOR' | 'ENGINE_UNAVAILABLE';
  tileZoom: number;
  tilesLoaded: number;
  tilesFailed: number;
  // v222 — deep zoom + terrain honesty: overZoom is true when the
  // view zoom is past the tile source's native max (the native tiles
  // are scaled up and the panel says so); terrain reports the
  // hillshade layer's own state.
  overZoom: boolean;
  nativeTileZoom: number;
  terrain: 'OFF' | 'HILLSHADE' | 'LOADING' | 'FAILED';
  shadeTiles: number;
  // v224 — day/night terminator: true while the night plane is on.
  night: boolean;
  // v228 — time travel + cinematic: the simulated epoch ms the
  // terminator is computed for (null = live), and whether the
  // cinematic camera (drift + smooth fly-to) is running.
  simTime: number | null;
  cinematic: boolean;
}

export type MapTerrainMode = 'off' | 'hillshade';

export interface WorldMapEngineProps {
  markers?: MapMarker[];
  onViewChange?: (view: MapViewReport) => void;
  onStatusChange?: (status: MapEngineStatus) => void;
  onMarkerSelect?: (marker: MapMarker) => void;
  // Geocode focus (v170): when nonce changes, centre the view on
  // the point at City zoom (D5: z10–12). Points only ever come
  // from a real provider result — never from a guess.
  focusPoint?: { lon: number; lat: number; nonce: number } | null;
  // v222 — map-view selector: base style and terrain hillshade.
  baseStyle?: MapBaseStyle;
  terrain?: MapTerrainMode;
  // v223 — Visual Universe: wireframe floor (Globe Designer) and
  // the route colour / pulse for markers.
  floorMode?: 'filled' | 'wireframe' | 'landmask';
  defaultMarkerColor?: string;
  markerPulse?: boolean;
  // v224 — Living World: day/night terminator (default on).
  night?: boolean;
  // v228 — Time travel: an epoch-ms the terminator is computed
  // for instead of now (null = live). Cinematic: slow drift +
  // smooth fly-to camera (camera work only, never data).
  simTime?: number | null;
  cinematic?: boolean;
  // v225 — Place Intelligence: relationship links drawn on the
  // map between two real points (focus ↔ nearby node), plus a
  // ring on the focused marker. Coordinates are projected with
  // the same math as the markers, so lines track the map.
  links?: { id: string; from: { lon: number; lat: number }; to: { lon: number; lat: number } }[];
  ringMarkerId?: string;
  // v231 — Command Mode "What's here?": a tap on empty map
  // (not a marker, not a drag) reports the geographic point.
  onMapTap?: (p: { lat: number; lon: number }) => void;
  // v239 — tilt/orbit: camera pitch in degrees (0 = straight
  // down, 75 = near water level) and heading in degrees
  // (0 = north up, clockwise). The globe owns the values and
  // persists them; the engine reports drag changes back.
  tilt?: number;
  yaw?: number;
  onTiltChange?: (tilt: number, yaw: number) => void;
}

export interface ViewState {
  cx: number; // centre, projected x (= lon)
  cy: number; // centre, projected y (Mercator degree units)
  zoom: number; // continuous; integer part ≈ slippy tile zoom
}

export interface ShadeEntry {
  mesh: THREE.Mesh;
  loaded: boolean;
}

export interface TileEntry {
  mesh: THREE.Mesh;
  loaded: boolean;
}

export interface ThreeRefs {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  // v239 — the tilt camera: same scene, used whenever the
  // pitch is at or past 5°.
  persp: THREE.PerspectiveCamera;
  tileGroup: THREE.Group;
  shadeGroup: THREE.Group;

}
