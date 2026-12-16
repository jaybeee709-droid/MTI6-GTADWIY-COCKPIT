# Pawns.app Walkthrough #12 — 2026-12-16 (Wave 18)

Derivation checked in code, not assumed: Fetch is #10; the
earning-catalogue preparation queue after Fetch
(`earning-catalogue-depth.ts`, derived from registry fields)
orders InboxDollars first (= #11) and Pawns.app second
(= #12). CoinGecko Candy is queue position 8, not #12 — it
was named only as an example and the catalogue does not put
it next. Queue order is preparation evidence, never an
earnings ranking; profitability UNKNOWN, no figure stated.

## What landed

Single-home module `packages/knowledge-data/src/pawns-walkthrough.ts`
(web shim `src/pawns-walkthrough.ts`; Expo mobile imports the
same file), web + mobile panels inside the existing Earnings
surfaces — no new route, section, screen or count; catalogue
registry unchanged (101 entries, 0 verified). Earning honesty
sweep extended to the new registry/panels/walkthrough row.

Grounding is the catalogue row only: GIFT_REWARDS, DISCOVERED,
payouts "PayPal/Venmo/bank/BTC/gift cards", Android/iOS,
"Former bandwidth app; now surveys/games/quests — internet
sharing discontinued 2026", risk "Do not catalogue as passive
bandwidth income; old guides stale", eligibility "Active time
required". Minimums, fees, timing, ID-check terms and any rate
are NOT RECORDED — UNKNOWN, verify on the official site.
Selectable payout modes are PAYPAL / BANK / GIFT_CARD (recorded
routes with a venture-ledger mode, picked before earning);
Venmo/BTC are recorded-only, named, never selectable — a BTC
route would be a wallet decision MTI6 never makes.

## Honesty law

Observation-only, live seam NOT_CONNECTED, `canExecute` false.
MTI6 never joins, signs up, installs, plays, shares bandwidth,
deposits, gambles, spends, withdraws, or connects an account
or wallet. Owner joins himself outside MTI6. Never deposit,
never gamble, never spend to earn faster, never pay to
withdraw/unlock. Recorded payouts NO_DATA until a known amount
lands and is owner-recorded; UNKNOWN never $0; DISCOVERED is
not VERIFIED; no playbook rank claimed.

## Verification

`scripts/pawns-walkthrough-test.mjs` (queue derivation incl.
CoinGecko Candy queue-8 pin, catalogue row, payout modes,
quest derivation, panel wiring) plus the extended
`scripts/earning-honesty-sweep-test.mjs`. Counts elsewhere
unchanged (catalogue 101, DEX 58, screens 25).
