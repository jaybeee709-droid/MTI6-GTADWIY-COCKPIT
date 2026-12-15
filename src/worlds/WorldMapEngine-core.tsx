import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Minus, Plus, RotateCcw } from 'lucide-react';

import { MTI6_MAP, zoomLevelFor } from '../tokens';
import { WorldData, projectLat, unprojectLat, type MapBaseStyle } from '../world-data';
import { buildFloorCanvas } from './WorldMapEngine-floor';
import { INITIAL_VIEW, TILT_MIN_PERSP_DEG, clampView, projectPoint } from './WorldMapEngine-math';
import { buildNightCanvas } from './WorldMapEngine-night';
import { useMapGestures } from './WorldMapEngine-gestures';
import { useMapScene } from './WorldMapEngine-scene';
import { useMapTiles } from './WorldMapEngine-tiles';
import type {
  MapEngineStatus,
  ShadeEntry,
  ThreeRefs,
  TileEntry,
  ViewState,
  WorldMapEngineProps,
} from './WorldMapEngine-types';

// Split in v267: pure helpers live in WorldMapEngine-math / -floor /
// -night / -terrain, tile sync in -tiles, three.js setup in -scene and
// gestures in -gestures; this file composes them. No behaviour change.
/* Flat world map engine (Phase 2, step 3 — owner directive 2026-11-23).
 *
 * THE MAP IS THE INTERFACE: a three.js WebGL plane under an
 * OrthographicCamera looking straight down — and, since v239, a
 * PerspectiveCamera that takes over whenever the pitch is at or
 * past 5°, so the map tilts down to water level and orbits the
 * focus point. The plane carries, bottom to top: the vendored
 * Natural Earth VECTOR FLOOR (rendered to a texture — always
 * present, works offline, the map is never blank), then keyless
 * OSM raster tiles resolved through WorldData.baseMap,
 * fetched ON SETTLE only (debounced after the gesture ends), viewport
 * tiles only. Markers are DOM elements positioned by projection —
 * keyboard-focusable, screen-reader labelled, 44px touch targets.
 *
 * Projection is Web Mercator in degree units (see world-data.ts):
 * OSM tiles are Mercator, so the floor is Mercator too — an
 * equirectangular floor under Mercator tiles would drift off the
 * coastlines. Zoom is CONTINUOUS; the ten named levels are UI labels
 * read from MTI6_ZOOM_BREAKPOINTS (owner decision D5).
 *
 * HARD RULE: a record with no verified location is never placed here.
 * Markers arrive only through props from layer code that holds a real
 * location; this engine ships with none.
 */

