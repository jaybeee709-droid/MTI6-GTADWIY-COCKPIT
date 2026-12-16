# Wave21 Wallet read-set cross-consistency (base a237276)

`auditWalletReadSetDepth` in `src/wallet-pipeline.ts` extends the Wave12
single-read quarantine: honest reads are cross-checked against each other
and the chain seams (amount == rawUnits at seam decimals, https source,
known network/symbol pair, same-height agreement, no height regression).
Cross-network amounts are never summed (`total: null`, `NOT_SUMMED`).
Read-only observation only: EXECUTE disabled (`canExecute: false`), no
address invented or adopted, UNKNOWN never a figure.

Verify: `node scripts/wave21-wallet-readset-test.mjs` (12/12).
