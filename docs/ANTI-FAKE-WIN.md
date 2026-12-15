# Anti-Fake-Win / Truthful Gains / Daily Win Thresholds

Daniel, 2026-12-13 ("Proceed despite the check" / "Do all" / build in
major parallel). Authority module:
`packages/knowledge-data/src/truthful-gains.ts` (shared web + Expo
mobile/tablet; web shim `src/truthful-gains.ts`, UI
`src/DailyVictoryPanel.tsx` in Settings → Victory System, Expo panel
`mobile/src/components/DailyVictoryPanel.tsx` in mobile Settings).
Tests: `scripts/truthful-gains-test.mjs`.

**Integration point / overlap:** Meaning Stars / Daily Victory
surfaces consume this contract; they never re-decide qualification
locally. If a Meaning Stars Daily Victory display and this engine
disagree, this engine is the authority and the display is wrong.

## The law

No fake wins. Only **VERIFIED + REALIZED + net-positive after all
costs** may trigger a full celebration. Reality classes:
VERIFIED (full) / ESTIMATED (moderate recognition only) /
PROJECTED (never) / SIMULATED (never) / UNKNOWN (never zero, never
green). UNREALIZED gains get a small glow only — no celebration
until realized. A taxes-est component caps the net's reality at
ESTIMATED until taxes are recorded settled (an explicitly recorded
$0 is a measurement; `null` is UNKNOWN — never conflated).

## Net only

Net = gross − fees − gas − taxes-est − subscriptions −
infrastructure. Any UNKNOWN input ⇒ UNKNOWN net, listed by name on
the transparency card, never shown as $0 and never dropped.

## Qualification engine

A win requires all of: net positive, at/above the adjustable
threshold, VERIFIED (full) or ESTIMATED (moderate), REALIZED, not
projected/simulated, not a spike, no data error, sample at/above
the anti-manipulation floor, no critical alert, no integrity
failure, and the percentage criterion met against an
**equal-timeframe** baseline. Unequal periods ⇒
`UNEQUAL_TIMEFRAME`; missing/zero/negative baseline ⇒
`NO_BASELINE` (never an infinite %). Blockers are named:
`NET_UNKNOWN, NET_NOT_POSITIVE, BELOW_THRESHOLD, UNREALIZED,
PROJECTED, SIMULATED, UNVERIFIED, SPIKE, DATA_ERROR, TINY_SAMPLE,
CRITICAL_ALERT, INTEGRITY_FAILURE, NO_BASELINE,
UNEQUAL_TIMEFRAME, PCT_CRITERION_NOT_MET, UNSTABLE`.
Outcomes: `FULL_CELEBRATION / MODERATE_RECOGNITION /
SMALL_GLOW_ONLY / NO_VERIFIED_WIN / BLOCKED`.

Anti-luck stability is qualitative (STABLE / FRAGILE / UNKNOWN):
too few days, half-or-fewer positive days, or one spike day
carrying more than the configured share of the total ⇒ FRAGILE.
No luck/confidence/risk score is invented anywhere.

## Tiers

Daily Win = Bronze ≥ $5 net · Great = Silver ≥ $25 · Excellent =
Gold ≥ $100 · Victory = Platinum ≥ $250 · Legendary = Diamond
≥ $1000.

## Fully adjustable thresholds — Settings → Victory System

- Modes: **Money / Point / Hybrid** (points qualify only when
  verified, recorded, above sample floor; simulated/unverified
  points never win).
- Profiles: **Conservative / Balanced / Aggressive / Custom**,
  instant switching. Aggressive lowers the bar, never the truth
  floor.
- Percentage criteria vs **Yesterday / 7-day / 30-day / Personal
  Best**: +1% / +5% / +10% / +20% / new record, equal-timeframe
  only.
- Weighted areas — Daniel's specified victory formula:
  **Earnings 40 / Savings 20 / Productivity 15 / Bot 15 /
  Platform 10** (adjustable, must sum to 100). This qualifies a
  victory; it is **not** a generic 0–100 confidence or risk score.
  Qualitative per-area dimensions stay visible beside it, and any
  unmeasured area makes the weighted result UNKNOWN — missing
  areas are never zero-filled.
- Anti-manipulation floors no profile can go below: sample ≥ 3,
  largest-day share ≤ 80%, positive thresholds, and
  projected/simulated/unknown always blocked. Tiny samples, bad
  data, spikes, simulation and unverified records cannot win in
  any configuration.
- Celebration settings: full (verified only) / moderate
  (estimated) / unrealized glow / sound, each toggleable.
- Web settings persist as a local UI preference (localStorage);
  IndexedDB stays v3, untouched. Mobile controls adjust the
  session instantly; on-device persistence is PLANNED.

## STAR Daily Report (9PM, configurable)

Default 21:00 local, time adjustable, enable/disable. Sections:
Earnings / Savings / Productivity / Bot Performance / System
Health, each with its reality label; result and confidence shown
prominently as VERIFIED / ESTIMATED / etc. — never a numeric
score. Only Verified triggers full celebration. Derivation is
**recorded-only**: no recorded gains ⇒ `NO_VERIFIED_WIN` with
NO_DATA sections; STAR (he/him) reports exactly that and invents
nothing. The STAR audit checklist (net, verified, realized,
not-simulated, sample, spike/data-error, alerts/integrity,
equal-timeframe baseline, provenance) must all PASS before any
win is declared. STAR intents: show today's Daily Victory, why no
win today, adjust thresholds, give me the 9PM report.

## Green Victory Badges

One slot per canonical Tribe principal (JUDAH, REUBEN, GAD, ASHER,
NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH,
BENJAMIN), canonical order, earned **only** on verified
equal-period improvement, **never ranked** against each other.
No recorded result ⇒ UNKNOWN, never assumed.

## LIVE vs PLANNED

- LIVE (in code, recorded-only): the qualification engine,
  thresholds/settings, Daily Victory + Victory System UI (web +
  Expo panel), 9PM report derivation, audit checklist,
  transparency card, badges — all deriving honestly from whatever
  recorded records are handed in (none yet ⇒ NO_VERIFIED_WIN).
- PLANNED / NOT_CONNECTED: live gain feeds (wallet/exchange/
  earnings providers feeding recorded GainRecords), scheduled
  21:00 push delivery of the report, mobile settings persistence,
  Expo/EAS/device proof. Financial execution remains DISABLED;
  this engine judges recorded results and moves no money.
- Counts preserved: Crypto World 53/58 live + 2 structured
  (+ 3 gated/no-feed + 0 no-live-leg = 58), mode
  buttons 31, bots present 58/58 — untouched by this slice.
