# Lane E — App edge gate + cron-secret tick (2026-12-29)

Daniel: preview private, bots tick all the time. Base
`development` e4800cd (API gating, `MTI6_GATEWAY_AUTH_MODE=ratecap`
already armed in Netlify). Execution DISABLED, main/PR #1 untouched.

## BOT-TICK-401 finding (why not Netlify Private/Password)

At e4800cd `bots.tick` is owner-tier but ratecap never
auth-denies owner tier (by design, so Daniel is not locked out
while the client presents no owner session): anyone with the
preview URL could tick, bounded only by the botsTick budget
(100/day + 20 reserve, 2/min, 10/IP/day) and the 5-minute tick
cooldown/lock.

The obvious perimeter fix — Netlify Project visibility
Private/Password, or legacy Password Protection, scoped to
previews — breaks the tick: that perimeter runs before any
function, has no machine bypass, and private projects cannot
receive third-party webhooks. The Muse cron POST to the preview
`bots.tick` would get a Netlify-login 401 and ticks stop
(BOT-TICK-401). Netlify scheduled functions fire only on the
published production deploy (main, frozen), so there is no
in-platform preview schedule to fall back to.

Repair: private-by-edge in-repo, with a scoped machine path.

## Design

- `netlify/edge-functions/mti6-edge-gate.js` on `/*`,
  `onError: "fail"` (fail closed).
  - Human: HTTP Basic vs `MTI6_EDGE_GATE_USER` /
    `MTI6_EDGE_GATE_PASSWORD`. Success marks the forwarded
    request `x-mti6-edge-owner: 1` (inbound copies always
    stripped first) and strips any cron header.
  - Machine: `x-mti6-cron-secret` matching
    `MTI6_BOT_TICK_CRON_SECRET` is admitted ONLY for
    `POST /api/mti6` with `action:"bots.tick"` and
    `payload.trigger:"muse-cron"`. Valid secret, wrong scope
    (app page, other action, `trigger:"app"`) = 401. The cron
    secret never unlocks the app.
  - Unarmed (edge user/password not both set): pass-through,
    spoofed edge-owner still stripped. A bare deploy cannot
    lock Daniel out; `gateway.status` `guard.tickGate` reports
    presence booleans so NOT-armed is never mistaken for private.
- `netlify/functions/mti6-proxy.mjs` re-verifies (defense in
  depth): cron header (muse-cron only), edge-owner mark (only
  when edge credentials are configured in the function env
  too), or verified owner session. Any of the three counts as
  owner for the guard: reserve budget, no per-IP cap; provider
  hard budget (120/day), tick lock/cooldown/cap still apply —
  the 15-minute cron (96/day) fits, faster ticking hits the cap
  honestly. When the cron secret is armed, public `bots.tick`
  is 401 `AUTH_REQUIRED` in every guard mode (ratecap included);
  the guard kill switch does not reopen the tick.
- Env NAMES only in repo/chat/reports. Values only in Netlify
  (Functions scope) and in the cron caller's private config.
  Logs carry `tickAuth: cron|edge-owner|owner-session|none`,
  never a value.

## Netlify perimeter step (parent, browser — exact)

Do NOT set Project visibility to Private/Password and do NOT
enable legacy Password Protection for previews: that is the
BOT-TICK-401 break above. Visibility stays Public at the
platform layer; privacy is the edge gate. In the Netlify
dashboard for site `mti6-gtadwiy-cockpit`:

1. Project configuration → Environment variables. Add, scope
   **Functions**, context **Deploy Previews** (add Branch
   deploys too only if Daniel wants branch URLs private;
   do NOT add to Production — production/main stays as-is):
   - `MTI6_EDGE_GATE_USER` — chosen user name (not secret-grade)
   - `MTI6_EDGE_GATE_PASSWORD` — mark secret; long random value,
     entered only in Netlify, never chat/repo
   - `MTI6_BOT_TICK_CRON_SECRET` — mark secret; long random
     value, entered only in Netlify + the cron caller's private
     config, never chat/repo
   Confirm `MTI6_GATEWAY_AUTH_MODE=ratecap` still present
   (already verified 2026-12-29, all contexts).
2. Update the Muse cron caller FIRST to send header
   `x-mti6-cron-secret` (same value as above) with its existing
   `bots.tick` / `trigger:"muse-cron"` POST. The old code ignores
   the header, so ticks keep running during the switch.
3. Deploy this patch to `development` (Deploy Preview #1).
   Edge-function env changes require a redeploy to take effect,
   so env-first (step 1) + deploy (step 3) arms in one move.
4. Verify on the preview URL, in this order:
   - `GET /` unauthenticated → 401 Basic prompt (private).
   - `GET /` with the edge user/password → app loads; API
     actions work; manual app tick works (edge-owner).
   - `POST /api/mti6` `bots.tick` muse-cron WITHOUT header →
     401 JSON `AUTH_REQUIRED`.
   - Same WITH cron header → 200 tick (or honest `TOO_SOON`
     inside the 5-minute cooldown), `tickAuth:"cron"` in logs.
   - Cron header on `GET /` or `gateway.status` → 401
     (secret is tick-API-only).
   - `gateway.status` (with Basic) → `guard.mode:"ratecap"`,
     `guard.tickGate.armed:true`, `edgeGateConfigured:true`.
   - Next scheduled cron tick lands (tickCount advances).
5. Rollback: remove/blank the three env vars in Netlify and
   redeploy the preview (edge env needs the redeploy), or
   revert this patch. Tick returns to ratecap-budget-only;
   nothing else changes. Rotate either secret the same way:
   set new value in Netlify + caller, redeploy, verify step 4.

Known limits: Basic auth is a shared human credential (no
per-person identity until the owner-session lane lands);
probes/status checks against the preview now need Basic or
will 401 — update any probe that assumed a public preview.
Service-worker/manifest requests are gated like everything
else; the browser replays cached Basic credentials same-origin.
