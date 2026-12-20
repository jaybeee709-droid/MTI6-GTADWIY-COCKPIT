# GTADWIY Master Expansion — 2026-12-20

Owner blueprint built as a living-world simulation layer inside Free Roam
(`GtadwiyMasterPanel` in `FreeRoamDepthPanel`, data `src/gtadwiy-master.ts`).
Screens stay 25; rides the lazy GTADWIY chunk; inline styles (CSS ceiling).

- **Bot Command Center menus:** Squad / Spawn / Voice wheel / Work /
  Independence / Master status tabs, 56px one-tap, voice parsing
  (`parseMasterVoice`) where supported, tap fallback.
- **Independence:** Ask first / Suggest only / Act in game only / Quiet;
  backup modes ask/auto/suggest/never/designated.
- **Controls:** Classic/Advanced/Commander/Creator modes, contextual
  actions (vehicle/object/bot/doorway/combat/store), keyboard/controller/
  touch defaults; remapping lives in the Mega panel.
- **Fighting:** 10 styles × 5 levels (Beginner→Legendary), move set;
  fictional cinematic finishers in Mega panel.
- **Objects:** 10 interactive props + 6 ownership states.
- **Equipment holster:** 6 slots, fictional props, custom-made styling.
- **Spawn engine:** 10 categories, Free Creator / Survival / Business modes;
  virtual spawning never orders real goods.
- **Bot workers:** 4 teams hierarchy, identity/schedule/skills/inventory/
  supervisor/task queue; backup requests owner-configured.
- **Geography:** 7 regions, 30 target cities, NOT_CONNECTED until modeled;
  culture variety axes, identity from game data never appearance.
- **World intelligence:** public time-labeled sources, broad conditions,
  no tracking people.
- **Emergency staff:** police/fire/medical NPC states + workload simulation.
- **Cameras:** persistent virtual NPCs (same worker, same place); real
  feeds only owner-connected/public.
- **Commerce separate:** virtual inventory vs real purchases (official
  links, owner approves/pays, NO_DATA price).
- **Master brain:** Identity/Memory/Command/Movement/Interaction/
  Organization + personality traits; continuity rules (no random resets).

Honesty: simulation only, `CAN_EXECUTE=false`, UNKNOWN/NO_DATA never zero.
Sweep pin: new suite makes runner-discovered count move — integrator
re-derives with `node scripts/count-truth-derivation.mjs` and updates pins.
