# MTI6 Control Plane — Cloudflare Worker (P1 scaffolding, F1 identity, F4 Work Ledger)

> **Dated correction 2026-12-15:** deployment wording below is stale. Standing record: Control Plane Worker deployed (F1+CORS, then F4+R1 ledger hardening), auth gate OFF, F2 enforcement OFF, Runtime HOLD, production untouched. Gate/enforcement state unchanged by this banner; re-verify live before any flip.


STATUS: F1 implemented 2026-12-07 (local commit only, NOT pushed).
The Worker is still NOT deployed. The gate is still OFF
(`CONTROL_PLANE_AUTH_ENFORCED = false`): the verifier and the
session issuer are implemented in code, and every request logs its
would-be verdict (shadow / observe), but nothing is denied yet.
No agent performed any step below; every step is Daniel-side (or
parent-arranged).

STATUS F4 (2026-12-08, local commit only, NOT pushed): the WorkLedger
Durable Object is implemented (`ledger.*` routes, canonical Work Item
record, read-only bridge in the app, shadow/observe permissions —
enforcement still OFF). The Ledger is built and verified locally
(`node scripts/f4-work-ledger-test.mjs`, 146/146); it is NOT live,
NOT deployed, and NOT connected until Daniel deploys the Worker and
the `ledger.*` routes are verified live. Full record:
`docs/WORK-LEDGER-F4-BUILD.md`. Migration is Phase 1 (read-only
bridge) only — dual-write and retirement need Daniel's approval per
step; IndexedDB is untouched.

## What this is

The Cloudflare Control Plane:

- `wrangler.toml` — Workers Free plan, pinned `compatibility_date`,
  Durable Object bindings (`WORK_LEDGER`, `RESOURCE_STATE`,
  `AUDIT_TRAIL`, `SESSION_STORE`), Queue binding (`WORKER_JOBS`).
  No secrets in the file.
- `workers/control-plane.ts` — entry: JWT gate → capability routing →
  quota routing → provider proxying. F1 implements the identity half:
  `verifyGoogleJwt()` (hand-rolled Web Crypto RS256 verification
  against the pinned Google JWKS), session issuance (30-minute,
  scope-bound HS256 tokens, `src/identity/session-token.ts`), and the
  `SessionStore` Durable Object (one object per session — the session
  row is the revocation mechanism). The Durable Object classes for
  Work Ledger / Resource State / Audit Trail are still schema-only.
  No provider is wired; the Netlify proxy remains the only gateway
  until a later package deploys this Worker AND enforces AND tests
  the gate.

Decisions behind it (ruled, not re-decided here):

- U24(a): Workers + SQLite Durable Objects (Work Ledger / Registry /
  Resource State / Assignments / Audit Trail) + Queues.
- U25(c): Google signed JWT (verify signature against Google JWKS,
  `iss` / `aud` / `exp` checks, short-lived tokens, revocation by
  expiry + DO blocklist — no shared long-lived token).
- U26(a): Netlify / Cloudflare coexistence — Netlify stays for
  Transitland; Cloudflare is the new boundary. P9 builds on the
  Netlify proxy first (D-alpha: Netlify-first, host-agnostic client
  contract so the Cloudflare port is a re-host, not a redesign);
  Daniel may reverse D-alpha to Cloudflare-first, in which case P9
  waits for the provisioning below.
