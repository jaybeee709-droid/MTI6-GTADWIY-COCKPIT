# Wave 24 — Provider Chain Transition Audit (2026-12-16)

Base `a237276` (Waves 10–13 integration). Builds on Wave 9
`provider-connection-truth.ts` and Wave 13
`provider-registry-chain-audit.ts`; those classify snapshots,
this audits movement between snapshots
(`src/provider-chain-transition-audit.ts`).

Chain, unchanged:
`KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED -> PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED`.
KEY_STORED alone is never connected.

- Multi-stage jump needs a per-stage evidence record
  (`stage` + `measuredAtMs`) for every intermediate stage, else
  `STAGE_SKIP_WITHOUT_RECORDS` and the provider is not counted
  connected/routed.
- `STAR_ROUTING_AUTHORIZED` additionally needs an owner ruling
  reference on its record; booleans alone never authorize STAR
  routing (`STAR_WITHOUT_OWNER_RULING`).
- Stale `CONNECTION_TESTED` / `PROVIDER_AVAILABLE` evidence
  (older than the freshness window, or future-dated) falls the
  honest stage back to `BACKEND_CONFIGURED` at most
  (`STALE_CONNECTION_EVIDENCE`).
- Regression is allowed and honest with a named reason; a
  silent drop is `SILENT_REGRESSION`.
- `UNKNOWN` evidence becoming a claimed stage without a
  measurement record is `UNMEASURED_TRANSITION`, not progress.
- DeepSeek is REVOKED: any snapshot naming it is refused
  before evaluation, excluded from every count.
- Names only: value-shaped fields refuse the input; values are
  never read or echoed.

Pure classification: nothing connects, calls, routes, or
spends. Execution DISABLED. No push/main/PR #1/production,
money, secrets, or accounts touched.
