# Globe View Mode Orb — Lane Y (Dec 14, 2026)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Owner vision: planet-scale intelligence globe, far-right View Mode Orb.
Registry single-home: `packages/knowledge-data/src/globe-view-modes.ts`
(web shim `src/globe-view-modes.ts`, mobile imports the package file).
Orb UI: `src/worlds/GlobeViewModeOrb.tsx`, mounted in WorldGlobe core.
Mobile parity: `mobile/src/components/GlobeViewModesPanel.tsx` in the
Globe "View Modes" sheet (edge tab rewired from decoy to real sheet);
mobile map engine NOT_CONNECTED, so selecting a mode there shows its
honest state and changes nothing.

## Census: 28 modes = 6 LIVE + 12 PARTIAL + 10 FUTURE

| Mode | Group | State | Renders (wired seams) | Named NOT_CONNECTED |
|---|---|---|---|---|
| Electric Blue Command (default) | signature | LIVE | vector floor, night terminator, recorded focus | red only on verified active alerts |
| Political | standard | LIVE | streets base, labels | parcel/building intelligence |
| Satellite | standard | LIVE | satellite tiles | imagery date UNKNOWN, 3D extrusion |
| Terrain | standard | LIVE | floor + hillshade | per-point elevation, river flow |
| Wireframe Earth | signature | LIVE | wireframe floor, terminator | transparent-ocean shader |
| Night Earth | standard | PARTIAL | real UTC terminator | city-lights imagery |
| Water Systems | standard | PARTIAL | base water, live weather | watershed, flood plain, gauges |
| Natural Earth | standard | PARTIAL | floor + hillshade | forest/wildlife/tree layers |
| Urban Intelligence | standard | PARTIAL | streets, OSM places, cameras | zoning, parcels |
| STAR Intelligence | signature | PARTIAL | security lens, recorded alerts | live bot positions, mission tracks |
| Opportunity | signature | PARTIAL | earnings lens + location rules | recorded opportunities 0 — NO DATA |
| Knowledge | signature | PARTIAL | OSM places, encyclopedia 2,784 UNVERIFIED | geo-pinned entities, history layer |
| Galactic Command | future | FUTURE | — | space backdrop engine |
| Neural Network Earth | future | FUTURE | — | city-node graph |
| Quantum Grid | future | FUTURE | — | energy-geometry renderer |
| Civilization Flow | future | FUTURE | — | flow datasets |
| Historical Time Machine | future | FUTURE | — | historical layers |

## Honesty rules enforced

- A mode renders only layers real data supports; presets drive the
  existing seams (base/terrain/lens/toggles + Globe Designer floor).
- FUTURE modes have no preset; selecting one never changes the map.
- Unavailable layers named NOT_CONNECTED; UNKNOWN never zero.
- Red only verified active alerts; green only verified active
  opportunities (none recorded — Opportunity mode glows nothing green).
- Community evidence (OSM places) never lights verified pins.
- Zoom hierarchy coverage labelled in-sheet (parcels NOT_CONNECTED;
  an address does not guarantee a visible building).
- Counts unchanged: DEX58 53/58+5, modes 31, bots 58/58, Angels 7,
  encyclopedia 2,784.

Expansion (owner, Dec 14): Wealth Pulse, Intelligence Grid, Holographic
(LIVE), Urban Pulse, Civilization, Opportunity Constellation (PARTIAL);
Ancient/Future/Cosmic/Energy/Life Earth (FUTURE, never applied).
Four Earth layers of the main World Map Engine + World Earnings Map
Engine (not Crypto globe, D6 sphere-only): Physical Earth PARTIAL
(corrected Dec 15 Lane 6: derived rollup of the 17 PCC toggle
groups in globe-layers.ts — only Roads LIVE of Physical's 11);
Earnings Earth, Tribe Intelligence Earth, Knowledge Earth PARTIAL with
named NOT_CONNECTED remainders — shown in the orb sheet.

Expansion 2 (owner, Dec 14): World Earnings Engine immersive map in
the orb sheet — pulse legend (gold wealth / green verified earnings
only, NONE_RECORDED / blue knowledge / purple AI / red verified risk
only), animated streams only where real flow data exists (flights,
curated streams) else conceptual NOT_CONNECTED, 8 earnings data
layers (Business/AI/Commerce/Real Estate/Resource/Education/
Employment/Opportunity) each sourced-only with honest state, scores
only from recorded evidence with dimensions. Control pod: orb stays
far-right top gutter (56px glowing) — bottom-right is owned by the
STAR orb + zoom column, documented collision avoidance.

Test: `scripts/globe-view-modes-test.mjs` 17/17.
