# Lane 1 — Gateway auth / rate-cap design + staged slice
2026-12-18. Staged only, NOT wired, NOT pushed. Main FROZEN, PR #1 HOLD,
execution DISABLED, wallets watch-only. No secrets, env NAMES only.

## Verified current state (read-only)
- `CONTROL_PLANE_AUTH_ENFORCED = false` in integrator-build
  `netlify/functions/mti6-proxy.mjs:208`; `gateway.status` reported
  `authEnforced:false, jwtRequired:false` measured 2026-12-18 07:02 UTC
  (connection-verify via connection-control-center-report.md) and
  05:38 UTC (wave2-lane01-gateway.md). Live re-probe this lane:
  UNMEASURED (not repeated; two same-day measurements + code agree).
- CRITICAL: flipping that flag today locks EVERYONE out, Daniel
  included — enforced path returns DENY_NO_TOKEN, or
  DENY_NOT_PROVISIONED for any token (JWT verify not implemented,
  Google identity U25(c) not provisioned). Do NOT flip it.
- Only always-on owner gate today: `browser.fetch` requires a valid
  Control Plane owner session (fail-closed). appLock.verify checks the
  app password server-side (5-fail/60s throttle) but issues NO session
  token, so it cannot authorize gateway calls yet.
- Upstream 429 handling already exists per-handler (RATE_LIMITED,
  retryAfter, STALE/NO_DATA, no retry loops) — VERIFIED in text.
- Quota governors today are client-side only (js/quota-config.js:
  CoinGecko ruled 8,000/mo + 2,000 reserve, Alchemy/Etherscan caps);
  nothing server-side stops a stranger with the preview URL.

## Design: rate-cap first, auth second (smallest safe order)
Modes via env NAME `MTI6_GATEWAY_AUTH_MODE` = off | observe | ratecap |
enforce (default observe; unknown value = observe, never enforce by typo).
1. **observe** — count + log would-deny decisions + quota alerts, deny
   nothing. Safe to ship first; proves caps fit Daniel's real use.
2. **ratecap** — enforce per-IP tier caps + per-provider daily budgets
   (below). No identity needed, so Daniel cannot be locked out;
   generous caps + owner reserve. This closes the quota-burn hole.
3. **enforce** — only after an owner verifier is proven end-to-end
   (Control Plane auth.status bearer, same pattern browser.fetch uses,
   and/or appLock session issuance as its own slice). Burn tiers
   (inference/keyed/quote) + owner actions require owner; keyless reads
   stay open. If enforce is set but no verifier is configured, the
   guard degrades to ratecap and reports ENFORCE_UNAVAILABLE_RATECAP —
   never deny-all.

Tiers: always (gateway.ping, appLock.status/verify — never blocked),
status (gateway.status 10/min/IP; presence booleans only),
owner (browser.fetch, bots.tick, acquisition.refresh),
inference (groq.chat, star.chat: 5/min/IP), quote (LI.FI/Relay/Jupiter
10/min/IP, still quote-only), keyed (20/min/IP), keyless (60/min/IP).
Origin/Referer is a soft signal only — spoofable, never auth.
Preview-link abuse: ratecap+budgets bound the damage to the internal
caps; keep preview URL unshared; Netlify deploy-protection/password is
a Daniel dashboard choice later, not required for this slice.

## Budgets (internal caps below provider allowance; see guard file)
Alpha 20/day public +5 owner reserve (provider 25/day) · Groq/STAR
100/day+20 (provider cap UNMEASURED) · CMC 300/day+50 (15k credits/mo)
· CoinGecko 200/day+40 (ruled 8k/mo) · Finnhub/OpenWeather 200/day+40
· DexPaprika 500/day 20/min (100k/30d, 30/min) · OpenAQ 500/day
30/min (60/min, 2000/hr) · SerpApi 0 (PARKED) · LI.FI/Relay 100/day ·
Jupiter 300/day · geo/OSM/transit/NASA/Twitch/Windy/GitHub/onchain/
Solana 200–1000/day. Per-IP daily sub-caps on every provider.
Denied requests consume no budget (tested) — spam cannot eat the reserve.
Groq/STAR also keep a server-side max_tokens cap (recommend ≤512) at
the handler; guard caps call count, handler caps call size.

## Quota alerts
50/75/90/100% of public daily cap → one structured log line + alert
object per provider/day/threshold (dedupe in store), surfaced in
gateway.status as `quotaAlerts` by the integrator wiring. No email/
webhook until Daniel rules a destination; env slot reserved:
`MTI6_GATEWAY_ALERT_WEBHOOK_URL` (treat value as secret if ever set).
Labels stay truthful: budget hit = QUOTA_EXHAUSTED/429-class with
STALE/NO_DATA serving, never invented values, never auto-upgrade.

## 429 circuit
Upstream 429 → `noteUpstream429()` opens that provider's circuit for
Retry-After (or 15 min default, max 24h): further calls denied
RATE_LIMITED with retryAfterSec, client serves STALE/NO_DATA, zero
retries. Other providers unaffected.

## Store honesty
Default store is per-warm-instance memory: per-IP caps work, global
daily caps are best-effort across instances — label UNMEASURED as a
hard cap until the durable adapter (Netlify Blobs, already used by
server bots; inject via the store interface) lands as slice 2.
Provider 429s remain the backstop meanwhile. Client IP is hashed
(sha256 truncated) before use/logging; raw IP never logged.

## Env-name slots only (no values in repo/chat/reports)
- `MTI6_GATEWAY_AUTH_MODE` — off|observe|ratecap|enforce (non-secret)
- `MTI6_GATEWAY_GUARD` — on|off kill switch (non-secret)
- `MTI6_CONTROL_PLANE_URL` — existing; owner-verifier endpoint
- `MTI6_GATEWAY_BUDGET_OVERRIDES` — optional JSON caps (non-secret)
- `MTI6_GATEWAY_ALERT_WEBHOOK_URL` — reserved, do not set without ruling
Set in Netlify Deploy Previews context, Functions scope, like other keys.

## Rollout / rollback
Rollout: (1) integrator wires guard in observe + status fields, CI
green, preview smoke; (2) read observe logs ≥1 day of Daniel's normal
use, tune caps if would-deny hits him; (3) Daniel tap → ratecap;
(4) owner verifier proven → Daniel tap → enforce. Each step is an env
change, no code push needed after wiring.
Rollback: set `MTI6_GATEWAY_AUTH_MODE=observe` (or
`MTI6_GATEWAY_GUARD=off`) in Netlify → instant, no deploy. Code
rollback = revert the single wiring commit; guard file is additive.
Never-lock-out guarantees: always-tier exempt, enforce-without-verifier
degrades, owner reserve, kill switch, appLock untouched.
