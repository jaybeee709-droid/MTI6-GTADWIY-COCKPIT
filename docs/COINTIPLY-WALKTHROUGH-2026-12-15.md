# Cointiply Walkthrough (#5) — 2026-12-15

Wave2 B1, base `029fbab` (branch `wave2/b2`, B2 done).
Local only, never pushed from this lane. Mirrors Honeygain
(#1), Swagbucks (#2), Brave Rewards (#3) and Surveys (#4);
Kryptex stays rank 6 EXPERIMENT LAST. No new screen,
section, tab, or count: mounted inside Earnings World (web)
and the existing mobile Earnings section, after the Surveys
panel.

## Rank-5 pick (derived, not free-chosen)

`mining-knowledge.ts` TOP_STRATEGY for phone-only/no-capital/US:
1 Honeygain, 2 gift/offerwall (Swagbucks built as #2),
3 Brave Rewards, 4 Surveys, **5 Cointiply — Faucet (game,
capped minutes)**, HIGH effort, $0 cost, MEDIUM risk, play
"Claim faucet / offerwalls, withdraw at threshold rather
than accumulating a custodial balance. Never deposit, never
gamble the balance on-site", decision rule "Only if enjoyed
as a game; cap daily minutes; withdrawal fees can erase
micro-balances — batch."

## Observation-only

MTI6 records and prepares only: it does not claim, click,
play, survey, deposit, gamble, withdraw, sign up, or connect
a wallet. Live seam **NOT_CONNECTED**; `CAN_EXECUTE=false`.
The owner alone decides whether to join, outside MTI6, and
does every step himself.

## What was built

- `packages/knowledge-data/src/cointiply-walkthrough.ts` —
  single home shared web + Expo mobile
  (`src/cointiply-walkthrough.ts` shim). Payout-route choice
  before earning, 6-step recorded-only quest (read → pick
  route → join → minute cap → snapshot → payout), Galaxy
  A14 impact, venture-evidence path, risks, intel wiring
  (five components, all 6 risk locks), laws, summary.
- `src/worlds/CointiplyWalkthroughPanel.tsx` — web surface:
  payout-route picker recorded to the shared venture-evidence
  ledger (subject `cointiply`), step recording, A14 impact,
  evidence path, risks, intel, STAR/Tribe proposal. 44px
  targets, no green/red.
- `mobile/src/components/CointiplyWalkthroughPanel.tsx` —
  parity card, same registry, `touch.min` targets; evidence
  is web-recorded, mobile reads UNKNOWN/NO_DATA until then.
- No registry/intel changes needed: `earn:cointiply` already
  maps to the rank-5 `cointiply-faucet` playbook in
  `intel-fabric.ts` (BENJAMIN · Micro-earnings scout ·
  PROPOSED_NOT_ASSIGNED), and the existing
  `SELF_CUSTODY` / `CUSTODIAL_PAYOUT_ACCOUNT` payout modes
  cover the routes — no union change, counts unchanged.
- `scripts/cointiply-walkthrough-test.mjs` — 17 honesty pins.

## Evidence status (grounding)

Every vendor fact derives from registries already in the
repo: `earning-sources.ts` records Cointiply as
**DISCOVERED** (not VERIFIED), FAUCET, payouts
"BTC, DOGE, DASH, LTC", "Web / Android / iOS", "Rewards
platform with faucet element since 2018", risk flags
"Withdrawals may hold up to 45 days; VPN use ends account",
eligibility "Account required"; `mining-gift-discovery.ts`
adds get-paid-to rewards site (games, surveys, offerwalls,
PTC ads) paying Coins convertible to crypto, "the classic
hourly faucet is gone", withdrawal thresholds reported
Oct 2026 from a third-party review, "One account per
person; VPN/multi-account bans with balance loss reported",
"Offer rewards can be held while partners verify", and
"MTI6 has observed no payout". Payout state everywhere:
VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT.

**Label mismatch shown, not hidden** (audit MG-22): typed
FAUCET while the recorded truth is a get-paid-to rewards
site and the classic hourly faucet is gone.

**No rate claims:** MTI6 states no $/hour, no per-claim
amount, and no Coins conversion rate. Unquantified registry
characterisations of earnings speed (audit MG-23) are not
repeated as rates; effective pay is UNKNOWN until a payout
lands and the owner records the time it took.

**NOT RECORDED / UNVERIFIED** (not invented): current
thresholds (only the Oct 2026 reported ones are named,
labelled reported), fees, hold terms, coin availability,
custodial-destination availability, account/privacy terms,
and Galaxy A14 storage/RAM/battery/data impact amounts. The
surface labels each NOT RECORDED/UNVERIFIED/UNKNOWN and
tells the owner to verify current terms on the official
site before joining.

## Hard lines

Never deposit, never gamble the balance on-site, never pay
to withdraw/unlock. One account, no VPN. Payout coin +
destination picked and recorded before the join step
unlocks; daily minute cap set by the owner; withdraw at
threshold rather than accumulating a custodial balance,
batched against fees. Bots never sign up, claim, play,
answer, connect a wallet, or handle credentials/seed
phrases. Recorded payouts read NO_DATA until a known amount
lands in a destination the owner controls and is
owner-recorded; UNKNOWN is never $0. A pending withdrawal
(holds recorded as possible) is not a landed payout.

## Venture-evidence path

Same append-only ledger as #1–#4 (`mti6_venture_evidence_v1`
localStorage; IndexedDB stays v3, no new store), subject
`cointiply` only: PLAYBOOK_READ → PAYOUT_MODE_RECORDED
(route kind only) → JOIN_CONFIRMED → SETUP_ATTESTED (minute
cap) → BALANCE_SNAPSHOT (amount or UNKNOWN, minutes noted)
→ PAYOUT_RECEIVED (known amount + destination kind verifies;
UNKNOWN amount never verifies, never $0). Corrections are
new records; secret-shaped notes refused.

## Counts unchanged

No screen/section/tab/opportunity added; DEX58, API panel,
screens, mobile sections, Angels 7, encyclopedia counts
untouched by this lane.
