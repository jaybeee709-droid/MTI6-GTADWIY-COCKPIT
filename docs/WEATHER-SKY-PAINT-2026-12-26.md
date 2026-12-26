# Weather Sky Paint — Cesium / Free-Roam (2026-12-26)

Lane B, base remote `development` `dadb5a5`. Local commit only,
coordinator integrates; not pushed by this lane.

## What it does

Paints the sky state in the shared Cesium viewer (World Map,
Free-Roam + Drone, Earnings, Crypto, Yahawah surfaces all use
`CesiumGlobe`) from the **existing** OpenWeather gateway seam
only: `openweather.current` (free current-weather tier, measured
LIVE via gateway 2026-12-18 — dated, not remeasured by this lane).

- Tap **🌦 WEATHER SKY** = one gateway read for the saved Earth
  point. No auto-fetch, no polling; 10-minute in-memory cache per
  rounded point so repeat taps do not burn gateway quota.
- Painted per reported condition: clear (local sky reset),
  clouds (translucent cloud puffs), rain/drizzle/thunderstorm
  (clouds + rainfall particles + fog + grey atmosphere), snow
  (clouds + snowfall + white atmosphere), fog/mist/haze (dense
  fog + desaturated atmosphere).
- Repaints at the new anchor on fly-to, survives tier changes
  (weather fog/atmosphere reapplied after the tier sky block),
  and is fully removed on viewer destroy.

## Honesty rules (never invent weather)

- No data / unknown condition (incl. Squall/Tornado, which this
  lane does not paint) → `NO_DATA`, sky unpainted.
- Gateway error / unreachable → `NOT_CONNECTED` with the gateway
  code, sky unpainted. Before any tap the panel label is
  `NOT_CONNECTED — tap WEATHER SKY…`.
- Freshness is dated from the gateway `observedAt`:
  `FRESH` ≤ 60 min, `STALE` after, `UNKNOWN` when missing,
  invalid, or in the future. Stale paint is labelled STALE with
  its age, never CURRENT. Cached plans are re-dated on read, so
  FRESH honestly becomes STALE.
- The gateway normalizes condition/description/observedAt only —
  no cloud %, visibility, or precipitation volume — so paint
  density is a labelled **representation** of the reported
  condition words, never a measured figure. Cloud band
  (few/scattered/broken/overcast) and intensity
  (light/moderate/heavy) stay `UNKNOWN` unless the description
  itself says them.
- **One Call (card + pay-per-call) is never enabled or called.**
  No new key, account, or credits; the key stays server-side in
  Netlify behind the gateway. Observation only, execution
  DISABLED (`WEATHER_SKY_CAN_EXECUTE=false`).

## Files

- `src/weather-sky-paint.ts` — pure planner
  (`planWeatherSky`), tap-only cached gateway fetch
  (`fetchWeatherSky`), duck-typed Cesium painter
  (`paintCesiumWeatherSky`, each layer guarded and only claimed
  in `applied` when it actually applied).
- `src/cesium-viewer.ts` — minimal wiring: `GlobeHandle
  .setWeatherSky(plan|null)`, anchor tracking, repaint on
  place/tier, clear on destroy.
- `src/worlds/CesiumGlobe.tsx` — minimal panel wiring:
  WEATHER SKY button + honest sky label line; a plan fetched
  before the globe opens is applied on mount.
- `scripts/weather-sky-paint-test.mjs` — classification,
  band/intensity UNKNOWN discipline, dated/stale freshness,
  fetch seam + cache + error states, fake-viewer paint/clear,
  wiring and no-One-Call/no-secret checks.

## Not touched / coordinator notes

- Gateway, matrix, census, counts, map-quality
  (`cesium-yahawah.ts`), reality-bubble, logo, and package files
  untouched (parallel lanes).
- `src/freeroam-drone-realism.ts` row `openweather-sky-data`
  flipped at integration to `RECORDED_LIVE_PAINTED_ON_TAP`
  (tapOnly) with its test pin and panel label updated.
- Live paint is UNMEASURED in a real browser by this lane
  (headless fake-viewer test only); verify in Deploy Preview
  after integration: tap WEATHER SKY, confirm label date/state
  and visible fog/clouds/precip matching the reported condition.
