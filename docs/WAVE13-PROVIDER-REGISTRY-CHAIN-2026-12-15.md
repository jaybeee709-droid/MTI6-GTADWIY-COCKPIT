# Wave 13 — Provider registry KEY_STORED chain audit (2026-12-15)

Chain (unchanged): KEY_STORED → BACKEND_CONFIGURED →
CONNECTION_TESTED → PROVIDER_AVAILABLE → STAR_ROUTING_AUTHORIZED.
**KEY STORED is not CONNECTED.**

`src/provider-registry-chain-audit.ts` audits a registry snapshot
(names only — provider id/name and env var NAME such as
`MTI6_COINGECKO_API_KEY`, never a value) on top of Wave 9's
`provider-connection-truth.ts`:

- DeepSeek is REVOKED/excluded: an entry naming it is an
  EXCLUDED_PROVIDER_PRESENT defect, refused, never counted
  connected or routed.
- Value-shaped fields refuse the entry (KEY_MATERIAL_REFUSED,
  value never echoed); an env "name" that looks like a value is
  ENV_NAME_SUSPECT_VALUE.
- Duplicate provider ids / duplicate env names are defects
  (silent cross-wiring).
- Claimed status strings that overstate the evidenced stage
  (CONNECTED at KEY_STORED_ONLY, LIVE before PROVIDER_AVAILABLE,
  STAR before routing authorized) are OVERSTATED_CLAIM.
- Census by verdict; UNKNOWN evidence counts as UNMEASURED,
  never folded into zero/absent. Claims behind a gap do not
  advance the stage.

Nothing connects, calls, routes, or spends; no key placement
changed. Execution DISABLED.
