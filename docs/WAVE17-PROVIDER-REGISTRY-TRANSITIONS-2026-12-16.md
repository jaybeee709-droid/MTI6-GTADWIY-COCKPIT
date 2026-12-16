# Wave 17 — provider registry transition depth (2026-12-16)

Base `a237276` (live dev `2ec8ac9`, verify live). Module:
`src/wave17-provider-transition-depth.ts` (pure, not
app-imported). Test: `scripts/wave17-provider-registry-test.mjs`.
Names only — no key values anywhere. Execution DISABLED.

## Chain (unchanged) and transition rules (new)

`KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED ->
PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED`

- KEY STORED is not connected. "Connected" needs
  `CONNECTION_TESTED`+, "available" needs `PROVIDER_AVAILABLE`+,
  STAR routing needs `STAR_ROUTING_AUTHORIZED`. Claim wording is
  audited against the step (`OVERCLAIM` named).
- Forward moves: one step at a time, with recorded evidence for
  that step. Skips and evidence-free advances are `REFUSED` and
  the step does not move.
- Downgrades are always legal and immediate: revoked, expired,
  or failed connection test drops the provider to the measured
  step; a revoked stored key is no longer `KEY_STORED`.
- DeepSeek is excluded from every tier/list/role — any entry or
  transition naming it is a defect, never a provider.
- Registry holds names only: env-var NAMES (`UPPER_SNAKE`) are
  recordable; value-shaped fields are refused and never echoed.