- F1 (Daniel, 2026-12-07 ~05:03 EST, foundation build authorized;
  A/B choice delegated to Muse's best judgment — Option A taken):
  session-token lifetime 30 minutes (inside the brief's 15 min–1 h
  default); library hand-rolled Web Crypto (zero-dependency, the
  proven Workers path); session token in JavaScript memory only,
  never localStorage/sessionStorage.

## What Daniel must do in Cloudflare (later — NOT required for P9)

Do NOT do this until P1's scaffolding lands and the parent asks for
it. P9 does not need it.

1. Create a Cloudflare account (free plan) if there is none.
2. Workers & Pages → Create Worker → name it `mti6-control-plane`.
3. Deploy the scaffolding from the repo (`workers/control-plane.ts` +
   `wrangler.toml`) with `wrangler deploy` — or paste the Worker code
   in the dashboard. No agent runs `wrangler login`.
4. In the Worker → Settings → Variables / Secrets, add ONLY the
   identity configuration (no provider keys yet):
   - `GOOGLE_JWT_AUDIENCE` — the MTI6 Google OAuth client ID; must
     match `VITE_MTI6_GOOGLE_CLIENT_ID` in the app build. (The JWKS
     URL and issuers are pinned in code now —
     `src/identity/verify-google-jwt.ts` — not provisioned.)
   - `MTI6_SESSION_SECRET` — long random HMAC secret signing the
     Control Plane session tokens. Dashboard secret only.
   - `MTI6_PROXY_URL` — full Netlify gateway URL (e.g.
     `https://<site>.netlify.app/api/mti6`) so the Worker can verify
     the app password server-side (via the proxy's `appLock.verify`)
     before minting a session.
   Paste ONLY into the encrypted secret fields — never into chat,
   GitHub, source code, screenshots, or messages.
5. Create the Durable Object classes and the `mti6-worker-jobs`
   queue as bound in `wrangler.toml` (the `[[migrations]] v1` block
   declares them; `wrangler deploy` applies it).
6. Do NOT flip enforcement: `CONTROL_PLANE_AUTH_ENFORCED` stays
   `false` until a later package implements live JWT verification
   AND proves a client can pass the gate. Flipping it early would
   brick Transitland + STAR (no client could satisfy the boundary).

## Staged gate flip (F1 — the procedure, not yet executed)

Deploy dark → client proves it can pass the gate → shadow/observe
→ enforce per route → enforce everywhere, fail closed. The Worker
gate and the Netlify proxy gate flip IN STEP — one enforced gate
rejects traffic the other end still sends unauthenticated.

- Phase 0 (done in code, not deployed): verifier + session issuer
  ship with the flag off. Nothing changes behaviourally.
- Phase 1: the app sends the Authorization bearer header with the
  session token on every gateway call; the server stays unenforced
  and logs header presence/absence per route. The Transitland leg
  is server-to-server from the Netlify proxy and carries no user
  token — its identity (Control Plane service token vs a
  server-side-only allowlisted path) is an OPEN DECISION, not yet
  settled. Do not enforce before it is.
- Phase 2 (wired in code, exit criterion PENDING real use): the
  gate computes the would-be verdict and logs allow/deny + reason,
  but allows everything. Exit criterion: zero unexplained
  would-deny verdicts across real STAR and Transitland traffic over
  several days of real use, including a fresh login, a tab reload,
  and a token-expiry boundary. Every would-deny gets a named fix.
- Phase 3: enforce per route (gateway status first, then STAR chat,
  then proxy actions) via the `ENFORCED_ROUTES` set — each route
  independently reversible. Never flip the global flag first.
- Phase 4: enforce everywhere, fail closed. Keep the flag as an
  instant kill-switch until the enforced state has run clean for a
  full observation window; only then remove the flag and the
  unenforced code path.
- Rollback (rehearse before Phase 3): set the flag off (per route,
  then global if needed). One step, no redeploy, no data migration.
  The app-password lock remains the fallback gate throughout and is
  never removed by this work.

## Spending limits / fail-safe

- Free plan only. No paid plan, no auto-upgrade, no billing
  instrument is configured anywhere in this package.
- Overuse fails safe: the Worker refuses requests past the free
  limits; nothing is billed. The Netlify function has no spend cap;
  the quota governors are client-side until the Control Plane
  enforces them server-side in a later package.
- The Cloudflare own-quota numbers are recorded as data in
  `js/quota-config.js` (P3) and flagged UNVERIFIED-against-docs
  until re-checked against the Cloudflare dashboard at
  provisioning time. Never assert a number without a ruling or a
  dashboard reading.

## What P1 does NOT do

- No Cloudflare account / Worker / secret is created by any agent.
- No JWT is enforced. No provider is wired. No key is stored here.
- No execution: nothing signs, broadcasts, sends, or moves funds.
  D6 stays `DRY_RUN`.
