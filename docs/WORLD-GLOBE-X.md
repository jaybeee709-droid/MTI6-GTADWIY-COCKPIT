# World Globe X — Living World Engine (Doctrine)

Owner: Daniel. Recorded 2026-12-13. Shared contract:
`packages/knowledge-data/src/world-globe-x.ts` (data + types only;
web shim `src/world-globe-x.ts`; Expo panel
`mobile/src/components/WorldGlobeXPanel.tsx`). Sibling UI tracks own
Globe components and consume this contract — this document and the
contract invent no UI state, pin, count or connection.

## Daniel's distinction

A places map shows **where things are**. That is not the product.

**World Globe X is a World Operating System.** From the Globe, Daniel
can **Understand / Monitor / Operate / Earn / Research / Build /
Track / Command** — every future major subsystem viewable, navigable
and actionable from the Globe whenever practical. "Globe 2.0" is
superseded as a name: this is **Globe X, the Living World Engine** —
the World Globe as a Living Digital Twin and the primary operating
surface of MTI6, home first, one viewport, controls inside the map.

Zoom is meaning, not magnification: World → Continent → Country →
State → County → City → District → Street → Building → Location,
and at deep zoom a selector pops (below). Tap identifies the exact
place including US state; a state's card names its capital and
offers zoom-to-capital. The map rotates up/down and sideways and can
drop to water level looking at land while circling it.

## Operating verbs (the World OS)

| Verb | Question it answers |
|---|---|
| Understand | What is here, and how does it connect? |
| Monitor | What changed, and is it confirmed? |
| Operate | What work is running, and who owns it? |
| Earn | Where can money be earned, honestly? |
| Research | What should bots investigate next? |
| Build | What is being built, and what is blocked? |
| Track | Where is the thing I am following? |
| Command | "What's here?" — do this next. |

## Layers

Twelve Globe X layers compose the Digital Twin. Each layer's truth
comes only from its recorded/connected source; the contract carries
an honest state per layer.

- **Bot** — STAR (he/him) + the 12 canonical Tribe principals,
  assignments, workspaces, presence. Recorded assignments only;
  functional labels are assignment roles, never bot names.
- **Delivery** — packages/food/courier where they actually are.
  `NOT_CONNECTED` until a carrier/food provider connects.
- **Real Estate** — properties, rentals, recorded opportunities
  with provenance.
- **Earnings** — earning places where they reside (Earnings World on
  the world map), under the D4 pin rules: place-bound,
  recorded-location-only, or never.
- **Crypto** — the Crypto Globe with its 58 gamified screens around
  the sphere. Sphere-only on the flat map (owner ruling D6): no
  crypto pins on the world map. Counts preserved (58 screens;
  51/58 reported live at b8130785) — never collapsed to "all live".
- **Infrastructure** — RPC federation, data-acquisition domains,
  server estate. Measured gateway reads only; panel-only, no
  invented node pins.
- **Knowledge** — Encyclopedia / canonical knowledge anchored to
  places and entities; the historical 60-major-activity backbone is
  preserved, expandable beneath. Imported ≠ verified.
- **Government** — capitals, jurisdictions, agencies, public
  services; identity needs full anchors plus provenance, never
  name matching alone.
- **Security** — alerts and Angel systems; the map turns red only
  when an alert is CONFIRMED and ACTIVE.
- **Personal** — Daniel's own places, accounts, missions, saved
  context. Owner-recorded only; secrets never shown.
- **Inside Buildings** — floors, rooms, stores, workspaces inside a
  building. `NOT_CONNECTED` until a lawful interior source connects;
  no invented floor plans.
- **Digital Twin** — all layers above composed over the real world,
  reality class labelled per value.

## Modes

- **Explore** — walk the place with tap-screen arrows, STAR as
  on-screen guide; entering an area pops LIVE CAM / PICS selectors,
  honest `NOT_CONNECTED` until providers connect. Vehicle morphing
  (car / boat / plane / drone) comes later.
- **Command Mode** — "What's here?" via STAR; he answers from
  recorded state and prepares next actions. Consequential steps
  stop at Daniel's approval; financial execution is DISABLED.
- **Relationship View** — place → building → business → bot →
  opportunity → asset chains, built only from recorded edges with
  provenance. An edge without provenance does not render.
