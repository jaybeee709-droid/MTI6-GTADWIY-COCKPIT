# Universal World Connection System — 2026-12-26

Pasted proposal verified against the live repo. Corrections to the
paste: its checkpoint (`8d02c65`, cache v109, "CesiumJS not
verified") was stale. By Dec 26 development already had CesiumJS
viewer + stored preview token hand-off, Free-Roam/Drone Cesium
Earth, photoreal tile stack, world tile sections, 30 provider
hookup types, satellite/live-feed census, Earth provider
registry, universal connection encyclopedia, and the API hookup
matrix with gateway legs. No single provider gives live
photorealistic reconstruction of every place; that part of the
paste is correct and stays the honest core.

## What was missing, added in `src/universal-world-connection.ts`

1. **One normalized provider record** across the satellite census
   and Earth registry: coverage, categories, engines, connection
   methods, auth, env name (never value), cost, rate limit
   (UNKNOWN until measured), licence/attribution, freshness,
   precision, update frequency, honest state, Guardian rule,
   fallback.
2. **7 world engines**: Earth, Geographic, Visual Reality, Live
   Intelligence, Population, Free-Roam, Drone — each with its
   truth label (Population = SIMULATED, Drone = virtual camera).
3. **Guardian decision** before any adapter:
   Provider → Guardian → Adapter → World Engine → Renderer.
   Verdicts ALLOW_READ / STEP_DOWN_FALLBACK / PARK_VERIFY /
   REFUSE. Execution always refused; 429 hard stop; DEAD and
   paid refused; KEY_STORED and NOT_CONNECTED step down to the
   free floor (GIBS + Esri + OSM, then 2D); RPC never paints
   scenery; wireless/device needs owner tap; dated never
   labelled live.
4. **Per-tile provenance**: every element (footprint, appearance,
   terrain, imagery, streets, sky/water, grass/bugs, people/
   vehicles, aircraft/ships, weather, traffic/cameras) names
   its origin and truth. Simulated stays labelled SIM.

## Honest state

Records/planners only: no network, no new keys/accounts/credits,
nothing newly connected. Cesium remains KEY_STORED preview-only
until the dated Deploy Preview ULTRA load is measured. Live
overlay legs are live only after a real timestamped message.
Execution DISABLED; main/PR #1/production untouched.

Test: `scripts/universal-world-connection-test.mjs` 7/7.
