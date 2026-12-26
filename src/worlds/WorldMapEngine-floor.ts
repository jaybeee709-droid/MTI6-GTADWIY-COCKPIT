import { MTI6_MAP } from '../tokens';
import { getWorldGeo, projectLat } from '../world-data';
import { WORLD } from './WorldMapEngine-math';

/** Render the vendored Natural Earth geography to a canvas texture.
 *  Returns null where no 2D canvas exists (the plane then carries the
 *  flat ocean colour — the floor is a colour before it is a picture).
 *  v223 — wireframe mode: no land fill, bright coastline strokes
 *  only (the Wireframe / Tron globe types). */
export type FloorMode = 'filled' | 'wireframe' | 'landmask';
export function buildFloorCanvas(mode: FloorMode | boolean = 'filled'): HTMLCanvasElement | null {
  const wireframe = mode === true || mode === 'wireframe';
  const landmask = mode === 'landmask';
  const geo = getWorldGeo();
  if (!geo) return null;
  const S = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const x = (lon: number) => ((lon + 180) / WORLD) * S;
  const y = (lat: number) => ((180 - projectLat(lat)) / WORLD) * S;

  if (landmask) { ctx.fillStyle = '#020B18'; ctx.fillRect(0, 0, S, S); }
  const ocean = ctx.createLinearGradient(0, 0, 0, S);
  ocean.addColorStop(0, MTI6_MAP.ocean);
  ocean.addColorStop(1, MTI6_MAP.oceanDeep);
  if (!landmask) { ctx.fillStyle = ocean; ctx.fillRect(0, 0, S, S); }

  // Graticule every 20 degrees (never in landmask: lines only).
  ctx.strokeStyle = MTI6_MAP.graticule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let lon = -160; lon <= 160; lon += 20) {
    ctx.moveTo(x(lon), 0);
    ctx.lineTo(x(lon), S);
  }
  for (let lat = -60; lat <= 60; lat += 20) {
    ctx.moveTo(0, y(lat));
    ctx.lineTo(S, y(lat));
  }
  if (!landmask) ctx.stroke();

  const trace = (rings: number[][]) => {
    ctx.beginPath();
    for (const ring of rings) {
      for (let i = 0; i + 1 < ring.length; i += 2) {
        const px = x(ring[i]);
        const py = y(ring[i + 1]);
        // Antimeridian: break segments jumping >180 lon (Fiji/Russia)
        // instead of hairlining across the whole map.
        if (i === 0 || Math.abs(ring[i] - ring[i - 2]) > 180) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
  };

  if (landmask) {
    // Owner Dec 26: only land edges + dividing lines, electric
    // light dark blue. Countries worldwide, US state lines
    // (only state data vendored — labelled honestly in VIEW).
    ctx.strokeStyle = '#00B7FF';
    ctx.globalAlpha = 0.28; ctx.lineWidth = 3.2;
    for (const c of geo.countries) { trace(c.p); ctx.stroke(); }
    ctx.globalAlpha = 0.95; ctx.lineWidth = 1.4;
    for (const c of geo.countries) { trace(c.p); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(0,140,255,0.65)'; ctx.lineWidth = 0.8; ctx.globalAlpha = 1;
    for (const s of geo.states) { trace(s.p); ctx.stroke(); }
    return canvas;
  }
  if (wireframe) {
    // Wireframe: coastlines only, bright cyan, no fill, no states.
    ctx.strokeStyle = '#00E5FF';
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = 1.5;
    for (const c of geo.countries) {
      trace(c.p);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return canvas;
  }

  // Land fill, then coastlines, then state borders (lines only).
  for (const c of geo.countries) trace(c.p);
  ctx.fillStyle = MTI6_MAP.land;
  ctx.fill();
  ctx.strokeStyle = MTI6_MAP.coastline;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.1;
  for (const c of geo.countries) {
    trace(c.p);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = MTI6_MAP.borderLine;
  ctx.lineWidth = 0.7;
  for (const s of geo.states) {
    trace(s.p);
    ctx.stroke();
  }
  return canvas;
}
