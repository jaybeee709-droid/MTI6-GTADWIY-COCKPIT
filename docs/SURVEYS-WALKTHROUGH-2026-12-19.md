# Surveys Walkthrough (#4) — audit + mobile parity close, 2026-12-19

Lane `earn4`, base `3377120` (development). Local commit only,
never pushed from this lane; integration through the standing
pipeline. No new screen, section, tab, registry, or count.

## Duplicate check (read before build)

Walkthrough #4 already landed before this base (lane
`03-earning4`, 2026-12-15) and was verified present at
`3377120`, so it was **not rebuilt**: single-home registry
`packages/knowledge-data/src/surveys-walkthrough.ts`
(`src/surveys-walkthrough.ts` shim), web panel mounted in
Earnings World, mobile panel mounted in the existing mobile
Earnings section, and `scripts/surveys-walkthrough-test.mjs`.
This lane closed only the gaps found against the
Honeygain (#1) / Swagbucks (#2) / Brave (#3) pattern:
mobile parity depth and this walkthrough doc (Brave and
Swagbucks have docs; Surveys had none).

## Rank-4 pick (derived, not free-chosen)

`mining-knowledge.ts` TOP_STRATEGY for phone-only/no-capital/US:
1 Honeygain, 2 gift/offerwall (Swagbucks built as #2),
3 Brave Rewards, **4 surveys — "Dead-Time Filler"** (HIGH
effort, LOW risk, $0; time + personal-data answers; decision
rule: set a minimum $/hour floor and skip below it; surveys
fill gaps, they are not the strategy). Cointiply stays rank 5
and Kryptex rank 6 EXPERIMENT LAST — neither is jumped.
Rank 4 names no single vendor, so this is a category
walkthrough: the owner picks ONE standalone panel himself
from the 7 recorded `SURVEY_RESEARCH` candidates in
`earning-sources.ts` (Prolific, Survey Junkie, Branded
Surveys, Pinecone Research, Respondent, UserTesting, dscout),
all DISCOVERED (not VERIFIED), none ranked above another —
no recorded payout evidence exists for any of them. Surveys
inside the rank-2 platform are never double-counted here.

## Payout mode before earning

Header: **PICK BEFORE YOU EARN**. Three recorded payout kinds
— PayPal cash, gift card / prepaid Visa, bank transfer where
offered (recorded only for Survey Junkie and Branded
Surveys) — are picked and recorded before the join step
unlocks (`deriveSurveysQuest` locks `join` until
`PAYOUT_MODE_RECORDED` exists in the shared venture-evidence
ledger, subjectId `surveys`, IndexedDB stays v3, no new
store). Minimums/fees/expiry are NOT RECORDED per panel
(except Survey Junkie's registry description reporting cash
out from $5) and are labelled UNVERIFIED — verify on the
official panel site before joining. MTI6 states no $/hour
rate: the floor is owner-set, screen-outs pay nothing, and
effective pay is UNKNOWN until a payout lands and the time
spent (including screen-outs) is recorded. In-panel balance
is a vendor IOU; recorded payouts read NO_DATA until a known
amount lands in a destination the owner controls and is
owner-recorded. UNKNOWN is null, never $0. Green is reserved
for a verified payout and is not used on this surface.

## Risks and intel locks

Six labelled risks: screen-outs pay nothing, low effective
hourly pay, personal-data answers, supply/admission not
guaranteed, identity verification / PayPal required on some
panels, and balance stranded below minimum. Galaxy A14
impact is stated honestly (base model recorded as 4 GB RAM;
Android recorded on 5 of 7 candidates, Web-only on
Prolific/Respondent; mic/camera required on UserTesting and
dscout; impact amounts NOT RECORDED, never assumed zero).

Intel: five shown components, no single score —
profitability WEAK, reliability UNKNOWN, risk MODERATE,
effort WEAK, hardware MODERATE — capital stage SEED,
active-hour strategy play, and all 6 `RISK_LOCKS` shown in
full. Assignment proposal BENJAMIN · Survey floor watch ·
PROPOSED_NOT_ASSIGNED, denied: execute, sign, sign-up,
wallet-connect, credential-handling, survey-answering.
Live seam NOT_CONNECTED. CAN_EXECUTE=false.

## Hard lines

The owner joins ONE panel himself, outside MTI6, on its
official site/app only, and answers every survey himself —
bots never sign up and never answer surveys/screeners as the
owner (account fraud; balances get forfeited). One account
per platform, no VPN, honest answers only. Bots prepare
only, never handle credentials; bank/PayPal details never
enter MTI6 or chat — only the destination kind is recorded.
No fake balances, no sign-ups, no installs, no wallet
connection by bots.

## What this lane changed

- `mobile/src/components/SurveysWalkthroughPanel.tsx` —
  parity depth closed to match web: payout badges +
  per-option provenance, payout switch warning, intel
  component evidence (not states only), rank reason,
  capital-stage guardrail, strategy downside/scale gate,
  all 6 risk locks with rule + downside (not titles only),
  STAR assignment mission + denied list, next owner step,
  `SURVEYS_LAWS`, and `SURVEYS_PROVENANCE`. Same registry,
  `touch.min` targets, evidence still web-recorded (mobile
  shows UNKNOWN/NO_DATA until then, never $0).
- `docs/SURVEYS-WALKTHROUGH-2026-12-19.md` — this doc.
- `scripts/surveys-walkthrough-test.mjs` — pins for the
  mobile parity depth and this doc, so parity cannot
  silently regress.

Counts unchanged: no new screen/section/tab/opportunity;
registry, web panel, quest derivation, and evidence ledger
untouched.
