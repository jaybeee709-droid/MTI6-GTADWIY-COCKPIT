/* Weather sky paint — Cesium/Free-Roam sky state painted ONLY
 * from the existing OpenWeather gateway seam
 * (openweather.current, free current-weather tier, measured LIVE
 * via gateway 2026-12-18, dated not remeasured here).
 *
 * Truth rules:
 * - No data, no paint. Missing/unknown condition => NO_DATA and
 *   the sky stays local Cesium atmosphere; weather is never
 *   invented, simulated weather is never labelled real.
 * - The gateway normalizes condition/description/observedAt
 *   only (no cloud %, visibility, or precip volume), so paint
 *   density is a labelled REPRESENTATION of the reported
 *   condition words, never a measured figure. Intensity/band
 *   stay UNKNOWN unless the description itself says
 *   light/heavy/few/scattered/broken/overcast.
 * - Freshness is dated from observedAt: FRESH <=60min, STALE
 *   after, UNKNOWN when observedAt is missing/invalid/future.
 *   Stale paint is labelled STALE, never CURRENT.
 * - One Call (card + pay-per-call) is NEVER enabled or called;
 *   no new key, account, or credits. Tap-only fetch (gateway
 *   quota guard), 10-min in-memory cache per rounded point.
 * - Observation only. CAN_EXECUTE=false. */
export const WEATHER_SKY_CAN_EXECUTE = false;
export const WEATHER_SKY_ACTION = 'openweather.current';
export const WEATHER_SKY_STALE_AFTER_MS = 60 * 60 * 1000;
export const WEATHER_SKY_CACHE_MS = 10 * 60 * 1000;

export type SkyKind = 'CLEAR' | 'CLOUDS' | 'RAIN' | 'DRIZZLE'
  | 'SNOW' | 'THUNDERSTORM' | 'FOG';
export type SkyFreshness = 'FRESH' | 'STALE' | 'UNKNOWN';
export type SkyBand = 'NONE' | 'FEW' | 'SCATTERED' | 'BROKEN'
  | 'OVERCAST' | 'UNKNOWN';
export type SkyIntensity = 'LIGHT' | 'MODERATE' | 'HEAVY' | 'UNKNOWN';

/** Normalized openweather.current data (gateway field names). */
export interface WeatherSkyData {
  name?: unknown; country?: unknown; condition?: unknown;
  description?: unknown; observedAt?: unknown;
  temp?: unknown; humidityPct?: unknown; windSpeed?: unknown;
  windDeg?: unknown;
}
export interface WeatherSkyPaintPlan {
  kind: SkyKind; condition: string; description: string | null;
  place: string | null; observedAt: string | null;
  freshness: SkyFreshness; ageMinutes: number | null;
  cloudBand: SkyBand; intensity: SkyIntensity;
  /* Representation parameters (not measurements). */
  fogDensity: number; cloudPuffs: number; cloudAlpha: number;
  precip: 'none' | 'rain' | 'snow'; precipRate: number;
  brightnessShift: number; saturationShift: number;
  label: string;
}
export type WeatherSkyResult =
  | { state: 'PAINTED'; plan: WeatherSkyPaintPlan; label: string }
  | { state: 'NO_DATA' | 'NOT_CONNECTED'; plan: null; label: string };

const KIND_BY_CONDITION: Record<string, SkyKind> = {
  clear: 'CLEAR', clouds: 'CLOUDS', rain: 'RAIN',
  drizzle: 'DRIZZLE', snow: 'SNOW', thunderstorm: 'THUNDERSTORM',
  mist: 'FOG', fog: 'FOG', haze: 'FOG', smoke: 'FOG',
  dust: 'FOG', sand: 'FOG', ash: 'FOG',
};
const str = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim() : null;

function bandOf(kind: SkyKind, desc: string): SkyBand {
  if (kind === 'CLEAR') return 'NONE';
  if (desc.includes('overcast')) return 'OVERCAST';
  if (desc.includes('broken')) return 'BROKEN';
  if (desc.includes('scattered')) return 'SCATTERED';
  if (desc.includes('few')) return 'FEW';
  return 'UNKNOWN';
}
function intensityOf(desc: string): SkyIntensity {
  if (/heavy|extreme|violent|torrential/.test(desc)) return 'HEAVY';
  if (/light|slight/.test(desc)) return 'LIGHT';
  if (/moderate/.test(desc)) return 'MODERATE';
  return 'UNKNOWN';
}
/* Representation table: visual density per reported kind. These
 * numbers paint a look; they are not cloud % / mm / visibility. */
