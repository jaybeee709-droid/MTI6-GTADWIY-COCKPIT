# API Tier 16 hunt MAP — 2026-12-15 (Wave 4)

Base: `37fc125`. Hunt + seam prep only, following the Tier 15
pattern. Nothing is wired by this lane: no fetcher, no
parser, no panel leg, no signup, no key, no account, no LIVE
claim. Every candidate is `NOT_CONNECTED` with health
`UNMEASURED` (no LOAD has measured them; never a zero count).

Catalog: `packages/knowledge-data/src/api-tier16-candidates.ts`.
Seam prep: `packages/knowledge-data/src/api-tier16-seam.ts`
(one seam per candidate, `fetcher: null`, `panelLeg: null`,
`metadataHome: 'candidate-catalog-only'`,
`keyStoredCountsAsConnected: false`, ordered wiring gate).
Pinned by `scripts/api-tier16-candidates-test.mjs` and
`scripts/api-tier16-seam-test.mjs`.

## Counts — derived, never asserted

Current panel counts are derived in
`api-tier-metadata.ts` (keyless = reduce over Tiers 1–14,
keyed = `KEYED_SEAMS.length`) and are not re-asserted as
literals in the Tier 16 modules. Measured census at this
base: 84 keyless + 7 keyed seams separate; Tier 15
candidates (6, one duplicate) and Tier 16 candidates (6, no
exact duplicate) are both outside every count. The seam
preview is derived arithmetic on paper: wiring Tier 16 alone
against the current derived keyless count would net its
non-duplicate candidates (84 → 90 at this census). That is
not a current count, and no combined Tier 15 + Tier 16 total
is previewed — wiring order is a future authorized choice,
and the Tier 15 Blockstream duplicate rule (89 as-is, 90
only if replaced) still stands on its own.

KEY STORED is not CONNECTED: no candidate needs a key, none
was requested or stored, and a stored key would never move
a seam out of `NOT_CONNECTED` by itself. Where a provider
offers an optional key upstream or reserves the right to
require one later (V&A), the seam stops rather than signing
up.

## Candidates (official docs checked 2026-12-15)

Selection: free/no-key or key-optional public APIs fitting
existing panel taxonomy lanes, disjoint by id and name from
the keyless providers, keyed seams, and Tier 15 candidates.
Limits UNKNOWN unless official docs state a number.

| Candidate | Lane | Endpoint shape | Docs / limit truth |
|---|---|---|---|
| V&A Museum object search v2 | CULTURE | `api.vam.ac.uk/v2/objects/search?q=&page_size=5` | Official guide + terms: non-commercial personal/educational, credit required, cache ≤ 4 weeks, guideline 3,000 calls/day at ≤ 1/sec; Tier 11 reserve (200 + CORS *) |
| JPL SSD close approaches (CAD) | SPACE | `ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B60&dist-max=0.05&limit=5` | Official JPL docs v1.5, signature-version check, TDB times, 3-sigma bounds carried; limit UNKNOWN |
| UK EA flood warnings (England) | ENVIRONMENT | `environment.data.gov.uk/flood-monitoring/id/floods?_limit=5` | Official API Catalogue: OGL, no registration, Beta, attribution; England only, answered-empty ≠ all-clear; limit UNKNOWN |
| Digitraffic Rail station board | TRANSPORT | `rata.digitraffic.fi/api/v1/live-trains/station/{code}?departing_trains=5&…` | Official Digitraffic docs: CC BY 4.0, `Digitraffic-User` app header (no PII), gzip mandatory; 60/min/IP without header stated, with-header UNKNOWN |
| OECD SDMX macro series | MACRO | `sdmx.oecd.org/public/rest/data/OECD.SDD.STES,DSD_STES@DF_CLI/{selection}?format=jsondata&lastNObservations=5` | Official OECD page: free of charge, terms apply, rate limiting stated, exact limit UNKNOWN; narrow dimension selection only |
| GeoNet volcanic alert levels | DISASTER | `api.geonet.org.nz/volcano/val` (Accept `application/vnd.geo+json;version=2`) | Official GeoNet docs: NZ volcanoes, agency scale as reported, Accept-version pin mandatory; limit UNKNOWN |

Duplicate audit: no exact duplicate of a wired capability.
Same-family neighbours are named in each candidate's
`docsNote` (Cleveland/Met museums, NASA EONET/Images/POWER,
Open-Meteo flood/CO-OPS, Digitraffic marine AIS,
World Bank/Eurostat/ECB, EMSC seismic) so a future wave
cannot silently double-count them.

## Future wiring gate (per candidate, in order)

Daniel authorizes the wave → re-probe keyless with Origin
header (429 = hard stop, no retry, no signup, no key) →
governed fetcher + parser in a new `src/live-data-tier16.ts`
(identity/score fields dropped, UNKNOWN never zero,
answered-empty is a value where the source defines it) →
fetch-on-demand `ApiTierPanel` leg with ProvenanceChip
(nothing fetches on mount; health UNMEASURED until a LOAD
measures it) → metadata moved into `api-tier-metadata.ts`
with derived counts updated honestly in the same commit →
tier test + panel-truth + health-honesty checkers green
before any LIVE claim.

## Hunt exclusions (not candidates)

- AlphaFold DB prediction metadata: official docs are
  JS-rendered and the fetched text did not establish the
  endpoint; not claimed DOCS_VERIFIED.
- Kraken/Coinbase/Jupiter/dYdX market data: exchange price
  capability already wired in the price chain (Tier 12
  reserve stands, not re-hunted).
- ChEMBL: Tier 13 probe answered 500; the Tier 12 reserve
  does not carry.
- MET Norway: terms require an identifying User-Agent a
  browser fetch cannot set — proxy-only.
- CityBikes / UK Police street crime: heavy payloads,
  documented reserves stand.
- ORCID: returns person identifiers — privacy, not carried.
- USAspending: timed out at probe and already recorded
  NOT_CONNECTED on the earnings surface.
- Earlier 429 hard stops (Launch Library, OpenAlex, GDELT,
  Semantic Scholar) and key-required exclusions were not
  re-probed.

Preserved: main / PR #1 untouched, no push, no secrets,
execution disabled, DeepSeek excluded.
