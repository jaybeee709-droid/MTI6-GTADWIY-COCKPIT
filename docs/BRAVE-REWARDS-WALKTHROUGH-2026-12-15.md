# Brave Rewards Walkthrough (#3) — 2026-12-15

Lane `earn-walk3`, base `43bd19d` (development). Local only,
never pushed from this lane; integration through the standing
pipeline. Mirrors Honeygain (#1, `earnings-ventures-depth`)
and Swagbucks (#2, `swagbucks-walkthrough`); Kryptex stays
rank 6 EXPERIMENT LAST. No new screen, section, tab, or
count: mounted inside Earnings World (web) and the existing
mobile Earnings section, after the Swagbucks panel.

## Rank-3 pick (derived, not free-chosen)

`mining-knowledge.ts` TOP_STRATEGY for phone-only/no-capital/US:
1 Honeygain, 2 gift/offerwall (Swagbucks built as #2),
**3 Brave Rewards — Browser (free rider)**, NEAR_ZERO effort,
$0 cost, LOW risk, decision rule "worth it only as a rider on
existing browsing; verify current US payout method in-app
before counting anything." That is the rank-3 source; surveys
(4), Cointiply (5) and Kryptex (6, experiment-last) are not
jumped.

## What was built

- `packages/knowledge-data/src/brave-rewards-walkthrough.ts` —
  single home shared web + Expo mobile
  (`src/brave-rewards-walkthrough.ts` shim). Payout-route
  choice before earning, 6-step recorded-only quest, Galaxy
  A14 impact, venture-evidence path, risks, intel wiring
  (five components, all 6 risk locks), laws, summary.
- `src/worlds/BraveRewardsWalkthroughPanel.tsx` — web surface:
  payout-route picker recorded to the shared venture-evidence
  ledger (subject `brave-rewards`), step recording, A14
  impact, evidence path, risks, intel, STAR/Tribe proposal.
  44px targets, no green/red.
- `mobile/src/components/BraveRewardsWalkthroughPanel.tsx` —
  parity card, same registry, `touch.min` targets; evidence is
  web-recorded, mobile reads UNKNOWN/NO_DATA until then.
- `packages/knowledge-data/src/intel-fabric.ts` —
  `earn:brave-rewards` now maps to the rank-3 `brave-rewards`
  playbook, so profitability/effort derive from that playbook
  (WEAK/STRONG) instead of UNKNOWN. No new opportunity;
  counts unchanged. Assignment proposal REUBEN · Browser
  rewards watch · PROPOSED_NOT_ASSIGNED.
- `earnings-ventures-depth.ts` — payout-mode union gains
  `CUSTODIAL_PAYOUT_ACCOUNT` / `SELF_CUSTODY` and destination
  gains `CUSTODIAL_PAYOUT_ACCOUNT`, so the shared ledger can
  record the Brave route kind (never account numbers/keys).
- `scripts/brave-rewards-walkthrough-test.mjs` — honesty pins.

## Evidence status (grounding)

Every vendor fact derives from registries already in the repo:
`earning-sources.ts` records Brave Rewards as **DISCOVERED**
(not VERIFIED), BROWSER_REWARDS, payouts "BAT token",
"Brave browser desktop/Android", "Opt-in Brave Ads earn BAT
to connected payout account", risk flags "KYC with custodial
payout; region-locked options; token volatile", eligibility
"Enable Rewards + connect payout account";
`mining-gift-discovery.ts` adds Android earns / iOS cannot,
"BAT deposits to a connected payout account; amount varies
by region/ads — pocket change, not income. MTI6 has observed
no payout", and "Payout account connection required to earn
(custodial partner or self-custody) — owner connects himself,
never through MTI6"; TOP_STRATEGY rank 3 supplies effort/
risk/decision rule. Payout state everywhere:
VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT.

**NOT RECORDED / UNVERIFIED** (not invented): payout minimums,
fees, BAT rate/amount, payout timing, custodial partner
identity, whether self-custody is offered in the US on
Android, privacy/data terms, and Galaxy A14 storage/RAM/
battery/data impact amounts. The surface labels each
NOT RECORDED/UNVERIFIED/UNKNOWN and tells the owner to verify
the current US payout method in-app before enabling Rewards.

## Payout before earning + Galaxy A14

Route is picked and recorded before the join step unlocks,
because the registry records connection is required to earn:
browsing with Rewards on but no verified route can strand
uncollectable BAT. A14: base model recorded in-repo as 4 GB
RAM; Android is an earning platform (unlike iOS), no mining
and no 6 GB requirement (Kryptex contrast); cost is a second
browser + opt-in ad attention, impact amounts UNKNOWN —
rider-only rule, stop if it slows the phone.

## Intel wiring

- Five shown components (profitability WEAK at rank 3,
  reliability UNKNOWN — no recorded payout, risk, effort
  STRONG, hardware) from `intel-fabric.ts`, evidence named,
  no single score.
- All **6 risk locks** shown in full (cap-per-source,
  stop-rules, diversification, verified-only-scaling,
  downside-named, never-never-losing); strategy play
  `passive-stack` (Honeygain + Brave + cashback riders) with
  downside and scale gate.
- Capital ladder stage 1 SEED; scaling only on recorded
  payouts. `CAN_EXECUTE=false`; live seam NOT_CONNECTED.

## Venture-evidence path

Same append-only ledger as #1/#2 (`mti6_venture_evidence_v1`
localStorage; IndexedDB stays v3, no new store), subject
`brave-rewards` only: PLAYBOOK_READ → PAYOUT_MODE_RECORDED →
JOIN_CONFIRMED → SETUP_ATTESTED → BALANCE_SNAPSHOT →
PAYOUT_RECEIVED (known amount + destination kind verifies;
UNKNOWN amount never verifies, never $0). Corrections are
new records; secret-shaped notes refused.

## Owner-only (never bots)

Installing Brave, enabling Rewards, KYC, connecting any
custodial/self-custody payout route, and recording evidence.
Bots prepare and rank only; no sign-up/install automation, no
wallet connection, no credential/seed handling, no balance
shown that is not real. Recorded payouts read NO_DATA until a
known amount lands in a destination the owner controls and is
owner-recorded.

## Counts unchanged

No screen/section/tab/opportunity added; DEX58, API panel,
screens, mobile sections, Angels 7, encyclopedia counts
untouched by this lane (verified by test sweep/smoke at
integration). This lane adds one panel inside existing
surfaces, one registry, one test script, one doc.
