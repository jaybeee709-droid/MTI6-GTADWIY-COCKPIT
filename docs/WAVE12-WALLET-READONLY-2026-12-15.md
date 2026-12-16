# Wave12 — Wallet read-only honesty (2026-12-15)

Base f31e08d. `auditWalletReads()` in `src/wallet-pipeline.ts`:
stored/relayed balance reads are re-validated at read time.
MEASURED requires a decimal amount, integer rawUnits, a past
fetchedAt, freshness agreeing with fetchedAt, and a real source.
NOT_CONNECTED/NO_DATA carrying any amount/raw/height/fetchedAt
(or non-UNKNOWN freshness) is quarantined — UNKNOWN is never a
figure, never $0. Reads carrying execution, secret, signer, or
address fields are refused: no address is invented or adopted
from a read record. Duplicates quarantine.

Unchanged walls: CAN_EXECUTE=false, EXECUTE DISABLED, ladder
tops at OWNER_APPROVAL, no address on record, no signing path.
Test: `scripts/wave12-wallet-readonly-test.mjs`.