const PAINT: Record<SkyKind, { fog: number; puffs: number;
  alpha: number; precip: 'none' | 'rain' | 'snow'; rate: number;
  bright: number; sat: number }> = {
  CLEAR: { fog: 0, puffs: 0, alpha: 0, precip: 'none', rate: 0, bright: 0, sat: 0 },
  CLOUDS: { fog: 0.00008, puffs: 14, alpha: 0.55, precip: 'none', rate: 0, bright: -0.08, sat: -0.25 },
  RAIN: { fog: 0.00035, puffs: 16, alpha: 0.7, precip: 'rain', rate: 900, bright: -0.18, sat: -0.45 },
  DRIZZLE: { fog: 0.0003, puffs: 14, alpha: 0.65, precip: 'rain', rate: 350, bright: -0.14, sat: -0.4 },
  SNOW: { fog: 0.00045, puffs: 14, alpha: 0.75, precip: 'snow', rate: 500, bright: 0.06, sat: -0.55 },
  THUNDERSTORM: { fog: 0.0005, puffs: 18, alpha: 0.8, precip: 'rain', rate: 1400, bright: -0.28, sat: -0.5 },
  FOG: { fog: 0.0016, puffs: 6, alpha: 0.5, precip: 'none', rate: 0, bright: 0.04, sat: -0.7 },
};
const BAND_PUFFS: Record<SkyBand, number | null> = {
  NONE: 0, FEW: 5, SCATTERED: 9, BROKEN: 14, OVERCAST: 20, UNKNOWN: null,
};
const RATE_SCALE: Record<SkyIntensity, number> = {
  LIGHT: 0.45, MODERATE: 1, HEAVY: 1.8, UNKNOWN: 1,
};

/** Classify gateway data into a paint plan, or NO_DATA. Pure. */
export function planWeatherSky(
  data: WeatherSkyData | null | undefined,
  nowMs: number = Date.now(),
): WeatherSkyResult {
  const condition = data ? str(data.condition) : null;
  const kind = condition ? KIND_BY_CONDITION[condition.toLowerCase()] : undefined;
  if (!data || !condition || !kind) {
    return { state: 'NO_DATA', plan: null,
      label: '🌦 SKY NO_DATA — no OpenWeather condition reported, sky not painted, weather never invented' };
  }
  const description = str(data.description);
  const desc = (description ?? '').toLowerCase();
  const observedRaw = str(data.observedAt);
  const observedMs = observedRaw ? Date.parse(observedRaw) : NaN;
  const observedAt = Number.isFinite(observedMs)
    ? new Date(observedMs).toISOString() : null;
  const ageMs = observedAt ? nowMs - observedMs : null;
  const freshness: SkyFreshness = ageMs === null || ageMs < -5 * 60 * 1000
    ? 'UNKNOWN' : ageMs <= WEATHER_SKY_STALE_AFTER_MS ? 'FRESH' : 'STALE';
  const ageMinutes = ageMs !== null && ageMs >= 0
    ? Math.round(ageMs / 60000) : null;
  const cloudBand = bandOf(kind, desc);
  const intensity = intensityOf(desc);
  const base = PAINT[kind];
  const bandPuffs = BAND_PUFFS[cloudBand];
  const plan: WeatherSkyPaintPlan = {
    kind, condition, description,
    place: [str(data.name), str(data.country)].filter(Boolean).join(', ') || null,
    observedAt, freshness, ageMinutes, cloudBand, intensity,
    fogDensity: base.fog,
    cloudPuffs: bandPuffs ?? base.puffs,
    cloudAlpha: base.alpha, precip: base.precip,
    precipRate: Math.round(base.rate * RATE_SCALE[intensity]),
    brightnessShift: base.bright, saturationShift: base.sat,
    label: '',
  };
  plan.label = weatherSkyLabel(plan);
  return { state: 'PAINTED', plan, label: plan.label };
}

export function weatherSkyLabel(plan: WeatherSkyPaintPlan): string {
  const when = plan.observedAt
    ? `observed ${plan.observedAt}` : 'observed time UNKNOWN';
  const age = plan.ageMinutes !== null ? ` (${plan.ageMinutes}m old)` : '';
  const band = plan.kind === 'CLOUDS'
    ? ` · cloud band ${plan.cloudBand}` : '';
  const inten = plan.precip !== 'none'
    ? ` · intensity ${plan.intensity}` : '';
  return `🌦 SKY ${plan.condition}${plan.description ? ` (${plan.description})` : ''}`
    + `${plan.place ? ` · ${plan.place}` : ''} · OpenWeather ${when}${age}`
    + ` · ${plan.freshness}${band}${inten}`
    + ' · painted representation of reported condition, not measured cloud %'
    + ' · One Call never used';
}

