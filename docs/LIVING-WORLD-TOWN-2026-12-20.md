# GTADWIY Living World Town Simulation — Dec 20, 2026

Built inside Free Roam depth (`src/living-town.ts` + `src/worlds/LivingTownPanel.tsx`),
56px one-tap, inline styles (CSS ceiling), screens stay 25, persisted `mti6_living_town_v1`.
Existing living-world presence/themes modules untouched; this is the town simulation layer.

- **Gauges 8:** town mood, safety, traffic density, weather severity, local economy, crime pressure,
  emergency load, police heat (game) — simulated 0–100 dials with bands, world-tick drift, heat decays when calm.
- **Town entry:** 6 fictional towns, 20 districts, local rule each, 6 entry steps
  (sign → welcome → gauges → fictional spawns → minimap districts → STAR intelligence brief).
- **Pedestrians:** invented NPCs, 10 routines, click-only description (clothing colours + routine);
  no identity/face/name/plate/GPS/wifi, no tracking people.
- **Police (game):** 6 units, 6 services, heat gauge clears at station for game coins;
  real emergency is owner-dialled, game never dials.
- **Traffic:** 8 vehicle kinds, signal cycle, congestion from gauge + weather, emergency right of way.
- **Weather modes 8:** clear/cloudy/rain/storm/snow/fog/heatwave/wind with driving/visibility effects;
  real weather only from measured feed with timestamp, else NOT_CONNECTED/NO_DATA.
- **Inheritance:** game legacy only — 8 estate kinds, 6 steps, heir = character/Tribe bot,
  will PREPARED until owner confirms in game; real assets never transfer here.
- **Intelligence:** 8 kinds (town events, weather, traffic, market mood, bot reports, pinned news,
  paper signals NO_DATA until measured, emergency notices), labelled GAME/SIMULATED/LIVE-timestamp/NO_DATA.
- **Living modes 5:** Quiet/Normal/Busy/Festival/Emergency drill (game).

Honesty: GAME SIMULATION, CAN_EXECUTE=false, UNKNOWN never zero.
Sweep 551 runner-discovered suites (realistic-combat + living-town added); discovered is not passed.
360px rendered check owed on preview after push.
