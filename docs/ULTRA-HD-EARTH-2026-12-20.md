# Ultra-HD Everything — flagship World Engine mode (2026-12-20)

Owner spec: Ultra-HD Everything default; all map modes kept;
drone MOVE/LOOK directional controller; one shared Earth across
World Engine / Earnings World / Crypto World / GTADWIY Free Roam.

## Built
- `src/ultra-hd-earth.ts` (pure) + `src/worlds/UltraHdEarthPanel.tsx`
  (inline styles, 56px targets), wired into `NycFreeRoamPanel`
  (already-lazy GTADWIY world; screens stay 25).
- **27 map modes**: 10 realistic (Ultra-HD Everything flagship
  default, Ultra-HD Satellite, Photorealistic City, HD Street,
  Street Reality, Drone, Night, Terrain, Ocean, Nature),
  9 futuristic, 8 artistic (cartoon/comic/miniature/retro/
  watercolor/cel-shaded/fantasy/historical). Artistic/futuristic =
  local rendering styles, geography unchanged.
- **Right-side layers (15)** with per-layer truth; quality
  Smart/Maximum/Cinematic; altitude bands ORBIT→STREET with
  starfield fade (full at orbit, gone at street).
- **Drone controller**: center button toggles MOVE (arrows fly) /
  LOOK (arrows turn viewpoint); ascend/descend/rotate/zoom/
  compass/boost/hover; altitude slider; dual-stick mapping stated.
- **One shared Earth**: surface switch WORLD/EARNINGS/CRYPTO/
  FREEROAM keeps place/mode/layers, persisted
  `mti6_ultra_hd_earth_v1`, clamped/validated on load.
- **Crypto globe**: stationary DEX panels, globe spins under them;
  anchors on verified places fade behind the globe; decentralized
  DEX = non-geo node, HQ never invented.
- **Earnings**: same Earth + 12 economic layers. **Free Roam**:
  become STAR, FIRST/THIRD/CINEMATIC camera, 8 vehicle control
  profiles; interiors are game content.

## Honesty
- Satellite/street imagery is never live footage; imagery date
  UNKNOWN. Existing keyless Esri/OSM tiles labelled by measured
  state in the globe engine.
- Photorealistic 3D tiles + street-level imagery: NOT_CONNECTED
  until owner connects a licensed provider (key via proxy only,
  pricing checked first). No fake imagery/resolution claims.
- `CAN_EXECUTE=false`. No tracking people.

## Verify
- `scripts/ultra-hd-earth-test.mjs` 21/21. Sweep pin 558→560 (ultra-hd-earth + story-time suites).
- tsc/build/smoke/bundle: see lane report. 360px rendered check
  owed on preview after push.
- Push note: prior lane push (API rotation, 24 files vs `2f269e7`)
  failed GitHub 403 `Resource not accessible by integration` on
  git/trees — parent retries; this lane stacks on `bd44ec5`.

## Story Time (same lane)
- `src/story-time.ts` + section in UltraHdEarthPanel: NEW GAME
  slots 1-3, hero STAR+12 Tribes, 4 tones (gritty/heroic/mystery/
  family), seeded story/mission generator (8 chapters x 3
  objectives, choices, game-coin rewards), direction marker
  (bearing arrow + compass label + game distance), FREE ROAM
  anytime (story waits), persisted `mti6_story_time_v1`.
- Fictional game story; rewards game coins only, never real
  earnings. Test `scripts/story-time-test.mjs` 13/13.
- Bundle trim paying for both: wireless encyclopedia generated
  from category rows (33,355 -> 2,376 bytes, identical 180
  entries, test 4/4); minChunk 240k -> 320k. Ceiling never raised.
