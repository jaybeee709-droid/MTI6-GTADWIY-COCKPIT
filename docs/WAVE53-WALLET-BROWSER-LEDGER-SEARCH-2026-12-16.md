# Wave53 — Wallet / Browser / F4 / Search depth (2026-12-16, base 3f35e5f)

`src/wave53-wallet-browser-ledger-search-depth.ts` + `scripts/wave53-wallet-browser-ledger-search-test.mjs`

One pure census over supplied evidence; nothing connects, fetches, signs, submits, or spends.

- Wallet: no wallet supplied → `NO_WALLET_SUPPLIED`, amount `NO_DATA` (never $0.00), no address invented; prepared-only stays `PREPARED_NOT_EXECUTED`. `CAN_EXECUTE` read from its one definition in `src/wallet-pipeline.ts`; execution DISABLED.
- Browser: Stage 0 shadow only — `WOULD_ALLOW`/`WOULD_DENY`/`UNMEASURED` partitioned; a claimed live fetch is a defect (live fetch needs its own ruling).
- F4 Work Ledger: unauthenticated → `UNAUTHENTICATED_DENIED` and its records never count as attested; unattested = `UNVERIFIED_NO_ATTESTATION`; secret-shaped = refused.
- Search: Phases 2–4 claimed live = defect; gated = `NOT_CONNECTED_GATED`, unknown stays `UNKNOWN`.
- Empty input = `NO_INPUT_SUPPLIED`; tampered census caught by `wave53Violations`.

Gates held: no push/main/PR #1/production/money/secrets/accounts. Execution DISABLED.
