# Batch C review pass + Sub-Action scope proposal — 2026-12-12

Owner direction: "Do all" (confirm 50 entities, Batch C review, Sub-Action scope).
Development base: 98139e8c. Main untouched.

## Census confirmed

- Encyclopedia: 1,840 records (28 families / 60 majors / 334 types /
  404 strategies / 1,014 Batch C actions / 0 sub-actions), all UNVERIFIED.
- Entity Universe: **50 canonical entities** (11 networks / 18 assets /
  21 protocols): Batch 1 (26) + Batch 2 (22) + Batch 3 Morpho/SparkLend (2).
- Knowledge census reconciled: **1,840 + 50 = 1,890**, 0 VERIFIED.
  Stale "48 entities" surfaces corrected (topbar, GlobePlaceIntel,
  Encyclopedia comment, gap map). Historical papers left as recorded.

## Batch C review pass (retroactive, read-only)

- Frozen artifact `js/data/encyclopedia-batch-c.js` SHA-256
  `bd1e59c2b4ad8e2ff45335f3cf1c1b64d2865866036c1f26cb107d5cd0efc538`
  re-verified byte-identical. **Not edited.** Any data change requires
  a new owner freeze (frozen-artifact rule).
- Composition: 404 Initiate + 404 Monitor & Adjust + 206 Exit & Settle
  (position-bearing strategies only); 198 strategies have no Exit action.
- Quality verdict: scaffold-grade lifecycle frames, mechanically composed
  from frozen Batch B. Sound as taxonomy backbone and bot task-decomposition
  skeleton; thin as substantive procedure. All UNVERIFIED; never present
  as verified guidance. No return/APY fields; prepare/explain only.
- Gaps carried honestly: 8 shell families, 88 dead-end types, two empty
  majors (Transfer Assets, Payments & Settlement — Batch B scope, not a
  silent patch), formal unit review was never recorded at import; this
  document is that retroactive review record.
- Recommendation: accept as-is; re-authoring only via new freeze with
  hand-authored definitions, prioritised by earning-core majors first.

## Sub-Action batch — scope proposal (NOT built, NOT frozen)

Sub-Actions are 0; vanilla validator deliberately rejects SUB_ACTION
until owner separately authorizes that depth. Building records requires
its own freeze decision. Options:

| Option | Coverage | Est. records |
|---|---|---|
| A — Full | Every Batch C action × 2–4 sub-actions | ~2,000–4,000 |
| B — Earning-core (recommended) | Liquidity/lending/staking/trading/yield actions only | ~800–1,500 |
| C — Minimum | 1 sub-action per action (first concrete step) | 1,014 |

Governance for any option: parent = ACTION record; same record shape;
UNVERIFIED / ownerApprovalStatus PENDING; no return/APY/execution fields;
two-phase validate-all → write-all; generator + SHA-256 freeze artifact;
import only after owner review pass + explicit import authorization;
IndexedDB stays v3. Scaffold generation must be labelled scaffold-grade.

No Sub-Action records were created by this package. Daniel picks A/B/C
(or defer) before any generation.
