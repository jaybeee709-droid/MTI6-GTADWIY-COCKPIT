# Wave 13 — Security audit depth (2026-12-15)

`src/security-audit-depth.ts`: one audit verdict over the standing
posture. **enforcement OFF**, **F2-OPEN-1 OPEN** (flagged, not
closed), execution DISABLED.

- Enforcement OFF: shadow WOULD_ALLOW/WOULD_DENY are observations,
  not blocks. An enforcement-ON claim without an owner ruling
  reference is refused (UNRULED_ENFORCEMENT_CLAIM); even with a
  ruling reference the audit stays OFF — a flip is a separate
  owner-gated build, not an audit verdict.
- F2-OPEN-1: OPEN while the pinned bypass remainder
  (`src/knowledge-bypass-surface.ts`) is non-empty,
  OPEN_UNMEASURED_REMAINDER when unmeasured. CLOSED requires
  measured-zero remainder AND an owner ruling; otherwise the
  claim is refused and F2-OPEN-1 stays OPEN.
- Execution DISABLED: `canExecuteTransaction()` false by design,
  wallet EXECUTE disabled, zero providers carry
  TRANSACTION_SUBMIT/FINANCIAL_EXECUTION. Claims otherwise are
  CRITICAL defects.
- Secret grants refused (names only, values never echoed).
- Findings counted by severity; UNMEASURED checks listed, never
  folded into "0 findings" — zero is a measured census only.

No enforcement change, no Runtime change, no secrets touched.
