# Wave 24 — Security F2–F4 Posture (2026-12-16)

Base `a237276`. `src/security-f2-f4-posture.ts` composes the
foundation security layers into one verdict; each layer keeps
its honest state, none is rounded up.

- **F2** permission engine: SHADOW/OBSERVE only,
  **enforcement OFF**. WOULD_ALLOW/WOULD_DENY are observations,
  not blocks. F2-OPEN-1 stays OPEN while the measured bypass
  remainder (`src/knowledge-bypass-surface.ts`) is non-empty.
- **F3** audit chain: `VALID_MEASURED` only with a measured
  record count > 0. `TAMPERED` is CRITICAL. `EMPTY`, `LEGACY`,
  and `UNMEASURED` are never reported as verified; a
  "chain verified" claim against them is refused.
- **F4** work ledger: client `SHADOW_READ_ONLY_PREP`,
  enforcement OFF, global gate OFF, dual-write OFF — pinned
  constants imported from `work-ledger-client.ts`, so drift
  fails this lane's tests. ON claims for any of the three are
  defects; flipping any is a separate owner ruling + build.
- Execution DISABLED: `canExecuteTransaction()` false, zero
  TRANSACTION_SUBMIT/FINANCIAL_EXECUTION providers; claims
  otherwise are CRITICAL.
- Secret grant/reveal/move requests refused; names only.

Pure composition, no fetch, no enforcement change. No
push/main/PR #1/production, money, secrets, or accounts.
