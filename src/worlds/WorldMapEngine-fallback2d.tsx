import React, { useEffect, useMemo, useRef } from 'react';

import { MTI6_MAP } from '../tokens';
import { buildFloorCanvas } from './WorldMapEngine-floor';
import { halfExtents } from './WorldMapEngine-math';
import type { ViewState } from './WorldMapEngine-types';

/* No-WebGL fallback (owner photo 2026-12-26: "MAP ENGINE
 * UNAVAILABLE — WebGL is required"). Devices/browsers without
 * WebGL (or with it blocked) used to get a dead blue screen.
 * Now the same vendored Natural Earth floor canvas the WebGL
 * plane carries is drawn with plain 2D canvas, cropped to the
 * current view — pan/zoom gestures, DOM markers, links and the
 * zoom controls all keep working because they never needed
 * WebGL. Honest limits, labelled on screen: no live raster
 * tiles, no tilt/orbit, no night terminator, no terrain —
 * geography only, nothing fetched. */

export const MapFallback2D: React.FC<{
  view: ViewState;
  size: { w: number; h: number };
  floorMode: 'filled' | 'wireframe';
}> = ({ view, size, floorMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const floor = useMemo(() => {
    if (typeof document === 'undefined' || !('CanvasRenderingContext2D' in window)) return null;
    try {
      return buildFloorCanvas(floorMode === 'wireframe');
    } catch {
      return null; // no 2D canvas either: ocean + honest label
    }
  }, [floorMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.w <= 0 || size.h <= 0) return;
    const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    if (!('CanvasRenderingContext2D' in window)) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try { ctx = canvas.getContext('2d'); } catch { ctx = null; }
    if (!ctx) return;
    ctx.fillStyle = MTI6_MAP.oceanDeep;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!floor) return;
    // Floor canvas spans the full 360x360 projected world;
    // crop the visible window out of it (view is clamped, so
    // the source rect stays inside the canvas).
    const { halfW, halfH } = halfExtents(view, size.w, size.h);
    const S = floor.width;
    const sx = ((view.cx - halfW + 180) / 360) * S;
    const sy = ((180 - (view.cy + halfH)) / 360) * S;
    const sw = ((2 * halfW) / 360) * S;
    const sh = ((2 * halfH) / 360) * S;
    // Wide screens at world zoom see past the plane edge (ocean
    // in WebGL): clamp the source rect and offset the dest so
    // the geography keeps its true position, ocean around it.
    const csx = Math.max(0, sx);
    const csy = Math.max(0, sy);
    const csw = Math.min(S, sx + sw) - csx;
    const csh = Math.min(S, sy + sh) - csy;
    if (csw <= 0 || csh <= 0) return;
    ctx.drawImage(
      floor, csx, csy, csw, csh,
      ((csx - sx) / sw) * canvas.width, ((csy - sy) / sh) * canvas.height,
      (csw / sw) * canvas.width, (csh / sh) * canvas.height,
    );
  }, [floor, view, size]);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="pointer-events-none absolute left-2 top-2 max-w-[70%] rounded border border-white/15 bg-[#0b0b0b]/85 px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
        2D MAP — WebGL unavailable on this device. Built-in geography only;
        no live tiles, tilt, or night layer. Pan and zoom still work.
      </div>
    </>
  );
};
