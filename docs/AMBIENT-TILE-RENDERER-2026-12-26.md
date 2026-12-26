# Ambient tile renderer — 2026-12-26

Owner tapped "Go ahead anyway" (2026-12-26), unparking this lane.

## What landed

- `src/ambient-tile-renderer.ts` — procedural ambient renderer consuming
  the tile-section planner (`src/world-tile-sections.ts`, 16 sections).
  - `planAmbientTiles({lat,lng,altitudeM,tier,mode})`: pure, deterministic
    seeded scatter (`scatterForTile`), returns instanced point specs for
    grass, bugs, birds, animals, ambient people.
  - `paintAmbientTiles(C, viewer, input)`: one Cesium
    `PointPrimitiveCollection` (instanced points, no per-instance entity)
    plus ONE on-screen label entity. Bugs flutter / birds drift via
    `update(t)`; `setShow`/`clear` tear down cleanly.
- `src/cesium-viewer.ts` — additive wiring only: `setAmbientTiles(tier|null,
  mode)` on the globe handle, default ON at MEDIUM/FREE_ROAM caps,
  re-applied on `place()` and camera `moveEnd` (altitude bands), follows
  the bots toggle, cleared on destroy. No CesiumGlobe change needed:
  at globe altitude the planner yields zero instances and no label;
  zooming to ground grows the ambient layer.
- `scripts/ambient-tile-renderer-test.mjs` — harness in existing style.

## Truth rules (never weakened)

- Every instance is `truth:'SIMULATED_AMBIENT'`, `label:'SIM'`; the
  on-screen label reads "SIMULATED ambient — grass/bugs/birds/animals/
  people are not real live" whenever anything is shown. No real live
  creature or person is ever claimed.
- Local/free only: no fetch, no key, no credits, no network.
- Flowers/crops do NOT render: landcover is `CANDIDATE_NOT_CONNECTED`,
  so nothing blooms on a parking lot. The skip is named in the plan.
- Baked mesh / dated imagery / live-feed candidates never spawn
  instances here. Execution stays disabled (`AMBIENT_CAN_EXECUTE=false`).

## Caps and bands (enforced in planner AND renderer)

| Tier | Grass | Bugs | Birds | Animals | People | Layer ceiling |
|---|---|---|---|---|---|---|
| LOW | 0 | 0 | 0 | 0 | 8 | 16 |
| MEDIUM | 2000 | 12 | 8 | 4 | 24 | 2600 |
| HIGH | 8000 | 40 | 24 | 12 | 60 | 10500 |
| ULTRA | 20000 | 90 | 60 | 30 | 120 | 26000 |

Altitude bands: bugs ≤120m, grass ≤300m, animals ≤800m, birds ≤2000m,
people ≤5000m. MAP mode spawns no ground life. LOW (Galaxy-class step
down) keeps grass/bugs/flowers/birds/animals off.

## Honest limits

- Points, not 3D models: grass is green instanced points over the dated
  ground texture, not blade geometry. Model instancing is a later lane.
- Scatter is seeded per tile cell around the anchor; it does not know
  real landcover, so grass points can land on pavement near ground.
  Landcover-aware scatter waits on the ESA WorldCover leg.
- Rendered proof on Daniel's Galaxy / 360px: UNMEASURED. Hosted CI:
  unmeasured unless read from GitHub Actions.
- Parallel lanes (data-saving profile, bubble-size slider) also touch
  `cesium-viewer.ts`; this lane's hunks are additive and marked, union
  on reconcile — never overwrite.
