# Wave16 Wallet read-only honesty (2026-12-16, base a237276)

Batch census over relayed wallet reads (`walletReadBatchCensus` /
`walletReadBatchLine` in `src/wallet-pipeline.ts`), on top of the
Wave12 per-read quarantine: nested credential/execute/signer fields
named (labels only), same-height conflicting MEASURED reads named,
height regression on a later fetch named. Counts cover honest reads
only; quarantined reads are counted, never totalled. EXECUTE stays
disabled (`CAN_EXECUTE=false`), no address is adopted or invented,
unmeasured batches read UNMEASURED / NOT_CONNECTED, never $0.
Observation only — no signing, no transaction path, no network.