- **Live** — connected providers stream real change. LIVE is
  per-provider and measured; otherwise `NOT_CONNECTED`. Reality
  classes: VERIFIED REAL / ESTIMATED / SIMULATION / UNKNOWN.
- **GTADWIY Free Roam** — roam the living world with companions,
  spawn points and checkpoints (below). Gamified presentation over
  recorded state, labelled SIMULATION where invented for play.
- **GTADWIY Story** — guided chapters/missions; progress, XP and
  mastery from real activity only. No fake progression, rewards or
  gambling visuals.
- **Time Travel** — scrub recorded history; gaps read NO_DATA,
  forecasts read ESTIMATED.
- **Cinematic** — camera journeys (rotate, tilt, water level).
  Presentation only; camera motion never implies live data.

## Selector

At deep zoom: **TRAFFIC / BUSINESS / CITY / TOWN**. The same
selector family carries **all transportation routes** — driving,
walking, boat/ferry, flight, rail, transit, drone — in all
countries and islands, everywhere, plus **LIVE CAM / PICS** media.
The chosen mode stays on screen as travel context (the mode STAR
travels by); route lines light up only when a routing provider
connects. Until then routing, traffic and media read
`NOT_CONNECTED` — no route line, travel time, flow or feed claimed.

## GTADWIY: spawn, checkpoints, companions

- **Spawn kinds** (anchored to recorded places at runtime, carrying
  no coordinates of their own): Home Globe, Capital, Business
  District, Last Checkpoint, With Companion.
- **Checkpoint kinds**: Explore, Research, Mission, Story, Mastery —
  each earned by real activity, never granted by presentation.
- **Companions**: STAR first (he/him; he leads Command Mode and
  Explore), then the 12 canonical Tribe principals — JUDAH, REUBEN,
  GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN,
  JOSEPH, BENJAMIN. Identity is permanent; companion duty is an
  assignment only.

## World Engine tree

```
Real World
└── Digital Twin
    ├── Crypto Engine
    ├── Bot Engine
    ├── Security Engine
    ├── Earnings Engine
    ├── Opportunity Engine   (DISCOVERED → … → PREPARED, never EXECUTED)
    ├── Real Estate Engine
    ├── Free Roam Engine     (SIMULATION-labelled presentation)
    └── Story Engine         (SIMULATION-labelled presentation)
```

## Honesty table — LIVE vs PLANNED / NOT_CONNECTED

| Surface | State at this contract | What would make it LIVE |
|---|---|---|
| Globe shell, edge toggles, Living World panels | Existing web/mobile surfaces (see their own records) | — (already shipped surfaces; this contract adds no claim) |
| Crypto Globe 58 screens | 53/58 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58 (2026-12-15 options leg; was 52+2+3+1, before that 51/58 at b8130785) | Per-screen connected legs, labelled per screen |
| Globe X layers (Bot/Earnings/Knowledge/Government/Security/Personal/Real Estate/Infrastructure/Digital Twin) | PLANNED as Globe X composition | Sibling UI consuming this contract over recorded/measured sources |
| Delivery, Inside Buildings, Track, Live mode, Traffic, routing, LIVE CAM/PICS | NOT_CONNECTED | A lawful connected provider, measured per read |
| Free Roam / Story presentation | SIMULATION (labelled) | Never "live" — progress inputs are real activity only |
| Financial execution | DISABLED | Separate design, security and explicit owner approval |
| Anything unmeasured | UNKNOWN / NO_DATA | A real measurement — UNKNOWN is never zero |

## Never-fake-work rule

No fabricated bot activity, earnings, balances, trades,
transactions, deliveries, pins, routes, camera feeds, security
events, API connectivity or telemetry. Demo/simulated/display data
stays distinguishable from genuinely live data. Absence states never
render green; no single 0–100 score summarises a place, layer or
bot; a reported zero is valid only if actually measured. Bots
discover, research, rank, explain and prepare — Daniel approves and
signs in his own wallet. IndexedDB stays v3; production (PR #1 /
main) is untouched by this doctrine.

## Depth polish (2026-12-13)

Layer readiness (measured recorded counts only; unmeasured layers
read UNKNOWN, NOT_CONNECTED layers stay NOT_CONNECTED, crypto
flat-map pins never per D6), operating-verb coverage over command
actions, and mode+layer availability live in
`packages/knowledge-data/src/meaning-stars-depth.ts` and render in
`GlobeXPanel`. No layer declares itself LIVE.
