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
2. Dated probes for the 18 KEY_STORED matrix legs after redeploy
   (voice/avatar/NASA api.nasa.gov legs only with Daniel
   authorization; no inference/credits/sessions).
3. Browser signup queue for candidates, email-only-or-skip,
   keys to their one home (Netlify serious / app box public),
   never chat/GitHub.
4. Platform-wide emergency-pause switch + guard enforcement,
   only on Daniel's ruling.

## Dec 26 evening census update (Netlify secrets, presence only)

Verified in Netlify secrets 2026-12-26 evening (values never
reported): newly KEY_STORED GNews, Simli, Anam, ElevenLabs,
Deepgram, Cartesia, Tavus, CourtListener, OpenChargeMap, FRED;
already present EIA, Congress.gov, Census ACS, NASA
(api.nasa.gov), NREL, NPS, USDA QuickStats. KEY_STORED is NOT
connected and NOT connection-tested; no inference, credits,
sessions or STAR routing authorized for any of them.

- Matrix/census rows (98): RECORDED_LIVE 19 · KEY_STORED 18
  (was 8; +GNews, CourtListener, OpenChargeMap, FRED, EIA,
  Congress, Census, NREL, NPS, USDA) · CONFIGURED_UNTESTED 14 ·
  LOCAL_ONLY 10 · NOT_CONNECTED 37 (was 47). Sum = 98.
- Voice/avatar Simli/Tavus/Anam/ElevenLabs/Deepgram/Cartesia and
  NASA api.nasa.gov have no gateway census row; they read
  KEY_STORED in `src/avatar-realistic-apis.ts`,
  `src/universal-bot-expression.ts` and the master registry
  chains. NASA FIRMS row stays RECORDED_LIVE (separate leg).
- BLOCKED, honestly NOT_CONNECTED: NYT (developer registrations
  closed, no account) and RIDB (phone number required at signup;
  Daniel tap only, never bypassed).
- Categories reflected in the master registry: voice/avatar
  (above), free AI (Groq RECORDED_LIVE, Eden AI/Ollama
  KEY_STORED catalog-only), blockchain RPC (public RPC
  RECORDED_LIVE, Alchemy/Helius configured-untested legs), 3D
  imagery (Cesium/Mapbox/NASA api.nasa.gov KEY_STORED).
- DeepSeek excluded everywhere; Claude keys lapsed by ruling
  (no replacement); Ready Player Me dead, do not sign up.
- Next step for every KEY_STORED leg: dated measured read-only
  probe after redeploy (429 hard stop); voice/avatar also need
  Daniel authorization before any session/inference/credit use.