export const WEATHER_SKY_NOT_CONNECTED_LABEL =
  '🌦 SKY NOT_CONNECTED — tap WEATHER SKY for one OpenWeather read (free current tier, One Call never used); sky unpainted until data arrives';

/* ---- gateway fetch (tap-only, cached, honest errors) ---- */
type FetchImpl = typeof fetch;
const cache = new Map<string, { at: number; result: WeatherSkyResult }>();
export function clearWeatherSkyCache(): void { cache.clear(); }

export async function fetchWeatherSky(
  lat: number, lon: number,
  opts: { sessionToken?: string | null; fetchImpl?: FetchImpl;
    nowMs?: number; bypassCache?: boolean } = {},
): Promise<WeatherSkyResult> {
  if (!Number.isFinite(lat) || lat < -90 || lat > 90
    || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return { state: 'NO_DATA', plan: null,
      label: '🌦 SKY NO_DATA — invalid coordinates, nothing fetched, weather never invented' };
  }
  const nowMs = opts.nowMs ?? Date.now();
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const hit = cache.get(key);
  if (!opts.bypassCache && hit && nowMs - hit.at < WEATHER_SKY_CACHE_MS) {
    /* Re-plan at read time so FRESH can honestly become STALE. */
    return hit.result.plan
      ? planWeatherSky({ condition: hit.result.plan.condition,
          description: hit.result.plan.description,
          observedAt: hit.result.plan.observedAt,
          name: hit.result.plan.place }, nowMs)
      : hit.result;
  }
  const fetchImpl = opts.fetchImpl
    ?? (typeof fetch === 'function' ? fetch : undefined);
  if (!fetchImpl) {
    return { state: 'NOT_CONNECTED', plan: null,
      label: '🌦 SKY NOT_CONNECTED — no fetch available, sky unpainted, NO_DATA' };
  }
  let result: WeatherSkyResult;
  try {
    const res = await fetchImpl('/api/mti6', { method: 'POST',
      headers: { 'Content-Type': 'application/json',
        ...(opts.sessionToken
          ? { Authorization: `Bearer ${opts.sessionToken}` } : {}) },
      body: JSON.stringify({ action: WEATHER_SKY_ACTION,
        payload: { lat, lon, units: 'metric' } }) });
    const env = await res.json().catch(() => null) as
      { ok?: boolean; data?: WeatherSkyData;
        error?: { code?: unknown } } | null;
    if (res.ok && env?.ok === true && env.data) {
      result = planWeatherSky(env.data, nowMs);
    } else {
      const code = typeof env?.error?.code === 'string'
        ? env.error.code : 'UNREACHABLE';
      result = { state: 'NOT_CONNECTED', plan: null,
        label: `🌦 SKY NOT_CONNECTED — OpenWeather gateway ${code}, sky unpainted, NO_DATA (One Call never used)` };
    }
  } catch {
    result = { state: 'NOT_CONNECTED', plan: null,
      label: '🌦 SKY NOT_CONNECTED — gateway unreachable, sky unpainted, NO_DATA' };
  }
  if (result.state === 'PAINTED') cache.set(key, { at: nowMs, result });
  return result;
}

/* ---- Cesium paint (duck-typed; Cesium stays CDN-loaded) ---- */
type Any = Record<string, any>;
export interface WeatherSkyPaintHandle {
  applied: string[]; clear: () => void;
}
/** Paint fog/atmosphere/clouds/precip for a plan, or reset the
 *  sky to local-clear when plan is null. Every step guarded: a
 *  missing Cesium feature degrades that layer only and is not
 *  claimed in `applied`. */
