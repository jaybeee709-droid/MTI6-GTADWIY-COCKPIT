# Built systems — screenshot fix (2026-12-27)

Daniel sent a screenshot of Yahawah's World showing five
"Construction sites — planned, not built" cards (3D Building
Interiors, Shopping Interiors, Simulated Travel, Avatar Presence,
Photoreal City) plus Global shopping NOT_CONNECTED, and said
"Fix this."

## What was wrong

The systems existed elsewhere in the platform (enterable simulated
interiors, custom shops with fake credits, Free-Roam talk bot
people, Cesium photoreal stack) but this screen still called them
planned/not built and gave Daniel nothing to do with them here.

## What is built now

`src/yahawah-built-systems.ts` + `src/worlds/BuiltSystemsPanel.tsx`,
mounted in `GtadwiyWorld` where the construction cards and the
global-shopping stub were. Heading: "Built now — play them
(simulated)". Six playable systems, each labelled
BUILT · SIMULATED with real: NOT_CONNECTED:

1. **3D Building Interiors** — pick a building, walk door to door
   through simulated rooms/floors, stairs/lift, furnishings, SIM
   occupants (reuses `enterable-buildings` generator). Real
   interior data NOT_CONNECTED.
2. **Shopping Interiors** — enter any of the 6 custom shops,
   browse 8 shelf items, buy with fake game credits (5,000 session
   wallet), simulated in-game delivery. No real merchant/money.
3. **Simulated Travel** — from/to named places, fly/walk/drive/
   teleport/zoom, deterministic game distance, animated progress,
   arrival. No real trip.
4. **Avatar Presence** — STAR + worker bot avatars walk a simulated
   city street, tap to identify, labelled SIM. Live telemetry
   NOT_CONNECTED.
5. **Photoreal City** — day/sunset/night realistic simulated
   skyline tiers with lit windows. Never called photoreal;
   Cesium/Google mesh stays KEY_STORED preview-only, Daniel tap.
6. **Global Shopping** — full A–Z ride/fly/float/wear catalog
   (92 items), search, fake-credit order, deliver-here simulated.
   Real merchant links NOT_CONNECTED; real orders gated.

Registry updated: `GTADWIY_CONSTRUCTION_SITES` state is now
`BUILT_SIMULATED` (connection stays `NOT_CONNECTED` for the real
versions); honesty strings and mobile card updated to match. A
pre-existing green border that broke the colour-law test pin was
changed to gold.

## Truth limits

Everything playable here is simulated game content. Nothing
connects, charges, books, or executes; `BUILT_CAN_EXECUTE=false`;
fake credits never convert to money. Galaxy rendered proof
UNMEASURED. Save legs (Drive/OneDrive/emails) not done in this
lane — not "all saved."
