# API Tier 17 hunt MAP — 2026-12-15 (Wave 5)

Base: `9693a2b`. Hunt + seam prep only, following the Tier
15/16 pattern. Nothing is wired by this lane: no fetcher, no
parser, no panel leg, no signup, no key, no account, no LIVE
claim. Every candidate is `NOT_CONNECTED` with health
`UNMEASURED` (no LOAD has measured them; never a zero count).

Catalog: `packages/knowledge-data/src/api-tier17-candidates.ts`.
Seam prep: `packages/knowledge-data/src/api-tier17-seam.ts`
(one seam per candidate, `fetcher: null`, `panelLeg: null`,
`metadataHome: 'candidate-catalog-only'`,
`keyStoredCountsAsConnected: false`, ordered wiring gate).
Pinned by `scripts/api-tier17-candidates-test.mjs` and
`scripts/api-tier17-seam-test.mjs`.

## Counts — derived, never asserted

Current panel counts are derived in
`api-tier-metadata.ts` (keyless = reduce over Tiers 1–14,
keyed = `KEYED_SEAMS.length`) and are not re-asserted as
literals in the Tier 17 modules. Measured census at this
base: 84 keyless + 7 keyed seams separate; Tier 15
candidates (6, one duplicate), Tier 16 candidates (6, no
exact duplicate) and Tier 17 candidates (6, no exact
duplicate) are all outside every count. The seam preview is
derived arithmetic on paper: wiring Tier 17 alone against
the current derived keyless count would net its
non-duplicate candidates (84 → 90 at this census). That is
not a current count, and no combined Tier 15 + 16 + 17 total
is previewed — wiring order is a future authorized choice,
and the Tier 15 Blockstream duplicate rule (89 as-is, 90
only if replaced) still stands on its own.

KEY STORED is not CONNECTED: no candidate needs a key, none
was requested or stored, and a stored key or token would
never move a seam out of `NOT_CONNECTED` by itself. Where a
provider encourages an optional token upstream
(OpenCitations) or asks for a courtesy identifying header
(Art Institute of Chicago), the seam sends no token and no
PII, and stops rather than signing up.

## Candidates (official docs checked 2026-12-15)

Selection: free/no-key or key-optional public APIs fitting
existing panel taxonomy lanes, disjoint by id and name from
the keyless providers, keyed seams, and Tier 15/16
candidates. Limits UNKNOWN unless official docs state a
number. No live probe was made for this catalog.

| Candidate | Lane | Endpoint shape | Docs / limit truth |
|---|---|---|---|
| Art Institute of Chicago artwork search v1 | CULTURE | `api.artic.edu/api/v1/artworks/search?q=&fields=…&limit=5` | Official docs: no authentication, anonymous throttle 60 requests/minute, courtesy `AIC-User-Agent` (app name only, never PII); images only where `is_public_domain` |
| CelesTrak GP orbital elements | SPACE | `celestrak.org/NORAD/elements/gp.php?CATNR={n}&FORMAT=JSON` | Official docs (updated 2026-06-23): single-CATNR query, FORMAT pinned (default CSV since 2026-05-09, TLE capped at 5-digit numbers), epoch carried, usage policy applies; limit UNKNOWN |
| BIS central bank policy rates (SDMX v2) | MACRO | `stats.bis.org/api/v2/data/dataflow/BIS/WS_CBPOL/1.0/{freq}.{area}?lastNObservations=5` | Official BIS terms: unrestricted use with BIS cited, no endorsement/investment reading, SDMX API as-is, IP limiting reserved; limit UNKNOWN |
| OpenCitations Index citation count v2 | SCHOLARLY | `api.opencitations.net/index/v2/citation-count/doi:{doi}` | Official docs v2.2.0: 180 requests/minute per IP, token encouraged not required (never requested); count operation only — list operations unpaginated, never fetched |
| PyPI project metadata (JSON API) | DEV | `pypi.org/pypi/{project}/json` | Official PyPI docs: latest-version metadata + releases; identity fields dropped, deprecated `downloads` -1 is NO_DATA never a count; limit UNKNOWN |
| Catalogue of Life ChecklistBank name search | ENVIRONMENT | `api.checklistbank.org/dataset/3LR/nameusage/search?q=&limit=5` | Official guide: most of API anonymous, auth for writing/private only; `3LR` latest-release alias moves, resolved release recorded; limit UNKNOWN |

Duplicate audit: no exact duplicate of a wired capability.
Same-family neighbours are named in each candidate's
`docsNote` (Cleveland/Met/V&A museums, ISS position/JPL CAD,
ECB/OECD/World Bank/Eurostat, Crossref/Europe PMC/DataCite/
DOAJ, npm/GitHub, GBIF/iNaturalist/OBIS/WoRMS) so a future
wave cannot silently double-count them.

## Future wiring gate (per candidate, in order)

Daniel authorizes the wave → re-probe keyless with Origin
header (429 = hard stop, no retry, no signup, no key) →
governed fetcher + parser in a new `src/live-data-tier17.ts`
(identity/score fields dropped, UNKNOWN never zero,
answered-empty is a value where the source defines it) →
fetch-on-demand `ApiTierPanel` leg with ProvenanceChip
(nothing fetches on mount; health UNMEASURED until a LOAD
measures it) → metadata moved into `api-tier-metadata.ts`
with derived counts updated honestly in the same commit →
tier test + panel-truth + health-honesty checkers green
before any LIVE claim.

## Hunt exclusions (not candidates)

- SMHI meteorological observations: the official API docs
  path checked (`opendata.smhi.se/apidocs/metobs/…`) answered
  404 on 2026-12-15, so the endpoint is not claimed
  DOCS_VERIFIED from official docs; not carried.
- WHO Global Health Observatory OData: official docs exist,
  but no CORS headers were evidenced (proxy-only) and reuse
  is non-commercial with attribution conditions; not carried
  as a browser-direct keyless candidate.
- Earlier-wave exclusions stand and were not re-probed:
  429 hard stops (Launch Library, OpenAlex, GDELT, Semantic
  Scholar), key-required (ACS, Beaconcha.in, CourtListener),
  no-CORS / identifying-User-Agent proxy-only (MET Norway,
  Bluesky, Jolpica F1, Zenodo, IMF DataMapper), heavy
  payloads (CityBikes, UK Police), privacy (ORCID), and the
  Tier 16 hunt exclusions (AlphaFold unverified, ChEMBL 500,
  exchange market data already wired, USAspending).

Preserved: main / PR #1 untouched, no push, no secrets,
execution disabled, DeepSeek excluded.
