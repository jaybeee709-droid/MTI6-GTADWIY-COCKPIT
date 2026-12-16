# Wave 36 — Galaxy/Mobile Proof Prep Depth-2 (2026-12-16)

Base `5373c23` (Waves 14–27 integration; live development
`5544733` at task time — verify live before relying on it).

`src/galaxy-proof-depth36.ts` cross-checks the three honesty
surfaces that must agree before any device claim:
Wave 13/25 Galaxy session audit, Wave 25 Lane B honesty
verdict (passed in; mobile tree not imported from `src/`),
and Wave 25 mobile depth verdict (passed in).

- Prep-complete is not proof: named build + Galaxy A14 5G +
  complete capture checklist = `READY_FOR_OWNER_SESSION`,
  still **UNMEASURED 0/5** until Daniel runs the steps on
  his Galaxy. Emulator/desktop/unit-test evidence refused.
- Restart persistence proven over `SESSION_ONLY_NOT_PERSISTED`
  kv/records (or unavailable storage) is
  `RESTART_CLAIM_OVER_WEAK_STORAGE` →
  `BLOCKED_BY_HONESTY_DEFECT`. Lane B `galaxyRestartProof`
  promoted without a proven restart step, or mobile
  `deviceProof` promoted while the session is unmeasured,
  are overclaim defects. Parity drift and Lane B defects
  are carried, never dropped.
- Flags, not defects: Lane B restart label still
  UNMEASURED after a proven restart step (re-audit after
  the session), and `MEASURED_LIVE` sections while Galaxy
  proof is 0/5 (live-tier evidence is not device proof).
- Owner queue lists each open step with the exact fields
  to record. Device proof (rendered 360px, restart
  persistence, preview unlock-and-approve, offline
  precache, wake lock) stays **UNMEASURED** and owner-gated.

Pure derivation; no device access, fetch, or store write.
Execution DISABLED, canExecute false. Checker:
`scripts/wave36-galaxy-proof-depth-test.mjs`.
