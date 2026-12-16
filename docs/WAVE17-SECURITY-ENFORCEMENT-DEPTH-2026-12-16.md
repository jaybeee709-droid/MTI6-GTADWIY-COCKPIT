# Wave 17 — security enforcement depth (2026-12-16)

Base `a237276` (live dev `2ec8ac9`, verify live). Module:
`src/wave17-security-enforcement-depth.ts` (pure, not
app-imported). Test: `scripts/wave17-security-test.mjs`.

## Standing truth, re-pinned (nothing here changes it)

- Enforcement is OFF. Shadow `WOULD_ALLOW` / `WOULD_DENY`
  verdicts are observations, never enforcement; "blocked /
  enforced / enforcement on" wording without Daniel's recorded
  ruling is an `INVALID_CLAIM`.
- F2-OPEN-1 stays OPEN while the measured bypass remainder
  (`src/knowledge-bypass-surface.ts`) is > 0 or unmeasured —
  unmeasured is not zero. Measured-zero alone makes it only
  `CLOSABLE_PENDING_RULING`; closure needs Daniel's ruling and
  is a separate recorded step, not done in this lane.
- Financial execution is DISABLED: the execution gate
  always returns false; an enabled/ready-to-execute claim is a
  `CRITICAL_DEFECT`. Public-data observation is not transaction
  authority. Zero providers carry execution authority.
- Reserved gates (push, main, PR #1 merge, production, money,
  secrets, account creation, destructive ops, enforcement-on):
  a grant authorizes only its named gate + exact scope, owned,
  unexpired, with Daniel's specific recorded yes. No wildcards,
  no blanket yes, no transfer across gates, no carry-forward
  after expiry.
