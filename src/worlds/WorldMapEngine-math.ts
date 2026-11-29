import * as THREE from 'three';

import { projectLat } from '../world-data';
import type { ViewState } from './WorldMapEngine-types';

export const WORLD = 360; // projected world is 360 x 360 degree-units
export const INITIAL_VIEW: ViewState = { cx: 0, cy: 20, zoom: 1.15 };
export const SETTLE_MS = 250;
export const TILE_CACHE_MAX = 120;
// v239 — tilt/orbit: the perspective camera's vertical field of
// view; the pitch range; and the smallest pitch that switches
// the engine from the orthographic camera to the perspective
// one (below it the lookAt math with a world-up vector goes
// degenerate, and the top-down framing is identical anyway).
export const TILT_FOV_DEG = 55;
export const TILT_MAX_DEG = 75;
export const TILT_MIN_PERSP_DEG = 5;

export function halfExtents(view: ViewState, w: number, h: number) {
  const halfH = 180 / Math.pow(2, view.zoom);
  const halfW = h > 0 ? halfH * (w / h) : halfH;
  return { halfW, halfH };
}

export function clampView(view: ViewState, w: number, h: number): ViewState {
  // v222 — deep zoom: the cap is 21 (Google Maps street level).
  // Tile sources serve natively to z19 (terrain to z15); past that
  // the native tiles are scaled up and the panel labels it
  // OVER-ZOOM. The named Location level (D5, maxZoom 20) still
  // reads 'Location' at 21 — zoomLevelFor falls through to it.
  const zoom = Math.max(0, Math.min(21, view.zoom));
  const { halfW, halfH } = halfExtents({ ...view, zoom }, w, h);
  const cx = halfW >= 180 ? 0 : Math.max(-(180 - halfW), Math.min(180 - halfW, view.cx));
  const cy = halfH >= 180 ? 0 : Math.max(-(180 - halfH), Math.min(180 - halfH, view.cy));
  return { cx, cy, zoom };
}

/* ---- v239 — tilt/orbit: perspective camera placement ----
 * One function positions a perspective camera over the focus
 * point, shared by the render loop and the DOM-marker
 * projection so the two can never disagree. Pitch is measured
 * from vertical (0 = straight down); heading 0 puts the camera
 * south of the focus looking north, so north stays up on
 * screen. The distance keeps the framing at the focus point
 * identical to the top-down view at the same zoom.
 *
 * The layer stack (floor z=0, hillshade z=0.5, tiles z=1,
 * night z=1.5) is built for the orthographic camera sitting
 * 100 units up. A tilted camera at street zoom sits a fraction
 * of a unit above the plane, so those absolute offsets would
 * put the layers kilometres above the camera's far plane. In
 * tilt mode the loop re-seats the three groups just above the
 * floor, scaled to the camera distance (see TILT_LAYER_EPS).
 */
export const TILT_LAYER_EPS = 0.002; // layer offsets, as a share of camera distance

export function placePerspCamera(
  cam: THREE.PerspectiveCamera,
  view: ViewState,
  w: number,
  h: number,
  tiltDeg: number,
  yawDeg: number,
): number {
  const { halfH } = halfExtents(view, w, h);
  const fovRad = (TILT_FOV_DEG * Math.PI) / 180;
  const dist = halfH / Math.tan(fovRad / 2);
  const t = (Math.max(TILT_MIN_PERSP_DEG, tiltDeg) * Math.PI) / 180;
  const y = (yawDeg * Math.PI) / 180;
  cam.fov = TILT_FOV_DEG;
  cam.aspect = w > 0 && h > 0 ? w / h : 1;
  cam.near = dist * 0.01;
  cam.far = dist * 100;
  cam.position.set(
    view.cx + dist * Math.sin(t) * Math.sin(y),
    view.cy - dist * Math.sin(t) * Math.cos(y),
    dist * Math.cos(t),
  );
  cam.up.set(0, 0, 1);
  cam.lookAt(view.cx, view.cy, 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return dist;
}

/** Project a geographic point to screen % through the active
 * camera. Top-down (tilt < 5°) keeps the exact linear math the
 * map has always used; tilted, the point goes through the
 * perspective camera. Returns null when the point is behind
 * the camera or off the screen. */
export function projectPoint(
  lon: number,
  lat: number,
  view: ViewState,
  w: number,
  h: number,
  tiltDeg: number,
  yawDeg: number,
): { left: number; top: number } | null {
  if (tiltDeg < TILT_MIN_PERSP_DEG) {
    const { halfW, halfH } = halfExtents(view, w, h);
    return {
      left: ((lon - (view.cx - halfW)) / (2 * halfW)) * 100,
      top: ((view.cy + halfH - projectLat(lat)) / (2 * halfH)) * 100,
    };
  }
  const cam = new THREE.PerspectiveCamera();
  placePerspCamera(cam, view, w, h, tiltDeg, yawDeg);
  const v = new THREE.Vector3(lon, projectLat(lat), 0).project(cam);
  if (v.z > 1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05) return null;
  return { left: ((v.x + 1) / 2) * 100, top: ((1 - v.y) / 2) * 100 };
}
