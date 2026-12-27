# API next lane C — keyless knowledge/nature legs (2026-12-27)

Base: `apis-integrated-1227` copy (live base verified `07cd126`,
gateway 133 actions / 81 families per task). Work tree
`next-c-keyless-1227`. No push from this lane (integrator pushes).
Main/PR #1/production untouched. Execution DISABLED. No secrets,
accounts, credits, browser, or cards.

## Census first

None of ReliefWeb, NASA EONET, iNaturalist, Open Library,
Internet Archive, Europe PMC, PubMed, Semantic Scholar, or GBIF
was a gateway action. Browser tier fetchers existed for most
(tier1 EONET, tier3 GBIF, tier4 iNaturalist/Archive/Open Library,
tier6 PubMed, tier9 Europe PMC) — a browser fetcher is not a
gateway leg, so these are new gateway actions, not duplicates.

**ReliefWeb skipped, honestly:** the official ReliefWeb API
documentation (apidoc.reliefweb.int) requires a pre-approved
`appname` on every request since 2025-11-01, requested via form
and approved by email. That is an account-like credential, so it
is not a keyless leg. It needs an owner-approved appname step
before any wiring; no arbitrary appname was invented.

**Semantic Scholar included as unauthenticated:** its official
tutorial states users without API keys share a single
unauthenticated pool (key optional, 1 req/s dedicated). No key is
used; guard budget is low (50/day, 2/min) and 429 is a hard stop.

## Actions wired

Handler: `netlify/functions/mti6-proxy-keyless-knowledge.mjs`
(`handleKeylessKnowledgeLeg`), dispatched in `mti6-proxy.mjs`,
guard tier `keyless` + per-provider budget in
`mti6-proxy-guard.mjs`, census families + hookup-matrix rows
(`nasa.eonet` joins the existing `nasa` family), registry
`src/api-next-c-keyless.ts`. The Settings FunctionHooks panel
renders the proper-connection census (dated-tested / rate-
limited verdicts after the 2026-12-27 ~09:25 EST probe).

| Action | Upstream | Notes |
|---|---|---|
| `nasa.eonet` `{limit?, status?}` | `eonet.gsfc.nasa.gov/api/v3/events` | NASA open data, attribution. Curated/dated, never a warning; polygon lat/lon null. |
| `gbif.occurrences` `{lat, lon, radiusKm?, limit?}` | `api.gbif.org/v1/occurrence/search` | Per-dataset licence (CC0/BY/BY-NC) per row, cite publishers. Coords/recorder dropped. Historical, not live presence. |
| `inaturalist.observations` `{lat, lon, radiusKm?, limit?, qualityGrade?}` | `api.inaturalist.org/v1/observations` | Per-observation licence code; observer/coords/photos dropped. Official guidance ~1 req/s, ~10k/day; guard far below. |
| `openlibrary.search` `{query, limit?}` | `openlibrary.org/search.json` | Catalogue metadata only; null year/count = UNKNOWN. |
| `archive.search` `{query, limit?, mediaType?}` | `archive.org/advancedsearch.php` | Metadata only; per-item rights, licenceUrl null = UNKNOWN. |
| `europepmc.search` `{query, limit?}` | `www.ebi.ac.uk/europepmc/webservices/rest/search` | Metadata only, not medical advice; per-article licence. |
| `pubmed.search` `{query, limit?}` | `eutils.ncbi.nlm.nih.gov/.../esearch.fcgi` | IDs/count only. Keyless ≤3 req/s upstream. `tool` sent; email deliberately not sent (no personal address in upstream URLs) — NCBI may block, answered honestly. |
| `semanticscholar.search` `{query, limit?}` | `api.semanticscholar.org/graph/v1/paper/search` | Unauthenticated shared pool; cited-by per-provider only. |

Every leg: one upstream call, fixed host, allowlisted params,
absent = `null` never 0, upstream 429/402 = hard stop
(`RATE_LIMITED`/`QUOTA`), no retry, no fallback hop, normalized
fields only (upstream body never echoed).

## State

Dated Deploy Preview probe 2026-12-27 ~09:25 EST (parent
record; `docs/DATED-PROBES-NEXT-C-2026-12-27.md`): 7 legs
**CONNECTION_TESTED** (EONET, GBIF, iNaturalist, Open Library,
Internet Archive, Europe PMC, PubMed) — dated only, never
LIVE, never STAR-routing authorized. `semanticscholar.search`
answered **RATE_LIMITED** (upstream 429): hard stop, not
retried, no fallback hop, not connection-tested; later dated
recheck only. Success responses carry
`connection: "CONNECTION_TESTED"` + `connectionTested:
"2026-12-27"` (Semantic Scholar: `RATE_LIMITED_DATED` +
`rateLimitedAt`) and `execution: "DISABLED"`.

Counts after promotion (derived in code): gateway census
unchanged **141 actions / 88 families**; hookup matrix 127
rows = 19 RECORDED_LIVE + 18 CONNECTION_TESTED + 1
RATE_LIMITED + 24 KEY_STORED + 14 CONFIGURED_UNTESTED + 3
WIRED_KEYLESS_UNTESTED + 10 LOCAL_ONLY + 38 NOT_CONNECTED.

Tests: `scripts/api-next-c-keyless-test.mjs` (fixtures, no
network), plus updated census/matrix/proper-connection pins.
Note: proper-connection pins were already stale at base
(112 rows pinned vs 120 derived); updated to derived counts.
