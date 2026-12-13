# Track 8/8 — Earnings / Opportunities / Risk / Cost (2026-12-13)

Base: development `34f65e6` (verified head via GitHub `list_commits`;
`src/earnings-world.ts` at that head is the shim into
`packages/knowledge-data/src/earnings-world.ts`, so the new shared
contract lives in the same single home).

## What was missing

The Opportunity dashboard's detail view said, in effect, "all 14 cost
kinds UNKNOWN; no risk dimensions recorded — record dimensions with
notes to fill this panel", but **no recording path existed** for cost,
risk, eligibility or freshness. Earnings World had records + D4 pins +
missions, but no review surface for stale / duplicate /
pin-eligible-without-location records. This package is that
recorded-only depth. Nothing executes, nothing is scored, no return /
APY field exists anywhere in it.

## New files (paths are repo-relative)

- `packages/knowledge-data/src/opportunity-readiness.ts` — shared
  contract (web + mobile/tablet, same pattern as earnings-world):
  - Append-only assessment ledger (`mti6_opportunity_assessments_v1`,
    web-guarded localStorage; mobile uses the pure validate/derive
    helpers and its own store). Kinds: COST (canonical `COST_KINDS`),
    RISK (canonical 19 `RISK_DIMENSIONS`), ELIGIBILITY, FRESHNESS.
    Latest per kind+key wins for display; history retained.
  - Write-path refusals: score/rating/weight/probability/severity/
    APY/return-rate/confidence fields; `EXECUTED` state (pipeline
    ends at PREPARED); UNKNOWN cost carrying any amount — **unknown
    is null, never zero**; non-UNKNOWN without source; PRESENT/ABSENT
    risk without note; KNOWN/ESTIMATED cost without amount/currency;
    negative cost; invented risk dimension / cost kind. Load path
    re-validates, so a hand-edited store cannot smuggle any of these in.
  - `deriveReadiness(...)` — six gates (eligibility, costs, risk,
    freshness, simulation, pipeline) with named blockers.
    `readyToPrepare` only when every gate is recorded and nothing is
    blocked; it is a checklist result, not a recommendation, not
    authorization, not execution. No score is computed.
  - `expectedNetOf(gross, ...)` — null (UNKNOWN) while the gross is
    missing/unsourced, any cost kind is UNKNOWN, or currencies differ;
    ESTIMATED if any recorded cost is ESTIMATED.
  - `deriveEarningsReview(records)` — D4 pin count (recorded
    locations only; honest 0 with no records), pin-eligible without
    location, NEVER-lane count, >90-day review prompt, unreadable
    recorded dates, possible-duplicate groups (same
    category/title/source; owner decides, never auto-merge), source
    counts, and the per-record review queue with reasons.
  - `readinessHonestyViolations()` self-check, same style as
    `earningsHonestyViolations()`.
- `src/opportunity-readiness.ts` — one-line shim (earnings-world pattern).
- `src/screens/OpportunityReadinessPanel.tsx` — gates + blockers,
  per-kind cost list (recorded or UNKNOWN/null), 19-dimension risk
  chips (UNKNOWN never renders as "low"), owner intake forms for
  cost / risk / eligibility / freshness, append-only history.
  Amber for UNKNOWN/BLOCKED, blue for RECORDED; absence never green,
  red unused (reserved for confirmed alerts).
- `src/worlds/EarningsReviewPanel.tsx` — Earnings review queue panel.
- `scripts/track8-earnings-readiness-test.mjs` — 29 checks, repo
  harness pattern (`workforce-test-helpers.mjs`).

## Coordinator wiring (2 small edits, no other files touched)

1. `src/screens/OpportunityDashboardScreen.tsx` — in `DetailView`,
   replace the static COSTS block and RISK block with:

   ```tsx
   import { OpportunityReadinessPanel } from './OpportunityReadinessPanel';
   // …
   <OpportunityReadinessPanel
     recordId={r.id}
     pipelineState={r.pipelineState}
     simulationRecorded={simulations.length > 0}
   />
   ```

   (`COST_KINDS_14` / `RISK_DIMENSIONS_19` imports and the
   `showRiskVocab` toggle then become unused in that file — remove or
   leave; `noUnusedLocals` is off. Note the dashboard's 14-kind display
   list splits infrastructure into api/model; the ledger records
   against the canonical shared `COST_KINDS` (12, infrastructure
   includes api/model per its description) so web + mobile agree.)

2. `src/worlds/EarningsWorld.tsx` — under `<EarningsWorldMap … />`:

   ```tsx
   import { EarningsReviewPanel } from './EarningsReviewPanel';
   // …
   <EarningsReviewPanel records={records} />
   ```

## Law preserved

- D4: pins only from a specific recorded opportunity's real location
  in PLACE_BOUND / PIN_FROM_RECORD lanes; NEVER lanes never pin.
  Zero recorded locations → honest 0 pins.
- Pipeline terminal PREPARED, never EXECUTED; SIMULATED only via a
  simulation (readiness takes `simulationRecorded` as an input, it
  cannot mint one).
- No return/APY/score fields in any record; descriptive return story
  stays on the opportunity record with its source.
- Risk = 19 dimensions with notes, no score. Cost UNKNOWN = null,
  never zero; expected net null until gross sourced + all costs
  recorded in one currency.
- Everything UNVERIFIED, owner-recorded, source-required. No live
  feed, balance, earning or bot activity is claimed.

## Verification (standalone, base 34f65e6 file shapes)

- `tsc --noEmit --strict` (ES2020/DOM, bundler resolution, react-jsx)
  over the shim + both panels + shared module: clean.
- `node scripts/track8-earnings-readiness-test.mjs`: **29/29 passed**
  (zero-state, forbidden-field/EXECUTED/zero-cost refusals, ledger
  latest-wins, full-gate readiness, expected-net null cases, D4
  review queue).
- Full-repo `tsc`/build/smoke still to run in the coordinator's clone
  at integration — this package was built outside a full checkout
  (see handoff note) and deliberately not pushed.
