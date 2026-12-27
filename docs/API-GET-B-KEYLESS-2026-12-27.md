# API get lane B — next keyless gateway legs (2026-12-27)

Base: `next-integrated-1227` copy (development head verified
`f817772` per task; gateway 141 actions / 88 families at base).
Work tree `get-b-keyless-1227`. No push from this lane
(integrator pushes). Main/PR #1/production untouched. Execution
DISABLED. No secrets, accounts, signups, browser, or cards.

## Census first

Checked gateway actions (dispatcher allowlist + census + guard),
not browser fetchers. None of Wikimedia Commons, Openverse,
openFDA, Library of Congress, Sunrise-Sunset, USGS volcano,
NOAA SWPC, or Grants.gov was a gateway action (direct browser
consumers existed for openFDA/Sunrise/SWPC/Grants — a browser
fetcher is not a gateway leg).

Skipped/deferred, honestly:

- **Frankfurter** — duplicate: `fx.rates` already wired
  (keyless ECB reference; official site: no API key needed).
- **USAspending** — duplicate: `usaspending.awards` already
  wired, CONNECTION_TESTED 2026-12-27.
- **REST Countries** — not keyless: official v5 docs state
  every endpoint requires an API key (bearer token; v1–v4 taken
  down). Needs an owner-approved free signup before any leg.
- **CDC Socrata (data.cdc.gov)** — deferred: anonymous SODA
  access works (app token optional, shared throttle), but
  licence/methodology/suppression is per-dataset. Wire only
  with a named allowlisted dataset and its terms recorded.
- **openFDA caveat** — included with eyes open: the official
  authentication page says a key is required yet publishes
  no-key limits (240/min, 1,000/day/IP; key raises daily to
  120,000). This leg sends no key, guard budget 200/day, and
  the dated preview probe settles it; a refusal answers
  UPSTREAM_ERROR/RATE_LIMITED honestly, never dressed up.

## Actions wired

Handler: `netlify/functions/mti6-proxy-keyless-getb.mjs`
(`handleKeylessGetBLeg`), dispatched in `mti6-proxy.mjs`, guard
tier `keyless` + per-provider budget in `mti6-proxy-guard.mjs`
(far below provider guidance: Openverse anon 20/min+200/day,
openFDA no-key 240/min+1,000/day, LOC JSON 20/min), census
families + hookup-matrix rows (`WIRED_KEYLESS_UNTESTED`;
`usgs.volcanoes` joins existing `usgs`, whose row stays
CONNECTION_TESTED for `usgs.quakes` with the volcano leg named
CONFIGURED_UNTESTED), registry `src/api-get-b-keyless.ts`
(fallback named per leg). Settings TwentyLanes panel lists the
legs + skipped; FunctionHooks renders the proper-connection
census rows automatically.

| Action | Upstream | Licence / attribution / truth |
|---|---|---|
| `commons.search` `{query, limit?≤20}` | `commons.wikimedia.org/w/api.php` generator=search ns6 | Per-file licence/artist carried, null=UNKNOWN; metadata/URLs only |
| `openverse.images` `{query, limit?≤20, licenseType?}` | `api.openverse.org/v1/images/` | Per-work CC as reported (Openverse does not verify); attribution string per row; anonymous tier |
| `openfda.enforcement` `{query?, limit?≤25, endpoint?}` | `api.fda.gov/{drug\|food\|device}/enforcement.json` | CC0; disclaimer flag; unvalidated, not medical advice; no key (caveat above) |
| `loc.search` `{query, limit?≤20, format?}` | `www.loc.gov/{photos\|maps\|books}/?fo=json` | Official no key/auth; per-item rights, Library generally does not own rights |
| `sunrise.times` `{lat, lon, date?}` | `api.sunrise-sunset.org/json` | Free, no key; attribution link required wherever shown; UTC computed times |
| `usgs.volcanoes` `{limit?≤50}` | `volcanoes.usgs.gov/hans-public/api/volcano/getElevatedVolcanoes` | US gov public domain, credit USGS; elevated-only, empty = measured zero |
| `swpc.kp` `{limit?≤24}` | `services.swpc.noaa.gov/products/noaa-planetary-k-index.json` | US gov public domain; 3-hour Kp, recent preliminary; absent null, reported 0 real |
| `grants.search` `{keyword?, limit?≤25, oppStatuses?}` | `api.grants.gov/v1/api/search2` POST | Official: authentication not required for search2; eligibility/amount null=UNKNOWN; no application |

Every leg: one upstream call, fixed host, allowlisted params,
absent = `null` never 0 (reported 0 stays 0), upstream 429/402
= hard stop (`RATE_LIMITED`/`QUOTA`), no retry, no fallback
hop inside the action, normalized fields only.

## State

All eight legs: **CONFIGURED_UNTESTED** until the integrator
records a dated Deploy Preview probe after deploy (one bounded
call per action; 429 = stop that provider). Success responses
carry `connection: "CONFIGURED_UNTESTED"` and
`execution: "DISABLED"`; nothing here authorizes STAR routing.
No leg is claimed connected/live. No anonymous curl shape check
was run from this lane; shapes rest on official docs + existing
browser-tier parsers until the preview probe. USGS HANS may
answer WAF 403 from some networks — that surfaces as
UPSTREAM_ERROR, honestly.

Counts after this lane: **149 gateway actions / 95 census
families** (was 141/88; +8 actions, +7 families —
`usgs.volcanoes` joins existing `usgs`). Hookup matrix: 134
rows (was 127), WIRED_KEYLESS_UNTESTED 17 (was 10).

Tests: `scripts/api-get-b-keyless-test.mjs` (fixtures, no
network), plus updated census/matrix/proper-connection pins.

## Update — dated probe 2026-12-27 ~10:01 EST

Supersedes the CONFIGURED_UNTESTED state above: 6 legs
CONNECTION_TESTED (openverse/openfda/sunrise/usgs.volcanoes/
swpc/grants), commons.search + loc.search UPSTREAM_ERROR
(gateway 502, not retried). Never LIVE/STAR-authorized.
Detail: `docs/DATED-PROBES-GET-B-2026-12-27.md`.
