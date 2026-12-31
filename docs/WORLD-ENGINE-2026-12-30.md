# World Engine modes — Dec 30, 2026 (Lane A)

Repo-first gap audit on base `eda2248`. Build missing only; no
navigation/foundation rebuild, no shared App/nav/pins/package edits,
no new CSS classes. One new data module:
`src/world-engine-modes.ts` (+ `scripts/world-engine-modes-test.mjs`).
Depth-2 lane: audit/edit/test slices run by the lane lead directly
(no sub-spawn available) — substitution recorded.

## Already in (cited, not duplicated)

- 28 globe view modes + colour law (red only verified active alerts),
  default Electric Blue Command:
  `packages/knowledge-data/src/globe-view-modes.ts:71`, `:69`, `:14`.
- 17 PCC layer groups with per-layer state (roads LIVE; weather/air/
  rail/buildings/business/earnings/knowledge/bots/activity PARTIAL;
  nature/maritime/real-estate NOT_CONNECTED):
  `packages/knowledge-data/src/globe-layers.ts:35`.
- Full-screen map views/layers (landmask electric blue, satellite
  dated, 3D globe/city, command, markets; traffic/ships
  NOT_CONNECTED): `src/world-map-fullscreen.ts:30`, `:32`, `:72`, `:75`.
- Quality/photoreal ladder, photoreal KEY_STORED + tap/quota guard:
  `src/map-quality-modes.ts:29`, `:40`; `src/all-lane-c-photoreal3d.ts:25`.
- Three presets on ONE master Earth: `src/world-engine-blueprint.ts:237`.
- STAR + 12 Tribes canonical identities (MANASSEH seated, DAN legacy
  alias), role labels as assignments not identities:
  `packages/knowledge-data/src/principal-registry.ts:46`, `:119`.
- Cameras wired legs + catalog/gaps: `src/world-camera-registry.ts:35`.
- Query-on-tap hooks: flights `src/worlds/useGlobeFlights.ts:2`,
  transit `src/worlds/useGlobeTransit.ts:8`, weather
  `src/worlds/useGlobeWeather.ts:2`, quakes
  `src/worlds/useGlobeQuakes.ts:2`, disasters
  `src/worlds/useGlobeDisasters.ts:2`.
- DEX and CEX World name/screen + faded/inert asset law:
  `src/app-types.tsx:138`, `src/app-worlds.tsx:98`,
  `src/asset-availability.ts:5`.
- FX daily reference (Frankfurter/ECB, not a tradable quote):
  `src/fx-rates.ts:1`. Display-currency catalogue, no wallet/balance:
  `src/currencies.ts:13`. ECB/Bank of England + Launch Library legs
  CONFIGURED_UNTESTED: `src/api-get3-c-keyless.ts:24`, `:31`, `:36`.
- GTADWIY fictional, separate: `src/gtadwiy-master.ts:1`,
  `src/app-worlds.tsx:174`. Bot Ops heartbeat honesty (WORKERS ACTIVE
  only fresh ≤60s): `src/star-command-workers.ts:13`.

## Built (the gap)

`src/world-engine-modes.ts` — pure data + derived census/violations:

- **13 globe modes** in owner order: Realistic, Cities, Cameras,
  Transport, Aviation, Maritime, Weather, Earth Activity, Space,
  Economy, **DEX and CEX World** (name kept), Bot Ops, GTADWIY
  (fictional, separate). Honest status per mode from evidence above:
  **9 WIRED** (Realistic, Cities, Cameras, Transport, Aviation,
  Weather, Earth Activity, Bot Ops, GTADWIY), **3 CATALOG** (Space,
  Economy, DEX and CEX World), **1 FADED** (Maritime — inert, AIS
  NOT_CONNECTED). No status claims LIVE; gaps named per mode.
- **3 render options** — Photoreal (CATALOG, gated tap/quota), 3D
  (WIRED), Electric Blue (WIRED) — all `ONE_MASTER_EARTH`: same
  geographic data, presentation only.
- **Boundary rule**: electric-blue boundaries; red only for a genuine
  verified active (CONFIRMED+ACTIVE) alert, never decoration.
- **3 engines, same globe**: World Engine (WIRED), DEX and CEX World
  Engine (CATALOG), STAR Command Engine (WIRED); real ≠ simulated,
  GTADWIY rides none of them; `canExecute: false` on all.
- **10 World Engine assignments** (Globe Data & Boundaries, Cameras,
  Transport, Aviation, Maritime, Weather & Earth Activity, Space,
  Economy & Currency, DEX and CEX World Research, Bot Ops & Safety) —
  assignments, not identities; STAR + 12 Tribes preserved, any bot
  any authorized assignment, prepare-only.
- **Currency separation, 6 classes**: Reference (WIRED, display only,
  never executable), Live Market (CATALOG, shown price ≠ quote),
  Historical (CATALOG, never current, empty = UNKNOWN never 0),
  Central Bank (CATALOG, reference only), Crypto (CATALOG, no wallet/
  holding), GTADWIY Fictional (CATALOG, never converts to real).
  `executable: false` on every class; `WORLD_ENGINE_CAN_EXECUTE=false`.

Counts are derived (`worldEngineCensus()`), invariants in
`worldEngineModesViolations()`.

## Verification

- `node scripts/world-engine-modes-test.mjs` — **19/19 passed**
  (plain Node; worktree has no `node_modules`, test falls back to
  Node type-stripping import, uses esbuild `loadBundled` when present,
  following existing test style).
- Scoped `tsc`: **not run — no tsc in this or sibling lane worktrees
  and installs were out of scope.** Module is erasable-syntax-only
  pure TS (no imports), strict-safe by inspection; integrator should
  run the normal typecheck/build gate. No full build run in-lane.
- Bundle delta: **0 until wired** (nothing imports the module yet).
  If imported whole: ~23 KB raw source (~6.7 KB gzip) before
  minify/tree-shaking; comments/types strip at build. Prefer a lazy
  chunk / named imports so entry/precache ceilings are untouched.

## Wiring the integrator should do (not done in-lane)

1. Import `WORLD_ENGINE_MODES` etc. in the globe mode selector /
   World Engine panel (lazy chunk), rendering FADED inert with its
   gap text as the tap explanation; reuse existing classes only.
2. Map mode ids onto existing seams named in each mode's `seam`
   (view modes, PCC layers, query hooks) — do not add feeds here.
3. Add the test to the sweep list/pin if the sweep enumerates suites.
4. Run typecheck + build + bundle ceilings on the integrated head;
   preview-verify the selector at 360px in a named slot/profile.
5. Execution stays DISABLED; main untouched.
