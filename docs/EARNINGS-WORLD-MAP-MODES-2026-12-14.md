# Earnings World Map Modes + Free Roam Toggle — 2026-12-14 (Lane AA)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Owner direction: Earnings World feels different from the main
World Engine. World Engine = PLANET EARTH. Earnings World =
PLANET OPPORTUNITIES. Crypto World = PLANET CRYPTO. GTADWIY =
PLANET EXPLORATION. Same Earth underneath, different lens, one
tap apart. "You can hit free roam toggle button on the world
map Engine section."

## Built

- Single-home registry
  `packages/knowledge-data/src/earnings-map-modes.ts` (web shim
  `src/earnings-map-modes.ts`, mobile imports package source,
  export declared in package.json).
- VIEW orb (top-right, ⚡ VIEW) with 10 categories: Map Style,
  Assets, Opportunities, Businesses, Income, Real Estate,
  Investments, Markets, Bots, Everything — each with honest
  state (LIVE / PARTIAL / NOT_CONNECTED) and note.
- 6 map styles: Earnings Command (signature default, LIVE),
  Standard World (LIVE), Satellite Earnings (NOT_CONNECTED —
  no tile layer, selecting fakes nothing), Economic Night
  (PARTIAL — glow only where recorded pins exist), Urban
  Wealth (NOT_CONNECTED), Network View (PARTIAL — recorded
  pins as nodes, no invented money routes).
- 8 filters: Businesses, Real Estate, Retail, Delivery,
  Income, Local Opportunities, Investments, Bot Discoveries —
  toggles with honest states; NOT_CONNECTED filters start off.
- Opportunity Mode beacons derive ONLY from recorded
  opportunities: green Verified Active, gold High Potential,
  blue Researching, purple STAR Recommended, red Verified
  Risk. Every record is UNVERIFIED, so today every beacon is
  blue Researching; the other classes read NONE_RECORDED until
  recorded verification / potential / recommendation / risk
  evidence exists. Colour law held.
- Special modes: Opportunity Mode, Wealth Flow
  (NOT_CONNECTED — no flow feed, routes never invented), STAR
  Earnings (PARTIAL — recorded state only), City Mode
  (PARTIAL), Opportunity Constellation (PARTIAL — recorded
  stars/clusters), Building View (PARTIAL — panel from a
  recorded opportunity; Visit Store / Shop / Delivery
  NOT_CONNECTED until a real merchant is recorded).
- Panel `src/worlds/EarningsMapModesPanel.tsx` mounted in
  EarningsWorld under the D4 EarningsWorldMap; black/deep-blue
  planet styling, 44px targets, 360px-safe wrapping.
- Free Roam toggle `src/worlds/FreeRoamToggle.tsx` on the
  World Map Engine section (globe earnings edge panel):
  🎮 FREE ROAM → GTADWIY exploration layer over the World
  Engine reality layer. GTADWIY is its own major section
  (sibling lane); until integrated the router falls back to
  the globe — never a dead or fake world.
- Mobile parity card
  `mobile/src/components/EarningsMapModesPanel.tsx` mounted in
  EarningsScreen; same registry, no new section/tab/count.

## Honesty

- Cities glow only where recorded pins exist; no fake flows,
  routes, businesses, buildings, or opportunities.
- Unavailable layers named NOT_CONNECTED everywhere.
- No amount, rate, or earnings claimed; XP/progress stays in
  the D4 map above.
- Counts unchanged: DEX58 53/58+5, modes 31, bots 58/58,
  Angels 7, encyclopedia 2,784, API panel 66+7.

## Verification

`node scripts/earnings-map-modes-test.mjs`, tsc, build, route
smoke — results in lane report. 360px rendered check owed at
preview gate (jsdom does no layout).
