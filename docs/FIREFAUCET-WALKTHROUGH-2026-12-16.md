# FireFaucet Walkthrough #13 — 2026-12-16 (Wave 28)

Derivation checked in code, not assumed: Fetch is #10,
InboxDollars #11 (queue 1), Pawns.app #12 (queue 2); the
earning-catalogue preparation queue after Fetch
(`earning-catalogue-depth.ts`, derived from registry fields)
orders FireFaucet third (= #13). Microsoft Rewards is queue
4 and CoinGecko Candy queue 8 — neither is #13. Queue order
is preparation evidence, never an earnings ranking;
profitability UNKNOWN, no figure stated.

## What landed

Single-home module
`packages/knowledge-data/src/firefaucet-walkthrough.ts`
(web shim `src/firefaucet-walkthrough.ts`; Expo mobile
imports the same file), web + mobile panels inside the
existing Earnings surfaces — no new route, section, screen
or count; catalogue registry unchanged (101 entries, 0
verified). Earning honesty sweep extended to the new
registry/panels/walkthrough row.

Grounding is the catalogue row only: FAUCET, DISCOVERED,
payouts "13 cryptos + gift cards", Web, "30-minute faucet +
auto-faucet converting task points to crypto", risk "Daily
withdrawal cap; opaque point conversion", eligibility
"Verified email account". Minimums, fees, timing, conversion
rates, ID-check terms and any rate are NOT RECORDED —
UNKNOWN, verify on the official site. The only selectable
payout mode is GIFT_CARD (recorded route with a
venture-ledger mode, picked before earning); the 13 crypto
routes are recorded-only, named, never selectable — a crypto
route is a Crypto World wallet decision MTI6 never makes.
Phone-browser use is UNVERIFIED (Web only recorded).

## Honesty law

Observation-only, live seam NOT_CONNECTED, `canExecute`
false. MTI6 never joins, signs up, claims, auto-claims, plays
tasks, deposits, gambles, spends, withdraws, or connects an
account or wallet. No return, APY, deposit or gamble surface
is derived or offered. Owner joins himself outside MTI6.
Never deposit, never gamble, never spend to earn faster,
never pay to withdraw/unlock. Recorded payouts NO_DATA until
a known amount lands and is owner-recorded; UNKNOWN never
$0; DISCOVERED is not VERIFIED; no playbook rank claimed.

## Verification

`scripts/firefaucet-walkthrough-test.mjs` (queue derivation
incl. Microsoft Rewards queue-4 / CoinGecko Candy queue-8
pins, catalogue row, payout modes, quest derivation, panel
wiring) plus the extended
`scripts/earning-honesty-sweep-test.mjs`. Counts elsewhere
unchanged (catalogue 101, DEX 58, screens 25).
