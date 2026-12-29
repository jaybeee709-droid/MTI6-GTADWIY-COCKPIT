# Dated probe attempt — Lane A promotions, 2026-12-29

Base development `e4800cd`; main untouched; execution DISABLED.
Record module: `src/dated-probes-lane-a-2026-12-29.ts`.

## Result: 0 promoted — preview gateway answered HTTP 401

2026-12-29 ~11:49 EST, one bounded call each, no retry:
`gateway.ping` and all 13 leg calls (8 get3-B legs
`nager.holidays`, `openmeteo.airQuality`, `openmeteo.geocode`,
`coinpaprika.ticker`, `pokeapi.pokemon`, `datamuse.words`,
`jokeapi.joke`, `openlibrary.isbn`; plus `opensky.states`,
`mta.gtfsRt`, `osrm.route`; plus `commons.search` / `loc.search`
recheck) answered **HTTP 401** from the Deploy Preview origin.
Ping failing too means the request never reached the handler
(deploy protection / authorized-session gate), so no leg is
proven or disproven. **Nothing is promoted**: the 8
WIRED_KEYLESS_UNTESTED rows and commons/loc UPSTREAM_ERROR stay
exactly as recorded. Promotion still owes one dated gateway
probe per leg through an authorized preview session (Daniel
tap/session), 429/402 hard stop.

## Commons / LOC direct diagnosis (same hour, 1 call each)

- `commons.search` upstream (same URL/User-Agent as the
  handler): **HTTP 200 in 2.15s**. Handler shape is sound; the
  Dec 27 gateway 502 is not reproduced direct. Still not
  gateway CONNECTION_TESTED until a dated gateway probe
  answers. Handler fix in this package: a later commons/loc
  success now reports `CONFIGURED_UNTESTED` (with the dated
  502 kept as `upstreamErrorAt`), never a stale
  `UPSTREAM_ERROR_DATED` label and never retroactive promotion.
- `loc.search` upstream: **timed out >20s**, and >25s with the
  documented `at=results,pagination` slimming (now in the
  handler). Gateway upstream timeout is 10s, consistent with
  the dated 502. LOC stays UPSTREAM_ERROR; do not retry-loop
  it or raise the timeout blindly.

## API gating followups (verified against e4800cd + fixes)

Already in `e4800cd`, verified in code: ratecap/enforce
unclamped (arm with `MTI6_GATEWAY_AUTH_MODE=ratecap` in Netlify;
default observe so Daniel is never capped as public traffic),
402 circuit hard stop, budgets for the 17 formerly providerless
keyless burn actions + universal route/probe, durable
best-effort Blobs snapshot (per-IP keys never persisted),
server cache/dedupe, client negative cache, STAR max_tokens
1024 + 402 no-rotate, tick lock/cooldown, OSM ≥1100ms polite
queue, Retry-After delta-seconds parsing.

Gap fixed in this package: the dispatcher parsed handler
`retryAfter` with `Number()` only, silently dropping the
HTTP-date form (RFC 9110) so circuits used the default
cooldown; it now uses `parseRetryAfterMs`. Keyless get-B and
get3-C handlers now carry upstream `Retry-After` on 429/402
errors (`fail(..., extra)`) so the guard circuit honors the
provider's stated wait. Owner-tier auth denial stays
enforce-only by design (ratecap must not lock Daniel out of
bots.tick/memory/paper); arming ratecap/enforce and the owner
verifier remain Daniel/dashboard steps, not code in this lane.
