# API get3-C keyless legs — 2026-12-29 (Lane A)

Base: development `e4800cd`, main `f785c45` untouched, PR #1 open,
execution DISABLED. No signups, spending, signing, or keys.
Listing ≠ connected: dated direct upstream probes (2026-12-29,
exactly 1 request each, no retry, all HTTP 200 keyless — ECB,
Bank of England, Launch Library 2, WoRMS, ChEMBL, RCSB PDB,
AlphaFold, Open Targets, ChecklistBank, OpenF1 historical,
Jolpica, LibriVox, PoetryDB, JSONPlaceholder) prove the endpoint
answered keyless that date; they do NOT promote any leg to
gateway CONNECTION_TESTED. Promotion only after deploy + one
dated Deploy Preview gateway probe per leg.

## Actions wired (+14)

Handler `netlify/functions/mti6-proxy-keyless-get3c.mjs`
(`handleKeylessGet3CLeg`), dispatched in `mti6-proxy.mjs`, guard
tier `keyless` + per-provider budget in `mti6-proxy-guard.mjs`
(launchlibrary 20/day tight unauth pool; boe 50/day; most
100/day·3/min; jsonplaceholder 20/day test), census families +
hookup-matrix rows (`WIRED_KEYLESS_UNTESTED`; opentargets
transport GRAPHQL), registry `src/api-get3-c-keyless.ts`
(fallback/licence/attribution/probeOwed per leg).

`ecb.fxRate` (allowlisted currency, ≤31d, SDMX dimension order
read from structure, reference rate not tradable) ·
`boe.series` (CSV, header must carry seriesCode, empty cell =
null) · `launchlibrary.upcoming` (limit ≤5, NET can slip) ·
`openf1.sessions` (2023–2025 HISTORICAL ONLY, current/future
rejected, never live timing) · `jolpica.results` (1950–2025
archive, absent points = null) · `worms.taxon` (CC-BY) ·
`chembl.molecule` (CC BY-SA 3.0, not medical advice) ·
`rcsb.entry` (CC0 experimental) · `alphafold.prediction`
(CC BY 4.0 PREDICTED, never experimental) ·
`opentargets.target` (server-fixed GraphQL, caller GraphQL
rejected, not clinical advice) · `checklistbank.datasets`
(per-dataset licence or null = UNKNOWN) ·
`librivox.audiobooks` (metadata only, no audio proxy) ·
`poetrydb.poem` (per-poem rights UNKNOWN, lines capped 40) ·
`jsonplaceholder.post` (TEST ONLY fake data,
`connection:"TEST_ONLY"`, never a provider, never promoted).

Every leg: one upstream call, fixed HTTPS host, allowlisted
params, normalized fields only, absent = `null` never 0,
429/402 = hard stop with Retry-After carried to the guard
circuit, no retry, no fallback hop. Success carries
`connection:"CONFIGURED_UNTESTED"` (TEST_ONLY for
jsonplaceholder) and `execution:"DISABLED"`.

## Counts

Gateway **166 → 180 actions / 108 → 122 families**. Matrix
**147 → 161 rows**: 19 RECORDED_LIVE + 30 CONNECTION_TESTED +
1 RATE_LIMITED + 2 UPSTREAM_ERROR + 25 KEY_STORED +
14 CONFIGURED_UNTESTED + **22 WIRED_KEYLESS_UNTESTED** (was 8) +
10 LOCAL_ONLY + 38 NOT_CONNECTED. Proper-connection WIRED
22 → 36. Census probe-defined 12 / no-probe 96 → 110. Guard
tiered 180; provider budgets +14. Real providers +13;
JSONPlaceholder is test-only plumbing. Matrix validator date
rule generalized from hardcoded `2026-12-27` to any ISO date
(not-LIVE/not-STAR wording still required) so a future dated
promotion can record its real date.

Tests: `scripts/api-get3-c-keyless-test.mjs` (fixtures, no
network) + updated census/matrix/proper/master/universal/
dated-probes pins. After deploy: ONE dated Deploy Preview
gateway probe per leg (bounded params), 429/402 hard-stops that
provider, record CONNECTION_TESTED dated only for measured
answers (jsonplaceholder never).
