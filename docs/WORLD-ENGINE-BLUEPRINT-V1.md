# MTI6 World Engine — Blueprint V1 fold-in (wave-3 lane 7)

Canonical source: `world-engine-blueprint-v1-summary.md` (Daniel's
Blueprint V1, 2026-12-18, + his decisions: NYC all at once first,
Explorer setup, world landmarks + live public street feeds).
Development only; main frozen, PR #1 on hold, execution disabled.

Free roam is a World Globe operating mode **independent of the
GTADWIY game**, on **one master Earth**. Three presets are lenses
on that Earth, never separate planets: **REAL WORLD** (actual
geography, sourced photography, verified info — the default),
**IMMERSIVE WORLD** (3D characters/movement/vehicles/simulation/
reconstruction, always labelled), **COMMAND WORLD** (STAR, bot
teams, intelligence overlays, investigation). Every view carries a
visual-truth label — `REAL_PHOTO` / `RECONSTRUCTION_3D` /
`SIMULATION` / `HYBRID` — plus a coverage indicator
(`REAL_AND_3D` / `REAL_ONLY` / `RECONSTRUCTION_ONLY` / `PARTIAL` /
`NONE`). Reconstruction is never presented as a photograph.

## What ships in this seed (unwired data + helpers)

- `src/world-engine-blueprint.ts` — STAR-start invariant; the 12
  Tribe principal avatars **verified against
  `packages/knowledge-data/src/principal-registry.ts`** in the
  checkout @960fc1a (Revelation-7 order JUDAH…BENJAMIN, MANASSEH
  canonical, DAN legacy alias only, ids `tribe-<name>`); task-worker
  slots (approved names Solomon/Jacob/David only, else
  `NAME_PENDING`); the 10 Spawn Team controls with honest
  `SEED_ONLY`/`NOT_CONNECTED` states and availability-truth fields
  (spawning never claims the AI worker is operational — everything
  starts `UNMEASURED`); three presets with per-category toggle
  defaults; Daniel's Explorer setup as the default (satellite far /
  streets close, grouped photo pins, bridges+water highlighted, big
  labels, voice/read-to-me, **location OFF in every preset**,
  team STAR+5 following — the five are a seed default, first five
  in canonical order, changeable, not Daniel's ruling); Visibility
  Control Center categories (planet/terrain, water, transportation,
  buildings, landmarks, real photography with source/date/
  resolution/verified-location/licensing/coverage filters,
  simulation, live feeds); 8 camera modes; Object Panel field
  schema; HUD zones + color tokens (electric blue active, purple
  STAR, silver neutral, red genuine alerts only, no flashing).
- `src/world-landmarks-feeds.ts` — landmarks layer: 19 NYC entries
  referencing all **25 verified lane-2/6 photo-pack ids** (the pack
  stays the single home for image + attribution; this file holds no
  URLs/credits), plus 6 world-landmark **GAP** entries (Eiffel
  Tower, Big Ben, Taj Mahal, Sydney Opera House, Great Wall,
  Pyramids of Giza) — named and pictureless until a real photo +
  credit is verified. Live **public** feeds seed: only gateway
  actions verified in the checkout allowlist
  (`netlify/functions/mti6-proxy.mjs`) — `cameras.nyc` (NYCDOT),
  `cameras.utah` (UDOT, 10 featured), `cameras.california`
  (Caltrans), `cameras.maryland` (MDOT CHART, video links),
  `cameras.louisiana` (511LA), `cameras.windy` (Windy webcams,
  server-side key, ~10-min snapshot expiry). Wave-2 truth: NYCDOT +
  Utah LIVE via gateway; the seed still labels every feed
  `UNMEASURED` until a runtime fetch timestamp classifies it
  LIVE/SNAPSHOT/STALE. Named feed GAPs (511NY key pending, German
  Autobahn zero webcams, Hawaii token, DC no viewable feed, New
  Orleans enforcement excluded, every other street = GAP).
  Hard rules in data: public/authorized only, no private cams, no
  face recognition, no people tracking, no scraping.
- `scripts/world-engine-blueprint-test.mjs` — 19 plain-node asserts,
  passing (see README).

Nothing renders yet. That is deliberate: a seed must not pretend to
be an engine.

## Blueprint FR-1…FR-12 mapping

| FR | Blueprint step | This seed | Next slice |
|---|---|---|---|
| FR-1 | Specs / visibility catalog | ✅ categories, presets, HUD, object panel, truth labels as typed data | UI mounts the catalog |
| FR-2 | Source registry | ✅ seams named per category; feed entries tied to exact gateway actions; photo credit single-homed in the pack | Source/license registry module + imagery discovery by viewed area |
| FR-3 | Globe-to-street transition | ⚠️ camera modes + Explorer far/close defined; no renderer | Transition in the globe UI slice |
| FR-4 | 3D / terrain | ⚠️ `CITY_3D` + buildings category `NOT_CONNECTED`; CesiumJS note below | Evaluate CesiumJS; licensed terrain/buildings |
| FR-5 | STAR character | ✅ STAR invariant + avatar identity; no character rendering | Character controller + STAR avatar (bot-embodiment looks) |
| FR-6 | Camera / movement | ⚠️ 8 modes + settings shape; movement not built | Movement/camera controls, 44px targets |
| FR-7 | Street photography | ⚠️ NYC real-photo pins referenced; `REAL_STREET` `NOT_CONNECTED`; MapillaryJS note below | Street viewer over Commons/Mapillary/Panoramax |
| FR-8 | Tribe spawning / formations | ✅ controls + STAR+5 + availability truth as data | Spawn UI + formations in renderer |
| FR-9 | Object interaction / intelligence | ✅ Object Panel schema | Panel UI fed by pack + gateway data |
| FR-10 | Simulation / vehicles | ⚠️ category + preset defaults only, labelled `SIMULATION` | Simulation slice, kept distinguishable |
| FR-11 | Country coverage expansion | ⚠️ 6 world GAP landmarks as the queue; coverage indicators defined | Credit-verified photo packs per country; load by viewed area, never the whole planet |
| FR-12 | Mobile/tablet/desktop optimization | ⚠️ big labels + voice/read-to-me defaults recorded | Responsive HUD slice; mobile parity via packages pattern if ruled |

## CesiumJS / MapillaryJS evaluation note (no new deps in this push)

- **CesiumJS** (globe/terrain/3D tiles): the natural candidate for
  FR-3/FR-4 (globe→city-3D transition, terrain, 3D buildings).
  Evaluate bundle size against the current lazy-chunk globe, tile/
  imagery licensing (authorized satellite/elevation only), and
  whether it can sit behind the existing World Globe screen without
  replacing it. **Not added here** — a dependency + licensing
  decision for Daniel/integrator, not a seed lane.
- **MapillaryJS** (street-level panorama viewer): candidate for
  FR-7 `REAL_STREET` over Mapillary/Panoramax open street imagery,
  alongside Commons geolocated photos. Evaluate coverage honesty
  (gaps must read as gaps), per-image attribution display, and
  terms. **Not added here.** No Google Street View scraping, bulk
  cache, or derivative models under any option.

## Sources law (carried from the blueprint)

Wikimedia Commons geolocated media (per-file licenses), OpenStreetMap
(ODbL), Overture Maps, Mapillary + Panoramax, government open data,
authorized satellite/elevation. Load by viewed area, match
coordinates, layer, show gaps; retain source, permission, capture
date, verification. Interiors only where authorized content exists.
Keep free roam separate from the canonical World Engine database —
controlled interfaces only.
