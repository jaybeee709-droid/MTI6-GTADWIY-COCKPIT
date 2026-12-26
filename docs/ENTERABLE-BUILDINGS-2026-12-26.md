# Enterable buildings — Free-Roam interiors (2026-12-26)

Owner: "Building are enterable."

## Plain answer

Yes — buildings are enterable now in Free-Roam. Tap a building,
walk in the door, go room to room through doors, take stairs/lift
between floors, see furniture and SIM people, then exit back
outside. Six buildings: house (2 floors), trailer, business/shop
(2), building/tower (5), venue (2), campground.

## Honest truth

- Every interior is **SIMULATED** (bot-built from place type, the
  existing `drone-floorplans` generator). It is not the real inside
  of any real building, and the panel says so on screen.
- Real/recorded interior data stays **NOT_CONNECTED**, exactly as
  `packages/knowledge-data/src/gtadwiy.ts` pins it — unchanged.
- SIM occupants are always labelled SIM. No purchasing inside a
  simulated shop. Nothing fetched, no key, no credits, no network.
- Later, a real public floor plan (OSM indoor mapping, venue maps —
  `PLAN_SOURCES` in `drone-floorplans.ts`) can replace the
  simulation per building; until then simulation is labelled.

## How it works

- `src/enterable-buildings.ts` — building registry, deterministic
  seeded interior builder (same building = same inside every
  visit), doors from room geometry + hub room, walk state machine
  (enter → walk through doors only, no teleporting through walls →
  stairs/lift one floor at a time from stairs/hall rooms → exit),
  local visit record (sanitized, `affectsCanonical: false`),
  honesty guard (`interiorViolations`).
- `src/worlds/EnterableBuildingPanel.tsx` — floor-plan view, gold
  room = you, 🚪 = door you can walk through, 56px targets,
  stairs/lift up/down, exit, walked trail.
- Wired into GTADWIY Free-Roam (`GtadwiyWorld.tsx`) under the
  drone panel; the old "exterior presence only" line now points to
  the simulated inside while keeping real interior NOT_CONNECTED.

## Not yet / next

- Rendered Galaxy check in Deploy Preview (UNMEASURED here).
- 3D interior rendering (rooms are a floor-plan view today);
  recorded cockpit-screen interiors stay RECORDED_PANEL /
  3D NOT_CONNECTED in districts.
- Real public floor plans per building (OSM indoor / venue maps)
  as a dated, labelled replacement for simulation where they exist.

## Real floor plans: public sources, privacy lawful (follow-up)

`src/floor-plan-sources.ts` decides, in code, real vs generated:

1. **Verified public plan first** — OSM Indoor Mapping (ODbL, embed
   with attribution) or other open-licence public plans, only with
   attribution + verified date + rooms on record → `REAL_PUBLIC`.
2. **Otherwise bots generate** → `BOT_GENERATED`, labelled
   SIMULATED on screen. Unknown/incomplete records never show real.
3. **Privacy beats availability**: private homes/trailers never
   resolve real — real interiors are never fetched, scraped, or
   inferred from listings. Listing plans are `REFUSED`. The only
   private-home real path is a plan Daniel himself provides.
4. Venue/institution/agency maps are **link-only** (official page),
   never copied in without their licence.
5. OSM indoor planner builds an Overpass query (owner tap runs it;
   nothing fetched by the module) and the parser drops
   `access=private/no` and private-residence elements hard.

Today: no verified public plan is on record for the six Free-Roam
buildings, so the panel honestly shows bot-generated SIMULATED and
names the sources + rules. Next: owner-tap OSM indoor check at a
real public building's coordinates, dated record, then REAL_PUBLIC
rooms replace the simulation for that building only.
