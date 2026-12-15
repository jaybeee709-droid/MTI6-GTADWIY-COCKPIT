# F1 — Identity (Stage F1 of the Foundation Architecture MAP)

> **Dated correction 2026-12-15:** 'not deployed / local commit only' wording below is stale (see workers/README.md banner). Enforcement stays OFF; nothing here authorizes a flip.


**Date:** 2026-12-07
**Head:** `ab9f3bb0672d4aedd458c4d487c5b1868df3d017` (remote `development` HEAD)
**Worktree:** `~/workspace/mti6/f1-identity` (fresh, detached HEAD at ab9f3bb)
**Status:** Local commit only. DO NOT PUSH without Daniel's tap from his
own chat turn. NOT deployed. Enforcement stays OFF in this package.

## Decisions (settled before writing the verifier — brief §7.2 step 2)

1. **Session-token lifetime: 30 minutes.** Inside the brief's 15 min–1 h
   default. No refresh-token machinery in v1; re-auth (fresh Google
   sign-in + app password) mints a new one. Constant:
   `SESSION_TOKEN_LIFETIME_SECONDS = 1800` in
   `src/identity/session-token.ts`.
2. **Library: hand-rolled Web Crypto RS256 verification.**
   Zero-dependency, the proven Workers path (Cloudflare's own blog
   demonstrates the exact flow). `google-auth-library` is UNVERIFIED
   in a Worker — not used. `jose`'s exact API was not fetched live —
   not used; re-check its docs first if it is ever adopted.
3. **Transitland server-to-server identity: LEFT OPEN (not decided).**
   The Transitland leg is server-to-server from the Netlify proxy and
   carries no user token. The choice (Control Plane service token vs a
   server-side-only allowlisted path) is documented in
   `workers/control-plane.ts` (gate comment), `workers/README.md`
   (Phase 1), and `netlify/functions/mti6-proxy.mjs` (seam comment) —
   and flagged here as the open decision. Do not enforce before it is
   settled. The proxy's shadow log records transit actions as
   auth-absent by design, not as would-deny.

## What was built

- **Google ID token verification (shared module).**
  `src/identity/verify-google-jwt.ts` — hand-rolled Web Crypto:
  3-segment shape, alg pinned to RS256 server-side, kid lookup in the
  cached JWKS from the pinned URL
  (`https://www.googleapis.com/oauth2/v3/certs`, Cache-Control max-age,
  re-fetch once on unknown kid), RSASSA-PKCS1-v1_5 + SHA-256 signature
  over header.payload (payload NEVER read before the signature passes),
  iss/aud/exp/iat/sub checks, owner check (`email_verified` true and
  email exactly `jaybeee709@gmail.com`; `sub` is the stable id).
  Used by the Worker AND the app (in-browser verification).
- **Control Plane session token.** `src/identity/session-token.ts` —
  compact JWT, HS256 (HMAC-SHA-256, server secret), claims sub/sid/jti/
  iss (`mti6-control-plane`)/aud (`mti6-cockpit`)/scope (`owner`)/
  iat/exp. The Google token is verified once, then this token is
  minted; the Google token is never stored or re-used.
- **In-memory session holder.** `src/identity/session.ts` — the token
  lives in JavaScript memory ONLY, never localStorage/sessionStorage.
  A reload loses it (re-auth is cheap for one user).
- **Worker** (`workers/control-plane.ts`): `verifyGoogleJwt()` implemented
  (was a NOT_CONFIGURED stub); `SessionStore` Durable Object (one
  object per session — the session row IS the revocation mechanism);
  `mintSession()` (Google token + app password, the password verified
  server-side via the Netlify proxy's `appLock.verify` — the single
  source of truth — then the row + token are minted); `auth.mint` /
  `auth.revoke` / `auth.status` endpoints; `requireControlPlaneAuth()`
  now verifies the session token + session row and returns a shadow
  verdict (`wouldDeny`, `wouldDenyReason`, `authPresent`) on every
  request. `ENFORCED_ROUTES` set added (empty) as the Phase 3
  per-route mechanism. `CONTROL_PLANE_AUTH_ENFORCED` stays `false`.
- **App** (`src/owner-lock.ts`): the `emailFromIdToken` defect is closed
  — the GIS token is now VERIFIED in-browser (same checklist) instead
  of base64-decoded and trusted; the verified token is held in memory
  only for the mint step. `mintControlPlaneSession()` mints via the
  Worker when `VITE_MTI6_CONTROL_PLANE_URL` is set; otherwise the
  ceremony proceeds on the legacy path. Unlock is bound to the live
  session when a Control Plane is configured; while none is configured
  the sessionStorage flag remains the unlock signal (today's behavior,
  preserved, with the Google half now verified). `lockNow()` drops the
  in-memory session + token and best-effort revokes server-side.
