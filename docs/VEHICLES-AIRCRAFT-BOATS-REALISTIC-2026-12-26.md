# Vehicles, aircraft, boats — realistic models, live honest (2026-12-26)

Owner ask: "So vehicles air crafts and boats etc looks real".

## Plain answer

Yes — vehicles, aircraft and boats now render as composite 3D
models (body, cabin, wings, hull, wheels, rotors, containers) at
true-metre dimensions, oriented by heading, instead of emoji dots.
A model looking real never makes its position real: every instance
carries its truth in its label.

## Models (`src/vehicle-realistic-models.ts`)

9 kinds: car, truck, bus, train, motorcycle (ROAD) · plane,
helicopter (AIR) · boat, ship (WATER). Procedural Cesium
primitives, no model files, no fetch/key/credits. LOD step-down:
NEAR full parts / MID silhouette / FAR point+label; LOW devices
never pay for NEAR detail. SIM showcase in every Cesium Earth
surface: 8 road + 3 air + 5 water models, animated, every label
says SIM.

## Live truth

| Domain | Live source | State |
|---|---|---|
| Aircraft | adsb.lol via gateway `flights.nearby` (keyless HTTPS) | RECORDED_LIVE on tap — ✈️ LIVE PLANES button, one tap = one query, no polling |
| Boats/ships | AIS | NOT_CONNECTED — no gateway leg yet; candidate Digitraffic (keyless, Finland/Baltic); AISStream DEAD 2026-12-31, do not get; zero fake live boats shown |
| Road vehicles | traffic feed | NOT_CONNECTED — SIM only; parked cars in Google mesh are dated photo texture |

Per-record truth from measured age only: LIVE ≤60s, DELAYED
≤300s, STALE >300s, NO_DATA age unknown (never LIVE).
Dead-reckoned display position is labelled ESTIMATED and capped
at 300s. `planLiveShips` is ready for the day an AIS leg lands;
today it returns zero live boats plus the honest label.

## Wiring

- `src/cesium-viewer.ts`: SIM model ring replaces the emoji
  vehicle dots; `setLiveAircraft` / `setLiveShips` on the globe
  handle; LOD repaints on camera moveEnd; BOTS toggle hides SIM.
- `src/worlds/CesiumGlobe.tsx`: ✈️ LIVE PLANES + 🚢 BOATS buttons
  (56px+), honest status line, RATE_LIMITED hard-stop message.
- `src/freeroam-drone-realism.ts`: vehicles row = SIM models;
  new `live-aircraft-adsb` row; ships stay candidate.

## Verified

`scripts/vehicle-realistic-models-test.mjs` 15/15 (kinds/parts,
LOD, truth bands, ESTIMATED cap, live caps, zero fake ships, SIM
labels, heading rotation, fake-Cesium adapter). Rendered
Galaxy/preview proof UNMEASURED. Hosted CI named at push report.
Main/PR #1/production untouched, execution DISABLED.
