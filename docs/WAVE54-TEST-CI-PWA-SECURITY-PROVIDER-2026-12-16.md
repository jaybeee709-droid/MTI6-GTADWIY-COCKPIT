# Wave54 — test / CI / PWA / security / provider depth (2026-12-16, base 3f35e5f)

`src/wave54-test-ci-pwa-security-provider-depth.ts` + `scripts/wave54-test-ci-pwa-security-provider-test.mjs`

One pure gate census over supplied evidence; nothing runs, connects, routes, or spends.

- Tests: `UNMEASURED` and `SKIPPED_UNMEASURED` are named partitions, never folded into passes; `allSuitesPassed` only when every supplied suite is `PASSED_MEASURED`.
- CI: green/red/unmeasured reported as-is; green claimed with a dirty secret scan is a defect; no scan evidence = `UNMEASURED`, never clean.
- PWA: `VERSION_SKEW` named, absent evidence = `UNKNOWN`, never silently current.
- Security: enforcement stays `OFF`; claiming it on, or a posture without evidence, is a defect (UNVERIFIED).
- Provider: `KEY_STORED` never connected; only `PROVIDER_AVAILABLE`/`STAR_ROUTING_AUTHORIZED` count connected; DeepSeek revoked/excluded and defected if claimed in a tier.
- Empty input = `NO_INPUT_SUPPLIED`; tampered census caught by `wave54Violations`.

Gates held: no push/main/PR #1/production/money/secrets/accounts. Execution DISABLED.
