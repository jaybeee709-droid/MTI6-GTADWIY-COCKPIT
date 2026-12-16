# Wave9 SECURITY — audit depth (enforcement OFF, shadow only)

Base `e2056f6` (integration-wave5), branch `wave9/security`.
Checker: `node scripts/wave9-security-test.mjs` — **67/67**.
Enforcement stays **OFF**; F2/F4 remain shadow; Browser Stage 0
remains shadow/observe with **no live fetch**; execution remains
DISABLED. F2-OPEN-1 remains **OPEN** (parked for Daniel's ruling,
unchanged). Manasseh/Dan naming and Runtime untouched (flag only).

Theme: malformed-input fail-closed + secret-shaped record hygiene.
Each item below was probed live at base before fixing; valid paths
are asserted unchanged in the checker.

## Owner lock fail-closed (`src/owner-lock.ts`, `src/identity/session.ts`, proxy)

- Malformed `appLock.status` (missing/string `configured`, HTTP
  500 with an ok envelope, truthy non-boolean `ok`) previously
  read as **not-set-up → app open**. Now only an explicit boolean
  on an HTTP-ok strict envelope is an answer; anything else locks.
- Session holder: empty token + NaN expiry previously read as
  **live forever**; malformed/expired sessions are not stored,
  and set/get copy so caller mutation cannot corrupt the held
  session.
- Mint: HTTP status, non-blank whitespace-free token, `sub`
  bound to the verified Google token, and a live ≤24h expiry are
  all required (previously HTTP 500 / empty token / mismatched
  sub / expired session returned ok and the caller unlocked).
  The verified Google token is cleared after any mint attempt
  and after any failed re-verification.
- Control Plane URL: configured-but-invalid (non-https,
  credentials/query/fragment) is **not** the legacy path — mint
  returns `CONTROL_PLANE_URL_INVALID`, the stale session flag
  does not unlock, and `markUnlocked` refuses without a live
  session. Only a genuinely absent URL keeps legacy behavior.
- Server: whitespace-only stored password stays configured
  (lock up) but never verifies; hash env whitespace is trimmed.

## Browser Stage 0 shadow (`browser-manager.ts`, gateway, proxy dispatch)

- **Dispatch boundary**: authenticated `browser.fetch` at the
  proxy previously executed a live fetch (owner session was the
  only gate). Stage 0 is shadow/observe by Daniel's 2026-12-08
  ruling, so dispatch now refuses `REFUSED_NOT_STAGE_0` (403)
  after the owner-session check; unauthenticated stays 401.
  `handleBrowserFetch` remains the hardened internal seam
  (allowlist/SSRF/cap, injected-deps tested) for a future
  live-fetch ruling — wiring it back is that ruling's build.
- Gate: NaN counters, NaN scope bounds, string toolSet
  (substring match), WRITE in scope, truthy-string mission
  approval, and blank question previously reached WOULD_ALLOW
  or threw; each now WOULD_DENYs at its own step. Permission
  port throws/malformed/secret-shaped reasons fail closed
  unrecorded.
- Records: a secret-shaped question was refused by the gate and
  then written verbatim into the Ledger objective (same for
  originating instruction, actor/mission ids in the audit
  envelope, and `page` on scheme/credential refusals). All
  record paths now carry fixed markers; percent-encoded
  secret paths are seen through.
- Branch shapes: `raw/`, `blame/`, `edit/`, `find/`, `new/`,
  `upload/`, `delete/`, `compare/`, and
  `archive/refs/heads/<branch>` now refuse non-development
  (client + gateway parity).
- SSRF: NAT64 `64:ff9b::/96` embedded-private (incl. metadata)
  refused client + gateway; gateway body read is bounded
  (256K cap, refusal not truncation); secret-shaped mission id
  and oversized question/mission refused at the gateway.

## F2 permission engine shadow (`permission-engine.ts` + store)

- Unknown domain previously **ALLOWed** (undefined held level,
  false rank comparison); unknown verb/category/authority/
  capability class, malformed clock, and null shapes now
  WOULD-DENY without throwing. A malformed mode previously
  produced **DENY** (enforcement on by typo); only explicit
  `enforce` does.
- Every reference field is token-value checked (a harmless
  `actor.tokenRef` no longer masks a value in `authority.ref`);
  verdict/envelope record strings are secret-shape sanitized.
- Grants: invented level/verb, NaN expiry, non-owner grantor,
  and OWNER_ONLY-for-non-owner never resolve live or record.
  Scopes: NaN bounds/string toolSets never match. Temp
  permissions: NaN expiry/bogus status is EXPIRED, CONSUMED no
  longer authorizes again, forged EXECUTE/money/financial
  records never authorize, creation validates shape/clock/max.
- Observe-window flip evidence requires a real forward window
  and strictly-true flags; malformed evidence counts
  unexplained, never zero. (Evidence for Daniel's tap only;
  no flip is made or implied.)

## F4 work ledger shadow (`work-ledger.ts`)

- Secret-shaped scope/actor/work ids WOULD-DENY unrecorded
  (scopeId was echoed into the recorded verdict).
- `shadowProceedDecision` requires the real level/class
  vocabularies — an ALLOW with invented levels no longer
  proceeds.
- `findSecretShapedValue` refuses secret-shaped **values**
  under any key (previously key names only), secret-shaped
  token/session references, and cyclic/over-deep values
  (shared DAG references are not cycles and still pass).

## Secret-shape refusal (`secret-pattern.ts`, gateway parity, store)

- Widened issued-token shapes: `gh[pousr]_`, generic long
  `sk-`, `(sk|rk)_(live|test)_`, `glpat-`, `npm_`, `ASIA`.
  Gateway `SECRET_SHAPE` kept at parity; the permission store
  now uses the single authority instead of a narrower copy,
  plus secret-shaped-key and cycle refusal.
- `findSecretField` recurses into nested objects/arrays.

## Not done / parked

- F2-OPEN-1 remainder: still OPEN, Daniel ruling (A/B/C in
  `docs/WAVE5-SECURITY-F2-2026-12-15.md`) unchanged.
- Live browser fetch, enforcement flip, Runtime, Manasseh/Dan:
  untouched, each needs Daniel's specific ruling.
- New suite file: sweep discovered count goes 239 → 240 at
  integration; count docs to refresh there.
