# Canonical-20 + mobile parity checker — Wave 2 B2 (2026-12-15)

Base `036c1a6`. Local commit only; no push, no main/production,
no money, no secrets. Taxonomy parity only — this claims nothing
about live earnings or connectivity; totals stay UNKNOWN/NO_DATA
until a source is connected and `CAN_EXECUTE` stays false.

## What was missing

Pieces were pinned in isolation (sitemap test pins the list,
immersive-mobile test pins the mobile grouping), but no single
checker crossed every surface carrying the 20 canonical Earnings
categories. A rename in legacy `js/worlds.js`, a dropped category
in the D4 table (silently falling to the default NEVER rule), a
drifted detail string, or a re-typed list in a mobile file would
have passed every existing suite.

## The checker

`scripts/canonical20-mobile-parity-test.mjs` (28 checks,
auto-discovered by `scripts/run-all-tests.mjs`). The oracle is the
canonical 20 verbatim in order, pinned in the script; changing it
is a taxonomy ruling for Daniel, not a refactor. It verifies:

- **Shared home** — `packages/knowledge-data` worlds-data
  `EARNINGS_CATEGORIES` == oracle; `src/worlds-data.ts` is a pure
  re-export (no second literal list).
- **Legacy JS, executed not regexed** — `js/worlds.js` categories
  == oracle, `isNamedEarningsCategory`/`classify` agree;
  `js/modules/earn.js` DETAILS keys == oracle and
  `EARNINGS_DETAILS` values are verbatim-equal to them, as the
  source claims.
- **D4 law** — `EARNINGS_LOCATION_RULES` keys == oracle (no
  category silently defaults to NEVER), split exactly
  3 PLACE_BOUND / 5 PIN_FROM_RECORD / 12 NEVER, parity-surface pin
  lists and `earningsPinRule` agree per category.
- **Mobile** — `EARNINGS_STARS` groups each category exactly once,
  metals star empty (branch, not a 21st), violations checker clean
  and proven to bite; EarningsScreen and STAR localBrain derive
  from the shared package; no other mobile file re-types a list
  (≥4 canonical names in one file fails).
- **Web + dashboard** — EarningsWorld tabs derive as
  `['All 20', ...EARNINGS_CATEGORIES]` (sole literal is the form
  default category); `UNIVERSAL_STORES` category union == oracle
  exactly once; hard-asset additive lanes (5) disjoint; every
  `canonicalRef` (screens + sitemap) points at the oracle and the
  screens/sitemap/immersive validators are clean.

Deliberately out of scope: `earning-sources.ts` category labels
(Mining/Faucets/…) are a different observation taxonomy, not the
canonical 20 — that honesty question belongs to the B3 lane, and
asserting subset-of-20 there would be false.

## Verification (this worktree, base 036c1a6)

- Checker: **28/28 passed**, exit 0; discovered and passed via
  `run-all-tests.mjs --only canonical20`.
- Negative controls (mutate, run, restore): mobile grouping
  `Side Hustles`→`Side Hustle` → 2 FAIL, exit 1; legacy
  `js/worlds.js` `Coupons`→`Coupon` → 2 FAIL, exit 1. Both files
  restored byte-identical (`git status` clean apart from the new
  files).
- Neighbouring suites still green: earnings-immersive-mobile
  15/15, earnings-sitemap 57/57, earnings-screens 31/31,
  mobile-parity 14/14, parity-surface 16/16,
  earnings-universal-dashboard 42/42, hard-assets 23/23,
  earnings-immersive-shell 33/33.
- Note: this worktree had no `node_modules`; tests ran against a
  borrowed sibling `node_modules` symlink (esbuild), removed
  before commit and not part of the change. On-device Galaxy
  proof is Daniel's and is not claimed.
