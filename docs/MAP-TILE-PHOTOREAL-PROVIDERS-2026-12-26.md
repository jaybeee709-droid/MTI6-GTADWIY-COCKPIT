# Map tiles — as real as it gets, exact tile by exact tile (2026-12-26)

Daniel: "The exact tile in the map be design to look as real as it
gets." Machine-readable: `src/map-tile-photoreal-design.ts` +
`scripts/map-tile-photoreal-test.mjs`. No token values here.
Main frozen, PR #1 HOLD, production untouched, execution DISABLED.

## The rule

One winner per exact tile, most real first, honest step-down —
never a fake upscale, never dated imagery claimed live, attribution
always visible, Google/ion tiles streamed only (never cached
offline, licence).

## Provider types, most real first

| Layer type | Best provider | State today |
|---|---|---|
| Photoreal 3D mesh (buildings+trees+ground baked in) | Google Photorealistic 3D Tiles via Cesium ion 2275207 | KEY_STORED, preview-only, tap-only, load UNMEASURED |
| Terrain (true hill/mountain shape) | Cesium World Terrain, ion 1 | KEY_STORED, preview-only |
| Buildings (real footprints/heights, plain walls) | Cesium OSM Buildings, ion 96188 | KEY_STORED; fallback tier only, never under Google |
| Aerial photo drape | Bing Maps Aerial, ion 2 | NOT_WIRED — Daniel tap choice open |
| Aerial photo, free | Esri World Imagery (Maxar/Earthstar) | WIRED_FREE Dec 26, dated |
| Aerial, metered | Mapbox Satellite | KEY_STORED_NOT_WIRED (token stored, tile leg untested) |
| Whole-Earth / near-live picture | NASA GIBS Blue Marble + GOES | WIRED_FREE, dated/near-live, coarse close-up |
| Streets + names | OpenStreetMap | WIRED_FREE |
| Elevation raster (hillshade) | Mapzen/AWS Terrarium | CANDIDATE_NOT_CONNECTED |
| Atmosphere, sun/moon light, water shine | CesiumJS local rendering | WIRED_LOCAL |
| Night lights | NASA GIBS Black Marble | WIRED_FREE catalog, dated composite |
| Street-level ground photos | Panoramax | CANDIDATE_NOT_CONNECTED, gaps = NO_DATA |

## Stack wired Dec 26

1. **ULTRA tap + token + Google loads** → Google photoreal mesh
   alone (+ local atmosphere/light). OSM Buildings hidden — no
   double buildings, no wasted streaming.
2. **ULTRA tap + token, Google unavailable** → World Terrain +
   OSM Buildings + Esri dated aerial, labelled stepped-down.
3. **No token / free** → NASA GIBS far + Esri dated aerial detail
   + OSM streets/labels (HD) + local atmosphere.
4. **No WebGL** → built-in Natural Earth 2D geography, honest label.

Still UNMEASURED: dated preview ULTRA load (flips KEY_STORED →
tested), Galaxy/tablet perf, attribution seen live. Bing stays
Daniel's tap. Production token only on his production ruling.
