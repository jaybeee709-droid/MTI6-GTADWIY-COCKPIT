# Wave 8 W8-5 — F4 Work Ledger shadow/client prep

Base: `e2056f6` (integration-wave5). Isolated worktree `w8-ledger`,
branch `wave8/ledger`. No push / main / PR #1 / production / deploy.

## MAP (verified at base)

- Server Ledger exists: `src/work-ledger.ts` (record contract, hash
  chain, shadow `evaluateLedgerWrite`/`shadowProceedDecision`),
  `src/work-ledger-store.ts`, `src/work-ledger-backup.ts`, and the
  `WorkLedger` Durable Object + `ledger.*` routes in
  `workers/control-plane.ts`. R1 hardening: every `ledger.*` route
  always requires a valid owner session; global gate
  `CONTROL_PLANE_AUTH_ENFORCED = false`; enforcement OFF.
- Phase 1 bridge `src/work-ledger-bridge.ts` is read-only over
  localStorage. No browser client for the server Ledger existed.
- Migration state unchanged: Phase 1 only. Dual-write (Phase 2),
  retirement (Phase 3), and IndexedDB migration remain owner-gated.

## Built (safe prep only)

- `src/work-ledger-client.ts` — shadow/read-only client prep:
  - Only read ops can be sent: `get / list / view / verify-chain /
    shadow`. Write ops (`create / update / transition / mark-starved /
    export`) are unrepresentable as sends; `planWrite()` evaluates a
    hypothetical write locally in shadow and sends nothing, ever
    (`sent:false, proceeded:false`, even on an owner ALLOW verdict).
  - Enforcement OFF, gate OFF, dual-write OFF — pinned constants.
  - No local copy, no cache, no localStorage, no IndexedDB. Reads are
    labelled snapshots (`source: CONTROL_PLANE_LEDGER`, `fetchedAt`).
  - Unauthenticated denied client-side before any transport call
    (null/blank/whitespace token → `AUTH_REQUIRED`, zero calls); the
    server independently denies unauthenticated `ledger.*` (R1). The
    token rides only in the `Authorization` header — never stored,
    logged, echoed, in the body, or in the URL. Reads never
    self-assert `ownerAuthorized`.
  - No endpoint baked in: unconfigured → `NOT_CONFIGURED`, zero calls;
    the Ledger is not presented as live/connected. Endpoint must be
    https (http only on localhost), no embedded credentials, no query.
  - Hash-chain/tamper honesty: `EMPTY / VALID / LEGACY / TAMPERED`
    passed through exactly; LEGACY is never upgraded to VALID, EMPTY
    is not verified, TAMPERED surfaces as frozen. Malformed responses
    (including one invalid record in a list, or a `get` workId
    mismatch) are `INVALID_RESPONSE` — UNKNOWN, never an empty Ledger.
    401/403/404/503 map to distinct `AUTH_REQUIRED / DENIED /
    NOT_FOUND / NOT_CONFIGURED`.
  - Secret-shaped payloads refused before transport / in shadow plans.
- `scripts/wave8-ledger-client-test.mjs` — checker (fake transport,
  no network; auto-discovered by `run-all-tests.mjs`).

Not wired into any screen; no behavior change to the running app.

## Verification

- `node scripts/wave8-ledger-client-test.mjs` — **57 passed, 0 failed**.
- `node scripts/f4-work-ledger-test.mjs` — **148 passed, 0 failed**
  (existing F4 suite, unchanged).
- Targeted `tsc --noEmit --strict` on `src/work-ledger-client.ts` —
  clean. Full-project `tsc` was OOM-killed in this shared cell
  (exit 137) before completing; not claimed.

## Boundaries held / next gates

No dual-write, no IndexedDB migration, no enforcement/gate flip, no
deploy, no secrets, no money, no account work. Wiring this client to
a real endpoint + session provider, any write path, Phase 2 cutover,
and chain VALID (needs F3 AuditTrail cross-link) each need their own
owner authorization.
