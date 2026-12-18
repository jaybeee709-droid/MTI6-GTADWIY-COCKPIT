# World Engine Free Roam — seed design (wave-3 lane 5, 2026-12-18)

Daniel's vision: a Google Earth / GTA-style free-roam world map built from
**real photos only** — street, water, bridge, and landmark photos for every
country, from Wikimedia Commons and similar open sources. The character is
any of Daniel's bots, **always starting as his main bot (STAR)**, with a
spawnable bot team in free roam, and visibility layers that change by zoom.

This seed is the smallest clean first slice: typed data + pure helpers in
`src/world-engine-free-roam.ts`, plain-node tests, this doc. It is **not**
the engine, and it ships **unwired** (see `README.md` for why and how to
wire it).

## How it fits the existing architecture (inspected at 960fc1a)

- `src/city-mode.ts` (shim → `packages/knowledge-data/src/city-mode.ts`):
  city shells (New York with recorded places Bronx / Manhattan / Brooklyn
  Bridge / STAR HQ / Research Tower; Miami/London/Tokyo shell-only),
  `NOT_CONNECTED` interiors, honesty law — a place renders as content only
  if a sourced record exists. This seed follows the same law.
- `src/living-world.ts`: STAR orchestrator, minimal/activity/immersive
  layers, reality rules (recorded state only, UNKNOWN never zero,
  simulation labelled, execution DISABLED, no location tracking invented).
  `FREE_ROAM_RULES` in the seed is the free-roam restatement of those rules.
- `src/app-worlds.tsx`: lazy world switch; `gtadwiy` → `GtadwiyWorld`
  (415 lines, free-roam shell since Dec 14: named starting places, no
  invented data, checkpoints local-recorded). Free roam already has a home
  screen — this seed is data for that screen, not a new nav section.
- `src/bot-theater.ts` / `src/bot-embodiment.ts`: bots as visible
  characters with honest boundaries (illustrations, not cameras; STAR +
  12 Tribe canonical identities; Angels separate). Character rendering for
  free roam should reuse embodiment looks, not invent new faces.
- Identity single home: `packages/knowledge-data/src/principal-registry.ts`
  (`TRIBE_PRINCIPALS`, STAR above the 12). Seed helpers **take the roster
  as input**; `SEED_ROSTER` is a standalone mirror for tests only.
- Globe layers single home: `packages/knowledge-data/src/globe-layers.ts`
  (17 PCC toggle groups, honesty states). Seed visibility layers are the
  free-roam zoom view of that world; their `seam` fields name the existing
  layer where one exists. They do not restate globe-layer truth.

## What the seed contains

- `FreeRoamState` + pure transitions: `createFreeRoamState`,
  `spawnTeam`, `despawnBot`, `switchActiveBot`, `setZoomBand`, `focusPin`,
  `validateFreeRoamState`. No storage, no fetching, no React.
- **Main-bot start invariant:** every session starts as STAR, even if a
  different bot was requested or played last time. Switching is allowed
  only after start and only to a spawned bot. The main bot cannot be
  despawned; despawning the active bot returns control to STAR. A roster
  without STAR throws instead of silently substituting.
- **Spawnable team:** any roster bot can spawn (Tribe today; Angels /
  workers the moment the integrator passes them in the roster — `BotKind`
  already covers them). Unknown ids are dropped, never guessed.
- **Visibility layers by zoom:** bands `world` (z<4) / `country` (z<8) /
  `city` (z<13) / `street` (z≥13); 10 layers (countries, water, landmarks,
  bridges, roads, transit, real-photo pins, street-photo, bot-team,
  labels), each with band range, default, honest state
  (`SEED_ONLY` / `AWAITING_REAL_PHOTO_PACK` / `NOT_CONNECTED` / `WIRED`),
  and a named seam. Toggles can hide a layer, never reveal one outside
  its zoom range. No layer claims `WIRED` in the seed — nothing renders it.
- **Bronx pilot:** pins for Yankee Stadium, Kingsbridge Rd — Grand
  Concourse (B/D), and Kingsbridge Rd — Jerome Ave (4), as one
  `PARTIAL_SEED` route. Each pin carries photo ids referencing the lane-2
  real-photo pack (`src/real-photo-pack.ts`), `attributionRequired: true`,
  `photoState: AWAITING_REAL_PHOTO_PACK`, and null coordinates
  (`NOT_RECORDED`) until verified values are recorded — coordinates are
  never guessed to make a pin look finished.
- **Honest coverage:** `freeRoamCoverage()` derives counts from the data:
  `PILOT_ONLY_BRONX`, 3 pilot pins, 0 recorded photos in this module,
  0 wired layers. Everywhere else is `NOT_CONNECTED` / no pins until real
  photos are recorded country by country.

## Photo sources and licensing tiers

Real photos only; source + license attribution travels with every photo
and renders wherever the photo renders. Planned tiers, best first:

1. **Public domain / CC0** — e.g. Wikimedia Commons PD/CC0 files, US
   federal imagery. Attribution still shown (Daniel's rule), no license
   obligations beyond honesty.
2. **CC BY** — Wikimedia Commons and similar. Attribution + license link
   required; keep both in the photo-pack record.
3. **CC BY-SA** — usable with attribution + share-alike on derivatives;
   flag the SA obligation in the pack record so UI copy stays compliant.
4. **Everything else** (all-rights-reserved, NC/ND variants, scraped
   imagery, Google Street View / Earth imagery, AI-generated images):
   **not used**. Street-level imagery stays `NOT_CONNECTED` until Daniel
   rules in a specific open-licensed source.

The lane-2 pack owns the verified records (file, source page, author,
license, coordinates). This seed only references photo ids, so licensing
truth has one home and cannot drift between modules.

## Privacy boundary

No live people tracking, in any layer, ever. Bot characters are Daniel's
own software characters placed by him in his own world; their positions
are game state, not a person's location. No device GPS, no camera feeds,
no third-party location data enter this module.

## What is NOT built yet

- No renderer/map/camera/movement (fly/walk/drive/teleport stay future
  navigation modes, honest to implementation, per the Dec 14 ruling).
- No screen wiring — seed is unwired (README explains the exact wiring).
- No photos or coordinates in this module — lane-2 pack awaited; pin
  photo ids are references the integrator must reconcile with the pack.
- No countries beyond the Bronx pilot; no interiors; no live transit,
  traffic, weather, or people layers.
- No persistence: checkpoint/save integration (GtadwiyWorld's local
  checkpoint store) is a later slice; a restored state must pass
  `validateFreeRoamState` or reset to the main-bot start.
- No mobile parity slice yet (shared-package placement is a wiring-time
  decision, following the city-mode/gtadwiy shim pattern if wanted).

## Next slices (in order)

1. Land lane-2 photo pack; reconcile pin photo ids + coordinates;
   flip pins to `RECORDED` only with attribution present.
2. Wire a read-only free-roam panel into `GtadwiyWorld` (pilot pins,
   coverage label, layer list by band, main-bot start + team spawn UI).
3. Character rendering from `bot-embodiment.ts` looks on the pilot route.
4. Second pilot area (one more Bronx/NYC route), then first non-US
   country pack — same photo/licensing discipline each time.
5. Movement modes + checkpoint persistence, labelled honest to what is
   actually implemented.
