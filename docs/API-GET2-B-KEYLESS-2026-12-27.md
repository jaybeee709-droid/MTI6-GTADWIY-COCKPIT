# API get2 lane B — next keyless gateway legs (2026-12-27)

Base: `get-integrated-1227` copy (development verified
`8fcba83` per task; gateway 149 actions / 95 families at base).
Work tree `get2-b-1227`. No push from this lane (integrator
pushes). Main/PR #1/production untouched. Execution DISABLED.
No secrets, accounts, signups, browser, or cards.

## Census first

Checked gateway actions (dispatcher allowlist + census + guard),
not browser fetchers. None of DBpedia, MusicBrainz, Open Food
Facts, BLS, FCC Geo, Census Geocoder, Wikidata, or TVmaze was a
gateway action (direct/browser consumers exist for some, e.g.
Wikidata — a browser fetcher is not a gateway leg).
`census.geocode` joins the existing keyed `census` family
(`census.population`); the geocoder leg itself is keyless and
named CONFIGURED_UNTESTED in the family/matrix notes, the same
pattern as `usgs.volcanoes`.

Skipped, honestly:

- **REST Countries** — not keyless: official v5 docs require an
  API key on every endpoint (v1–v4 taken down).
- **Nominatim / USGS water / NOAA / GBIF** — duplicates:
  already wired gateway legs/consumers.
- **BLS API v2 registered tier** — official FAQ: v2 requires
  registration (500 queries/day, catalog, calculations). Only
  the unregistered v1 surface is wired (25 queries/day,
  25 series/query, 10 years); guard budget 10/day, far below.

## Actions wired

Handler: `netlify/functions/mti6-proxy-keyless-get2b.mjs`
(`handleKeylessGet2BLeg`), dispatched in `mti6-proxy.mjs`,
guard tier `keyless` + per-provider budget in
`mti6-proxy-guard.mjs` (far below provider guidance:
MusicBrainz 1 call/sec, Open Food Facts product reads
15/min/IP, BLS unregistered 25/day, TVmaze ≥20 calls/10s/IP),
census families + hookup-matrix rows
(`WIRED_KEYLESS_UNTESTED`; census row stays KEY_STORED for
`census.population` with the geocode leg named
CONFIGURED_UNTESTED), registry `src/api-get2-b-keyless.ts`
(fallback named per leg). Settings TwentyLanes panel lists the
legs + skipped; FunctionHooks renders the proper-connection
census rows automatically.

| Action | Upstream | Licence / attribution / truth |
|---|---|---|
| `dbpedia.lookup` `{query, limit?≤20}` | `lookup.dbpedia.org/api/search?format=json` | CC BY-SA 3.0 + GFDL; attribute DBpedia + Wikipedia; snapshot can lag |
| `musicbrainz.artists` `{query, limit?≤20}` | `musicbrainz.org/ws/2/artist/?fmt=json` | Official: no API key currently, meaningful User-Agent, max 1 call/sec (503/429 hard stop); core CC0, supplementary CC BY-NC-SA not carried; non-commercial service term |
| `openfoodfacts.product` `{barcode}` | `world.openfoodfacts.org/api/v2/product/{barcode}.json` | Reads need no auth beyond custom User-Agent; ODbL/DbCL, images CC BY-SA not carried; crowd-sourced, absent nutrient null |
| `bls.series` `{seriesId, limit?≤60}` | `api.bls.gov/publicAPI/v1/timeseries/data/{id}` | Unregistered v1 only (25/day); US gov public domain, cite BLS; suppressed `-` = null, reported 0 real; never a trade signal |
| `fcc.block` `{lat, lon, censusYear?}` | `geo.fcc.gov/api/census/block/find` | Public Geo API, no auth documented; US federal public domain; no match = NO_DATA nulls |
| `census.geocode` `{address, limit?≤5}` | `geocoding.geo.census.gov/geocoder/locations/onelineaddress` | No key in documented request form; US/PR/island areas; TIGER interpolation not rooftop; NO_MATCH never guessed |
| `wikidata.search` `{query, limit?≤20, language?}` | `www.wikidata.org/w/api.php?action=wbsearchentities` | CC0 structured data, courtesy attribution; label search ambiguous without description |
| `tvmaze.shows` `{query, limit?≤20}` | `api.tvmaze.com/search/shows` | CC BY-SA; attribution via per-show `url` carried; metadata only, absent rating null |

Every leg: one upstream call, fixed host, allowlisted params,
absent = `null` never 0 (reported 0 stays 0), upstream 429/402
= hard stop (`RATE_LIMITED`/`QUOTA`; MusicBrainz/Open Food
Facts 503 and BLS daily-limit message also map to
`RATE_LIMITED`), no retry, no fallback hop inside the action,
normalized fields only (upstream body never echoed).

## State

All eight legs: **CONFIGURED_UNTESTED** until the integrator
records a dated Deploy Preview probe after deploy (one bounded
call per action; 429 = stop that provider; the BLS probe counts
against the 25/day unregistered allowance). Success responses
carry `connection: "CONFIGURED_UNTESTED"` and
`execution: "DISABLED"`; nothing here authorizes STAR routing.
No leg is claimed connected/live. No anonymous live shape check
was run from this lane; shapes rest on official docs until the
preview probe.

Counts after this lane: **157 gateway actions / 102 census
families** (was 149/95; +8 actions, +7 families —
`census.geocode` joins existing `census`). Hookup matrix: 141
rows (was 134), WIRED_KEYLESS_UNTESTED 17 (was 10).

Tests: `scripts/api-get2-b-keyless-test.mjs` (fixtures, no
network), plus updated census/matrix/proper-connection/
master-registry pins.
