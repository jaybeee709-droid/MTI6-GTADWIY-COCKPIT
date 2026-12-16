# Wave16 F4 ledger shadow client prep (2026-12-16, base a237276)

Relayed shadow-row batch audit (`auditLedgerShadowBatch` in
`src/work-ledger-client.ts`): verdict/proceeded/ownerAuthorized
combinations the shadow evaluator cannot produce (DENY proceeded,
WOULD-DENY proceeded without owner authorization), future-dated
rows, secret-shaped values, and enforcement/gate/dual-write/sent
claims riding along are named. Client prep only — enforcement OFF,
gate OFF, no dual-write, `planWrite` still sends nothing. No
endpoint is baked in and no transport call is made by the audit.
