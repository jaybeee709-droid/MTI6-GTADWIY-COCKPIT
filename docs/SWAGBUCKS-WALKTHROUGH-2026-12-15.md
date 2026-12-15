# Swagbucks Walkthrough (#2) — 2026-12-15

Lane `earn-walk2`, base `c3d2065`. Local only until integrated
through the standing pipeline. Mirrors the Honeygain-first
playbook pattern (`earnings-ventures-depth`); Honeygain stays
first, Kryptex stays experiment-last. No new screen, section,
tab, or count: mounted inside Earnings World (web) and the
existing mobile Earnings section.

## What was built

- `packages/knowledge-data/src/swagbucks-walkthrough.ts` — single
  home shared web + Expo mobile (`src/swagbucks-walkthrough.ts`
  shim). Payout-mode choice before earning, 6-step recorded-only
  quest, risks, intel wiring, laws, summary.
- `src/worlds/SwagbucksWalkthroughPanel.tsx` — web surface:
  payout picker (recorded to the same venture-evidence ledger,
  subject `swagbucks`), step recording, risks, five intel
  components, risk locks, STAR/Tribe proposal.
- `mobile/src/components/SwagbucksWalkthroughPanel.tsx` — parity
  card, same registry, `touch.min` targets; evidence is
  web-recorded, mobile reads UNKNOWN/NO_DATA until then.
- `packages/knowledge-data/src/intel-fabric.ts` — `earn:swagbucks`
  now maps to the rank-2 `gift-offerwall` playbook (it names
  Swagbucks), so profitability/effort derive from that playbook
  instead of UNKNOWN. No new opportunity; counts unchanged.
- `earnings-ventures-depth.ts` — payout-mode/destination unions
  gain `GIFT_CARD` so the shared ledger can record it.
- `scripts/swagbucks-walkthrough-test.mjs` — honesty pins.

## Evidence status (grounding)

Every vendor fact derives from registries already in the repo:
`earning-sources.ts` records Swagbucks as **DISCOVERED** (not
VERIFIED), GIFT_REWARDS, payouts "PayPal USD, gift cards",
Web/Android/iOS, "Points for surveys, shopping, games, offers,
receipts", risk flag "Small, slow earnings; screen-outs
common", eligibility "Region-limited; 18+ most regions";
`mining-knowledge.ts` TOP_STRATEGY rank 2 (gift/offerwall)
names Swagbucks with the decision rule: one account per
platform, no VPN, never pay for an offer, no card for "free
trials" without a cancel plan, screenshot terms first.

**NOT RECORDED / UNVERIFIED** (not invented): payout minimums,
fees, point value, payout timing, privacy/data-sharing terms,
and any crypto payout option. The surface labels each of these
NOT RECORDED/UNVERIFIED and tells the owner to read current
official terms before joining.

## Intel wiring

- Five shown components (profitability, reliability, risk,
  effort, hardware) from `intel-fabric.ts`, evidence named, no
  single score. Reliability stays UNKNOWN — no recorded payout.
- Risk locks from the `active-hour` strategy play (stop rules,
  diversification, downside named), downside and scale gate
  shown.
- Capital ladder stage 1 SEED; scaling only on recorded payouts.
- STAR/Tribe assignment proposal from the intel fabric
  (JOSEPH, Rewards optimisation), state
  `PROPOSED_NOT_ASSIGNED`, denied: execute/sign/sign-up/
  wallet-connect/credential-handling.
- `CAN_EXECUTE=false`; live seam NOT_CONNECTED.

## Owner-only (never bots)

Joining/signing up, choosing and recording the payout mode,
doing surveys/offers, redeeming, and recording evidence.
Bots prepare and rank only; no sign-up automation, no
credential handling, no balance shown that is not real.
Recorded payouts read NO_DATA until a known amount lands in a
destination the owner controls and is owner-recorded; UNKNOWN
is never $0. IndexedDB stays v3 (localStorage ledger, no new
store).

## Counts unchanged

DEX58 53+2+3+0=58, API panel untouched, screens 25, mobile
sections 14, Angels 7, encyclopedia 2,784 UNVERIFIED. This lane
adds one panel inside existing surfaces and one test script.
