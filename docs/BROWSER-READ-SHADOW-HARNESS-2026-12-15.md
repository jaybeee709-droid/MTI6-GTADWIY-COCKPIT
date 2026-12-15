# Browser Read Shadow Harness — 2026-12-15 (Wave 2 lane A3)

Base: `bf0eecb` (integration-wave2). Daniel's plain go-ahead
2026-12-15 15:45 EST to finish Wave 2 despite the
execution-risk warning. This lane adds proof only — no
behavior change, no live fetch, no credentials, nothing
pushed, main/PR #1/production untouched.

## What was added

- `scripts/browser-read-shadow-harness-test.mjs` — end-to-end
  Stage 0 shadow harness (83 checks).
- `package.json` — `test:browser-shadow` script. The harness
  is also auto-discovered by `scripts/run-all-tests.mjs`
  (`*-test.mjs`), so `npm test` runs it with no extra wiring.

## What it proves

A global-`fetch` tripwire is installed before any module
loads and kept for the whole run: any live fetch attempt is
counted and throws. The run ends by asserting the count is
exactly 0. A static scan additionally asserts
`src/workforce/browser-manager.ts` and
`src/workforce/browser-chat-surface.ts` contain no
live-network call shape (`fetch(`, `XMLHttpRequest`,
`WebSocket`, `sendBeacon`, `node:http/https/net`) outside
comments.

Against that tripwire, a 14-decision matrix runs through the
real chat surface (propose → owner approve/deny → 7-step
gate) plus the direct `requestBrowserFetch` path:

- **SHADOW_OBSERVE only.** Class state is `SHADOW_OBSERVE` /
  execution `WITHHELD_SHADOW`; the mode type union is exactly
  `DISABLED | SHADOW_OBSERVE` (no LIVE mode exists); enabling
  without owner approval is refused; owner re-enable can only
  select shadow. Rollback to DISABLED refuses
  `REFUSED_NO_PERMISSION` and is still audited.
- **WOULD_ALLOW / WOULD_DENY recorded.** 3 WOULD_ALLOW
  (github.com tree/development, repo root, raw file on
  development) and 10 WOULD_DENY (tree/main, blob/main, raw
  main, other repo, off-list host, localhost, RFC-1918,
  non-HTTPS, credential-carrying URL, ruled quota cap).
  Every decision writes exactly one `BROWSER_FETCH` audit
  entry with allowlist version 1, plus a Ledger mission +
  subtask (durability honestly labelled `PORT_STUB`).
- **Execution withheld.** `allowed` is never true, no fetch
  plan is ever issued, excerpt is always `null`
  (`NONE_EXECUTION_WITHHELD`) — never fabricated.
- **Allowlist is repo/development only.** Closed seed of 2
  entries (`github.com`, `raw.githubusercontent.com`), this
  repo only, development branch only; main is refused on
  both hosts.
- **Owner denial path.** Denial records `DENIED_BY_OWNER` in
  audit, runs no gate, creates no mission/subtask, verdict
  stays `null` — never conflated with `WOULD_DENY`.

Tally line printed by the harness:
`WOULD_ALLOW=3 WOULD_DENY=10 DENIED_BY_OWNER=1 auditEntries=14 liveFetches=0`.

## Relation to existing suites

Complements, does not replace:
`scripts/workforce-browser-test.mjs` (gate units + gateway
handler with stubbed fetch) and
`scripts/browser-chat-surface-test.mjs` (surface units).
Neither installs a fetch tripwire or runs the full
owner-decision matrix against one audit tally; this harness
does. The gateway handler itself is not exercised here —
shadow has no execution path to it, by design.

## Run

```
node scripts/browser-read-shadow-harness-test.mjs
# or: npm run test:browser-shadow
```

Leaving shadow for live fetch still needs a separate Daniel
ruling and its own build. Stage 1/2 (navigate/click/type,
sign-in, forms) remain absent and refused.