- **Ceremony** (`src/app-popouts.tsx`): the Google callback now receives
  the VERIFIED result; the password is held in a ref only until the
  mint step runs; mint failure while a Control Plane IS configured
  fails closed (stay locked, re-authenticate).
- **STAR client** (`src/star-client.ts`): `gatewayPost()` — the single
  choke point — attaches `Authorization: Bearer <sessionToken>` when a
  session is live. The gate is OFF server-side, so the header is
  shadow-only today.
- **Proxy** (`netlify/functions/mti6-proxy.mjs`): flag stays `false`.
  Added F1 shadow logging (Authorization header presence per action,
  never the token value) and the in-step flip comment. Behaviour
  unchanged (allows everything).
- **Config** (`wrangler.toml`): `SESSION_STORE` binding + `SessionStore`
  in the v1 migrations list (v1 never deployed, so editing the list is
  safe). Env vars (dashboard, Daniel-entered): `GOOGLE_JWT_AUDIENCE`
  (must match `VITE_MTI6_GOOGLE_CLIENT_ID`), `MTI6_SESSION_SECRET`,
  `MTI6_PROXY_URL` (full gateway URL). JWKS URL + issuers are pinned
  in code, not provisioned; `GOOGLE_JWKS_URL` / `GOOGLE_JWT_ISSUER`
  were dropped from `Env` for that reason.
- **Docs** (`workers/README.md`): F1 status, provisioning, the staged
  flip (Phases 0–4), rollback, the Transitland open decision.

## Verification (all in the worktree, before any push)

- F1 identity tests: **40 passed, 0 failed**
  (`node scripts/f1-identity-tests.mjs`) — crafted bad tokens: bad
  signature, wrong aud, expired, alg none, alg HS256, unknown kid
  (with JWKS re-fetch asserted), tampered payload, missing exp, wrong
  iss, wrong owner, email_verified false, missing token, empty
  signature, audience unconfigured; session round-trip, expired,
  tampered, wrong secret, wrong iss/aud; Worker mint happy path,
  wrong password 401, bad Google token 401, proxy unconfigured 503
  (fail closed), gate shadow verdicts (minted / absent / unknown /
  revoked / expired-row), SessionStore create/get/revoke round-trip.
- Repo tsc: **0 errors** (`tsc --noEmit`, covers `src/`).
- Worker tsc: **0 errors** (separate run over
  `workers/control-plane.ts` + `workers/cloudflare-types.d.ts` —
  minimal local declarations for the exact Workers surface used, NOT
  the official `@cloudflare/workers-types`; replace with the official
  types when Wrangler is set up).
- Build: **green** (`npm run build` — tsc + vite build, 14.83 s; the
  chunk-size warning is pre-existing).
- Route smoke: **83/83** (`node scripts/route-smoke-test.mjs` — the
  repo's own script, same as the assess copy).
- Proxy syntax: `node --check` OK.

## What is NOT done / pending (honest)

- **Not deployed.** No agent ran `wrangler login` or any deploy.
  Daniel runs the deploy himself, then enters `GOOGLE_JWT_AUDIENCE`,
  `MTI6_SESSION_SECRET`, `MTI6_PROXY_URL` in the Cloudflare
  dashboard and sets `VITE_MTI6_CONTROL_PLANE_URL` in the app build.
- **Live end-to-end in preview NOT achieved in this package** (the
  brief §7.5 item): a fresh Google sign-in minting a session in
  preview needs a deployed Worker. Pending Daniel's deploy step.
- **Shadow / observe exit criterion PENDING real use:** zero
  unexplained would-deny verdicts over several days of real use,
  including a fresh login, a tab reload, and a token-expiry boundary.
  The wiring (Worker shadow log + proxy header-presence log) is in
  place; the observation window has not run. The flip to enforce is
  a separate Daniel decision after the criterion is met.
- **RS256 verification cost vs the Workers Free 10 ms CPU budget:
  UNMEASURED** until preview (Knowledge Pack §8 item 16). JWKS is
  cached (never fetched per request); measure in preview.
- **SessionStore storage API assumption:** the DO uses the standard
  `state.storage` get/put API; confirm it against Miniflare/a
  deployed Worker at deploy time (the Worker has never run outside
  a bundle until Daniel deploys it).
- **Transitland leg identity:** open decision (see above).
- The app-password check at mint time calls the Netlify proxy
  server-to-server; the proxy URL must be configured or minting
  fails closed (verified by test).
