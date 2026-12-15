# Wallet Depth 3 — Watch-Only Preparation (Lane 8, 2026-12-15)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Stack: development `e557854`. Local commit only; push is the owner's tap.
Ships **NOT_CONNECTED**. `CAN_EXECUTE = false`. No wallet connection,
signing, sending, swapping, approving, revoking, wallet creation, or
key placement. Owner controls money leaving; bots prepare only.

## What was built

Single-home registry `packages/knowledge-data/src/wallet-depth3.ts`
(package export `./wallet-depth3`, web shim `src/wallet-depth3.ts`,
mobile imports package source). Web panel
`src/screens/WalletDepth3Panel.tsx` mounted in Our Accounts after
Wallet Depth 2; mobile parity card in AccountsScreen, no new
section/tab/count.

- **Address book prepare** — owner-entered public addresses with
  labels, chain label (unverified), tags (Savings/Trading/Watch/
  Do Not Touch), archive. Format check only (EVM/Solana/Bitcoin;
  mixed-case EVM labelled `FORMAT_UNVERIFIED` — EIP-55 checksum not
  asserted). Ownership `NOT_VERIFIED`, connection `NOT_CONNECTED`,
  value UNKNOWN. Duplicate prompt instead of duplicate rows.
- **Secret wall** — mnemonic-shaped (12+ words) and private-key-shaped
  (64 hex) input refused before format check, never stored or echoed;
  red critical copy. Notes/reasons screened too.
- **Portfolio history** — owner-recorded snapshots only. Total derived
  only when every asset value is present; partial snapshot total is
  UNKNOWN and never charted as complete. Chart plots COMPLETE points
  only, gaps >36h break the line (no interpolation/zero-fill),
  one point is not a trend, change calculated only between comparable
  complete recorded snapshots.
- **Allowance risk education** — 3 modules (what is an approval, risk
  patterns, how revoking works), quest read-state, links out only
  (Revoke.cash, Etherscan checker) with leave-MTI6 warning. No
  approve/revoke/connect control exists. Completion is not green and
  does not make any wallet safe or verified.
- **Unsigned intent drafts** — SEND/SWAP/STAKE/BRIDGE/OTHER intent
  only; destination format-checked; blank amount stays UNKNOWN;
  checklist-gated ladder DRAFT → IN_REVIEW → OWNER_REVIEWED →
  READY_FOR_EXTERNAL_DECISION, plus ARCHIVED/EXPIRED (7 days)/
  REJECTED_BY_OWNER. No execute/sign/send state exists; every draft
  shows UNSIGNED — NOT SENT; disabled EXECUTE block explains owner
  control. STAR review strip names recorded vs UNKNOWN fields.
- **Persistence** — owner-entered public data in localStorage
  (`mti6_wallet_address_book_v1`, `mti6_wallet_snapshots_v1`,
  `mti6_wallet_intent_drafts_v1`, `mti6_wallet_allowance_education_v1`),
  capped 100/500/100; load filters re-validate addresses and refuse
  any draft whose signed/executed/canExecute fields were tampered.
  IndexedDB stays v3, untouched.

## Honesty / colour law

Gold value, violet STAR, amber caution/NOT_CONNECTED, silver text;
green absent (nothing verified), red only for secret refusal, cyan
not used as live decoration. 44px targets, 360px-safe wrapping;
rendered 360px check owed at preview gate (local build = Owner lock).

## Verification

`node scripts/wallet-depth3-test.mjs`, tsc, build, route smoke 89,
wallet depth/pipeline/strategy suites — results in lane report.
Counts unchanged: DEX58 56/58+2, API panel 72+7, screens 25,
modes 31, bots 58/58, Angels 7, encyclopedia 2,784.
