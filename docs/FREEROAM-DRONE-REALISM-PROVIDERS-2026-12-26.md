# Free-Roam + Drone realism providers — 2026-12-26

Daniel asked: Cesium and other providers — APIs, wireless, sockets,
HTTPS, RPC? Each place in Free-Roam and drone mode: water, buildings,
people, animals, sky, everything looks real.

## Plain answer

- **The look = HTTPS tile/API providers + local CesiumJS rendering.**
  Google Photorealistic 3D Tiles (via Cesium ion, token stored in
  Netlify, preview-only, ULTRA tap) = real buildings/trees/ground
  photo mesh. Fallback: Cesium World Terrain + OSM Building shapes +
  Esri dated aerial. Free floor: NASA GIBS + Esri + OSM streets.
- **Sky/sun/moon/stars/fog/water shine = local CesiumJS** on the
  phone, sun/moon at real-clock position. No provider, no key.
- **People/animals/vehicles moving = local SIM**, labelled SIM in
  scene (24 people, 20 animals: 12 birds + 8 critters, 8 vehicles).
  Never real life tracked. Real-face avatar APIs (Simli/Tavus/Anam)
  and wildlife data (eBird/Movebank class) are candidates,
  NOT_CONNECTED.
- **Weather:** OpenWeather data recorded LIVE via gateway 2026-12-18
  (dated, not remeasured), not yet painted as clouds/rain. Windy key
  stored, not wired — KEY_STORED is not connected. One Call card
  tier never enabled.
- **Sockets (WebSocket)** belong to live moving things (ships/planes)
  later. Candidate only, NOT_CONNECTED. AISStream is DEAD (shuts
  down 2026-12-31) — do not get.
- **Wireless** = Daniel's device GPS/compass placing him, owner tap
  only. It does not paint the world.
- **RPC** = crypto-chain reading, observation only, execution
  DISABLED. It never makes scenery look real.

## Wired this lane

- Free-Roam screen (GTADWIY roam stage) now mounts the same
  CesiumJS Earth as World Map, surface "FREE-ROAM + DRONE — EARTH",
  autoOpen FREE tier; ULTRA photoreal still explicit tap only
  (quota-safe, stored preview token hand-off unchanged).
- Viewer: real-clock sky/sun/moon/stars refreshed each minute,
  water effect on, SIM birds circling / critters strolling /
  vehicles ringing, all toggled with BOTS, animated with ANIM.
- `src/freeroam-drone-realism.ts`: 21 provider rows, element ×
  transport × honest state, decision helper per mode/tier,
  violations guard (SIM labelled, RPC never scenery, socket never
  claimed live, dated never live).
- `RealismProvidersPanel` in Free-Roam lists every row plain.

## Honest limits / next

- Google photoreal load still UNMEASURED: needs the dated Deploy
  Preview ULTRA tap test (parent browser). KEY_STORED ≠ connected.
- Imagery/mesh dated, never live. Ion/Google tiles never cached
  offline. Attribution on every layer.
- Galaxy/tablet perf with SIM life + ULTRA: UNMEASURED.
- Next candidates in order: preview ULTRA test → paint OpenWeather
  sky state (clouds/rain look from measured data) → avatar face
  signup (Simli first) → Panoramax street photos → live-moving
  socket provider (not AISStream).
- Main/PR #1/production untouched. Execution DISABLED.
