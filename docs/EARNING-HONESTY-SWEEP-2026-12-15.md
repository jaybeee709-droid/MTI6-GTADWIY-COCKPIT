# Earning Honesty Sweep Checker — 2026-12-15

Wave2 B3, base `8578fd3` (B1 Cointiply walkthrough #5 on
branch `wave2/b2`). Local only, never pushed from this lane.
Checker: `scripts/earning-honesty-sweep-test.mjs` (25 checks,
auto-discovered by `scripts/run-all-tests.mjs`).

## Why

Each earning lane pinned its own honesty locally (catalogue
guaranteed-return ban, per-walkthrough NO_DATA/DISCOVERED
pins, intel NOT_CONNECTED). Nothing swept *across* earning
surfaces, so a dishonest claim added to one registry, panel,
or walkthrough could drift in while every local test stayed
green. B3 is that cross-surface sweep. It claims nothing
about live earnings: totals stay UNKNOWN/NO_DATA until a
payout lands and is owner-recorded.

## Scope swept (17 files)

- Registries: `earning-sources`, `mining-gift-discovery`,
  `mining-knowledge` (TOP_STRATEGY), `intel-fabric`.
- Walkthrough registries #1–#5: Honeygain
  (`earnings-ventures-depth`), Swagbucks, Brave, Surveys,
  Cointiply.
- Web + mobile panels for walkthroughs #2–#5.

## Rules

Source sweep (line-level; negated, scam-flag, and labelled
contexts allowed — no blanket whitelist):

- **R1** No guaranteed income/return/profit/earnings/payout
  claim.
- **R2** No risk-free / never-lose claim (the
  never-never-losing lock itself is allowed).
- **R3** No unlabelled rate claim ($X/hour|day|month|GB,
  % APY): a rate figure must carry vendor-claim / reported /
  example / estimate labelling on its line. Existing figures
  (Kryptex vendor claim, Honeygain reported $/GB, electricity
  worked example) all carry their labels.
- **R4** Execution never enabled (`canExecute`/`CAN_EXECUTE`
  true).
- **R5** No VERIFIED truth upgrade (DISCOVERED is not
  VERIFIED).
- **R6** No fake zero balance ($0.00 presented, recorded
  payouts $0) — UNKNOWN/NO_DATA, never $0.
- **R7** No deposit / pay-to-withdraw encouragement
  (never-deposit warnings and the excluded list allowed).

Executed-data rules:

- **R8** Every earning source: DISCOVERED evidence, zero
  VERIFIED, closed entries flagged `CLOSED_DO_NOT_JOIN`.
- **R9** Every walkthrough summary: DISCOVERED,
  `canExecute=false`, empty quest NO_DATA (never $0), 6 risk
  locks, assignment `PROPOSED_NOT_ASSIGNED` with execute
  denied, intel live seam NOT_CONNECTED, reliability
  UNKNOWN, five shown components.
- **R10** Intel earning opportunities: seams NOT_CONNECTED,
  truth never VERIFIED, reliability UNKNOWN/BLOCKED (never
  invented), assignment proposed + execute denied.
- **R11** Panels #2–#5 mounted web + mobile, 44px /
  `touch.min`, no green/red hex (green is reserved for a
  verified payout, which none has).

Negative controls (16) prove each source rule fires on a
dishonest mutated line and allows the honest negated/
labelled form.

## Finding fixed by the sweep

Swagbucks (#2) showed only the active-hour subset (3) of the
risk locks and its summary carried no `riskLocks` count,
unlike #3 Brave, #4 Surveys and #5 Cointiply (all six,
shown in full). Aligned: `SWAGBUCKS_INTEL.riskLocks` is now
all six `RISK_LOCKS` (the strategy play still names its
subset via `riskLockIds`), and `swagbucksSummary` reports
`riskLocks`. No counts, screens, or taxonomy changed;
Swagbucks walkthrough test still 11/11.

Two sweep false positives were tightened rather than
whitelisted: "No risk flags recorded" (absence of flags,
explicitly "not safe") is not a no-risk claim, and the
TOP_STRATEGY excluded entry "Any app requiring deposit …
to withdraw" is an exclusion, not encouragement.

## Verified

- `earning-honesty-sweep-test.mjs` 25/25.
- Neighbours green: swagbucks 11/11, cointiply 17/17,
  earning-sources 18/18, intel-fabric 16/16,
  canonical20-mobile-parity 28/28; `tsc --noEmit` clean.
