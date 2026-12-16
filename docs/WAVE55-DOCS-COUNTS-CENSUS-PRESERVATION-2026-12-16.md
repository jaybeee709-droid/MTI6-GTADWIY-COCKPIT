# Wave55 — docs / counts / census / preservation + backup prep (2026-12-16, base 3f35e5f)

`src/wave55-docs-counts-census-preservation.ts` + `scripts/wave55-docs-counts-census-preservation-test.mjs`

- Counts are derived from a supplied census at a named head, never hand-typed into a claim. Base census measured at 3f35e5f: 417 src files (`src/*.ts`+`src/*.tsx`), 378 test suites (`scripts/*-test.mjs`), 255 docs (`docs/*.md`). Claiming those counts at any other head is `STALE_HEAD` and defected — re-derive at the integration head before claiming.
- Preservation legs partition into `VERIFIED_PRESENT` / `PREP_ONLY_NOT_ARCHIVED` / `BLOCKED_NAMED` / `UNMEASURED`, each leg named. `backupComplete` only when every leg is verified present.
- Backup prep packet for live dev 9ebb96e (content 3f35e5f) prepared outside the repo at `~/workspace/mti6/backup-prep-9ebb96e/`: manifest + handoff + checklist, PREP ONLY — no archives created, nothing uploaded. Archive/upload legs stay `PREP_ONLY_NOT_ARCHIVED` / blocked-named until Daniel's tap.
- Empty input = `NO_INPUT_SUPPLIED`, counts `UNMEASURED`; tampered census caught by `wave55Violations`.

Gates held: no push/main/PR #1/production/money/secrets/accounts, no archive/upload. Execution DISABLED.
