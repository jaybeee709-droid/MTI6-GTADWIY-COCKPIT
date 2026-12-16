# Wave12 — Mission / Workforce record truth

Base f31e08d. `src/workforce-truth.ts` depth: blank ids,
case-variant states, orphan/blank mission bindings, and
terminal missions holding live assignments are named record
violations. Fabricated-activity scan gains dispatch/heartbeat
evasions; honest HOLD/unmeasured/workerId-null lines stay clean.

`dispatchHoldEnvelope()`: dispatch HOLD_WF_1A_3, workers
unmeasured unless a heartbeat-census count is handed in
(mission records never fill the census; garbage counts read
unmeasured, never zero), canExecute false, runtime
NOT_ACTIVATED. ACTIVE remains a record, not a live worker.
Test: `scripts/wave12-mission-workforce-truth-test.mjs`.
