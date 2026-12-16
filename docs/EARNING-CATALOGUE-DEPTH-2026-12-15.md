# Earning Catalogue Depth Beyond #9 — 2026-12-15

Lane `earning-catalogue-beyond9`, from `f31e08d`. Daniel go-ahead
2026-12-15 22:55 EST. Walkthroughs #1–#9 are built (Honeygain,
Swagbucks, Brave Rewards, Surveys, Cointiply, Kryptex, Freecash,
KashKick, Mistplay). Fetch is parked as #10 and handled by its own
lane; it is named here as parked and is **not** queued or walked
through again. This lane builds the catalogue depth evidence for
the members after Fetch.

## What landed

Single-home module
`packages/knowledge-data/src/earning-catalogue-depth.ts` (web shim
`src/earning-catalogue-depth.ts`; Expo mobile imports the same
file). The preparation queue renders inside the existing Every
Earning Source catalogue panel on web and mobile — no new route,
section, screen or count, and no change to the catalogue registry
itself (still 101 entries, 0 verified).

Everything is derived from `earning-sources.ts` registry fields
checked 2026-12-14. No new vendor fact, term, minimum, fee or rate
is asserted.

## Census (derived, sums to the catalogue total)

101 catalogued = 15 built-walkthrough members (#1–#9, including the
seven survey panels covered by walkthrough #4) + 1 parked Fetch +
5 closed do-not-join + 2 unconfirmed + 21 capital/hardware + 7
discovery-only with no payout + 23 audience/skill/client + 5
wallet/token-gated play-and-earn + 5 recorded US-excluded + 1
dependency hub (FaucetPay is a micro-wallet that collects other
sites' payouts, not an earner itself) + **16 queue-eligible**.

## Preparation queue after Fetch (top 8 shown)

Order is preparation evidence only — no-spend before
spend-required, Android-recorded before web-recorded, recorded
payout-route verifiability, fewer recorded risk flags, registry
order. It is **not** an earnings ranking: profitability is
UNKNOWN for every member and no return, yield or earnings figure
is stated anywhere on this surface.

1. InboxDollars — gift rewards, Android recorded
2. Pawns.app — gift rewards, Android recorded
3. FireFaucet — faucet, web recorded (phone use UNVERIFIED)
4. Microsoft Rewards — browser rewards, web recorded
5. Gener8 — browser rewards, web recorded
6. FaucetCrypto — faucet, web recorded
7. DutchyCorp Final Autoclaim — faucet, web recorded
8. CoinGecko Candy — learn, web recorded

Cashback members (TopCashback, Ibotta, Upside, Rakuten, PayPal
Honey, BeFrugal, Capital One Shopping, Lolli) are eligible but
queue behind every no-spend member: cashback value only follows
spending already planned and is never a reason to spend.

## Honesty law

- Every queued member DISCOVERED, none VERIFIED; no payout has
  been observed for any of them; recorded risk flags and
  eligibility travel with each member and are shown in both
  panels. Colour law unchanged: amber DISCOVERED, gold recorded
  payout route, violet category, no green anywhere.
- Observation-only, live seam NOT_CONNECTED, `canExecute` false.
  MTI6 catalogues and prepares only — it never joins, signs up,
  installs, plays, deposits, gambles, spends, withdraws or
  connects an account or wallet. Never deposit, never gamble,
  never spend to earn faster, never pay to withdraw or unlock.
- Blockers before any future walkthrough are recorded per member:
  verify current eligibility, region, payout route, minimum, fees
  and timing on the official site; pick the payout route before
  earning; the owner joins himself outside MTI6; queue position
  alone authorizes nothing.
- US-excluded members are never queued for the owner, and
  web-recorded members never claim phone use works — it reads
  UNVERIFIED until checked.

## Verification

`scripts/earning-catalogue-depth-test.mjs` (census accounting,
pinned queue order, Fetch exclusion, no-figure scan, web+mobile
panel honesty), plus tsc, build, bundle budget and route smoke in
the lane report. Counts elsewhere unchanged (catalogue 101,
DEX 58, screens 25, mobile parity 25/25 as recorded at base).
