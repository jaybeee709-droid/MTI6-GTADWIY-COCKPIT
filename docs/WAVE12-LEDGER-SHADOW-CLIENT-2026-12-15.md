# Wave12 — F4 Ledger shadow client prep depth

Base f31e08d. Enforcement OFF, gate OFF, dual-write OFF,
shadow/read-only prep; writes evaluated locally, never sent.

- Endpoint fragments refused (token-in-log risk).
- verify-chain strict: no coerced legacy/firstBad fields;
  TAMPERED must name its first bad row, clean statuses must
  not carry one, EMPTY means checked=0. TAMPERED stays frozen.
- list/view: duplicate workIds poison the read.
- shadow log strict: actor/action required, finite at,
  secret-shaped rows refused, DENY-proceeded and unauthorized
  WOULD-DENY-proceeded rows are INVALID_RESPONSE.
- view params whitelist (unknown keys refuse before transport).
- auditLedgerClientStatus() re-validates a relayed status.
Test: `scripts/wave12-ledger-shadow-client-test.mjs`.
