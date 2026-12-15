# Globe Layers Reconcile — Dec 15, 2026 (Overnight Lane 6)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Base e557854. Local commit only, never pushed by lane.

## Single home
`packages/knowledge-data/src/globe-layers.ts` (+ package export
`./globe-layers`, web shim `src/globe-layers.ts`) now owns:
- `PCC_LAYERS` — 17 Planetary Control Center toggle groups, each
  with `earthLayerId` naming the one macro Earth layer it rolls
  into (Physical 11, Earnings 3, Tribe Intelligence 2, Knowledge 1).
- `GLOBE_EARTH_LAYERS` — 4 Earth layers DERIVED from the 17:
  state aggregates constituents (LIVE only if all LIVE, PARTIAL
  if any LIVE/PARTIAL, else NOT_CONNECTED), with derived
  `layerIds` + census. Correction: Physical Earth LIVE → PARTIAL
  (only Roads LIVE of 11; Nature/Maritime NOT_CONNECTED).
- `EARNINGS_DATA_LAYERS` — 8 earnings-axis rows, each cross-linked
  via `pccLayerId`; state stays earnings-axis (Opportunity
  NO_DATA = 0 recorded vs Earnings seam PARTIAL).

`planetary-control-center.ts` and `globe-view-modes.ts` re-export;
all existing consumer imports unchanged.

## Mobile double-block fixed
GlobeScreen layers sheet rendered shellLayers (5 stale
NOT_CONNECTED bubbles) AND PlanetaryControlPanel. Now one block:
PlanetaryControlPanel, which also shows the derived Earth-layer
rollup (web orb shows census per Earth layer too).

## Mode vocabularies final
`GLOBE_MODE_VOCABULARY` (planetary-control-center.ts): one
canonical vocabulary GLOBE_VIEW_MODES 28 (6 LIVE/12 PARTIAL/10
FUTURE); PCC 12 aliases derived; GlobeX 8 inhabitation/simulation;
Explore 6 focus actions; app ViewMode 3 shell tiers; edge tabs
10 navigation. Counts derived from registries where importable.

Counts unchanged: DEX58 56/58+2, panel 72+7, screens 25, modes 31,
bots 58/58, Angels 7, encyclopedia 2,784, smoke 89.
