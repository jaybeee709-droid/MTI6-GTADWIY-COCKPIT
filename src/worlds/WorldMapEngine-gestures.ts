import { useEffect } from 'react';
import * as THREE from 'three';

import { unprojectLat } from '../world-data';
import {
  TILT_MAX_DEG,
  TILT_MIN_PERSP_DEG,
  halfExtents,
  placePerspCamera,
} from './WorldMapEngine-math';
import type { ViewState } from './WorldMapEngine-types';

export interface MapGesturesContext {
  wrapRef: { current: HTMLDivElement | null };
  viewRef: { current: ViewState };
  sizeRef: { current: { w: number; h: number } };
  tiltRef: { current: number };
  yawRef: { current: number };
  onTiltChangeRef: { current: ((tilt: number, yaw: number) => void) | undefined };
  onMapTapRef: { current: ((p: { lat: number; lon: number }) => void) | undefined };
  draggingRef: { current: boolean };
  flyAnimRef: { current: number | null };
  applyView: (next: ViewState) => void;
}

/** Gestures: drag pan, wheel zoom-to-cursor, pinch, dblclick — moved
 * verbatim from WorldMapEngine. */
export function useMapGestures(ctx: MapGesturesContext): void {
  const {
    wrapRef,
    viewRef,
    sizeRef,
    tiltRef,
    yawRef,
    onTiltChangeRef,
    onMapTapRef,
    draggingRef,
    flyAnimRef,
    applyView,
  } = ctx;
  /* ---- gestures: drag pan, wheel zoom-to-cursor, pinch, dblclick ---- */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist = 0;
    // v231 — the press that may become a tap: its position,
    // time, and whether it started on a button (a marker or a
    // control — those keep their own clicks, never a map tap).
    let downAt: { x: number; y: number; t: number; onButton: boolean } | null = null;

    const worldAt = (px: number, py: number) => {
      const v = viewRef.current;
      const { w, h } = sizeRef.current;
      if (tiltRef.current >= TILT_MIN_PERSP_DEG && w > 0 && h > 0) {
        // v239 — tilted: raycast the screen point through the
        // perspective camera onto the z=0 plane. A ray that
        // misses the plane (sky above the horizon) falls back
        // to the view centre.
        const cam = new THREE.PerspectiveCamera();
        placePerspCamera(cam, v, w, h, tiltRef.current, yawRef.current);
        const ndc = new THREE.Vector2((px / w) * 2 - 1, 1 - (py / h) * 2);
        const ray = new THREE.Raycaster();
        ray.setFromCamera(ndc, cam);
        const hit = new THREE.Vector3();
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        if (ray.ray.intersectPlane(plane, hit)) return { wx: hit.x, wy: hit.y };
        return { wx: v.cx, wy: v.cy };
      }
      const { halfW, halfH } = halfExtents(v, w, h);
      return {
        wx: v.cx + (px / w - 0.5) * 2 * halfW,
        wy: v.cy + (0.5 - py / h) * 2 * halfH,
      };
    };
    const zoomAt = (px: number, py: number, nextZoom: number) => {
      const v = viewRef.current;
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;
      const { wx, wy } = worldAt(px, py);
      const clampedZoom = Math.max(0, Math.min(21, nextZoom));
      const { halfW, halfH } = halfExtents({ ...v, zoom: clampedZoom }, w, h);
      applyView({
        cx: wx - (px / w - 0.5) * 2 * halfW,
        cy: wy - (0.5 - py / h) * 2 * halfH,
        zoom: clampedZoom,
      });
    };

    const onPointerDown = (e: PointerEvent) => {
      // v231 — tap positions come from client coords against
      // the wrap's box, not offsetX: the press may land on the
      // canvas child (its own offset origin) while the release
      // retargets to the wrap under pointer capture, and the two
      // origins disagree by the canvas offset.
      const rect = wrap.getBoundingClientRect();
      pointers.set(e.pointerId, { x: e.clientX - rect.left, y: e.clientY - rect.top });
      wrap.setPointerCapture(e.pointerId);
      downAt = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        t: Date.now(),
        onButton: (e.target as HTMLElement | null)?.closest?.('button') !== null,
      };
      // v228 — a drag takes the camera from cinematic: stop any
      // fly-to in flight and mark the drag so the drift pauses.
      draggingRef.current = true;
      if (flyAnimRef.current !== null) {
        cancelAnimationFrame(flyAnimRef.current);
        flyAnimRef.current = null;
      }
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        lastPinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      // v231 — same wrap-relative client coords as pointerdown:
      // offsetX changes origin between the canvas child and the
      // wrap under pointer capture, which would jump the pan.
      const rect = wrap.getBoundingClientRect();
      const now = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      pointers.set(e.pointerId, now);
      const v = viewRef.current;
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;
      if (pointers.size === 1) {
        if (tiltRef.current >= TILT_MIN_PERSP_DEG) {
          // v239 — tilted, a drag ROTATES instead of panning:
          // sideways turns the heading, up/down raises or
          // lowers the pitch (0–75°). Panning returns at
          // tilt 0 — the TOP VIEW button is one tap away.
          const nextYaw = (yawRef.current + (now.x - prev.x) * 0.3 + 360) % 360;
          const nextTilt = Math.max(
            0,
            Math.min(TILT_MAX_DEG, tiltRef.current - (now.y - prev.y) * 0.15),
          );
          onTiltChangeRef.current?.(nextTilt, nextYaw);
        } else {
          const { halfW, halfH } = halfExtents(v, w, h);
          applyView({
            ...v,
            cx: v.cx - ((now.x - prev.x) / w) * 2 * halfW,
            cy: v.cy + ((now.y - prev.y) / h) * 2 * halfH,
          });
        }
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (lastPinchDist > 0 && dist > 0) {
          zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, v.zoom + Math.log2(dist / lastPinchDist));
        }
        lastPinchDist = dist;
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      // v231 — a tap is a short, near-motionless single-pointer
      // press on empty map (not on a marker or control button,
      // not a drag, not a pinch). It reports the geographic
      // point so the globe can answer "What's here?".
      if (downAt && pointers.size === 1 && !downAt.onButton) {
        const rect = wrap.getBoundingClientRect();
        const moved = Math.hypot(e.clientX - rect.left - downAt.x, e.clientY - rect.top - downAt.y);
        if (moved < 6 && Date.now() - downAt.t < 500) {
          const { wx, wy } = worldAt(downAt.x, downAt.y);
          onMapTapRef.current?.({ lat: unprojectLat(wy), lon: wx });
        }
      }
      downAt = null;
      pointers.delete(e.pointerId);
      lastPinchDist = 0;
      if (pointers.size === 0) draggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(e.offsetX, e.offsetY, viewRef.current.zoom - e.deltaY * 0.0025);
    };
    const onDblClick = (e: MouseEvent) => {
      zoomAt(e.offsetX, e.offsetY, viewRef.current.zoom + (e.shiftKey ? -1 : 1));
    };

    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerup', onPointerUp);
    wrap.addEventListener('pointercancel', onPointerUp);
    const onKey = (e: KeyboardEvent) => {
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;
      const v = viewRef.current;
      if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(w / 2, h / 2, v.zoom + 1); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomAt(w / 2, h / 2, v.zoom - 1); }
      else if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        const { halfW, halfH } = halfExtents(v, w, h);
        const dx = e.key === 'ArrowLeft' ? -0.25 : e.key === 'ArrowRight' ? 0.25 : 0;
        const dy = e.key === 'ArrowUp' ? 0.25 : e.key === 'ArrowDown' ? -0.25 : 0;
        applyView({ ...v, cx: v.cx + dx * 2 * halfW, cy: v.cy + dy * 2 * halfH });
      }
    };
    wrap.addEventListener('keydown', onKey);
    wrap.addEventListener('wheel', onWheel, { passive: false });
    wrap.addEventListener('dblclick', onDblClick);
    return () => {
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerup', onPointerUp);
      wrap.removeEventListener('pointercancel', onPointerUp);
      wrap.removeEventListener('keydown', onKey);
      wrap.removeEventListener('wheel', onWheel);
      wrap.removeEventListener('dblclick', onDblClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