export const WorldMapEngine: React.FC<WorldMapEngineProps> = ({
  markers = [],
  onViewChange,
  onStatusChange,
  onMarkerSelect,
  focusPoint = null,
  baseStyle = 'streets',
  terrain = 'off',
  floorMode = 'filled',
  defaultMarkerColor,
  markerPulse = false,
  night = true,
  simTime = null,
  cinematic = false,
  links = [],
  ringMarkerId,
  onMapTap,
  tilt = 0,
  yaw = 0,
  onTiltChange,
}) => {

  const wrapRef = useRef<HTMLDivElement | null>(null);
  // v231 — the tap callback lives in a ref so the gesture
  // effect (mounted once) always calls the latest handler.
  const onMapTapRef = useRef(onMapTap);
  onMapTapRef.current = onMapTap;
  // v239 — tilt/orbit: the pitch/heading live in refs so the
  // render loop, the gesture handlers and the drift interval
  // always read the latest values without re-subscribing; the
  // change callback lives in a ref for the same reason.
  const tiltRef = useRef(tilt);
  tiltRef.current = tilt;
  const yawRef = useRef(yaw);
  yawRef.current = yaw;
  const onTiltChangeRef = useRef(onTiltChange);
  onTiltChangeRef.current = onTiltChange;
  const glRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState<ViewState>(INITIAL_VIEW);
  const [engineDown, setEngineDown] = useState(false);

  // v222 — hillshade tile cache (parallel to the raster cache).
  const shadeRef = useRef<Map<string, ShadeEntry>>(new Map());
  const shadeLoadingRef = useRef<Set<string>>(new Set());
  const shadeFailedRef = useRef<Set<string>>(new Set());
  const terrainStateRef = useRef<MapEngineStatus['terrain']>('OFF');
  // v222 — tile source changes (streets <-> satellite <-> floor) must
  // clear the raster cache: tile keys are z/x/y and would otherwise
  // show the old source's tiles under the new one.
  const lastBaseStyleRef = useRef<MapBaseStyle>(baseStyle);
  const baseStyleRef = useRef(baseStyle);
  baseStyleRef.current = baseStyle;
  const terrainRef = useRef(terrain);
  terrainRef.current = terrain;
  const floorMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  // v223 — wireframe floor: rebuild the floor texture when the
  // Globe Designer switches the floor mode.
  useEffect(() => {
    const mat = floorMatRef.current;
    if (!mat) return;
    const canvas = buildFloorCanvas(floorMode === 'wireframe');
    if (!canvas) return;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    mat.map?.dispose();
    mat.map = tex;
    mat.needsUpdate = true;
  }, [floorMode]);

  // Geocode focus lives with applyView below (v228 fly-to) —
  // the old instant focus effect was removed, not duplicated.

  const viewRef = useRef(view);
  const sizeRef = useRef(size);
  const threeRef = useRef<ThreeRefs | null>(null);
  const tilesRef = useRef<Map<string, TileEntry>>(new Map());
  const loadingRef = useRef<Set<string>>(new Set());
  const failedRef = useRef<Set<string>>(new Set());
  const statusRef = useRef<MapEngineStatus>({
    base: 'FLOOR',
    tileZoom: 0,
    tilesLoaded: 0,
    tilesFailed: 0,
    overZoom: false,
    nativeTileZoom: 19,
    terrain: 'OFF',
    shadeTiles: 0,
    night: true,
    simTime: null,
    cinematic: false,
  });

  // v224 — night plane refs + toggle + 5-minute refresh. The plane
  // is created in the setup effect; these effects only drive it.
  const nightMeshRef = useRef<THREE.Mesh | null>(null);
  const nightRef = useRef(night);
  nightRef.current = night;
  // v228 — time travel + cinematic refs (mirror the props so the
  // interval and the animation loop always read the latest value
  // without re-subscribing).
  const simTimeRef = useRef<number | null>(simTime);
  simTimeRef.current = simTime;
  const cinematicRef = useRef(cinematic);
  cinematicRef.current = cinematic;
  const flyAnimRef = useRef<number | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const mesh = nightMeshRef.current;
    if (mesh) mesh.visible = night;
    statusRef.current = { ...statusRef.current, night };
    onStatusChange?.(statusRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [night]);
  useEffect(() => {
    const id = window.setInterval(() => {
      const mesh = nightMeshRef.current as (THREE.Mesh & { material: THREE.MeshBasicMaterial }) | null;
      if (!mesh || !nightRef.current) return;
      // v228 — a simulated time drives the terminator instead of
      // now; live time refreshes every 5 minutes as before.
      const canvas = buildNightCanvas(new Date(simTimeRef.current ?? Date.now()));
      if (!canvas) return;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      mesh.material.map?.dispose();
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
    }, 300000);
    return () => window.clearInterval(id);
  }, []);
  // v228 — time travel: rebuild the night canvas immediately when
  // the simulated time changes (the 5-minute interval only keeps
  // live time fresh), and report the simulated time in status.
  useEffect(() => {
    const mesh = nightMeshRef.current as (THREE.Mesh & { material: THREE.MeshBasicMaterial }) | null;
    if (mesh && nightRef.current) {
      const canvas = buildNightCanvas(new Date(simTime ?? Date.now()));
      if (canvas) {
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        mesh.material.map?.dispose();
        mesh.material.map = tex;
        mesh.material.needsUpdate = true;
      }
    }
    statusRef.current = { ...statusRef.current, simTime };
    onStatusChange?.(statusRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simTime]);
  // v228 — cinematic: report the camera state in status.
  useEffect(() => {
    statusRef.current = { ...statusRef.current, cinematic };
    onStatusChange?.(statusRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cinematic]);

  const applyView = (next: ViewState) => {
    const clamped = clampView(next, sizeRef.current.w, sizeRef.current.h);
    viewRef.current = clamped;
    setView(clamped);
  };

  // v228 — cinematic fly-to: when cinematic is on, a new focus
  // glides to its point over ~1.2 s (easeInOutCubic) instead of
  // jumping; when off, the jump is instant (the old behaviour).
  // A newer focus, a drag, or cinematic switching off cancels
  // the glide in flight. (This effect replaces the old instant
  // focus effect that lived above applyView.)
  const lastFocusNonce = useRef(0);
  useEffect(() => {
    if (!focusPoint) return;
    if (focusPoint.nonce === lastFocusNonce.current) return;
    lastFocusNonce.current = focusPoint.nonce;
    const target = { cx: focusPoint.lon, cy: projectLat(focusPoint.lat), zoom: 11 };
    if (flyAnimRef.current !== null) {
      cancelAnimationFrame(flyAnimRef.current);
      flyAnimRef.current = null;
    }
    if (!cinematicRef.current) {
      applyView(target);
      return;
    }
    const start = viewRef.current;
    const startTime = performance.now();
    const dur = 1200;
    const tick = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - startTime) / dur));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      applyView({
        cx: start.cx + (target.cx - start.cx) * e,
        cy: start.cy + (target.cy - start.cy) * e,
        zoom: start.zoom + (target.zoom - start.zoom) * e,
      });
      if (p < 1 && cinematicRef.current) {
        flyAnimRef.current = requestAnimationFrame(tick);
      } else {
        flyAnimRef.current = null;
      }
    };
    flyAnimRef.current = requestAnimationFrame(tick);
    return () => {
      if (flyAnimRef.current !== null) {
        cancelAnimationFrame(flyAnimRef.current);
        flyAnimRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusPoint]);

  // v228 — cinematic drift: while cinematic is on, the view
  // centre drifts slowly eastward (~0.07°/s — a slow camera,
  // not data). It pauses while the user drags, while a fly-to
  // is running, and the moment cinematic switches off. Applied
  // at most every 100 ms so the engine is not re-rendered
  // every frame.
  // v239 — tilted, the drift becomes an ORBIT: the camera
  // circles the focus point at 1°/s instead of sliding east,
  // so WATER LEVEL + CINEMATIC reads as circling the land.
  useEffect(() => {
    if (!cinematic) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const step = (t: number) => {
      const dt = Math.min(100, t - last);
      last = t;
      acc += dt;
      if (acc >= 100 && !draggingRef.current && flyAnimRef.current === null) {
        if (tiltRef.current >= TILT_MIN_PERSP_DEG) {
          const nextYaw = (yawRef.current + 1 * (acc / 1000) + 360) % 360;
          onTiltChangeRef.current?.(tiltRef.current, nextYaw);
        } else {
          const v = viewRef.current;
          applyView({ ...v, cx: v.cx + 0.0072 * (acc / 100) });
        }
        acc = 0;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cinematic]);

  useMapScene({
    glRef,
    threeRef,
    tilesRef,
    shadeRef,
    floorMatRef,
    nightMeshRef,
    nightRef,
    simTime,
    setEngineDown,
    statusRef,
    onStatusChange,
    viewRef,
    sizeRef,
    tiltRef,
    yawRef,
  });

  /* ---- sizing ---- */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const applySize = (width: number, height: number) => {
      const next = { w: Math.max(0, width), h: Math.max(0, height) };
      sizeRef.current = next;
      setSize(next);
      const t = threeRef.current;
      if (t && next.w > 0 && next.h > 0) t.renderer.setSize(next.w, next.h);
      // Re-clamp the centre for the new aspect.
      viewRef.current = clampView(viewRef.current, next.w, next.h);
      setView(viewRef.current);
    };
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver((entries) => {
        const rect = entries[0].contentRect;
        applySize(rect.width, rect.height);
      });
      ro.observe(wrap);
      return () => ro.disconnect();
    }
    // Fallback for environments without ResizeObserver (e.g. jsdom):
    // measure once and on window resize. Sizing is an enhancement —
    // its absence must never take the screen down.
    const measure = () => {
      const rect = wrap.getBoundingClientRect();
      applySize(rect.width, rect.height);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  /* ---- report the view upward ---- */
  useEffect(() => {
    onViewChange?.({
      lon: view.cx,
      lat: unprojectLat(view.cy),
      zoom: view.zoom,
      level: zoomLevelFor(view.zoom),
      tilt: tiltRef.current,
      yaw: yawRef.current,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  useMapTiles({
    threeRef,
    tilesRef,
    loadingRef,
    failedRef,
    shadeRef,
    shadeLoadingRef,
    shadeFailedRef,
    terrainStateRef,
    statusRef,
    viewRef,
    sizeRef,
    baseStyleRef,
    terrainRef,
    lastBaseStyleRef,
    tiltRef,
    nightRef,
    simTimeRef,
    cinematicRef,
    view,
    size,
    engineDown,
    baseStyle,
    terrain,
    onStatusChange,
  });

  useMapGestures({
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
  });

  const level = zoomLevelFor(view.zoom);
  const attribution = WorldData.baseMapStyle(baseStyle).attribution;

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      className="relative h-full w-full touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#00B7FF]/70"
      style={{ backgroundColor: MTI6_MAP.oceanDeep }}
      aria-label="Flat world map, full screen. Drag to pan anywhere, scroll or pinch to zoom anywhere, double-click zooms in, shift double-click zooms out, plus/minus and arrow keys work when focused. When tilted, drag rotates the view instead."
    >
      <div ref={glRef} className="absolute inset-0" />

      {engineDown && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <p className="max-w-sm font-mono text-[11px] text-[#B8B8B8]">
            MAP ENGINE UNAVAILABLE IN THIS ENVIRONMENT — WebGL is required for the
            flat map. Geography data is vendored locally; nothing was fetched.
          </p>
        </div>
      )}

      {/* DOM markers, positioned by projection. 44px targets. */}
      <div className="pointer-events-none absolute inset-0">
        {/* v225 — relationship links: focus ↔ nearby node, drawn
            in the same % space as the markers (viewBox 0 0 100 100
            maps 1:1 to the container; off-screen ends are clipped
            by the SVG bounds). */}
        {links.length > 0 && size.w > 0 && (
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {links.map((l) => {
              // v239 — endpoints go through the same projection
              // as the markers, so the lines track the map in
              // tilt mode too; a line with an end off-screen
              // (behind the camera) is not drawn.
              const from = projectPoint(l.from.lon, l.from.lat, view, size.w, size.h, tilt, yaw);
              const to = projectPoint(l.to.lon, l.to.lat, view, size.w, size.h, tilt, yaw);
              if (!from || !to) return null;
              return (
                <line
                  key={l.id}
                  x1={from.left}
                  y1={from.top}
                  x2={to.left}
                  y2={to.top}
                  vectorEffect="non-scaling-stroke"
                  stroke={defaultMarkerColor ?? MTI6_MAP.marker}
                  strokeWidth={1.5}
                  strokeOpacity={0.65}
                  strokeDasharray="4 3"
                />
              );
            })}
          </svg>
        )}
        {size.w > 0 &&
          markers.map((m) => {
            // v239 — markers project through the active camera,
            // so they stay pinned to the ground in tilt mode.
            const p = projectPoint(m.lon, m.lat, view, size.w, size.h, tilt, yaw);
            if (!p) return null;
            const { left, top } = p;
            if (left < -5 || left > 105 || top < -5 || top > 105) return null;
            const color = m.color ?? defaultMarkerColor ?? MTI6_MAP.marker;
            return (
              <button
                key={m.id}
                type="button"
                aria-label={m.label}
                title={m.label}
                onClick={() => onMarkerSelect?.(m)}
                className={`pointer-events-auto absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center${markerPulse ? ' mti6-marker-pulse' : ''}${m.id === ringMarkerId ? ' mti6-marker-ring' : ''}`}
                style={{ left: `${left}%`, top: `${top}%` }}
              >
                <span
                  className="block h-3 w-3 rounded-full border-2"
                  style={{ backgroundColor: color, borderColor: MTI6_MAP.oceanDeep }}
                />
              </button>
            );
          })}
      </div>

      {/* Zoom level chip */}
      <div className="pointer-events-none absolute right-2 top-2 rounded border border-white/15 bg-[#0b0b0b]/85 min-h-[44px] px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
        <span className="font-semibold text-white">{level}</span> · z{view.zoom.toFixed(1)}
      </div>

      {/* Attribution — required by the OSM tile policy, and honest
          about the floor beneath the tiles. */}
      <div className="pointer-events-none absolute bottom-1 left-2 font-mono text-[10px] text-white/60">
        {attribution} · Floor: Natural Earth (public domain)
      </div>

      {/* Zoom controls + slider: zoom from anywhere, z0 world to z21 location */}
      <div className="absolute bottom-2 right-2 flex flex-col items-center gap-1">
        <input type="range" min={0} max={21} step={0.1} value={view.zoom}
          aria-label="Zoom level"
          onChange={(e) => applyView({ ...viewRef.current, zoom: Number(e.target.value) })}
          className="h-28 w-11 cursor-pointer accent-[#00B7FF] [writing-mode:vertical-lr] [direction:rtl]" />
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => applyView({ ...viewRef.current, zoom: viewRef.current.zoom + 1 })}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#101010]/90 text-white hover:border-[#00B7FF]/60"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => applyView({ ...viewRef.current, zoom: viewRef.current.zoom - 1 })}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#101010]/90 text-white hover:border-[#00B7FF]/60"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Reset view"
          onClick={() => {
            applyView(INITIAL_VIEW);
            // v239 — a reset also returns the camera to top-down.
            onTiltChangeRef.current?.(0, 0);
          }}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#101010]/90 text-white hover:border-[#00B7FF]/60"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
