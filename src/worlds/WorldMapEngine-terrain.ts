/* ---- terrain hillshade (v222) ----
 * AWS Terrain Tiles serve terrarium PNGs: elevation (metres) is
 * encoded per pixel as (R*256 + G + B/256) - 32768. The bucket
 * returns Access-Control-Allow-Origin: * (verified 2026-11-25),
 * so the browser can read the pixels. A standard 315°/45° hillshade
 * is computed from the elevation grid; flat ground (slope ~ 0)
 * renders fully transparent, lit slopes faint white, shadowed
 * slopes dark — the shade is an overlay, never a replacement for
 * the base. Native terrarium zoom is z15; past that the z15 tile
 * is reused at the larger mesh size (over-zoom, labelled). */
export const TERRAIN_TILE_URL =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
export const TERRAIN_MAX_ZOOM = 15;

export function decodeTerrariumToHillshade(img: HTMLImageElement, cellSizeM: number): HTMLCanvasElement | null {
  const S = 256;
  const src = document.createElement('canvas');
  src.width = S;
  src.height = S;
  const sctx = src.getContext('2d');
  if (!sctx) return null;
  sctx.drawImage(img, 0, 0);
  let data: Uint8ClampedArray;
  try {
    data = sctx.getImageData(0, 0, S, S).data;
  } catch {
    return null; // tainted canvas — the tile is unusable, not an error
  }
  // Elevation grid, one value per pixel.
  const elev = new Float32Array(S * S);
  for (let i = 0; i < S * S; i += 1) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    elev[i] = r * 256 + g + b / 256 - 32768;
  }
  const out = document.createElement('canvas');
  out.width = S;
  out.height = S;
  const octx = out.getContext('2d');
  if (!octx) return null;
  const imgData = octx.createImageData(S, S);
  const od = imgData.data;
  // Hillshade: sun azimuth 315°, altitude 45°. cellSizeM is the
  // ground metres per pixel at this tile zoom (passed in by the
  // caller) — the shade needs relative relief, not survey precision.
  const az = (315 * Math.PI) / 180;
  const alt = (45 * Math.PI) / 180;
  const cosAlt = Math.cos(alt);
  const sinAlt = Math.sin(alt);
  for (let y = 0; y < S; y += 1) {
    for (let x = 0; x < S; x += 1) {
      const i = y * S + x;
      const xl = elev[y * S + Math.max(0, x - 1)];
      const xr = elev[y * S + Math.min(S - 1, x + 1)];
      const yt = elev[Math.max(0, y - 1) * S + x];
      const yb = elev[Math.min(S - 1, y + 1) * S + x];
      const dzdx = (xr - xl) / (2 * cellSizeM);
      const dzdy = (yb - yt) / (2 * cellSizeM);
      const slope = Math.atan(Math.hypot(dzdx, dzdy));
      const aspect = Math.atan2(dzdy, -dzdx);
      const shade =
        sinAlt * Math.cos(slope) + cosAlt * Math.sin(slope) * Math.cos(az - aspect);
      const s01 = Math.max(0, Math.min(1, (shade + 1) / 2));
      const o = i * 4;
      if (s01 > 0.5) {
        // Lit slope: faint white, stronger the steeper the light.
        od[o] = 255;
        od[o + 1] = 255;
        od[o + 2] = 255;
        od[o + 3] = Math.round((s01 - 0.5) * 2 * 46);
      } else if (s01 < 0.5) {
        // Shadowed slope: dark, stronger the deeper the shadow.
        od[o] = 0;
        od[o + 1] = 0;
        od[o + 2] = 0;
        od[o + 3] = Math.round((0.5 - s01) * 2 * 140);
      } else {
        od[o + 3] = 0; // flat — fully transparent
      }
    }
  }
  octx.putImageData(imgData, 0, 0);
  return out;
}
