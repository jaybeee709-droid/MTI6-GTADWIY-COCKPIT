# KashKick Walkthrough (#8) — 2026-12-15

Wave5 EARNING-8, base `9693a2b` (integration-wave4).
Local only, never pushed from this lane. Mirrors
Honeygain (#1), Swagbucks (#2), Brave Rewards (#3),
Surveys (#4), Cointiply (#5), Kryptex (#6) and Freecash
(#7). No new screen, section, tab, or count: mounted
inside Earnings World (web) and the existing mobile
Earnings section, after the Freecash panel. Mobile
dedicated parity stays 17/25; walkthrough parity is now
8/8 web + mobile.

## #8 pick (derived, not free-chosen; no rank 8 invented)

`mining-knowledge.ts` TOP_STRATEGY for
phone-only/no-capital/US is complete at 6/6: 1 Honeygain,
2 gift/offerwall, 3 Brave Rewards, 4 Surveys, 5 Cointiply,
6 Kryptex Mobile Mining — EXPERIMENT LAST. There is no
rank 8 and this lane does not invent one. The rank-2
playbook title names its member apps in order —
"Freecash, Swagbucks, KashKick" — Swagbucks was built as
walkthrough #2 and Freecash as #7, so **KashKick is the
last-named, last unbuilt member of the highest-ranked
playbook** (MEDIUM effort, MEDIUM risk, cost "$0 if strict
no-pay rule holds", decision rule "Only start offers whose
claimed reward / estimated hours beats the survey
baseline; one account per platform, no VPN; screenshot
terms first"). Building it completes the rank-2 member
set 3/3. Eyebrow reads walkthrough #8 / rank 2 — never
rank 8.

## Catalogue row first

KashKick was gift-discovery-only: no `earning-sources.ts`
row, so no `earn:kashkick` intel row (parked by the
Freecash lane, not papered over). This lane adds the row
first, from gift-discovery facts only: DISCOVERED,
GIFT_REWARDS, `https://kashkick.com/`, payouts "PayPal,
Venmo, gift cards, charity donation", "Web / Android /
iOS", risks "Deal offers can require spending; game
rewards can pend for weeks", eligibility honestly
"NOT RECORDED — verify on official site" (no age/region/
ID terms exist in this repo, so none are guessed).
`kashkick` joins `CATALOGUE_CANONICAL_IDS` (now a
duplicated sibling id like freecash/swagbucks), so the
gift entry resolves earning+gift together; earning
sources 100 → 101 and canonical catalogue rows 14 → 15,
pinned in `scripts/mining-catalogue-refs-test.mjs`.
`intel-fabric.ts` maps `earn:kashkick` to the rank-2
`gift-offerwall` playbook like its two siblings (JOSEPH ·
Rewards optimisation · PROPOSED_NOT_ASSIGNED).

## Observation-only

MTI6 records and prepares only: it does not play, survey,
trial, deposit, gamble, buy, spend on deals, withdraw,
sign up, install, or connect a wallet/account. Live seam
**NOT_CONNECTED**; `CAN_EXECUTE=false`. The owner alone
decides whether to join, outside MTI6, and does every
step himself.

## What was built

- `packages/knowledge-data/src/kashkick-walkthrough.ts` —
  single home shared web + Expo mobile
  (`src/kashkick-walkthrough.ts` shim). Payout route
  before earning — only recorded routes offered (PayPal /
  gift card; no bank or crypto route is recorded, so none
  is invented), 6-step recorded-only quest (read → pick
  route → join → screenshot terms + offer floor →
  snapshot with time → payout), Galaxy A14 impact,
  venture-evidence path, risks, intel wiring (five
  components, all 6 risk locks, active-hour strategy
  play), laws, summary.
- `src/worlds/KashkickWalkthroughPanel.tsx` — web surface:
  payout-route picker recorded to the shared
  venture-evidence ledger (subject `kashkick`), step
  recording, A14 impact, evidence path, risks, intel,
  STAR/Tribe proposal. 44px targets, no green/red.
- `mobile/src/components/KashkickWalkthroughPanel.tsx` —
  parity card, same registry, `touch.min` targets;
  evidence is web-recorded, mobile reads UNKNOWN/NO_DATA
  until then and never plays or pays.
- `scripts/kashkick-walkthrough-test.mjs` — 19 honesty
  pins, including "ladder is 6/6, no rank 8", the
  catalogue-row-first pins, and "Venmo parked, never
  recorded as PayPal".
- `scripts/earning-honesty-sweep-test.mjs` extended to
  walkthrough #8 (registry + both panels swept, R9/R11
  include KashKick).
- `kashkick-walkthrough` added to
  `packages/knowledge-data/package.json` exports.

## Evidence status (grounding)

Every vendor fact derives from registries already in the
repo: `mining-gift-discovery.ts` records KashKick as
GIFT_REWARDS, "Games, surveys, deals and cashback paying
real dollars (1 Kash = $1), not points", gift routes
"PayPal, Venmo, 100+ gift cards, charity donation",
platforms Web/Android/iOS, "$10 flat minimum, paid 1–3
business days after approval reported Oct 2026. MTI6 has
observed no payout", "Free; cost is time; game rewards
can pend for weeks", and "Deal offers can require
spending — a reward for spending is not free money". The
catalogue row added here carries DISCOVERED (not
VERIFIED). Payout state everywhere:
VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT.

**Tension shown, not hidden:** the vendor framing is
"real dollars, not points", but a Kash balance is still a
vendor IOU until dollars land in a destination the owner
controls — and the deals/cashback side pays for spending,
which the rank-2 strict no-pay rule forbids chasing.

**No rate or return claims:** MTI6 states no hourly rate,
no per-offer amount, and no expected earnings on this
surface. The rank-2 title's rate characterisation of the
class is not repeated here as a rate; effective pay is
UNKNOWN until a payout lands and the time spent is
recorded.

**NOT RECORDED / UNVERIFIED** (not invented): current
minimum and payout timing (reported only), fees, ID-check
terms, age/region eligibility, offer supply, and Galaxy
A14 storage/battery/data amounts. The surface labels each
NOT RECORDED/UNVERIFIED/UNKNOWN and tells the owner to
verify current terms on the official site before joining.

## Hard lines

Never deposit, never gamble, never buy an offer, never
spend on a deal to earn its reward, never pay to
withdraw/unlock, no card for "free trials" without a
cancel plan the owner controls (and never through MTI6).
Payout route picked and recorded before the join step
unlocks; terms screenshotted before any offer; selective
offers above the owner's own floor only; one account, no
VPN; official site/app install only. Bots never sign up,
install, play, answer, connect a wallet/account, or handle
credentials, ID documents, cards, or seed phrases. If an
eligibility/ID gate is a no, the rung is SKIPPED with that
reason, never forced. Recorded payouts read NO_DATA until
a known amount lands in a destination the owner controls
and is owner-recorded; UNKNOWN is never $0.

## Venture-evidence path

Same append-only ledger as #1–#7 (`mti6_venture_evidence_v1`
localStorage; IndexedDB stays v3, no new store), subject
`kashkick` only: PLAYBOOK_READ → PAYOUT_MODE_RECORDED
(route kind only; Venmo has no mode id yet and is never
recorded as PayPal) → JOIN_CONFIRMED (owner-joined, no
deposit, no paid offer, no deal spend) → SETUP_ATTESTED
(terms screenshotted, offer floor set) → BALANCE_SNAPSHOT
(amount or UNKNOWN, time noted) → PAYOUT_RECEIVED (known
amount + destination kind verifies; UNKNOWN amount never
verifies, never $0). Corrections are new records;
secret-shaped notes refused; card codes never enter MTI6.

## Counts

No screen/section/tab added; DEX, API panel, screens,
mobile sections (17/25 dedicated), Angels, encyclopedia
counts untouched. Deliberate moves, all pinned: earning
sources 100 → 101 (the catalogue row), canonical
catalogue rows 14 → 15, intel earning opportunities +1
(`earn:kashkick`), knowledge-data modules/exports +1
(kashkick-walkthrough), mobile component files +1,
walkthrough parity 8/8. Dedicated parity unchanged 17/25.

## Parked

- Venmo and charity donation are recorded KashKick routes
  with no `PayoutModeId`; adding a VENMO mode is a ledger
  change for its own lane — until then Venmo is named on
  the surface and never recorded as PayPal.
- Current KashKick terms (minimum, timing, fees,
  eligibility) remain UNVERIFIED until the owner reads
  them on the official site; nothing here joins or
  installs anything.
- Prose counts of "100 earning sources" in
  `mining-knowledge.ts` / `mining-perfection.ts` predate
  this row (101 now); left for the count-truth lane
  rather than edited from here.
