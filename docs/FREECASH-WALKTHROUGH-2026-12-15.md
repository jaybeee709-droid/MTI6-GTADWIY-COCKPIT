# Freecash Walkthrough (#7) — 2026-12-15

Wave4 EARNING7, base `37fc125` (integration-wave2, snapshot
content of live development `0d98dde`). Local only, never
pushed from this lane. Mirrors Honeygain (#1), Swagbucks
(#2), Brave Rewards (#3), Surveys (#4), Cointiply (#5) and
Kryptex (#6). No new screen, section, tab, or count:
mounted inside Earnings World (web) and the existing
mobile Earnings section, after the Kryptex panel. Mobile
dedicated parity stays 17/25; walkthrough parity is now
7/7 web + mobile.

## #7 pick (derived, not free-chosen; no rank 7 invented)

`mining-knowledge.ts` TOP_STRATEGY for
phone-only/no-capital/US is complete at 6/6: 1 Honeygain,
2 gift/offerwall, 3 Brave Rewards, 4 Surveys, 5 Cointiply,
6 Kryptex Mobile Mining — EXPERIMENT LAST. There is no
rank 7 and this lane does not invent one. The rank-2
playbook title names its member apps in order — "Freecash,
Swagbucks, KashKick" — and Swagbucks was built as
walkthrough #2, so **Freecash is the first-named unbuilt
member of the highest-ranked playbook with unbuilt
members** (MEDIUM effort, MEDIUM risk, cost "$0 if strict
no-pay rule holds", decision rule "Only start offers whose
claimed reward / estimated hours beats the survey
baseline; one account per platform, no VPN; screenshot
terms first"). It is also the first GIFT_REWARDS entry in
`mining-gift-discovery.ts`. Eyebrow reads walkthrough #7 /
rank 2 — never rank 7.

## Observation-only

MTI6 records and prepares only: it does not play, survey,
trial, deposit, gamble, buy, withdraw, sign up, install,
or connect a wallet/account. Live seam **NOT_CONNECTED**;
`CAN_EXECUTE=false`. The owner alone decides whether to
join, outside MTI6, and does every step himself.

## What was built

- `packages/knowledge-data/src/freecash-walkthrough.ts` —
  single home shared web + Expo mobile
  (`src/freecash-walkthrough.ts` shim). Payout route before
  earning (PayPal / gift card / bank / self-custody
  crypto), 6-step recorded-only quest (read → pick route →
  join → screenshot terms + offer floor → snapshot with
  time → payout), Galaxy A14 impact, venture-evidence
  path, risks, intel wiring (five components, all 6 risk
  locks, active-hour strategy play), laws, summary.
- `src/worlds/FreecashWalkthroughPanel.tsx` — web surface:
  payout-route picker recorded to the shared
  venture-evidence ledger (subject `freecash`), step
  recording, A14 impact, evidence path, risks, intel,
  STAR/Tribe proposal. 44px targets, no green/red.
- `mobile/src/components/FreecashWalkthroughPanel.tsx` —
  parity card, same registry, `touch.min` targets;
  evidence is web-recorded, mobile reads UNKNOWN/NO_DATA
  until then and never plays or pays.
- `intel-fabric.ts` one-line mapping fix: `earn:freecash`
  now maps to the rank-2 `gift-offerwall` playbook (as
  `earn:swagbucks` already did; JOSEPH · Rewards
  optimisation · PROPOSED_NOT_ASSIGNED). KashKick, the
  third named rank-2 member, has no `earning-sources.ts`
  row (gift-discovery only), so no intel row exists for it
  — parked, not papered over.
- `scripts/freecash-walkthrough-test.mjs` — 18 honesty
  pins, including "ladder is 6/6, no rank 7".
- `scripts/earning-honesty-sweep-test.mjs` extended to
  walkthrough #7 (registry + both panels swept, R9/R11
  include Freecash): 27/27.
- `freecash-walkthrough` added to
  `packages/knowledge-data/package.json` exports;
  `docs/MOBILE-PARITY-MATRIX-2026-12-15.md` regenerated
  from code (see Counts for pre-existing drift it also
  captures).

## Evidence status (grounding)

Every vendor fact derives from registries already in the
repo: `earning-sources.ts` records Freecash as
**DISCOVERED** (not VERIFIED), GIFT_REWARDS, payouts
"PayPal, bank, crypto, gift cards", "Web / Android / iOS",
"Offerwall: game milestones, surveys, trials", risks "KYC
selfie reported; withdrawal fees; app-store removal/
reinstatement 2026", eligibility "Region-dependent
payouts"; `mining-gift-discovery.ts` adds coins for games/
apps/surveys, crypto "BTC, ETH, LTC, DOGE reported", gift
cards "PayPal, Venmo, Amazon / Apple / Google Play and
100+ gift cards", "first cashout $25 in US with ID check
reported, PayPal fee 5%", "Offer credits can be held/
reversed up to 90 days per terms reporting", "App was
pulled from both stores in April 2026 and returned by June
2026 — install only from official stores/site", and "MTI6
has observed no payout". Payout state everywhere:
VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT.

**Tension shown, not hidden:** the rank-2 playbook says
cash out at the lowest threshold, but discovery reports a
$25 first-cashout gate with an ID check in the US — the
first proof of payment is not a small one, and more time
is sunk before it than the playbook rule assumes.

**No rate or return claims:** MTI6 states no hourly rate,
no per-offer amount, and no coins conversion rate on this
surface. The rank-2 title's rate characterisation of the
class is not repeated here as a rate; effective pay is
UNKNOWN until a payout lands and the time spent is
recorded.

**NOT RECORDED / UNVERIFIED** (not invented): current
first-cashout gate, ID-check terms, PayPal fee (all
reported only), gift-card/bank/crypto minimums and fees,
region availability, offer supply, and Galaxy A14
storage/battery/data amounts. The surface labels each
NOT RECORDED/UNVERIFIED/UNKNOWN and tells the owner to
verify current terms on the official site before joining.

## Hard lines

Never deposit, never gamble, never buy an offer, never
pay to withdraw/unlock, no card for "free trials" without
a cancel plan the owner controls (and never through MTI6).
Payout route picked and recorded before the join step
unlocks; terms screenshotted before any offer; selective
offers above the owner's own floor only; one account, no
VPN; official site/app install only. Bots never sign up,
install, play, answer, connect a wallet/account, or handle
credentials, ID documents, cards, or seed phrases. If the
ID gate is a no, the rung is SKIPPED with that reason,
never forced. Recorded payouts read NO_DATA until a known
amount lands in a destination the owner controls and is
owner-recorded; UNKNOWN is never $0.

## Venture-evidence path

Same append-only ledger as #1–#6 (`mti6_venture_evidence_v1`
localStorage; IndexedDB stays v3, no new store), subject
`freecash` only: PLAYBOOK_READ → PAYOUT_MODE_RECORDED
(route kind only) → JOIN_CONFIRMED (owner-joined, no
deposit, no paid offer) → SETUP_ATTESTED (terms
screenshotted, offer floor set) → BALANCE_SNAPSHOT (amount
or UNKNOWN, time noted) → PAYOUT_RECEIVED (known amount +
destination kind verifies; UNKNOWN amount never verifies,
never $0). Corrections are new records; secret-shaped
notes refused; card codes never enter MTI6.

## Counts

No screen/section/tab/opportunity added; DEX58, API panel,
screens, mobile sections (17/25 dedicated), Angels 7,
encyclopedia counts untouched. Knowledge-data modules
103 → 105 in the regenerated matrix: +1 is this lane
(freecash-walkthrough, exported), +1 is pre-existing
wave3 drift the stale doc had not captured (exports match
modules 105/105, unexported none; both-platforms imports
75 → 77 on the same basis). Mobile component files
49 → 50. Dedicated parity unchanged 17/25.

## Parked

- KashKick (third named rank-2 member) has no
  `earning-sources.ts` row, so no `earn:kashkick` intel
  row; a future lane can add the catalogue row from
  gift-discovery facts, then walkthrough #8.
- Current Freecash terms (gate, ID check, fees, region)
  remain UNVERIFIED until the owner reads them on the
  official site; nothing here joins or installs anything.
