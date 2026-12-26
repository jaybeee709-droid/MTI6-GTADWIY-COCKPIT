# Master Universal API Registry — 2026-12-26

Owner direction (Dec 26): one canonical provider registry and
fallback engine; every screen requests capabilities through it.
Many providers, intelligent fallback, no fabricated live data,
Daniel retains final control.

## Where it lives

- `src/master-universal-api-registry.ts` — the registry + Guardian
  fallback decision engine (pure; connects/fetches nothing).
- Settings → Function Hooks → **Master API registry** — plain view:
  area, screens, hookups, ordered chain with honest state per
  provider, local fallback, floor, truth line, protections.
- Test: `scripts/master-universal-api-registry-test.mjs`.

It derives provider state from the proper-connection census
(98 rows) and folds in the 20 API fallback lanes + 30 hookup
types by reference, so counts cannot drift apart silently.

## Shape

24 capability domains: AI reasoning, voice conversation,
speech I/O, avatars/expressions, globe/geography, 3D cities/
Free-Roam/Drone, aircraft, maritime, transit, traffic, cameras,
weather/environment, crypto market, blockchain RPC, DeFi
routing (observe only), wallets/finance, Earnings/opportunities,
search/knowledge, Guardian/security/Angels, bot operations,
game world, infrastructure, news/civic, connection methods.

Each domain names: the main screens it serves (all 13 covered),
extra surfaces, connection methods, an ordered provider chain
(primary → fallbacks), a local fallback, an honest floor
(NO_DATA or NOT_CONNECTED), and its truth rule. Every one of the
98 census rows is placed in exactly one domain.

## Honest states

- `RECORDED_LIVE` — dated measurement on record, recheck owed.
- `KEY_STORED` — key stored, **not connected**, dated test owed.
- `CONFIGURED_UNTESTED` — wired in code, no dated measured ok.
- `LOCAL_ONLY` — on-device mechanism, not a provider connection.
- `NOT_CONNECTED` — seam exists, nothing answers yet.
- `CANDIDATE_NOT_CONNECTED` — named so fallback order is decided
  before signup; evaluate licence/quota/cost/auth/coverage,
  free-first, then a dated measured test. Never "connected".
- `DEAD_DO_NOT_GET` — Ready Player Me, AISStream, LocationIQ
  (revoked). `SKIP_DELIBERATE` — NewsAPI.org, Dune.
  `GATED_OWNER_RULING` — Claude (keys lapsed by ruling), OpenAI
  (paid paused), Azure Speech/Avatar (card), sign/send.
- DeepSeek is revoked and absent everywhere.

## Guardian fallback logic

A fallback is never just "next in list". `guardianDecide()`
checks, in order: execution request (always REFUSE — execution
DISABLED), emergency pause (local only), manual skip, **429
hard stop** (never retry that provider this run; move once to a
distinct provider or NO_DATA), dead/skip/gated, not-connected/
candidate/key-stored (cannot answer), circuit breaker,
availability, authentication, permission, coverage, function,
accuracy, device, licence (unverified = refuse), security,
freshness (UNKNOWN age never labelled live; stale labelled or
fall back), **near-limit at 80%** (switch before the limit
hits), and cost (UNKNOWN cost never spent blind; ceiling
enforced, $0 free-first). Only a clean pass is `ALLOW_READ`.
`planMasterFallback()` walks a domain chain with measured
facts; first clean leg wins, else local fallback, else the
honest floor.

## Protections (honest state each)

Circuit breakers, rate-limit backoff, health checks, cost
ceilings, timeouts, validation, dedupe, provenance, audit logs,
emergency pause: PARTIAL (guard/probes/shadow pieces exist;
enforcement is Daniel's tap). Manual override: PRESENT in the
decision engine. Automatic recovery testing: NOT_CONNECTED.

## Next slices

1. Gateway handlers consume `planMasterFallback` per family
   (runtime chaining of the 20 lanes).
2. Dated probes for the 8 KEY_STORED legs after redeploy.
3. Browser signup queue for candidates, email-only-or-skip,
   keys to their one home (Netlify serious / app box public),
   never chat/GitHub.
4. Platform-wide emergency-pause switch + guard enforcement,
   only on Daniel's ruling.
