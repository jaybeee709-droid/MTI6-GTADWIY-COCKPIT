# World tile sections — everything realistic (2026-12-26)

Owner direction: build on each section/tile of the world so everything
looks real — grass, bugs, vehicles, everything. Machine copy:
`src/world-tile-sections.ts`, planner wired into the Cesium viewer
(`sectionPlan(tier, mode)` on the globe handle). Hosted CI state is
reported with the push; rendered proof on Daniel's Galaxy is
UNMEASURED until preview.

## How each section gets real

| Section | Source kind | State today | Truth |
|---|---|---|---|
| Grass & ground cover | Local procedural instancing | Candidate | Simulated ambient |
| Trees & vegetation | Baked photoreal mesh | Baked when Google loaded | Baked dated |
| Flowers, crops & fields | HTTPS landcover API + scatter | Candidate, not connected | Simulated ambient |
| Bugs & insects | Local procedural particles | Candidate | Simulated ambient |
| Birds | Local flocking; eBird candidate | Candidate | Simulated ambient |
| Animals | Local ambient models | Candidate | Simulated ambient |
| People | Simulated NPC walkers (24, wired) | Wired local | Simulated ambient |
| Vehicles (cars/trucks) | Baked parked; traffic socket candidate | Baked when Google loaded | Baked dated |
| Trains, boats & planes | Socket/HTTPS AIS + ADS-B | Candidate, not connected | Real live candidate |
| Buildings detail | Baked mesh / OSM Buildings | Baked when Google loaded | Baked dated |
| Roads, markings & signs | HTTPS OSM + Esri aerial | Wired free | Real dated |
| Water | Local render + NASA GIBS | Wired local | Real dated |
| Sky, clouds & weather | Local atmosphere; OpenWeather candidate | Wired local | Simulated ambient |
| Rocks & terrain detail | Baked mesh / World Terrain | Baked when Google loaded | Baked dated |
| Street lights & night glow | HTTPS NASA Black Marble | Wired free | Real dated |
| Shadows & lighting | Local render | Wired local | Simulated ambient |

## Rules that keep it honest

- A section only turns on inside the altitude band where an eye can
  see it: bugs under ~120m, grass under ~300m, people under ~5km.
  From map height they are off, not faked.
- Density caps per graphics tier (LOW→ULTRA) so phone/tablet step
  down instead of stuttering; LOW turns grass/bugs/flowers off.
- Bugs, animals, birds and ambient people are **simulated** and the
  plan label names them as simulated every time. No live creature
  feed exists; nothing pretends otherwise. Real people are never
  tracked.
- The only section that can ever be real-live is trains/boats/planes
  (AIS/ADS-B socket feeds). It is NOT_CONNECTED today and shows
  nothing rather than invented ships/planes.
- Baked sections (trees, parked cars, buildings, rocks) appear only
  when the Google photoreal mesh actually loaded (preview token,
  owner tap); otherwise the honest fallback tier shows.
- Scatter placement is seeded per tile: panning back regrows the
  same grass, the world does not reshuffle.

## Next build steps (in order)

1. Preview ULTRA dated load test (flips baked sections from
   KEY_STORED to tested) — parent browser, one owner tap.
2. Procedural grass/bug/bird instancing renderer consuming
   `planTileSections` + `scatterForTile` (local, free, no key).
3. AIS ships keyless leg (Digitraffic) with dated test before any
   live claim; ADS-B after.
4. Landcover (ESA WorldCover) licence check, then flower/crop and
   animal placement polygons.
5. Galaxy/tablet perf measure per tier; adjust caps from evidence.

## Expanded 16 -> 40 (2026-12-27, owner go-ahead)

Daniel asked how many tile sections there were (16) and said build up
all sections. Now **40 sections**, visible in Settings -> Function
Hooks -> "World tile sections — all 40" with search + tier plan.

Counts (sum to 40 both ways): by state 8 WIRED_LOCAL + 6 WIRED_FREE +
9 BAKED_WHEN_GOOGLE_LOADED + 14 PROCEDURAL_CANDIDATE (simulated) +
3 CANDIDATE_NOT_CONNECTED; by truth 22 SIMULATED_AMBIENT + 9
BAKED_DATED + 8 REAL_DATED + 1 REAL_LIVE_CANDIDATE
(trains/boats/planes, still NOT_CONNECTED). Groups: Transport 10,
Vegetation 7, Built/street 7, Water/sky/terrain 7, Ground life 5,
Light/detail 4.

New sections: shrubs/hedges, fallen leaves/petals, sidewalks/
crosswalks, benches/bins/bus stops, traffic lights (simulated cycle,
never real signal state), power lines/poles (candidate, nothing
drawn), bridges/tunnels, beaches/shoreline, snow/ice (simulated
season), puddles/wet ground, smoke/steam (simulated, never a real
fire/plume), flags/banners/storefront glow (no brand/logo claim),
construction/cranes (baked dated), playgrounds/sports, farms/barns/
irrigation, ports/cranes/containers, airports/runways, rail
tracks/stations, mountains/glaciers, desert/dunes/cactus, wetlands/
reeds, night stars/moon, moving vehicles (SIMULATED traffic — real
traffic feed stays NOT_CONNECTED and is never impersonated), windows/
glass glow (simulated occupancy pattern).

Renderer: shrubs, leaves, furniture, signals, snow, puddles, smoke
(rises/drifts), flags (flutter), playgrounds, cactus, reeds,
simulated traffic (flows), window glow now instance in the ambient
tile renderer under the same tier/Data Saving/reduced-motion caps,
all SIM-labelled. Flowers/crops render only with caller landcover
proof (GRASSLAND/CROPLAND/PARK); without it they stay off and the
skip names CANDIDATE_NOT_CONNECTED — ESA WorldCover leg still not
wired. LOW tier and MAP mode spawn none of the new ground kinds.
Galaxy rendered proof UNMEASURED.
