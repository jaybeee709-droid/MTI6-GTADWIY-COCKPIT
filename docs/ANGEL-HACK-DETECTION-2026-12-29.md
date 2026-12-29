# Angel Hack Detection lane — Dec 29, 2026 (patch vs e4800cd, NOT pushed)

Owner lane: hack detection by the four approved Angels only —
MICHAEL / GABRIEL / RAPHAEL / URIEL, dark shiny metal, no wings.

## What landed in this patch (additive only)
- `packages/knowledge-data/src/angel-hack-detection.ts` — pure
  classification of MEASURED event records handed in by a caller:
  failed logins (MICHAEL), injection shape (MICHAEL, pattern ids
  only, payload never echoed), rate-limit 429 / quota 402
  (GABRIEL, matching the proxy guard's circuit causes), unusual
  activity (URIEL), audit-chain TAMPERED via the existing
  `verifyAuditChain()` status handed in (URIEL). RAPHAEL holds
  remain the existing owner-driven hold flow.
- `src/angel-hack-detection.ts` re-export; package export added.
- `scripts/angel-hack-detection-test.mjs` — 12/12.

## Honest boundaries
- No scanner/poller/feed: no fetch, storage, clock, or random.
  No measured input = counts UNKNOWN (null), never zero/all-clear.
- Ceiling is a PROPOSED DETECTED alert, owner-confirmed. Nothing
  confirms/activates/mitigates/holds/executes/signs or handles
  credentials. Proposals never paint red; Globe red remains
  verified-active only (CONFIRMED history + ACTIVE + evidence).
- Kill-switch integration is a RECOMMENDATION naming the existing
  SecurityWorld switches (`botAutonomy`, `allExecution`); the
  owner engages them. Measured switch state passes through, or
  UNKNOWN when not handed in.

## Integrator steps (parent, sequential)
1. Apply patch on development; run the lane test + tsc.
2. Wire a measured source: feed proxy-guard denial records
   (429/402/injection-shaped rejections) and owner-recorded
   failed-login notices into `hackDetectionReport`, render
   proposals in SecurityWorld beside the kill switches, and pass
   `verifyAuditChain()` status + current switch state in.
   Until then the honest UI state is NOT_CONNECTED / UNKNOWN.
3. CONFLICT TO RULE: `angel-registry.ts` at e4800cd records all
   7 Angels APPROVED (Dec 14 ruling), while this lane's owner
   instruction and standing memory approve only the four above
   (RAGUEL/SARIEL/REMIEL require verification). This patch does
   not rewrite the registry; it refuses the three in hack
   detection only. Owner ruling needed before any registry change.
