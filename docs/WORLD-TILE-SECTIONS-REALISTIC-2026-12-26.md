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
