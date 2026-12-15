# Kryptex Walkthrough (#6) — 2026-12-15

Wave3 W3-1, base `93890af` (integration-wave2, on
development `036c1a6`). Local only, never pushed from this
lane. Mirrors Honeygain (#1), Swagbucks (#2), Brave
Rewards (#3), Surveys (#4) and Cointiply (#5), completing
the TOP_STRATEGY ladder 6/6. No new screen, section, tab,
or count: mounted inside Earnings World (web) and the
existing mobile Earnings section, after the Cointiply
panel. Mobile dedicated parity stays 17/25; walkthrough
parity is now 6/6 web + mobile.

## Rank-6 pick (derived, not free-chosen)

`mining-knowledge.ts` TOP_STRATEGY for
phone-only/no-capital/US: 1 Honeygain, 2 gift/offerwall
(Swagbucks built as #2), 3 Brave Rewards, 4 Surveys,
5 Cointiply, **6 Kryptex Mobile Mining — EXPERIMENT
LAST**, LOW effort, HIGH risk, cost "Electricity + battery
degradation; expected net likely zero or negative",
decision rule "Run once to learn and record real numbers;
stop unless recorded net after electricity + wear is
positive over a full week. Label EXPERIMENT, never income,
until a withdrawal lands."

## Observation-only

MTI6 records and prepares only: it does not mine, install,
sign up, deposit, gamble, withdraw, or connect a wallet.
Live seam **NOT_CONNECTED**; `CAN_EXECUTE=false`. The
owner alone decides whether to run the experiment, outside
MTI6, and does every step himself. Bots never mine on the
owner's phone.

## What was built

- `packages/knowledge-data/src/kryptex-walkthrough.ts` —
  single home shared web + Expo mobile
  (`src/kryptex-walkthrough.ts` shim). RAM gate + payout
  route before earning, 6-step recorded-only quest (read →
  pick route → join → experiment bounds/stop rules →
  snapshot with measured costs → withdrawal), Galaxy A14
  impact, venture-evidence path, risks, intel wiring (five
  components, all 6 risk locks, no strategy play endorses
  phone mining so `strategyPlay` is null with the reason
  shown), laws, summary.
- `src/worlds/KryptexWalkthroughPanel.tsx` — web surface:
  payout-route picker recorded to the shared
  venture-evidence ledger (subject `kryptex`), step
  recording, A14 impact, evidence path, risks, intel,
  STAR/Tribe proposal. 44px targets, no green/red.
  Eyebrow correctly reads walkthrough #6 / rank 6.
- `mobile/src/components/KryptexWalkthroughPanel.tsx` —
  parity card, same registry, `touch.min` targets; evidence
  is web-recorded, mobile reads UNKNOWN/NO_DATA until then
  and never mines.
- No registry/intel changes needed: `earn:kryptex` already
  maps to the rank-6 `kryptex-mobile-experiment` playbook
  in `intel-fabric.ts` (JUDAH · Mining operations watch ·
  PROPOSED_NOT_ASSIGNED), and the existing `SELF_CUSTODY` /
  `GIFT_CARD` payout modes cover the routes — no union
  change.
- `scripts/kryptex-walkthrough-test.mjs` — 18 honesty pins.
- `scripts/earning-honesty-sweep-test.mjs` extended to
  walkthrough #6 (registry + both panels swept, R9/R11
  include Kryptex).
- Mobile parity export gap closed: `cointiply-walkthrough`
  was missing from `packages/knowledge-data/package.json`
  exports (pre-existing `mobile-parity-matrix --check`
  FAIL at base: 102 modules, 1 unexported); both
  `cointiply-walkthrough` and `kryptex-walkthrough` are
  now exported (103 modules / 103 exports) and
  `docs/MOBILE-PARITY-MATRIX-2026-12-15.md` regenerated
  from code.

## Evidence status (grounding)

Every vendor fact derives from registries already in the
repo: `earning-sources.ts` records Kryptex as
**DISCOVERED** (not VERIFIED), MINING, payouts "BTC, ETH,
LTC, USDT, USDC, BNB, TRX, gift cards", "PC / Android /
pool", risk "Custodial app balance, no proof of reserves;
small-exit fees high", eligibility "Real GPU/CPU/ASIC
required"; `mining-gift-discovery.ts` adds REAL_MINING,
official Android miner APK (Android 9+, 6 GB RAM), BTC
withdrawal threshold reported, "Android APK installs from
outside the Play Store — only from kryptex.com, never a
mirror", and "MTI6 has observed no payout";
`mining-perfection.ts` MOBILE_MINING_FACTS adds battery
HIGH, heat HIGH, data UNKNOWN, "6 GB real RAM (virtual RAM
does not count). Base Galaxy A14 is 4 GB — may not run",
safety EXPERIMENTAL, vendor discourages mining on a
primary phone. Payout state everywhere:
VENDOR_CLAIM_UNTIL_RECORDED_PAYOUT.

**Label mismatch shown, not hidden:** PC-centric
eligibility ("Real GPU/CPU/ASIC required") beside a
recorded Android miner — the phone path is the experiment,
not the main product, and the base 4 GB A14 may not run it
at all. A rung that will not run is SKIPPED with a reason,
never forced and never a hardware-buy justification.

**No rate or return claims:** MTI6 states no earnings
rate, no expected amount, and no return on this surface.
The vendor monthly figure in the registries is a labelled
claim and is not repeated here as a rate; net is UNKNOWN
until coin earned, electricity, battery wear, heat and
data are measured and a withdrawal lands.

**NOT RECORDED / UNVERIFIED** (not invented): current
thresholds (only the reported BTC one is named, labelled
reported), fees, gift-card availability/minimum, account
terms, and Galaxy A14 electricity/wear/data amounts. The
surface labels each NOT RECORDED/UNVERIFIED/UNKNOWN and
tells the owner to verify current terms on the official
site before joining.

## Hard lines

Experiment, never income, until a withdrawal lands. Never
deposit, never gamble, never pay to withdraw/unlock, never
buy hardware for this rung. Official APK from kryptex.com
only, never a mirror. RAM gate + payout route picked and
recorded before the join step unlocks; experiment
time-boxed with heat/battery stop rules; stop unless
recorded net after electricity + wear is positive over a
full week. Bots never sign up, install, mine, connect a
wallet, or handle credentials/seed phrases. Recorded
payouts read NO_DATA until a known amount lands in a
destination the owner controls and is owner-recorded;
UNKNOWN is never $0.

## Venture-evidence path

Same append-only ledger as #1–#5 (`mti6_venture_evidence_v1`
localStorage; IndexedDB stays v3, no new store), subject
`kryptex` only: PLAYBOOK_READ → PAYOUT_MODE_RECORDED
(route kind only) → JOIN_CONFIRMED (owner-joined, no
deposit, official source) → SETUP_ATTESTED (experiment
bounds + stop rules) → BALANCE_SNAPSHOT (amount or
UNKNOWN, measured costs noted) → PAYOUT_RECEIVED (known
amount + destination kind verifies; UNKNOWN amount never
verifies, never $0). Corrections are new records;
secret-shaped notes refused.

## Counts

No screen/section/tab/opportunity added; DEX58, API panel,
screens, mobile sections (17/25 dedicated), Angels 7,
encyclopedia counts untouched. Knowledge-data modules
102 → 103 with exports 101 → 103 (cointiply export gap
closed), mobile component files +1 (49 total). The parity
matrix doc was stale at base (99 modules / 47 components
vs 102 / 48 actual) — regenerated from code, so its diff
also captures that wave2 drift; dedicated parity unchanged
17/25, shared imports both-platforms 75.
