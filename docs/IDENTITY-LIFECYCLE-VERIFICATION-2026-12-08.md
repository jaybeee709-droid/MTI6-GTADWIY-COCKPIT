# MTI6 Identity Lifecycle — Live Verification Record

Date: 2026-12-08 (America/New_York)
Build verified in Deploy Preview: `e34142720ad5`
Worker: `mti6-control-plane` (F1 baseline + CORS, version `f220c78c-c9c9-47ca-aa4c-4523e7d2daee`)
Enforcement: OFF throughout. Runtime: HOLD. Production/main: untouched. F4 Worker: not deployed.

## What was proven live

- Google sign-in (owner account) reached the mint step.
- App password accepted (checked server-side, never stored).
- `auth.mint` succeeded; the app unlocked to World Map with no error.
- Settings Owner lock panel showed `UNLOCKED THIS SESSION`.
- Baseline unauthenticated `auth.status` returned gate OFF, no session.
- `Lock now` (which posts `auth.revoke`) returned the Owner lock screen
  immediately; fresh Google sign-in and app password required, no error.
  The SessionStore row is marked revoked, not removed.
- STAR surface read CONNECTED via the MTI6 gateway, read-only,
  execution disabled by design.

Authenticated `auth.status` was not directly observed; mint, unlocked
session, and revoke were.

## Defects found and fixed on the way

1. Missing Worker CORS: browser JSON POST from Deploy Preview to the
   Worker was blocked (`CONTROL_PLANE_UNREACHABLE`). Fixed with an
   exact-origin MTI6 CORS allowlist (Deploy Preview + production
   Netlify origins, no wildcard), OPTIONS handling, and CORS headers
   on responses. Landed on development as `e341427`; deployed as the
   F1-baseline Worker only, keeping F4 deployment separate.
2. Worker password-check target: `MTI6_PROXY_URL` pointed at the
   production site, which has no proxy function (404), so mint failed
   `AUTH_REQUIRED`. Repointed to the Deploy Preview proxy, where the
   app and app password live. Production untouched.

## Known existing defects (not new, not identity failures)

- STAR status chips still read NOT CONNECTED / DISCONNECTED while the
  STAR surface reads CONNECTED.
- Transitland departures panel reads NOT_CONNECTED / NO_DATA while the
  proxy chip reads READY (Not Polled). Transit layer OFF; no polling
  was triggered during verification.

## Still open

- RS256 CPU measurement against Workers Free limits: UNVERIFIED.
- Transitland server-to-server identity decision: OPEN. No enforcement
  discussion should include Transitland until that decision exists.
- Recall Scope blocked on Q3 wording / review paper (not found).
- Phase B review blocked on the Phase B spec.
- Protocol Catalog expansion blocked on Daniel's definition.

## Not authorized by this verification

Enforcement ON, F2/F4 Worker deployment, Runtime activation, worker
spawning, production changes, Transitland identity decision.
