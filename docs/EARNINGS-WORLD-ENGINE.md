# Earnings World Engine (Track E — Daniel, 2026-12-13 9:34 PM + upgrades)

Screens first. Earnings is **every opportunity the bots lawfully find
worldwide — not only what Daniel owns.** Discovery records; it never
invents. Base: development `63c4c16`; Earnings immersive A–D integrate
separately — this track is additive and the integrator sequences it.
Main untouched, PR #1 not merged. No execution, signing, spending, keys.

## Surfaces

- **World Earnings Map zoom ladder** — World > Continent > Country >
  State > County > City > Town > Neighborhood > Street >
  Property/Business. Recorded locations only; a level without sourced
  records reads `NO_PINS`. D4 and the canonical Earnings 20 are
  untouched; this layer sits beneath them.
- **Pin types** — rental house, hotel, farm, restaurant, car/boat
  rental, Amazon/Shopify store, warehouse, factory, diamond, gold,
  land, apartment, mobile asset, AI business. A type is a
  classification, not a claim: pins exist only from sourced records
  with provenance + a real recorded location.
- **Discovery layer (colour law)** — Owned green **only when ownership
  is VERIFIED**; Potential blue; Investigating amber; Urgent red
  **only CONFIRMED active time-sensitive**. Absence never green.
- **Ownership badges** — Owned / Opportunity Found / Under
  Investigation / Proposed Project / In Development / Producing
  Income. Producing Income only from recorded verified income
  (green profits law), never projected.
- **Texas** is a structure example only — the shape of a state
  drill-down, `NO_PINS`, with no invented listings/counts/opportunities.
- **Intelligence** — projected income, startup cost, risk, competition,
  expansion, automation, ROI, payback, profit, difficulty, priority,
  bot recommendation: qualitative bands only, `UNKNOWN` never zero,
  no 0–100 scores, percents, APY, or guarantees.
- **Build it ourselves** — Land Found > Buy > Build > Operate > Earn
  for houses, apartments, hotels, warehouses, farms, restaurants,
  manufacturing, robotics. Bots may recommend even where nothing
  exists yet, always labelled **PROPOSED**; each step needs Daniel.
- **Ecosystem** — Land > Farm > Food > Restaurant > Revenue > More
  Land > Houses > Rental > Hotels > Tourism > Manufacturing, labelled
  **PLANNED**; links light only on recorded connections.
- **Opportunity Scanner + Bot Discovery Feed** — recorded counts/cards
  only, filters by layer/badge/confidence/type/vault, click jumps to
  the master map seam (`onJumpToMap`).
- **Bot scan lanes** — houses rent/sale, apartments, hotels,
  campgrounds, farm/raw land, vehicle/boat rental, restaurants,
  ecommerce, warehouses, manufacturing, AI, digital services, mobile
  assets, gold, small businesses, development, franchises,
  partnerships, services. Lawful sources only, provenance + owner
  review; no scraping bypass, CAPTCHA/auth/paywall evasion, or fakes.

## Trust & Verification (integrated, not duplicated)

Confidence — **VERIFIED / LIKELY / UNCONFIRMED / HIGH RISK /
REJECTED** — is a qualitative reading of the existing **Bot
Verification Pipeline** state + evidence, never a percent and never a
second pipeline. Premium presentation only after verification. Scam
checks (seller identity, right to sell, price sanity, duplicates,
payment-rail safety, source reputation, document consistency,
too-good-to-be-true) are named when unrun/failed, never assumed
passed. Multi-bot chain Discovery > Research > Verification > Risk >
STAR with canonical Tribe principals as assignments; **no single bot
approves** — approval is Daniel's alone.

Workflow, no jumps: DISCOVERED > INVESTIGATING > VERIFYING > RISK
REVIEW > APPROVED (Daniel only) > WATCHLIST > PURSUED.

**Opportunity Vault** — Active / Watchlist / Future / High Capital /
Rejected / Historical / Completed, permanent provenance; resurface
only when funds are **recorded**, back through owner review.

**Heat map** — measured recorded-pin density only, `UNKNOWN`
otherwise; red is never density alone.

**STAR Command View** — recorded-today counts, qualitative priority
ranking (UNKNOWN last), no numeric score.

**Opportunity Intelligence System** — Map > Feed > Verification >
Risk > Vault > Action Planner. The planner prepares steps for Daniel;
it never executes, signs, or spends.

## Files

- `packages/knowledge-data/src/earnings-engine.ts` — shared contract
  (web + Expo, single home).
- `src/earnings-engine.ts` — web shim.
- `src/worlds/EarningsEnginePanel.tsx` — web panel, mounted additively
  in `EarningsWorld` after `EarningsWorldMap` (2-line mount; if the
  immersive A–D mount lands first, keep both — order: immersive shell,
  map, engine panel).
- `mobile/src/components/EarningsEnginePanel.tsx` — Expo seam, same
  contract; mount in `EarningsScreen` beside the other panels.
- `scripts/earnings-engine-test.mjs` — contract/panel checks
  (in-memory esbuild bundle, writes nothing).

Preview taps: Earnings → Earnings World Engine panel → tap zoom
levels (World…Property/Business, each NO_PINS until sourced records),
tap scanner layer cards (jump-to-map seam + feed filter), tap
confidence chips (feed filter), read Trust & Verification / Vault /
STAR Command sections.
