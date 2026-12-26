// Weather sky paint: OpenWeather condition -> Cesium sky, honest
// dated/stale/NOT_CONNECTED/NO_DATA, One Call never, no invention.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('weather-sky-paint');
const m = await loadBundled('src/weather-sky-paint.ts', 'weather-sky-paint');
const src = readFileSync(path.join(WORKTREE, 'src/weather-sky-paint.ts'), 'utf8');
const viewer = readFileSync(path.join(WORKTREE, 'src/cesium-viewer.ts'), 'utf8');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/CesiumGlobe.tsx'), 'utf8');
const NOW = Date.parse('2026-12-26T16:00:00Z');
const at = (minAgo) => new Date(NOW - minAgo * 60000).toISOString();

check('no data / unknown condition => NO_DATA, never painted',
  [null, undefined, {}, { condition: null }, { condition: 'Volcano' },
   { condition: 'Squall' }, { condition: 'Tornado' }]
    .every(d => { const r = m.planWeatherSky(d, NOW);
      return r.state === 'NO_DATA' && r.plan === null
        && r.label.includes('NO_DATA'); }));
const kinds = { Clear: 'CLEAR', Clouds: 'CLOUDS', Rain: 'RAIN',
  Drizzle: 'DRIZZLE', Snow: 'SNOW', Thunderstorm: 'THUNDERSTORM',
  Fog: 'FOG', Mist: 'FOG', Haze: 'FOG' };
check('clouds/rain/snow/fog/clear (+drizzle/thunder) classify + paint params',
  Object.entries(kinds).every(([c, k]) => {
    const r = m.planWeatherSky({ condition: c, observedAt: at(5) }, NOW);
    return r.state === 'PAINTED' && r.plan.kind === k; })
  && m.planWeatherSky({ condition: 'Clear', observedAt: at(5) }, NOW).plan.cloudPuffs === 0
  && m.planWeatherSky({ condition: 'Rain', observedAt: at(5) }, NOW).plan.precip === 'rain'
  && m.planWeatherSky({ condition: 'Snow', observedAt: at(5) }, NOW).plan.precip === 'snow'
  && m.planWeatherSky({ condition: 'Fog', observedAt: at(5) }, NOW).plan.fogDensity
     > m.planWeatherSky({ condition: 'Rain', observedAt: at(5) }, NOW).plan.fogDensity);
check('band/intensity only from description words, else UNKNOWN',
  m.planWeatherSky({ condition: 'Clouds', description: 'overcast clouds', observedAt: at(5) }, NOW).plan.cloudBand === 'OVERCAST'
  && m.planWeatherSky({ condition: 'Clouds', description: 'few clouds', observedAt: at(5) }, NOW).plan.cloudPuffs === 5
  && m.planWeatherSky({ condition: 'Clouds', observedAt: at(5) }, NOW).plan.cloudBand === 'UNKNOWN'
  && m.planWeatherSky({ condition: 'Rain', description: 'heavy intensity rain', observedAt: at(5) }, NOW).plan.intensity === 'HEAVY'
  && m.planWeatherSky({ condition: 'Rain', observedAt: at(5) }, NOW).plan.intensity === 'UNKNOWN');
check('freshness dated: FRESH <=60m, STALE after, UNKNOWN missing/future',
  m.planWeatherSky({ condition: 'Rain', observedAt: at(10) }, NOW).plan.freshness === 'FRESH'
  && m.planWeatherSky({ condition: 'Rain', observedAt: at(180) }, NOW).plan.freshness === 'STALE'
  && m.planWeatherSky({ condition: 'Rain' }, NOW).plan.freshness === 'UNKNOWN'
  && m.planWeatherSky({ condition: 'Rain', observedAt: at(-30) }, NOW).plan.freshness === 'UNKNOWN'
  && m.planWeatherSky({ condition: 'Rain', observedAt: 'junk' }, NOW).plan.observedAt === null);
const stale = m.planWeatherSky({ condition: 'Snow', description: 'light snow',
  name: 'Bronx', country: 'US', observedAt: at(180) }, NOW);
check('label: place, observed date, STALE, representation, One Call never',
  stale.label.includes('Bronx, US') && stale.label.includes(at(180))
  && stale.label.includes('STALE') && stale.label.includes('180m old')
  && stale.label.includes('not measured cloud %')
  && stale.label.includes('One Call never used'));

// fetch seam: fake gateway, assert action + honest error states
let calls = [];
const fake = (env, ok = true) => async (url, init) => {
  calls.push({ url, body: JSON.parse(init.body) });
  return { ok, json: async () => env };
};
m.clearWeatherSkyCache();
const got = await m.fetchWeatherSky(40.84, -73.86, { nowMs: NOW,
  fetchImpl: fake({ ok: true, data: { condition: 'Rain',
    description: 'moderate rain', observedAt: at(55), name: 'Bronx' } }) });