export function paintCesiumWeatherSky(
  C: Any, viewer: Any, plan: WeatherSkyPaintPlan | null,
  anchor: { lat: number; lng: number },
): WeatherSkyPaintHandle {
  const applied: string[] = [];
  const entities: Any[] = [];
  let particles: Any | null = null;
  const scene = viewer?.scene;
  try {
    if (scene?.fog) {
      scene.fog.enabled = !!plan && plan.fogDensity > 0;
      if (plan && plan.fogDensity > 0) scene.fog.density = plan.fogDensity;
      applied.push(plan ? 'fog' : 'fog-reset');
    }
  } catch { /* layer absent, not claimed */ }
  try {
    const sky = scene?.skyAtmosphere;
    if (sky) {
      sky.brightnessShift = plan?.brightnessShift ?? 0;
      sky.saturationShift = plan?.saturationShift ?? 0;
      applied.push(plan ? 'atmosphere' : 'atmosphere-reset');
    }
  } catch { /* layer absent */ }
  if (plan && plan.cloudPuffs > 0) {
    try {
      const color = C.Color.WHITE.withAlpha(plan.cloudAlpha);
      for (let i = 0; i < plan.cloudPuffs; i++) {
        const a = i * 2.399, r = 0.01 + 0.004 * (i % 7);
        entities.push(viewer.entities.add({
          name: `weather-sky-cloud-${i}`,
          position: C.Cartesian3.fromDegrees(
            anchor.lng + Math.cos(a) * r,
            anchor.lat + Math.sin(a) * r, 1400 + 160 * (i % 5)),
          ellipsoid: { radii: new C.Cartesian3(2600, 1900, 420),
            material: color, outline: false },
        }));
      }
      if (entities.length) applied.push('clouds');
    } catch { /* clouds absent, fog/atmosphere still honest */ }
  }
  if (plan && plan.precip !== 'none' && plan.precipRate > 0) {
    try {
      const snow = plan.precip === 'snow';
      particles = scene.primitives.add(new C.ParticleSystem({
        image: precipSprite(snow),
        startColor: C.Color.WHITE.withAlpha(snow ? 0.9 : 0.55),
        endColor: C.Color.WHITE.withAlpha(0.1),
        startScale: snow ? 2.2 : 1.2, endScale: snow ? 2.2 : 1.2,
        minimumParticleLife: snow ? 6 : 1.4,
        maximumParticleLife: snow ? 9 : 2,
        minimumSpeed: snow ? 4 : 38, maximumSpeed: snow ? 8 : 55,
        imageSize: new C.Cartesian2(snow ? 7 : 3, snow ? 7 : 14),
        emissionRate: plan.precipRate,
        emitter: new C.BoxEmitter(new C.Cartesian3(1600, 1600, 60)),
        modelMatrix: C.Transforms.eastNorthUpToFixedFrame(
          C.Cartesian3.fromDegrees(anchor.lng, anchor.lat, 700)),
        lifetime: Number.MAX_VALUE, loop: true,
      }));
      applied.push(snow ? 'snowfall' : 'rainfall');
    } catch { particles = null; }
  }
  try { scene?.requestRender?.(); } catch { /* noop */ }
  return { applied, clear: () => {
    entities.forEach((e) => { try { viewer.entities.remove(e); } catch { /* noop */ } });
    if (particles) {
      try { scene.primitives.remove(particles); } catch { /* noop */ }
      particles = null;
    }
    try {
      if (scene?.fog) scene.fog.enabled = false;
      const sky = scene?.skyAtmosphere;
      if (sky) { sky.brightnessShift = 0; sky.saturationShift = 0; }
      scene?.requestRender?.();
    } catch { /* noop */ }
  } };
}
const spriteCache: Record<string, string> = {};
function precipSprite(snow: boolean): string {
  const k = snow ? 'snow' : 'rain';
  if (spriteCache[k]) return spriteCache[k];
  /* Tiny local sprite; no external asset, no provider imagery. */
  const c = document.createElement('canvas');
  c.width = snow ? 8 : 4; c.height = snow ? 8 : 16;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = 'rgba(255,255,255,0.95)';
    if (snow) { g.beginPath(); g.arc(4, 4, 3.4, 0, 6.283); g.fill(); }
    else g.fillRect(1.4, 0, 1.2, 16);
  }
  spriteCache[k] = c.toDataURL();
  return spriteCache[k];
}
export function weatherSkyViolations(): string[] {
  const v: string[] = [];
  if (WEATHER_SKY_CAN_EXECUTE !== false) v.push('execution must stay DISABLED');
  if (WEATHER_SKY_ACTION !== 'openweather.current')
    v.push('only the free openweather.current seam may be used');
  if (planWeatherSky(null).plan !== null) v.push('no data must not paint');
  if (planWeatherSky({ condition: 'Volcano' }).plan !== null)
    v.push('unknown condition must not paint');
  return v;
}
