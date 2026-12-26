# Everything enterable — break-in tools + consequences (2026-12-26)

Owner direction: "Everything is enterable not just buildings houses
cars, restaurants churches everywhere and everything u can break in
places with the right tools get shot at if the people is like dat
maybe not in low crime areas but high yea u liable to get hurt
messing with people or there stuff"

## What landed

- `src/enterable-everything.ts` — 16 enterable places (house,
  apartment, trailer, car, truck, boat, small plane, restaurant,
  church, shop, school, hospital, warehouse, garage, campground,
  your own game home), each with rooms and entry points (doors,
  windows, gates, vehicle doors, hatches, roof) with lock levels
  0–3. Open/public entries (restaurant/church/shop/school/hospital
  lobby/campground/own home) are **legal entry, no consequences**.
- Game tools with stats only (lockpick, crowbar, bolt cutters,
  glass cutter, slim jim, ladder, keycard cloner): which lock level
  they beat, noise, time, fake-credit price. **No real-world
  break-in instructions anywhere.**
- Simulated areas LOW / MEDIUM / HIGH: occupant confrontation and
  armed-defender chances rise with area level; police response
  slows. Outcomes: legal entry, quiet entry, alarm entry (+wanted),
  failed lock, spotted by police (fake fine), confronted (−health),
  shot at (−health, hospital + fake bill if down), caught → jail
  turns. Player state: health, wanted stars, fake credits, jail
  turns; rest/lie-low and pay-fine recovery. Deterministic seeded
  rolls; sanitized local persistence (`mti6.enterable-everything.v1`,
  `affectsCanonical: false`).
- `src/worlds/EnterableEverythingPanel.tsx` — Free-Roam panel:
  pick place → SIM area → game tool → entry; walk rooms inside;
  leave; rest; pay fine. 56px targets, plain words, honest label.
- Wired into `GtadwiyWorld.tsx` under Enterable buildings.

## Truth

GAME SIMULATION only. Places, people, area traits, alarms, police
and injuries are simulated; real crime data, real occupants and
real interiors stay NOT_CONNECTED. Fines are fake credits, jail is
game turns. `CAN_EXECUTE=false`; nothing touches real money, data
or permissions. Rendered Galaxy proof UNMEASURED until Daniel
checks Deploy Preview.
