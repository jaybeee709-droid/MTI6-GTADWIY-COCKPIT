import { unprojectLat } from '../world-data';

/* ---- day/night terminator (v224, Living World) ----
 * The night side of the planet, computed from real UTC time with
 * the standard NOAA solar-position equations — no provider, no
 * feed, just the clock. A 512² canvas (soft twilight band) is
 * drawn as a translucent plane above the raster (z=1.5), so night
 * falls on streets and satellite imagery alike. Recomputed every
 * 5 minutes; the terminator moves ~1.25° in that time. */
export function buildNightCanvas(now: Date): HTMLCanvasElement | null {
  const S = 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(S, S);
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start) / 86400000);
  const hour = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (hour - 12) / 24);
  const eqtime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const sinDecl = Math.sin(decl);
  const cosDecl = Math.cos(decl);
  const data = img.data;
  for (let py = 0; py < S; py++) {
    const lat = (unprojectLat(180 - (py / S) * 360) * Math.PI) / 180;
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);
    for (let px = 0; px < S; px++) {
      const lon = (px / S) * 360 - 180;
      const tst = hour * 60 + eqtime + 4 * lon;
      let ha = tst / 4 - 180;
      if (ha < -180) ha += 360;
      if (ha > 180) ha -= 360;
      const cosZ = sinLat * sinDecl + cosLat * cosDecl * Math.cos((ha * Math.PI) / 180);
      // Day above +0.08, full night below -0.08, soft twilight between.
      const alpha = cosZ >= 0.08 ? 0 : cosZ <= -0.08 ? 140 : Math.round((140 * (0.08 - cosZ)) / 0.16);
      const i = (py * S + px) * 4;
      data[i] = 2;
      data[i + 1] = 6;
      data[i + 2] = 24;
      data[i + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