check('fetch uses only openweather.current free seam via /api/mti6',
  got.state === 'PAINTED' && calls.length === 1
  && calls[0].url === '/api/mti6'
  && calls[0].body.action === 'openweather.current'
  && calls[0].body.payload.lat === 40.84
  && !JSON.stringify(calls).toLowerCase().includes('onecall'));
const cached = await m.fetchWeatherSky(40.84, -73.86, { nowMs: NOW + 9 * 60000,
  fetchImpl: fake({ ok: true, data: { condition: 'Clear' } }) });
check('10-min cache: no second gateway call, freshness re-dated STALE',
  calls.length === 1 && cached.plan.condition === 'Rain'
  && cached.plan.freshness === 'STALE');
m.clearWeatherSkyCache();
const nc = await m.fetchWeatherSky(40.84, -73.86, { nowMs: NOW,
  fetchImpl: fake({ ok: false, error: { code: 'NOT_CONFIGURED' } }, false) });
const boom = await m.fetchWeatherSky(1, 1, { nowMs: NOW,
  fetchImpl: async () => { throw new Error('down'); } });
const bad = await m.fetchWeatherSky(999, 0, { nowMs: NOW,
  fetchImpl: fake({ ok: true, data: {} }) });
check('NOT_CONFIGURED/unreachable => NOT_CONNECTED; bad coords NO_DATA, no fetch',
  nc.state === 'NOT_CONNECTED' && nc.plan === null
  && nc.label.includes('NOT_CONFIGURED')
  && boom.state === 'NOT_CONNECTED'
  && bad.state === 'NO_DATA' && calls.length === 2);

// Cesium paint against a duck-typed fake viewer
const added = [], removed = [], prims = [];
const C = { Color: { WHITE: { withAlpha: (a) => ({ a }) } },
  Cartesian3: Object.assign(function (x, y, z) { return { x, y, z }; },
    { fromDegrees: (lng, lat, alt) => ({ lng, lat, alt }) }),
  Cartesian2: function (x, y) { return { x, y }; },
  ParticleSystem: function (o) { return { particle: o }; },
  BoxEmitter: function (v) { return { v }; },
  Transforms: { eastNorthUpToFixedFrame: (p) => ({ p }) } };
const viewerFake = { scene: { fog: {}, skyAtmosphere: {},
    primitives: { add: (p) => { prims.push(p); return p; },
      remove: (p) => removed.push(p) }, requestRender: () => {} },
  entities: { add: (e) => { added.push(e); return e; },
    remove: (e) => removed.push(e) } };
globalThis.document = { createElement: () => ({ width: 0, height: 0,
  getContext: () => ({ fillStyle: '', fillRect() {}, beginPath() {},
    arc() {}, fill() {} }), toDataURL: () => 'data:image/png;base64,x' }) };
const rain = m.planWeatherSky({ condition: 'Rain',
  description: 'light rain', observedAt: at(5) }, NOW).plan;
const h = m.paintCesiumWeatherSky(C, viewerFake, rain, { lat: 40.84, lng: -73.86 });
check('paint applies fog+atmosphere+clouds+rainfall, clear() removes all',
  ['fog', 'atmosphere', 'clouds', 'rainfall'].every(a => h.applied.includes(a))
  && viewerFake.scene.fog.enabled === true
  && viewerFake.scene.fog.density === rain.fogDensity
  && added.length === rain.cloudPuffs && prims.length === 1
  && (h.clear(), viewerFake.scene.fog.enabled === false
      && viewerFake.scene.skyAtmosphere.brightnessShift === 0
      && removed.length === added.length + 1));
const clearH = m.paintCesiumWeatherSky(C, viewerFake, null, { lat: 0, lng: 0 });
check('null plan resets sky, claims no weather layers',
  clearH.applied.join() === 'fog-reset,atmosphere-reset');

check('wiring: viewer setWeatherSky + panel tap-only WEATHER SKY, no poll',
  viewer.includes('setWeatherSky') && viewer.includes('weather-sky-paint')
  && panel.includes('🌦 WEATHER SKY') && panel.includes('fetchWeatherSky')
  && panel.includes('WEATHER_SKY_NOT_CONNECTED_LABEL')
  && !/setInterval/.test(src + panel.split('weatherSky')[1].split('runCmd')[0]));
check('no One Call call, no key/secret, execution DISABLED, violations empty',
  !/onecall|one-call/i.test(src.replace(/One Call[^.\n]*/g, ''))
  && !/appid|api[_-]?key\s*[:=]/i.test(src)
  && m.WEATHER_SKY_CAN_EXECUTE === false
  && m.weatherSkyViolations().length === 0);
finish(report);
