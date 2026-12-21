# Town Approach Toggle (Dec 20, 2026)

Owner direction: in Free Roam / Drone / Story, approaching a town
shows a toggle button. Tap it, click it, or select it with arrow
keys / any controller to zoom up a screen with all the town info.
Bypass it by just keeping moving. Buttons/commands remappable in
Settings. Invest opportunities for that country/state/city/town/
water body show in a scrollable business selector, with earnings
(real or paper) if earning there. People/places/things toggles
show click-only info.

## Built (`src/town-approach.ts`, pure module, no fetch)
- `approachTick` state machine OUTSIDE → TOGGLE_SHOWN → OPEN /
  BYPASSED, hysteresis re-arm after leaving radius×1.25 (no flicker).
  Works for TOWN/CITY/STATE/COUNTRY/ISLAND/LANDMASK/WATER/STREET/
  BUILDING approach places.
- Input: 10 actions (arrows/D-pad select, confirm, back, bypass,
  open-town, scroll) × keyboard/controller/touch defaults;
  `remap()` for Settings with conflict reporting (never silent
  overwrite); `moveSelection` wraps.
- Zoom screen: 14 sections — weather, air, public cameras, 311,
  news, town social, aircraft, quakes, marine/water, people
  (click-only clothing colours), places/buildings, cars/things
  (click-only colour+type), invest, my earnings here. Truth labels
  from live-local-dashboard endpoint map; uncovered = NOT_CONNECTED.
- Invest: scrollable selector rows (business/property/DEX/earning
  app/market), price NO_DATA, PREPARE_ONLY, owner approves.
- Earnings: real vs paper separate, NO_DATA never $0.

## Honest limits / wiring owed
- Module + tests only; panel wiring into Free Roam/Drone UI pending
  bundle headroom (totalJs at ceiling) and other active lanes.
- No tracking people, no face/plate/identity — descriptions only.
- CAN_EXECUTE=false. Verified: town-approach 12/12,
  live-local-dashboard 5/5.
