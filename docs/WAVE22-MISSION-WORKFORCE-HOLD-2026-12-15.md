# Wave22 — Mission / Workforce record HOLD

Base a237276. `missionHoldClaimAudit()` in
`src/workforce-truth.ts`: relayed mission rows carrying a
workerId, dispatchedAt, heartbeatAt, or runtime-open claim
while dispatch is HOLD (WF-1A-3) are named violations, never
activity and never a worker-census count (workersMeasured
stays null). Angel/STAR principals, blank/duplicate ids, and
unknown states are named too. Fabricated-activity scan gains
HOLD-lifted evasions (dispatch resumed, hold lifted, workers
spawned, mission dispatched, runtime gate opened, workforce
activated); honest HOLD/NOT_ACTIVATED lines stay clean.

Manasseh/Runtime remain flag-only, ruling-needed; no gate
flipped. Execution DISABLED.
Test: `scripts/wave22-mission-workforce-hold-test.mjs`.
