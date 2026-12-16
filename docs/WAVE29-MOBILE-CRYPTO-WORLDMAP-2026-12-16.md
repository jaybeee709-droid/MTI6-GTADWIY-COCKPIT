# Wave 29 — Mobile Depth Census, Crypto World Census, World Map Honesty (2026-12-16)

Base `5373c23`. Three pure derivation slices joining earlier
waves without changing them. No new section, screen, route
or count: mobile parity **25/25** maintained, Crypto World
**58** workspaces, World Map home (route id `globe`)
unchanged. Execution DISABLED, `canExecute` false
everywhere; nothing fetches, connects, or writes a store.

## Mobile depth census (`mobile/src/data/depthWave29.ts`)

Cross-tab of Wave 25 depth tiers × navigation target
(tab/stack) × Wave 14 honesty class (gap-present-not-live /
unproven-not-live / claim-state-drift). The three partitions
must agree with Wave 25 tier totals and Wave 14
gap/unproven/claim totals, or the disagreement is a named
defect. `MEASURED_LIVE` is 0 without fresh sourced evidence;
a LIVE/VERIFIED/DEMO/STALE shell state is claim drift, never
depth. Device proof (Galaxy A14 5G install, restart
persistence, rendered 360px) stays **UNMEASURED** and
owner-gated.

## Crypto World census (`src/crypto-world-depth29.ts`)

Category × dataState matrix (uncategorised stays
`UNCATEGORISED_NOT_RECORDED`, never assigned by invention)
plus per-check-id state census (6 checks × 58 = 348 cells)
over the canonical 58, joining Wave 19 and Wave 15 with
agreement proofs. A gap stays NOT_RECORDED — cost UNKNOWN
never zero, unprofiled risk never "safe". Taxonomy law
unchanged: crypto = Crypto World; non-crypto money =
Earnings and never appears here. No ladder top is EXECUTE.

## World Map honesty (`src/globe-honesty-depth29.ts`)

Wave 15 layer freshness census joined with a Wave 19
coordinate/source row census: every row lands in exactly one
coordinate bucket (PLOTTABLE / UNKNOWN / OUT_OF_RANGE /
SWAP_SUSPECT) and one source bucket (STATIC / SNAPSHOT /
UNKNOWN). UNKNOWN coordinates are never 0,0; swap-suspect
rows are flagged only, never swapped or plotted; static rows
prove nothing about now; snapshots are not polled; none is
live. No tiles, provider, fetch, or polling added.

## Verification

`scripts/wave29-mobile-depth-test.mjs`,
`scripts/wave29-crypto-world-test.mjs`,
`scripts/wave29-worldmap-test.mjs` — partitions, agreement
with carried censuses, tamper/drift controls, absent-input
honesty, no-fetch tripwires.
